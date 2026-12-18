"use client";

import { useState } from "react";
import Link from "next/link";
import type { ProductCard as Card } from "@/lib/products";
import { swatchBackground } from "@/lib/colors";
import { Icon } from "@/components/store/Icon";
import { CompareToggle } from "@/components/store/Compare";
import { RatingLink } from "@/components/store/Stars";
import { useQuickView } from "@/components/store/QuickView";
import { Price } from "@/components/store/Price";
import { useLang } from "@/components/LangProvider";
import { makeT, productName } from "@/lib/i18n";

export { Price };

const GENDER_LABEL: Record<string, string> = { UNISEX: "Unisex", WOMEN: "ผู้หญิง", KIDS: "เด็ก" };

/** การ์ดสินค้าตามโครง Figma: รูป + ป้ายลด + ปุ่ม +, สีที่เลือกได้, ชื่อ, ประเภท · นวัตกรรม, ราคา, ปุ่มเปรียบเทียบ */
export function ProductCard({ p, priority }: { p: Card; priority?: boolean }) {
  const [shade, setShade] = useState(0);
  const lang = useLang();
  const t = makeT(lang);
  const name = productName(lang, p.name, p.nameEn);
  const color = p.colors[shade];
  const image = color?.image || p.image;
  const href = `/products/${p.slug}${color && shade > 0 ? `?color=${encodeURIComponent(color.name)}` : ""}`;
  const type = `${t(p.category)} ${t(GENDER_LABEL[p.gender] ?? "")}`.trim();
  const quick = useQuickView();
  // คลิกปกติเปิดหน้าต่างเลือกสี/ไซซ์ (เหมือนไฟล์ Figma) · คลิกพร้อม Ctrl/Cmd หรือคลิกกลางยังเปิดหน้าสินค้าได้
  const openQuick = (e: React.MouseEvent) => {
    if (!quick || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    quick(p.slug, shade > 0 ? color?.name : undefined);
  };
  return (
    <article className="product">
      <Link className={`flat${p.inStock ? "" : " is-soldout"}`} href={href} aria-label={t("ดูรายละเอียด {name}", { name })} onClick={openQuick}>
        {p.discountPct > 0 && <span className="sale-mark">−{p.discountPct}%</span>}
        {!p.inStock && <span className="sold-label">{t("สินค้าหมด")}</span>}
        {image ? <img src={image} alt={name} loading={priority ? "eager" : "lazy"} /> : null}
        <span className="quick">
          <Icon name="plus" size={19} />
        </span>
      </Link>
      {p.colors.length > 0 && (
        <div className="swatches">
          {p.colors.slice(0, 8).map((c, i) => (
            <button key={c.name} type="button" onClick={() => setShade(i)} title={c.name} aria-label={t("สี {name}", { name: c.name })} aria-pressed={shade === i}>
              <span style={{ background: swatchBackground(c.name) }} />
            </button>
          ))}
        </div>
      )}
      <h3>
        <Link href={href}>{name}</Link>
      </h3>
      <p className="meta">
        <span className={lang === "th" ? "whitespace-nowrap" : undefined}>{type}</span>
        {p.technology && (
          <>
            <span> · </span>
            <span className="whitespace-nowrap">{t("นวัตกรรม")} {p.technology}</span>
          </>
        )}
      </p>
      <b>
        <Price price={p.price} maxPrice={p.maxPrice} compareAt={p.compareAt} />
      </b>
      <CompareToggle item={{ slug: p.slug, name, image: p.image }}>
        <RatingLink slug={p.slug} name={name} rating={p.rating} count={p.reviewCount} />
      </CompareToggle>
    </article>
  );
}
