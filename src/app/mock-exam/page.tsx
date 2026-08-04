import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";
import { mockExamOptions } from "@/lib/mock-exam";

export default function MockExamLandingPage() {
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">90-MINUTE EXAM SIMULATOR</p>
        <div className="mt-4 grid gap-8 border-b border-[#203b4d] pb-10 md:grid-cols-[1fr_360px] md:items-end">
          <div><h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-[#203b4d] sm:text-6xl">ซ้อมให้เหมือนวันจริง<br />แล้วรู้ว่าพลาดตรงไหน</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-[#6d7478]">โจทย์ต้นฉบับของ CHEM P&apos;M จัดชุดตามโครงสร้างสนามสอบทางการ จับเวลา ตรวจคะแนน และแยกจุดอ่อนรายหมวด</p></div>
          <div className="border-l-4 border-[#ddb75f] bg-[#f8f5ee] p-5 text-sm leading-7"><b className="text-[#203b4d]">มาตรฐานชุดสอบ</b><p className="mt-1 text-[#6d7478]">ไม่ใช้โจทย์จริงซ้ำและไม่คัดลอกข้อสอบเก่า ใช้เอกสารทางการเฉพาะโครงสร้าง จำนวนข้อ และเวลา</p></div>
        </div>
        <section className="mt-10 grid gap-5 md:grid-cols-2">
          {mockExamOptions.map((exam, index) => <article key={exam.id} className={`flex min-h-80 flex-col border p-7 ${index === 0 ? "border-[#203b4d] bg-[#203b4d] text-white" : "border-[#d6d0c5] bg-[#f8f5ee]"}`}><p className={`text-xs font-bold tracking-[0.16em] ${index === 0 ? "text-[#ddb75f]" : "text-[#c86543]"}`}>{index === 0 ? "CURRENT EXAM" : "LEGACY EXAM"}</p><h2 className="mt-4 text-3xl font-extrabold">{exam.label}</h2><div className={`mt-6 grid grid-cols-2 border-y py-4 ${index === 0 ? "border-slate-500" : "border-[#d6d0c5]"}`}><div><p className="text-xs opacity-70">จำนวนข้อ</p><p className="mt-1 text-2xl font-bold">{exam.totalQuestions}</p></div><div><p className="text-xs opacity-70">เวลา</p><p className="mt-1 text-2xl font-bold">{exam.durationMinutes} นาที</p></div></div><p className="mt-5 text-sm leading-7 opacity-80">{exam.id === "alevel" ? "30 ข้อปรนัย 5 ตัวเลือก + 5 ข้อระบายคำตอบตัวเลข รวม 100 คะแนน" : "50 ข้อปรนัย 5 ตัวเลือก ครอบคลุมโครงสร้างสนาม 9 วิชาสามัญ"}</p><Link href={`/mock-exam/${exam.id}`} className={`mt-auto pt-8 text-sm font-bold underline decoration-2 underline-offset-4 ${index === 0 ? "text-white" : "text-[#203b4d]"}`}>เริ่มสนามสอบ →</Link></article>)}
        </section>
      </section>
    </main>
  );
}
