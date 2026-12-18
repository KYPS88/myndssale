import type { Metadata } from "next";
import Link from "next/link";
import { listProducts } from "@/lib/products";
import { Fabrics } from "@/components/store/Fabrics";
import { Collection } from "@/components/store/Collection";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("นวัตกรรมของเรา"),
    description: t("นวัตกรรมเนื้อผ้าของ Mynds — UltraCool, UltraLight, Anti-Heat และ Anti C2 เสื้อผ้าสำหรับอากาศร้อนของเมืองไทย"),
    alternates: { canonical: "/innovations" },
  };
}

export default async function InnovationsPage() {
  const t = await getT();
  const items = listProducts({ sort: "recommended", perPage: 500 }).items;
  return (
    <>
      <section className="sectionPad overview">
        <nav className="trail" aria-label={t("เส้นทางนำทาง")}>
          <Link href="/">{t("หน้าหลัก")}</Link>
          <span>/</span>
          {t("นวัตกรรมของเรา")}
        </nav>
        <h1>{t("นวัตกรรมของเรา")}</h1>
        <p>{t("เลือกนวัตกรรมเพื่อทำความรู้จักเนื้อผ้าและดูสินค้าในแต่ละคอลเลกชัน")}</p>
        <Fabrics />
      </section>
      <Collection items={items} />
    </>
  );
}
