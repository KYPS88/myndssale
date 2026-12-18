import Link from "next/link";
import { getT } from "@/lib/lang-server";

export default async function NotFound() {
  const t = await getT();
  return (
    <div className="container-x py-24 text-center">
      <p className="text-6xl font-bold text-line">404</p>
      <h1 className="mt-4 page-title">{t("ไม่พบหน้าที่คุณต้องการ")}</h1>
      <Link href="/products" className="btn-primary mt-6">{t("ไปที่หน้าสินค้า")}</Link>
    </div>
  );
}
