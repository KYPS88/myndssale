import Link from "next/link";
import { site } from "@/lib/site";
import { FooterSocial } from "@/components/store/FooterSocial";
import { getT } from "@/lib/lang-server";

const LINKS = [
  { href: "/size-guide", label: "วิธีเลือกไซซ์" },
  { href: "/faq", label: "คำถามที่พบบ่อย / ติดต่อเรา" },
  { href: "/policies/shipping", label: "การจัดส่ง" },
  { href: "/policies/returns", label: "การเปลี่ยน/คืนสินค้า" },
  { href: "/blog", label: "บทความ" },
  { href: "/policies/terms", label: "ข้อกำหนดและเงื่อนไข" },
  { href: "/policies/privacy", label: "นโยบายความเป็นส่วนตัว" },
  { href: "/policies/cookies", label: "นโยบายคุกกี้" },
];

/** ท้ายเว็บตามไฟล์ Figma: โลโก้ · © · Social Media และแถวลิงก์นโยบาย/ข้อมูลบริษัท */
export async function Footer() {
  const t = await getT();
  return (
    <>
      <footer>
        <Link className="brand" href="/" aria-label={t("กลับหน้าหลัก")}>
          <img src="/brand/mynds-logo.png" alt="Mynds มีมายด์ไม่มีร้อน" width={620} height={242} />
        </Link>
        <small>
          © {new Date().getFullYear()} {site.name} · {t("สั่งซื้อและสอบถามทาง LINE")} {site.contact.lineId}
        </small>
        <FooterSocial />
      </footer>
      <div className="legal">
        <nav aria-label={t("ลิงก์ช่วยเหลือ")}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:underline">
              {t(l.label)}
            </Link>
          ))}
        </nav>
        <p className="mt-1">
          {site.company.name} · {t("เลขประจำตัวผู้เสียภาษี")} {site.company.taxId} · {site.company.address}
        </p>
      </div>
    </>
  );
}
