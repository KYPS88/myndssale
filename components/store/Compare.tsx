"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "./Icon";
import { useT } from "@/components/LangProvider";
import { COMPARE_MAX } from "@/lib/compare";

// รายการเปรียบเทียบสินค้า (สูงสุด 3 รุ่น) เก็บใน localStorage ของผู้ชม
export type CompareItem = { slug: string; name: string; image: string | null };

const KEY = "mynds_compare_v1";
const FOLD_KEY = "mynds_compare_folded";
const EVT = "mynds-compare";

function read(): CompareItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.slice(0, COMPARE_MAX) : [];
  } catch {
    return [];
  }
}

function write(list: CompareItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, COMPARE_MAX)));
  } catch {}
  window.dispatchEvent(new Event(EVT));
}

export function compareHref(list: { slug: string }[]): string {
  return list.length ? `/compare?items=${list.map((i) => encodeURIComponent(i.slug)).join(",")}` : "/compare";
}

export function useCompare() {
  const [items, setItems] = useState<CompareItem[]>([]);
  useEffect(() => {
    const sync = () => setItems(read());
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return {
    items,
    has: (slug: string) => items.some((i) => i.slug === slug),
    add: (item: CompareItem) => {
      const cur = read();
      if (cur.some((i) => i.slug === item.slug) || cur.length >= COMPARE_MAX) return;
      write([...cur, item]);
    },
    drop: (slug: string) => write(read().filter((i) => i.slug !== slug)),
    clear: () => write([]),
    /** แทนที่ทั้งรายการ (ใช้ในหน้าเปรียบเทียบเมื่อเปิดจากลิงก์ที่แชร์มา) */
    replace: (list: CompareItem[]) => write(list),
  };
}

export function CompareToggle({ item, children }: { item: CompareItem; children?: React.ReactNode }) {
  const c = useCompare();
  const marked = c.has(item.slug);
  const t = useT();
  const full = !marked && c.items.length >= COMPARE_MAX;
  return (
    <div className="model-actions">
      {children}
      <button
        type="button"
        className="cmp-toggle"
        role="checkbox"
        aria-checked={marked}
        aria-label={t("เปรียบเทียบ {name}", { name: item.name })}
        title={full ? t("เลือกได้สูงสุด 3 รุ่น นำออกหนึ่งรุ่นก่อน") : undefined}
        onClick={() => (marked ? c.drop(item.slug) : c.add(item))}
      >
        <span>{marked && <Icon name="check" size={14} />}</span>
        {marked ? t("เลือกแล้ว") : t("เปรียบเทียบ")}
      </button>
    </div>
  );
}

/** แถบเปรียบเทียบด้านล่างจอ แสดงเมื่อเลือกสินค้าอย่างน้อย 1 รุ่น (ซ่อนในหน้าเปรียบเทียบเอง) */
export function CompareTray() {
  const c = useCompare();
  const path = usePathname();
  const router = useRouter();
  const [folded, setFolded] = useState(false);
  const t = useT();
  const count = c.items.length;
  const shown = count > 0 && path !== "/compare" && !path.startsWith("/admin");

  useEffect(() => {
    try {
      setFolded(sessionStorage.getItem(FOLD_KEY) === "1");
    } catch {}
  }, []);
  useEffect(() => {
    document.body.classList.toggle("has-tray", shown);
    document.body.classList.toggle("tray-folded", shown && folded);
  }, [shown, folded]);

  if (!shown) return null;
  const fold = (v: boolean) => {
    setFolded(v);
    try {
      sessionStorage.setItem(FOLD_KEY, v ? "1" : "0");
    } catch {}
  };
  const go = () => router.push(compareHref(c.items));
  return (
    <aside aria-label={t("รายการเปรียบเทียบ")} className={`cmp-tray${folded ? " is-folded" : ""}`}>
      <div className="tray-nav">
        <button className="tray-title" aria-expanded={!folded} onClick={() => fold(!folded)}>
          <Icon name="right" size={18} />
          {t("เปรียบเทียบสินค้า")} ({count}/{COMPARE_MAX})
        </button>
        {folded ? (
          <button className="tray-link" onClick={go}>
            {count === 1 ? t("เพิ่มรุ่น") : t("เปรียบเทียบ")}
          </button>
        ) : (
          <button className="tray-link" onClick={c.clear}>
            {t("ล้างทั้งหมด")}
          </button>
        )}
      </div>
      {!folded && (
        <div className="tray-items">
          {Array.from({ length: COMPARE_MAX }, (_, i) => {
            const item = c.items[i];
            return item ? (
              <div key={item.slug} className="tray-model">
                <Link className="tray-change" href={`/products/${item.slug}`} title={t("ดูสินค้า")}>
                  <span>{item.image ? <img src={item.image} alt="" /> : null}</span>
                  <strong>{item.name}</strong>
                </Link>
                <button className="tray-remove" aria-label={t("นำ {name} ออกจากการเปรียบเทียบ", { name: item.name })} onClick={() => c.drop(item.slug)}>
                  <Icon name="close" size={18} />
                </button>
              </div>
            ) : (
              <Link key={`slot${i}`} className="tray-add" href="/products" aria-label={t("เพิ่มรุ่นที่ {n}", { n: i + 1 })}>
                <Icon name="plus" size={19} />
                {t("เพิ่มรุ่น")}
              </Link>
            );
          })}
          <button className="solid tray-go" onClick={go} disabled={count < 2}>
            {count === 1 ? t("เลือกรุ่นที่สอง") : `${t("เปรียบเทียบ")} (${count})`}
          </button>
        </div>
      )}
    </aside>
  );
}
