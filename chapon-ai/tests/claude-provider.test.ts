import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import { INSTITUTIONAL_CONTEXT } from "@/core/agents";
import { ClaudeProvider, supportsServerFallback, toLlmError } from "@/llm/claude";
import { LlmError } from "@/llm/provider";

/** Minimal stand-in for the SDK client: only beta.messages.parse is used. */
function mockClient(response: unknown | Error) {
  const parse = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  return { client: { beta: { messages: { parse } } } as unknown as Anthropic, parse };
}

const okResponse = (parsed: unknown) => ({
  model: "claude-opus-5-5",
  stop_reason: "end_turn",
  stop_details: null,
  parsed_output: parsed,
  usage: { input_tokens: 1200, output_tokens: 300, cache_read_input_tokens: 800, cache_creation_input_tokens: 0 },
});

const planOutput = { objective: "o", summary: "s", priority: "normal", tasks: [] };

describe("ClaudeProvider", () => {
  it("sends a structured-output request with adaptive thinking, explicit effort and the refusal fallback", async () => {
    const { client, parse } = mockClient(okResponse(planOutput));
    const provider = new ClaudeProvider({ client });

    const result = await provider.plan({ instruction: "Plan the Q1 hotel campaign", maxTasks: 5, knowledge: [] });

    expect(result.output).toEqual(planOutput);
    expect(result.usage).toEqual({ inputTokens: 2000, outputTokens: 300 });
    expect(result.servedBy).toBe("claude-opus-5-5");
    expect(provider.id).toBe("claude:claude-opus-5-5");

    const params = (parse.mock.calls[0] as unknown as [Record<string, unknown>])[0];
    expect(params.model).toBe("claude-opus-5-5");
    expect(params.thinking).toEqual({ type: "adaptive" });
    expect(params.fallbacks).toBe("default");
    expect(params.betas).toEqual(["server-side-fallback-2026-07-01"]);
    const outputConfig = params.output_config as { effort: string; format: { type: string } };
    expect(outputConfig.effort).toBe("high");
    expect(outputConfig.format.type).toBe("json_schema");
    // Stable institutional context first, volatile instruction only in the user turn.
    const system = params.system as { text: string }[];
    expect(system[0]!.text).toBe(INSTITUTIONAL_CONTEXT);
    expect(JSON.stringify(system)).not.toContain("Plan the Q1 hotel campaign");
    expect(JSON.stringify(params.messages)).toContain("Plan the Q1 hotel campaign");
  });

  it("omits the server-side fallback on models that do not support it", async () => {
    const { client, parse } = mockClient(okResponse(planOutput));
    await new ClaudeProvider({ client, model: "claude-haiku-5-5" }).plan({ instruction: "x", maxTasks: 1, knowledge: [] });
    const params = (parse.mock.calls[0] as unknown as [Record<string, unknown>])[0];
    expect(params).not.toHaveProperty("fallbacks");
    expect(params).not.toHaveProperty("betas");
    expect(supportsServerFallback("claude-opus-5-5")).toBe(true);
    expect(supportsServerFallback("claude-haiku-5-5")).toBe(false);
  });

  it("turns a refusal into a non-retryable error", async () => {
    const { client } = mockClient({
      ...okResponse(null),
      stop_reason: "refusal",
      stop_details: { type: "refusal", category: "cyber", explanation: null },
    });
    const error = await new ClaudeProvider({ client })
      .plan({ instruction: "x", maxTasks: 1, knowledge: [] })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(LlmError);
    expect(error).toMatchObject({ code: "refusal", retryable: false });
  });

  it("treats unparseable or truncated output as retryable", async () => {
    for (const response of [okResponse(null), { ...okResponse(null), stop_reason: "max_tokens" }]) {
      const { client } = mockClient(response);
      const error = await new ClaudeProvider({ client })
        .plan({ instruction: "x", maxTasks: 1, knowledge: [] })
        .catch((e: unknown) => e);
      expect(error).toMatchObject({ code: "invalid_output", retryable: true });
    }
  });

  it("maps SDK errors to retryable or fatal errors", () => {
    expect(toLlmError(new Anthropic.APIConnectionError({ message: "down" }))).toMatchObject({
      code: "network",
      retryable: true,
    });
    expect(toLlmError(new Anthropic.AnthropicError("bad json"))).toMatchObject({ code: "invalid_output", retryable: true });
    expect(toLlmError(new Error("boom"))).toMatchObject({ code: "unknown", retryable: false });
  });
});
