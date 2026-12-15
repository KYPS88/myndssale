"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { compareHref, useCompare, type CompareItem } from "./Compare";
import { Icon } from "./Icon";

/** ซิงก์รายการเปรียบเทียบระหว่าง URL (?items=) กับ localStorage */
export function CompareSync({ items }: { items: CompareItem[] }) {
  const router = useRouter();
  const c = useCompare();
  useEffect(() => {
    if (items.length) {
      c.replace(items);
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem("mynds_compare_v1") || "[]");
      if (Array.isArray(saved) && saved.length) router.replace(compareHref(saved));
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map((i) => i.slug).join(",")]);
  return null;
}

export function CompareRemove({ slug, name, rest }: { slug: string; name: string; rest: string[] }) {
  const router = useRouter();
  const c = useCompare();
  return (
    <button
      className="tray-remove"
      aria-label={`นำ ${name} ออกจากตาราง`}
      onClick={() => {
        c.drop(slug);
        router.replace(compareHref(rest.map((s) => ({ slug: s }))));
      }}
    >
      <Icon name="close" size={20} />
    </button>
  );
}

export function CompareClear() {
  const router = useRouter();
  const c = useCompare();
  return (
    <button
      onClick={() => {
        c.clear();
        router.replace("/compare");
      }}
    >
      ล้างทั้งหมด
    </button>
  );
}
