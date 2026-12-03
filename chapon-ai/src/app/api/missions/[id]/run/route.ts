import { z } from "zod";
import { handle } from "@/server/http";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const Query = z.object({ steps: z.coerce.number().int().min(1).max(10).default(1) });

/** Executes up to `steps` ready tasks (bounded by the orchestrator's limit). */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(request, async ({ runtime, actor }) => {
    const { id } = await params;
    const { steps } = Query.parse(Object.fromEntries(new URL(request.url).searchParams));
    const mission = await runtime.orchestrator.runMission(id, actor, steps);
    return { mission };
  });
}
