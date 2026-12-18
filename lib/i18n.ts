// ภาษาหน้าร้าน (TH/EN) — ใช้ข้อความภาษาไทยเป็น "คีย์" แล้วค้นคำแปลอังกฤษจาก EN
// ถ้าไม่มีคำแปล จะแสดงภาษาไทยเดิม (หน้าที่ยังไม่แปลจึงไม่พัง) · pure ใช้ได้ทั้ง server และ client
import { EN } from "./i18n-en.ts";

export type Lang = "th" | "en";
export const LANG_COOKIE = "mynds_lang";
export const LANGS: Lang[] = ["th", "en"];

export function normLang(v: string | null | undefined): Lang {
  return v === "en" ? "en" : "th";
}

export type Vars = Record<string, string | number>;

/** แปลข้อความไทย → ภาษาที่เลือก, แทนค่า {name} ด้วย vars */
export function translate(lang: Lang, th: string, vars?: Vars): string {
  if (lang === "en" && !vars && !(th in EN)) return matchPattern(th) ?? th;
  const s = lang === "en" ? (EN[th] ?? th) : th;
  return vars ? fill(s, vars) : s;
}

function fill(s: string, vars: Vars): string {
  return s.replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
}

// ข้อความที่เติมค่ามาแล้ว (เช่น error จาก server "… เหลือเพียง 2 ชิ้น") — จับกับคีย์ที่มี {ตัวแปร}
let patterns: { re: RegExp; names: string[]; en: string; fixed: number }[] | null = null;
function matchPattern(th: string): string | null {
  if (!/[\u0E00-\u0E7F]/.test(th)) return null;
  patterns ??= Object.entries(EN)
    .filter(([k]) => /\{\w+\}/.test(k))
    .map(([k, en]) => {
      const names: string[] = [];
      const src = k
        .split(/(\{\w+\})/)
        .map((part) => {
          const m = /^\{(\w+)\}$/.exec(part);
          if (!m) return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          names.push(m[1]);
          return "(.+?)";
        })
        .join("");
      return { re: new RegExp(`^${src}$`), names, en, fixed: k.replace(/\{\w+\}/g, "").length };
    })
    // คีย์ที่มีข้อความคงที่ยาวกว่า (เฉพาะเจาะจงกว่า) ลองก่อน — กัน "{name} สี {color}" กลืนข้อความที่ยาวกว่า
    .sort((a, b) => b.fixed - a.fixed);
  for (const p of patterns) {
    const m = p.re.exec(th);
    if (m) return fill(p.en, Object.fromEntries(p.names.map((n, i) => [n, m[i + 1]])));
  }
  return null;
}

/** มีคำแปลสำหรับภาษานี้หรือไม่ (ใช้ซ่อนข้อความจากชีตที่ยังเป็นภาษาไทยในโหมด EN) */
export function hasTranslation(lang: Lang, th: string): boolean {
  return lang === "th" || th in EN;
}

export type T = (th: string, vars?: Vars) => string;
export function makeT(lang: Lang): T {
  return (th, vars) => translate(lang, th, vars);
}

/** ชื่อสินค้าตามภาษา (EN ใช้ name_en จากชีตถ้ามี) */
export function productName(lang: Lang, name: string, nameEn: string | null | undefined): string {
  return lang === "en" && nameEn ? nameEn : name;
}
