"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "./Icon";
import { useLang } from "@/components/LangProvider";
import { hasTranslation, makeT, productName } from "@/lib/i18n";

export type BannerPick = { slug: string; name: string; nameEn: string | null; line: string; price: number; compareAt: number | null };

const num = (n: number) => n.toLocaleString("en-US");

/** แบนเนอร์ภาพ Lifestyle เต็มจอ (ผู้หญิง/ผู้ชาย) ตามไฟล์ Figma: LIMITED OFFER · ชื่อรุ่น · ราคา · เลือกซื้อ + ปุ่มหยุดภาพเคลื่อนไหว */
export function LookBanner({ group, image, alt, pick }: { group: "women" | "men"; image: string; alt: string; pick: BannerPick }) {
  const lang = useLang();
  const t = makeT(lang);
  const [paused, setPaused] = useState(false);
  const name = productName(lang, pick.name, pick.nameEn);
  const sale = pick.compareAt != null && pick.compareAt > pick.price;
  return (
    <div className={`look-film${paused ? " is-paused" : ""}`}>
      <Link className={`look-banner ${group}`} href={`/products/${pick.slug}`} aria-label={t("เลือกซื้อ {name}", { name })}>
        <span className="look-art">
          <img src={image} alt={t(alt)} loading="lazy" />
        </span>
        <span className="look-info">
          {sale && <span className="look-offer">LIMITED OFFER</span>}
          <strong>{name}</strong>
          {pick.line && hasTranslation(lang, pick.line) && <span>{t(pick.line)}</span>}
          <span className="look-price">
            {num(pick.price)} {t("บาท")}
            {sale && <s>{num(pick.compareAt!)} {t("บาท")}</s>}
          </span>
          <span className="look-link">
            {t("เลือกซื้อ")} <Icon name="arrow" size={18} />
          </span>
        </span>
      </Link>
      <button
        type="button"
        className="film-pause"
        aria-pressed={paused}
        aria-label={t(paused ? "เล่นภาพเคลื่อนไหว {name}" : "หยุดภาพเคลื่อนไหว {name}", { name })}
        onClick={() => setPaused((v) => !v)}
      >
        <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.2" fill="#07182333" />
          {paused ? <path fill="white" d="M10 7.6v8.8l6-4.4Z" /> : <path stroke="white" strokeWidth="1.6" d="M10 8v8m4-8v8" />}
        </svg>
      </button>
    </div>
  );
}
