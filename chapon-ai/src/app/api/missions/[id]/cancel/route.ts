import { handle } from "@/server/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(request, async ({ runtime, actor }) => {
    const { id } = await params;
    return { mission: await runtime.orchestrator.cancelMission(id, actor) };
  });
}
