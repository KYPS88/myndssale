// โลโก้ Mynds + สโลแกน "มีมายด์ไม่มีร้อน" (ตัวอักษรเป็น text จนกว่าจะได้ไฟล์โลโก้ที่มีสโลแกนจากทีมครีเอทีฟ)
export function Logo({ className = "", size = "md" }: { className?: string; size?: "md" | "lg" }) {
  const h = size === "lg" ? "h-[42px]" : "h-[34px] sm:h-[38px]";
  return (
    <span className={`inline-flex flex-col items-end ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/wordmark.png" alt="Mynds มายด์" width={900} height={342} className={`${h} w-auto`} />
      <span className="-mt-[3px] text-[10px] font-bold leading-none text-ink sm:text-[11px]">มีมายด์ไม่มีร้อน</span>
    </span>
  );
}
