import type { Metadata } from "next";
import { getT } from "@/lib/lang-server";
import { CartView } from "./CartView";
import { getSettings } from "@/lib/db";
import { LineOrderNotice } from "@/components/LineOrderNotice";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("ตะกร้าสินค้า"), robots: { index: false } };
}

export default function CartPage() {
  if (getSettings().web_order_enabled !== "1") return <LineOrderNotice />;
  return <CartView />;
}
