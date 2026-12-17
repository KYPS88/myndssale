// หุ่นการ์ตูนในหน้า Lookbook — คำนวณสัดส่วนร่างกายจากข้อมูลที่กรอก และ "ทรงเสื้อ" จากหมวด/ทรงสินค้า
// เป็นภาพประกอบโดยประมาณ ไม่ใช่การวัดจริง ใช้ได้ทั้ง server และ client (pure)
import { idealSize, isKidSize, type FitProfile } from "./fit.ts";
import { colorHexes } from "./colors.ts";

export type Body = {
  height: number; // ซม. ที่ใช้วาด (ใส่ค่าเฉลี่ยให้ถ้าไม่ได้กรอก)
  estimated: boolean; // true = ส่วนสูงหรือน้ำหนักเป็นค่าประมาณ
  kid: boolean;
  female: boolean;
  headRatio: number; // ความสูงทั้งตัว ÷ ความสูงศีรษะ
  shoulder: number; // ครึ่งความกว้าง ต่อความสูงตัว
  waist: number;
  hip: number;
  limb: number; // ความหนาแขนขา ต่อความสูงตัว
  gray: boolean; // ผมสีเทา (อายุ 60+)
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function bodyFrom(p: FitProfile): Body {
  const age = p.age && p.age > 0 ? p.age : null;
  const kid = p.gender === "KIDS" || (age != null && age < 13);
  const female = p.gender === "WOMEN";
  let height = p.height && p.height >= 60 && p.height <= 230 ? p.height : null;
  let estimated = !height;
  if (!height) height = kid ? (age ? 80 + age * 6 : 120) : female ? 158 : 170;
  let bmi: number;
  if (p.weight && p.weight > 10 && p.weight < 300) bmi = p.weight / (height / 100) ** 2;
  else {
    bmi = kid ? 16 : 22;
    estimated = true;
  }
  // อ้วนขึ้น = กว้างขึ้น (ใช้รากเพื่อไม่ให้เกินจริง); เด็กใช้เกณฑ์ BMI 16
  const fat = clamp(Math.sqrt(bmi / (kid ? 16 : 22)), 0.82, 1.45);
  let shoulder = (kid ? 0.115 : female ? 0.105 : 0.125) * fat ** 0.7;
  let waist = (kid ? 0.09 : female ? 0.07 : 0.088) * fat ** 1.4;
  let hip = (kid ? 0.092 : female ? 0.1 : 0.09) * fat ** 1.1;
  if (!kid) {
    if (p.shape === "slim") [shoulder, waist, hip] = [shoulder * 0.95, waist * 0.9, hip * 0.94];
    if (p.shape === "broad") [shoulder, waist] = [shoulder * 1.13, waist * 1.02];
    if (p.shape === "curvy") [waist, hip] = [waist * 1.18, hip * 1.08];
  }
  const headRatio = kid ? (age != null && age < 6 ? 5 : 5.8) : 7.3;
  return { height, estimated, kid, female, headRatio, shoulder, waist, hip, limb: (kid ? 0.05 : 0.043) * fat ** 0.8, gray: !kid && age != null && age >= 60 };
}

export type GarmentKind = "tee" | "oversize" | "babytee" | "sleeveless" | "longsleeve" | "polo" | "vneck" | "shirt" | "cardigan" | "sweater" | "pants" | "skirt";

export type Garment = {
  kind: GarmentKind;
  bottom: boolean; // true = กางเกง/กระโปรง (หุ่นใส่เสื้อยืดขาวด้านบนให้)
  sleeve: number; // 0 = แขนกุด, ~0.3 = แขนสั้น, 1 = แขนยาว (สัดส่วนของแขน)
  length: number; // ความยาวตัวเสื้อ: 0 = เอว, 1 = สะโพก, >1 ยาวคลุมสะโพก
  loose: number; // ความหลวมเพิ่มจากตัว (สัดส่วน)
  neck: "crew" | "v" | "polo" | "shirt" | "open";
  ringer: boolean; // ขอบคอ/แขนสีตัด
  stripe: boolean;
  colors: string[]; // hex; [หลัก, รอง?]
};

const has = (s: string, re: RegExp) => re.test(s);

/** ทรงที่จะวาด จากหมวด + ทรง (fit) + ชื่อสินค้า */
export function garmentKind(category: string, fit: string, name: string): GarmentKind {
  const t = `${fit} ${name}`.toLowerCase();
  if (category === "กางเกง" || has(t, /pant|chino|กางเกง/)) return "pants";
  if (category === "กระโปรง" || has(t, /skirt|กระโปรง/)) return "skirt";
  if (category === "คาร์ดิแกน" || has(t, /cardigan/)) return "cardigan";
  if (category === "เสื้อสเวตเตอร์" || has(t, /sweater/)) return "sweater";
  if (category === "เสื้อเชิ้ตแขนยาว" || category === "เสื้อแขนยาว ฐานปก" || has(t, /shirt collection|long-sleeve shirt/)) return "shirt";
  if (category === "เสื้อโปโล" || has(t, /polo/)) return "polo";
  if (has(fit.toLowerCase(), /sleeveless/) || has(t, /แขนกุด/)) return "sleeveless";
  if (has(t, /long-?sleeve|longsleeve|แขนยาว/)) return "longsleeve";
  if (has(t, /v-?neck|คอวี/)) return "vneck";
  if (has(t, /baby/)) return "babytee";
  if (has(t, /oversize|boxy/)) return "oversize";
  return "tee";
}

const SPEC: Record<GarmentKind, Omit<Garment, "kind" | "ringer" | "stripe" | "colors">> = {
  tee: { bottom: false, sleeve: 0.32, length: 1.05, loose: 0.08, neck: "crew" },
  oversize: { bottom: false, sleeve: 0.45, length: 1.2, loose: 0.22, neck: "crew" },
  babytee: { bottom: false, sleeve: 0.22, length: 0.2, loose: 0.02, neck: "crew" },
  sleeveless: { bottom: false, sleeve: 0, length: 1.05, loose: 0.06, neck: "crew" },
  longsleeve: { bottom: false, sleeve: 1, length: 1.05, loose: 0.08, neck: "crew" },
  polo: { bottom: false, sleeve: 0.32, length: 1.08, loose: 0.08, neck: "polo" },
  vneck: { bottom: false, sleeve: 0.32, length: 1.05, loose: 0.08, neck: "v" },
  shirt: { bottom: false, sleeve: 1, length: 1.15, loose: 0.12, neck: "shirt" },
  cardigan: { bottom: false, sleeve: 1, length: 1.1, loose: 0.14, neck: "open" },
  sweater: { bottom: false, sleeve: 1, length: 1.08, loose: 0.16, neck: "crew" },
  pants: { bottom: true, sleeve: 0, length: 0, loose: 0.1, neck: "crew" },
  skirt: { bottom: true, sleeve: 0, length: 0, loose: 0.1, neck: "crew" },
};

export function garmentFor(category: string, fit: string, name: string, color: string): Garment {
  const kind = garmentKind(category, fit, name);
  const t = `${fit} ${name}`.toLowerCase();
  return { kind, ...SPEC[kind], ringer: /ringer/.test(t), stripe: /stripe|ริ้ว|ลาย(ทาง|ขวาง)/.test(t), colors: colorHexes(color) };
}

/** ไซซ์ที่ใส่ ต่างจากไซซ์พอดีตัวกี่ขั้น (+ = ใหญ่กว่า) — ใช้ทำให้เสื้อในภาพหลวม/คับตาม */
export function sizeSteps(p: FitProfile, chosen: string | null): number {
  const ideal = idealSize({ ...p, pref: "fitted" });
  if (!ideal || !chosen) return 0;
  if (isKidSize(ideal) && isKidSize(chosen)) return (Number(chosen) - Number(ideal)) / 10;
  const order = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
  const a = order.indexOf(ideal);
  const b = order.indexOf(chosen);
  return a < 0 || b < 0 ? 0 : b - a;
}

/** ทำให้สีเข้มขึ้น (amt < 0) หรืออ่อนลง (amt > 0) สำหรับขอบ/เงา */
export function shade(hex: string, amt: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(clamp(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt, 0, 255)));
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/** สีอ่อนมาก (เช่น ขาว) ต้องมีเส้นขอบให้เห็นบนพื้นสว่าง */
export function isLight(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 215;
}
