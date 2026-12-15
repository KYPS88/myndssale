"use client";

import { useState } from "react";
import Link from "next/link";
import type { ProductCard as Card } from "@/lib/products";
import { swatchBackground } from "@/lib/colors";
import { Icon } from "@/components/store/Icon";
import { CompareToggle } from "@/components/store/Compare";
import { RatingLink } from "@/components/store/Stars";

const GENDER_LABEL: Record<string, string> = { UNISEX: "Unisex", WOMEN: "ผู้หญิง", KIDS: "เด็ก" };

const baht = (n: number) => `฿${n.toLocaleString("th-TH")}`;

export function Price({ price, maxPrice, compareAt, className = "" }: { price: number; maxPrice?: number; compareAt?: number | null; className?: string }) {
  const range = maxPrice && maxPrice > price ? ` – ${baht(maxPrice)}` : "";
  if (!compareAt) return <span className={className}>{baht(price)}{range}</span>;
  return (
    <span className={`price-deal ${className}`}>
      <s>
        <span className="sr-only">ราคาปกติ </span>
        {baht(compareAt)}
      </s>
      <strong>
        <span className="sr-only">ราคาลด </span>
        {baht(price)}
        {range}
      </strong>
    </span>
  );
}


/** การ์ดสินค้าตามโครง Figma: รูป + ป้ายลด + ปุ่ม +, สีที่เลือกได้, ชื่อ, ประเภท · นวัตกรรม, ราคา, ปุ่มเปรียบเทียบ */
export function ProductCard({ p, priority }: { p: Card; priority?: boolean }) {
  const [shade, setShade] = useState(0);
  const color = p.colors[shade];
  const image = color?.image || p.image;
  const href = `/products/${p.slug}${color && shade > 0 ? `?color=${encodeURIComponent(color.name)}` : ""}`;
  const type = `${p.category} ${GENDER_LABEL[p.gender] ?? ""}`.trim();
  return (
    <article className="product">
      <Link className={`flat${p.inStock ? "" : " is-soldout"}`} href={href} aria-label={`ดูรายละเอียด ${p.name}`}>
        {p.discountPct > 0 && <span className="sale-mark">−{p.discountPct}%</span>}
        {!p.inStock && <span className="sold-label">สินค้าหมด</span>}
        {image ? <img src={image} alt={p.name} loading={priority ? "eager" : "lazy"} /> : null}
        <span className="quick">
          <Icon name="plus" size={19} />
        </span>
      </Link>
      {p.colors.length > 0 && (
        <div className="swatches">
          {p.colors.slice(0, 8).map((c, i) => (
            <button key={c.name} type="button" onClick={() => setShade(i)} title={c.name} aria-label={`สี ${c.name}`} aria-pressed={shade === i}>
              <span style={{ background: swatchBackground(c.name) }} />
            </button>
          ))}
        </div>
      )}
      <h3>
        <Link href={href}>{p.name}</Link>
      </h3>
      <p className="meta">
        <span className="whitespace-nowrap">{type}</span>
        {p.technology && (
          <>
            <span> · </span>
            <span className="whitespace-nowrap">นวัตกรรม {p.technology}</span>
          </>
        )}
      </p>
      <b>
        <Price price={p.price} maxPrice={p.maxPrice} compareAt={p.compareAt} />
      </b>
      <CompareToggle item={{ slug: p.slug, name: p.name, image: p.image }}>
        <RatingLink slug={p.slug} name={p.name} rating={p.rating} count={p.reviewCount} />
      </CompareToggle>
    </article>
  );
}
