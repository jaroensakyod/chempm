import Image from "next/image";
import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";
import coverageData from "../../content/unified/coverage-report.json";
import examData from "../../content/unified/admission-exam-blueprints.json";

const paths = [
  {
    number: "01",
    eyebrow: "DIAGNOSE",
    title: "วัดพื้นฐาน 20 บท",
    description: "ใช้โจทย์กระจายทุกบทเพื่อหาเรื่องที่ควรเริ่ม ไม่ต้องเดาจุดอ่อนเอง",
    href: "/diagnostic",
    action: "เริ่มวัดระดับ",
  },
  {
    number: "02",
    eyebrow: "LEARN & REPAIR",
    title: "เรียนสั้น แล้วฝึกซ่อม",
    description: "ระบบแนะนำบทถัดไปจากผลจริง พร้อมโจทย์ไล่ระดับและเฉลยเป็นขั้น",
    href: "/learning-path",
    action: "เปิดแผนเรียน",
  },
  {
    number: "03",
    eyebrow: "EXAM SIMULATOR",
    title: "ซ้อม 90 นาทีเหมือนจริง",
    description: "จัดชุดตาม blueprint ของ A-Level และ 9 วิชาสามัญ ตรวจคะแนนพร้อมแยกจุดพลาด",
    href: "/mock-exam",
    action: "เข้าสนามสอบ",
  },
] as const;

export default function Home() {
  const pipelineQuestions = coverageData.summary.pipeline_questions;
  const totalUnits = coverageData.summary.total_units;
  const archiveYears = examData.archive_summary.years_found;
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pt-20">
        <div>
          <p className="text-xs font-bold tracking-[0.22em] text-[#c86543]">CHEMISTRY MASTERY SYSTEM</p>
          <h1 className="mt-5 text-5xl font-extrabold leading-[1.08] tracking-tight text-[#203b4d] sm:text-7xl">
            เข้าใจภาพ<br />ทำโจทย์เป็น<br /><span className="text-[#c86543]">ซ้อมเหมือนจริง</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-[#5f6a70] sm:text-lg">
            ระบบเรียนเคมีที่เชื่อมบทเรียน ภาพอธิบาย คลังโจทย์ต้นฉบับ การวัดจุดอ่อน และสนามสอบจำลองไว้ในเส้นทางเดียว สำหรับ A-Level, 9 วิชาสามัญ และ สอวน.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/diagnostic" className="bg-[#203b4d] px-6 py-3.5 font-bold text-white transition hover:bg-[#2d5268]">วัดระดับฟรี →</Link>
            <Link href="/mock-exam" className="border border-[#203b4d] px-6 py-3.5 font-bold text-[#203b4d] transition hover:bg-[#f3eee5]">ลองสนามสอบ 90 นาที</Link>
          </div>
        </div>
        <div className="relative border border-[#d6d0c5] bg-[#f8f5ee] p-4 sm:p-6">
          <div className="absolute -right-3 -top-3 bg-[#ddb75f] px-4 py-2 text-xs font-extrabold tracking-[0.12em] text-[#203b4d]">VISUAL FIRST</div>
          <div className="border border-[#d6d0c5] bg-white p-3">
            <Image src="/images/ch04/vsepr-shapes-reference-chart.svg" alt="แผนภาพเปรียบเทียบรูปร่างโมเลกุลตามทฤษฎี VSEPR" width={900} height={640} priority className="h-auto w-full" />
          </div>
          <div className="mt-4 flex items-start justify-between gap-6"><div><p className="text-xs font-bold tracking-[0.14em] text-[#c86543]">ภาพที่ช่วยคิด</p><p className="mt-1 text-sm leading-6 text-[#5f6a70]">ใช้ภาพเมื่อโครงสร้าง ทิศทาง กราฟ หรือขั้นตอนสำคัญกว่าการท่องจำ</p></div><span className="text-4xl font-extrabold text-[#203b4d]">+120</span></div>
        </div>
      </section>

      <section className="border-y border-[#203b4d] bg-[#203b4d] text-white">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 px-4 sm:grid-cols-4">
          <div className="border-b border-slate-600 py-6 sm:border-b-0 sm:border-r sm:px-5"><dt className="text-xs text-slate-300">บทเรียนครอบคลุม</dt><dd className="mt-1 text-3xl font-extrabold">{totalUnits} บท</dd></div>
          <div className="border-b border-slate-600 py-6 sm:border-b-0 sm:border-r sm:px-5"><dt className="text-xs text-slate-300">โจทย์ในระบบ</dt><dd className="mt-1 text-3xl font-extrabold">{pipelineQuestions.toLocaleString()}</dd></div>
          <div className="border-r border-slate-600 py-6 sm:px-5"><dt className="text-xs text-slate-300">ระดับความยาก</dt><dd className="mt-1 text-3xl font-extrabold">1–5</dd></div>
          <div className="py-6 pl-5"><dt className="text-xs text-slate-300">ปีสนามสอบที่ตรวจสอบ</dt><dd className="mt-1 text-3xl font-extrabold">{archiveYears} ปี</dd></div>
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <div className="grid gap-6 md:grid-cols-[0.7fr_1.3fr]"><div><p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">ONE CONNECTED LOOP</p><h2 className="mt-3 text-3xl font-extrabold leading-tight text-[#203b4d] sm:text-4xl">ไม่ใช่แค่คลังข้อสอบ<br />แต่เป็นวงจรพัฒนาคะแนน</h2></div><p className="max-w-2xl text-base leading-8 text-[#5f6a70]">แต่ละคำตอบถูกบันทึกเพื่อบอกบทที่ยังไม่แม่น ระบบจึงพากลับไปอ่านเฉพาะแกนที่พลาด ฝึกซ่อม แล้วค่อยกลับเข้าสนามสอบอีกครั้ง</p></div>
        <div className="mt-10 grid border-t border-[#203b4d] md:grid-cols-3">
          {paths.map((path) => <article key={path.href} className="flex min-h-72 flex-col border-b border-[#d6d0c5] py-7 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0"><div className="flex items-baseline justify-between"><p className="text-[11px] font-bold tracking-[0.18em] text-[#c86543]">{path.eyebrow}</p><span className="text-3xl font-extrabold text-[#ded9cf]">{path.number}</span></div><h3 className="mt-5 text-2xl font-bold text-[#203b4d]">{path.title}</h3><p className="mt-3 text-sm leading-7 text-[#5f6a70]">{path.description}</p><Link href={path.href} className="mt-auto pt-8 text-sm font-bold text-[#203b4d] underline decoration-[#c86543] decoration-2 underline-offset-4">{path.action} →</Link></article>)}
        </div>
      </section>

      <section className="bg-[#f3eee5]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-[1fr_auto] md:items-center"><div><p className="text-xs font-bold tracking-[0.18em] text-[#c86543]">CONTENT TRANSPARENCY</p><h2 className="mt-2 text-2xl font-extrabold text-[#203b4d]">ดูความครบของทุกบทได้ ไม่ใช้คำว่า “ครบ” แบบลอย ๆ</h2><p className="mt-2 text-sm leading-7 text-[#5f6a70]">ตรวจจำนวนข้อ หัวข้อย่อย ระดับความยาก ฟีเจอร์ผู้เรียน และสถานะก่อนเปิดขายได้จาก dashboard เดียว</p></div><Link href="/system-readiness" className="border border-[#203b4d] px-5 py-3 text-center font-bold text-[#203b4d]">เปิดความพร้อมระบบ →</Link></div>
      </section>
    </main>
  );
}
