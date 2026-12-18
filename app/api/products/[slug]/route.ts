import { NextResponse } from "next/server";
import { getProductBySlug, sellable, toCard } from "@/lib/products";
import { sizeRank } from "@/lib/catalog";

/** ข้อมูลสำหรับหน้าต่างดูสินค้าด่วน (quick view) — ราคา/สต็อกจาก DB เท่านั้น */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const p = getProductBySlug((await params).slug);
  const vs = p ? sellable(p) : [];
  if (!p || !vs.length) return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
  const card = toCard(p);
  return NextResponse.json({
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    nameEn: p.name_en,
    gender: p.gender,
    category: p.category,
    technology: p.technology,
    description: p.short_description ?? p.description ?? "",
    rating: p.rating,
    reviewCount: p.review_count,
    image: card.image,
    sizes: [...new Set(vs.map((v) => v.size))].sort((a, b) => sizeRank(a) - sizeRank(b)),
    variants: vs.map(({ id, sku, color, size, price, compare_at, stock, image }) => ({ id, sku, color, size, price, compare_at, stock, image })),
  });
}
