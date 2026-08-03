import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";
import planData from "../../../content/unified/access-plans.json";
import qualityData from "../../../content/unified/quality-gate-report.json";

export default function PlansPage() {
  const salesEnabled = planData.sales_enabled && qualityData.summary.publication_ready;
  return (
    <main className="min-h-screen bg-[#fffefa] text-[#202b33]">
      <UnifiedNav />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <header className="max-w-3xl"><p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">FREE / PRO</p><h1 className="mt-3 text-4xl font-extrabold text-[#203b4d] sm:text-5xl">เริ่มฟรี แล้วจ่ายเมื่อระบบช่วยได้จริง</h1><p className="mt-4 leading-7 text-[#6d7478]">Free ใช้วัดระดับและลองคุณภาพได้จริง ส่วน Pro เพิ่มความต่อเนื่อง คลังเต็ม และแผนซ่อมละเอียด โดยยังไม่เปิดรับเงินจนกว่าสิทธิ์และเคมีผ่านการอนุมัติ</p></header>
        <section className="mt-10 grid gap-5 lg:grid-cols-2">
          {planData.plans.map((plan) => <article key={plan.id} className={`border p-7 ${plan.id === "pro" ? "border-[#203b4d] bg-[#f8f5ee]" : "border-[#d6d0c5] bg-white"}`}><div className="flex items-start justify-between gap-5"><div><p className="text-xs font-bold tracking-[0.16em] text-[#c86543]">{plan.label}</p><h2 className="mt-2 text-3xl font-extrabold text-[#203b4d]">{plan.price_monthly === 0 ? "ฟรี" : `฿${plan.price_monthly}/เดือน`}</h2></div><span className={`px-3 py-1 text-xs font-bold ${plan.id === "free" ? "bg-emerald-50 text-[#276653]" : "bg-[#f3e5bd] text-[#6e5417]"}`}>{plan.id === "free" ? "เปิดใช้ได้" : salesEnabled ? "เปิดขาย" : "ยังไม่เปิดรับเงิน"}</span></div><p className="mt-4 text-sm leading-6 text-[#6d7478]">{plan.purpose}</p>{"price_note" in plan && <p className="mt-2 text-xs text-[#9a3f2f]">{plan.price_note}</p>}<ul className="mt-6 border-t border-[#d6d0c5]">{plan.features.map((feature) => <li key={feature} className="border-b border-[#d6d0c5] py-3 text-sm">{feature}</li>)}</ul><div className="mt-6">{plan.id === "free" ? <Link href="/diagnostic" className="inline-block bg-[#203b4d] px-5 py-3 font-bold text-white">เริ่มวัดระดับฟรี</Link> : <span className="inline-block cursor-not-allowed border border-[#9a3f2f] px-5 py-3 font-bold text-[#9a3f2f]">รอเปิดหลังผ่านด่านคุณภาพ</span>}</div></article>)}
        </section>
        {!salesEnabled && <section className="mt-8 border-l-4 border-[#9a3f2f] bg-red-50 p-5"><h2 className="font-bold text-[#9a3f2f]">ระบบตั้งใจไม่ให้เก็บเงินตอนนี้</h2><p className="mt-2 text-sm leading-6 text-[#6d7478]">{planData.sales_block_reason} สถานะปัจจุบัน: สิทธิ์เชิงพาณิชย์ {qualityData.summary.rights_ready_for_commercial_use ? "ผ่าน" : "ยังไม่ผ่าน"} · ครูตรวจเคมีแล้ว {qualityData.summary.chemistry_reviewed + qualityData.summary.intake_chemistry_reviewed} ข้อ</p></section>}
        <section className="mt-10"><h2 className="text-xl font-bold text-[#203b4d]">ความสามารถที่ยังไม่เปิดในรอบนี้</h2><p className="mt-2 text-sm text-[#6d7478]">{planData.future_features.join(" · ")}</p><p className="mt-3 text-xs leading-5 text-[#8a9093]">หลักความเป็นส่วนตัว: {planData.privacy_rule}</p></section>
      </div>
    </main>
  );
}
