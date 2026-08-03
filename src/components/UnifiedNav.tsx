import Link from "next/link";

const links = [
  ["สร้างชีท PDF", "/sheet-builder"],
  ["แผนเรียน", "/learning-path"],
  ["หน้าแรก", "/"],
  ["วิเคราะห์ข้อสอบ", "/exam-analysis"],
  ["A-Level / 9 วิชา", "/exam-formats"],
  ["แผนที่ความพร้อม", "/coverage"],
  ["Blueprint โจทย์", "/blueprints"],
  ["ด่านคุณภาพ", "/quality-gate"],
  ["คิวครูตรวจ", "/review-queue"],
  ["ชุดสินค้า", "/products"],
  ["สร้างแพ็ก", "/product-builder"],
  ["คลังแพ็ก", "/package-library"],
  ["Free / Pro", "/plans"],
  ["Marketing", "/marketing"],
  ["สตูดิโอผลิตชีท", "/studio"],
] as const;

export default function UnifiedNav() {
  return (
    <nav className="border-b border-slate-200 bg-white/95" aria-label="เมนูหลัก">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-extrabold tracking-tight text-[#203b4d]">
          CHEM P&apos;M
        </Link>
        <div className="flex flex-wrap justify-end gap-x-4 gap-y-2 text-sm font-semibold text-slate-600">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="transition hover:text-[#c86543]">
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
