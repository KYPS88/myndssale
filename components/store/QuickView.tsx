"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { swatchBackground } from "@/lib/colors";
import { useCart } from "@/components/CartProvider";
import { sendEvent } from "@/components/SiteTracker";
import { Price } from "./Price";
import { Icon } from "./Icon";
import { Stars } from "./Stars";
import { useLang } from "@/components/LangProvider";
import { makeT, productName } from "@/lib/i18n";

// หน้าต่าง "เลือกรายละเอียดสินค้า" ตามไฟล์ Figma — เปิดจากรูป/ปุ่ม + บนการ์ดสินค้า
type V = { id: number; sku: string; color: string; size: string; price: number; compare_at: number | null; stock: number; image: string | null };
type Data = {
  slug: string; sku: string; name: string; nameEn: string | null; gender: string; category: string; technology: string | null; description: string;
  rating: number | null; reviewCount: number; image: string | null; sizes: string[]; variants: V[];
};

const GENDER: Record<string, string> = { UNISEX: "Unisex", WOMEN: "ผู้หญิง", KIDS: "เด็ก" };
const baht = (n: number) => `฿${n.toLocaleString("th-TH")}`;

const Ctx = createContext<((slug: string, color?: string) => void) | null>(null);
export const useQuickView = () => useContext(Ctx);

