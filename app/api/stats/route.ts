import { api } from "../../lib/api";
export async function GET() {
  try {
    return Response.json(await api.stats(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Stats are temporarily unavailable." }, { status: 503 });
  }
}
