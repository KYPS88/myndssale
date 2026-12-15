import Link from "next/link";

/** ดาว 5 ดวง เติมสีตามคะแนน (รองรับทศนิยม) */
export function Stars({ score }: { score: number }) {
  return (
    <span className="rv-stars" aria-hidden="true">
      <span>★★★★★</span>
      <span style={{ width: `${Math.max(0, Math.min(5, score)) * 20}%` }}>★★★★★</span>
    </span>
  );
}

/** ลิงก์คะแนนใต้การ์ดสินค้า → ส่วนรีวิวในหน้าสินค้า */
export function RatingLink({ slug, name, rating, count }: { slug: string; name: string; rating: number | null; count: number }) {
  const label = count ? `${name} ได้ ${rating?.toFixed(1)} จาก 5 ดาว (${count} รีวิว)` : `ยังไม่มีรีวิว ${name}`;
  return (
    <Link className="rv-link" href={`/products/${slug}#reviews`} aria-label={label} title={count ? "อ่านรีวิว" : "เขียนรีวิวแรก"}>
      <Stars score={rating ?? 0} />
      <span className={count ? undefined : "rv-none"}>{count ? `${rating?.toFixed(1)} (${count})` : "(0)"}</span>
    </Link>
  );
}
