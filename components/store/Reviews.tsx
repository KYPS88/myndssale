import { listProductReviews, ratingBreakdown } from "@/lib/reviews";
import { Stars } from "./Stars";
import { ReviewForm } from "./ReviewForm";
import { getLang } from "@/lib/lang-server";
import { makeT } from "@/lib/i18n";

const date = (s: string, lang: string) => new Date(s.replace(" ", "T") + "Z").toLocaleDateString(lang === "en" ? "en-GB" : "th-TH", { day: "numeric", month: "short", year: "numeric" });

/** ส่วนรีวิวในหน้าสินค้า — แสดงเฉพาะรีวิวที่อนุมัติแล้ว */
export async function Reviews({ productId, rating, count, sizes }: { productId: number; rating: number | null; count: number; sizes: string[] }) {
  const lang = await getLang();
  const t = makeT(lang);
  const reviews = count ? listProductReviews(productId) : [];
  const bars = count ? ratingBreakdown(productId) : [0, 0, 0, 0, 0];
  return (
    <section id="reviews" className="mt-16 scroll-mt-24 border-t border-line pt-10">
      <div className="sectionTitle">
        <h2>{t("รีวิวจากลูกค้า")}</h2>
        <span>{t("{n} รีวิว", { n: count })}</span>
      </div>
      <div className="grid gap-10 md:grid-cols-[280px_1fr]">
        <div>
          {count ? (
            <>
              <div className="rv-big flex items-center gap-3">
                <span className="text-4xl font-semibold">{rating?.toFixed(1)}</span>
                <Stars score={rating ?? 0} />
              </div>
              <p className="mt-1 text-sm text-muted">{t("จาก {n} รีวิว", { n: count })}</p>
              <ul className="mt-4 space-y-1.5 text-sm" aria-label={t("จำนวนรีวิวแยกตามดาว")}>
                {bars.map((n, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-9">{t("{n} ดาว", { n: 5 - i })}</span>
                    <span className="h-2 flex-1 bg-soft">
                      <span className="block h-full bg-brand" style={{ width: `${(n / count) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right text-muted">{n}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm leading-6 text-muted">{t("ยังไม่มีรีวิวสำหรับสินค้านี้ เป็นคนแรกที่รีวิวได้เลย")}</p>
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
                  <span className="sr-only">{t("{n} จาก 5 ดาว", { n: r.rating })}</span>
                  <strong className="text-sm font-semibold">{r.name}</strong>
                  {r.verified ? <span className="bg-soft px-2 py-0.5 text-xs text-brand">{t("ลูกค้าที่ซื้อแล้ว")}</span> : null}
                  <span className="text-xs text-muted">{date(r.created_at, lang)}</span>
                </div>
                {r.size && <p className="mt-1 text-xs text-muted">{t("ไซซ์ที่ซื้อ")}: {r.size}</p>}
                <p className="mt-2 whitespace-pre-line text-[.95rem] leading-7">{r.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
