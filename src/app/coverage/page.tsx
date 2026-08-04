import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";
import reportData from "../../../content/unified/coverage-report.json";

type Milestone = { id: string; label: string; minimum_questions: number; meaning: string };
type CoverageUnit = {
  id: string;
  title: string;
  group: string;
  priority: number;
  lesson_present: boolean;
  intake_lesson_present: boolean;
  lesson_sections: number;
  question_count: number;
  intake_question_count: number;
  intake_approved_question_count: number;
  intake_pending_question_count: number;
  pipeline_question_count: number;
  target_question_count: number;
  milestone: Milestone;
  pipeline_milestone: Milestone;
  subtopic_count: number;
  intake_subtopic_count: number;
  intake_pending_subtopic_count: number;
  difficulty_levels: number[];
  intake_difficulty_levels: number[];
  intake_pending_difficulty_levels: number[];
  readiness_score: number;
  status: "strong" | "foundation" | "partial" | "missing";
  gaps: string[];
};

type CoverageReport = {
  scoring: { note: string; milestones: Milestone[] };
  summary: {
    total_units: number;
    units_with_lessons: number;
    units_with_questions: number;
    strong_units: number;
    missing_units: number;
    total_original_questions: number;
    intake_questions: number;
    intake_approved_questions: number;
    intake_pending_questions: number;
    pipeline_questions: number;
    target_questions: number;
    mapped_questions: number;
  };
  tracks: Array<{ id: string; label: string; unit_count: number; average_readiness: number; strong_units: number; missing_units: string[] }>;
  units: CoverageUnit[];
};

const report = reportData as CoverageReport;
const statusLabel = { strong: "พร้อมทำสินค้ารายบท", foundation: "มีฐานแล้ว", partial: "กำลังสร้าง", missing: "ยังขาด" } as const;
const statusClass = { strong: "text-[#276653]", foundation: "text-[#8a5a28]", partial: "text-[#c86543]", missing: "text-[#9a3f2f]" } as const;

