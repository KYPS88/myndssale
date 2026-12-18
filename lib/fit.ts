// ผู้ช่วยเลือกไซซ์และสีสำหรับหน้า Lookbook — เป็น "คำแนะนำโดยประมาณ" จากส่วนสูง/น้ำหนัก/รูปร่าง
// ไม่ใช่การวัดจริง ใช้ได้ทั้งฝั่ง server และ client (ไม่มี import runtime อื่น)

export type FitGender = "MEN" | "WOMEN" | "KIDS";
export type BodyShape = "slim" | "regular" | "broad" | "curvy";
export type FitPref = "fitted" | "relaxed";
export type SkinTone = "fair" | "light" | "medium" | "deep";

export type FitProfile = {
  gender: FitGender;
  age?: number | null;
  height?: number | null; // ซม.
  weight?: number | null; // กก.
  shape?: BodyShape;
  pref?: FitPref;
  skin?: SkinTone | null;
};

export const SHAPE_LABEL: Record<BodyShape, string> = {
  slim: "ผอม / บาง",
  regular: "สมส่วน",
  broad: "ไหล่กว้าง / มีกล้าม",
  curvy: "อวบ / มีพุง",
};
export const PREF_LABEL: Record<FitPref, string> = { fitted: "พอดีตัว", relaxed: "หลวมสบาย" };
export const SKIN_LABEL: Record<SkinTone, string> = {
  fair: "ขาว / ขาวอมชมพู",
  light: "ขาวเหลือง",
  medium: "สองสี",
  deep: "ผิวแทน / ผิวเข้ม",
};
export const SKIN_SWATCH: Record<SkinTone, string> = { fair: "#f6dccd", light: "#efd2a8", medium: "#c99a6b", deep: "#8a5a3b" };

const ADULT = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL"];
// น้ำหนักสูงสุด (กก.) ของแต่ละไซซ์ สำหรับเสื้อทรงปกติ
const WEIGHT_MAX = [45, 52, 60, 68, 76, 85, 95, 105, 115, Infinity];

export function isKidSize(s: string): boolean {
  return /^\d{2,3}$/.test(s);
}

/** ไซซ์ "ในอุดมคติ" ก่อนดูว่าสินค้ามีไซซ์ไหนบ้าง; null = ข้อมูลไม่พอ */
export function idealSize(p: FitProfile): string | null {
  if (p.gender === "KIDS" || (p.age != null && p.age > 0 && p.age < 13)) {
    let h = p.height ?? null;
    // ไม่มีส่วนสูง: ประมาณจากอายุ (เด็กไทยโดยเฉลี่ย)
    if (!h && p.age) h = 80 + p.age * 6;
    if (!h) return null;
    const s = Math.ceil(h / 10) * 10;
    return String(Math.min(160, Math.max(90, s)));
  }
  if (!p.weight || p.weight <= 0) return null;
  let i = WEIGHT_MAX.findIndex((max) => p.weight! < max);
  if (p.height && p.height >= 180) i += 1; // ตัวสูง เสื้อยาวขึ้น
  if (p.shape === "broad" || p.shape === "curvy") i += 1;
  if (p.pref === "relaxed") i += 1;
  return ADULT[Math.max(0, Math.min(ADULT.length - 1, i))];
}

/** note เป็นข้อความไทยที่มี {ตัวแปร} — หน้าเว็บแปลด้วย t(note, vars) */
export type SizePick = { size: string | null; exact: boolean; note: string; vars?: Record<string, string> };

/** เลือกไซซ์ที่สินค้านี้มีจริง ใกล้กับไซซ์ในอุดมคติที่สุด (ถ้าไม่มีตรง เลือกใหญ่กว่าก่อน) */
export function pickSize(p: FitProfile, available: string[]): SizePick {
  if (!available.length) return { size: null, exact: false, note: "ยังไม่มีข้อมูลไซซ์" };
  if (available.length === 1 && !isKidSize(available[0]) && !ADULT.includes(available[0])) {
    return { size: available[0], exact: true, note: "ฟรีไซซ์" };
  }
  const want = idealSize(p);
  if (!want) return { size: null, exact: false, note: p.gender === "KIDS" ? "กรอกส่วนสูงหรืออายุ" : "กรอกน้ำหนักเพื่อดูไซซ์แนะนำ" };
  if (available.includes(want)) return { size: want, exact: true, note: "ประมาณจากน้ำหนัก ส่วนสูง และรูปร่างของคุณ" };
  const scale = isKidSize(want) ? available.filter(isKidSize).map(Number).sort((a, b) => a - b).map(String) : ADULT.filter((s) => available.includes(s));
  if (!scale.length) return { size: null, exact: false, note: isKidSize(want) ? "รุ่นนี้ไม่มีไซซ์เด็ก" : "รุ่นนี้มีเฉพาะไซซ์เด็ก" };
  const rank = (s: string) => (isKidSize(s) ? Number(s) : ADULT.indexOf(s));
  const bigger = scale.find((s) => rank(s) > rank(want));
  if (bigger) return { size: bigger, exact: false, note: "ไซซ์ {want} ไม่มีในรุ่นนี้ ใส่ {size} (หลวมขึ้นเล็กน้อย)", vars: { want, size: bigger } };
  const top = scale[scale.length - 1];
  return { size: top, exact: false, note: "รุ่นนี้ใหญ่สุด {size} อาจคับสำหรับคุณ (แนะนำ {want})", vars: { want, size: top } };
}

