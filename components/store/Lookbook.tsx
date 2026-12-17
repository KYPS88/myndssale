"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Img } from "@/components/Img";
import { Price } from "./Price";
import { swatchBackground } from "@/lib/colors";
import {
  FAMILY_LABEL,
  PREF_LABEL,
  SHAPE_LABEL,
  SKIN_LABEL,
  SKIN_SWATCH,
  colorAdvice,
  colorFamily,
  genderMatches,
  pickSize,
  skinReason,
  type BodyShape,
  type FitGender,
  type FitPref,
  type FitProfile,
  type SkinTone,
} from "@/lib/fit";

export type LookItem = {
  slug: string;
  name: string;
  category: string;
  gender: string;
  price: number;
  compareAt: number | null;
  image: string | null;
  tech: string | null;
  fit: string | null;
  material: string | null;
  colors: { name: string; image: string | null }[];
  sizes: string[];
  /** "สี|ไซซ์" ที่มีของ */
  stock: string[];
};

type Look = { slug: string; color: string };

const PROFILE_KEY = "mynds_fit_v1";
const LOOKS_KEY = "mynds_looks_v1";
const MAX_LOOKS = 3;
const GENDERS: [FitGender, string][] = [["MEN", "ผู้ชาย"], ["WOMEN", "ผู้หญิง"], ["KIDS", "เด็ก"]];
const ADVICE_TEXT = { best: "เข้ากับสีผิว", ok: "ใส่ได้", careful: "อาจกลืนกับผิว" } as const;

