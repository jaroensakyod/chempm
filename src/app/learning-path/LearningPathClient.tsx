"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { loadMastery, syncMastery, type MasteryStore, type MasterySyncStatus } from "@/lib/local-mastery";

type Unit = { id: string; title: string; order: number; lessonId: string; prerequisites: string[]; repair: string };

export default function LearningPathClient({ units, threshold, minimumAttempts }: { units: Unit[]; threshold: number; minimumAttempts: number }) {
  const [store, setStore] = useState<MasteryStore>({ schemaVersion: 1, attempts: [] });
  const [syncStatus, setSyncStatus] = useState<MasterySyncStatus>("local");
  const [syncMessage, setSyncMessage] = useState("กำลังตรวจการเชื่อมต่อบัญชี");
  useEffect(() => {
    const refresh = () => setStore(loadMastery());
    const updateSyncStatus = (event: Event) => setSyncStatus((event as CustomEvent<MasterySyncStatus>).detail);
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("chem-pm-mastery-updated", refresh);
    window.addEventListener("chem-pm-mastery-sync", updateSyncStatus);
    void syncMastery().then((result) => { setStore(result.store); setSyncStatus(result.status); setSyncMessage(result.message); });
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("chem-pm-mastery-updated", refresh);
      window.removeEventListener("chem-pm-mastery-sync", updateSyncStatus);
    };
  }, []);
  const rows = useMemo(() => units.map((unit) => {
    const attempts = store.attempts.filter((attempt) => attempt.unitId === unit.id).slice(-50);
    const correct = attempts.filter((attempt) => attempt.correct).length;
    const pct = attempts.length ? Math.round(correct * 100 / attempts.length) : null;
    const mastered = attempts.length >= minimumAttempts && (pct ?? 0) >= threshold;
    const status = mastered ? "mastered" : attempts.length >= 2 && (pct ?? 0) < threshold ? "repair" : attempts.length ? "building" : "untested";
    return { ...unit, attempts: attempts.length, correct, pct, mastered, status };
  }), [minimumAttempts, store.attempts, threshold, units]);
  const recommended = rows.find((row) => row.status === "repair") ?? rows.find((row) => !row.mastered);
  const unitTitle = new Map(units.map((unit) => [unit.id, unit.title]));
  const masteredCount = rows.filter((row) => row.mastered).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <header className="grid gap-8 lg:grid-cols-[1fr_280px] lg:items-end">
        <div><p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">PERSONAL LEARNING PATH</p><h1 className="mt-3 text-4xl font-extrabold text-[#203b4d] sm:text-5xl">แผนเรียนที่เริ่มจากจุดอ่อนจริง</h1><p className="mt-4 max-w-3xl leading-7 text-[#6d7478]">เกณฑ์ผ่านบทคืออย่างน้อย {threshold}% จาก {minimumAttempts} ครั้ง ระบบใช้ผลวัดระดับและการฝึกซ่อมเพื่อจัดลำดับใหม่</p><p className={`mt-2 text-xs font-bold ${syncStatus === "synced" ? "text-[#276653]" : syncStatus === "error" ? "text-[#9a3f2f]" : "text-[#6d7478]"}`}>{syncStatus === "syncing" ? "กำลังซิงก์ความคืบหน้า…" : syncMessage}</p></div>
        <div className="border-l-4 border-[#c86543] bg-[#f8f5ee] p-5"><p className="text-xs text-[#6d7478]">ผ่านเกณฑ์แล้ว</p><p className="mt-1 text-4xl font-extrabold text-[#203b4d]">{masteredCount}<span className="text-base font-normal text-[#6d7478]"> / {rows.length} บท</span></p></div>
      </header>

      {recommended && <section className="mt-10 grid gap-5 bg-[#203b4d] p-6 text-white sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-xs font-bold tracking-[0.14em] text-[#ddb75f]">ทำต่อจากตรงนี้</p><h2 className="mt-2 text-2xl font-bold">{recommended.title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">{recommended.repair}</p>{recommended.prerequisites.length > 0 && <p className="mt-2 text-xs text-slate-300">พื้นฐานที่เกี่ยวข้อง: {recommended.prerequisites.map((id) => unitTitle.get(id) ?? id).join(" · ")}</p>}</div><Link href={`/practice/${recommended.id}`} className="bg-[#c86543] px-5 py-3 text-center font-bold text-white">เริ่มชุดฝึกซ่อม 20 ข้อ</Link></section>}

      <div className="mt-10 flex flex-wrap gap-3"><Link href="/diagnostic" className="bg-[#c86543] px-5 py-3 font-bold text-white">วัดระดับครบ 17 บท</Link><Link href="/content-builder" className="border border-[#203b4d] px-5 py-3 font-bold text-[#203b4d]">เปิดคลังเนื้อหา</Link><Link href="/product-builder" className="px-5 py-3 font-bold text-[#203b4d]">สร้างชีทตามแผน →</Link></div>

      <section className="mt-10 border-t border-[#8c8c86]">
        {rows.map((row) => {
          const statusText = row.status === "mastered" ? "ผ่านเกณฑ์" : row.status === "repair" ? "ควรซ่อม" : row.status === "building" ? "กำลังเก็บข้อมูล" : "ยังไม่วัด";
          const statusColor = row.status === "mastered" ? "text-[#276653]" : row.status === "repair" ? "text-[#9a3f2f]" : "text-[#6d7478]";
          return <article key={row.id} className="grid gap-4 border-b border-[#d6d0c5] py-6 md:grid-cols-[56px_1fr_150px_200px] md:items-center"><b className="text-[#c86543]">{String(row.order).padStart(2, "0")}</b><div><h2 className="text-lg font-bold text-[#203b4d]">{row.title}</h2><p className="mt-1 text-sm leading-6 text-[#6d7478]">{row.repair}</p>{row.prerequisites.length > 0 && <p className="mt-1 text-xs text-[#8a9093]">ต่อจาก: {row.prerequisites.map((id) => unitTitle.get(id) ?? id).join(" · ")}</p>}</div><div><b className={statusColor}>{row.pct === null ? "—" : `${row.pct}%`}</b><p className={`mt-1 text-xs font-bold ${statusColor}`}>{statusText} · {row.attempts} ครั้ง</p></div><div className="flex gap-2"><Link href={`/practice/${row.id}`} className="flex-1 border border-[#203b4d] px-3 py-2 text-center text-sm font-bold text-[#203b4d]">ฝึก 20 ข้อ</Link><Link href="/content-builder" className="px-3 py-2 text-sm font-bold text-[#c86543]">อ่านเนื้อหา</Link></div></article>;
        })}
      </section>
    </div>
  );
}
