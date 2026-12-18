"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { track } from "@/components/analytics";
import { Icon } from "./Icon";
import { useT } from "@/components/LangProvider";

/** ช่องค้นหาในหน้า /search — พิมพ์แล้วผลลัพธ์อัปเดตเอง (หน่วง 300ms) */
export function SearchLine({ initial }: { initial: string }) {
  const router = useRouter();
  const t = useT();
  const [q, setQ] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (q === initial) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const v = q.trim();
      if (v.length >= 2) track("search", { search_term: v });
      router.replace(v ? `/search?q=${encodeURIComponent(v)}` : "/search", { scroll: false });
    }, 300);
    return () => clearTimeout(timer.current);
  }, [q, initial, router]);
  return (
    <form className="searchline" role="search" onSubmit={(e) => e.preventDefault()}>
      <Icon name="search" />
      <input
        type="search"
        value={q}
        autoFocus
        onChange={(e) => setQ(e.target.value)}
        placeholder={t("ค้นหาชื่อสินค้า ประเภท นวัตกรรม หรือรหัสสินค้า")}
        aria-label={t("ค้นหาชื่อสินค้าหรือนวัตกรรม")}
        maxLength={100}
      />
      <button type="button" aria-label={t("ปิดการค้นหา")} onClick={() => router.push("/")}>
        {t("ปิด")}
      </button>
    </form>
  );
}
