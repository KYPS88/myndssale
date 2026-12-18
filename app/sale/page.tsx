import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { listProducts, type SortKey } from "@/lib/products";
import { saleLimitsOf } from "@/lib/store-menu";
import type { SP } from "@/lib/query";
import { ProductCard } from "@/components/ProductCard";
import { Weave } from "@/components/store/Weave";
import { GenderTags } from "@/components/store/GenderTags";
import { UrlSelect } from "@/components/store/UrlSelect";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: "Sale", description: t("สินค้าลดราคาจาก Mynds เสื้อผ้าใส่สบายสำหรับอากาศร้อน"), alternates: { canonical: "/sale" } };
}

const SORT_OPTIONS: [string, string][] = [
  ["", "ส่วนลดสูงสุด"],
  ["recommended", "เรียงตามแนะนำ"],
  ["price_asc", "ราคาต่ำไปสูง"],
  ["price_desc", "ราคาสูงไปต่ำ"],
  ["newest", "ใหม่ล่าสุด"],
  ["rating", "คะแนนรีวิวสูงสุด"],
];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function SalePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const t = await getT();
  const gender = one(sp.gender) === "UNISEX" || one(sp.gender) === "WOMEN" ? one(sp.gender) : "";
  const genders = gender ? [gender] : undefined;
  const limits = saleLimitsOf(listProducts({ sale: true, gender: genders, perPage: 500 }).items);
  const upto = Number(one(sp.upto)) || 0;
  const limit = limits.includes(upto) ? upto : limits[0] ?? 0;
  const sortRaw = one(sp.sort);
  const sort = (SORT_OPTIONS.some(([k]) => k === sortRaw) && sortRaw ? sortRaw : "discount") as SortKey;
  const inTier = listProducts({ sale: true, gender: genders, maxDiscount: limit || undefined, sort, perPage: 500 }).items;
  const types = [...new Set(inTier.map((c) => c.category))];
  const type = types.includes(one(sp.category)) ? one(sp.category) : "";
  const res = { items: type ? inTier.filter((c) => c.category === type) : inTier };
  const total = res.items.length;
  const href = (g: string) => {
    const u = new URLSearchParams();
    if (g) u.set("gender", g);
    return `/sale${u.size ? `?${u}` : ""}`;
  };
  return (
    <section id="products" className="collection solo sale-collection">
      <nav className="trail" aria-label={t("เส้นทางนำทาง")}>
        <Link href="/">{t("หน้าหลัก")}</Link>
        <span>/</span>
        {limit && limit !== limits[0] ? (
          <>
            <Link href={href(gender)}>Sale</Link>
            <span>/</span>{t("ลดสูงสุด {n}%", { n: limit })}
          </>
        ) : (
          "Sale"
        )}
      </nav>
      <div className="sale-intro">
        <Weave index={2} wide />
        <h1>SALE</h1>
        {limits.length > 0 && (
          <p>
            <Suspense fallback={<span>{t("ลดสูงสุด {n}%", { n: limit ?? 0 })}</span>}>
              <UrlSelect chooser name="upto" label={t("เลือกส่วนลดสูงสุด")} value={String(limit)} options={limits.map((n) => [String(n), t("ลดสูงสุด {n}%", { n })])} />
            </Suspense>
            <small>{t("ราคาและส่วนลดตามรายการสินค้าปัจจุบัน")}</small>
          </p>
        )}
      </div>
      <div className="bar sale-bar">
        <GenderTags current={gender} href={href} />
        <span className="sale-count" role="status">
          {t("{n} รายการ", { n: total })}
        </span>
        <div className="sale-tools">
          <Suspense fallback={null}>
            {types.length > 1 && (
              <UrlSelect name="category" label={t("ประเภทสินค้า")} value={type} options={[["", t("ทุกประเภท")], ...types.map((c): [string, string] => [c, t(c)])]} />
            )}
            <UrlSelect name="sort" label={t("เรียงสินค้าลดราคา")} value={sort === "discount" ? "" : sort} options={SORT_OPTIONS.map(([k, v]): [string, string] => [k, t(v)])} />
          </Suspense>
        </div>
      </div>
      {total > 0 ? (
        <div className="grid4 items">
          {res.items.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      ) : (
        <div className="empty">
          <p>{t("ยังไม่มีสินค้าลดราคาในหมวดนี้")}</p>
          <Link className="more mx-auto w-fit" href="/products">{t("แสดงสินค้าทั้งหมด")}</Link>
        </div>
      )}
    </section>
  );
}
