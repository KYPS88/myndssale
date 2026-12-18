"use client";

import { useId } from "react";
import { useT } from "@/components/LangProvider";
import { SKIN_SWATCH, type FitProfile } from "@/lib/fit";
import { bodyFrom, garmentFor, isLight, shade, sizeSteps, type Garment } from "@/lib/mannequin";

const W = 240;
const GROUND = 404;
const HAIR = "#2b2118";

type Pt = [number, number];
const f = (n: number) => Math.round(n * 10) / 10;
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** หุ่นการ์ตูนวาดจากข้อมูลที่กรอก ใส่เสื้อสี/ทรงที่เลือก — ภาพประกอบโดยประมาณ */
export function Mannequin({ profile, category, fit, name, color, size }: {
  profile: FitProfile;
  category: string;
  fit: string;
  name: string;
  color: string;
  size: string | null;
}) {
  const t = useT();
  const uid = useId().replace(/:/g, "");
  const b = bodyFrom(profile);
  const g = garmentFor(category, fit, name, color);
  const steps = Math.max(-2, Math.min(3, sizeSteps(profile, size)));
  const skin = SKIN_SWATCH[profile.skin ?? "light"];
  const skinLine = shade(skin, -0.25);

  // ---- โครงร่างกาย (px) ----
  const H = 380 * Math.min(1, Math.max(0.42, b.height / 190));
  const top = GROUND - H;
  const cx = W / 2;
  const headH = H / b.headRatio;
  const headW = headH * (b.kid ? 0.86 : 0.78);
  const headCy = top + headH / 2;
  const neckY = top + headH * 1.02;
  const sY = top + headH * 1.22;
  const crotchY = top + H * (b.kid ? 0.55 : 0.52);
  const wY = sY + (crotchY - sY) * 0.6;
  const hY = sY + (crotchY - sY) * 0.86;
  const sh = b.shoulder * H;
  const wa = b.waist * H;
  const hp = b.hip * H;
  const limb = b.limb * H;
  const nw = headW * 0.3;

  const armTop = (side: number): Pt => [cx + side * (sh - limb * 0.55), sY + limb * 0.55];
  const hand = (side: number): Pt => [cx + side * (Math.max(hp, wa) + limb * 1.5), crotchY + H * 0.04];
  const hipJoint = (side: number): Pt => [cx + side * hp * 0.52, crotchY - limb * 0.6];
  const foot = (side: number): Pt => [cx + side * (hp * 0.6 + limb * 0.15), GROUND - limb * 0.45];

  const main = g.colors[0];
  const second = g.colors[1];
  const trim = second ?? (isLight(main) ? "#1e2a44" : "#ffffff");
  const edge = shade(main, isLight(main) ? -0.3 : -0.35);
  const fill = g.stripe ? `url(#st${uid})` : main;
  const sleeveFill = second && !g.ringer && !g.stripe ? second : fill;

  // ---- ส่วนล่างพื้นฐาน (เมื่อเลือกเสื้อ) / เสื้อยืดขาว (เมื่อเลือกกางเกง/กระโปรง) ----
  const neutralBottom = luminance(main) > 110 ? "#334155" : "#d8cfbd";
  const pants = (c: string, kind: "pants" | "shorts", loose: number) => {
    const ankle = kind === "shorts" ? crotchY + (GROUND - crotchY) * 0.38 : GROUND - limb * 1.1;
    const lw = limb * (kind === "shorts" ? 1.05 : 0.85) * (1 + loose);
    const wl = Math.max(wa, hp * 0.9) * 1.04;
    const hl = hp * (1.04 + loose * 0.5);
    const fl = lerp(hipJoint(-1), foot(-1), (ankle - hipJoint(-1)[1]) / (foot(-1)[1] - hipJoint(-1)[1]))[0];
    const fr = lerp(hipJoint(1), foot(1), (ankle - hipJoint(1)[1]) / (foot(1)[1] - hipJoint(1)[1]))[0];
    const d = `M${f(cx - wl)} ${f(wY)}L${f(cx + wl)} ${f(wY)}L${f(cx + hl)} ${f(hY)}L${f(fr + lw)} ${f(ankle)}L${f(fr - lw)} ${f(ankle)}L${f(cx + 1)} ${f(crotchY + limb * 0.3)}L${f(cx - 1)} ${f(crotchY + limb * 0.3)}L${f(fl + lw)} ${f(ankle)}L${f(fl - lw)} ${f(ankle)}L${f(cx - hl)} ${f(hY)}Z`;
    return (
      <g>
        <path d={d} fill={c} stroke={shade(c, -0.3)} strokeWidth={1} strokeLinejoin="round" />
        <path d={`M${f(cx - wl)} ${f(wY + 4)}L${f(cx + wl)} ${f(wY + 4)}`} stroke={shade(c, -0.2)} strokeWidth={1.2} />
      </g>
    );
  };
  const skirt = (c: string) => {
    const wl = Math.max(wa, hp * 0.85) * 1.04;
    const hemY = crotchY + (GROUND - crotchY) * 0.28;
    const hl = hp * 1.45 + limb * 0.4;
    return <path d={`M${f(cx - wl)} ${f(wY)}L${f(cx + wl)} ${f(wY)}L${f(cx + hl)} ${f(hemY)}Q${f(cx)} ${f(hemY + 5)} ${f(cx - hl)} ${f(hemY)}Z`} fill={c} stroke={shade(c, -0.3)} strokeWidth={1} strokeLinejoin="round" />;
  };

  // ---- เสื้อ ----
  const top_ = (spec: Garment, c: string, cSleeve: string, cEdge: string) => {
    const loose = Math.max(0, spec.loose + steps * 0.05);
    const drop = spec.kind === "oversize" ? 1.12 : 1;
    const gs = sh * (1 + loose * 0.35) * drop;
    const gw = (spec.kind === "babytee" ? wa * 1.04 : Math.max(wa, hp * 0.92)) * (1 + loose);
    const hemL = Math.max(0.12, spec.length + steps * 0.04);
    const hemY = wY + (crotchY - wY) * hemL;
    const gh = (spec.kind === "babytee" ? wa * 1.05 : Math.max(hp, wa)) * (1 + loose);
    const dip = nw * (spec.neck === "v" ? 2.6 : 0.75);
    const pit = sY + limb * (1.7 + loose * 2);
    const neck = spec.neck === "v" ? `L${f(cx)} ${f(neckY + dip)}` : `Q${f(cx)} ${f(neckY + dip * 1.6)} ${f(cx + nw)} ${f(neckY)}`;
    const d = `M${f(cx - nw)} ${f(neckY)}${neck}${spec.neck === "v" ? `L${f(cx + nw)} ${f(neckY)}` : ""}` +
      `Q${f(cx + gs * 0.8)} ${f(sY - limb * 0.25)} ${f(cx + gs)} ${f(sY + limb * 0.3)}L${f(cx + gs * 0.97)} ${f(pit)}` +
      `Q${f(cx + gw)} ${f(wY - (wY - pit) * 0.3)} ${f(cx + gw)} ${f(Math.min(wY, hemY))}L${f(cx + gh)} ${f(hemY)}` +
      `Q${f(cx)} ${f(hemY + 4)} ${f(cx - gh)} ${f(hemY)}L${f(cx - gw)} ${f(Math.min(wY, hemY))}` +
      `Q${f(cx - gw)} ${f(wY - (wY - pit) * 0.3)} ${f(cx - gs * 0.97)} ${f(pit)}L${f(cx - gs)} ${f(sY + limb * 0.3)}` +
      `Q${f(cx - gs * 0.8)} ${f(sY - limb * 0.25)} ${f(cx - nw)} ${f(neckY)}Z`;
    const sw = limb * (1.6 + loose * 1.2);
    const sleeve = (side: number) => {
      if (spec.sleeve <= 0) return null;
      // แขนเสื้อเป็นสี่เหลี่ยมคางหมู เริ่มจากมุมไหล่ของตัวเสื้อ ไปตามแนวแขน
      const at = armTop(side);
      const hd = hand(side);
      const len = Math.hypot(hd[0] - at[0], hd[1] - at[1]) * Math.min(0.9, spec.sleeve);
      const dx = (hd[0] - at[0]) / Math.hypot(hd[0] - at[0], hd[1] - at[1]);
      const dy = (hd[1] - at[1]) / Math.hypot(hd[0] - at[0], hd[1] - at[1]);
      const n: Pt = side > 0 ? [dy, -dx] : [-dy, dx]; // ตั้งฉาก ชี้ออกนอกตัว
      const p0: Pt = [cx + side * gs, sY + limb * 0.3];
      const p1: Pt = [cx + side * gs * 0.9, pit];
      const e0: Pt = [p0[0] + dx * len, p0[1] + dy * len];
      const e1: Pt = [e0[0] - n[0] * sw, e0[1] - n[1] * sw];
      const quad = (a: Pt, bb: Pt, c: Pt, d: Pt) => `M${f(a[0])} ${f(a[1])}L${f(bb[0])} ${f(bb[1])}L${f(c[0])} ${f(c[1])}L${f(d[0])} ${f(d[1])}Z`;
      const cuff = spec.kind === "sweater" || spec.ringer || spec.kind === "shirt";
      const back = Math.min(len * 0.25, limb * 1.4);
      const c0: Pt = [e0[0] - dx * back, e0[1] - dy * back];
      const c1: Pt = [e1[0] - dx * back, e1[1] - dy * back];
      return (
        <g key={side}>
          <path d={quad(p0, e0, e1, p1)} fill={cSleeve} stroke={cEdge} strokeWidth={1} strokeLinejoin="round" />
          {cuff && <path d={quad(c0, e0, e1, c1)} fill={spec.ringer ? trim : shade(main, -0.14)} stroke={cEdge} strokeWidth={0.8} />}
        </g>
      );
    };
    const buttons = (from: number, to: number, n: number) =>
      Array.from({ length: n }, (_, i) => <circle key={i} cx={cx} cy={f(from + ((to - from) * (i + 0.5)) / n)} r={1.6} fill={shade(main, isLight(main) ? -0.4 : 0.5)} />);
    const collar = (
      <g fill={shade(main, -0.08)} stroke={cEdge} strokeWidth={0.8}>
        <path d={`M${f(cx - nw * 1.1)} ${f(neckY - 2)}L${f(cx - 0.5)} ${f(neckY + nw * 1.3)}L${f(cx - nw * 1.6)} ${f(neckY + nw * 1.15)}Z`} />
        <path d={`M${f(cx + nw * 1.1)} ${f(neckY - 2)}L${f(cx + 0.5)} ${f(neckY + nw * 1.3)}L${f(cx + nw * 1.6)} ${f(neckY + nw * 1.15)}Z`} />
      </g>
    );
    return (
      <g strokeLinecap="butt">
        {sleeve(-1)}
        {sleeve(1)}
        <path d={d} fill={c} stroke={cEdge} strokeWidth={1} strokeLinejoin="round" />
        {spec.kind === "sweater" && <path d={`M${f(cx - gh)} ${f(hemY - 3)}Q${f(cx)} ${f(hemY + 1)} ${f(cx + gh)} ${f(hemY - 3)}`} stroke={shade(main, -0.14)} strokeWidth={5} fill="none" />}
        {(spec.neck === "crew" || spec.neck === "v") && (
          <path d={`M${f(cx - nw)} ${f(neckY)}${spec.neck === "v" ? `L${f(cx)} ${f(neckY + dip)}L${f(cx + nw)} ${f(neckY)}` : `Q${f(cx)} ${f(neckY + dip * 1.6)} ${f(cx + nw)} ${f(neckY)}`}`} fill="none" stroke={spec.ringer ? trim : shade(main, -0.15)} strokeWidth={spec.ringer ? 3 : 1.6} />
        )}
        {spec.neck === "open" && (
          <>
            <path d={`M${f(cx - nw)} ${f(neckY)}L${f(cx + nw)} ${f(neckY)}L${f(cx)} ${f(sY + (wY - sY) * 0.55)}Z`} fill="#f8fafc" stroke={cEdge} strokeWidth={0.8} />
            <path d={`M${f(cx)} ${f(sY + (wY - sY) * 0.55)}L${f(cx)} ${f(hemY)}`} stroke={cEdge} strokeWidth={0.8} />
            {buttons(sY + (wY - sY) * 0.55, hemY - 4, 4)}
            <path d={`M${f(cx - gh)} ${f(hemY - 3)}Q${f(cx)} ${f(hemY + 1)} ${f(cx + gh)} ${f(hemY - 3)}`} stroke={shade(main, -0.12)} strokeWidth={4} fill="none" />
          </>
        )}
        {spec.neck === "polo" && (
          <>
            <path d={`M${f(cx)} ${f(neckY + nw)}L${f(cx)} ${f(neckY + headH * 0.75)}`} stroke={cEdge} strokeWidth={0.8} />
            {buttons(neckY + nw, neckY + headH * 0.75, 2)}
            {collar}
          </>
        )}
        {spec.neck === "shirt" && (
          <>
            <path d={`M${f(cx)} ${f(neckY + nw)}L${f(cx)} ${f(hemY)}`} stroke={cEdge} strokeWidth={0.8} />
            {buttons(neckY + nw, hemY - 2, 5)}
            {collar}
          </>
        )}
      </g>
    );
  };

  // ---- ส่วนหัว ----
  const hairC = b.gray ? "#a3a3a3" : HAIR;
  const hw = headW / 2;
  const headTop = top;
  const longHair = b.female;

  const tee: Garment = { kind: "tee", bottom: false, sleeve: 0.3, length: 0.25, loose: 0.06, neck: "crew", ringer: false, stripe: false, colors: ["#f8fafc"] };
  const arms = [-1, 1].map((s) => {
    const a = armTop(s);
    const h = hand(s);
    return <path key={s} d={`M${f(a[0])} ${f(a[1])}L${f(h[0])} ${f(h[1])}`} stroke={skin} strokeWidth={f(limb)} strokeLinecap="round" />;
  });
  const legs = [-1, 1].map((s) => {
    const a = hipJoint(s);
    const p = foot(s);
    return (
      <g key={s}>
        <path d={`M${f(a[0])} ${f(a[1])}L${f(p[0])} ${f(p[1])}`} stroke={skin} strokeWidth={f(limb * 1.2)} strokeLinecap="round" />
        <ellipse cx={f(p[0] + s * limb * 0.4)} cy={f(GROUND - limb * 0.3)} rx={f(limb * 1.05)} ry={f(limb * 0.45)} fill="#f1f5f9" stroke="#94a3b8" strokeWidth={1} />
      </g>
    );
  });

  const label = t("หุ่นจำลอง สูง {h} ซม. ใส่ {name} สี {color}", { h: b.height, name, color }) + (size ? ` ${t("ไซซ์ {size}", { size })}` : "");
  return (
    <svg viewBox={`0 0 ${W} 420`} role="img" aria-label={label} className="mx-auto h-full max-h-[520px] w-full">
      <defs>
        <pattern id={`st${uid}`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={main} />
          <rect width="8" height="3" fill={second ?? (isLight(main) ? "#1e2a44" : shade(main, 0.35))} />
        </pattern>
      </defs>
      {/* ไม้วัดส่วนสูง */}
      <g stroke="#cbd5e1" strokeWidth={1}>
        <path d={`M22 ${f(top)}L22 ${GROUND}M17 ${f(top)}L27 ${f(top)}M17 ${GROUND}L27 ${GROUND}`} />
      </g>
      <text x={30} y={f(top + 4)} fontSize={11} fill="#64748b">{b.height} {t("ซม.")}{b.estimated ? " *" : ""}</text>
      <ellipse cx={cx} cy={GROUND + 2} rx={f(hp * 2.4)} ry={5} fill="#000" opacity={0.08} />

      {longHair && <path d={`M${f(cx - hw * 1.08)} ${f(headCy)}Q${f(cx - hw * 1.15)} ${f(sY + headH * 0.55)} ${f(cx - hw * 0.6)} ${f(sY + headH * 0.6)}L${f(cx + hw * 0.6)} ${f(sY + headH * 0.6)}Q${f(cx + hw * 1.15)} ${f(sY + headH * 0.55)} ${f(cx + hw * 1.08)} ${f(headCy)}Z`} fill={hairC} />}
      <rect x={f(cx - nw * 0.75)} y={f(headCy)} width={f(nw * 1.5)} height={f(sY - headCy + 2)} fill={skin} />
      <path d={`M${f(cx - sh)} ${f(sY + limb * 0.4)}Q${f(cx - sh)} ${f(sY - limb * 0.2)} ${f(cx - nw)} ${f(neckY)}L${f(cx + nw)} ${f(neckY)}Q${f(cx + sh)} ${f(sY - limb * 0.2)} ${f(cx + sh)} ${f(sY + limb * 0.4)}L${f(cx + wa)} ${f(wY)}L${f(cx + hp)} ${f(crotchY)}L${f(cx - hp)} ${f(crotchY)}L${f(cx - wa)} ${f(wY)}Z`} fill={skin} />
      {legs}
      {arms}
      {g.bottom ? (
        <>
          {top_(tee, "#f8fafc", "#f8fafc", "#cbd5e1")}
          {g.kind === "skirt" ? skirt(fill) : pants(fill, "pants", g.loose + steps * 0.05)}
        </>
      ) : (
        <>
          {g.kind === "babytee" && b.female ? skirt(neutralBottom) : pants(neutralBottom, b.kid ? "shorts" : "pants", 0.05)}
          {top_(g, fill, sleeveFill, edge)}
        </>
      )}
      {[-1, 1].map((s) => {
        const h = hand(s);
        return <circle key={s} cx={f(h[0])} cy={f(h[1])} r={f(limb * 0.62)} fill={skin} stroke={skinLine} strokeWidth={0.6} />;
      })}

      {/* หัว */}
      <ellipse cx={cx} cy={f(headCy)} rx={f(hw)} ry={f(headH / 2)} fill={skin} stroke={skinLine} strokeWidth={0.8} />
      <path d={`M${f(cx - hw * 1.02)} ${f(headCy)}Q${f(cx - hw * 1.05)} ${f(headTop - headH * 0.06)} ${f(cx)} ${f(headTop - headH * 0.04)}Q${f(cx + hw * 1.05)} ${f(headTop - headH * 0.06)} ${f(cx + hw * 1.02)} ${f(headCy)}Q${f(cx + hw * 0.7)} ${f(headTop + headH * 0.22)} ${f(cx)} ${f(headTop + headH * 0.28)}Q${f(cx - hw * 0.7)} ${f(headTop + headH * 0.22)} ${f(cx - hw * 1.02)} ${f(headCy)}Z`} fill={hairC} />
      <circle cx={f(cx - hw * 0.36)} cy={f(headCy + headH * 0.06)} r={f(headH * 0.045)} fill="#1f2937" />
      <circle cx={f(cx + hw * 0.36)} cy={f(headCy + headH * 0.06)} r={f(headH * 0.045)} fill="#1f2937" />
      <circle cx={f(cx - hw * 0.55)} cy={f(headCy + headH * 0.2)} r={f(headH * 0.06)} fill="#f472b6" opacity={0.25} />
      <circle cx={f(cx + hw * 0.55)} cy={f(headCy + headH * 0.2)} r={f(headH * 0.06)} fill="#f472b6" opacity={0.25} />
      <path d={`M${f(cx - hw * 0.22)} ${f(headCy + headH * 0.22)}Q${f(cx)} ${f(headCy + headH * 0.32)} ${f(cx + hw * 0.22)} ${f(headCy + headH * 0.22)}`} stroke="#7c2d12" strokeWidth={1.2} fill="none" strokeLinecap="round" />
    </svg>
  );
}

function luminance(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
}
