import type { Metadata } from "next";
import Link from "next/link";
import { listProducts } from "@/lib/products";
import { Fabrics } from "@/components/store/Fabrics";
import { Collection } from "@/components/store/Collection";

export const metadata: Metadata = {
  title: "นวัตกรรมของเรา",
  description: "นวัตกรรมเนื้อผ้าของ Mynds — UltraCool, UltraLight, Anti-Heat และ Anti C2 เสื้อผ้าสำหรับอากาศร้อนของเมืองไทย",
  alternates: { canonical: "/innovations" },
};

export default function InnovationsPage() {
  const items = listProducts({ sort: "recommended", perPage: 500 }).items;
  return (
    <>
      <section className="sectionPad overview">
        <nav className="trail" aria-label="เส้นทางนำทาง">
          <Link href="/">หน้าหลัก</Link>
          <span>/</span>
          นวัตกรรมของเรา
        </nav>
        <h1>นวัตกรรมของเรา</h1>
        <p>เลือกนวัตกรรมเพื่อทำความรู้จักเนื้อผ้าและดูสินค้าในแต่ละคอลเลกชัน</p>
        <Fabrics />
      </section>
      <Collection items={items} />
    </>
  );
}
