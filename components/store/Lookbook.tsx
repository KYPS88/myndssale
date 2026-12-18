"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Img } from "@/components/Img";
import { Price } from "./Price";
import { Mannequin } from "./Mannequin";
import { useT } from "@/components/LangProvider";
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

export function Lookbook({ items, ai = false }: { items: LookItem[]; ai?: boolean }) {
  const t = useT();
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
        <h1 className="page-title mt-1">{t("ลองชุดก่อนซื้อ")}</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {t("กรอกข้อมูลของคุณ แล้วดูว่าไซซ์และสีไหนเหมาะกับคุณ ใส่รูปตัวเองเพื่อวางชุดเทียบดู และจัดได้สูงสุด {n} ชุดเพื่อเปรียบเทียบกันก่อนตัดสินใจ", { n: MAX_LOOKS })}
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
        <ProfileForm profile={profile} set={set} onPhoto={setPhoto} hasPhoto={!!photo} />
        <div ref={stageRef} className="scroll-mt-48 sm:scroll-mt-40">
          <Stage ai={ai} photo={photo} item={item} look={current} profile={profile} onColor={(c) => current && setCurrent({ ...current, color: c })} onAdd={addLook} full={looks.length >= MAX_LOOKS} added={!!current && looks.some((l) => l.slug === current.slug && l.color === current.color)} />
        </div>
      </div>

      <section className="mt-12">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-xl font-medium">{t("เลือกชุดมาลอง")}</h2>
          <span className="text-sm text-muted">
            {t("{n} รุ่น", { n: list.length })}{profile.skin ? ` · ${t("เรียงตามสีที่เข้ากับผิวคุณ")}` : ""}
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
                    {pick.size && <p className="text-xs text-brand">{t("ไซซ์แนะนำ {size}", { size: pick.size })}</p>}
                    {goodColors.length > 0 && (
                      <p className="line-clamp-1 text-xs text-muted">{t("สีแนะนำ:")} {goodColors.map((c) => c.name).join(", ")}</p>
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
  const t = useT();
  return (
    <div className="sticky top-[76px] z-20 -mx-4 border-b border-line bg-white/95 px-4 py-2 backdrop-blur max-[805px]:top-[66px] sm:mx-0 sm:rounded-lg sm:border">
      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <span className="shrink-0 text-sm font-medium">{t("ชุดของฉัน")}</span>
        <button type="button" className="btn-primary order-last ml-auto shrink-0 !px-4 !py-2 max-sm:order-none" disabled={looks.length < 2} onClick={onCompare}>
          {t("เปรียบเทียบชุด")}
        </button>
        <div className="flex w-full gap-2 overflow-x-auto sm:w-auto">
        {Array.from({ length: MAX_LOOKS }, (_, n) => {
          const l = looks[n];
          const i = l && bySlug.get(l.slug);
          if (!l || !i) {
            return (
              <span key={n} className="flex h-12 shrink-0 items-center rounded-md border border-dashed border-line px-3 text-xs text-muted">
                {t("ชุด {n} · ว่าง", { n: n + 1 })}
              </span>
            );
          }
          const img = i.colors.find((c) => c.name === l.color)?.image ?? i.image;
          return (
            <span key={n} className="flex h-12 shrink-0 items-center gap-2 rounded-md border border-line bg-soft pr-1">
              <button type="button" className="flex items-center gap-2 text-left" onClick={() => onOpen(l)} title={t("เปิดในห้องลองชุด")}>
                <Img src={img} alt="" className="h-12 w-10 rounded-l-md object-cover" />
                <span className="max-w-[9rem] text-xs leading-tight">
                  <b>{t("ชุด {n}", { n: n + 1 })}</b> · {pickSize(profile, i.sizes).size ?? "—"}
                  <span className="block truncate text-muted">{l.color}</span>
                </span>
              </button>
              <button type="button" className="px-1 text-lg leading-none text-muted hover:text-ink" aria-label={t("ลบชุด {n}", { n: n + 1 })} onClick={() => onDrop(n)}>×</button>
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
  const t = useT();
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
      <h2 className="font-medium">{t("ข้อมูลของคุณ")}</h2>
      <div>
        <span className="label">{t("เพศ")}</span>
        <Choice name={t("เพศ")} value={profile.gender} options={GENDERS.map(([k, v]): [FitGender, string] => [k, t(v)])} onChange={(g) => set({ gender: g })} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {field("age", t("อายุ"), t("ปี"))}
        {field("height", t("ส่วนสูง"), t("ซม."))}
        {field("weight", t("น้ำหนัก"), t("กก."))}
      </div>
      {profile.gender !== "KIDS" && (
        <>
          <div>
            <span className="label">{t("รูปร่าง")}</span>
            <Choice name={t("รูปร่าง")} value={profile.shape} options={(Object.entries(SHAPE_LABEL) as [BodyShape, string][]).map(([k, v]): [BodyShape, string] => [k, t(v)])} onChange={(v) => set({ shape: v })} />
          </div>
          <div>
            <span className="label">{t("ชอบใส่แบบ")}</span>
            <Choice name={t("ชอบใส่แบบ")} value={profile.pref} options={(Object.entries(PREF_LABEL) as [FitPref, string][]).map(([k, v]): [FitPref, string] => [k, t(v)])} onChange={(v) => set({ pref: v })} />
          </div>
        </>
      )}
      <div>
        <span className="label">{t("สีผิว")}</span>
        <div role="radiogroup" aria-label={t("สีผิว")} className="grid grid-cols-2 gap-2">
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
              {t(SKIN_LABEL[k])}
            </button>
          ))}
        </div>
        {profile.skin && <p className="mt-2 text-xs text-muted">{t(skinReason(profile.skin))}</p>}
      </div>
      <div>
        <span className="label">{t("รูปของคุณ (ไม่บังคับ)")}</span>
        <input
          type="file"
          accept="image/*"
          className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-soft file:px-3 file:py-2 file:text-sm"
          onChange={(e) => {
            const f = e.target.files?.[0];
            onPhoto(f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null);
          }}
        />
        <p className="mt-1 text-xs text-muted">{t("รูปอยู่ในเครื่องของคุณเท่านั้น ไม่ถูกส่งขึ้นเว็บหรือเก็บไว้ ปิดหน้านี้แล้วรูปจะหายไป")}</p>
        {hasPhoto && <button type="button" className="mt-2 text-xs text-muted underline" onClick={() => onPhoto(null)}>{t("เอารูปออก")}</button>}
      </div>
    </form>
  );
}

const MODE_LABEL = { overlay: "วางบนรูป", side: "วางข้างกัน", doll: "หุ่นจำลอง", product: "รูปสินค้า" } as const;

function Stage({ ai, photo, item, look, profile, onColor, onAdd, full, added }: {
  ai: boolean;
  photo: string | null;
  item: LookItem | undefined;
  look: Look | null;
  profile: FitProfile;
  onColor: (c: string) => void;
  onAdd: (l: Look) => void;
  full: boolean;
  added: boolean;
}) {
  const t = useT();
  const [mode, setMode] = useState<"doll" | "product" | "side" | "overlay">("doll");
  const [pos, setPos] = useState({ x: 50, y: 55, scale: 60, opacity: 90 });
  const drag = useRef<{ id: number; box: DOMRect } | null>(null);
  useEffect(() => {
    setMode(photo ? "overlay" : "doll");
  }, [photo]);

  if (!item || !look) {
    return (
      <div className="card flex h-full min-h-[320px] flex-col items-center justify-center gap-2 bg-soft p-8 text-center">
        <p className="font-medium">{t("ห้องลองชุด")}</p>
        <p className="max-w-sm text-sm text-muted">{t("เลือกเสื้อจากรายการด้านล่าง เพื่อดูไซซ์ สีที่เหมาะกับคุณ และวางเทียบกับรูปของคุณ")}</p>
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
        <span className="font-medium">{t("ห้องลองชุด")}</span>
        <div className="ml-auto flex flex-wrap gap-1" role="radiogroup" aria-label={t("รูปแบบการแสดง")}>
          {(photo ? (["overlay", "side", "doll"] as const) : (["doll", "product"] as const)).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`rounded px-2 py-1 text-xs ${mode === m ? "bg-brand text-white" : "bg-soft"}`}>
              {t(MODE_LABEL[m])}
            </button>
          ))}
        </div>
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
                <img src={photo} alt={t("รูปของคุณ")} className="h-full w-full object-cover" />
                {shot && (
                  <img
                    src={shot}
                    alt={t("{name} สี {color}", { name: item.name, color: look.color })}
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
                <label>{t("ขนาดเสื้อ")}<input type="range" min={20} max={120} value={pos.scale} onChange={(e) => setPos({ ...pos, scale: +e.target.value })} className="w-full" /></label>
                <label>{t("ความชัด")}<input type="range" min={30} max={100} value={pos.opacity} onChange={(e) => setPos({ ...pos, opacity: +e.target.value })} className="w-full" /></label>
              </div>
              <p className="mt-1 text-xs text-muted">{t("ลากเสื้อไปวางบนตัว · เป็นภาพจำลองเพื่อดูสีและสัดส่วนคร่าว ๆ ไม่ใช่การสวมจริง")}</p>
            </>
          ) : mode === "doll" ? (
            <>
              <div className="relative mx-auto aspect-[3/4] max-h-[520px] rounded-md bg-white p-2">
                <Mannequin profile={profile} category={item.category} fit={item.fit ?? ""} name={item.name} color={look.color} size={pick.size} />
                {shot && <Img src={shot} alt={t("{name} สี {color}", { name: item.name, color: look.color })} className="absolute right-2 top-2 h-20 w-16 rounded border border-line bg-white object-cover" />}
              </div>
              <p className="mt-2 text-xs text-muted">
                {t("หุ่นจำลองวาดจากข้อมูลที่กรอก")}{pick.size ? ` ${t("ใส่ไซซ์ {size}", { size: pick.size })}` : ""} · {t("สีและทรงโดยประมาณ ไม่แสดงลายสกรีน ดูลายจริงที่รูปมุมขวา")}
                {!profile.height || !profile.weight ? ` · * ${t("กรอกส่วนสูงและน้ำหนักให้หุ่นใกล้ตัวคุณขึ้น")}` : ""}
              </p>
            </>
          ) : (
            <div className={`grid gap-3 ${photo ? "grid-cols-2" : ""}`}>
              {photo && <img src={photo} alt={t("รูปของคุณ")} className="aspect-[3/4] w-full rounded-md object-cover" />}
              <Img src={shot} alt={t("{name} สี {color}", { name: item.name, color: look.color })} className="aspect-[3/4] w-full rounded-md bg-white object-cover" />
            </div>
          )}
        </div>
        <div className="space-y-4 p-4">
          <div>
            <p className="text-xs text-muted">{t(item.category)}{item.tech ? ` · ${item.tech}` : ""}</p>
            <h3 className="mt-1 font-medium">{item.name}</h3>
            <p className="mt-1"><Price price={item.price} compareAt={item.compareAt} /></p>
          </div>
          <div>
            <p className="label">{t("สี:")} {look.color}</p>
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
                {colorFamily(look.color) ? ` (${t(FAMILY_LABEL[colorFamily(look.color)!])})` : ""} · {t("จุดเขียว = สีที่แนะนำ")}
              </p>
            ) : (
              <p className="mt-2 text-xs text-muted">{t("เลือกสีผิวด้านซ้าย เพื่อดูว่าสีไหนเข้ากับคุณ")}</p>
            )}
          </div>
          <div className="rounded-lg bg-soft p-3 text-sm">
            <p className="font-medium">{pick.size ? t("ไซซ์แนะนำ: {size}", { size: pick.size }) : t("ไซซ์แนะนำ")}</p>
            <p className="mt-1 text-muted">{t(pick.note, pick.vars)}</p>
            {inStock === false && <p className="mt-1 text-sale">{t("สี {color} ไซซ์ {size} หมดชั่วคราว", { color: look.color, size: pick.size ?? "" })}</p>}
            <p className="mt-1 text-xs text-muted">{t("มีไซซ์:")} {item.sizes.join(" · ")} · <Link className="underline" href="/size-guide">{t("ดูตารางไซซ์")}</Link></p>
          </div>
          {ai && <AiTryOn key={`${photo}|${item.slug}|${look.color}`} photo={photo} slug={item.slug} color={look.color} name={item.name} />}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={full || added} onClick={() => onAdd(look)}>
              {added ? t("อยู่ในชุดของฉันแล้ว") : full ? t("ครบ {n} ชุดแล้ว", { n: MAX_LOOKS }) : t("เพิ่มเป็นชุดของฉัน")}
            </button>
            <Link className="btn-outline" href={`/products/${item.slug}?color=${encodeURIComponent(look.color)}`}>{t("ดูสินค้า")}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompareLooks({ looks, bySlug, profile, onDrop }: { looks: Look[]; bySlug: Map<string, LookItem>; profile: FitProfile; onDrop: (n: number) => void }) {
  const t = useT();
  const rows = looks.map((l) => ({ l, i: bySlug.get(l.slug)! })).filter((r) => r.i);
  if (rows.length < 2) {
    return (
      <section className="mt-12 rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">
        {t("เพิ่มอย่างน้อย 2 ชุด ด้วยปุ่ม “เพิ่มเป็นชุดของฉัน” แล้วตารางเปรียบเทียบจะขึ้นตรงนี้")}
      </section>
    );
  }
  const fields: [string, (r: (typeof rows)[number]) => string][] = [
    [t("ประเภท"), (r) => t(r.i.category)],
    [t("ราคา"), (r) => `฿${r.i.price.toLocaleString("en-US")}`],
    [t("นวัตกรรมผ้า"), (r) => r.i.tech ?? "—"],
    [t("สีที่เลือก"), (r) => r.l.color],
    [t("เข้ากับสีผิว"), (r) => (profile.skin ? t(ADVICE_TEXT[colorAdvice(profile.skin, r.l.color)]) : t("เลือกสีผิวก่อน"))],
    [t("ไซซ์แนะนำ"), (r) => pickSize(profile, r.i.sizes).size ?? "—"],
    [t("มีของไซซ์นั้น"), (r) => {
      const s = pickSize(profile, r.i.sizes).size;
      return s ? (r.i.stock.includes(`${r.l.color}|${s}`) ? t("มี") : t("หมดชั่วคราว")) : "—";
    }],
    [t("ทรง"), (r) => r.i.fit ?? "—"],
    [t("เนื้อผ้า"), (r) => r.i.material ?? "—"],
  ];
  const differs = fields.filter(([, f]) => new Set(rows.map(f)).size > 1).map(([k]) => k);
  return (
    <section className="mt-12" aria-labelledby="looks-cmp">
      <h2 id="looks-cmp" className="text-xl font-medium">{t("เปรียบเทียบชุด")}</h2>
      <p className="mt-1 text-sm text-muted">{differs.length ? `${t("ต่างกันที่:")} ${differs.join(" · ")}` : t("ทุกชุดเหมือนกันในหัวข้อที่เทียบ")}</p>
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
                    <p className="mt-2 font-medium">{t("ชุด {n}", { n: n + 1 })}</p>
                    <Link href={`/products/${r.i.slug}?color=${encodeURIComponent(r.l.color)}`} className="line-clamp-2 hover:underline">{r.i.name}</Link>
                    <button type="button" className="mt-1 text-xs text-muted underline" onClick={() => onDrop(n)}>{t("เอาออก")}</button>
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
                    {diff && <span className="ml-1 rounded bg-[#f5c451] px-1 text-[10px] font-semibold text-ink">{t("ต่าง")}</span>}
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

/** ย่อรูปให้ด้านยาวไม่เกิน 1280px และแปลงเป็น JPEG ก่อนส่ง (รูปมือถือมักใหญ่หลาย MB) */
async function shrink(url: string): Promise<string> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * k);
  c.height = Math.round(img.naturalHeight * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.85);
}

type AiState =
  | { s: "idle" }
  | { s: "consent" }
  | { s: "running"; since: number }
  | { s: "done"; image: string }
  | { s: "error"; msg: string };

function AiTryOn({ photo, slug, color, name }: { photo: string | null; slug: string; color: string; name: string }) {
  const t = useT();
  const [st, setSt] = useState<AiState>({ s: "idle" });
  const [agree, setAgree] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    fetch("/api/tryon").then((r) => r.json()).then((j) => alive.current && setLeft(typeof j.left === "number" ? j.left : 0)).catch(() => {});
    return () => {
      alive.current = false;
    };
  }, []);

  const run = async () => {
    if (!photo) return;
    setSt({ s: "running", since: Date.now() });
    try {
      const image = await shrink(photo);
      const r = await fetch("/api/tryon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, color, image, consent: true }) });
      const j = await r.json();
      if (!r.ok || !j.id) throw new Error(j.error ? t(j.error) : t("AI สร้างภาพไม่สำเร็จ"));
      setLeft(j.left);
      const until = Date.now() + 120_000;
      while (alive.current && Date.now() < until) {
        await new Promise((ok) => setTimeout(ok, 2500));
        const s = await fetch(`/api/tryon/${encodeURIComponent(j.id)}`, { cache: "no-store" }).then((x) => x.json());
        if (s.status === "done") return alive.current && setSt({ s: "done", image: s.image });
        if (s.status === "failed") throw new Error(s.error);
      }
      if (alive.current) throw new Error(t("AI ใช้เวลานานเกินไป ลองใหม่อีกครั้ง"));
    } catch (e) {
      if (alive.current) setSt({ s: "error", msg: e instanceof Error ? e.message : t("AI สร้างภาพไม่สำเร็จ") });
    }
  };

  if (!photo) {
    return <p className="rounded-lg border border-dashed border-brand/40 p-3 text-sm text-muted">{t("✨ ใส่รูปของคุณด้านซ้าย แล้วให้ AI สวมเสื้อตัวนี้ลงบนรูปให้ดู")}</p>;
  }
  return (
    <div className="space-y-3 rounded-lg border border-brand/30 bg-ice-light/50 p-3 text-sm">
      {st.s === "idle" && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-ice" disabled={left === 0} onClick={() => setSt({ s: "consent" })}>{t("✨ ให้ AI ลองเสื้อให้")}</button>
          <span className="text-xs text-muted">{left === null ? "" : left > 0 ? t("ฟรี เหลือ {n} ครั้งวันนี้", { n: left }) : t("ใช้ครบสิทธิ์วันนี้แล้ว")}</span>
        </div>
      )}
      {st.s === "consent" && (
        <div className="space-y-2">
          <p className="font-medium">{t("ก่อนให้ AI ลองเสื้อ")}</p>
          <ul className="list-disc space-y-1 pl-5 text-xs leading-5 text-muted">
            <li>{t("รูปของคุณจะถูกส่งไปยัง FASHN ผู้ให้บริการ AI ในต่างประเทศ เพื่อสร้างภาพนี้ครั้งเดียว")}</li>
            <li>{t("FASHN ลบรูปของคุณเมื่อสร้างภาพเสร็จ (ไม่เกิน 1 วัน) และไม่นำไปฝึก AI · ภาพผลลัพธ์หายไปใน 60 นาที")}</li>
            <li>{t("Mynds ไม่เก็บรูปของคุณ · ใช้รูปของตัวเองหรือรูปที่ได้รับอนุญาตเท่านั้น")}</li>
            <li>{t("ภาพจาก AI เป็นภาพจำลอง สี ทรง และขนาดอาจต่างจากของจริง")}</li>
          </ul>
          <label className="flex items-start gap-2 text-xs">
            <input type="checkbox" className="mt-0.5" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>{t("ฉันยินยอมให้ส่งรูปไปประมวลผลตามที่แจ้งไว้ (อ่าน")} <Link href="/policies/privacy" className="underline">{t("นโยบายความเป็นส่วนตัว")}</Link>)</span>
          </label>
          <div className="flex gap-2">
            <button type="button" className="btn-ice" disabled={!agree} onClick={run}>{t("ยืนยัน ลองเสื้อ")}</button>
            <button type="button" className="btn-outline" onClick={() => setSt({ s: "idle" })}>{t("ยกเลิก")}</button>
          </div>
        </div>
      )}
      {st.s === "running" && (
        <p role="status" className="flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          {t("AI กำลังสวมเสื้อให้… ประมาณ 10–30 วินาที")}
        </p>
      )}
      {st.s === "done" && (
        <div className="space-y-2">
          <img src={st.image} alt={t("ภาพจำลองจาก AI: คุณใส่ {name} สี {color}", { name, color })} className="w-full rounded-md" />
          <p className="text-xs text-muted">{t("ภาพจำลองจาก AI สีและทรงอาจต่างจากของจริง · ภาพนี้จะหายไปเมื่อปิดหน้า")}</p>
          <div className="flex flex-wrap gap-2">
            <a className="btn-outline" href={st.image} download={`mynds-${slug}.jpg`}>{t("บันทึกภาพ")}</a>
            {left !== 0 && <button type="button" className="btn-outline" onClick={() => setSt({ s: "consent" })}>{t("ลองใหม่")}</button>}
          </div>
        </div>
      )}
      {st.s === "error" && (
        <div className="space-y-2">
          <p role="alert" className="text-sale">{st.msg}</p>
          <button type="button" className="btn-outline" onClick={() => setSt({ s: "idle" })}>{t("ตกลง")}</button>
        </div>
      )}
    </div>
  );
}
