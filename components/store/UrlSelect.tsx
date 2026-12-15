"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Icon } from "./Icon";

/** select ที่เปลี่ยนค่าพารามิเตอร์ใน URL (ค่าว่าง = ลบพารามิเตอร์) */
export function UrlSelect({ name, value, options, label, chooser }: { name: string; value: string; options: [string, string][]; label: string; chooser?: boolean }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const change = (v: string) => {
    const u = new URLSearchParams(sp.toString());
    if (v) u.set(name, v);
    else u.delete(name);
    u.delete("page");
    const q = u.toString();
    router.replace(q ? `${path}?${q}` : path, { scroll: false });
  };
  const select = (
    <select aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );
  if (!chooser) return select;
  return (
    <label className="sale-choose">
      <span>{options.find(([v]) => v === value)?.[1]}</span>
      <Icon name="right" size={18} />
      {select}
    </label>
  );
}
