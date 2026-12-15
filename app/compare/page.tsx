import type { Metadata } from "next";
import Link from "next/link";
import { GENDER_LABEL, getProductBySlug, sellable, toCard, type Product } from "@/lib/products";
import { sizeRank } from "@/lib/catalog";
import { innovationOf } from "@/lib/innovations";
import { swatchBackground } from "@/lib/colors";
import type { SP } from "@/lib/query";
import { Price } from "@/components/store/Price";
import { COMPARE_MAX } from "@/lib/compare";
import { CompareClear, CompareRemove, CompareSync } from "@/components/store/CompareControls";
import { Icon } from "@/components/store/Icon";
import { RatingLink } from "@/components/store/Stars";

export const metadata: Metadata = { title: "เปรียบเทียบสินค้า", robots: { index: false, follow: true } };

type Row = [string, (p: Product) => React.ReactNode];

export default async function ComparePage({ searchParams }: { searchParams: Promise<SP> }) {
  const raw = (await searchParams).items;
  const slugs = [...new Set((Array.isArray(raw) ? raw.join(",") : raw ?? "").split(",").map((s) => s.trim()).filter(Boolean))].slice(0, COMPARE_MAX);
  const models = slugs.map((s) => getProductBySlug(s)).filter((p): p is Product => !!p && sellable(p).length > 0);
  const cards = new Map(models.map((p) => [p.slug, toCard(p)]));
  const count = models.length;
  const sections: { title: string; rows: Row[] }[] = [
    {
      title: "ข้อมูลสินค้า",
      rows: [
        ["นวัตกรรม", (p) => {
          const i = innovationOf(p.technology);
          return i ? <Link className="cmp-tech" href={`/innovations/${i.slug}`}>{i.tech}</Link> : p.technology ?? "—";
        }],
        ["จุดเด่น", (p) => p.short_description ?? p.features ?? "—"],
        ["ราคา", (p) => { const c = cards.get(p.slug)!; return <Price price={c.price} maxPrice={c.maxPrice} compareAt={c.compareAt} />; }],
        ["คะแนนและรีวิว", (p) => (p.review_count ? <RatingLink slug={p.slug} name={p.name} rating={p.rating} count={p.review_count} /> : "ยังไม่มีรีวิว")],
        ["สถานะ", (p) => (cards.get(p.slug)!.inStock ? "มีสินค้า" : "สินค้าหมดชั่วคราว")],
      ],
    },
    {
      title: "ทรง สี และขนาด",
      rows: [
        ["ประเภท", (p) => `${p.category} ${GENDER_LABEL[p.gender] ?? ""}`],
        ["สีที่มี", (p) => {
          const colors = [...new Set(sellable(p).map((v) => v.color))];
          return (
            <>
              <div className="swatches">
                {colors.map((c) => <span key={c} title={c} style={{ background: swatchBackground(c) }} />)}
              </div>
              {colors.join(" · ")}
            </>
          );
        }],
        ["ไซซ์ที่มี", (p) => [...new Set(sellable(p).map((v) => v.size))].sort((a, b) => sizeRank(a) - sizeRank(b)).join(" · ")],
        ["วัสดุ", (p) => p.material ?? "—"],
      ],
    },
    { title: "รายละเอียดนวัตกรรม", rows: [["เกี่ยวกับเนื้อผ้า", (p) => innovationOf(p.technology)?.detail ?? "—"]] },
  ];
  const n = { "--n": count } as React.CSSProperties;
  return (
    <section className="cmp-page">
      <CompareSync items={models.map((p) => ({ slug: p.slug, name: p.name, image: cards.get(p.slug)!.image }))} />
      <div className="cmp-nav">
        <Link href="/products">กลับไปเลือกสินค้า</Link>
        {count > 0 && <CompareClear />}
      </div>
      <div className="cmp-heading">
        <h1>
          เปรียบเทียบสินค้า <small>({count}/{COMPARE_MAX})</small>
        </h1>
        {count < COMPARE_MAX && (
          <Link href="/products">
            <Icon name="plus" size={18} />
            เพิ่มรุ่น
          </Link>
        )}
      </div>
      {count === 0 ? (
        <div className="empty">
          <p>กด “เปรียบเทียบ” ใต้การ์ดสินค้า เลือกได้สูงสุด 3 รุ่นเพื่อเทียบรายละเอียด</p>
          <Link className="solid dark" href="/products">เลือกสินค้า</Link>
        </div>
      ) : (
        <>
          {count === 1 && <p className="cmp-hint">เลือกเพิ่มอีกหนึ่งรุ่นเพื่อเทียบกัน</p>}
          {count === 3 && <p className="cmp-hint swipe-help">เลื่อนซ้ายขวาเพื่อดูครบทั้ง 3 รุ่น</p>}
          <div className="cmp-scroll" tabIndex={0} role="region" aria-label="ตารางเปรียบเทียบสินค้า">
            <div className={`cmp-table cmp-n${count}`} style={n}>
              <div className="cmp-row cmp-heads">
                {models.map((p) => {
                  const c = cards.get(p.slug)!;
                  return (
                    <div key={p.slug} className="cmp-model">
                      <div className="cmp-picture">
                        <Link className="cmp-open" href={`/products/${p.slug}`} aria-label={`เปิดรายละเอียด ${p.name}`}>
                          {c.image ? <img src={c.image} alt={p.name} /> : null}
                        </Link>
                        <CompareRemove slug={p.slug} name={p.name} rest={models.filter((o) => o !== p).map((o) => o.slug)} />
                      </div>
                      <h2>{p.name}</h2>
                      <div className="cmp-actions">
                        <Link className="solid" href={`/products/${p.slug}`}>ดูสินค้า</Link>
                      </div>
                    </div>
                  );
                })}
              </div>
              {sections.map((s) => (
                <details key={s.title} open>
                  <summary>
                    <span>{s.title}</span>
                    <Icon name="right" size={18} />
                  </summary>
                  {s.rows.map(([label, value]) => (
                    <div className="cmp-row cmp-fields" key={label}>
                      {models.map((p) => (
                        <div key={p.slug} aria-label={`${p.name} ${label}`}>
                          <small>{label}</small>
                          {value(p)}
                        </div>
                      ))}
                    </div>
                  ))}
                </details>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
