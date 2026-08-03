import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";
import blueprintData from "../../../content/unified/admission-exam-blueprints.json";
import validationData from "../../../content/unified/admission-exam-validation-report.json";

type Exam = {
  id: string;
  label: string;
  duration_minutes: number;
  total_questions: number;
  source: { publisher: string; url: string; reference_year?: number };
  response_shape: Record<string, { count: number; choices?: number; points: number }>;
  sections?: Array<{ id: string; label: string; mock_quota: number }>;
  categories?: Array<{ id: string; label: string; mock_quota: number }>;
};

const exams = blueprintData.exams as Exam[];
const archive = blueprintData.archive_years;
const archiveSummary = blueprintData.archive_summary;
const validation = validationData as {
  summary: {
    official_rows: number;
    alevel_new_bank: { total: number; multiple_choice: number; numeric: number };
    nine_subject_bank: { total: number; category_pools: Record<string, number> };
    errors: number;
    owner_review_pending: number;
  };
};

function formatResponse(exam: Exam) {
  return Object.entries(exam.response_shape).map(([type, shape]) =>
    type === "multiple_choice" ? `ปรนัย ${shape.count} ข้อ · ${shape.choices} ตัวเลือก` : `ระบายคำตอบตัวเลข ${shape.count} ข้อ`
  ).join(" + ");
}

export default function ExamFormatsPage() {
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <header className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">ADMISSION EXAM LIBRARY</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#203b4d] sm:text-5xl">A-Level และ 9 วิชาสามัญ แยกโครงชัดเจน</h1>
          <p className="mt-4 leading-7 text-[#6d7478]">ระบบใช้เอกสารทางการกำหนดจำนวนข้อ เวลา และหมวดเนื้อหา ส่วนโจทย์ ตัวเลข ตัวเลือก ภาพ และเฉลยเขียนใหม่สำหรับ CHEM P&apos;M</p>
        </header>

        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          {exams.map((exam) => {
            const rows = exam.sections ?? exam.categories ?? [];
            const bankSize = exam.id === "alevel" ? validation.summary.alevel_new_bank.total : validation.summary.nine_subject_bank.total;
            return (
              <article key={exam.id} className="border-t-4 border-[#203b4d] bg-white px-6 py-7 shadow-[0_8px_28px_rgba(32,59,77,0.08)]">
                <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.16em] text-[#c86543]">รูปแบบอ้างอิงทางการ</p><h2 className="mt-2 text-2xl font-extrabold text-[#203b4d]">{exam.label}</h2></div><b className="text-4xl text-[#ddb75f]">{exam.total_questions}</b></div>
                <p className="mt-4 text-sm font-bold text-[#203b4d]">{exam.duration_minutes} นาที · {formatResponse(exam)}</p>
                <dl className="mt-6 grid grid-cols-2 border-y border-[#d6d0c5] py-4"><div><dt className="text-xs text-[#6d7478]">คลังที่คัดใช้ได้</dt><dd className="mt-1 text-2xl font-bold text-[#276653]">{bankSize}</dd></div><div><dt className="text-xs text-[#6d7478]">หมวดข้อสอบ</dt><dd className="mt-1 text-2xl font-bold text-[#203b4d]">{rows.length}</dd></div></dl>
                <ol className="mt-5 space-y-2 text-sm">{rows.map((row) => <li key={row.id} className="flex justify-between gap-4 border-b border-[#eee8dd] pb-2"><span>{row.label}</span><b className="whitespace-nowrap text-[#c86543]">{row.mock_quota} ข้อ/ชุด</b></li>)}</ol>
                <a href={exam.source.url} target="_blank" rel="noreferrer" className="mt-5 inline-block text-xs font-bold text-[#203b4d] underline decoration-[#ddb75f] underline-offset-4">ตรวจต้นฉบับจาก {exam.source.publisher} ↗</a>
              </article>
            );
          })}
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#c86543]">OFFICIAL YEAR ARCHIVE</p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#203b4d]">ครบทุกปีที่ยืนยันได้: พ.ศ. {archiveSummary.first_buddhist_year}–{archiveSummary.latest_buddhist_year}</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[#6d7478]">รวม {archiveSummary.years_found} ปีต่อเนื่อง ตั้งแต่ 7 วิชาสามัญ → 9 วิชาสามัญ → A-Level โดยเก็บเฉพาะข้อมูลโครงสร้างและลิงก์ต้นทางทางการ</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-[#f8f5ee] px-3 py-2"><b className="block text-xl text-[#203b4d]">{archiveSummary.series.seven_subject}</b>7 วิชา</div>
              <div className="bg-[#f8f5ee] px-3 py-2"><b className="block text-xl text-[#203b4d]">{archiveSummary.series.nine_subject}</b>9 วิชา</div>
              <div className="bg-[#f8f5ee] px-3 py-2"><b className="block text-xl text-[#203b4d]">{archiveSummary.series.alevel}</b>A-Level</div>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto border border-[#d6d0c5] bg-white">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#203b4d] text-white">
                  <th className="px-4 py-3">ปีการศึกษา</th>
                  <th className="px-4 py-3">ระบบสอบ</th>
                  <th className="px-4 py-3">รูปแบบเคมี</th>
                  <th className="px-4 py-3">หลักฐานทางการ</th>
                </tr>
              </thead>
              <tbody>
                {archive.map((year) => (
                  <tr key={year.buddhist_year} className="border-b border-[#eee8dd] last:border-0">
                    <td className="px-4 py-3 font-extrabold text-[#203b4d]">{year.buddhist_year}</td>
                    <td className="px-4 py-3">{year.series_label}</td>
                    <td className="px-4 py-3 text-[#6d7478]">{year.chemistry_format}</td>
                    <td className="px-4 py-3"><a href={year.source.url} target="_blank" rel="noreferrer" className="font-bold text-[#c86543] underline decoration-[#ddb75f] underline-offset-4">{year.source.publisher} ↗</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-5 text-[#6d7478]">{archiveSummary.scope_note}</p>
        </section>

        <section className="mt-10 grid gap-5 border-y border-[#d6d0c5] py-7 sm:grid-cols-4">
          <div><p className="text-xs text-[#6d7478]">โจทย์ใหม่ที่ตรวจด้วยระบบ</p><b className="mt-1 block text-3xl text-[#203b4d]">{validation.summary.official_rows}</b></div>
          <div><p className="text-xs text-[#6d7478]">A-Level ตัวเลือก/ตัวเลข</p><b className="mt-1 block text-3xl text-[#203b4d]">{validation.summary.alevel_new_bank.multiple_choice}/{validation.summary.alevel_new_bank.numeric}</b></div>
          <div><p className="text-xs text-[#6d7478]">ข้อผิดพลาดโครงสร้าง</p><b className="mt-1 block text-3xl text-[#276653]">{validation.summary.errors}</b></div>
          <div><p className="text-xs text-[#6d7478]">สถานะเผยแพร่</p><b className="mt-1 block text-sm text-[#9a3f2f]">ล็อกจนกว่าครูตรวจและยืนยันสิทธิ์</b></div>
        </section>

        <div className="mt-8 flex flex-wrap gap-3"><Link href="/product-builder" className="bg-[#203b4d] px-5 py-3 text-sm font-bold text-white">สร้าง Mock PDF</Link><Link href="/review-queue" className="border border-[#203b4d] px-5 py-3 text-sm font-bold text-[#203b4d]">เปิดคิวครูตรวจ</Link><Link href="/coverage" className="px-5 py-3 text-sm font-bold text-[#c86543]">ดูความครบรายบท →</Link></div>
      </div>
    </main>
  );
}
