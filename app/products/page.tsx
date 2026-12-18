import type { Metadata } from "next";
import Link from "next/link";
import { listProducts, GENDER_LABEL } from "@/lib/products";
import { parseListQuery, type SP } from "@/lib/query";
import { ProductCard } from "@/components/ProductCard";
import { Filters } from "@/components/Filters";
import { getT } from "@/lib/lang-server";
import type { T } from "@/lib/i18n";

function heading(q: ReturnType<typeof parseListQuery>, t: T): string {
  if (q.q) return t("ผลการค้นหา “{q}”", { q: q.q });
  if (q.sale) return "Sale";
  if (q.title) return q.title;
  if (q.category?.length === 1) return t(q.category[0]);
  if (q.gender?.length === 1) return q.gender[0] === "UNISEX" ? t("สินค้าผู้ชาย") : t(`สินค้า${GENDER_LABEL[q.gender[0]] ?? ""}`);
  if (q.collection?.length === 1) return q.collection[0];
  if (q.tech?.length === 1) return t("คอลเลกชัน {name}", { name: q.tech[0] });
  return t("สินค้าทั้งหมด");
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const q = parseListQuery(await searchParams);
  const t = await getT();
  const title = heading(q, t);
  return {
    title,
    description: t("{title} จาก Mynds เสื้อผ้าใส่สบายสำหรับอากาศร้อน เลือกสี ไซซ์ และราคาได้ตามต้องการ", { title }),
    alternates: { canonical: q.category?.length === 1 ? `/products?category=${encodeURIComponent(q.category[0])}` : "/products" },
    robots: q.q || (q.page ?? 1) > 1 ? { index: false, follow: true } : undefined,
  };
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = parseListQuery(sp);
  const res = listProducts(q);
  const t = await getT();
  const pageHref = (page: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (v != null && k !== "page") u.set(k, Array.isArray(v) ? v.join(",") : v);
    if (page > 1) u.set("page", String(page));
    return `/products?${u}`;
  };

  const title = heading(q, t);
  return (
    <section id="products" className="collection solo">
      <nav className="trail" aria-label={t("เส้นทางนำทาง")}>
        <Link href="/">{t("หน้าหลัก")}</Link>
        <span>/</span>
        {title}
      </nav>
      <div className="sectionTitle">
        <h1>{title}</h1>
        <span>{t("{n} รายการ", { n: res.total })}</span>
      </div>
      <Filters facets={res.facets} total={res.total} />
      {res.items.length === 0 ? (
        <div className="empty">
          <p>{t("ไม่พบสินค้าที่ตรงกับเงื่อนไข ลองค้นหาด้วยคำอื่น หรือล้างตัวกรองบางรายการ")}</p>
          <Link href="/products" className="more mx-auto w-fit">{t("แสดงสินค้าทั้งหมด")}</Link>
        </div>
      ) : (
        <div className="grid4 items">
          {res.items.map((p, i) => <ProductCard key={p.slug} p={p} priority={i < 4} />)}
        </div>
      )}
      {res.pages > 1 && (
        <nav className="mt-12 flex justify-center gap-1" aria-label={t("เปลี่ยนหน้า")}>
          {Array.from({ length: res.pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={pageHref(n)} aria-current={n === res.page ? "page" : undefined}
              className={`grid h-11 min-w-11 place-items-center px-3 text-sm ${n === res.page ? "bg-ink text-white" : "hover:bg-soft"}`}>
              {n}
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}
