/** รหัสวัดผล Google Analytics 4 รูปแบบ G-XXXXXXXXXX — คืน null ถ้ารูปแบบไม่ถูก (กันโค้ดแปลกปลอมเข้าไปใน <script>) */
export function normalizeGaId(raw: string | null | undefined): string | null {
  const v = String(raw ?? "").trim().toUpperCase();
  return /^G-[A-Z0-9]{4,15}$/.test(v) ? v : null;
}
