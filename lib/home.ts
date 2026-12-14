// เลือกสินค้า 8 ชิ้นสำหรับหน้าแรก (ผู้ชาย 4 + ผู้หญิง 4) และติดป้ายจุดเด่นจากข้อมูลในชีต
// ไม่ใส่คำอ้างที่ชีตไม่ได้บอก (เช่น UPF 50+) — ป้ายมาจากชื่อ/คอลเลกชัน/คำอธิบายสั้น/เนื้อผ้าเท่านั้น
import type { Product } from "./products.ts";

export type BenefitKey = "cool" | "quick" | "uv" | "stretch" | "soft";
export const BENEFITS: Record<BenefitKey, { tag: string; label: string }> = {
  cool: { tag: "COOL TOUCH", label: "เย็นสบาย" },
  quick: { tag: "QUICK DRY", label: "แห้งไว" },
  uv: { tag: "UV PROTECTION", label: "กัน UV" },
  stretch: { tag: "STRETCH", label: "ยืดหยุ่น" },
  soft: { tag: "SOFT TOUCH", label: "นุ่มสบาย" },
};
const ORDER: BenefitKey[] = ["cool", "quick", "uv", "stretch", "soft"];

export function benefitOf(p: Pick<Product, "name" | "category" | "collection" | "short_description" | "material">): BenefitKey {
  const text = `${p.name} ${p.collection ?? ""} ${p.short_description ?? ""}`;
  if (/\buv\b/i.test(text)) return "uv";
  if (/แห้งไว|active\s*life/i.test(text)) return "quick";
  if (/ultra\s*cool|เย็น/i.test(text)) return "cool";
  if (p.category === "กางเกง" || /ยืดหยุ่น|ยางยืด/.test(text) || /spandex/i.test(p.material ?? "")) return "stretch";
  return "soft";
}

/** กลุ่มบนหน้าแรก: ชีตไม่มีเพศ MEN จึงใช้สินค้า UNISEX เป็นหมวด "ผู้ชาย" */
export const HOME_GROUPS = [
  { key: "men", gender: "UNISEX", label: "เสื้อผ้าผู้ชาย" },
  { key: "women", gender: "WOMEN", label: "เสื้อผ้าผู้หญิง" },
] as const;

/**
 * เลือกสินค้าต่อกลุ่ม: สินค้า "แนะนำ" (featured) และขายดีมาก่อน แล้วพยายามให้จุดเด่นไม่ซ้ำกัน
 * candidates ต้องเป็นสินค้าที่มีของแล้ว เรียงตามลำดับที่ต้องการให้เป็นตัวตัดสินสุดท้าย
 */
export function pickForGroup<T extends { featured: number; sold: number; benefit: BenefitKey }>(candidates: T[], n = 4): T[] {
  const ranked = candidates
    .map((c, i) => ({ c, i }))
    .sort((a, b) => b.c.featured - a.c.featured || b.c.sold - a.c.sold || a.i - b.i)
    .map((x) => x.c);
  const picked: T[] = [];
  // สินค้าแนะนำที่แอดมินติ๊กไว้ได้ที่นั่งก่อนเสมอ
  for (const c of ranked) if (c.featured && picked.length < n) picked.push(c);
  for (const key of ORDER) {
    if (picked.length >= n) break;
    if (picked.some((c) => c.benefit === key)) continue;
    const c = ranked.find((x) => x.benefit === key && !picked.includes(x));
    if (c) picked.push(c);
  }
  for (const c of ranked) if (picked.length < n && !picked.includes(c)) picked.push(c);
  return picked.sort((a, b) => ORDER.indexOf(a.benefit) - ORDER.indexOf(b.benefit));
}
