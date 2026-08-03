import UnifiedNav from "@/components/UnifiedNav";
import { catalog } from "@/lib/unified-content";

const pipeline = [
  ["01", "นำเข้าและจัดหมวด", "รวมบทเรียน/โจทย์ต้นฉบับ และอัปเดต blueprint แบบ aggregate"],
  ["02", "ตรวจเชิงกลไก", "ตรวจ schema, ตัวเลือก, correct_index, เฉลย และไฟล์ลับ"],
  ["03", "ครูตรวจเคมี", "ตรวจโจทย์ วิธีทำ หน่วย ประจุ สมการ และความเหมาะสมของระดับ"],
  ["04", "สร้างสองฉบับ", "ฉบับนักเรียนและติวเตอร์จาก source เดียว เลขหน้าและ geometry ตรงกัน"],
  ["05", "Render QA", "เรนเดอร์ PDF ทุกหน้า ตรวจล้น ชน ฟอนต์ สูตร ภาพ และเลขหน้า"],
  ["06", "แพ็กสินค้า", "รวม PDF, ตัวอย่าง, manifest และสถานะสิทธิ์เฉพาะรายการที่ผ่าน gate"],
] as const;

export default function StudioPage() {
  return (
    <main className="min-h-screen bg-[#fffefa]">
      <UnifiedNav />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <header className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">CHEM P&apos;M PRODUCTION STUDIO</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#203b4d] sm:text-4xl">สายการผลิตชีทและหนังสือ</h1>
          <p className="mt-4 leading-7 text-slate-600">ระบบนี้รวมคลังเนื้อหา เว็บเรียน ตัวสร้างหนังสือ และตัวตรวจ PDF โดยยังให้ครูเป็นผู้อนุมัติการเผยแพร่</p>
        </header>

        <section className="mt-10 border-y border-slate-200 py-6">
          <dl className="grid gap-5 sm:grid-cols-3">
            <div><dt className="text-sm text-slate-500">บทเรียนพร้อมใช้</dt><dd className="mt-1 text-3xl font-bold text-[#203b4d]">{catalog.counts.lessons}</dd></div>
            <div><dt className="text-sm text-slate-500">โจทย์ต้นฉบับ</dt><dd className="mt-1 text-3xl font-bold text-[#203b4d]">{catalog.counts.original_questions}</dd></div>
            <div><dt className="text-sm text-slate-500">ข้อสอบเก่าที่ใช้วิเคราะห์</dt><dd className="mt-1 text-3xl font-bold text-[#203b4d]">{catalog.counts.historical_objective_questions_analyzed}</dd></div>
          </dl>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-[#203b4d]">ลำดับงาน</h2>
          <ol className="mt-5 space-y-0">
            {pipeline.map(([number, title, description]) => (
              <li key={number} className="grid gap-3 border-t border-slate-200 py-5 sm:grid-cols-[54px_180px_1fr]">
                <span className="text-2xl font-bold text-[#c86543]">{number}</span><b className="text-[#203b4d]">{title}</b><p className="text-sm leading-6 text-slate-600">{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10 bg-[#f8f5ee] p-6">
          <h2 className="text-xl font-bold text-[#203b4d]">คำสั่งหลัก</h2>
          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap text-sm leading-7 text-slate-700">{`npm run import:posn-blueprint -- --source "C:\\Users\\ASUS\\Desktop\\posn"\nnpm run build:catalog\nnpm run validate:unified\nnpm run build:chem-pm-book:html\nnpm run build:chem-pm-book`}</pre>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-[#203b4d]">เงื่อนไขก่อนเผยแพร่</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {catalog.publication_gate.map((gate) => <li key={gate} className="border border-[#ddb75f] px-4 py-3 text-sm font-bold text-[#203b4d]">{gate}</li>)}
          </ul>
        </section>
      </div>
    </main>
  );
}
