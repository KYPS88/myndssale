import type { Metadata } from "next";
import { getT } from "@/lib/lang-server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrder, PAYMENT_LABEL, STATUS_LABEL } from "@/lib/orders";
import { verifyOrderToken } from "@/lib/order-token";
import { getSettings } from "@/lib/db";
import { formatBaht, site } from "@/lib/site";
import { PurchaseEvent } from "./PurchaseEvent";
import { Img } from "@/components/Img";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("สถานะคำสั่งซื้อ"), robots: { index: false } };
}

const STEPS = ["pending_payment", "paid", "processing", "shipped", "completed"];

export default async function OrderPage({ params, searchParams }: { params: Promise<{ no: string }>; searchParams: Promise<{ t?: string; new?: string }> }) {
  const { no } = await params;
  const { t: token, new: isNew } = await searchParams;
  if (!verifyOrderToken(no, token)) notFound();
  const t = await getT();
  const o = getOrder(no);
  if (!o) notFound();
  const s = getSettings();
  const stepIndex = o.payment_method === "cod" && o.status === "processing" ? 2 : STEPS.indexOf(o.status);

  return (
    <div className="container-x max-w-3xl py-10">
      {isNew && (
        <PurchaseEvent
          orderNo={o.order_no}
          value={o.total}
          shipping={o.shipping}
          coupon={o.coupon_code}
          items={o.items.map((i) => ({ item_id: i.sku, item_name: i.name, price: i.price, quantity: i.qty, item_variant: `${i.color}/${i.size}` }))}
        />
      )}
      <div className="text-center">
        {isNew && <p className="text-4xl">✅</p>}
        <h1 className="mt-2 page-title">{isNew ? t("ขอบคุณสำหรับคำสั่งซื้อ") : t("สถานะคำสั่งซื้อ")}</h1>
        <p className="mt-1 text-muted">{t("หมายเลขคำสั่งซื้อ")} <b className="text-ink">{o.order_no}</b></p>
        <p className="mt-1 text-xs text-muted">{t("บันทึกลิงก์หน้านี้ไว้เพื่อติดตามสถานะ หรือค้นหาได้ที่")} <Link href="/track" className="underline">{t("ติดตามคำสั่งซื้อ")}</Link></p>
      </div>

      {o.status === "cancelled" || o.status === "refunded" ? (
        <p className="mt-8 rounded-lg bg-soft p-4 text-center font-medium">{t(STATUS_LABEL[o.status])}</p>
      ) : (
        <ol className="mt-8 grid grid-cols-5 gap-1 text-center text-[11px] sm:text-xs">
          {STEPS.map((st, i) => (
            <li key={st} className={i <= stepIndex ? "text-ink" : "text-muted"}>
              <div className={`mb-2 h-1.5 rounded-full ${i <= stepIndex ? "bg-ice" : "bg-line"}`} />
              {o.payment_method === "cod" && st === "pending_payment" ? t("สั่งซื้อแล้ว") : o.payment_method === "cod" && st === "paid" ? t("ยืนยันแล้ว") : t(STATUS_LABEL[st])}
            </li>
          ))}
        </ol>
      )}

      {o.status === "pending_payment" && o.payment_method === "transfer" && (
        <section className="card mt-8 space-y-3 p-6">
          <h2 className="text-lg font-semibold">{t("ชำระเงิน {amount}", { amount: formatBaht(o.total) })}</h2>
          {s.promptpay_id && (
            <Img src={`https://promptpay.io/${encodeURIComponent(s.promptpay_id)}/${o.total}.png`} alt="PromptPay QR" className="mx-auto h-56 w-56" />
          )}
          {s.bank_account_no ? (
            <p className="text-sm">
              {s.bank_name} {t("เลขที่บัญชี")} <b>{s.bank_account_no}</b><br />{t("ชื่อบัญชี")} {s.bank_account_name}
            </p>
          ) : !s.promptpay_id ? (
            <p className="text-sm text-muted">{t("ทีมงานจะส่งช่องทางชำระเงินให้ทาง LINE / โทรศัพท์")}</p>
          ) : null}
          <p className="text-sm">
            {t("หลังโอนแล้ว กรุณาส่งสลิปพร้อมหมายเลขคำสั่งซื้อ")} <b>{o.order_no}</b> {t("ทาง LINE")}{" "}
            <a href={site.contact.lineUrl} data-line="order-page" target="_blank" rel="noopener" className="font-semibold text-[#06a648] underline">{site.contact.lineId}</a>
          </p>
        </section>
      )}
      {o.status === "pending_payment" && o.payment_method === "card" && (
        <p className="card mt-8 p-6 text-sm">{t("ทีมงานจะส่งลิงก์ชำระเงินด้วยบัตรให้ทาง LINE / SMS ภายในเวลาทำการ")}</p>
      )}
      {o.tracking_no && (
        <section className="card mt-8 p-6">
          <h2 className="font-semibold">{t("ข้อมูลการจัดส่ง")}</h2>
          <p className="mt-1 text-sm">{o.carrier ?? t("ขนส่ง")} · {t("เลขพัสดุ")} <b>{o.tracking_no}</b></p>
        </section>
      )}

      <section className="card mt-8 p-6">
        <h2 className="mb-4 font-semibold">{t("รายการสินค้า")}</h2>
        <ul className="space-y-3">
          {o.items.map((i) => (
            <li key={i.id} className="flex gap-3 text-sm">
              <Img src={i.image} alt="" className="h-16 w-12 rounded bg-soft object-cover" />
              <div className="flex-1"><p>{i.name}</p><p className="text-xs text-muted">{i.color} / {i.size} × {i.qty}</p></div>
              <span>{formatBaht(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt>{t("ยอดรวมสินค้า")}</dt><dd>{formatBaht(o.subtotal)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between text-sale"><dt>{t("ส่วนลด")} {o.coupon_code}</dt><dd>-{formatBaht(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt>{t("ค่าจัดส่ง")}</dt><dd>{o.shipping ? formatBaht(o.shipping) : t("ฟรี")}</dd></div>
          {o.cod_fee > 0 && <div className="flex justify-between"><dt>{t("ค่าธรรมเนียม COD")}</dt><dd>{formatBaht(o.cod_fee)}</dd></div>}
          <div className="flex justify-between pt-2 text-base font-semibold"><dt>{t("ยอดรวม")}</dt><dd>{formatBaht(o.total)}</dd></div>
        </dl>
      </section>

      <section className="card mt-8 grid gap-4 p-6 text-sm sm:grid-cols-2">
        <div>
          <h2 className="mb-1 font-semibold">{t("จัดส่งถึง")}</h2>
          <p>{o.customer_name} · {o.phone}</p>
          <p className="text-muted">{[o.address, o.subdistrict, o.district, o.province, o.postcode].filter(Boolean).join(" ")}</p>
        </div>
        <div>
          <h2 className="mb-1 font-semibold">{t("วิธีชำระเงิน")}</h2>
          <p>{t(PAYMENT_LABEL[o.payment_method])}</p>
        </div>
      </section>
      <div className="mt-8 text-center"><Link href="/products" className="btn-outline">{t("เลือกซื้อสินค้าต่อ")}</Link></div>
    </div>
  );
}
