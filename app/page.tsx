import Link from "next/link";
import { getAllProducts, sellable, toCard } from "@/lib/products";
import { benefitOf, HOME_GROUPS, pickForGroup } from "@/lib/home";
import { HomeProducts, type HomeItem } from "@/components/HomeProducts";
import { ArrowRightIcon, DropIcon, LeafIcon, SunIcon, WindIcon } from "@/components/icons";
import { NAV_MAIN } from "@/components/nav";

const FEATURES = [
  { icon: WindIcon, title: "เย็นสบาย ระบายอากาศ", body: "สัมผัสความเบาในทุกการเคลื่อนไหว" },
  { icon: DropIcon, title: "แห้งไว ไม่อับชื้น", body: "มั่นใจได้ตลอดวัน ไม่ว่าจะทำอะไร" },
  { icon: SunIcon, title: "ปกป้องผิวจาก UV", body: "พร้อมออกไปใช้ชีวิตได้อย่างเต็มที่" },
  { icon: LeafIcon, title: "ดีต่อคุณ ดีต่อโลก", body: "ใส่ใจทุกเส้นใย เพื่อโลกที่ยั่งยืน" },
];

function homeItems(): HomeItem[] {
  const products = getAllProducts().filter((p) => sellable(p).length);
  const topSold = Math.max(0, ...products.map((p) => p.sold_count));
  return HOME_GROUPS.flatMap((g) => {
    const candidates = products
      .filter((p) => p.gender === g.gender)
      .map((p) => ({ p, c: toCard(p) }))
      .filter((x) => x.c.inStock)
      .map(({ p, c }) => ({
        featured: p.featured,
        sold: p.sold_count,
        benefit: benefitOf(p),
        item: {
          slug: c.slug,
          name: c.name,
          category: c.category,
          group: g.key,
          groupLabel: g.label,
          description: p.short_description ?? "",
          price: c.price,
          compareAt: c.compareAt,
          image: c.image,
          colors: c.colors.map((x) => x.name),
          benefit: benefitOf(p),
          bestSeller: topSold > 0 && p.sold_count === topSold,
        } satisfies HomeItem,
      }));
    return pickForGroup(candidates).map((x) => x.item);
  });
}

export default function Home() {
  const items = homeItems();
  const groups = HOME_GROUPS.map((g) => ({ key: g.key, label: g.label, href: NAV_MAIN.find((n) => n.href.includes(`gender=${g.gender}`))?.href ?? "/products" }));

  return (
    <div className="-mb-20 bg-page pb-20">
      {/* Hero — รูปชั่วคราวตัดจาก mockup; เปลี่ยนเป็นไฟล์จริง public/brand/hero.jpg เมื่อได้จากทีมครีเอทีฟ */}
      <section className="relative mx-0 overflow-hidden bg-[#e4ecf4] sm:mx-5 lg:h-[583px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/hero.jpg"
          alt="นายแบบและนางแบบสวมเสื้อยืด Mynds"
          width={926}
          height={530}
          className="aspect-[926/530] w-full object-cover lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[54%] xl:w-[64%] lg:[mask-image:linear-gradient(to_right,transparent,black_30%)]"
        />
        <div className="relative px-6 py-10 sm:px-10 lg:flex lg:h-full lg:flex-col lg:justify-center lg:px-14 lg:py-0 xl:px-[120px]">
          <p className="flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.25em] text-navy sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" /> The next everyday wear
          </p>
          <h1 className="mt-6 text-[44px] font-medium leading-[1.02] tracking-[-0.035em] text-navy sm:text-6xl lg:mt-8 lg:text-[64px] xl:text-[78px]">
            Better fabric.
            <br />
            Better living.
          </h1>
          <p className="mt-6 text-xl font-medium text-navy lg:mt-9 lg:text-[22px]">นวัตกรรมที่ใส่ได้ ในทุกวันของคุณ</p>
          <p className="mt-4 max-w-[300px] text-[15px] leading-7 text-navy/80 sm:max-w-none">
            สัมผัสประสบการณ์ใหม่ของเสื้อผ้า ที่ผสานเทคโนโลยี
            <br className="hidden sm:block" />
            และดีไซน์ เพื่อให้คุณใช้ชีวิตได้มากกว่าเดิม
          </p>
          <Link
            href="/products"
            className="mt-9 inline-flex h-[50px] w-fit items-center gap-12 bg-brand px-6 text-[15px] font-semibold text-white transition hover:bg-brand-dark"
          >
            ค้นพบคอลเลกชัน <ArrowRightIcon className="h-[18px] w-[18px]" />
          </Link>
        </div>
        <p className="absolute bottom-8 left-12 hidden items-center gap-3 text-xs tracking-[0.1em] text-navy lg:flex">
          <span className="h-px w-8 bg-navy" />
          <span className="h-px w-5 bg-navy" />
          <span className="ml-1">SS / 2025 COLLECTION</span>
        </p>
        <p className="absolute bottom-8 right-6 hidden items-center gap-3 text-xs uppercase tracking-[0.2em] text-navy xl:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#b9d4ea]" /> Engineered for life
        </p>
      </section>

      {/* จุดเด่น */}
      <section id="innovation" className="mx-auto w-full max-w-[1376px] scroll-mt-28 px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-y-6 border-b border-[#d7e3ef] py-8 lg:grid-cols-4 lg:py-9">
          {FEATURES.map((f, i) => (
            <div key={f.title} className={`flex justify-center gap-3 px-2 sm:gap-4 ${i ? "lg:border-l lg:border-[#d7e3ef]" : ""} ${i % 2 ? "border-l border-[#d7e3ef] lg:border-l" : ""}`}>
              <f.icon className="mt-0.5 h-7 w-7 shrink-0 text-brand" />
              <div>
                <h3 className="text-sm font-medium text-ink">{f.title}</h3>
                <p className="mt-1.5 text-xs text-muted">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <HomeProducts items={items} groups={groups} />

      {/* แบรนด์ */}
      <section className="mt-16 bg-[#e3edf8] px-6 py-12 sm:mx-5 sm:px-14">
        <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.2fr_auto] lg:gap-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-navy">Less, but better.</p>
            <h2 className="mt-3 text-2xl font-medium text-ink">มากกว่าเสื้อผ้า คือความใส่ใจ</h2>
          </div>
          <p className="text-sm leading-7 text-ink/80">
            เราเชื่อว่าเสื้อผ้าที่ดีควรทำให้ทุกวันดีขึ้น ด้วยดีไซน์ที่เรียบง่าย
            <br className="hidden xl:block" />
            เทคโนโลยีที่ตอบโจทย์ และความรับผิดชอบต่อโลกในทุกขั้นตอน
          </p>
          <Link href="/about" className="group inline-flex items-center gap-5 text-sm text-ink lg:mr-6">
            รู้จัก Mynds ให้มากขึ้น <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
