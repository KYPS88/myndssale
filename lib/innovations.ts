// นวัตกรรมเนื้อผ้าของ Mynds (โครงตามไฟล์ Figma "Innovation Clothing Store")
// สินค้าผูกกับนวัตกรรมผ่านคอลัมน์ "หมวดหมู่ย่อย" ในชีต 03_Product_Master

export type Innovation = {
  slug: string;
  tech: string;
  icon: "snow" | "light" | "heat" | "layers";
  short: string;
  line: string;
  detail: string;
  /** สีพื้นผ้า (RGB) สำหรับลายผ้าที่วาดด้วย canvas */
  tint: [number, number, number];
};

export const INNOVATIONS: Innovation[] = [
  {
    slug: "ultracool",
    tech: "UltraCool",
    icon: "snow",
    short: "สัมผัสเย็น",
    line: "เย็นตั้งแต่แรกสัมผัส สบายตลอดวัน",
    detail: "เส้นใย UltraCool ช่วยถ่ายเทความร้อนจากผิว ให้สัมผัสเย็นเมื่อสวมใส่ เหมาะกับวันสบาย ๆ และวันที่ต้องเดินทางท่ามกลางอากาศร้อน",
    tint: [100, 163, 218],
  },
  {
    slug: "ultralight",
    tech: "UltraLight",
    icon: "light",
    short: "เบา คล่องตัว",
    line: "เบาสบายทุกก้าว ตั้งแต่เดินจนถึงวิ่ง",
    detail: "เนื้อผ้าน้ำหนักเบา ช่วยให้ขยับแขนและลำตัวได้คล่อง เลือกทรงที่ชอบสำหรับออกวิ่งตอนเช้าหรือเดินเที่ยวตลอดวัน",
    tint: [154, 177, 194],
  },
  {
    slug: "anti-heat",
    tech: "Anti-Heat",
    icon: "heat",
    short: "ระบายความร้อน",
    line: "ให้ลมผ่าน ระบายความร้อนระหว่างวัน",
    detail: "เนื้อผ้าโปร่งให้อากาศไหลผ่านและระบายเหงื่อได้เร็ว ช่วยลดความอับชื้นในวันที่ต้องอยู่กลางแจ้งหรือเดินทางนาน ๆ",
    tint: [48, 90, 123],
  },
  {
    slug: "anti-c2",
    tech: "Anti C2",
    icon: "layers",
    short: "ดูคอลเลกชัน",
    line: "ค้นพบคอลเลกชัน Anti C2 จาก Mynds",
    detail: "สำรวจทรงและสีในคอลเลกชัน Anti C2 สำหรับผู้ชายและผู้หญิง ทีม Mynds พร้อมแนะนำเนื้อผ้าและช่วยเลือกไซซ์ให้คุณ",
    tint: [57, 67, 81],
  },
];

/** แปลงค่า "หมวดหมู่ย่อย" จากชีตเป็นชื่อนวัตกรรมมาตรฐาน (ค่าอื่นคงไว้ตามชีต) */
export function normalizeTechnology(raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v) return null;
  if (/ultra\s*cool/i.test(v)) return "UltraCool";
  if (/ultra\s*light/i.test(v)) return "UltraLight";
  if (/anti\s*&?\s*heat/i.test(v)) return "Anti-Heat";
  if (/anti\s*c\s*2/i.test(v)) return "Anti C2";
  if (/ultra\s*soft/i.test(v)) return "Ultrasoft";
  if (/^uv/i.test(v)) return "UV Protection";
  return v;
}

export function innovationOf(tech: string | null | undefined): Innovation | undefined {
  return INNOVATIONS.find((i) => i.tech === tech);
}

export function innovationBySlug(slug: string): Innovation | undefined {
  return INNOVATIONS.find((i) => i.slug === slug);
}
