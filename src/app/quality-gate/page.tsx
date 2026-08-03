import UnifiedNav from "@/components/UnifiedNav";
import reportData from "../../../content/unified/quality-gate-report.json";

type Gate = {
  id: string;
  label: string;
  status: "pass" | "review" | "blocked";
  passed: number;
  total: number;
};

type RightsSource = {
  id: string;
  label: string;
  content_kind: string;
  provenance: string;
  rights_status: string;
  commercial_use: boolean;
  note: string;
};

type QualityReport = {
  generated_at: string;
  policy: { note: string };
  summary: {
    source_question_rows: number;
    unique_question_stems: number;
    question_files: number;
    lesson_files: number;
    intake_batches: number;
    intake_questions: number;
    intake_lesson_drafts: number;
    intake_chemistry_reviewed: number;
    intake_chemistry_pending: number;
    intake_ai_first_pass_reviewed: number;
    automatic_pass: number;
    automatic_blocked: number;
    exact_duplicate_groups: number;
    near_duplicate_candidates: number;
    chemistry_reviewed: number;
    chemistry_pending: number;
    rights_ready_for_commercial_use: boolean;
    publication_ready: boolean;
  };
  gates: Gate[];
  rights_sources: RightsSource[];
  files: Array<{ file: string; question_count: number; blocking_issues: number; warnings: number }>;
  issue_counts: Record<string, number>;
  warning_examples: Array<{ code: string; message: string; where: string }>;
  intake: Array<{ file: string; id: string; title: string; status: string; question_count: number; commercial_use_confirmed: boolean }>;
  intake_lessons: Array<{ file: string; lesson_id: string; title: string; status: string; characters: number; sections: number; chemistry_reviewed: boolean; commercial_use_confirmed: boolean }>;
};

const report = reportData as QualityReport;
const gateStyle = {
  pass: { label: "ผ่านอัตโนมัติ", className: "text-[#276653]", mark: "ผ่าน" },
  review: { label: "ต้องตัดสินใจ", className: "text-[#9a6628]", mark: "ตรวจ" },
  blocked: { label: "ยังไม่ปล่อย", className: "text-[#9a3f2f]", mark: "ล็อก" },
} as const;

