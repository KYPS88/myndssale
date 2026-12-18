// AI ลองเสื้อ (หน้า /lookbook) — ส่งรูปลูกค้า + รูปสินค้าไปให้ FASHN (Try-On Max) แล้วรับภาพผลลัพธ์
// อ้างอิง https://docs.fashn.ai (POST /v1/run, GET /v1/status/{id}) — อ่านเมื่อ 17 ธ.ค. 2026
// ความเป็นส่วนตัว: รูปลูกค้าส่งเป็น base64 (FASHN ลบสำเนาเมื่อประมวลผลเสร็จ) ผลลัพธ์ขอเป็น base64 (อยู่ได้ 60 นาที)
// เว็บเราไม่เก็บรูปเลย เก็บแค่รหัสผู้เข้าชมรายวันแบบสุ่ม + prediction id ไว้นับโควตา
import type { DatabaseSync } from "node:sqlite";

export const MAX_IMAGE_CHARS = 4_000_000; // data URL ~3MB

export type TryonConfig = { enabled: boolean; configured: boolean; perVisitor: number; dailyCap: number; base: string; model: string; key: string };

const int = (v: string | undefined, d: number, max: number) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : d;
};

export function tryonConfig(settings: Record<string, string>, env: Record<string, string | undefined> = process.env): TryonConfig {
  const key = (env.FASHN_API_KEY ?? "").trim();
  return {
    enabled: settings.ai_tryon_enabled === "1" && !!key,
    configured: !!key,
    perVisitor: int(settings.ai_tryon_per_visitor, 3, 50),
    dailyCap: int(settings.ai_tryon_daily_cap, 30, 5000),
    base: (env.FASHN_API_BASE || "https://api.fashn.ai").replace(/\/+$/, ""),
    model: env.FASHN_MODEL || "tryon-max",
    key,
  };
}

/** รับเฉพาะรูป jpeg/png/webp แบบ data URL ขนาดไม่เกินกำหนด */
export function validImageDataUrl(s: unknown): s is string {
  return typeof s === "string" && s.length <= MAX_IMAGE_CHARS && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(s);
}

export function usage(db: DatabaseSync, day: string, visitor: string): { mine: number; today: number } {
  const mine = (db.prepare("SELECT COUNT(*) n FROM tryon_log WHERE day = ? AND visitor = ?").get(day, visitor) as { n: number }).n;
  const today = (db.prepare("SELECT COUNT(*) n FROM tryon_log WHERE day = ?").get(day) as { n: number }).n;
  return { mine, today };
}

/** reason เป็นข้อความไทย (คีย์แปลภาษา) + vars */
export type QuotaResult = { ok: true; left: number } | { ok: false; reason: string; vars?: Record<string, number> };
export function checkQuota(cfg: TryonConfig, u: { mine: number; today: number }): QuotaResult {
  if (!cfg.enabled) return { ok: false, reason: "ระบบ AI ลองเสื้อยังไม่เปิดใช้งาน" };
  if (u.today >= cfg.dailyCap) return { ok: false, reason: "วันนี้มีคนใช้ AI ลองเสื้อครบจำนวนแล้ว ลองใหม่พรุ่งนี้" };
  if (u.mine >= cfg.perVisitor) return { ok: false, reason: "ใช้ AI ลองเสื้อครบ {n} ครั้งของวันนี้แล้ว ลองใหม่พรุ่งนี้", vars: { n: cfg.perVisitor } };
  return { ok: true, left: cfg.perVisitor - u.mine };
}

export function logRun(db: DatabaseSync, day: string, visitor: string, predictionId: string, slug: string) {
  db.prepare("INSERT INTO tryon_log (day, visitor, prediction_id, slug) VALUES (?, ?, ?, ?)").run(day, visitor, predictionId, slug);
  // เก็บแค่ 400 วันไว้ดูสถิติ
  db.prepare("DELETE FROM tryon_log WHERE day < date(?, '-400 days')").run(day);
}

export function ownsPrediction(db: DatabaseSync, visitor: string, predictionId: string): boolean {
  return !!db.prepare("SELECT 1 FROM tryon_log WHERE visitor = ? AND prediction_id = ?").get(visitor, predictionId);
}

