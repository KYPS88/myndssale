"use client";

import type { Quote } from "./useCartQuote";
import { useT } from "./LangProvider";

const b = (n: number) => `฿${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export function Summary({ totals, freeShippingMin }: { totals: Quote["totals"]; freeShippingMin: number }) {
  const t = useT();
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt>{t("ยอดรวมสินค้า")}</dt><dd>{b(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div className="flex justify-between text-sale"><dt>{t("ส่วนลด")}</dt><dd>-{b(totals.discount)}</dd></div>}
      <div className="flex justify-between"><dt>{t("ค่าจัดส่ง")}</dt><dd>{totals.shipping === 0 ? t("ฟรี") : b(totals.shipping)}</dd></div>
      {totals.codFee > 0 && <div className="flex justify-between"><dt>{t("ค่าธรรมเนียมเก็บเงินปลายทาง")}</dt><dd>{b(totals.codFee)}</dd></div>}
      {freeShippingMin > 0 && totals.shipping > 0 && (
        <p className="text-xs text-ice-dark">{t("ช้อปเพิ่มอีก {amount} รับส่งฟรี", { amount: b(Math.max(0, freeShippingMin - totals.subtotal)) })}</p>
      )}
      <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><dt>{t("ยอดชำระทั้งหมด")}</dt><dd>{b(totals.total)}</dd></div>
      <p className="text-xs text-muted">{t("ราคารวมภาษีมูลค่าเพิ่มแล้ว")}</p>
    </dl>
  );
}
