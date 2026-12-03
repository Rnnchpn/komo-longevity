import { z } from "zod";
import { KNOWLEDGE_DOMAINS, SENSITIVITIES } from "@/core/types";
import { handle, readJson } from "@/server/http";

export const dynamic = "force-dynamic";

const Body = z.object({
  domain: z.enum(KNOWLEDGE_DOMAINS),
  statement: z.string().min(1).max(4000),
  status: z.enum(["hypothesis", "recommendation", "verified_fact", "validated_decision"]),
  sensitivity: z.enum(SENSITIVITIES).default("internal"),
});

/** Founder-authored knowledge. */
export async function POST(request: Request) {
  return handle(request, async ({ runtime, actor }) => {
    const input = Body.parse(await readJson(request));
    return { item: await runtime.orchestrator.addFounderKnowledge(input, actor) };
  });
}
