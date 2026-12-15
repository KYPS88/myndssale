// รีวิวสินค้าจากลูกค้าจริง — ลูกค้าเขียนจากหน้าสินค้า (รออนุมัติ) หรือแอดมินบันทึกรีวิวที่ได้รับทางช่องทางอื่น
// แสดงบนเว็บเฉพาะรีวิวที่อนุมัติแล้ว และคะแนนเฉลี่ยคำนวณจากรีวิวเหล่านั้นเท่านั้น
import { getDb } from "./db.ts";

export type ReviewStatus = "pending" | "approved" | "hidden";
export type Review = {
  id: number;
  product_id: number;
  rating: number;
  name: string;
  body: string;
  size: string | null;
  contact: string | null;
  status: ReviewStatus;
  verified: number;
  source: string;
  created_at: string;
};
export type PublicReview = Pick<Review, "id" | "rating" | "name" | "body" | "size" | "verified" | "source" | "created_at">;

export type ReviewInput = { productId: number; rating: number; name: string; body: string; size?: string; contact?: string };

const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/** ตรวจข้อมูลรีวิว คืนข้อความผิดพลาดภาษาไทย หรือ null ถ้าผ่าน */
export function validateReview(input: ReviewInput): string | null {
  if (!Number.isInteger(input.productId) || input.productId <= 0) return "ไม่พบสินค้า";
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) return "กรุณาให้คะแนน 1–5 ดาว";
  if (clean(input.name, 60).length < 2) return "กรุณาใส่ชื่อ (อย่างน้อย 2 ตัวอักษร)";
  const body = String(input.body ?? "").trim();
  if (body.length < 10) return "กรุณาเขียนรีวิวอย่างน้อย 10 ตัวอักษร";
  if (body.length > 1000) return "รีวิวยาวเกิน 1,000 ตัวอักษร";
  if (/https?:\/\/|www\./i.test(body)) return "รีวิวใส่ลิงก์ไม่ได้";
  return null;
}

/** บันทึกรีวิว — จากหน้าเว็บจะเป็น "รออนุมัติ" เสมอ */
export function createReview(
  input: ReviewInput,
  opts: { status?: ReviewStatus; verified?: boolean; source?: string; createdAt?: string } = {},
): number {
  const err = validateReview(input);
  if (err) throw new Error(err);
  const db = getDb();
  if (!db.prepare("SELECT 1 FROM products WHERE id = ? AND status = 'active'").get(input.productId)) throw new Error("ไม่พบสินค้า");
  const body = String(input.body).trim().replace(/\n{3,}/g, "\n\n");
  const res = db
    .prepare(
      `INSERT INTO reviews (product_id, rating, name, body, size, contact, status, verified, source, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, datetime('now')))`,
    )
    .run(
      input.productId,
      input.rating,
      clean(input.name, 60),
      body,
      clean(input.size, 10) || null,
      clean(input.contact, 120) || null,
      opts.status ?? "pending",
      opts.verified ? 1 : 0,
      clean(opts.source, 30) || "web",
      opts.createdAt ? `${opts.createdAt} 12:00:00` : null,
    );
  return Number(res.lastInsertRowid);
}

export function listProductReviews(productId: number, limit = 50): PublicReview[] {
  return getDb()
    .prepare(
      `SELECT id, rating, name, body, size, verified, source, created_at FROM reviews
       WHERE product_id = ? AND status = 'approved' ORDER BY created_at DESC, id DESC LIMIT ?`,
    )
    .all(productId, limit) as PublicReview[];
}

/** จำนวนรีวิวแยกตามดาว (5→1) */
export function ratingBreakdown(productId: number): number[] {
  const rows = getDb()
    .prepare("SELECT rating, COUNT(*) AS n FROM reviews WHERE product_id = ? AND status = 'approved' GROUP BY rating")
    .all(productId) as { rating: number; n: number }[];
  return [5, 4, 3, 2, 1].map((r) => rows.find((x) => x.rating === r)?.n ?? 0);
}

export function adminListReviews(status?: ReviewStatus) {
  return getDb()
    .prepare(
      `SELECT r.*, p.name AS product_name, p.slug AS product_slug FROM reviews r JOIN products p ON p.id = r.product_id
       ${status ? "WHERE r.status = ?" : ""} ORDER BY r.status = 'pending' DESC, r.created_at DESC, r.id DESC LIMIT 500`,
    )
    .all(...(status ? [status] : [])) as (Review & { product_name: string; product_slug: string })[];
}

export function countPendingReviews(): number {
  return (getDb().prepare("SELECT COUNT(*) AS n FROM reviews WHERE status = 'pending'").get() as { n: number }).n;
}

export function setReviewStatus(id: number, status: ReviewStatus, verified?: boolean) {
  if (!["pending", "approved", "hidden"].includes(status)) throw new Error("สถานะไม่ถูกต้อง");
  const db = getDb();
  if (verified === undefined) db.prepare("UPDATE reviews SET status = ? WHERE id = ?").run(status, id);
  else db.prepare("UPDATE reviews SET status = ?, verified = ? WHERE id = ?").run(status, verified ? 1 : 0, id);
}

export function deleteReview(id: number) {
  getDb().prepare("DELETE FROM reviews WHERE id = ?").run(id);
}

/** จำกัดการส่งรีวิวจากหน้าเว็บ: 5 ครั้ง/ชั่วโมงต่อผู้ส่ง (เก็บในหน่วยความจำ — เว็บรันเครื่องเดียว) */
const hits = new Map<string, number[]>();
export function allowReviewSubmit(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= 5) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 3600_000)) hits.delete(k);
  return true;
}
