"use client";

import { useState } from "react";
import { useT } from "@/components/LangProvider";

/** ฟอร์มเขียนรีวิว — ส่งแล้วรอทีมงานอนุมัติก่อนแสดง */
export function ReviewForm({ productId, sizes }: { productId: number; sizes: string[] }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  if (state === "sent")
    return <p className="rounded bg-soft p-4 text-sm leading-6">{t("ขอบคุณสำหรับรีวิวครับ/ค่ะ — รีวิวจะแสดงบนเว็บหลังทีมงาน Mynds ตรวจสอบ")}</p>;
  if (!open)
    return (
      <button type="button" className="solid dark" onClick={() => setOpen(true)}>
        {t("เขียนรีวิว")}
      </button>
    );

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!rating) return setError(t("กรุณาให้คะแนน 1–5 ดาว"));
    const f = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, rating, ...Object.fromEntries(f) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t("ส่งรีวิวไม่สำเร็จ"));
      setState("sent");
    } catch (err) {
      setState("idle");
      setError(err instanceof Error ? err.message : t("ส่งรีวิวไม่สำเร็จ"));
    }
  };

  return (
    <form onSubmit={submit} className="max-w-xl space-y-4">
      <fieldset>
        <legend className="mb-1 text-sm font-medium">{t("ให้คะแนน")}</legend>
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={t("{n} ดาว", { n })}
              aria-pressed={rating === n}
              onMouseEnter={() => setHover(n)}
              onClick={() => setRating(n)}
              className={`grid h-11 w-10 place-items-center font-[Arial] text-3xl ${(hover || rating) >= n ? "text-brand" : "text-[#d8dfe6]"}`}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <label className="block text-sm">
          {t("ชื่อที่แสดง")}
          <input name="name" required minLength={2} maxLength={60} className="input mt-1" placeholder={t("เช่น คุณเอ")} />
        </label>
        {sizes.length > 0 && (
          <label className="block text-sm">
            {t("ไซซ์ที่ซื้อ")}
            <select name="size" className="input mt-1" defaultValue="">
              <option value="">{t("ไม่ระบุ")}</option>
              {sizes.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <label className="block text-sm">
        {t("รีวิว")}
        <textarea name="body" required minLength={10} maxLength={1000} rows={4} className="input mt-1" placeholder={t("ใส่แล้วเป็นอย่างไร เนื้อผ้า ไซซ์ ความเย็นสบาย")} />
      </label>
      <label className="block text-sm">
        {t("เบอร์โทรหรือ LINE ID (ไม่แสดงบนเว็บ ใช้ยืนยันว่าเป็นลูกค้า)")}
        <input name="contact" maxLength={120} className="input mt-1" />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {error && <p className="text-sm text-sale" role="alert">{error}</p>}
      <button className="solid dark" disabled={state === "sending"}>
        {state === "sending" ? t("กำลังส่ง…") : t("ส่งรีวิว")}
      </button>
    </form>
  );
}
