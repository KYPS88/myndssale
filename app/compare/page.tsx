import type { Metadata } from "next";
import { getLang, getT } from "@/lib/lang-server";
import { makeT, productName } from "@/lib/i18n";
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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("เปรียบเทียบสินค้า"), robots: { index: false, follow: true } };
}

type Row = [string, (p: Product) => React.ReactNode];

export default async function ComparePage({ searchParams }: { searchParams: Promise<SP> }) {
  const lang = await getLang();
  const t = makeT(lang);
  const nm = (p: Product) => productName(lang, p.name, p.name_en);
  const raw = (await searchParams).items;
  const slugs = [...new Set((Array.isArray(raw) ? raw.join(",") : raw ?? "").split(",").map((s) => s.trim()).filter(Boolean))].slice(0, COMPARE_MAX);
  const models = slugs.map((s) => getProductBySlug(s)).filter((p): p is Product => !!p && sellable(p).length > 0);
  const cards = new Map(models.map((p) => [p.slug, toCard(p)]));
  const count = models.length;
  const sections: { title: string; rows: Row[] }[] = [
    {
      title: t("ข้อมูลสินค้า"),
      rows: [
        [t("นวัตกรรม"), (p) => {
          const i = innovationOf(p.technology);
          return i ? <Link className="cmp-tech" href={`/innovations/${i.slug}`}>{i.tech}</Link> : p.technology ?? "—";
        }],
        [t("จุดเด่น"), (p) => (lang === "th" ? p.short_description ?? p.features ?? "—" : "—")],
        [t("ราคา"), (p) => { const c = cards.get(p.slug)!; return <Price price={c.price} maxPrice={c.maxPrice} compareAt={c.compareAt} />; }],
        [t("คะแนนและรีวิว"), (p) => (p.review_count ? <RatingLink slug={p.slug} name={nm(p)} rating={p.rating} count={p.review_count} /> : t("ยังไม่มีรีวิว"))],
        [t("สถานะ"), (p) => (cards.get(p.slug)!.inStock ? t("มีสินค้า") : t("สินค้าหมดชั่วคราว"))],
      ],
    },
    {
      title: t("ทรง สี และขนาด"),
      rows: [
        [t("ประเภท"), (p) => `${t(p.category)} ${t(GENDER_LABEL[p.gender] ?? "")}`],
        [t("สีที่มี"), (p) => {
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
        [t("ไซซ์ที่มี"), (p) => [...new Set(sellable(p).map((v) => v.size))].sort((a, b) => sizeRank(a) - sizeRank(b)).join(" · ")],
        [t("วัสดุ"), (p) => (lang === "th" ? p.material ?? "—" : "—")],
      ],
    },
    { title: t("รายละเอียดนวัตกรรม"), rows: [[t("เกี่ยวกับเนื้อผ้า"), (p) => { const d = innovationOf(p.technology)?.detail; return d ? t(d) : "—"; }]] },
  ];
  const n = { "--n": count } as React.CSSProperties;
  return (
    <section className="cmp-page">
      <CompareSync items={models.map((p) => ({ slug: p.slug, name: nm(p), image: cards.get(p.slug)!.image }))} />
      <div className="cmp-nav">
        <Link href="/products">{t("กลับไปเลือกสินค้า")}</Link>
        {count > 0 && <CompareClear />}
      </div>
      <div className="cmp-heading">
        <h1>
          {t("เปรียบเทียบสินค้า")} <small>({count}/{COMPARE_MAX})</small>
        </h1>
        {count < COMPARE_MAX && (
          <Link href="/products">
            <Icon name="plus" size={18} />
            {t("เพิ่มรุ่น")}
          </Link>
        )}
      </div>
      {count === 0 ? (
        <div className="empty">
          <p>{t("กด “เปรียบเทียบ” ใต้การ์ดสินค้า เลือกได้สูงสุด 3 รุ่นเพื่อเทียบรายละเอียด")}</p>
          <Link className="solid dark" href="/products">{t("เลือกสินค้า")}</Link>
        </div>
      ) : (
        <>
          {count === 1 && <p className="cmp-hint">{t("เลือกเพิ่มอีกหนึ่งรุ่นเพื่อเทียบกัน")}</p>}
          {count === 3 && <p className="cmp-hint swipe-help">{t("เลื่อนซ้ายขวาเพื่อดูครบทั้ง 3 รุ่น")}</p>}
          <div className="cmp-scroll" tabIndex={0} role="region" aria-label={t("ตารางเปรียบเทียบสินค้า")}>
            <div className={`cmp-table cmp-n${count}`} style={n}>
              <div className="cmp-row cmp-heads">
                {models.map((p) => {
                  const c = cards.get(p.slug)!;
                  return (
                    <div key={p.slug} className="cmp-model">
                      <div className="cmp-picture">
                        <Link className="cmp-open" href={`/products/${p.slug}`} aria-label={t("เปิดรายละเอียด {name}", { name: nm(p) })}>
                          {c.image ? <img src={c.image} alt={nm(p)} /> : null}
                        </Link>
                        <CompareRemove slug={p.slug} name={nm(p)} rest={models.filter((o) => o !== p).map((o) => o.slug)} />
                      </div>
                      <h2>{nm(p)}</h2>
                      <div className="cmp-actions">
                        <Link className="solid" href={`/products/${p.slug}`}>{t("ดูสินค้า")}</Link>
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
                        <div key={p.slug} aria-label={`${nm(p)} ${label}`}>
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
