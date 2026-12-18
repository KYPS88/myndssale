import Link from "next/link";
import { listProducts, type ProductCard as Card } from "@/lib/products";
import { Campaign } from "@/components/store/Campaign";
import { Fabrics } from "@/components/store/Fabrics";
import { Weave } from "@/components/store/Weave";
import { Icon } from "@/components/store/Icon";
import { LookBanner, type BannerPick } from "@/components/store/LookBanner";
import { ProductCard } from "@/components/ProductCard";
import { site } from "@/lib/site";
import { getT } from "@/lib/lang-server";
import type { T } from "@/lib/i18n";

/** รุ่นที่ขึ้นแบนเนอร์: ลดราคามากที่สุด (มีของ) → รุ่นแนะนำ → รุ่นแรก */
function bannerPick(items: Card[]): BannerPick | null {
  const pool = items.filter((p) => p.inStock);
  const best = [...(pool.length ? pool : items)].sort((a, b) => b.discountPct - a.discountPct || b.featured - a.featured)[0];
  if (!best) return null;
  return { slug: best.slug, name: best.name, nameEn: best.nameEn, line: best.description, price: best.price, compareAt: best.compareAt };
}

function LookSection({ id, title, href, items, banner, t }: {
  id: string;
  title: string;
  href: string;
  items: Card[];
  banner?: { group: "women" | "men"; image: string; alt: string };
  t: T;
}) {
  if (!items.length) return null;
  const pick = banner ? bannerPick(items) : null;
  return (
    <section id={id} className="look-section" aria-label={title}>
      {banner && pick && <LookBanner group={banner.group} image={banner.image} alt={banner.alt} pick={pick} />}
      <div className="look-products">
        <div className="look-heading">
          <h2>{title}</h2>
          <Link href={href}>
            {t("ดูทั้งหมด")} <Icon name="arrow" size={18} />
          </Link>
        </div>
        <div className="grid4 items">
          {items.map((p, i) => (
            <ProductCard key={p.slug} p={p} priority={i < 4 && !banner} />
          ))}
        </div>
      </div>
    </section>
  );
}

// หน้าแรกตามไฟล์ Figma ล่าสุด: สไลด์นวัตกรรม → ผู้หญิง (ภาพ Lifestyle + สินค้า) → นวัตกรรมของเรา 4 แบบ (คั่นกลาง)
// → ผู้ชาย (ภาพ Lifestyle + สินค้า) → เด็ก → ABOUT MYNDS · ภาพ Lifestyle เป็นภาพตัวอย่างจาก Figma รอรูปจริงจากแบรนด์
export default async function Home() {
  const t = await getT();
  const items = listProducts({ sort: "recommended", perPage: 500 }).items;
  const of = (g: string) => items.filter((p) => p.gender === g);
  return (
    <>
      <Campaign />
      <div className="lookbook">
        <LookSection
          id="women-picks"
          title={t("ผู้หญิง")}
          href="/products?gender=WOMEN"
          items={of("WOMEN")}
          banner={{ group: "women", image: "/brand/look-women.webp", alt: "ผู้หญิงใส่เสื้อยืด Mynds วิ่งริมสวน" }}
          t={t}
        />
        <section className="sectionPad innovation-band" id="innovation">
          <p className="band-kicker">MYNDS INNOVATION</p>
          <div className="sectionTitle">
            <h2>{t("นวัตกรรมของเรา")}</h2>
            <Link className="more" href="/innovations">
              {t("ดูทั้งหมด")}
            </Link>
          </div>
          <Fabrics />
        </section>
        <LookSection
          id="men-picks"
          title={t("ผู้ชาย")}
          href="/products?gender=UNISEX"
          items={of("UNISEX")}
          banner={{ group: "men", image: "/brand/look-men.webp", alt: "ผู้ชายใส่เสื้อ Mynds ในเมือง" }}
          t={t}
        />
        <LookSection id="kids-picks" title={t("เด็ก")} href="/products?gender=KIDS" items={of("KIDS")} t={t} />
      </div>
      <section className="story" id="story">
        <div className="feature">
          <Weave index={2} wide />
          <img src="/brand/mynds-logo.png" alt="Mynds" />
        </div>
        <article>
          <span className="kicker">ABOUT MYNDS</span>
          <h2>{t("มีมายด์ ไม่มีร้อน")}</h2>
          <p>
            {t(
              "จากแดดเช้าระหว่างทางไปทำงาน ถึงลมเย็นตอนออกวิ่งที่สวน Mynds ออกแบบเสื้อผ้าให้เข้ากับชีวิตในเมืองไทย เราเริ่มจากการเลือกเส้นใยและโครงสร้างผ้า เพื่อให้เสื้อตัวที่คุณหยิบมาใส่ทุกวันเบาสบายและระบายอากาศได้ดี",
            )}
          </p>
          <a className="more" href={site.social[0].href} target="_blank" rel="noopener noreferrer">
            {t("รู้จัก Mynds ให้มากขึ้น")}
          </a>
        </article>
      </section>
    </>
  );
}
