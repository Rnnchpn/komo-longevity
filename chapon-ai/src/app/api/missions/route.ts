import { z } from "zod";
import { handle, readJson } from "@/server/http";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const Body = z.object({ instruction: z.string().min(1) });

/** Founder instruction → CEO plan. Execution is driven by POST /api/missions/:id/run. */
export async function POST(request: Request) {
  return handle(request, async ({ runtime, actor }) => {
    const { instruction } = Body.parse(await readJson(request));
    const mission = await runtime.orchestrator.submitInstruction(instruction, actor);
    return { mission };
  });
}