export function runBody(model: string, modelImage: string, productImage: string) {
  return {
    model_name: model,
    inputs: {
      product_image: productImage,
      model_image: modelImage,
      generation_mode: "balanced",
      resolution: "1k",
      num_images: 1,
      output_format: "jpeg",
      return_base64: true,
    },
  };
}

const ERR_TH: Record<string, string> = {
  PoseError: "AI หาท่าทางของร่างกายในรูปไม่เจอ ลองใช้รูปที่เห็นตัวชัด ๆ ตั้งแต่ไหล่ถึงเอว",
  ImageLoadError: "เปิดรูปไม่ได้ ลองเลือกรูปใหม่อีกครั้ง",
  ContentModerationError: "รูปนี้ใช้ไม่ได้ตามนโยบายเนื้อหา ลองใช้รูปอื่น",
  InputValidationError: "ข้อมูลรูปไม่ถูกต้อง ลองเลือกรูปใหม่",
  UnavailableError: "ระบบ AI ไม่ว่างชั่วคราว ลองใหม่อีกครั้ง",
  ThirdPartyError: "ระบบ AI ไม่ว่างชั่วคราว ลองใหม่อีกครั้ง",
  PipelineError: "AI สร้างภาพไม่สำเร็จ ลองใหม่อีกครั้ง",
};
export function errorText(name: string | undefined | null): string {
  return (name && ERR_TH[name]) || "AI สร้างภาพไม่สำเร็จ ลองใหม่อีกครั้ง";
}

type Fetch = typeof fetch;

export async function startRun(cfg: TryonConfig, modelImage: string, productImage: string, f: Fetch = fetch): Promise<{ id: string } | { error: string }> {
  try {
    const res = await f(`${cfg.base}/v1/run`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" },
      body: JSON.stringify(runBody(cfg.model, modelImage, productImage)),
      signal: AbortSignal.timeout(30_000),
    });
    const j = (await res.json().catch(() => ({}))) as { id?: string; error?: unknown };
    if (!res.ok || !j.id) {
      console.error("fashn run", res.status, typeof j.error === "string" ? j.error : JSON.stringify(j.error ?? null));
      return { error: res.status === 429 ? "ระบบ AI ไม่ว่างชั่วคราว ลองใหม่อีกครั้ง" : "เชื่อมต่อระบบ AI ไม่ได้ ลองใหม่ภายหลัง" };
    }
    return { id: j.id };
  } catch (e) {
    console.error("fashn run", e);
    return { error: "เชื่อมต่อระบบ AI ไม่ได้ ลองใหม่ภายหลัง" };
  }
}

export type StatusResult = { status: "pending" } | { status: "done"; image: string } | { status: "failed"; error: string };

export async function getStatus(cfg: TryonConfig, id: string, f: Fetch = fetch): Promise<StatusResult> {
  try {
    const res = await f(`${cfg.base}/v1/status/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${cfg.key}` },
      signal: AbortSignal.timeout(20_000),
    });
    const j = (await res.json().catch(() => ({}))) as { status?: string; output?: unknown; error?: { name?: string } | null };
    if (!res.ok) return res.status >= 500 || res.status === 429 ? { status: "pending" } : { status: "failed", error: errorText(null) };
    if (j.status === "completed") {
      const out = Array.isArray(j.output) ? j.output[0] : null;
      if (typeof out === "string" && (out.startsWith("data:image/") || out.startsWith("https://"))) return { status: "done", image: out };
      return { status: "failed", error: "ภาพหมดอายุแล้ว ลองใหม่อีกครั้ง" };
    }
    if (j.status === "failed") return { status: "failed", error: errorText(j.error?.name) };
    return { status: "pending" };
  } catch {
    return { status: "pending" };
  }
}

/** เครดิตคงเหลือ (แสดงในหลังบ้าน) — null ถ้าเรียกไม่ได้ */
export async function creditsLeft(cfg: TryonConfig, f: Fetch = fetch): Promise<number | null> {
  if (!cfg.key) return null;
  try {
    const res = await f(`${cfg.base}/v1/credits`, { headers: { Authorization: `Bearer ${cfg.key}` }, signal: AbortSignal.timeout(5_000) });
    const j = (await res.json()) as { credits?: { total?: number } };
    return typeof j.credits?.total === "number" ? j.credits.total : null;
  } catch {
    return null;
  }
}
