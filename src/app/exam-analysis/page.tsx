import UnifiedNav from "@/components/UnifiedNav";
import { historicalBlueprint, topHistoricalTopics } from "@/lib/unified-content";

export default function ExamAnalysisPage() {
  const topTopics = topHistoricalTopics(10);
  const max = Math.max(...topTopics.map(([, count]) => count));

  return (
    <main className="min-h-screen bg-[#fffefa]">
      <UnifiedNav />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <header className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">INTERNAL BLUEPRINT</p>
          <h1 className="mt-3 text-3xl font-extrabold text-[#203b4d] sm:text-4xl">แผนที่แนวข้อสอบย้อนหลัง 8 ปี</h1>
          <p className="mt-4 leading-7 text-slate-600">
            หน้านี้แสดงเฉพาะจำนวนและหมวดทักษะ เพื่อใช้วางบทและแต่งโจทย์ใหม่ ไม่มีข้อความโจทย์ ตัวเลือก ภาพสแกน หรือหน้า PDF ของข้อสอบเก่า
          </p>
        </header>

        <section className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <h2 className="text-xl font-bold text-[#203b4d]">น้ำหนักหัวข้อรวม</h2>
            <div className="mt-5 space-y-4">
              {topTopics.map(([topic, count]) => (
                <div key={topic}>
                  <div className="flex items-end justify-between gap-4 text-sm"><span>{topic}</span><b>{count}</b></div>
                  <div className="mt-1 h-2 bg-[#f1ece2]"><div className="h-full bg-[#c86543]" style={{ width: `${Math.max(2, (count / max) * 100)}%` }} /></div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#203b4d]">แยกตามปี</h2>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead><tr className="border-b-2 border-[#203b4d] text-[#203b4d]"><th className="py-3 pr-4">ปี</th><th className="py-3 pr-4">ปรนัย</th><th className="py-3 pr-4">แถวอัตนัย</th><th className="py-3">หัวข้อเด่น</th></tr></thead>
                <tbody>
                  {historicalBlueprint.years.map((year) => {
                    const lead = Object.entries(year.topics).sort((a, b) => b[1] - a[1]).slice(0, 3);
                    return <tr key={year.year} className="border-b border-slate-200 align-top"><td className="py-4 pr-4 font-bold">{year.buddhist_year}</td><td className="py-4 pr-4">{year.objective_questions}</td><td className="py-4 pr-4">{year.subjective_rows}</td><td className="py-4 text-slate-600">{lead.map(([name, count]) => `${name} (${count})`).join(" · ")}</td></tr>;
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <aside className="mt-12 border-l-4 border-[#ddb75f] bg-[#f8f5ee] px-5 py-4 text-sm leading-7 text-slate-700">
          <b className="text-[#203b4d]">วิธีใช้ข้อมูลนี้:</b> เลือกทักษะและระดับความยากจากสัดส่วนจริง แล้วเขียนสถานการณ์ ตัวเลข ตัวเลือก และภาพใหม่ทั้งหมด จากนั้นให้ครูตรวจเคมีก่อนเข้าคลังหลัก
        </aside>
      </div>
    </main>
  );
}
