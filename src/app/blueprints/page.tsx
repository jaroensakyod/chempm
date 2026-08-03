import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";
import reportData from "../../../content/unified/question-blueprint-report.json";

type CountMap = Record<string, number>;
type Blueprint = {
  unit_id: string;
  title: string;
  unit_title: string;
  target_questions: number;
  copyright_policy: string;
  progress: { verified_questions: number; staged_questions: number; pipeline_questions: number; remaining_to_target: number; pipeline_percent: number };
  subtopic_quotas: Array<{ id: string; label: string; target: number }>;
  quota_progress: Array<{ id: string; label: string; target: number; actual: number; remaining: number }>;
  difficulty_quotas: Array<{ difficulty: number; target: number }>;
  response_type_quotas: Array<{ response_type: string; target: number }>;
  batch_plan: Array<{ batch: number; range: string; purpose: string; status: string }>;
  actual: { staged_difficulties: CountMap; staged_response_types: CountMap; staged_subtopics: CountMap };
  self_review_summary: { passed_first_review: number; numeric_checks_passed: number; numeric_checks_total: number; exact_duplicate_groups: number; near_duplicate_candidates: number; distribution_pass: boolean; first_pass_complete: boolean; owner_approval_required: boolean } | null;
};

const report = reportData as unknown as { policy: string; blueprints: Blueprint[] };
const responseLabel: Record<string, string> = { multiple_choice: "ปรนัย", numeric: "ระบายตัวเลข", short_answer: "ตอบสั้น", written_solution: "แสดงวิธีทำ" };
const statusLabel: Record<string, string> = { created: "สร้างแล้ว", in_progress: "กำลังทำ", planned: "รอทำ" };

