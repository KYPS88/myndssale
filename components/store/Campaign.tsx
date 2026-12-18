"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { INNOVATIONS } from "@/lib/innovations";
import { Icon } from "./Icon";
import { Weave } from "./Weave";
import { useT } from "@/components/LangProvider";

/** สไลด์หน้าแรกตามไฟล์ Figma: นวัตกรรม 4 แบบ สไลด์แรกเป็นภาพแคมเปญ ที่เหลือเป็นลายผ้า */
export function Campaign() {
  const [slide, setSlide] = useState(0);
  const t = useT();
  const touch = useRef<[number, number] | null>(null);
  const total = INNOVATIONS.length;
  const jump = (by: number) => setSlide((n) => (n + by + total) % total);
  const item = INNOVATIONS[slide];
  return (
    <section
      className="hero"
      aria-roledescription={t("สไลด์")}
      aria-label={t("นวัตกรรมเสื้อผ้า Mynds")}
      onTouchStart={(e) => {
        touch.current = [e.touches[0].clientX, e.touches[0].clientY];
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current[0];
        const dy = e.changedTouches[0].clientY - touch.current[1];
        if (Math.abs(dx) > 55 && Math.abs(dy) < Math.abs(dx)) jump(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      {slide === 0 ? (
        <img className="campaign" src="/brand/campaign.jpg" alt={t("เสื้อยืดสีขาวและดำในคอลเลกชัน Mynds สำหรับผู้หญิงและผู้ชาย")} fetchPriority="high" />
      ) : (
        <Weave key={slide} index={slide} wide />
      )}
      <div aria-live="polite" className="intro" key={item.tech}>
        <span className="kicker">MYNDS INNOVATION</span>
        <h1>
          <Link href={`/innovations/${item.slug}`}>{item.tech.toUpperCase()}</Link>
        </h1>
        <p>{t(item.line)}</p>
        <div className="choices">
          <Link className="choice" href={`/innovations/${item.slug}?gender=UNISEX`}>{t("ช้อปผู้ชาย")}</Link>
          <Link className="choice" href={`/innovations/${item.slug}?gender=WOMEN`}>{t("ช้อปผู้หญิง")}</Link>
        </div>
      </div>
      <div className="heroControl">
        <div className="legend">
          0{slide + 1}
          {INNOVATIONS.map((i, k) => (
            <button key={i.slug} aria-label={t("แสดง {name}", { name: i.tech })} aria-pressed={k === slide} onClick={() => setSlide(k)} />
          ))}
          0{total}
        </div>
        <div className="control">
          <button aria-label={t("สไลด์ก่อนหน้า")} onClick={() => jump(-1)}>
            <Icon name="left" />
          </button>
          <button aria-label={t("สไลด์ถัดไป")} onClick={() => jump(1)}>
            <Icon name="right" />
          </button>
        </div>
      </div>
    </section>
  );
}
