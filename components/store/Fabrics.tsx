import Link from "next/link";
import { INNOVATIONS } from "@/lib/innovations";
import { Icon } from "./Icon";
import { Weave } from "./Weave";

/** ไทล์นวัตกรรม 4 แบบ (ลายผ้า + ไอคอน) */
export function Fabrics() {
  return (
    <div className="grid4">
      {INNOVATIONS.map((item, index) => (
        <Link className="material" key={item.slug} href={`/innovations/${item.slug}`}>
          <Weave index={index} />
          <Icon name={item.icon} size={36} />
          <span className="cross">
            <Icon name="plus" size={22} />
          </span>
          <div>
            <strong>{item.tech}</strong>
            <small>{item.short}</small>
          </div>
        </Link>
      ))}
    </div>
  );
}
