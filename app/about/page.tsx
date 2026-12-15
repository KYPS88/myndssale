import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { getSettings } from "@/lib/db";
import { RichText } from "@/components/RichText";
import { Weave } from "@/components/store/Weave";
import { Fabrics } from "@/components/store/Fabrics";

export const metadata: Metadata = { title: "เกี่ยวกับ Mynds", description: site.positioning, alternates: { canonical: "/about" } };

// ใช้เมื่อยังไม่ได้เขียนประวัติแบรนด์ในหลังบ้าน (ตั้งค่าร้าน › ประวัติแบรนด์)
const DEFAULT_STORY = `จากแดดเช้าระหว่างทางไปทำงาน ถึงลมเย็นตอนออกวิ่งที่สวน Mynds ออกแบบเสื้อผ้าให้เข้ากับชีวิตในเมืองไทย เราเริ่มจากการเลือกเส้นใยและโครงสร้างผ้า เพื่อให้เสื้อตัวที่คุณหยิบมาใส่ทุกวันเบาสบายและระบายอากาศได้ดี

${site.positioning}`;

// หน้าเกี่ยวกับ Mynds ใช้ส่วน ABOUT MYNDS แบบเดียวกับหน้าแรก (ไฟล์ Figma) + เรื่องราวเต็มจากหลังบ้าน
export default function AboutPage() {
  const story = getSettings().brand_story?.trim() || DEFAULT_STORY;
  return (
    <>
      <section className="sectionPad overview">
        <nav className="trail" aria-label="เส้นทางนำทาง">
          <Link href="/">หน้าหลัก</Link>
          <span>/</span>
          เกี่ยวกับ Mynds
        </nav>
      </section>
      <section className="story" id="story">
        <div className="feature">
          <Weave index={2} wide />
          <img src="/brand/mynds-logo.png" alt="Mynds" />
        </div>
        <article>
          <span className="kicker">ABOUT MYNDS</span>
          <h1 className="story-title">มีมายด์ ไม่มีร้อน</h1>
          <RichText text={story} />
          <a className="more" href={site.social[0].href} target="_blank" rel="noopener noreferrer">
            รู้จัก Mynds ให้มากขึ้น
          </a>
        </article>
      </section>
      <section className="sectionPad" style={{ paddingBottom: "clamp(48px,6vw,96px)" }}>
        <div className="sectionTitle">
          <h2>นวัตกรรมของเรา</h2>
          <Link className="more" href="/innovations">
            ดูทั้งหมด
          </Link>
        </div>
        <Fabrics />
      </section>
    </>
  );
}
