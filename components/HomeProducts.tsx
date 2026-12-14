"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductCard as ProductCardData } from "@/lib/products";
import { ProductCard } from "./ProductCard";
import { ArrowRightIcon } from "./icons";


export type HomeItem = { card: ProductCardData; group: string; groupLabel: string; bestSeller: boolean };
export type HomeGroup = { key: string; label: string; href: string };

export function HomeProducts({ items, groups }: { items: HomeItem[]; groups: HomeGroup[] }) {
  const [group, setGroup] = useState("all");
  const [cat, setCat] = useState("all");
  const inGroup = group === "all" ? items : items.filter((p) => p.group === group);
  const cats = [...new Set(inGroup.map((p) => p.card.category))];
  const shown = cat === "all" ? inGroup : inGroup.filter((p) => p.card.category === cat);
  const allHref = groups.find((g) => g.key === group)?.href ?? "/products";

  const tabs = [{ key: "all", label: "ทุกคอลเลกชัน", count: items.length }, ...groups.map((g) => ({ key: g.key, label: g.label, count: items.filter((p) => p.group === g.key).length }))];

  return (
    <section className="mx-auto mt-14 w-full max-w-[1288px] px-4 sm:px-6 lg:mt-[86px]">
      <div className="-mx-4 flex gap-2 overflow-x-auto border-b border-[#c9d9ea] px-4 pb-4 sm:mx-0 sm:px-0" role="tablist" aria-label="กลุ่มสินค้า">
        {tabs.map((t) => {
          const on = t.key === group;
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={on}
              onClick={() => {
                setGroup(t.key);
                setCat("all");
              }}
              className={`inline-flex h-11 shrink-0 items-center gap-2.5 rounded-full px-5 text-sm font-medium transition ${on ? "bg-brand text-white" : "bg-[#e6eef7] text-brand hover:bg-[#dbe7f4]"}`}
            >
              {t.label}
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white px-1.5 text-xs text-brand">{t.count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-9 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted">Designed for your everyday</p>
          <h2 className="mt-3 text-2xl font-medium text-ink sm:text-[30px]">ไอเท็มโปรด ที่คิดมาเพื่อคุณ</h2>
        </div>
        <Link href={allHref} className="group inline-flex items-center gap-3 text-sm text-ink">
          <span className="border-b border-ink pb-0.5">ดูสินค้าทั้งหมด</span>
          <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {["all", ...cats].map((c) => {
            const on = c === cat;
            return (
              <button
                key={c}
                onClick={() => setCat(c)}
                aria-pressed={on}
                className={`h-11 rounded-full border px-6 text-sm transition ${on ? "border-brand bg-brand text-white" : "border-[#cdd9e6] text-ink hover:border-brand"}`}
              >
                {c === "all" ? "ทั้งหมด" : c}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-muted">{shown.length} ไอเท็มที่เลือกมาเพื่อคุณ</p>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
        {shown.map((p, i) => <ProductCard key={p.card.slug} p={p.card} label={p.groupLabel} bestSeller={p.bestSeller} priority={i < 4} />)}
      </div>
    </section>
  );
}
