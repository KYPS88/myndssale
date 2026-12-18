import Link from "next/link";
import { getT } from "@/lib/lang-server";

export const GENDER_TABS: [string, string][] = [["", "ทั้งหมด"], ["UNISEX", "ผู้ชาย"], ["WOMEN", "ผู้หญิง"]];

/** แท็บกลุ่มสินค้าแบบลิงก์ (ใช้ในหน้าที่เรนเดอร์ฝั่งเซิร์ฟเวอร์) */
export async function GenderTags({ current, href }: { current: string; href: (gender: string) => string }) {
  const t = await getT();
  return (
    <div className="tags" aria-label={t("กลุ่มสินค้า")}>
      {GENDER_TABS.map(([g, label]) => (
        <Link key={label} href={href(g)} aria-pressed={current === g} scroll={false}>
          {t(label)}
        </Link>
      ))}
    </div>
  );
}
