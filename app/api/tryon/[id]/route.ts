import { getDb, getSettings } from "@/lib/db";
import { bangkokDay, visitorId } from "@/lib/analytics";
import { getStatus, ownsPrediction, tryonConfig } from "@/lib/tryon";

// GET → { status: "pending" | "done" | "failed", image?, error? } — ดูได้เฉพาะงานของผู้เข้าชมคนเดิม (วันเดียวกัน)
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const cfg = tryonConfig(getSettings(db));
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  const ua = req.headers.get("user-agent") ?? "";
  if (!cfg.configured || !/^[\w-]{6,100}$/.test(id) || !ownsPrediction(db, visitorId(db, bangkokDay(), ip, ua), id)) {
    return Response.json({ status: "failed", error: "ไม่พบงานนี้" }, { status: 404 });
  }
  return Response.json(await getStatus(cfg, id), { headers: { "Cache-Control": "no-store" } });
}
