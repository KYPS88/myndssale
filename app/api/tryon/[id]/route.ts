import { getDb, getSettings } from "@/lib/db";
import { bangkokDay, visitorId } from "@/lib/analytics";
import { getT } from "@/lib/lang-server";
import { getStatus, ownsPrediction, tryonConfig } from "@/lib/tryon";

// GET → { status: "pending" | "done" | "failed", image?, error? } — ดูได้เฉพาะงานของผู้เข้าชมคนเดิม (วันเดียวกัน)
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getT();
  const db = getDb();
  const cfg = tryonConfig(getSettings(db));
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  const ua = req.headers.get("user-agent") ?? "";
  if (!cfg.configured || !/^[\w-]{6,100}$/.test(id) || !ownsPrediction(db, visitorId(db, bangkokDay(), ip, ua), id)) {
    return Response.json({ status: "failed", error: t("ไม่พบงานนี้") }, { status: 404 });
  }
  const st = await getStatus(cfg, id);
  if ("error" in st && st.error) st.error = t(st.error);
  return Response.json(st, { headers: { "Cache-Control": "no-store" } });
}
