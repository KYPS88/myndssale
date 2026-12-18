import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./store.css";
import { site } from "@/lib/site";
import { getSettings } from "@/lib/db";
import { CartProvider } from "@/components/CartProvider";
import { StoreHeader } from "@/components/store/StoreHeader";
import { CompareTray } from "@/components/store/Compare";
import { getStoreMenu } from "@/lib/store-menu";
import { QuickViewProvider } from "@/components/store/QuickView";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Tracking } from "@/components/Tracking";
import { SiteTracker } from "@/components/SiteTracker";
import { normalizeGaId } from "@/lib/ga";
import { getLang } from "@/lib/lang-server";
import { makeT } from "@/lib/i18n";
import { LangProvider } from "@/components/LangProvider";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = makeT(lang);
  return {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline} | ${t("เสื้อผ้าใส่สบาย ไม่ร้อน")}`, template: `%s | ${site.name}` },
  description:
    t("Mynds (มายด์) แบรนด์เสื้อผ้าสำหรับอากาศร้อน ผ้า Ultra Cool เย็นตั้งแต่ครั้งแรกที่สัมผัส เสื้อยืด เสื้อโปโล แขนยาว ผู้ชาย ผู้หญิง เด็ก ไซซ์ XS–6XL"),
  icons: {
    icon: [{ url: "/brand/icon-32.png", sizes: "32x32" }, { url: "/brand/icon-512.png", sizes: "512x512" }],
    apple: "/brand/icon-180.png",
  },
  openGraph: { siteName: site.name, locale: lang === "en" ? "en_US" : "th_TH", type: "website", images: ["/brand/og.png"] },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();
  const lang = await getLang();
  const webOrder = settings.web_order_enabled === "1";
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Noto+Sans+Thai:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen font-sans">
        <LangProvider lang={lang}>
        <CartProvider>
          <QuickViewProvider webOrder={webOrder} lineUrl={site.contact.lineUrl}>
            <StoreHeader menu={getStoreMenu(lang)} webOrder={webOrder} lineUrl={site.contact.lineUrl} />
            <main>{children}</main>
            <Footer />
            <CompareTray />
          </QuickViewProvider>
          {webOrder && <CartDrawer freeShippingMin={Number(settings.free_shipping_min) || 0} />}
        </CartProvider>
        <Tracking gaId={normalizeGaId(settings.ga_id) ?? normalizeGaId(process.env.NEXT_PUBLIC_GA_ID)} />
        <SiteTracker />
        </LangProvider>
      </body>
    </html>
  );
}