function load<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
}
const num = (s: string) => {
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function Lookbook({ items }: { items: LookItem[] }) {
  const [profile, setProfile] = useState<FitProfile>({ gender: "MEN", shape: "regular", pref: "fitted", skin: null });
  const [looks, setLooks] = useState<Look[]>([]);
  const [current, setCurrent] = useState<Look | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const compareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProfile((p) => ({ ...p, ...load<Partial<FitProfile>>(PROFILE_KEY, {}) }));
    const saved = load<Look[]>(LOOKS_KEY, []);
    setLooks(Array.isArray(saved) ? saved.filter((l) => items.some((i) => i.slug === l.slug)).slice(0, MAX_LOOKS) : []);
    setReady(true);
  }, [items]);
  useEffect(() => {
    if (ready) save(PROFILE_KEY, profile);
  }, [profile, ready]);
  useEffect(() => {
    if (ready) save(LOOKS_KEY, looks);
  }, [looks, ready]);
  // รูปของลูกค้าอยู่ในหน่วยความจำของเบราว์เซอร์เท่านั้น — คืนหน่วยความจำเมื่อเปลี่ยนรูป
  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo);
  }, [photo]);

  const bySlug = useMemo(() => new Map(items.map((i) => [i.slug, i])), [items]);
  const list = useMemo(() => {
    const mine = items.filter((i) => genderMatches(profile.gender, i.gender));
    if (!profile.skin) return mine;
    const score = (i: LookItem) => i.colors.filter((c) => colorAdvice(profile.skin, c.name) === "best").length / Math.max(1, i.colors.length);
    return [...mine].sort((a, b) => score(b) - score(a));
  }, [items, profile.gender, profile.skin]);

  const set = (patch: Partial<FitProfile>) => setProfile((p) => ({ ...p, ...patch }));
  const choose = (i: LookItem, color?: string) => {
    const best = i.colors.find((c) => colorAdvice(profile.skin, c.name) === "best") ?? i.colors[0];
    setCurrent({ slug: i.slug, color: color ?? best?.name ?? "" });
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const addLook = (l: Look) => {
    setLooks((cur) => (cur.some((x) => x.slug === l.slug && x.color === l.color) || cur.length >= MAX_LOOKS ? cur : [...cur, l]));
  };
  const item = current ? bySlug.get(current.slug) : undefined;

  return (
    <div className="container-x py-8 md:py-12">
      <OutfitBar looks={looks} bySlug={bySlug} profile={profile} onOpen={(l) => setCurrent(l)} onDrop={(n) => setLooks((c) => c.filter((_, k) => k !== n))} onCompare={() => compareRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })} />

      <header className="mt-6 max-w-3xl">
        <p className="eyebrow">Lookbook</p>
        <h1 className="page-title mt-1">ลองชุดก่อนซื้อ</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          กรอกข้อมูลของคุณ แล้วดูว่าไซซ์และสีไหนเหมาะกับคุณ ใส่รูปตัวเองเพื่อวางชุดเทียบดู และจัดได้สูงสุด {MAX_LOOKS} ชุดเพื่อเปรียบเทียบกันก่อนตัดสินใจ
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
        <ProfileForm profile={profile} set={set} onPhoto={setPhoto} hasPhoto={!!photo} />
        <div ref={stageRef} className="scroll-mt-48 sm:scroll-mt-40">
          <Stage photo={photo} item={item} look={current} profile={profile} onColor={(c) => current && setCurrent({ ...current, color: c })} onAdd={addLook} full={looks.length >= MAX_LOOKS} added={!!current && looks.some((l) => l.slug === current.slug && l.color === current.color)} />
        </div>
      </div>

      <section className="mt-12">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-xl font-medium">เลือกชุดมาลอง</h2>
          <span className="text-sm text-muted">
            {list.length} รุ่น{profile.skin ? " · เรียงตามสีที่เข้ากับผิวคุณ" : ""}
          </span>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((i) => {
            const pick = pickSize(profile, i.sizes);
            const goodColors = profile.skin ? i.colors.filter((c) => colorAdvice(profile.skin, c.name) === "best") : [];
            return (
              <li key={i.slug} className={`card overflow-hidden ${current?.slug === i.slug ? "ring-2 ring-brand" : ""}`}>
                <button type="button" onClick={() => choose(i)} className="block w-full text-left">
                  <div className="aspect-[4/5] bg-soft">
                    <Img src={i.image} alt={i.name} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                  <div className="space-y-1 p-3">
                    <p className="line-clamp-2 text-sm font-medium">{i.name}</p>
                    <p className="text-sm"><Price price={i.price} compareAt={i.compareAt} /></p>
                    {pick.size && <p className="text-xs text-brand">ไซซ์แนะนำ {pick.size}</p>}
                    {goodColors.length > 0 && (
                      <p className="line-clamp-1 text-xs text-muted">สีแนะนำ: {goodColors.map((c) => c.name).join(", ")}</p>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div ref={compareRef} className="scroll-mt-48 sm:scroll-mt-40">
        <CompareLooks looks={looks} bySlug={bySlug} profile={profile} onDrop={(n) => setLooks((c) => c.filter((_, k) => k !== n))} />
      </div>
    </div>
  );
}

function OutfitBar({ looks, bySlug, profile, onOpen, onDrop, onCompare }: {
  looks: Look[];
  bySlug: Map<string, LookItem>;
  profile: FitProfile;
  onOpen: (l: Look) => void;
  onDrop: (n: number) => void;
  onCompare: () => void;
}) {
  return (
    <div className="sticky top-[76px] z-20 -mx-4 border-b border-line bg-white/95 px-4 py-2 backdrop-blur max-[805px]:top-[66px] sm:mx-0 sm:rounded-lg sm:border">
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <span className="shrink-0 text-sm font-medium">ชุดของฉัน</span>
        <button type="button" className="btn-primary order-last ml-auto shrink-0 !px-4 !py-2 max-sm:order-none" disabled={looks.length < 2} onClick={onCompare}>
          เปรียบเทียบชุด
        </button>
        <div className="flex w-full gap-2 overflow-x-auto sm:w-auto">
        {Array.from({ length: MAX_LOOKS }, (_, n) => {
          const l = looks[n];
          const i = l && bySlug.get(l.slug);
          if (!l || !i) {
            return (
              <span key={n} className="flex h-12 shrink-0 items-center rounded-md border border-dashed border-line px-3 text-xs text-muted">
                ชุด {n + 1} · ว่าง
              </span>
            );
          }
          const img = i.colors.find((c) => c.name === l.color)?.image ?? i.image;
          return (
            <span key={n} className="flex h-12 shrink-0 items-center gap-2 rounded-md border border-line bg-soft pr-1">
              <button type="button" className="flex items-center gap-2 text-left" onClick={() => onOpen(l)} title="เปิดในห้องลองชุด">
                <Img src={img} alt="" className="h-12 w-10 rounded-l-md object-cover" />
                <span className="max-w-[9rem] text-xs leading-tight">
                  <b>ชุด {n + 1}</b> · {pickSize(profile, i.sizes).size ?? "—"}
                  <span className="block truncate text-muted">{l.color}</span>
                </span>
              </button>
              <button type="button" className="px-1 text-lg leading-none text-muted hover:text-ink" aria-label={`ลบชุด ${n + 1}`} onClick={() => onDrop(n)}>×</button>
            </span>
          );
        })}
        </div>
      </div>
    </div>
  );
}

function Choice<T extends string>({ value, options, onChange, name }: { value: T | null | undefined; options: [T, string][]; onChange: (v: T) => void; name: string }) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-2">
      {options.map(([k, label]) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={value === k}
          onClick={() => onChange(k)}
          className={`rounded-full border px-3 py-1.5 text-sm ${value === k ? "border-brand bg-brand text-white" : "border-[#cdd9e6] bg-white hover:border-brand"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function ProfileForm({ profile, set, onPhoto, hasPhoto }: { profile: FitProfile; set: (p: Partial<FitProfile>) => void; onPhoto: (url: string | null) => void; hasPhoto: boolean }) {
  const field = (k: "age" | "height" | "weight", label: string, unit: string) => (
    <label className="block">
      <span className="label">{label}</span>
      <span className="flex items-center gap-2">
        <input className="input" inputMode="numeric" type="number" min={1} max={k === "age" ? 100 : 250} value={profile[k] ?? ""} onChange={(e) => set({ [k]: num(e.target.value) })} />
        <span className="text-sm text-muted">{unit}</span>
      </span>
    </label>
  );
  return (
    <form className="card space-y-5 p-5" onSubmit={(e) => e.preventDefault()}>
      <h2 className="font-medium">ข้อมูลของคุณ</h2>
      <div>
        <span className="label">เพศ</span>
        <Choice name="เพศ" value={profile.gender} options={GENDERS} onChange={(g) => set({ gender: g })} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {field("age", "อายุ", "ปี")}
        {field("height", "ส่วนสูง", "ซม.")}
        {field("weight", "น้ำหนัก", "กก.")}
      </div>
      {profile.gender !== "KIDS" && (
        <>
          <div>
            <span className="label">รูปร่าง</span>
            <Choice name="รูปร่าง" value={profile.shape} options={Object.entries(SHAPE_LABEL) as [BodyShape, string][]} onChange={(v) => set({ shape: v })} />
          </div>
          <div>
            <span className="label">ชอบใส่แบบ</span>
            <Choice name="ชอบใส่แบบ" value={profile.pref} options={Object.entries(PREF_LABEL) as [FitPref, string][]} onChange={(v) => set({ pref: v })} />
          </div>
        </>
      )}
      <div>
        <span className="label">สีผิว</span>
        <div role="radiogroup" aria-label="สีผิว" className="grid grid-cols-2 gap-2">
          {(Object.keys(SKIN_LABEL) as SkinTone[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={profile.skin === k}
              onClick={() => set({ skin: k })}
              className={`flex items-center gap-2 rounded-lg border px-2 py-2 text-left text-sm ${profile.skin === k ? "border-brand ring-2 ring-brand/20" : "border-[#cdd9e6]"}`}
            >
              <span className="h-6 w-6 shrink-0 rounded-full border border-black/10" style={{ background: SKIN_SWATCH[k] }} />
              {SKIN_LABEL[k]}
            </button>
          ))}
        </div>
        {profile.skin && <p className="mt-2 text-xs text-muted">{skinReason(profile.skin)}</p>}
      </div>
      <div>
        <span className="label">รูปของคุณ (ไม่บังคับ)</span>
        <input
          type="file"
          accept="image/*"
          className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-soft file:px-3 file:py-2 file:text-sm"
          onChange={(e) => {
            const f = e.target.files?.[0];
            onPhoto(f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null);
          }}
        />
        <p className="mt-1 text-xs text-muted">รูปอยู่ในเครื่องของคุณเท่านั้น ไม่ถูกส่งขึ้นเว็บหรือเก็บไว้ ปิดหน้านี้แล้วรูปจะหายไป</p>
        {hasPhoto && <button type="button" className="mt-2 text-xs text-muted underline" onClick={() => onPhoto(null)}>เอารูปออก</button>}
      </div>
    </form>
  );
}

function Stage({ photo, item, look, profile, onColor, onAdd, full, added }: {
  photo: string | null;
  item: LookItem | undefined;
  look: Look | null;
  profile: FitProfile;
  onColor: (c: string) => void;
  onAdd: (l: Look) => void;
  full: boolean;
  added: boolean;
}) {
  const [mode, setMode] = useState<"side" | "overlay">("side");
  const [pos, setPos] = useState({ x: 50, y: 55, scale: 60, opacity: 90 });
  const drag = useRef<{ id: number; box: DOMRect } | null>(null);
  useEffect(() => {
    if (photo) setMode("overlay");
  }, [photo]);

  if (!item || !look) {
    return (
      <div className="card flex h-full min-h-[320px] flex-col items-center justify-center gap-2 bg-soft p-8 text-center">
        <p className="font-medium">ห้องลองชุด</p>
        <p className="max-w-sm text-sm text-muted">เลือกเสื้อจากรายการด้านล่าง เพื่อดูไซซ์ สีที่เหมาะกับคุณ และวางเทียบกับรูปของคุณ</p>
      </div>
    );
  }
  const shot = item.colors.find((c) => c.name === look.color)?.image ?? item.image;
  const pick = pickSize(profile, item.sizes);
  const inStock = pick.size ? item.stock.includes(`${look.color}|${pick.size}`) : null;
  const advice = colorAdvice(profile.skin, look.color);
  const move = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const b = drag.current.box;
    setPos((p) => ({ ...p, x: Math.min(100, Math.max(0, ((e.clientX - b.left) / b.width) * 100)), y: Math.min(100, Math.max(0, ((e.clientY - b.top) / b.height) * 100)) }));
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2 text-sm">
        <span className="font-medium">ห้องลองชุด</span>
        {photo && (
          <div className="ml-auto flex gap-1" role="radiogroup" aria-label="รูปแบบการแสดง">
            {(["overlay", "side"] as const).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`rounded px-2 py-1 text-xs ${mode === m ? "bg-brand text-white" : "bg-soft"}`}>
                {m === "overlay" ? "วางบนรูป" : "วางข้างกัน"}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="grid gap-0 md:grid-cols-[1.1fr_1fr]">
        <div className="bg-soft p-3">
          {photo && mode === "overlay" ? (
            <>
              <div
                className="relative mx-auto aspect-[3/4] max-h-[520px] touch-none overflow-hidden rounded-md bg-white"
                onPointerMove={move}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
              >
                <img src={photo} alt="รูปของคุณ" className="h-full w-full object-cover" />
                {shot && (
                  <img
                    src={shot}
                    alt={`${item.name} สี ${look.color}`}
                    draggable={false}
                    onPointerDown={(e) => {
                      const box = e.currentTarget.parentElement!.getBoundingClientRect();
                      drag.current = { id: e.pointerId, box };
                      e.currentTarget.parentElement!.setPointerCapture(e.pointerId);
                    }}
                    className="absolute cursor-move select-none mix-blend-multiply"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.scale}%`, opacity: pos.opacity / 100, transform: "translate(-50%,-50%)" }}
                  />
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <label>ขนาดเสื้อ<input type="range" min={20} max={120} value={pos.scale} onChange={(e) => setPos({ ...pos, scale: +e.target.value })} className="w-full" /></label>
                <label>ความชัด<input type="range" min={30} max={100} value={pos.opacity} onChange={(e) => setPos({ ...pos, opacity: +e.target.value })} className="w-full" /></label>
              </div>
              <p className="mt-1 text-xs text-muted">ลากเสื้อไปวางบนตัว · เป็นภาพจำลองเพื่อดูสีและสัดส่วนคร่าว ๆ ไม่ใช่การสวมจริง</p>
            </>
          ) : (
            <div className={`grid gap-3 ${photo ? "grid-cols-2" : ""}`}>
              {photo && <img src={photo} alt="รูปของคุณ" className="aspect-[3/4] w-full rounded-md object-cover" />}
              <Img src={shot} alt={`${item.name} สี ${look.color}`} className="aspect-[3/4] w-full rounded-md bg-white object-cover" />
            </div>
          )}
        </div>
        <div className="space-y-4 p-4">
          <div>
            <p className="text-xs text-muted">{item.category}{item.tech ? ` · ${item.tech}` : ""}</p>
            <h3 className="mt-1 font-medium">{item.name}</h3>
            <p className="mt-1"><Price price={item.price} compareAt={item.compareAt} /></p>
          </div>
          <div>
            <p className="label">สี: {look.color}</p>
            <div className="flex flex-wrap gap-2">
              {item.colors.map((c) => {
                const a = colorAdvice(profile.skin, c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={`${c.name}${profile.skin ? ` — ${ADVICE_TEXT[a]}` : ""}`}
                    aria-label={`${c.name}${profile.skin ? ` ${ADVICE_TEXT[a]}` : ""}`}
                    aria-pressed={c.name === look.color}
                    onClick={() => onColor(c.name)}
                    className={`relative h-8 w-8 rounded-full border ${c.name === look.color ? "ring-2 ring-brand ring-offset-2" : "border-black/15"}`}
                    style={{ background: swatchBackground(c.name) }}
                  >
                    {profile.skin && a === "best" && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-[#16a34a]" />}
                  </button>
                );
              })}
            </div>
            {profile.skin ? (
              <p className={`mt-2 text-sm ${advice === "best" ? "text-[#15803d]" : advice === "careful" ? "text-sale" : "text-muted"}`}>
                {ADVICE_TEXT[advice]}
                {colorFamily(look.color) ? ` (${FAMILY_LABEL[colorFamily(look.color)!]})` : ""} · จุดเขียว = สีที่แนะนำ
              </p>
            ) : (
              <p className="mt-2 text-xs text-muted">เลือกสีผิวด้านซ้าย เพื่อดูว่าสีไหนเข้ากับคุณ</p>
            )}
          </div>
          <div className="rounded-lg bg-soft p-3 text-sm">
            <p className="font-medium">{pick.size ? `ไซซ์แนะนำ: ${pick.size}` : "ไซซ์แนะนำ"}</p>
            <p className="mt-1 text-muted">{pick.note}</p>
            {inStock === false && <p className="mt-1 text-sale">สี {look.color} ไซซ์ {pick.size} หมดชั่วคราว</p>}
            <p className="mt-1 text-xs text-muted">มีไซซ์: {item.sizes.join(" · ")} · <Link className="underline" href="/size-guide">ดูตารางไซซ์</Link></p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={full || added} onClick={() => onAdd(look)}>
              {added ? "อยู่ในชุดของฉันแล้ว" : full ? `ครบ ${MAX_LOOKS} ชุดแล้ว` : "เพิ่มเป็นชุดของฉัน"}
            </button>
            <Link className="btn-outline" href={`/products/${item.slug}?color=${encodeURIComponent(look.color)}`}>ดูสินค้า</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompareLooks({ looks, bySlug, profile, onDrop }: { looks: Look[]; bySlug: Map<string, LookItem>; profile: FitProfile; onDrop: (n: number) => void }) {
  const rows = looks.map((l) => ({ l, i: bySlug.get(l.slug)! })).filter((r) => r.i);
  if (rows.length < 2) {
    return (
      <section className="mt-12 rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">
        เพิ่มอย่างน้อย 2 ชุด ด้วยปุ่ม “เพิ่มเป็นชุดของฉัน” แล้วตารางเปรียบเทียบจะขึ้นตรงนี้
      </section>
    );
  }
  const fields: [string, (r: (typeof rows)[number]) => string][] = [
    ["ประเภท", (r) => r.i.category],
    ["ราคา", (r) => `฿${r.i.price.toLocaleString("th-TH")}`],
    ["นวัตกรรมผ้า", (r) => r.i.tech ?? "—"],
    ["สีที่เลือก", (r) => r.l.color],
    ["เข้ากับสีผิว", (r) => (profile.skin ? ADVICE_TEXT[colorAdvice(profile.skin, r.l.color)] : "เลือกสีผิวก่อน")],
    ["ไซซ์แนะนำ", (r) => pickSize(profile, r.i.sizes).size ?? "—"],
    ["มีของไซซ์นั้น", (r) => {
      const s = pickSize(profile, r.i.sizes).size;
      return s ? (r.i.stock.includes(`${r.l.color}|${s}`) ? "มี" : "หมดชั่วคราว") : "—";
    }],
    ["ทรง", (r) => r.i.fit ?? "—"],
    ["เนื้อผ้า", (r) => r.i.material ?? "—"],
  ];
  const differs = fields.filter(([, f]) => new Set(rows.map(f)).size > 1).map(([k]) => k);
  return (
    <section className="mt-12" aria-labelledby="looks-cmp">
      <h2 id="looks-cmp" className="text-xl font-medium">เปรียบเทียบชุด</h2>
      <p className="mt-1 text-sm text-muted">{differs.length ? `ต่างกันที่: ${differs.join(" · ")}` : "ทุกชุดเหมือนกันในหัวข้อที่เทียบ"}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-32" />
              {rows.map((r, n) => {
                const img = r.i.colors.find((c) => c.name === r.l.color)?.image ?? r.i.image;
                return (
                  <th key={n} className="p-2 text-left align-top font-normal">
                    <Img src={img} alt="" className="aspect-[4/5] w-full max-w-[180px] rounded-md bg-soft object-cover" />
                    <p className="mt-2 font-medium">ชุด {n + 1}</p>
                    <Link href={`/products/${r.i.slug}?color=${encodeURIComponent(r.l.color)}`} className="line-clamp-2 hover:underline">{r.i.name}</Link>
                    <button type="button" className="mt-1 text-xs text-muted underline" onClick={() => onDrop(n)}>เอาออก</button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {fields.map(([k, f]) => {
              const diff = differs.includes(k);
              return (
                <tr key={k} className={`border-t border-line ${diff ? "bg-[#fff8e6]" : ""}`}>
                  <th scope="row" className="p-2 text-left align-top font-medium">
                    {k}
                    {diff && <span className="ml-1 rounded bg-[#f5c451] px-1 text-[10px] font-semibold text-ink">ต่าง</span>}
                  </th>
                  {rows.map((r, n) => <td key={n} className="p-2 align-top">{f(r)}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
