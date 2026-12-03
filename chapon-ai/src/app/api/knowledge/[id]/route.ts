import { z } from "zod";
import { handle, readJson } from "@/server/http";

export const dynamic = "force-dynamic";

const Body = z.object({ status: z.enum(["verified_fact", "validated_decision", "obsolete"]) });

/** Founder review: promote an agent hypothesis/recommendation, or mark an item obsolete. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(request, async ({ runtime, actor }) => {
    const { id } = await params;
    const { status } = Body.parse(await readJson(request));
    return { item: await runtime.orchestrator.setKnowledgeStatus(id, status, actor) };
  });
}
