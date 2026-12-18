// ข้อมูลเมนูหัวเว็บ (mega menu) ตามโครง Figma — คำนวณจากสินค้าจริงในฐานข้อมูล
import { getAllProducts, sellable, toCard, type ProductCard } from "./products.ts";
import { INNOVATIONS } from "./innovations.ts";
import { makeT, productName, type Lang } from "./i18n.ts";

export type MenuLink = { label: string; href: string };
export type MenuBase = {
  key: "shop" | "men" | "women";
  label: string;
  allLabel: string;
  href: string;
  /** เพศในชีต — ชีตไม่มี MEN จึงใช้ UNISEX เป็น "ผู้ชาย" */
  gender: string | null;
  maxSale: number;
  saleHref: string;
  newHref: string;
  popularHref: string;
  /** มีรีวิวที่อนุมัติแล้วอย่างน้อย 1 รายการ → แสดงลิงก์ "คะแนนรีวิวสูงสุด" */
  ratedHref: string | null;
  categories: MenuLink[];
  collections: MenuLink[];
  budgets: MenuLink[];
  picks: MenuLink[];
  innovations: (MenuLink & { icon: string; slug: string })[];
  /** รูปสินค้าในสไลด์ NEW COLLECTION */
  spotlight: string[];
};
export type StoreMenu = { bases: MenuBase[]; saleLimits: number[]; maxSale: number };

/** ราคาสูงสุด/ต่ำสุดในเมนู "เลือกตามราคา" */
export const BUDGET_SPLIT = 300;

function withGender(path: string, gender: string | null, extra: Record<string, string> = {}): string {
  const u = new URLSearchParams(gender ? { gender, ...extra } : extra);
  const q = u.toString();
  return q ? `${path}?${q}` : path;
}

function top<T>(values: T[], n: number): T[] {
  const m = new Map<T, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([v]) => v);
}

/** ระดับส่วนลดในหน้า Sale: ส่วนลดสูงสุดจริง แล้วตามด้วย 50/40/30/20 ที่ต่ำกว่า (เฉพาะระดับที่มีสินค้า) */
export function saleLimitsOf(cards: ProductCard[]): number[] {
  const discounts = cards.map((c) => c.discountPct).filter((d) => d > 0);
  if (!discounts.length) return [];
  const max = Math.max(...discounts);
  const steps = [50, 40, 30, 20].filter((n) => n < max && discounts.some((d) => d <= n));
  return [max, ...steps].slice(0, 4);
}

export function getStoreMenu(lang: Lang = "th"): StoreMenu {
  const t = makeT(lang);
  const products = getAllProducts().filter((p) => sellable(p).length > 0);
  const cards = products.map(toCard);
  const defs = [
    { key: "shop" as const, label: t("สินค้าทั้งหมด"), allLabel: t("สินค้าทั้งหมด"), gender: null },
    { key: "men" as const, label: t("ผู้ชาย"), allLabel: t("สินค้าผู้ชายทั้งหมด"), gender: "UNISEX" },
    { key: "women" as const, label: t("ผู้หญิง"), allLabel: t("สินค้าผู้หญิงทั้งหมด"), gender: "WOMEN" },
  ];
  const bases = defs.map((d): MenuBase => {
    const mine = cards.filter((c) => !d.gender || c.gender === d.gender);
    const ranked = [...mine].sort((a, b) => b.featured - a.featured || Number(b.inStock) - Number(a.inStock) || b.sold - a.sold);
    const newest = [...mine].filter((c) => c.inStock && c.image).sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
    return {
      ...d,
      href: withGender("/products", d.gender),
      maxSale: Math.max(0, ...mine.map((c) => c.discountPct)),
      saleHref: withGender("/sale", d.gender),
      newHref: withGender("/products", d.gender, { sort: "newest" }),
      popularHref: withGender("/products", d.gender, { sort: "popular" }),
      ratedHref: mine.some((c) => c.reviewCount > 0) ? withGender("/products", d.gender, { sort: "rating" }) : null,
      categories: top(mine.map((c) => c.category), 6).map((c) => ({ label: t(c), href: withGender("/products", d.gender, { category: c }) })),
      collections: top(mine.map((c) => c.collection).filter((c): c is string => !!c), 5).map((c) => ({
        label: c,
        href: withGender("/products", d.gender, { collection: c }),
      })),
      budgets: [
        { label: t("ต่ำกว่า ฿{n}", { n: BUDGET_SPLIT }), href: withGender("/products", d.gender, { max: String(BUDGET_SPLIT - 1) }) },
        { label: t("฿{n} ขึ้นไป", { n: BUDGET_SPLIT }), href: withGender("/products", d.gender, { min: String(BUDGET_SPLIT) }) },
      ],
      picks: ranked.slice(0, 2).map((c) => ({ label: productName(lang, c.name, c.nameEn), href: `/products/${c.slug}` })),
      innovations: INNOVATIONS.map((i) => ({ slug: i.slug, icon: i.icon, label: i.tech, href: withGender(`/innovations/${i.slug}`, d.gender) })),
      spotlight: newest.slice(0, 2).map((c) => c.image!),
    };
  });
  return { bases, saleLimits: saleLimitsOf(cards), maxSale: bases[0].maxSale };
}
