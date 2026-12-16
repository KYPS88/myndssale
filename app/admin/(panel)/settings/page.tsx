import { getSettings } from "@/lib/db";
import { saveSettings } from "../../actions";

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const s = getSettings();
  const { saved, error } = await searchParams;
  const F = ({ k, label, hint }: { k: string; label: string; hint?: string }) => (
    <div><label className="label" htmlFor={k}>{label}</label><input id={k} name={k} defaultValue={s[k]} className="input" />{hint && <p className="mt-1 text-xs text-muted">{hint}</p>}</div>
  );
  return (
    <form action={saveSettings} className="space-y-6">
      <div className="flex items-center"><h1 className="text-2xl font-semibold">ตั้งค่าร้าน</h1><button className="btn-primary ml-auto">บันทึก</button></div>
      {saved && <p className="rounded-lg bg-ice-light p-3 text-sm text-ice-dark">บันทึกแล้ว</p>}
      {error && <p className="rounded-lg bg-sale/10 p-3 text-sm text-sale">{error}</p>}
      <div className="card space-y-2 p-6">
        <h2 className="font-semibold">วิธีสั่งซื้อ</h2>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="web_order_enabled" defaultChecked={s.web_order_enabled === "1"} className="mt-1" />
          <span>เปิดสั่งซื้อผ่าน<b>ตะกร้าบนเว็บ</b> <span className="text-muted">— ถ้าไม่ติ๊ก (ค่าปัจจุบัน) ลูกค้าจะเห็นปุ่ม “สั่งซื้อทาง LINE” แทน ตะกร้าและหน้าชำระเงินถูกปิด</span></span>
        </label>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-4 p-6">
          <h2 className="font-semibold">การจัดส่ง</h2>
          <F k="shipping_flat" label="ค่าส่งเหมาจ่าย (บาท)" />
          <F k="free_shipping_min" label="ส่งฟรีเมื่อยอดซื้อถึง (บาท)" hint="ใส่ 0 = ไม่มีส่งฟรี" />
          <F k="shipping_note" label="ข้อความระยะเวลาจัดส่ง / ตัดรอบ" />
          <F k="announcement" label="ข้อความแถบประกาศด้านบน" hint="เว้นว่างเพื่อซ่อน" />
        </div>
        <div className="card space-y-4 p-6">
          <h2 className="font-semibold">การชำระเงิน</h2>
          <F k="promptpay_id" label="PromptPay (เบอร์โทร/เลขประจำตัวผู้เสียภาษี)" hint="ใส่แล้วหน้าออเดอร์จะแสดง QR พร้อมยอดเงิน" />
          <F k="bank_name" label="ธนาคาร" />
          <F k="bank_account_no" label="เลขที่บัญชี" />
          <F k="bank_account_name" label="ชื่อบัญชี" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="cod_enabled" defaultChecked={s.cod_enabled === "1"} /> เปิดเก็บเงินปลายทาง (COD)</label>
          <F k="cod_fee" label="ค่าธรรมเนียม COD (บาท)" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="card_enabled" defaultChecked={s.card_enabled === "1"} /> เปิดรับบัตรเครดิต (ทีมงานส่งลิงก์ชำระให้ลูกค้า จนกว่าจะเชื่อม payment gateway)</label>
        </div>
      </div>
      <div className="card space-y-4 p-6">
        <h2 className="font-semibold">สถิติและการตลาด</h2>
        <F k="gtm_id" label="รหัส Google Tag Manager" hint="เช่น GTM-ABC1234 (ดูได้ที่มุมบนของ tagmanager.google.com) · เว้นว่าง = ปิด · ทำงานเฉพาะผู้ที่กด “ยอมรับทั้งหมด” ในแถบคุกกี้ · ถ้าใส่ GA4/Meta Pixel ไว้ใน GTM แล้ว ไม่ต้องตั้ง NEXT_PUBLIC_GA_ID / NEXT_PUBLIC_META_PIXEL_ID ซ้ำ (จะนับซ้ำ)" />
      </div>
      <div className="card space-y-2 p-6">
        <h2 className="font-semibold">ประวัติแบรนด์ (หน้า “ประวัติแบรนด์”)</h2>
        <p className="text-xs text-muted">เว้นบรรทัด = ย่อหน้าใหม่ · ขึ้นต้นบรรทัดด้วย “## ” = หัวข้อ · “- ” = รายการ · เว้นว่างทั้งช่องจะใช้ข้อความตั้งต้น</p>
        <textarea name="brand_story" defaultValue={s.brand_story} rows={12} className="input font-sans leading-7" placeholder="Mynds เริ่มต้นจาก..." />
      </div>
    </form>
  );
}
