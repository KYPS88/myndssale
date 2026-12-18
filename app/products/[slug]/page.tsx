import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, relatedProducts, sellable, GENDER_LABEL } from "@/lib/products";
import { sizeRank } from "@/lib/catalog";
import { getSettings } from "@/lib/db";
import { site } from "@/lib/site";
import { ProductDetail } from "@/components/ProductDetail";
import { ProductCard } from "@/components/ProductCard";
import { Reviews } from "@/components/store/Reviews";
import { Img } from "@/components/Img";
import { getLang } from "@/lib/lang-server";
import { makeT, productName } from "@/lib/i18n";

type Params = { params: Promise<{ slug: string }>; searchParams?: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProductBySlug((await params).slug);
  const lang = await getLang();
  const t = makeT(lang);
  if (!p) return { title: t("ไม่พบสินค้า") };
  const vs = sellable(p);
  const name = productName(lang, p.name, p.name_en);
  const min = Math.min(...vs.map((v) => v.price));
  const description =
    (lang === "th" ? p.seo_description ?? p.short_description : null) ??
    t("{name} ราคาเริ่มต้น ฿{price} มี {colors} สี ไซซ์ {sizes} — Mynds เสื้อผ้าใส่สบายสำหรับอากาศร้อน", {
      name,
      price: min.toLocaleString("en-US"),
      colors: new Set(vs.map((v) => v.color)).size,
      sizes: [...new Set(vs.map((v) => v.size))].join(" "),
    });
  const image = vs.find((v) => v.image)?.image ?? p.images[0];
  return {
    title: (lang === "th" ? p.seo_title : null) ?? name,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: name, description, images: image ? [image] : [], type: "website" },
  };
}

export default async function ProductPage({ params, searchParams }: Params) {
  const colorParam = (await searchParams)?.color;
  const p = getProductBySlug((await params).slug);
  if (!p) notFound();
  const vs = sellable(p);
  if (!vs.length) notFound();
  const settings = getSettings();
  const lang = await getLang();
  const t = makeT(lang);
  const name = productName(lang, p.name, p.name_en);
  const sizes = [...new Set(vs.map((v) => v.size))].sort((a, b) => sizeRank(a) - sizeRank(b));
  const related = relatedProducts(p);
  const prices = vs.map((v) => v.price);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    brand: { "@type": "Brand", name: site.name },
    image: [...new Set([...vs.map((v) => v.image), ...p.images].filter(Boolean))].slice(0, 8),
    description: p.description ?? p.short_description ?? p.name,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "THB",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: vs.length,
      availability: vs.some((v) => v.stock > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(p.review_count > 0 && p.rating
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.review_count, bestRating: 5, worstRating: 1 } }
      : {}),
  };

  const details: [string, string | null][] = [
    ["รายละเอียดสินค้า", p.description ?? p.short_description],
    ["จุดเด่น", p.features],
    ["วัสดุ / ส่วนผสม", p.material],
    ["ทรง / ฟิต", p.fit],
    ["วิธีดูแล", p.care],
  ];

  return (
    <div className="container-x py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="mb-4 text-xs text-muted" aria-label="breadcrumb">
        <Link href="/">{t("หน้าแรก")}</Link> / <Link href={`/products?category=${encodeURIComponent(p.category)}`}>{t(p.category)}</Link> / <span>{name}</span>
      </nav>
      <ProductDetail
        p={{ slug: p.slug, sku: p.sku, name: p.name, nameEn: p.name_en, category: p.category, images: p.images, sizes, rating: p.rating, reviewCount: p.review_count, variants: vs.map(({ id, sku, color, size, price, compare_at, stock, image }) => ({ id, sku, color, size, price, compare_at, stock, image })) }}
        lineUrl={site.contact.lineUrl}
        lineQr={site.contact.lineQr}
        webOrder={getSettings().web_order_enabled === "1"}
        initialColor={typeof colorParam === "string" ? colorParam : undefined}
      />

      <section className="mt-12 grid gap-8 md:grid-cols-2 lg:gap-14">
        <div className="divide-y divide-line border-y border-line">
          {lang === "en" && <p className="py-3 text-xs text-muted">{t("รายละเอียดด้านล่างจากทีม Mynds มีเฉพาะภาษาไทย สอบถามเป็นภาษาอังกฤษได้ทาง LINE {line}", { line: site.contact.lineId })}</p>}
          {details.map(([title, body]) => (
            <details key={title} className="group py-4" open={title === "รายละเอียดสินค้า"}>
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                {t(title)}
                <span className="transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-ink/80">
                {body ??
                  (title === "รายละเอียดสินค้า"
                    ? t("{name} จากคอลเลกชัน {collection} เหมาะสำหรับ{who} ออกแบบมาเพื่อใส่สบายในอากาศร้อนของเมืองไทย", { name, collection: p.collection ?? "Mynds", who: t(GENDER_LABEL[p.gender] === "Unisex" ? "ทุกเพศ" : GENDER_LABEL[p.gender] ?? "") })
                    : t("ข้อมูลกำลังอัปเดต สอบถามเพิ่มเติมได้ทาง LINE {line}", { line: site.contact.lineId }))}
              </p>
            </details>
          ))}
          <details className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
              {t("การจัดส่งและการเปลี่ยนสินค้า")} <span className="transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 text-sm leading-7 text-ink/80">
              {(lang === "en" && settings.shipping_note_en?.trim()) || t(settings.shipping_note)} <Link href="/policies/returns" className="text-ice underline">{t("อ่านนโยบายการเปลี่ยน/คืนสินค้า")}</Link>
            </p>
          </details>
        </div>
        {p.size_chart_url && (
          <Img src={p.size_chart_url} alt={t("ตารางไซซ์ {name}", { name })} className="w-full rounded-lg border border-line" loading="lazy" />
        )}
      </section>

      <Reviews productId={p.id} rating={p.rating} count={p.review_count} sizes={sizes} />

      {related.length > 0 && (
        <section className="mt-16">
          <div className="sectionTitle"><h2>{t("สินค้าที่คุณอาจชอบ")}</h2></div>
          <div className="grid4 items">
            {related.map((r) => <ProductCard key={r.slug} p={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
