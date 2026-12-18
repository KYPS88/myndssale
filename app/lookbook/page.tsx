import type { Metadata } from "next";
import { getAllProducts, sellable, toCard } from "@/lib/products";
import { innovationOf } from "@/lib/innovations";
import { Lookbook, type LookItem } from "@/components/store/Lookbook";
import { getSettings } from "@/lib/db";
import { tryonConfig } from "@/lib/tryon";
import { getLang, getT } from "@/lib/lang-server";
import { makeT, productName } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Lookbook ลองชุด"),
    description: t("กรอกส่วนสูง น้ำหนัก รูปร่าง และสีผิว แล้วดูไซซ์และสีเสื้อ Mynds ที่เหมาะกับคุณ จัดชุดเทียบกันได้ 3 ชุดก่อนตัดสินใจซื้อ"),
  };
}

// ไม่รวมของแถม/หมอน — Lookbook มีไว้ลองเสื้อผ้า
const SKIP = new Set(["ของแถม", "หมอน"]);

export default async function LookbookPage() {
  const lang = await getLang();
  const t = makeT(lang);
  const items: LookItem[] = getAllProducts()
    .filter((p) => !SKIP.has(p.category) && sellable(p).length > 0)
    .map((p) => {
      const c = toCard(p);
      const vs = sellable(p);
      const inn = innovationOf(p.technology);
      return {
        slug: p.slug,
        name: productName(lang, p.name, p.name_en),
        category: p.category,
        gender: p.gender,
        price: c.price,
        compareAt: c.compareAt,
        image: c.image,
        tech: inn ? `${inn.tech} · ${t(inn.short)}` : p.technology,
        fit: p.fit,
        material: p.material,
        colors: c.colors,
        sizes: c.sizes,
        stock: vs.filter((v) => v.stock > 0).map((v) => `${v.color}|${v.size}`),
      };
    });
  return <Lookbook items={items} ai={tryonConfig(getSettings()).enabled} />;
}
