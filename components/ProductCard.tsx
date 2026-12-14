import Link from "next/link";
import type { ProductCard as Card } from "@/lib/products";
import { swatchBackground } from "@/lib/colors";
import { WishlistButton } from "./Wishlist";
import { Img } from "@/components/Img";
import { SOLD_OUT_IMG, SoldOutOverlay } from "./SoldOut";
import { BENEFITS, type BenefitKey } from "@/lib/home";
import { DropIcon, FeatherIcon, PlusIcon, StretchIcon, SunIcon, WindIcon } from "./icons";

export function Price({ price, maxPrice, compareAt, className = "" }: { price: number; maxPrice?: number; compareAt?: number | null; className?: string }) {
  return (
    <span className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={compareAt ? "font-semibold text-sale" : "font-semibold"}>
        ฿{price.toLocaleString("th-TH")}
        {maxPrice && maxPrice > price ? ` – ฿${maxPrice.toLocaleString("th-TH")}` : ""}
      </span>
      {compareAt ? <s className="text-sm text-muted">฿{compareAt.toLocaleString("th-TH")}</s> : null}
    </span>
  );
}

export const CARD_GENDER_LABEL: Record<string, string> = { UNISEX: "Unisex", WOMEN: "เสื้อผ้าผู้หญิง", KIDS: "เสื้อผ้าเด็ก" };

const BENEFIT_ICON: Record<BenefitKey, typeof WindIcon> = { cool: WindIcon, quick: DropIcon, uv: SunIcon, stretch: StretchIcon, soft: FeatherIcon };

/** การ์ดสินค้าแบบเดียวกับหน้าแรก: พื้นฟ้าอ่อน ป้ายจุดเด่น ป้ายประโยชน์ และปุ่ม + */
export function ProductCard({ p, priority, label, bestSeller }: { p: Card; priority?: boolean; label?: string; bestSeller?: boolean }) {
  const Icon = BENEFIT_ICON[p.benefit];
  return (
    <Link href={`/products/${p.slug}`} className="group block">
      <div className="relative aspect-[299/333] overflow-hidden bg-[#e9f0f8]">
        <Img
          src={p.image}
          alt={p.name}
          loading={priority ? "eager" : "lazy"}
          className={`h-full w-full object-cover mix-blend-multiply transition duration-500 group-hover:scale-[1.03] ${p.inStock ? "" : SOLD_OUT_IMG}`}
        />
        {p.hoverImage && p.inStock && (
          <Img src={p.hoverImage} hideOnError alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 mix-blend-multiply transition duration-500 group-hover:opacity-100" />
        )}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5 sm:left-4 sm:top-4">
          <span className="border border-[#cfdbe8] bg-white/85 px-2.5 py-[7px] text-[10px] font-medium leading-none tracking-[0.08em] text-ink">
            {bestSeller ? "BEST SELLER" : BENEFITS[p.benefit].tag}
          </span>
          {p.discountPct > 0 && <span className="bg-sale px-2 py-1 text-[11px] font-semibold leading-none text-white">-{p.discountPct}%</span>}
        </div>
        {!p.inStock && <SoldOutOverlay />}
        <WishlistButton slug={p.slug} className="absolute right-2 top-2 sm:right-3 sm:top-3" />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs text-ink sm:bottom-4 sm:left-4">
          <Icon className="h-3.5 w-3.5" /> {BENEFITS[p.benefit].label}
        </span>
        <span className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white text-ink transition group-hover:bg-[#cfe3fa] sm:bottom-4 sm:right-4" aria-hidden>
          <PlusIcon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 text-sm font-medium text-brand">{label ?? CARD_GENDER_LABEL[p.gender] ?? p.category}</p>
      <div className="mt-2 flex items-center gap-1.5">
        {p.colors.slice(0, 5).map((c) => (
          <span key={c.name} title={c.name} className="h-2.5 w-2.5 rounded-full border border-black/10" style={{ background: swatchBackground(c.name) }} />
        ))}
        {p.colors.length > 5 && <span className="text-[11px] text-muted">+{p.colors.length - 5}</span>}
      </div>
      <h3 className="mt-2.5 line-clamp-1 text-base font-medium text-ink">{p.name}</h3>
      {p.description && <p className="mt-2 line-clamp-1 text-sm text-muted">{p.description}</p>}
      <Price price={p.price} maxPrice={p.maxPrice} compareAt={p.compareAt} className="mt-2.5 text-base" />
    </Link>
  );
}
