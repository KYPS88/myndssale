import { listProductReviews, ratingBreakdown } from "@/lib/reviews";
import { Stars } from "./Stars";
import { ReviewForm } from "./ReviewForm";

const date = (s: string) => new Date(s.replace(" ", "T") + "Z").toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });

/** ส่วนรีวิวในหน้าสินค้า — แสดงเฉพาะรีวิวที่อนุมัติแล้ว */
export function Reviews({ productId, rating, count, sizes }: { productId: number; rating: number | null; count: number; sizes: string[] }) {
  const reviews = count ? listProductReviews(productId) : [];
  const bars = count ? ratingBreakdown(productId) : [0, 0, 0, 0, 0];
  return (
    <section id="reviews" className="mt-16 scroll-mt-24 border-t border-line pt-10">
      <div className="sectionTitle">
        <h2>รีวิวจากลูกค้า</h2>
        <span>{count} รีวิว</span>
      </div>
      <div className="grid gap-10 md:grid-cols-[280px_1fr]">
        <div>
          {count ? (
            <>
              <div className="rv-big flex items-center gap-3">
                <span className="text-4xl font-semibold">{rating?.toFixed(1)}</span>
                <Stars score={rating ?? 0} />
              </div>
              <p className="mt-1 text-sm text-muted">จาก {count} รีวิว</p>
              <ul className="mt-4 space-y-1.5 text-sm" aria-label="จำนวนรีวิวแยกตามดาว">
                {bars.map((n, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-9">{5 - i} ดาว</span>
                    <span className="h-2 flex-1 bg-soft">
                      <span className="block h-full bg-brand" style={{ width: `${(n / count) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right text-muted">{n}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm leading-6 text-muted">ยังไม่มีรีวิวสำหรับสินค้านี้ เป็นคนแรกที่รีวิวได้เลย</p>
          )}
          <div className="mt-6">
            <ReviewForm productId={productId} sizes={sizes} />
          </div>
        </div>
        {reviews.length > 0 && (
          <ul className="divide-y divide-line">
            {reviews.map((r) => (
              <li key={r.id} className="py-5 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars score={r.rating} />
                  <span className="sr-only">{r.rating} จาก 5 ดาว</span>
                  <strong className="text-sm font-semibold">{r.name}</strong>
                  {r.verified ? <span className="bg-soft px-2 py-0.5 text-xs text-brand">ลูกค้าที่ซื้อแล้ว</span> : null}
                  <span className="text-xs text-muted">{date(r.created_at)}</span>
                </div>
                {r.size && <p className="mt-1 text-xs text-muted">ไซซ์ที่ซื้อ: {r.size}</p>}
                <p className="mt-2 whitespace-pre-line text-[.95rem] leading-7">{r.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
