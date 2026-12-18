import { getDb, getSettings } from "@/lib/db";
import { bangkokDay } from "@/lib/analytics";
import { creditsLeft, tryonConfig } from "@/lib/tryon";
import { saveSettings } from "../../actions";

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const s = getSettings();
  const ai = tryonConfig(s);
  const aiToday = (getDb().prepare("SELECT COUNT(*) n FROM tryon_log WHERE day = ?").get(bangkokDay()) as { n: number }).n;
  const credits = ai.configured ? await creditsLeft(ai) : null;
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
          <F k="shipping_note_en" label="ข้อความจัดส่ง ภาษาอังกฤษ (หน้าเว็บโหมด EN)" hint="เว้นว่างได้ — ถ้าข้อความไทยยังเป็นค่าตั้งต้น ระบบมีคำแปลให้แล้ว" />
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
        <F k="ga_id" label="รหัสวัดผล Google Analytics (GA4)" hint="ขึ้นต้นด้วย G- เช่น G-AB12CD34EF (ดูที่ analytics.google.com › ผู้ดูแลระบบ › สตรีมข้อมูล) · เว้นว่าง = ปิด · เก็บสถิติเฉพาะผู้ที่กด “ยอมรับทั้งหมด” ในแถบคุกกี้" />
      </div>
      <div className="card space-y-4 p-6">
        <h2 className="font-semibold">AI ลองเสื้อ (หน้า Lookbook)</h2>
        <p className="text-sm text-muted">
          {ai.configured
            ? `เชื่อมต่อ FASHN แล้ว · ใช้ไปวันนี้ ${aiToday} ครั้ง${credits !== null ? ` · เครดิตคงเหลือ ${credits.toLocaleString("th-TH")}` : ""} (1 ครั้ง ≈ 1 เครดิต)`
            : "ยังไม่ได้ตั้งค่า FASHN_API_KEY ใน Railway › Variables — ตั้งแล้วจึงเปิดใช้งานได้"}
        </p>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="ai_tryon_enabled" defaultChecked={s.ai_tryon_enabled === "1"} className="mt-1" disabled={!ai.configured} />
          <span>เปิดปุ่ม <b>“ให้ AI ลองเสื้อให้”</b> <span className="text-muted">— ลูกค้าต้องกดยินยอมส่งรูปก่อนทุกครั้ง เว็บไม่เก็บรูปลูกค้า</span></span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <F k="ai_tryon_per_visitor" label="จำกัดครั้งต่อคนต่อวัน" hint="แนะนำ 3" />
          <F k="ai_tryon_daily_cap" label="จำกัดรวมทั้งเว็บต่อวัน" hint="คุมค่าใช้จ่ายสูงสุดต่อวัน (ครั้ง ≈ เครดิต)" />
        </div>
      </div>
      <div className="card space-y-2 p-6">
        <h2 className="font-semibold">ประวัติแบรนด์ (หน้า “ประวัติแบรนด์”)</h2>
        <p className="text-xs text-muted">เว้นบรรทัด = ย่อหน้าใหม่ · ขึ้นต้นบรรทัดด้วย “## ” = หัวข้อ · “- ” = รายการ · เว้นว่างทั้งช่องจะใช้ข้อความตั้งต้น</p>
        <textarea name="brand_story" defaultValue={s.brand_story} rows={12} className="input font-sans leading-7" placeholder="Mynds เริ่มต้นจาก..." />
        <h3 className="pt-2 text-sm font-semibold">ภาษาอังกฤษ (หน้าเว็บโหมด EN)</h3>
        <p className="text-xs text-muted">เว้นว่างจะใช้เรื่องราวภาษาอังกฤษตั้งต้น</p>
        <textarea name="brand_story_en" defaultValue={s.brand_story_en} rows={8} className="input font-sans leading-7" placeholder="Mynds started with..." />
      </div>
    </form>
  );
}
