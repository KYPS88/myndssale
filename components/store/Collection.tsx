"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductCard as Card } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { useT } from "@/components/LangProvider";

const GENDERS: [string, string][] = [["", "ทั้งหมด"], ["UNISEX", "ผู้ชาย"], ["WOMEN", "ผู้หญิง"]];

/** "สินค้าของเรา" หน้าแรก: เลือกกลุ่ม ผู้ชาย/ผู้หญิง และประเภทสินค้าได้ทันทีโดยไม่โหลดหน้าใหม่ */
export function Collection({ items, title = "สินค้าของเรา", limit }: { items: Card[]; title?: string; limit?: number }) {
  const t = useT();
  const [gender, setGender] = useState("");
  const [type, setType] = useState("");
  const group = items.filter((p) => !gender || p.gender === gender);
  const types = [...new Set(group.map((p) => p.category))];
  const current = types.includes(type) ? type : "";
  const matches = group.filter((p) => !current || p.category === current);
  const more = new URLSearchParams();
  if (gender) more.set("gender", gender);
  if (current) more.set("category", current);
  return (
    <section id="products" className="collection">
      <div className="sectionTitle">
        <h2>{t(title)}</h2>
        <span>{t("{n} รายการ", { n: matches.length })}</span>
      </div>
      <div className="bar">
        <div className="tags" aria-label={t("กลุ่มสินค้า")}>
          {GENDERS.map(([g, label]) => (
            <button key={label} type="button" aria-pressed={gender === g} onClick={() => setGender(g)}>
              {t(label)}
            </button>
          ))}
        </div>
        {types.length > 1 && (
          <select aria-label={t("ประเภทสินค้า")} value={current} onChange={(e) => setType(e.target.value)}>
            <option value="">{t("ทุกประเภท")}</option>
            {types.map((c) => (
              <option key={c} value={c}>
                {t(c)}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="grid4 items">
        {(limit ? matches.slice(0, limit) : matches).map((p) => (
          <ProductCard key={p.slug} p={p} />
        ))}
      </div>
      {limit != null && matches.length > limit && (
        <div className="mt-10 flex justify-center">
          <Link className="solid dark" href={`/products${more.size ? `?${more}` : ""}`}>
            {t("ดูสินค้าทั้งหมด")} ({matches.length})
          </Link>
        </div>
      )}
    </section>
  );
}
