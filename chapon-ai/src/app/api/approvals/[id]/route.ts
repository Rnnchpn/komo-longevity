import { z } from "zod";
import { handle, readJson } from "@/server/http";

export const dynamic = "force-dynamic";

const Body = z.object({
  decision: z.enum(["approved", "rejected"]),
  note: z.string().max(2000).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(request, async ({ runtime, actor }) => {
    const { id } = await params;
    const { decision, note } = Body.parse(await readJson(request));
    return { approval: await runtime.orchestrator.decideApproval(id, decision, actor, note) };
  });
}
