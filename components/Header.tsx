"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { BagIcon, CloseIcon, LineIcon, MenuIcon, SearchIcon } from "./icons";
import { Logo } from "./Logo";
import { site } from "@/lib/site";
import { NAV, NAV_BRAND, NAV_MAIN } from "./nav";
import { track } from "./analytics";
import { Img } from "@/components/Img";

type Suggestion = { slug: string; name: string; price: number; image: string | null; category: string };

function SearchBox({ onDone, autoFocus }: { onDone?: () => void; autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    if (q.trim().length < 2) {
      setItems([]);
      return;
    }
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (res.ok) setItems((await res.json()).items);
      } catch {}
    }, 200);
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    track("search", { search_term: q });
    setOpen(false);
    onDone?.();
    router.push(`/products?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <form onSubmit={submit} className="relative w-full" role="search">
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        className="input rounded-full bg-soft pl-9"
        placeholder="ค้นหาสินค้า / SKU"
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        aria-label="ค้นหาสินค้า"
      />
      {open && items.length > 0 && (
        <div className="card absolute inset-x-0 top-full z-50 mt-2 overflow-hidden shadow-lg">
          {items.map((s) => (
            <Link
              key={s.slug}
              href={`/products/${s.slug}`}
              className="flex items-center gap-3 px-3 py-2 hover:bg-soft"
              onClick={() => onDone?.()}
            >
              <Img src={s.image} alt="" className="h-10 w-10 rounded object-cover bg-soft" />
              <span className="flex-1 text-sm">
                <span className="line-clamp-1">{s.name}</span>
                <span className="text-xs text-muted">{s.category}</span>
              </span>
              <span className="text-sm font-medium">฿{s.price.toLocaleString("th-TH")}</span>
            </Link>
          ))}
          <button type="submit" className="block w-full border-t border-line px-3 py-2 text-left text-sm text-ice hover:bg-soft">
            ดูผลลัพธ์ทั้งหมดของ “{q}”
          </button>
        </div>
      )}
    </form>
  );
}

export function Header({ announcement, webOrder = true }: { announcement?: string; webOrder?: boolean }) {
  const { count, setDrawerOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // เมนูมือถืออยู่นอก <header>: backdrop-blur ทำให้ element `fixed` ข้างในถูกจำกัดแค่ขนาดของ header
  return (
    <>
    <header className="sticky top-0 z-40 border-b border-[#e3ebf3] bg-page/95 backdrop-blur">
      <div className="bg-[#255a92] px-4 py-2.5 text-center text-[11px] font-medium text-white sm:text-[13px]">
        <span className="uppercase">Innovation in every thread</span>
        {announcement && (
          <>
            <span className="mx-3" aria-hidden>✦</span>
            {announcement}
          </>
        )}
      </div>
      <div className="mx-auto grid h-[68px] w-full max-w-[1328px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6 lg:h-[88px] 2xl:px-0">
        <div className="flex items-center gap-3">
          <button className="-ml-1 p-1 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="เปิดเมนู">
            <MenuIcon />
          </button>
          <Link href="/" className="hidden shrink-0 lg:block" aria-label="Mynds หน้าแรก">
            <Logo />
          </Link>
        </div>
        <Link href="/" className="shrink-0 lg:hidden" aria-label="Mynds หน้าแรก">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 whitespace-nowrap text-[15px] text-ink lg:flex" aria-label="เมนูหลัก">
          {NAV_MAIN.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-brand">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-1 sm:gap-3">
          <button className="p-2" onClick={() => setSearchOpen((v) => !v)} aria-label="ค้นหา" aria-expanded={searchOpen}>
            <SearchIcon className="h-[21px] w-[21px]" />
          </button>
          <span className="hidden h-5 w-px bg-[#d3deea] sm:block" aria-hidden />
          {webOrder ? (
            <button className="flex items-center gap-2 p-2" onClick={() => setDrawerOpen(true)} aria-label={`ตะกร้าสินค้า ${count} ชิ้น`}>
              <BagIcon className="h-[21px] w-[21px]" />
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#dfeaf7] px-1.5 text-xs text-brand">{count}</span>
            </button>
          ) : (
            <a href={site.contact.lineUrl} target="_blank" rel="noopener" data-line="header"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#06c755] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90">
              <LineIcon className="h-4 w-4" /> <span className="hidden xl:inline">สั่งซื้อทาง</span><span className="max-sm:sr-only">LINE</span>
            </a>
          )}
        </div>
      </div>
      {searchOpen && (
        <div className="mx-auto w-full max-w-xl px-4 pb-4">
          <SearchBox autoFocus onDone={() => setSearchOpen(false)} />
        </div>
      )}
    </header>
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85%] overflow-y-auto bg-white p-5">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button onClick={() => setMenuOpen(false)} aria-label="ปิดเมนู"><CloseIcon /></button>
            </div>
            <nav className="flex flex-col divide-y divide-line" aria-label="เมนูมือถือ">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className={`py-3 ${n.accent ? "font-semibold text-sale" : ""}`}>
                  {n.label}
                </Link>
              ))}
            </nav>
            <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-muted">เกี่ยวกับ Mynds</p>
            <nav className="flex flex-col divide-y divide-line" aria-label="เมนูแบรนด์">
              <Link href="/#innovation" onClick={() => setMenuOpen(false)} className="py-3">นวัตกรรมของเรา</Link>
              {NAV_BRAND.map((n) => (
                <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className="py-3">
                  {n.label}
                </Link>
              ))}
            </nav>
            <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-muted">ช่วยเหลือ</p>
            <nav className="flex flex-col divide-y divide-line" aria-label="เมนูช่วยเหลือ">
              <Link href="/wishlist" onClick={() => setMenuOpen(false)} className="py-3">สินค้าที่ชอบ</Link>
              <Link href="/track" onClick={() => setMenuOpen(false)} className="py-3">ติดตามคำสั่งซื้อ</Link>
              <Link href="/faq" onClick={() => setMenuOpen(false)} className="py-3">คำถามที่พบบ่อย / ติดต่อเรา</Link>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
