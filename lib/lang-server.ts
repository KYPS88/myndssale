// ใช้ได้เฉพาะฝั่ง server (อ่านคุกกี้จาก next/headers)
import { cookies } from "next/headers";
import { LANG_COOKIE, makeT, normLang, type Lang } from "./i18n.ts";

/** ภาษาที่ลูกค้าเลือก (คุกกี้ mynds_lang) — ใช้ใน server component */
export async function getLang(): Promise<Lang> {
  return normLang((await cookies()).get(LANG_COOKIE)?.value);
}

export async function getT() {
  return makeT(await getLang());
}
