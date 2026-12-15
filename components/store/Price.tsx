const baht = (n: number) => `฿${n.toLocaleString("th-TH")}`;

/** ราคา — ถ้ามีราคาเต็มจะแสดงขีดฆ่าคู่ราคาลด (สีแดง) */
export function Price({ price, maxPrice, compareAt, className = "" }: { price: number; maxPrice?: number; compareAt?: number | null; className?: string }) {
  const range = maxPrice && maxPrice > price ? ` – ${baht(maxPrice)}` : "";
  if (!compareAt) return <span className={className}>{baht(price)}{range}</span>;
  return (
    <span className={`price-deal ${className}`}>
      <s>
        <span className="sr-only">ราคาปกติ </span>
        {baht(compareAt)}
      </s>
      <strong>
        <span className="sr-only">ราคาลด </span>
        {baht(price)}
        {range}
      </strong>
    </span>
  );
}
