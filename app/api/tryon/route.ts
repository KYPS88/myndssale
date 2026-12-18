import { getDb, getSettings } from "@/lib/db";
import { bangkokDay, isBot, visitorId } from "@/lib/analytics";
import { getProductBySlug, sellable } from "@/lib/products";
import { getT } from "@/lib/lang-server";
import { MAX_IMAGE_CHARS, checkQuota, logRun, startRun, tryonConfig, usage, validImageDataUrl } from "@/lib/tryon";

// POST { slug, color, image: data URL, consent: true } → { id, left } | { error }
// รูปสินค้าเลือกฝั่ง server จาก slug+สี (ไม่รับ URL จากลูกค้า) · รูปลูกค้าส่งต่อให้ FASHN แล้วทิ้ง ไม่เก็บ
function who(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "";
  const ua = req.headers.get("user-agent") ?? "";
  return { ip, ua };
}

export async function GET(req: Request) {
  const db = getDb();
  const cfg = tryonConfig(getSettings(db));
  if (!cfg.enabled) return Response.json({ enabled: false, left: 0 });
  const { ip, ua } = who(req);
  const day = bangkokDay();
  const q = checkQuota(cfg, usage(db, day, visitorId(db, day, ip, ua)));
  const t = await getT();
  return Response.json({ enabled: true, left: q.ok ? q.left : 0, reason: q.ok ? undefined : t(q.reason, q.vars) });
}

export async function POST(req: Request) {
  const t = await getT();
  const raw = await req.text().catch(() => "");
  if (raw.length > MAX_IMAGE_CHARS + 2000) return Response.json({ error: t("รูปใหญ่เกินไป") }, { status: 413 });
  let body: { slug?: unknown; color?: unknown; image?: unknown; consent?: unknown } = {};
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: t("ข้อมูลไม่ถูกต้อง") }, { status: 400 });
  }
  if (body.consent !== true) return Response.json({ error: t("ต้องยินยอมก่อนส่งรูป") }, { status: 400 });
  if (!validImageDataUrl(body.image)) return Response.json({ error: t("รูปไม่ถูกต้อง ใช้ไฟล์ JPG หรือ PNG") }, { status: 400 });

  const { ip, ua } = who(req);
  if (isBot(ua)) return Response.json({ error: t("ไม่อนุญาต") }, { status: 403 });
  const db = getDb();
  const cfg = tryonConfig(getSettings(db));
  const day = bangkokDay();
  const visitor = visitorId(db, day, ip, ua);
  const q = checkQuota(cfg, usage(db, day, visitor));
  if (!q.ok) return Response.json({ error: t(q.reason, q.vars) }, { status: 429 });

  const p = typeof body.slug === "string" ? getProductBySlug(body.slug) : null;
  if (!p) return Response.json({ error: t("ไม่พบสินค้า") }, { status: 404 });
  const vs = sellable(p);
  const color = typeof body.color === "string" ? body.color : "";
  const garment = vs.find((v) => v.color === color && v.image)?.image ?? vs.find((v) => v.image)?.image ?? p.images[0];
  if (!garment || !/^https:\/\//.test(garment)) return Response.json({ error: t("สินค้านี้ยังไม่มีรูปสำหรับลองเสื้อ") }, { status: 422 });

  const r = await startRun(cfg, body.image, garment);
  if ("error" in r) return Response.json({ error: t(r.error) }, { status: 502 });
  logRun(db, day, visitor, r.id, p.slug);
  return Response.json({ id: r.id, left: q.left - 1 });
}
