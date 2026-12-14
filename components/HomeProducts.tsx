"use client";

import Link from "next/link";
import { useState } from "react";
import { swatchBackground } from "@/lib/colors";
import { BENEFITS, type BenefitKey } from "@/lib/home";
import { Img } from "@/components/Img";
import { ArrowRightIcon, DropIcon, FeatherIcon, PlusIcon, StretchIcon, SunIcon, WindIcon } from "./icons";

export type HomeItem = {
  slug: string;
  name: string;
  category: string;
  group: string;
  groupLabel: string;
  description: string;
  price: number;
  compareAt: number | null;
  image: string | null;
  colors: string[];
  benefit: BenefitKey;
  bestSeller: boolean;
};
export type HomeGroup = { key: string; label: string; href: string };

const BENEFIT_ICON: Record<BenefitKey, typeof WindIcon> = {
  cool: WindIcon,
  quick: DropIcon,
  uv: SunIcon,
  stretch: StretchIcon,
  soft: FeatherIcon,
};

const baht = (n: number) => `฿${n.toLocaleString("th-TH")}`;

function Card({ p, priority }: { p: HomeItem; priority?: boolean }) {
  const Icon = BENEFIT_ICON[p.benefit];
  return (
    <Link href={`/products/${p.slug}`} className="group block">
      <div className="relative aspect-[299/333] overflow-hidden bg-[#e9f0f8]">
        <Img
          src={p.image}
          alt={p.name}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-cover mix-blend-multiply transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 border border-[#cfdbe8] bg-white/85 px-2.5 py-[7px] text-[10px] font-medium leading-none tracking-[0.08em] text-ink sm:left-4 sm:top-4">
          {p.bestSeller ? "BEST SELLER" : BENEFITS[p.benefit].tag}
        </span>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs text-ink sm:bottom-4 sm:left-4">
          <Icon className="h-3.5 w-3.5" /> {BENEFITS[p.benefit].label}
        </span>
        <span className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white text-ink transition group-hover:bg-[#cfe3fa] sm:bottom-4 sm:right-4" aria-hidden>
          <PlusIcon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 text-sm font-medium text-brand">{p.groupLabel}</p>
      <div className="mt-2 flex items-center gap-1.5">
        {p.colors.slice(0, 5).map((c) => (
          <span key={c} title={c} className="h-2.5 w-2.5 rounded-full border border-black/10" style={{ background: swatchBackground(c) }} />
        ))}
        {p.colors.length > 5 && <span className="text-[11px] text-muted">+{p.colors.length - 5}</span>}
      </div>
      <h3 className="mt-2.5 line-clamp-1 text-base font-medium text-ink">{p.name}</h3>
      {p.description && <p className="mt-2 line-clamp-1 text-sm text-muted">{p.description}</p>}
      <p className="mt-2.5 flex items-baseline gap-2 text-base font-semibold text-ink">
        <span className={p.compareAt ? "text-sale" : ""}>{baht(p.price)}</span>
        {p.compareAt ? <s className="text-sm font-normal text-muted">{baht(p.compareAt)}</s> : null}
      </p>
    </Link>
  );
}

export function HomeProducts({ items, groups }: { items: HomeItem[]; groups: HomeGroup[] }) {
  const [group, setGroup] = useState("all");
  const [cat, setCat] = useState("all");
  const inGroup = group === "all" ? items : items.filter((p) => p.group === group);
  const cats = [...new Set(inGroup.map((p) => p.category))];
  const shown = cat === "all" ? inGroup : inGroup.filter((p) => p.category === cat);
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
        {shown.map((p, i) => <Card key={p.slug} p={p} priority={i < 4} />)}
      </div>
    </section>
  );
}
