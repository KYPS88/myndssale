"use client";

import Link from "next/link";
import { useT } from "@/components/LangProvider";

/** ดาว 5 ดวง เติมสีตามคะแนน (รองรับทศนิยม) */
export function Stars({ score }: { score: number }) {
  return (
    <span className="rv-stars" aria-hidden="true">
      <span>★★★★★</span>
      <span style={{ width: `${Math.max(0, Math.min(5, score)) * 20}%` }}>★★★★★</span>
    </span>
  );
}

/** ลิงก์คะแนนใต้การ์ดสินค้า → ส่วนรีวิวในหน้าสินค้า (ไม่แสดงเลยถ้ายังไม่มีรีวิว) */
export function RatingLink({ slug, name, rating, count }: { slug: string; name: string; rating: number | null; count: number }) {
  const t = useT();
  if (!count) return null;
  return (
    <Link className="rv-link" href={`/products/${slug}#reviews`} aria-label={t("{name} ได้ {r} จาก 5 ดาว ({n} รีวิว)", { name, r: rating?.toFixed(1) ?? "", n: count })} title={t("อ่านรีวิว")}>
      <Stars score={rating ?? 0} />
      <span>{`${rating?.toFixed(1)} (${count})`}</span>
    </Link>
  );
}