export type ColorFamily = "dark" | "light" | "gray" | "earth" | "pastel" | "bright" | "jewel";
export const FAMILY_LABEL: Record<ColorFamily, string> = {
  dark: "โทนเข้ม",
  light: "โทนขาว-ครีม",
  gray: "โทนเทา",
  earth: "เอิร์ธโทน",
  pastel: "พาสเทล",
  bright: "สีสด",
  jewel: "สีเข้มอิ่ม",
};

/** จัดกลุ่มสีจากชื่อสีในชีต (อังกฤษ/ไทย); ชื่อคู่สี "A/B" ใช้สีแรก */
export function colorFamily(name: string): ColorFamily | null {
  const n = name.toLowerCase().split("/")[0].trim();
  if (!n || n === "-") return null;
  const has = (...k: string[]) => k.some((x) => n.includes(x));
  if (has("pastel", "soft", "butter", "mint", "sky", "baby")) return "pastel";
  if (has("maroon", "burgundy", "plum", "emerald", "forest", "deep", "steel", "เบอร์กัน", "wine")) return "jewel";
  if (has("chocolate", "brown", "khaki", "kaki", "earth", "moss", "avocado", "thaitea", "mocca", "ovaltine", "olive", "ช็อค", "กากี", "latte")) return "earth";
  if (has("black", "navy", "charcoal", "dark", "ดำ", "กรมท่า", "bk")) return "dark";
  if (has("gray", "grey", "gary", "cement", "smoke", "metal", "siemens", "เทา", "เมทอล", "menthol")) return "gray";
  if (has("white", "cream", "ivory", "oatmeal", "beige", "ขาว", "ข้าวโอ๊ต", "wh")) return "light";
  if (has("red", "blue", "orange", "yellow", "green", "pink", "violet", "purple", "topdie")) return "bright";
  return null;
}

const BEST: Record<SkinTone, ColorFamily[]> = {
  fair: ["jewel", "pastel", "dark", "bright"],
  light: ["earth", "light", "pastel", "dark"],
  medium: ["earth", "dark", "jewel", "light"],
  deep: ["light", "bright", "jewel", "pastel"],
};
const CAREFUL: Record<SkinTone, ColorFamily[]> = {
  fair: [],
  light: ["gray"],
  medium: ["pastel"],
  deep: ["earth"],
};
const REASON: Record<SkinTone, string> = {
  fair: "ผิวขาวอมชมพูเข้ากับสีเข้มอิ่ม พาสเทล และสีสด",
  light: "ผิวขาวเหลืองเข้ากับเอิร์ธโทน ครีม และพาสเทลโทนอุ่น",
  medium: "ผิวสองสีเข้ากับเอิร์ธโทน สีเข้ม และสีเข้มอิ่ม",
  deep: "ผิวเข้มเข้ากับสีขาว สีสด และสีเข้มอิ่ม ช่วยให้ผิวดูสว่าง",
};

export type ColorAdvice = "best" | "ok" | "careful";
export function colorAdvice(skin: SkinTone | null | undefined, color: string): ColorAdvice {
  const f = colorFamily(color);
  if (!skin || !f) return "ok";
  if (BEST[skin].includes(f)) return "best";
  if (CAREFUL[skin].includes(f)) return "careful";
  return "ok";
}
export function skinReason(skin: SkinTone): string {
  return REASON[skin];
}

/** หมวด "ผู้ชาย" ในเว็บ = UNISEX (ชีตไม่มี MEN) */
export function genderMatches(g: FitGender, productGender: string): boolean {
  if (g === "KIDS") return productGender === "KIDS";
  if (g === "WOMEN") return productGender === "WOMEN" || productGender === "UNISEX";
  return productGender === "UNISEX";
}
