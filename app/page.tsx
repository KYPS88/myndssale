import Link from "next/link";
import { listProducts } from "@/lib/products";
import { Campaign } from "@/components/store/Campaign";
import { Fabrics } from "@/components/store/Fabrics";
import { Collection } from "@/components/store/Collection";
import { Weave } from "@/components/store/Weave";
import { site } from "@/lib/site";

// หน้าแรกตามโครงไฟล์ Figma "Innovation Clothing Store": สไลด์นวัตกรรม → นวัตกรรมของเรา → สินค้าของเรา → ABOUT MYNDS
export default function Home() {
  const items = listProducts({ sort: "recommended", perPage: 500 }).items;
  return (
    <>
      <Campaign />
      <section className="sectionPad" id="innovation">
        <div className="sectionTitle">
          <h2>นวัตกรรมของเรา</h2>
          <Link className="more" href="/innovations">
            ดูทั้งหมด
          </Link>
        </div>
        <Fabrics />
      </section>
      <Collection items={items} />
      <section className="story" id="story">
        <div className="feature">
          <Weave index={2} wide />
          <img src="/brand/mynds-logo.png" alt="Mynds" />
        </div>
        <article>
          <span className="kicker">ABOUT MYNDS</span>
          <h2>มีมายด์ ไม่มีร้อน</h2>
          <p>
            จากแดดเช้าระหว่างทางไปทำงาน ถึงลมเย็นตอนออกวิ่งที่สวน Mynds ออกแบบเสื้อผ้าให้เข้ากับชีวิตในเมืองไทย
            เราเริ่มจากการเลือกเส้นใยและโครงสร้างผ้า เพื่อให้เสื้อตัวที่คุณหยิบมาใส่ทุกวันเบาสบายและระบายอากาศได้ดี
          </p>
          <a className="more" href={site.social[0].href} target="_blank" rel="noopener noreferrer">
            รู้จัก Mynds ให้มากขึ้น
          </a>
        </article>
      </section>
    </>
  );
}
