import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";
import { hasSupabaseEnv } from "@/lib/env";
import { catalog } from "@/lib/unified-content";

const paths = [
  {
    eyebrow: "LEARN & PRACTISE",
    title: "เรียนและฝึก สอวน. ค่าย 1",
    description: "บทเรียน 8 บทและคลังโจทย์ต้นฉบับ พร้อมเฉลยละเอียดและระบบเก็บสถิติ",
    metric: `${catalog.counts.original_questions} ข้อ`,
    href: hasSupabaseEnv ? "/topics" : "/studio",
    action: hasSupabaseEnv ? "เข้าเรียนและฝึก" : "ดูวิธีเชื่อมระบบ",
    color: "border-indigo-200 bg-indigo-50/60 text-indigo-950",
  },
  {
    eyebrow: "PAST-EXAM BLUEPRINT",
    title: "วิเคราะห์ข้อสอบย้อนหลัง",
    description: "ดูสัดส่วนหัวข้อจาก 8 ปี เพื่อวางบท ชุดฝึก และข้อสอบจำลองโดยไม่คัดลอกโจทย์จริง",
    metric: `${catalog.counts.historical_objective_questions_analyzed} ข้อที่วิเคราะห์`,
    href: "/exam-analysis",
    action: "เปิดแผนที่แนวข้อสอบ",
    color: "border-amber-200 bg-amber-50/60 text-amber-950",
  },
  {
    eyebrow: "PRINT PRODUCTION",
    title: "สตูดิโอผลิตชีท CHEM P'M",
    description: "สร้างฉบับนักเรียนและติวเตอร์จาก source เดียว ตรวจเนื้อหา สิทธิ์ และ PDF ก่อนแพ็กขาย",
    metric: "3 publication gates",
    href: "/studio",
    action: "ดูสายการผลิต",
    color: "border-orange-200 bg-orange-50/60 text-orange-950",
  },
] as const;

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fffefa] text-slate-900">
      <UnifiedNav />
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:pt-20">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.22em] text-[#c86543]">UNIFIED CHEMISTRY SYSTEM</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-[#203b4d] sm:text-6xl">
            ความรู้สองโปรเจกต์<br />อยู่ในระบบเดียวแล้ว
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            จากบทเรียนและโจทย์ต้นฉบับ ไปสู่การวิเคราะห์แนวข้อสอบ สร้างชุดฝึก หนังสือ และไฟล์พร้อมขาย โดยมีจุดตรวจคนก่อนเผยแพร่ทุกครั้ง
          </p>
        </div>

        <dl className="mt-10 grid gap-4 border-y border-slate-200 py-6 sm:grid-cols-4">
          <div><dt className="text-xs text-slate-500">บทเรียนหลัก</dt><dd className="mt-1 text-2xl font-bold text-[#203b4d]">{catalog.counts.lessons}</dd></div>
          <div><dt className="text-xs text-slate-500">โจทย์ต้นฉบับ</dt><dd className="mt-1 text-2xl font-bold text-[#203b4d]">{catalog.counts.original_questions}</dd></div>
          <div><dt className="text-xs text-slate-500">ปีที่วิเคราะห์</dt><dd className="mt-1 text-2xl font-bold text-[#203b4d]">{catalog.counts.historical_years}</dd></div>
          <div><dt className="text-xs text-slate-500">ข้อมูลอัตนัย</dt><dd className="mt-1 text-2xl font-bold text-[#203b4d]">{catalog.counts.historical_subjective_rows_analyzed}</dd></div>
        </dl>

        <section className="mt-10 grid gap-5 lg:grid-cols-3" aria-label="เส้นทางใช้งาน">
          {paths.map((path) => (
            <article key={path.href} className={`flex min-h-72 flex-col border p-6 ${path.color}`}>
              <p className="text-[11px] font-bold tracking-[0.18em] opacity-70">{path.eyebrow}</p>
              <h2 className="mt-4 text-2xl font-bold leading-snug">{path.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{path.description}</p>
              <p className="mt-5 text-sm font-bold">{path.metric}</p>
              <Link href={path.href} className="mt-auto pt-8 text-sm font-bold underline decoration-2 underline-offset-4">
                {path.action} →
              </Link>
            </article>
          ))}
        </section>

        <Link href="/general-chemistry" className="mt-6 flex items-center justify-between border border-teal-200 bg-teal-50 px-6 py-5 text-teal-950 transition hover:bg-teal-100">
          <span><b>ชีทเคมีทั่วไป ม.4–ม.6</b><span className="ml-3 text-sm text-teal-800">ดาวน์โหลดและตรวจทีละบท</span></span>
          <span aria-hidden>→</span>
        </Link>
      </section>
    </main>
  );
}
