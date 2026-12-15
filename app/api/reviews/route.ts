import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { allowReviewSubmit, createReview, validateReview } from "@/lib/reviews";

// รับรีวิวจากหน้าสินค้า — บันทึกเป็น "รออนุมัติ" แอดมินตรวจก่อนแสดงบนเว็บ
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (b.website) return NextResponse.json({ ok: true }); // ช่องดักบอท
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const key = createHash("sha256").update(ip + (req.headers.get("user-agent") ?? "")).digest("hex");
  if (!allowReviewSubmit(key)) return NextResponse.json({ error: "ส่งรีวิวบ่อยเกินไป ลองใหม่ภายหลัง" }, { status: 429 });
  const input = {
    productId: Number(b.productId),
    rating: Number(b.rating),
    name: String(b.name ?? ""),
    body: String(b.body ?? ""),
    size: String(b.size ?? ""),
    contact: String(b.contact ?? ""),
  };
  const err = validateReview(input);
  if (err) return NextResponse.json({ error: err }, { status: 400 });
  try {
    createReview(input);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "บันทึกไม่สำเร็จ" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
