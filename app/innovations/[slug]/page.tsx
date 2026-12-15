import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { INNOVATIONS, innovationBySlug } from "@/lib/innovations";
import { listProducts } from "@/lib/products";
import type { SP } from "@/lib/query";
import { site } from "@/lib/site";
import { ProductCard } from "@/components/ProductCard";
import { Icon } from "@/components/store/Icon";
import { Weave } from "@/components/store/Weave";
import { GenderTags } from "@/components/store/GenderTags";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = innovationBySlug((await params).slug);
  if (!item) return {};
  return { title: item.tech, description: item.detail, alternates: { canonical: `/innovations/${item.slug}` } };
}

export default async function InnovationPage({ params, searchParams }: Props) {
  const item = innovationBySlug((await params).slug);
  if (!item) notFound();
  const sp = await searchParams;
  const gender = sp.gender === "UNISEX" || sp.gender === "WOMEN" ? sp.gender : "";
  const index = INNOVATIONS.indexOf(item);
  const res = listProducts({ tech: [item.tech], gender: gender ? [gender] : undefined, sort: "recommended", perPage: 500 });
  const audience = gender === "UNISEX" ? " · ผู้ชาย" : gender === "WOMEN" ? " · ผู้หญิง" : "";
  return (
    <>
      <section className="sectionPad overview">
        <nav className="trail" aria-label="เส้นทางนำทาง">
          <Link href="/">หน้าหลัก</Link>
          <span>/</span>
          <Link href="/innovations">นวัตกรรมของเรา</Link>
          <span>/</span>
          {item.tech}
        </nav>
        <div className="detail">
          <Weave index={index} wide />
          <Icon name={item.icon} size={46} />
          <h1>{item.tech.toUpperCase()}</h1>
          <p>{item.detail}</p>
          {res.total === 0 && !gender && (
            <a className="more" href={site.contact.lineUrl} target="_blank" rel="noopener" data-line="innovation">
              สอบถามทีม Mynds ทาง LINE
            </a>
          )}
        </div>
        <nav className="tags switcher" aria-label="เลือกนวัตกรรม">
          {INNOVATIONS.map((i) => (
            <Link key={i.slug} href={`/innovations/${i.slug}${gender ? `?gender=${gender}` : ""}`} aria-current={i === item ? "page" : undefined}>
              {i.tech}
            </Link>
          ))}
        </nav>
      </section>
      <section id="products" className="collection">
        <div className="sectionTitle">
          <h2>
            คอลเลกชัน {item.tech}
            {audience}
          </h2>
          <span>{res.total} รายการ</span>
        </div>
        <div className="bar">
          <GenderTags current={gender} href={(g) => `/innovations/${item.slug}${g ? `?gender=${g}` : ""}`} />
        </div>
        {res.total > 0 ? (
          <div className="grid4 items">
            {res.items.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        ) : (
          <div className="empty">
            <p>ยังไม่มีสินค้า{item.tech}{audience ? `สำหรับ${audience.slice(3)}` : ""}บนเว็บไซต์ สอบถามทีม Mynds ทาง LINE {site.contact.lineId} ได้เลย</p>
            <Link className="more mx-auto w-fit" href="/products">แสดงสินค้าทั้งหมด</Link>
          </div>
        )}
      </section>
    </>
  );
}
