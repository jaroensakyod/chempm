import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";
import reportData from "../../../content/unified/system-readiness-report.json";

const report = reportData;
const statusStyle = {
  complete: "bg-emerald-50 text-[#276653] border-emerald-200",
  partial: "bg-amber-50 text-[#8a5a28] border-amber-200",
  missing: "bg-[#f8f5ee] text-[#9a3f2f] border-[#d6d0c5]",
  blocked: "bg-red-50 text-[#9a3f2f] border-red-200",
} as const;
const statusText = { complete: "เสร็จ", partial: "ยังบาง", missing: "ยังไม่มี", blocked: "บล็อกก่อนขาย" } as const;

export default function SystemReadinessPage() {
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">SYSTEM COMPLETENESS</p>
        <div className="mt-4 grid gap-8 border-b border-[#203b4d] pb-9 md:grid-cols-[1fr_360px] md:items-end"><div><h1 className="text-4xl font-extrabold leading-tight text-[#203b4d] sm:text-6xl">ระบบครบแค่ไหน<br />วัดจากหลักฐาน ไม่ใช่ความรู้สึก</h1><p className="mt-5 max-w-2xl text-base leading-8 text-[#5f6a70]">รวมสถานะคลังข้อสอบ ฟีเจอร์ผู้เรียน ภาพประกอบ และด่านก่อนเผยแพร่ไว้ในหน้าเดียว</p></div><div className={`border-l-4 p-5 ${report.summary.publication_blocked ? "border-[#9a3f2f] bg-red-50" : "border-[#276653] bg-emerald-50"}`}><b className={report.summary.publication_blocked ? "text-[#9a3f2f]" : "text-[#276653]"}>{report.summary.publication_blocked ? "ยังไม่อนุญาตให้เปิดขาย" : "ผ่านด่านเผยแพร่"}</b><p className="mt-1 text-sm leading-6 text-[#5f6a70]">{report.summary.publication_blocked ? "ระบบใช้งานและตรวจได้ แต่ต้องปิดทะเบียนสิทธิ์เชิงพาณิชย์ก่อนเผยแพร่" : "ด่านเนื้อหา ระบบ และสิทธิ์ผ่านครบ"}</p></div></div>

        <dl className="grid grid-cols-2 border-b border-[#d6d0c5] sm:grid-cols-4">
          <div className="py-6 sm:border-r sm:px-5 sm:first:pl-0"><dt className="text-xs text-[#6d7478]">ฟีเจอร์ที่เสร็จ</dt><dd className="mt-1 text-3xl font-extrabold text-[#203b4d]">{report.summary.complete_capabilities}/{report.summary.total_capabilities}</dd></div>
          <div className="py-6 sm:border-r sm:px-5"><dt className="text-xs text-[#6d7478]">โจทย์ในระบบ</dt><dd className="mt-1 text-3xl font-extrabold text-[#203b4d]">{report.summary.questions.toLocaleString()}</dd></div>
          <div className="py-6 sm:border-r sm:px-5"><dt className="text-xs text-[#6d7478]">บทที่มีภาพ</dt><dd className="mt-1 text-3xl font-extrabold text-[#203b4d]">{report.summary.visual_units}/{report.summary.units}</dd></div>
          <div className="py-6 sm:pl-5"><dt className="text-xs text-[#6d7478]">ปรนัย 5 ตัวเลือก</dt><dd className="mt-1 text-3xl font-extrabold text-[#203b4d]">{report.summary.five_choice_questions}</dd></div>
        </dl>

        <section className="mt-12"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-[0.16em] text-[#c86543]">CAPABILITY MAP</p><h2 className="mt-2 text-2xl font-extrabold text-[#203b4d]">สิ่งที่ผู้เรียนและผู้สอนใช้ได้จริง</h2></div><Link href="/mock-exam" className="text-sm font-bold text-[#c86543]">ลองฟีเจอร์ล่าสุด: สนามสอบ →</Link></div><div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{report.capabilities.map((item) => <article key={item.id} className="border border-[#d6d0c5] p-5"><div className="flex items-center justify-between gap-3"><span className="text-[10px] font-bold tracking-[0.14em] text-[#6d7478]">{item.group}</span><span className={`border px-2 py-1 text-[10px] font-bold ${statusStyle[item.status as keyof typeof statusStyle]}`}>{statusText[item.status as keyof typeof statusText]}</span></div><h3 className="mt-3 font-bold text-[#203b4d]">{item.label}</h3><p className="mt-2 text-sm leading-6 text-[#6d7478]">{item.evidence}</p></article>)}</div></section>

        <section className="mt-12 bg-[#203b4d] p-6 text-white sm:p-8"><p className="text-xs font-bold tracking-[0.16em] text-[#ddb75f]">NEXT BUILD ORDER</p><h2 className="mt-2 text-2xl font-extrabold">ลำดับปิดงานที่ให้ผลกับคะแนนผู้เรียนมากที่สุด</h2><div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-5">{report.priorities.map((item) => <article key={item.title} className="border-t border-slate-500 pt-4"><b className="text-xs text-[#ddb75f]">{item.priority}</b><h3 className="mt-2 font-bold">{item.title}</h3><p className="mt-2 text-xs leading-5 text-slate-300">{item.reason}</p></article>)}</div></section>

        <section className="mt-12"><p className="text-xs font-bold tracking-[0.16em] text-[#c86543]">CONTENT DEPTH</p><h2 className="mt-2 text-2xl font-extrabold text-[#203b4d]">ความหลากหลายรายบท</h2><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[900px] border-collapse text-left text-sm"><thead><tr className="border-y border-[#203b4d] bg-[#f8f5ee]"><th className="px-3 py-3">บท</th><th className="px-3 py-3">โจทย์</th><th className="px-3 py-3">หัวข้อย่อย</th><th className="px-3 py-3">บันไดครบ 1–5</th><th className="px-3 py-3">รูปแบบคำตอบ</th><th className="px-3 py-3">ภาพ</th><th className="px-3 py-3">สถานะ</th></tr></thead><tbody>{report.units.map((unit) => <tr key={unit.id} className="border-b border-[#ded9cf]"><td className="px-3 py-3 font-bold text-[#203b4d]">{unit.title}</td><td className="px-3 py-3">{unit.question_count}/{unit.target_question_count}</td><td className="px-3 py-3">{unit.subtopic_count}</td><td className="px-3 py-3">{unit.ladder_complete_subtopics}/{unit.subtopic_count}</td><td className="px-3 py-3 text-xs">{unit.response_types.join(" · ")}</td><td className="px-3 py-3">{unit.visual_assets}</td><td className={`px-3 py-3 font-bold ${unit.status === "strong" ? "text-[#276653]" : "text-[#c86543]"}`}>{unit.status === "strong" ? "แน่น" : "เติมความลึก"}</td></tr>)}</tbody></table></div></section>
      </section>
    </main>
  );
}
