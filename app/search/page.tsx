import type { Metadata } from "next";
import Link from "next/link";
import { listProducts } from "@/lib/products";
import type { SP } from "@/lib/query";
import { ProductCard } from "@/components/ProductCard";
import { SearchLine } from "@/components/store/SearchLine";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("ค้นหาสินค้า"), robots: { index: false, follow: true } };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 100).trim();
  const res = listProducts({ q: q || undefined, sort: "recommended", perPage: 500 });
  const t = await getT();
  return (
    <section id="products" className="collection solo">
      <nav className="trail" aria-label={t("เส้นทางนำทาง")}>
        <Link href="/">{t("หน้าหลัก")}</Link>
        <span>/</span>{t("ค้นหา")}
      </nav>
      <div className="sectionTitle">
        <h1>{t("ค้นหาสินค้า")}</h1>
        <span>{t("{n} รายการ", { n: res.total })}</span>
      </div>
      <SearchLine initial={q} />
      {res.total > 0 ? (
        <div className="grid4 items">
          {res.items.map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      ) : (
        <div className="empty">
          <p>{t("ไม่พบสินค้าที่ตรงกับ “{q}”", { q })}</p>
          <Link className="more mx-auto w-fit" href="/search">{t("แสดงสินค้าทั้งหมด")}</Link>
        </div>
      )}
    </section>
  );
}
