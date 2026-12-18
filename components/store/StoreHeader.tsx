"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import type { MenuBase, StoreMenu } from "@/lib/store-menu";
import { useCart } from "@/components/CartProvider";
import { Icon } from "./Icon";
import { MenuSpotlight } from "./MenuSpotlight";
import { useT } from "@/components/LangProvider";
import { LangSwitch } from "@/components/LangSwitch";

const DESKTOP = "(min-width:806px)";

function ShopMenu({ base }: { base: MenuBase }) {
  const t = useT();
  return (
    <div className="catalog-panel" id={`shop-panel-${base.key}`}>
      <div className="catalog-layout">
        <div className="catalog-rail">
          <Link className="catalog-all" href={base.href}>
            {base.allLabel}
            <Icon name="arrow" size={17} />
          </Link>
          <div className="catalog-group">
            <h3>{t("แนะนำ")}</h3>
            {base.maxSale > 0 && (
              <Link className="catalog-sale" href={base.saleHref}>
                Sale <span>{t("สูงสุด {n}%", { n: base.maxSale })}</span>
              </Link>
            )}
            <Link href={base.newHref}>{t("สินค้าใหม่ล่าสุด")}</Link>
            <Link href={base.popularHref}>{t("สินค้าขายดี")}</Link>
            {base.ratedHref && <Link href={base.ratedHref}>{t("คะแนนรีวิวสูงสุด")}</Link>}
          </div>
          <div className="catalog-group">
            <h3>{t("รู้จัก Mynds")}</h3>
            <Link href="/#story">{t("เรื่องราวของเรา")}</Link>
            <Link href="/faq">{t("ติดต่อเรา")}</Link>
          </div>
        </div>
        <div className="catalog-clothes">
          <div className="catalog-group">
            <h3>{t("เสื้อผ้า")}</h3>
            {base.categories.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
            {base.key === "shop" && <Link href="/products?gender=KIDS">{t("เสื้อผ้าเด็ก")}</Link>}
          </div>
          {base.picks.length > 0 && (
            <div className="catalog-group">
              <h3>{t("รุ่นเด่น")}</h3>
              {base.picks.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
            </div>
          )}
        </div>
        <div className="catalog-lifestyle">
          {base.collections.length > 0 && (
            <div className="catalog-group">
              <h3>{t("คอลเลกชัน")}</h3>
              {base.collections.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
            </div>
          )}
          <div className="catalog-group">
            <h3>{t("เลือกตามราคา")}</h3>
            {base.budgets.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </div>
        </div>
        <div className="catalog-tech">
          <div className="catalog-group">
            <h3>{t("นวัตกรรม")}</h3>
            {base.innovations.map((i) => (
              <Link key={i.slug} href={i.href}>
                <Icon name={i.icon} size={20} />
                {i.label}
              </Link>
            ))}
          </div>
          <Link className="catalog-read" href="/innovations">
            {t("รู้จักนวัตกรรมทั้งหมด")}
            <Icon name="arrow" size={15} />
          </Link>
        </div>
        <MenuSpotlight key={base.key} base={base} />
      </div>
    </div>
  );
}

function SaleDropdown({ limits }: { limits: number[] }) {
  const path = usePathname();
  const sp = useSearchParams();
  const current = path === "/sale" ? Number(sp.get("upto")) || limits[0] : null;
  const t = useT();
  return (
    <div className="sale-drop" id="shop-panel-sale" aria-label={t("เลือกส่วนลด")} role="group">
      <p>{t("เลือกส่วนลด")}</p>
      {limits.map((n, i) => (
        <Link href={i === 0 ? "/sale" : `/sale?upto=${n}`} key={n} aria-current={n === current ? "page" : undefined}>
          <span>
            {t("ลดสูงสุด")} <strong>{n}%</strong>
          </span>
          <Icon name={n === current ? "check" : "right"} size={16} />
        </Link>
      ))}
    </div>
  );
}

function CartButton() {
  const { count, setDrawerOpen } = useCart();
  const t = useT();
  return (
    <button aria-label={t("ตะกร้า {n} ชิ้น", { n: count })} onClick={() => setDrawerOpen(true)}>
      <Icon name="bag" size={23} />
      {count > 0 && <span className="amount">{count}</span>}
    </button>
  );
}

export function StoreHeader({ menu, webOrder, lineUrl }: { menu: StoreMenu; webOrder: boolean; lineUrl: string }) {
  const path = usePathname();
  const router = useRouter();
  const t = useT();
  const [mobile, setMobile] = useState(false);
  const [panel, show] = useState("");
  const header = useRef<HTMLElement>(null);
  const timer = useRef(0);
  const pinned = useRef("");
  const clear = () => window.clearTimeout(timer.current);
  const close = () => {
    clear();
    pinned.current = "";
    show("");
    setMobile(false);
  };

  function hover(e: React.PointerEvent, key: string) {
    clear();
    if (e.pointerType !== "mouse" || !window.matchMedia(DESKTOP).matches || panel === key) return;
    timer.current = window.setTimeout(() => {
      pinned.current = "";
      show(key);
    }, panel ? 125 : 165);
  }
  function toggle(key: string) {
    clear();
    const next = panel === key && (mobile || pinned.current === key) ? "" : key;
    pinned.current = next;
    show(next);
  }

  useEffect(() => {
    const media = window.matchMedia(DESKTOP);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (mobile || panel)) close();
    };
    const outside = (e: FocusEvent) => {
      if (!header.current?.contains(e.target as Node)) close();
    };
    media.addEventListener("change", close);
    window.addEventListener("keydown", escape);
    document.addEventListener("focusin", outside);
    return () => {
      clear();
      media.removeEventListener("change", close);
      window.removeEventListener("keydown", escape);
      document.removeEventListener("focusin", outside);
    };
  }, [mobile, panel]);
  useEffect(close, [path]);

  const onClick = (e: React.MouseEvent) => {
    if ((e.target as Element).closest("a")) close();
  };

  const current = (href: string) => {
    if (href === "/products") return path === "/products" ? "page" : undefined;
    return path === href || path.startsWith(href + "/") ? "page" : undefined;
  };
  const shopTabs = menu.bases;
  return (
    <header ref={header} className={`mast${panel || mobile ? " browsing" : ""}`} onClick={onClick}>
      {(mobile || panel) && (
        <div
          aria-hidden="true"
          className="catalog-shade"
          onClick={close}
          onPointerEnter={(e) => {
            if (!mobile && e.pointerType === "mouse") {
              clear();
              timer.current = window.setTimeout(close, 240);
            }
          }}
        />
      )}
      <button aria-label={mobile ? t("ปิดเมนู") : t("เปิดเมนู")} className="openMenu" aria-expanded={mobile} aria-controls="main-menu" onClick={() => (mobile ? close() : setMobile(true))}>
        <Icon name={mobile ? "close" : "menu"} size={23} />
      </button>
      <Link href="/" className="brand" aria-label={t("Mynds หน้าหลัก")} onPointerEnter={(e) => hover(e, "")}>
        <img src="/brand/mynds-logo.png" alt="Mynds มีมายด์ไม่มีร้อน" width={620} height={242} />
      </Link>
      <nav id="main-menu" aria-label={t("เมนูหลัก")} className={mobile ? "show" : ""} onPointerEnter={clear}>
        {shopTabs.map((b) => {
          const expanded = panel === b.key;
          return (
            <div key={b.key} className="catalog-entry">
              <button
                className="top-link"
                aria-expanded={expanded}
                aria-controls={expanded ? `shop-panel-${b.key}` : undefined}
                onPointerEnter={(e) => hover(e, b.key)}
                onPointerLeave={clear}
                onClick={() => toggle(b.key)}
              >
                {b.label}
                <span aria-hidden="true" className="catalog-toggle" />
              </button>
              {expanded && <ShopMenu base={b} />}
            </div>
          );
        })}
        <Link className="top-link" href="/innovations" aria-current={current("/innovations")} onPointerEnter={(e) => hover(e, "")} onPointerLeave={clear}>
          {t("นวัตกรรมของเรา")}
        </Link>
        <Link className="top-link" href="/lookbook" aria-current={current("/lookbook")} onPointerEnter={(e) => hover(e, "")} onPointerLeave={clear}>
          {t("Lookbook ลองชุด")}
        </Link>
        <Link className="top-link" href="/#story" onPointerEnter={(e) => hover(e, "")} onPointerLeave={clear}>
          {t("เกี่ยวกับ Mynds")}
        </Link>
        {menu.saleLimits.length > 0 && (
          <div className="catalog-entry sale-entry">
            <button
              className="top-link"
              aria-current={current("/sale")}
              aria-expanded={panel === "sale"}
              aria-controls={panel === "sale" ? "shop-panel-sale" : undefined}
              onPointerEnter={(e) => hover(e, "sale")}
              onPointerLeave={clear}
              onClick={() => toggle("sale")}
            >
              Sale
              <span className="sale-chev" aria-hidden="true">
                <Icon name="right" size={14} />
              </span>
              <span aria-hidden="true" className="catalog-toggle" />
            </button>
            {panel === "sale" && (
              <Suspense fallback={null}>
                <SaleDropdown limits={menu.saleLimits} />
              </Suspense>
            )}
          </div>
        )}
        <LangSwitch className="lang-mobile" />
      </nav>
      <div className="actions" onPointerEnter={clear}>
        <LangSwitch className="lang-desk" />
        <button
          className="mast-search"
          aria-label={t("ค้นหาสินค้า")}
          onClick={() => {
            close();
            router.push("/search");
          }}
        >
          <Icon name="search" size={22} />
          <span>{t("ค้นหา")}</span>
        </button>
        <Link className="member-trigger" href="/track" aria-label={t("ติดตามคำสั่งซื้อ")} title={t("ติดตามคำสั่งซื้อ")}>
          <Icon name="member" size={22} />
        </Link>
        {webOrder ? (
          <CartButton />
        ) : (
          <Link href="/cart" aria-label={t("ตะกร้า — สั่งซื้อทาง LINE")} title={`${t("สั่งซื้อทาง LINE")} (${lineUrl.replace("https://", "")})`}>
            <Icon name="bag" size={23} />
          </Link>
        )}
        {panel && !mobile && (
          <button className="catalog-close" aria-label={t("ปิดเมนู")} onClick={close}>
            <Icon name="close" size={24} />
          </button>
        )}
      </div>
    </header>
  );
}
