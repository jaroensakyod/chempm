import Link from "next/link";

const learnerLinks = [
  ["แผนเรียน", "/learning-path"],
  ["วัดระดับ", "/diagnostic"],
  ["สนามสอบจำลอง", "/mock-exam"],
  ["ทบทวนข้อผิด", "/review"],
  ["คลังหลักสูตร", "/coverage"],
] as const;

const studioLinks = [
  ["วิเคราะห์ข้อสอบ", "/exam-analysis"],
  ["รูปแบบ A-Level / 9 วิชา", "/exam-formats"],
  ["Blueprint โจทย์", "/blueprints"],
  ["ด่านคุณภาพ", "/quality-gate"],
  ["คิวครูตรวจ", "/review-queue"],
  ["สร้างชีท PDF", "/sheet-builder"],
  ["สตูดิโอเนื้อหา", "/studio"],
  ["ความพร้อมระบบ", "/system-readiness"],
  ["สร้างแพ็ก", "/product-builder"],
  ["คลังแพ็ก", "/package-library"],
  ["สินค้า", "/products"],
  ["แผนการตลาด", "/marketing"],
] as const;

export default function UnifiedNav() {
  return (
    <nav className="relative z-30 border-b border-[#d6d0c5] bg-[#fffefa]/95 backdrop-blur" aria-label="เมนูหลัก">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="shrink-0 text-lg font-extrabold tracking-tight text-[#203b4d]">
          CHEM P&apos;M<span className="ml-2 text-[10px] font-bold tracking-[0.18em] text-[#c86543]">LAB</span>
        </Link>
        <div className="flex items-center justify-end gap-1 text-sm font-semibold text-[#53616a] sm:gap-2">
          {learnerLinks.map(([label, href]) => (
            <Link key={href} href={href} className="hidden px-2 py-2 transition hover:text-[#c86543] md:block">
              {label}
            </Link>
          ))}
          <details className="group relative">
            <summary className="cursor-pointer list-none border border-[#cfc8bb] px-3 py-2 font-bold text-[#203b4d] transition hover:border-[#c86543] [&::-webkit-details-marker]:hidden">
              เมนูทั้งหมด <span aria-hidden className="ml-1 inline-block transition group-open:rotate-180">⌄</span>
            </summary>
            <div className="absolute right-0 top-[calc(100%+0.55rem)] grid w-[min(88vw,520px)] gap-5 border border-[#203b4d] bg-[#fffefa] p-5 shadow-[8px_8px_0_#203b4d] sm:grid-cols-2">
              <div><p className="text-[10px] font-bold tracking-[0.18em] text-[#c86543]">สำหรับผู้เรียน</p><div className="mt-2 grid">{learnerLinks.map(([label, href]) => <Link key={href} href={href} className="border-b border-[#e8e3da] py-2.5 hover:text-[#c86543]">{label}</Link>)}</div></div>
              <div><p className="text-[10px] font-bold tracking-[0.18em] text-[#c86543]">ระบบผู้สอนและการผลิต</p><div className="mt-2 grid grid-cols-2 gap-x-4">{studioLinks.map(([label, href]) => <Link key={href} href={href} className="border-b border-[#e8e3da] py-2.5 text-xs hover:text-[#c86543]">{label}</Link>)}</div></div>
            </div>
          </details>
        </div>
      </div>
    </nav>
  );
}
