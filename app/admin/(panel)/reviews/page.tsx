import Link from "next/link";
import { getAllProducts } from "@/lib/products";
import { adminListReviews, type ReviewStatus } from "@/lib/reviews";
import { addReview, moderateReview, removeReview } from "../../actions";

const TABS: [string, string][] = [["pending", "รออนุมัติ"], ["approved", "แสดงอยู่"], ["hidden", "ซ่อน"], ["", "ทั้งหมด"]];
const STATUS_LABEL: Record<string, string> = { pending: "รออนุมัติ", approved: "แสดงอยู่", hidden: "ซ่อน" };
const SOURCES = ["LINE", "Facebook", "Instagram", "TikTok", "Shopee", "Lazada", "หน้าร้าน", "อื่น ๆ"];

type SP = Promise<{ status?: string; saved?: string; error?: string }>;

export default async function AdminReviews({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const tab = ["pending", "approved", "hidden"].includes(sp.status ?? "") ? (sp.status as ReviewStatus) : sp.status === "" ? undefined : sp.status === undefined ? "pending" : undefined;
  const rows = adminListReviews(tab);
  const products = getAllProducts().sort((a, b) => a.name.localeCompare(b.name, "th"));
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">รีวิวสินค้า</h1>
        <p className="mt-1 text-sm text-muted">
          รีวิวที่ลูกค้าเขียนจากหน้าสินค้าจะ “รออนุมัติ” ก่อน กดอนุมัติแล้วจึงแสดงบนเว็บและนับเป็นดาว · ใช้เฉพาะรีวิวจากลูกค้าจริงเท่านั้น
        </p>
      </div>
      {sp.saved && <p className="rounded bg-[#e7f6ec] p-3 text-sm">บันทึกรีวิวแล้ว</p>}
      {sp.error && <p className="rounded bg-[#fdecec] p-3 text-sm text-sale">{sp.error}</p>}

      <div className="flex flex-wrap gap-2">
        {TABS.map(([k, label]) => (
          <Link key={label} href={`/admin/reviews?status=${k}`} className={`rounded-full px-4 py-1.5 text-sm ${(tab ?? "") === k ? "bg-ink text-white" : "bg-white shadow-sm"}`}>
            {label}
          </Link>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-soft text-left">
            <tr><th className="p-3">สินค้า / ผู้รีวิว</th><th className="p-3">รีวิว</th><th className="p-3">สถานะ</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-line align-top">
                <td className="p-3">
                  <Link href={`/products/${r.product_slug}#reviews`} className="font-medium text-ice underline" target="_blank">{r.product_name}</Link>
                  <div className="mt-1">{r.name}{r.size ? ` · ไซซ์ ${r.size}` : ""}</div>
                  {r.contact && <div className="text-xs text-muted">ติดต่อ: {r.contact}</div>}
                  <div className="text-xs text-muted">{r.created_at.slice(0, 10)} · ที่มา: {r.source === "web" ? "หน้าเว็บ" : r.source}</div>
                </td>
                <td className="max-w-md p-3">
                  <div className="font-[Arial] text-brand">{"★".repeat(r.rating)}<span className="text-[#d8dfe6]">{"★".repeat(5 - r.rating)}</span></div>
                  <p className="mt-1 whitespace-pre-line">{r.body}</p>
                </td>
                <td className="whitespace-nowrap p-3">
                  {STATUS_LABEL[r.status]}
                  {r.verified ? <div className="text-xs text-brand">ลูกค้าที่ซื้อแล้ว</div> : null}
                </td>
                <td className="p-3">
                  <div className="flex flex-col items-start gap-1.5">
                    {r.status !== "approved" && (
                      <form action={moderateReview}>
                        <input type="hidden" name="id" value={r.id} /><input type="hidden" name="tab" value={tab ?? ""} />
                        <input type="hidden" name="status" value="approved" />
                        <button className="btn-primary px-3 py-1.5 text-xs">อนุมัติ</button>
                      </form>
                    )}
                    {r.status !== "hidden" && (
                      <form action={moderateReview}>
                        <input type="hidden" name="id" value={r.id} /><input type="hidden" name="tab" value={tab ?? ""} />
                        <input type="hidden" name="status" value="hidden" />
                        <button className="btn-outline px-3 py-1.5 text-xs">ซ่อน</button>
                      </form>
                    )}
                    <form action={moderateReview}>
                      <input type="hidden" name="id" value={r.id} /><input type="hidden" name="tab" value={tab ?? ""} />
                      <input type="hidden" name="status" value={r.status} />
                      <input type="hidden" name="verified" value={r.verified ? "0" : "1"} />
                      <button className="text-xs text-ice underline">{r.verified ? "เอาป้าย “ซื้อแล้ว” ออก" : "ติดป้าย “ซื้อแล้ว”"}</button>
                    </form>
                    <form action={removeReview}>
                      <input type="hidden" name="id" value={r.id} /><input type="hidden" name="tab" value={tab ?? ""} />
                      <button className="text-xs text-sale underline">ลบ</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-muted">ไม่มีรีวิวในหมวดนี้</td></tr>}
          </tbody>
        </table>
      </div>

      <form action={addReview} className="card max-w-2xl space-y-3 p-5">
        <h2 className="text-lg font-semibold">เพิ่มรีวิวที่ได้รับจากช่องทางอื่น</h2>
        <p className="text-sm text-muted">เช่น ลูกค้ารีวิวผ่าน LINE หรือ Shopee — กรอกตามที่ลูกค้าเขียนจริง (ควรได้รับอนุญาตจากลูกค้าก่อนนำมาแสดง) รีวิวนี้จะแสดงทันที</p>
        <input type="hidden" name="tab" value={tab ?? ""} />
        <label className="block text-sm">สินค้า
          <select name="product_id" required className="input mt-1">
            {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-4">
          <label className="block text-sm">คะแนน
            <select name="rating" className="input mt-1" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ดาว</option>)}</select>
          </label>
          <label className="block text-sm sm:col-span-2">ชื่อลูกค้า (ที่แสดง)
            <input name="name" required minLength={2} maxLength={60} className="input mt-1" />
          </label>
          <label className="block text-sm">ไซซ์
            <input name="size" maxLength={10} className="input mt-1" />
          </label>
        </div>
        <label className="block text-sm">ข้อความรีวิว
          <textarea name="body" required minLength={10} maxLength={1000} rows={3} className="input mt-1" />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">ที่มา
            <select name="source" className="input mt-1">{SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <label className="block text-sm">วันที่รีวิว
            <input type="date" name="date" defaultValue={today} max={today} className="input mt-1" />
          </label>
          <label className="mt-6 flex items-center gap-2 text-sm">
            <input type="checkbox" name="verified" value="1" defaultChecked className="h-4 w-4" /> ลูกค้าที่ซื้อแล้ว
          </label>
        </div>
        <button className="btn-primary">บันทึกรีวิว</button>
      </form>
    </div>
  );
}
