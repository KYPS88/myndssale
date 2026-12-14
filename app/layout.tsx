import Link from "next/link";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/lib/site";
import { getSettings } from "@/lib/db";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Tracking } from "@/components/Tracking";
import { SiteTracker } from "@/components/SiteTracker";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline} | เสื้อผ้าใส่สบาย ไม่ร้อน`, template: `%s | ${site.name}` },
  description:
    "Mynds (มายด์) แบรนด์เสื้อผ้าสำหรับอากาศร้อน ผ้า Ultra Cool เย็นตั้งแต่ครั้งแรกที่สัมผัส เสื้อยืด เสื้อโปโล แขนยาว ผู้ชาย ผู้หญิง เด็ก ไซซ์ XS–6XL",
  icons: {
    icon: [{ url: "/brand/icon-32.png", sizes: "32x32" }, { url: "/brand/icon-512.png", sizes: "512x512" }],
    apple: "/brand/icon-180.png",
  },
  openGraph: { siteName: site.name, locale: "th_TH", type: "website", images: ["/brand/og.png"] },
};

export const viewport: Viewport = { themeColor: "#1f62af", width: "device-width", initialScale: 1 };

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();
  const webOrder = settings.web_order_enabled === "1";
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=IBM+Plex+Sans+Thai:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen font-sans">
        <CartProvider>
          <Header announcement={settings.announcement} webOrder={webOrder} />
          <main>{children}</main>
          <Footer />
          <Link href="/faq" aria-label="ช่วยเหลือ / คำถามที่พบบ่อย" className="fixed bottom-4 right-4 z-30 grid h-9 w-9 place-items-center rounded-full border border-[#d3deea] bg-white text-base text-ink shadow-sm hover:text-brand">
            ?
          </Link>
          {webOrder && <CartDrawer freeShippingMin={Number(settings.free_shipping_min) || 0} />}
        </CartProvider>
        <Tracking />
        <SiteTracker />
      </body>
    </html>
  );
}
