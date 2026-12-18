"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { Icon, LineMark } from "./Icon";
import { useT } from "@/components/LangProvider";

const ICONS: Record<string, React.ReactNode> = {
  Facebook: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#0866ff" />
      <path fill="white" d="M13.85 23.86v-8.41h2.8l.54-3.45h-3.34V9.76c0-.94.47-1.86 1.96-1.86h1.52V4.96a18.4 18.4 0 0 0-2.7-.24c-2.76 0-4.49 1.67-4.49 4.64V12H7.09v3.45h3.05v8.41a12 12 0 0 0 3.71 0Z" />
    </svg>
  ),
  Instagram: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="footer-ig" x1="15%" y1="100%" x2="85%" y2="0%">
          <stop stopColor="#ffbc39" />
          <stop offset=".35" stopColor="#ff4e39" />
          <stop offset=".67" stopColor="#da167e" />
          <stop offset="1" stopColor="#7744dc" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6.5" fill="url(#footer-ig)" />
      <g fill="none" stroke="white" strokeWidth="1.7">
        <rect x="4.05" y="4.05" width="15.9" height="15.9" rx="4.8" />
        <circle cx="12" cy="12" r="3.9" />
      </g>
      <circle cx="17.1" cy="6.95" r="1.08" fill="white" />
    </svg>
  ),
  LINE: <LineMark size={28} />,
  TikTok: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#101114" />
      {["#25f4ee", "#fe2c55", "#fff"].map((color, i) => (
        <path
          key={color}
          fill={color}
          transform={["translate(-.65 -.55)", "translate(.65 .55)", "translate(0 0)"][i]}
          d="M12.2 4h2.65a4.25 4.25 0 0 0 4.25 4.23v2.69a6.9 6.9 0 0 1-4.25-1.46v5.5a4.99 4.99 0 1 1-4.18-4.91v2.78a2.31 2.31 0 1 0 1.53 2.13Z"
        />
      ))}
    </svg>
  ),
};

export function FooterSocial() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <div className="footer-social" ref={root}>
      <button type="button" ref={trigger} className="more" aria-expanded={open} aria-controls="footer-networks" onClick={() => setOpen((v) => !v)}>
        Social Media
        <Icon name="right" size={16} />
      </button>
      <nav className="social-links" id="footer-networks" aria-label={t("ช่องทางโซเชียลของ Mynds")} hidden={!open}>
        {site.social.map(({ name, href }) => (
          <a key={name} className={`social-${name.toLowerCase()}`} href={href} target="_blank" rel="noopener noreferrer" data-line={name === "LINE" ? "footer" : undefined} onClick={() => setOpen(false)}>
            {ICONS[name]}
            {name}
          </a>
        ))}
      </nav>
    </div>
  );
}