export default function BlueprintsPage() {
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <header className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">QUESTION BLUEPRINT</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#203b4d] sm:text-4xl">แผนผลิตโจทย์แบบครบจริง ไม่ใช่ครบแค่จำนวน</h1>
          <p className="mt-4 leading-7 text-[#6d7478]">กำหนดโควตาหัวข้อย่อย ระดับความยาก และรูปแบบคำตอบก่อนเขียน เพื่อป้องกันคลังใหญ่แต่ซ้ำแนวเดิม</p>
        </header>

        <section className="mt-10 border-y border-[#8c8c86] py-6">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.12em] text-[#c86543]">CODEX FIRST-PASS REVIEW</p><h2 className="mt-2 text-xl font-bold text-[#203b4d]">ตรวจรอบแรกตาม Blueprint</h2></div><b className="text-3xl text-[#276653]">{report.blueprints.reduce((sum, row) => sum + (row.self_review_summary?.passed_first_review ?? 0), 0)}/{report.blueprints.reduce((sum, row) => sum + row.target_questions, 0)}</b></div>
          <p className="mt-3 text-xs leading-5 text-[#6d7478]">เป็นการตรวจโครงสร้าง เหตุผล และการคำนวณรอบแรก ยังต้องให้เจ้าของยืนยันสิทธิ์และอนุมัติก่อนเผยแพร่</p>
        </section>

        {report.blueprints.map((blueprint) => (
          <article key={blueprint.unit_id} className="mt-10">
            <div className="border-y border-[#8c8c86] py-6">
              <p className="text-xs font-bold tracking-[0.12em] text-[#c86543]">{blueprint.unit_title}</p>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-4"><h2 className="text-2xl font-bold text-[#203b4d]">{blueprint.title}</h2><b className="text-3xl text-[#203b4d]">{blueprint.progress.pipeline_questions}/{blueprint.target_questions}</b></div>
              <div className="mt-4 h-2 overflow-hidden bg-[#e7e2d9]"><div className="h-full bg-[#c86543]" style={{ width: `${Math.min(100, blueprint.progress.pipeline_percent)}%` }} /></div>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm"><span>ผ่านตรวจ <b>{blueprint.progress.verified_questions}</b></span><span className="text-[#c86543]">รอครูตรวจ <b>{blueprint.progress.staged_questions}</b></span><span>เหลืออีก <b>{blueprint.progress.remaining_to_target}</b></span></div>
              {blueprint.self_review_summary && <div className="mt-4 grid gap-2 border-t border-[#d6d0c5] pt-4 text-xs sm:grid-cols-4"><span>Codex review <b>{blueprint.self_review_summary.passed_first_review}/{blueprint.target_questions}</b></span><span>ตรวจเลข <b>{blueprint.self_review_summary.numeric_checks_passed}/{blueprint.self_review_summary.numeric_checks_total}</b></span><span>ซ้ำตรง <b>{blueprint.self_review_summary.exact_duplicate_groups}</b></span><span>โควตา <b>{blueprint.self_review_summary.distribution_pass ? "ผ่าน" : "ไม่ผ่าน"}</b></span></div>}
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
              <section><h3 className="font-bold text-[#203b4d]">โควตาหัวข้อย่อย 120 ข้อ</h3><p className="mt-1 text-xs text-[#6d7478]">จำนวนที่สร้างแล้ว / เป้าหมาย</p><div className="mt-3 border-t border-[#d6d0c5]">{blueprint.quota_progress.map((row) => <div key={row.id} className="flex justify-between gap-4 border-b border-[#d6d0c5] py-2.5 text-sm"><span>{row.label}</span><span><b className={row.actual >= row.target ? "text-[#276653]" : "text-[#203b4d]"}>{row.actual}</b> / {row.target}</span></div>)}</div></section>
              <div className="space-y-8">
                <section><h3 className="font-bold text-[#203b4d]">ระดับความยาก</h3><div className="mt-3 border-t border-[#d6d0c5]">{blueprint.difficulty_quotas.map((row) => <div key={row.difficulty} className="flex justify-between border-b border-[#d6d0c5] py-2.5 text-sm"><span>ระดับ {row.difficulty}</span><span><b>{blueprint.actual.staged_difficulties[String(row.difficulty)] ?? 0}</b> / {row.target}</span></div>)}</div></section>
                <section><h3 className="font-bold text-[#203b4d]">รูปแบบคำตอบ</h3><div className="mt-3 border-t border-[#d6d0c5]">{blueprint.response_type_quotas.map((row) => <div key={row.response_type} className="flex justify-between border-b border-[#d6d0c5] py-2.5 text-sm"><span>{responseLabel[row.response_type] ?? row.response_type}</span><span><b>{blueprint.actual.staged_response_types[row.response_type] ?? 0}</b> / {row.target}</span></div>)}</div></section>
              </div>
            </div>

            <section className="mt-10"><h3 className="font-bold text-[#203b4d]">แผนแบ่งชุดการผลิต</h3><div className="mt-3 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-y border-[#8c8c86] bg-[#f8f5ee]"><th className="px-3 py-3">ชุด</th><th className="px-3 py-3">เลขข้อ</th><th className="px-3 py-3">เป้าหมาย</th><th className="px-3 py-3">สถานะ</th></tr></thead><tbody>{blueprint.batch_plan.map((row) => <tr key={row.batch} className="border-b border-[#d6d0c5]"><td className="px-3 py-3 font-bold">{row.batch}</td><td className="px-3 py-3">{row.range}</td><td className="px-3 py-3">{row.purpose}</td><td className={`px-3 py-3 font-bold ${row.status === "created" ? "text-[#276653]" : "text-[#6d7478]"}`}>{statusLabel[row.status] ?? row.status}</td></tr>)}</tbody></table></div></section>

            <aside className="mt-8 border-l-4 border-[#ddb75f] bg-[#f8f5ee] px-5 py-4 text-sm leading-6 text-[#6d7478]"><b className="text-[#203b4d]">สิทธิ์และคุณภาพ:</b> {blueprint.copyright_policy} {report.policy}</aside>
          </article>
        ))}

        <div className="mt-10 flex gap-4"><Link href="/review-queue" className="bg-[#203b4d] px-5 py-3 text-sm font-bold text-white">ตรวจโจทย์ {report.blueprints.reduce((sum, row) => sum + row.progress.staged_questions, 0)} ข้อ</Link><Link href="/coverage" className="px-5 py-3 text-sm font-bold text-[#c86543]">กลับแผนที่คลัง →</Link></div>
      </div>
    </main>
  );
}