export default function QualityGatePage() {
  const filesNeedingAttention = report.files.filter((file) => file.blocking_issues || file.warnings);
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <header className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">PHASE 2 · INTAKE &amp; QUALITY PIPELINE</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#203b4d] sm:text-4xl">ประตูควบคุมก่อนเนื้อหาออกสู่ผู้เรียน</h1>
          <p className="mt-4 leading-7 text-[#6d7478]">
            แยกให้ชัดระหว่าง “ไฟล์เปิดได้” “โจทย์ผ่านกติกา” “ครูตรวจเคมีแล้ว” และ “ใช้ขายได้”
            ของใหม่จะยังไม่ถูกนับเป็นสินค้าพร้อมเผยแพร่จนกว่าจะผ่านทุกด่าน
          </p>
        </header>

        <section className="mt-10 border-y border-[#d6d0c5]">
          {report.gates.map((gate, index) => {
            const style = gateStyle[gate.status];
            return (
              <article key={gate.id} className="grid gap-2 border-b border-[#ded9cf] py-5 last:border-b-0 sm:grid-cols-[48px_1fr_170px] sm:items-center">
                <span className="text-sm font-bold text-[#c86543]">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h2 className="font-bold text-[#203b4d]">{gate.label}</h2>
                  <p className="mt-1 text-sm text-[#6d7478]">{gate.passed}/{gate.total} รายการ</p>
                </div>
                <p className={`font-bold ${style.className}`}><span className="mr-3 inline-block min-w-12 border border-current px-2 py-1 text-center text-xs">{style.mark}</span>{style.label}</p>
              </article>
            );
          })}
        </section>

        <dl className="mt-10 grid gap-x-8 gap-y-5 sm:grid-cols-3">
          <div className="border-t-2 border-[#203b4d] pt-3"><dt className="text-xs text-[#6d7478]">โจทย์ในคลัง</dt><dd className="mt-1 text-3xl font-bold text-[#203b4d]">{report.summary.source_question_rows}</dd></div>
          <div className="border-t-2 border-[#276653] pt-3"><dt className="text-xs text-[#6d7478]">ผ่านกติกาอัตโนมัติ</dt><dd className="mt-1 text-3xl font-bold text-[#276653]">{report.summary.automatic_pass}</dd></div>
          <div className="border-t-2 border-[#c86543] pt-3"><dt className="text-xs text-[#6d7478]">Codex ตรวจรอบแรก</dt><dd className="mt-1 text-3xl font-bold text-[#c86543]">{report.summary.intake_ai_first_pass_reviewed}</dd></div>
          <div className="border-t-2 border-[#9a3f2f] pt-3"><dt className="text-xs text-[#6d7478]">รอครูตรวจเคมี</dt><dd className="mt-1 text-3xl font-bold text-[#9a3f2f]">{report.summary.chemistry_pending}</dd></div>
          <div className="border-t border-[#d6d0c5] pt-3"><dt className="text-xs text-[#6d7478]">โจทย์ซ้ำตรงตัว</dt><dd className="mt-1 text-xl font-bold text-[#203b4d]">{report.summary.exact_duplicate_groups} กลุ่ม</dd></div>
          <div className="border-t border-[#d6d0c5] pt-3"><dt className="text-xs text-[#6d7478]">คู่คล้ายที่ควรตรวจ</dt><dd className="mt-1 text-xl font-bold text-[#203b4d]">{report.summary.near_duplicate_candidates} คู่</dd></div>
          <div className="border-t border-[#d6d0c5] pt-3"><dt className="text-xs text-[#6d7478]">คำเตือนคุณภาพเฉลย</dt><dd className="mt-1 text-xl font-bold text-[#9a6628]">{report.issue_counts.thin_reasoning ?? 0} จุด</dd></div>
        </dl>

        <section className="mt-10 border-l-4 border-[#ddb75f] bg-[#f8f5ee] px-5 py-4">
          <h2 className="font-bold text-[#203b4d]">ห้องพักของใหม่</h2>
          <p className="mt-1 text-sm leading-6 text-[#6d7478]">
            มี {report.summary.intake_batches} ชุด รวม {report.summary.intake_questions} ข้อ และบทเรียนใหม่ {report.summary.intake_lesson_drafts} บท ยังไม่ปนกับคลังหลัก
          </p>
          {report.intake.map((batch) => (
            <p key={batch.id} className="mt-2 text-sm text-[#203b4d]">
              <b>{batch.title}</b> · {batch.question_count} ข้อ · {batch.status} · {batch.commercial_use_confirmed ? "ยืนยันสิทธิ์แล้ว" : "รอยืนยันสิทธิ์"}
            </p>
          ))}
          {report.intake_lessons.map((lesson) => (
            <p key={lesson.lesson_id} className="mt-2 text-sm text-[#203b4d]">
              <b>{lesson.title}</b> · {lesson.sections} หัวข้อ · {lesson.status} · {lesson.chemistry_reviewed ? "ผ่านครูตรวจแล้ว" : "รอครูตรวจ"}
            </p>
          ))}
        </section>

        <section className="mt-14">
          <div className="max-w-3xl">
            <h2 className="text-xl font-bold text-[#203b4d]">ทะเบียนสิทธิ์และแหล่งที่มา</h2>
            <p className="mt-2 text-sm leading-6 text-[#6d7478]">ระบบตั้งค่าแบบระมัดระวัง: ถ้ายังไม่มีหลักฐานยืนยัน จะล็อกการขายไว้ก่อนโดยไม่ลบหรือแก้ต้นฉบับ</p>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead><tr className="border-y border-[#8c8c86] bg-[#f8f5ee] text-[#203b4d]"><th className="px-3 py-3">แหล่งข้อมูล</th><th className="px-3 py-3">ประเภท</th><th className="px-3 py-3">สถานะสิทธิ์</th><th className="px-3 py-3">ใช้ขาย</th><th className="px-3 py-3">สิ่งที่ต้องทำ</th></tr></thead>
              <tbody>
                {report.rights_sources.map((source) => (
                  <tr key={source.id} className="border-b border-[#ded9cf] align-top">
                    <td className="px-3 py-4 font-bold text-[#203b4d]">{source.label}</td>
                    <td className="px-3 py-4 text-[#6d7478]">{source.content_kind}</td>
                    <td className="px-3 py-4 text-[#6d7478]">{source.rights_status}</td>
                    <td className={`px-3 py-4 font-bold ${source.commercial_use ? "text-[#276653]" : "text-[#9a3f2f]"}`}>{source.commercial_use ? "ได้" : "ยังไม่ได้"}</td>
                    <td className="max-w-md px-3 py-4 text-xs leading-5 text-[#6d7478]">{source.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-xl font-bold text-[#203b4d]">คิวที่ควรตรวจต่อ</h2>
          <div className="mt-4 border-t border-[#d6d0c5]">
            {filesNeedingAttention.length ? filesNeedingAttention.map((file) => (
              <div key={file.file} className="grid gap-2 border-b border-[#ded9cf] py-4 text-sm sm:grid-cols-[1fr_130px_130px]">
                <b className="text-[#203b4d]">{file.file}</b>
                <span className="text-[#9a3f2f]">จุดบล็อก {file.blocking_issues}</span>
                <span className="text-[#9a6628]">คำเตือน {file.warnings}</span>
              </div>
            )) : <p className="border-b border-[#ded9cf] py-5 text-sm text-[#276653]">ไม่มีไฟล์ที่ติด blocking issue จากตัวตรวจอัตโนมัติ</p>}
          </div>
          {report.warning_examples.length > 0 && (
            <aside className="mt-6 border-l-4 border-[#ddb75f] bg-[#f8f5ee] px-5 py-4 text-sm leading-6 text-[#6d7478]">
              <b className="text-[#203b4d]">งานตรวจรอบแรก:</b> เปิดเฉลยที่ถูกติดธงว่าอาจอธิบายเหตุผลบางเกินไป แล้วให้ครูตัดสินทีละข้อ
              ตัวอย่างแรกอยู่ที่ {report.warning_examples[0].where}
            </aside>
          )}
        </section>

        <aside className="mt-10 border-t border-[#8c8c86] pt-5 text-sm leading-6 text-[#6d7478]">
          <b className="text-[#203b4d]">หลักของระบบ:</b> {report.policy.note}
        </aside>
      </div>
    </main>
  );
}