function copyNow(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function QuickViewProvider({ children, webOrder, lineUrl }: { children: React.ReactNode; webOrder: boolean; lineUrl: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [color, setColor] = useState("");
  const [size, setSize] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const { add } = useCart();
  const lang = useLang();
  const t = makeT(lang);

  const open = (slug: string, wanted?: string) => {
    setData(null);
    setFailed(false);
    setSize(null);
    setNote("");
    dialog.current?.showModal();
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Data) => {
        const colors = [...new Set(d.variants.map((v) => v.color))];
        const inStock = colors.find((c) => d.variants.some((v) => v.color === c && v.stock > 0));
        setColor(wanted && colors.includes(wanted) ? wanted : inStock ?? colors[0]);
        setData(d);
      })
      .catch(() => setFailed(true));
  };
  const close = () => dialog.current?.close();

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(""), 3500);
    return () => clearTimeout(timer);
  }, [note]);

  const colors = data ? [...new Set(data.variants.map((v) => v.color))] : [];
  const forColor = data ? data.variants.filter((v) => v.color === color) : [];
  const variant = size ? forColor.find((v) => v.size === size) ?? null : null;
  const shown = variant ?? forColor.find((v) => v.stock > 0) ?? forColor[0];
  const image = forColor.find((v) => v.image)?.image ?? data?.image ?? null;
  const pct = shown?.compare_at && shown.compare_at > shown.price ? Math.round((1 - shown.price / shown.compare_at) * 100) : 0;

  const onAdd = () => {
    if (!data || !variant) return setNote(t("กรุณาเลือกไซซ์"));
    if (variant.stock <= 0) return setNote(t("ไซซ์นี้หมดชั่วคราว"));
    add({ variantId: variant.id, sku: variant.sku, slug: data.slug, name: data.name, color: variant.color, size: variant.size, price: variant.price, image, stock: variant.stock }, 1);
    close();
  };
  const onLine = (e: React.MouseEvent) => {
    if (!data) return;
    sendEvent("line_order", "quickview");
    const text = [t("สนใจสั่งซื้อค่ะ/ครับ"), data.name, `${t("สี")}: ${color} · ${t("ไซซ์")}: ${size ?? t("ยังไม่เลือก")} · ${t("จำนวน")}: 1`, `${t("รหัส")}: ${variant?.sku ?? data.sku}`, `${location.origin}/products/${data.slug}`].join("\n");
    if (copyNow(text)) {
      e.preventDefault();
      setNote(t("คัดลอกรายละเอียดแล้ว วางในแชท LINE ได้เลย"));
      window.open(lineUrl, "_blank", "noopener");
    }
  };

  return (
    <Ctx.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        onClick={(e) => e.target === dialog.current && close()}
        className="fixed inset-0 m-auto max-h-[94dvh] w-[calc(100%-32px)] max-w-lg overflow-y-auto bg-white p-6 text-[#20364d] shadow-xl backdrop:bg-black/40"
        aria-label={t("เลือกรายละเอียดสินค้า")}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-medium">{t("เลือกรายละเอียดสินค้า")}</h2>
          <button onClick={close} className="grid size-11 place-items-center" aria-label={t("ปิดหน้าต่าง")}>
            <Icon name="close" />
          </button>
        </div>
        {failed && <p className="py-10 text-center text-sm">{t("โหลดข้อมูลสินค้าไม่สำเร็จ ลองใหม่อีกครั้ง")}</p>}
        {!data && !failed && <p className="py-10 text-center text-sm text-muted">{t("กำลังโหลด…")}</p>}
        {data && shown && (
          <>
            <div className="mx-auto aspect-square w-48 overflow-hidden bg-[#edf3f9]">
              {image ? <img src={image} alt={`${productName(lang, data.name, data.nameEn)} ${t("สี")} ${color}`} className="h-full w-full object-cover" /> : null}
            </div>
            <p className="mt-5 text-sm font-medium text-[#2865a0]">
              {t(data.category)} {t(GENDER[data.gender] ?? "")}
              {data.technology ? ` · ${t("นวัตกรรม")} ${data.technology}` : ""}
            </p>
            <h3 className="mt-2 text-xl font-medium">{productName(lang, data.name, data.nameEn)}</h3>
            {lang === "th" && data.description && <p className="mt-2 line-clamp-3 text-sm text-[#405d78]">{data.description}</p>}
            <div className="deal-modal">
              <Price price={shown.price} compareAt={shown.compare_at && shown.compare_at > shown.price ? shown.compare_at : null} />
              {data.reviewCount ? (
                <Link href={`/products/${data.slug}#reviews`} className="rv-link" onClick={close}>
                  <Stars score={data.rating ?? 0} />
                  <span>({data.reviewCount})</span>
                </Link>
              ) : null}
            </div>
            {pct > 0 && shown.compare_at && (
              <div className="sale-summary">
                {t("ลด {n}% · ประหยัด {amount}", { n: pct, amount: baht(shown.compare_at - shown.price) })}
              </div>
            )}
            <fieldset className="mt-5">
              <legend className="mb-2 text-sm">{t("สี")} {color}</legend>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    aria-label={t("สี {name}", { name: c })}
                    title={c}
                    aria-pressed={color === c}
                    onClick={() => {
                      setColor(c);
                      setSize(null);
                    }}
                    className={`grid size-11 place-items-center rounded-full border-2 ${color === c ? "border-[#24588b]" : "border-transparent"}`}
                  >
                    <span className="block size-7 rounded-full border border-black/15" style={{ background: swatchBackground(c) }} />
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="mt-4">
              <legend className="mb-2 text-sm">{t("ขนาด")}</legend>
              <div className="flex flex-wrap gap-2">
                {data.sizes.map((s) => {
                  const v = forColor.find((x) => x.size === s);
                  const out = !v || v.stock <= 0;
                  return (
                    <button
                      key={s}
                      disabled={!v}
                      onClick={() => setSize(s)}
                      aria-pressed={size === s}
                      title={out ? t("หมดชั่วคราว") : undefined}
                      className={`h-11 min-w-11 border px-2 ${size === s ? "bg-[#2865a0] text-white" : "border-[#cfdfed]"} ${out ? "text-[#9aa9b7] line-through" : ""}`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            {webOrder ? (
              <button onClick={onAdd} className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 bg-[#2865a0] text-white">
                <Icon name="bag" size={18} />
                {t("เพิ่มในตะกร้า")}
              </button>
            ) : (
              <a href={lineUrl} target="_blank" rel="noopener" onClick={onLine} className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 bg-[#2865a0] text-white">
                <Icon name="bag" size={18} />
                {t("สั่งซื้อทาง LINE")}
              </a>
            )}
            {note && <p className="mt-2 text-center text-sm" role="status">{note}</p>}
            <Link href={`/products/${data.slug}`} onClick={close} className="more mx-auto mt-3 w-fit">
              {t("ดูรายละเอียดสินค้า")}
            </Link>
          </>
        )}
      </dialog>
    </Ctx.Provider>
  );
}
