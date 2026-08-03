import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";
import reportData from "../../../content/unified/product-readiness-report.json";

type ProductRow = {
  id: string;
  scope: "per_unit" | "track";
  evaluation_basis: string;
  selected_unit: { id: string; title: string } | null;
  label: string;
  tier: "free" | "low_ticket" | "core_product" | "premium";
  purpose: string;
  track: string;
  requirements: {
    question_count: number;
    lesson_units: number;
    topic_breadth: number;
    numeric_count: number;
    multiple_choice_count?: number;
  };
  format: { solutions: string; writing_space: string; time_minutes?: number };
  available: { questions: number; staged_questions: number; lesson_units: number; topic_breadth: number; numeric_questions: number };
  content_ready: boolean;
  publication_ready: boolean;
  content_gaps: string[];
  publication_gaps: string[];
  suggested_units: Array<{ id: string; title: string; questions: number; readiness: number }>;
};

type ProductReport = {
  summary: { preset_count: number; content_ready: number; needs_more_content: number; publication_ready: number };
  presets: ProductRow[];
};

const report = reportData as ProductReport;
const tierLabel = {
  free: "แจกฟรี",
  low_ticket: "เริ่มต้น",
  core_product: "สินค้าหลัก",
  premium: "เนื้อหาเต็ม",
} as const;

export default function ProductsPage() {
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <header className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">PHASE 3 · PRODUCT PRESETS</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#203b4d] sm:text-4xl">คลังเดียว แตกเป็นสินค้าได้หลายระดับ</h1>
          <p className="mt-4 leading-7 text-[#6d7478]">
            ทุกชุดกำหนดจำนวนข้อ ความกว้างของเนื้อหา พื้นที่เขียน รูปแบบเฉลย และเส้นทางสอบไว้ล่วงหน้า
            จึงไม่ต้องออกแบบผลิตภัณฑ์ใหม่จากศูนย์ทุกครั้ง
          </p>
        </header>

        <dl className="mt-10 grid gap-4 border-y border-[#d6d0c5] py-6 sm:grid-cols-4">
          <div><dt className="text-xs text-[#6d7478]">รูปแบบทั้งหมด</dt><dd className="mt-1 text-3xl font-bold text-[#203b4d]">{report.summary.preset_count}</dd></div>
          <div><dt className="text-xs text-[#6d7478]">โครงเนื้อหาทำได้แล้ว</dt><dd className="mt-1 text-3xl font-bold text-[#276653]">{report.summary.content_ready}</dd></div>
          <div><dt className="text-xs text-[#6d7478]">ต้องเติมเนื้อหา</dt><dd className="mt-1 text-3xl font-bold text-[#c86543]">{report.summary.needs_more_content}</dd></div>
          <div><dt className="text-xs text-[#6d7478]">พร้อมเผยแพร่จริง</dt><dd className="mt-1 text-3xl font-bold text-[#9a3f2f]">{report.summary.publication_ready}</dd></div>
        </dl>

        <section className="mt-12">
          <div className="border-t border-[#8c8c86]">
            {report.presets.map((preset, index) => (
              <article key={preset.id} className="grid gap-5 border-b border-[#d6d0c5] py-7 lg:grid-cols-[54px_1.05fr_0.9fr_1fr]">
                <div className="text-sm font-bold text-[#c86543]">{String(index + 1).padStart(2, "0")}</div>
                <div>
                  <p className="text-xs font-bold tracking-[0.12em] text-[#6d7478]">{tierLabel[preset.tier]} · {preset.track}</p>
                  <h2 className="mt-1 text-xl font-bold text-[#203b4d]">{preset.label}</h2>
                  <p className="mt-2 text-sm leading-6 text-[#6d7478]">{preset.purpose}</p>
                </div>
                <div className="text-sm leading-6">
                  <p><b className="text-[#203b4d]">ต้องใช้</b> {preset.requirements.question_count} ข้อ · {preset.requirements.topic_breadth} หัวข้อ</p>
                  <p><b className="text-[#203b4d]">เกณฑ์นับ</b> {preset.scope === "per_unit" ? "ภายในบทเดียว" : "รวมทั้งเส้นทาง"}</p>
                  {preset.selected_unit && <p><b className="text-[#203b4d]">บทที่ใกล้พร้อมสุด</b> {preset.selected_unit.title}</p>}
                  <p><b className="text-[#203b4d]">มีผ่านตรวจ</b> {preset.available.questions} ข้อ · {preset.available.topic_breadth} {preset.scope === "per_unit" ? "หัวข้อย่อย" : "บท"}</p>
                  {preset.available.staged_questions > 0 && <p className="text-[#c86543]"><b>รอตรวจ</b> +{preset.available.staged_questions} ข้อ</p>}
                  {preset.requirements.numeric_count > 0 && <p><b className="text-[#203b4d]">ระบายตัวเลข</b> {preset.available.numeric_questions}/{preset.requirements.numeric_count}</p>}
                  {preset.format.time_minutes && <p><b className="text-[#203b4d]">เวลา</b> {preset.format.time_minutes} นาที</p>}
                </div>
                <div>
                  <p className={`font-bold ${preset.content_ready ? "text-[#276653]" : "text-[#c86543]"}`}>
                    {preset.content_ready ? "โครงเนื้อหาพร้อมสร้างฉบับร่าง" : "ต้องเติมก่อนสร้าง"}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#9a3f2f]">{preset.publication_ready ? "พร้อมเผยแพร่" : "ยังล็อกการเผยแพร่"}</p>
                  <p className="mt-2 text-xs leading-5 text-[#6d7478]">
                    {(preset.content_gaps.length ? preset.content_gaps : preset.publication_gaps.slice(0, 2)).join(" · ")}
                  </p>
                  {preset.suggested_units[0] && <p className="mt-2 text-xs text-[#6d7478]">เริ่มจาก: {preset.suggested_units[0].title} ({preset.suggested_units[0].questions} ข้อ)</p>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/product-builder" className="bg-[#203b4d] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#162f3f]">สร้างแพ็ก Student/Tutor/ZIP</Link>
          <Link href="/sheet-builder" className="border border-[#203b4d] px-5 py-3 text-sm font-bold text-[#203b4d] transition hover:bg-[#f8f5ee]">จัดชุดโจทย์บนจอ</Link>
          <Link href="/content-builder" className="border border-[#203b4d] px-5 py-3 text-sm font-bold text-[#203b4d] transition hover:bg-[#f8f5ee]">สร้างชีทเนื้อหา</Link>
          <Link href="/quality-gate" className="px-5 py-3 text-sm font-bold text-[#c86543]">ดูสิ่งที่ยังล็อกการเผยแพร่ →</Link>
        </div>
      </div>
    </main>
  );
}
