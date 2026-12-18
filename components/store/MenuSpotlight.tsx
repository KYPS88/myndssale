"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { MenuBase } from "@/lib/store-menu";
import { Icon } from "./Icon";
import { useT } from "@/components/LangProvider";

// สไลด์ไฮไลต์ในเมนู (คอลัมน์ขวาสุด) ตามไฟล์ Figma: NEW COLLECTION และ SALE เลื่อนอัตโนมัติทุก 5 วินาที
const DURATION = 5000;

type Feature = { key: string; title: string; line: string; action: string; href: string };

export function MenuSpotlight({ base }: { base: MenuBase }) {
  const t = useT();
  const features: Feature[] = [{ key: "new", title: "NEW COLLECTION", line: t("สินค้าใหม่ล่าสุดจาก Mynds"), action: t("ดูสินค้าใหม่"), href: base.newHref }];
  if (base.maxSale > 0) features.push({ key: "sale", title: "SALE", line: t("ลดสูงสุด {n}% สำหรับรุ่นที่ร่วมรายการ", { n: base.maxSale }), action: t("ดูสินค้าลดราคา"), href: base.saleHref });
  const total = features.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [holding, hold] = useState(false);
  const card = useRef<HTMLElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const current = features[index] ?? features[0];
  const playing = total > 1 && visible && !paused && !holding;

  const go = (n: number) => {
    elapsed.current = 0;
    if (meter.current) meter.current.style.transform = "scaleX(0)";
    setIndex((n + total) % total);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
        sync();
      },
      { threshold: [0, 0.15] },
    );
    if (card.current) observer.observe(card.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      elapsed.current += Math.max(0, now - previous);
      previous = now;
      if (elapsed.current >= DURATION) {
        go(index + 1);
        return;
      }
      if (meter.current) meter.current.style.transform = `scaleX(${elapsed.current / DURATION})`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, index, total]);

  return (
    <section className={`catalog-photo photo-${base.key}`} ref={card} aria-label={t("ไฮไลต์ Mynds")} aria-roledescription="สไลด์" data-running={playing}>
      {features.map((item, i) => (
        <div className={`spot-layer spot-${item.key}`} key={item.key} data-shown={i === index} aria-hidden="true">
          <div className="spot-visual">
            <span className="spot-halo" />
            {item.key === "new" ? (
              base.spotlight.map((src, k) => <img key={src} className={`spot-photo ${k ? "b" : "a"}`} src={src} alt="" loading="lazy" />)
            ) : (
              <span className="spot-discount">
                {base.maxSale}
                <sup>%</sup>
              </span>
            )}
          </div>
        </div>
      ))}
      <Link
        className="spot-jump"
        href={current.href}
        aria-label={`${current.title} · ${current.line} · ${current.action}`}
        onPointerDown={() => hold(true)}
        onPointerUp={() => hold(false)}
        onPointerLeave={() => hold(false)}
        onPointerCancel={() => hold(false)}
      >
        <span className="photo-copy" key={current.key}>
          <strong>{current.title}</strong>
          <span>{current.line}</span>
          <b>
            {current.action}
            <Icon name="arrow" size={18} />
          </b>
        </span>
      </Link>
      {total > 1 && (
        <div className="spot-controls">
          <div className="spot-steps">
            {features.map((item, i) => (
              <button type="button" key={item.key} aria-label={t("แสดงสไลด์ {name}", { name: item.title })} aria-current={index === i ? "step" : undefined} onClick={() => go(i)}>
                <span className="spot-line">{index === i && <span className="spot-time" ref={meter} />}</span>
              </button>
            ))}
          </div>
          <button type="button" className="spot-play" onClick={() => setPaused((v) => !v)} aria-label={paused ? t("เล่นสไลด์อัตโนมัติ") : t("หยุดสไลด์ชั่วคราว")}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor">
              <path d={paused ? "M7 4L20 12 7 20Z" : "M6 5H10V19H6Z M14 5H18V19H14Z"} />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
