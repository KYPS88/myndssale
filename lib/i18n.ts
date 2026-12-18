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
  const s = lang === "en" ? (EN[th] ?? th) : th;
  return vars ? s.replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m)) : s;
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
