import Link from "next/link";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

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

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e3ebf3] bg-page">
      <div className="grid items-center gap-5 px-5 pb-6 pt-10 text-center sm:px-8 md:grid-cols-[1fr_auto_1fr] md:text-left">
        <Link href="/" aria-label="Mynds หน้าแรก" className="justify-self-center md:justify-self-start">
          <Logo size="lg" />
        </Link>
        <p className="text-[13px] text-ink">© {new Date().getFullYear()} {site.name} . Innovation for everyday life.</p>
        <a href={site.contact.lineUrl} data-line="footer" target="_blank" rel="noopener" className="justify-self-center text-xs text-ink hover:text-brand md:justify-self-end">
          ติดต่อ / สั่งซื้อทาง LINE {site.contact.lineId}
        </a>
      </div>
      <div className="border-t border-[#e3ebf3] px-5 py-5 text-center text-[11px] leading-6 text-muted sm:px-8">
        <nav className="flex flex-wrap justify-center gap-x-4" aria-label="ลิงก์ช่วยเหลือ">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-ink">{l.label}</Link>
          ))}
        </nav>
        <p className="mt-1">
          {site.company.name} · เลขประจำตัวผู้เสียภาษี {site.company.taxId} · {site.company.address}
        </p>
      </div>
    </footer>
  );
}
