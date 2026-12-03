import { handle } from "@/server/http";
import { buildSnapshot } from "@/server/snapshot";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handle(request, ({ runtime }) => buildSnapshot(runtime));
}
