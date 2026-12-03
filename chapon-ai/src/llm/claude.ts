import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { INSTITUTIONAL_CONTEXT } from "@/core/agents";
import type { TokenUsage } from "@/core/types";
import {
  executionSystemPrompt,
  executionUserPrompt,
  planningSystemPrompt,
  planningUserPrompt,
  reportSystemPrompt,
  reportUserPrompt,
} from "./prompts";
import { LlmError, type ExecuteInput, type LlmProvider, type LlmResult, type PlanInput, type ReportInput } from "./provider";
import { MissionReportSchema, PlanSchema, TaskResultSchema } from "./schemas";

export type Effort = "low" | "medium" | "high" | "xhigh" | "max";

export interface ClaudeProviderOptions {
  /** Defaults to the ANTHROPIC_API_KEY / ant profile resolution of the SDK. */
  apiKey?: string;
  model?: string;
  planningEffort?: Effort;
  executionEffort?: Effort;
  reportEffort?: Effort;
  maxTokens?: number;
  /** Injected in tests. */
  client?: Anthropic;
}

export const DEFAULT_MODEL = "claude-opus-5-5";

/** Models on which the server-side refusal fallback ("default") is supported. */
export function supportsServerFallback(model: string): boolean {
  return /^claude-(opus-5|fable-5|mythos-5|sonnet-5-5)/.test(model);
}

/**
 * Claude, the central reasoning engine. Each call is a single Messages API
 * request with a structured output: the orchestrator owns the control flow,
 * so agents cannot loop on each other.
 */
export class ClaudeProvider implements LlmProvider {
  readonly live = true;
  readonly id: string;
  private readonly client: Anthropic;
  private readonly model: string;
  private readonly opts: Required<Pick<ClaudeProviderOptions, "planningEffort" | "executionEffort" | "reportEffort" | "maxTokens">>;

  constructor(options: ClaudeProviderOptions = {}) {
    this.model = options.model ?? DEFAULT_MODEL;
    this.id = `claude:${this.model}`;
    this.client = options.client ?? new Anthropic(options.apiKey ? { apiKey: options.apiKey } : {});
    this.opts = {
      planningEffort: options.planningEffort ?? "high",
      executionEffort: options.executionEffort ?? "medium",
      reportEffort: options.reportEffort ?? "medium",
      maxTokens: options.maxTokens ?? 16000,
    };
  }

  plan(input: PlanInput) {
    return this.call(PlanSchema, planningSystemPrompt(), planningUserPrompt(input), this.opts.planningEffort);
  }

  execute(input: ExecuteInput) {
    return this.call(TaskResultSchema, executionSystemPrompt(input), executionUserPrompt(input), this.opts.executionEffort);
  }

  report(input: ReportInput) {
    return this.call(MissionReportSchema, reportSystemPrompt(), reportUserPrompt(input), this.opts.reportEffort);
  }

  private async call<S extends z.ZodType>(
    schema: S,
    system: string,
    user: string,
    effort: Effort,
  ): Promise<LlmResult<z.infer<S>>> {
    const fallback = supportsServerFallback(this.model)
      ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
      : {};

    let response;
    try {
      response = await this.client.beta.messages.parse({
        model: this.model,
        max_tokens: this.opts.maxTokens,
        thinking: { type: "adaptive" },
        output_config: { effort, format: betaZodOutputFormat(schema) },
        ...fallback,
        system: [
          { type: "text", text: INSTITUTIONAL_CONTEXT },
          // Stable prefix ends here: everything above is identical across calls of the same kind.
          { type: "text", text: system, cache_control: { type: "ephemeral" } },
        ],
        messages: [{ role: "user", content: user }],
      });
    } catch (error) {
      throw toLlmError(error);
    }

    if (response.stop_reason === "refusal") {
      const category = response.stop_details?.category ?? "unspecified";
      throw new LlmError(`Claude declined this request (category: ${category}).`, false, "refusal");
    }
    if (response.stop_reason === "max_tokens") {
      throw new LlmError("The response hit the token limit before completing.", true, "invalid_output");
    }
    const parsed = response.parsed_output;
    if (parsed == null) {
      throw new LlmError("Claude returned output that does not match the expected schema.", true, "invalid_output");
    }
    const usage: TokenUsage = {
      inputTokens:
        response.usage.input_tokens +
        (response.usage.cache_read_input_tokens ?? 0) +
        (response.usage.cache_creation_input_tokens ?? 0),
      outputTokens: response.usage.output_tokens,
    };
    return { output: parsed as z.infer<S>, usage, servedBy: response.model };
  }
}

export function toLlmError(error: unknown): LlmError {
  if (error instanceof LlmError) return error;
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new LlmError("Claude API credentials were rejected.", false, "auth");
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new LlmError("Claude API rate limit reached.", true, "rate_limited");
  }
  if (error instanceof Anthropic.BadRequestError) {
    return new LlmError(`Claude API rejected the request: ${error.message}`, false, "bad_request");
  }
  if (error instanceof Anthropic.InternalServerError) {
    return new LlmError("Claude API is temporarily unavailable.", true, "overloaded");
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new LlmError("Could not reach the Claude API.", true, "network");
  }
  if (error instanceof Anthropic.APIError) {
    return new LlmError(`Claude API error ${error.status ?? ""}: ${error.message}`, false, "unknown");
  }
  if (error instanceof Anthropic.AnthropicError) {
    // Raised by the SDK when the structured output cannot be parsed.
    return new LlmError(`Claude output could not be parsed: ${error.message}`, true, "invalid_output");
  }
  return new LlmError(error instanceof Error ? error.message : String(error), false, "unknown");
}
