/** รหัส Google Tag Manager รูปแบบ GTM-XXXXXXX — คืน null ถ้ารูปแบบไม่ถูก (กันโค้ดแปลกปลอมเข้าไปใน <script>) */
export function normalizeGtmId(raw: string | null | undefined): string | null {
  const v = String(raw ?? "").trim().toUpperCase();
  return /^GTM-[A-Z0-9]{4,12}$/.test(v) ? v : null;
}