export default function CoveragePage() {
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <header className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">CONTENT COVERAGE</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#203b4d] sm:text-4xl">แต่ละบทมีโจทย์ละเอียดพอหรือยัง</h1>
          <p className="mt-4 leading-7 text-[#6d7478]">
            แยก “ผ่านตรวจแล้ว” ออกจาก “รอครูตรวจ” ชัดเจน และวัดเทียบเป้าหมายรายบท 80–150 ข้อ
            เพื่อไม่ให้ชุด 20 ข้อถูกเข้าใจผิดว่าเป็นคลังที่ครบแล้ว
          </p>
        </header>

        <dl className="mt-10 grid gap-4 border-y border-[#d6d0c5] py-6 sm:grid-cols-5">
          <div><dt className="text-xs text-[#6d7478]">เป้าหมายทั้งคลัง</dt><dd className="mt-1 text-3xl font-bold text-[#203b4d]">{report.summary.target_questions.toLocaleString()}</dd></div>
          <div><dt className="text-xs text-[#6d7478]">ผ่านตรวจในคลังหลัก</dt><dd className="mt-1 text-3xl font-bold text-[#203b4d]">{report.summary.total_original_questions}</dd></div>
          <div><dt className="text-xs text-[#6d7478]">ผ่านตรวจเคมี (intake)</dt><dd className="mt-1 text-3xl font-bold text-[#276653]">{report.summary.intake_approved_questions.toLocaleString()}</dd><p className="mt-1 text-xs font-bold text-[#276653]">รอครูตรวจ {report.summary.intake_pending_questions.toLocaleString()} ข้อ</p></div>
          <div><dt className="text-xs text-[#6d7478]">มีบทเรียนแล้ว</dt><dd className="mt-1 text-3xl font-bold text-[#203b4d]">{report.summary.units_with_lessons}/{report.summary.total_units}</dd></div>
          <div><dt className="text-xs text-[#6d7478]">พร้อมสินค้ารายบท</dt><dd className="mt-1 text-3xl font-bold text-[#276653]">{report.summary.strong_units}</dd></div>
        </dl>

        <section className="mt-10 border-l-4 border-[#ddb75f] bg-[#f8f5ee] px-5 py-4">
          <h2 className="font-bold text-[#203b4d]">มาตรฐานใหม่</h2>
          <div className="mt-3 grid gap-3 text-sm sm:grid-cols-4">
            {report.scoring.milestones.map((item) => (
              <div key={item.id}><b className="text-[#c86543]">{item.minimum_questions} ข้อ</b><p className="mt-1 text-[#203b4d]">{item.label}</p><p className="mt-1 text-xs leading-5 text-[#6d7478]">{item.meaning}</p></div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-xl font-bold text-[#203b4d]">ความครอบคลุมรายบท</h2><p className="mt-1 text-sm text-[#6d7478]">ตัวเลขสีเข้มคือโจทย์ที่ผ่านกระบวนการแล้ว ตัวเลขสีส้มยังไม่ถูกนำไปขาย</p></div>
            <Link href="/blueprints" className="text-sm font-bold text-[#c86543]">ดู Blueprint การผลิตโจทย์ →</Link>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <thead><tr className="border-y border-[#8c8c86] bg-[#f8f5ee] text-[#203b4d]"><th className="px-3 py-3">บท</th><th className="px-3 py-3">บทเรียน</th><th className="px-3 py-3">โจทย์ / เป้าหมาย</th><th className="px-3 py-3">หัวข้อย่อย</th><th className="px-3 py-3">ระดับ</th><th className="px-3 py-3">สถานะ</th><th className="px-3 py-3">ทำต่อ</th></tr></thead>
              <tbody>
                {report.units.map((unit) => (
                  <tr key={unit.id} className="border-b border-[#ded9cf] align-top">
                    <td className="px-3 py-4"><b className="text-[#203b4d]">{unit.title}</b><p className="mt-1 text-xs text-[#6d7478]">{unit.group} · P{unit.priority}</p></td>
                    <td className="px-3 py-4">{unit.lesson_present ? `${unit.lesson_sections} หัวข้อ` : unit.intake_lesson_present ? <span className="text-[#c86543]">รอตรวจ</span> : "—"}</td>
                    <td className="px-3 py-4"><b>{unit.question_count}/{unit.target_question_count}</b>{unit.intake_pending_question_count > 0 ? <p className="mt-1 text-xs font-bold text-[#c86543]">+{unit.intake_pending_question_count} รอตรวจ</p> : unit.intake_approved_question_count > 0 && <p className="mt-1 text-xs font-bold text-[#276653]">+{unit.intake_approved_question_count} ผ่านตรวจเคมีแล้ว</p>}<p className="mt-1 text-xs text-[#6d7478]">รวมสายการผลิต {unit.pipeline_question_count}</p></td>
                    <td className="px-3 py-4">{unit.subtopic_count}{unit.intake_pending_subtopic_count > 0 && <p className="mt-1 text-xs text-[#c86543]">รอตรวจ {unit.intake_pending_subtopic_count}</p>}</td>
                    <td className="px-3 py-4">{unit.difficulty_levels.length ? unit.difficulty_levels.join(", ") : "—"}{unit.intake_pending_difficulty_levels.length > 0 && <p className="mt-1 text-xs text-[#c86543]">รอตรวจ {unit.intake_pending_difficulty_levels.join(", ")}</p>}</td>
                    <td className={`px-3 py-4 font-bold ${statusClass[unit.status]}`}>{unit.readiness_score}%<p className="mt-1 text-xs font-normal">{statusLabel[unit.status]}</p></td>
                    <td className="px-3 py-4 text-xs leading-5 text-[#6d7478]">{unit.gaps.length ? unit.gaps.join(" · ") : "พร้อมตรวจคุณภาพเชิงลึก"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="mt-10 border-t border-[#d6d0c5] pt-5 text-sm leading-6 text-[#6d7478]"><b className="text-[#203b4d]">การอ่านคะแนน:</b> {report.scoring.note}</aside>
      </div>
    </main>
  );
}
