"use client";

import { useMemo, useState } from "react";
import UnifiedNav from "@/components/UnifiedNav";
import plan from "../../../content/unified/marketing-plan.json";

type ScenarioKey = keyof typeof plan.scenarios;
const number = new Intl.NumberFormat("th-TH");
const percent = (value: number) => `${Math.round(value * 100)}%`;

export default function MarketingDashboardPage() {
  const [scenarioKey, setScenarioKey] = useState<ScenarioKey>("base");
  const [completed, setCompleted] = useState<string[]>([]);
  const scenario = plan.scenarios[scenarioKey];
  const funnel = useMemo(() => {
    const visits = Math.round(scenario.reach * scenario.visit_rate);
    const leads = Math.round(visits * scenario.lead_rate);
    const activated = Math.round(leads * scenario.activation_rate);
    const waitlist = Math.round(activated * scenario.waitlist_rate);
    const paid = Math.round(waitlist * scenario.paid_rate);
    return [
      { label: "เห็นคอนเทนต์", value: scenario.reach, rate: 1 },
      { label: "เข้า Landing", value: visits, rate: scenario.visit_rate },
      { label: "ให้รายชื่อ", value: leads, rate: scenario.lead_rate },
      { label: "ทำ Diagnostic จบ", value: activated, rate: scenario.activation_rate },
      { label: "เข้า Waitlist", value: waitlist, rate: scenario.waitlist_rate },
      { label: "สมาชิกก่อตั้ง", value: paid, rate: scenario.paid_rate }
    ];
  }, [scenario]);
  const projectedMrr = funnel.at(-1)!.value * 199;
  const sprintProgress = Math.round((completed.length / plan.weekly_sprint.length) * 100);
  const toggleTask = (id: string) => setCompleted((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return (
    <main className="min-h-screen bg-[#f4f0e7] text-[#202b33]">
      <UnifiedNav />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="grid gap-7 border-b-2 border-[#203b4d] pb-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
          <div><p className="text-xs font-extrabold tracking-[0.22em] text-[#c86543]">CHEM P&apos;M · 90-DAY GROWTH CONTROL</p><h1 className="mt-3 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight text-[#203b4d] sm:text-6xl">เปลี่ยน “ทำโจทย์เยอะ”<br />เป็น “รู้ว่าต้องซ่อมตรงไหน”</h1><p className="mt-5 max-w-3xl text-base leading-8 text-[#687077]">{plan.strategy.positioning}</p></div>
          <div className="border-l-4 border-[#c86543] bg-[#fffefa] p-5"><p className="text-xs font-bold tracking-[0.14em] text-[#c86543]">NORTH STAR</p><p className="mt-2 text-lg font-bold leading-7 text-[#203b4d]">{plan.strategy.north_star}</p></div>
        </header>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr_1fr_1.25fr]">
          <article className="bg-[#203b4d] p-5 text-white"><p className="text-xs font-bold tracking-[0.14em] text-[#ddb75f]">สถานะการขาย</p><p className="mt-3 text-2xl font-extrabold">WAITLIST ONLY</p><p className="mt-2 text-xs leading-5 text-slate-300">ยังไม่รับเงินจนกว่าสิทธิ์และการตรวจเคมีผ่าน</p></article>
          <article className="bg-[#fffefa] p-5"><p className="text-xs text-[#687077]">เป้ารายชื่อ 90 วัน</p><p className="mt-2 text-4xl font-extrabold text-[#203b4d]">720</p><p className="mt-1 text-xs font-bold text-[#276653]">ผ่าน Diagnostic ฟรี</p></article>
          <article className="bg-[#fffefa] p-5"><p className="text-xs text-[#687077]">สมาชิกก่อตั้งหลัง gate ผ่าน</p><p className="mt-2 text-4xl font-extrabold text-[#203b4d]">20</p><p className="mt-1 text-xs font-bold text-[#c86543]">Pro ฿199 / เดือน</p></article>
          <article className="bg-[#f3e5bd] p-5"><p className="text-xs font-bold tracking-[0.14em] text-[#6e5417]">ข้อความหลัก</p><p className="mt-2 text-lg font-extrabold leading-7 text-[#203b4d]">“{plan.strategy.promise}”</p></article>
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <article className="bg-[#fffefa] p-5 sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[0.14em] text-[#c86543]">ACQUISITION FUNNEL</p><h2 className="mt-1 text-2xl font-extrabold text-[#203b4d]">แบบจำลองเป้าหมาย 90 วัน</h2></div><label className="text-xs font-bold text-[#687077]">สถานการณ์<select value={scenarioKey} onChange={(event) => setScenarioKey(event.target.value as ScenarioKey)} className="ml-2 border border-[#8c8c86] bg-white px-3 py-2 text-sm text-[#203b4d]">{Object.entries(plan.scenarios).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label></div>
            <div className="mt-7 space-y-3">{funnel.map((step, index) => <div key={step.label} className="grid grid-cols-[110px_1fr_72px] items-center gap-3 text-sm sm:grid-cols-[150px_1fr_90px]"><div><p className="font-bold text-[#203b4d]">{step.label}</p>{index > 0 && <p className="text-[11px] text-[#8a9093]">CVR {percent(step.rate)}</p>}</div><div className="h-8 bg-[#eee8dd]"><div className={`flex h-full items-center justify-end px-2 ${index === 0 ? "bg-[#203b4d]" : index < 3 ? "bg-[#c86543]" : "bg-[#276653]"}`} style={{ width: `${Math.max(7, (step.value / funnel[0].value) * 100)}%` }}><span className="text-[10px] font-bold text-white">{index + 1}</span></div></div><b className="text-right text-lg text-[#203b4d]">{number.format(step.value)}</b></div>)}</div>
            <div className="mt-6 grid gap-3 border-t border-[#d6d0c5] pt-5 sm:grid-cols-3"><div><p className="text-xs text-[#687077]">รายได้ประจำจำลอง</p><b className="mt-1 block text-2xl text-[#203b4d]">฿{number.format(projectedMrr)}</b></div><div><p className="text-xs text-[#687077]">ราคาเป้าหมาย</p><b className="mt-1 block text-2xl text-[#203b4d]">฿199</b></div><div><p className="text-xs text-[#687077]">เงื่อนไข</p><b className="mt-1 block text-sm text-[#9a3f2f]">เริ่มรับเงินหลัง gate ผ่านเท่านั้น</b></div></div>
          </article>

          <article className="bg-[#203b4d] p-5 text-white sm:p-7">
            <p className="text-xs font-bold tracking-[0.14em] text-[#ddb75f]">THIS WEEK</p><div className="mt-1 flex items-end justify-between gap-4"><h2 className="text-2xl font-extrabold">Growth Sprint</h2><b className="text-3xl text-[#ddb75f]">{sprintProgress}%</b></div><div className="mt-4 h-1.5 bg-white/15"><div className="h-full bg-[#ddb75f] transition-all" style={{ width: `${sprintProgress}%` }} /></div>
            <div className="mt-5 space-y-2">{plan.weekly_sprint.map((task) => { const checked = completed.includes(task.id); return <label key={task.id} className={`flex cursor-pointer gap-3 border p-3 transition ${checked ? "border-[#276653] bg-[#276653]/20" : "border-white/15 hover:border-white/40"}`}><input type="checkbox" checked={checked} onChange={() => toggleTask(task.id)} className="mt-1 size-4 accent-[#ddb75f]" /><span className="min-w-0 flex-1"><span className={`block text-sm font-bold leading-5 ${checked ? "line-through opacity-60" : ""}`}>{task.label}</span><span className="mt-1 block text-[11px] text-slate-400">{task.owner}</span></span><span className={`h-fit px-2 py-1 text-[10px] font-bold ${task.priority === "P0" ? "bg-[#c86543]" : "bg-white/10"}`}>{task.priority}</span></label>; })}</div>
          </article>
        </section>

        <section className="mt-8"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-[0.14em] text-[#c86543]">90-DAY ROADMAP</p><h2 className="mt-1 text-3xl font-extrabold text-[#203b4d]">แผนจากศูนย์สู่ Founding Launch</h2></div><p className="max-w-md text-sm leading-6 text-[#687077]">Organic พิสูจน์ข้อความก่อน → Beta พิสูจน์ผลลัพธ์ → จ่ายเงินหลังคุณภาพผ่าน</p></div><div className="mt-6 grid gap-px bg-[#d6d0c5] lg:grid-cols-4">{plan.roadmap.map((phase) => <article key={phase.phase} className="bg-[#fffefa] p-5 sm:p-6"><div className="flex items-center justify-between"><b className="text-4xl text-[#ddb75f]">{phase.phase}</b><span className="text-xs font-bold text-[#c86543]">{phase.weeks}</span></div><h3 className="mt-5 text-xl font-extrabold text-[#203b4d]">{phase.title}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-[#687077]">{phase.goal}</p><ul className="mt-5 space-y-2 border-t border-[#d6d0c5] pt-4">{phase.actions.map((action) => <li key={action} className="flex gap-2 text-xs leading-5"><span className="font-bold text-[#c86543]">→</span>{action}</li>)}</ul></article>)}</div></section>

        <section className="mt-8 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <article className="bg-[#fffefa] p-5 sm:p-7"><p className="text-xs font-bold tracking-[0.14em] text-[#c86543]">CHANNEL MIX</p><h2 className="mt-1 text-2xl font-extrabold text-[#203b4d]">แบ่งแรงผลิต ไม่ใช่แค่งบโฆษณา</h2><div className="mt-6 space-y-5">{plan.channels.map((channel) => <div key={channel.name}><div className="flex items-end justify-between gap-4"><div><b className="text-sm text-[#203b4d]">{channel.name}</b><p className="mt-1 text-xs text-[#687077]">{channel.cadence} · {channel.job}</p></div><b className="text-xl text-[#c86543]">{channel.share}%</b></div><div className="mt-2 h-2 bg-[#eee8dd]"><div className="h-full bg-[#203b4d]" style={{ width: `${channel.share}%` }} /></div></div>)}</div></article>
          <article className="bg-[#f3e5bd] p-5 sm:p-7"><p className="text-xs font-bold tracking-[0.14em] text-[#6e5417]">CONTENT SYSTEM</p><h2 className="mt-1 text-2xl font-extrabold text-[#203b4d]">ทุกชิ้นต้องพาไป Diagnostic</h2><div className="mt-6 grid gap-4 sm:grid-cols-2">{plan.content_pillars.map((pillar) => <div key={pillar.name} className="border-t-4 border-[#203b4d] bg-[#fffefa]/75 p-4"><div className="flex justify-between gap-3"><h3 className="font-extrabold text-[#203b4d]">{pillar.name}</h3><b className="text-[#c86543]">{pillar.ratio}%</b></div><ul className="mt-3 space-y-1 text-xs leading-5 text-[#687077]">{pillar.examples.map((example) => <li key={example}>— {example}</li>)}</ul></div>)}</div></article>
        </section>

        <section className="mt-8 bg-[#fffefa] p-5 sm:p-7"><p className="text-xs font-bold tracking-[0.14em] text-[#c86543]">KPI SCORECARD</p><div className="mt-5 grid gap-px bg-[#d6d0c5] sm:grid-cols-2 xl:grid-cols-6">{plan.kpis.map((kpi) => <article key={kpi.id} className="bg-[#fffefa] p-4"><p className="text-xs font-bold text-[#687077]">{kpi.label}</p><p className="mt-3 text-3xl font-extrabold text-[#203b4d]">{number.format(kpi.target)}</p><p className="text-[11px] font-bold text-[#c86543]">{kpi.unit}</p><p className="mt-3 text-[11px] leading-4 text-[#8a9093]">{kpi.note}</p></article>)}</div></section>
        <footer className="mt-8 border-t border-[#8c8c86] py-6 text-xs leading-5 text-[#687077]">ตัวเลขในหน้านี้เป็นเป้าหมายวางแผน ไม่ใช่ผลลัพธ์จริง เมื่อเชื่อม analytics แล้วควรแทนค่าปัจจุบันและทบทวนทุกวันจันทร์</footer>
      </div>
    </main>
  );
}
