"use client";

import { useMemo, useState } from "react";

type Preset = { id: string; scope: string; label: string; tier: string; purpose: string; track: string; requirements: { question_count: number } };
type Unit = { id: string; title: string };
type Track = { id: string; label: string };
type BuildResult = { packageId: string; questions: number; publicationReady: boolean; files: Array<{ name: string; url: string }> };

export default function ProductPackBuilder({ presets, units, tracks }: { presets: Preset[]; units: Unit[]; tracks: Track[] }) {
  const [presetId, setPresetId] = useState("lead-magnet");
  const preset = useMemo(() => presets.find((row) => row.id === presetId) ?? presets[0], [presetId, presets]);
  const [unit, setUnit] = useState("organic-chemistry");
  const [track, setTrack] = useState("posn_selection");
  const [count, setCount] = useState(0);
  const [seed, setSeed] = useState(1);
  const [status, setStatus] = useState<"idle" | "building" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<BuildResult | null>(null);

  function changePreset(id: string) {
    const next = presets.find((row) => row.id === id) ?? presets[0];
    setPresetId(id); setTrack(next.track); setCount(0); setResult(null); setStatus("idle");
  }

  async function build() {
    setStatus("building");
    setMessage("กำลังคัดโจทย์ วางหน้า สร้าง Student/Tutor/Sample และตรวจ PDF ทุกหน้า…");
    setResult(null);
    try {
      const response = await fetch("/api/product-build", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ preset: preset.id, unit, track, count, seed }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "สร้างแพ็กไม่สำเร็จ");
      setResult(data); setStatus("done"); setMessage(`สร้างสำเร็จ ${data.questions} ข้อ พร้อมดาวน์โหลด`);
    } catch (error) {
      setStatus("error"); setMessage(error instanceof Error ? error.message : "สร้างแพ็กไม่สำเร็จ");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">ONE-CLICK PRODUCT PACK</p>
        <h1 className="mt-3 text-3xl font-extrabold text-[#203b4d] sm:text-5xl">เลือกครั้งเดียว ได้แพ็กพร้อมตรวจ</h1>
        <p className="mt-4 leading-7 text-[#6d7478]">ระบบคัดโจทย์ให้กระจายหัวข้อ สร้างฉบับนักเรียน ฉบับครู ตัวอย่างแจก รายงานตรวจ และ ZIP โดยไม่แตะไฟล์ต้นฉบับ</p>
      </header>

      <section className="mt-10 grid overflow-hidden border border-[#d6d0c5] bg-[#fffefa] lg:grid-cols-[1fr_0.9fr]">
        <div className="p-6 sm:p-8">
          <label className="block text-sm font-bold text-[#203b4d]">1. รูปแบบสินค้า
            <select value={presetId} onChange={(event) => changePreset(event.target.value)} className="mt-2 w-full border border-[#cfc8bb] bg-white px-3 py-3 font-normal">
              {presets.map((row) => <option key={row.id} value={row.id}>{row.label}</option>)}
            </select>
          </label>
          <p className="mt-2 text-sm leading-6 text-[#6d7478]">{preset.purpose}</p>

          {preset.scope === "per_unit" ? (
            <label className="mt-6 block text-sm font-bold text-[#203b4d]">2. บทเรียน
              <select value={unit} onChange={(event) => setUnit(event.target.value)} className="mt-2 w-full border border-[#cfc8bb] bg-white px-3 py-3 font-normal">
                {units.map((row) => <option key={row.id} value={row.id}>{row.title}</option>)}
              </select>
            </label>
          ) : (
            <label className="mt-6 block text-sm font-bold text-[#203b4d]">2. เส้นทางสอบ
              <select value={track} onChange={(event) => setTrack(event.target.value)} className="mt-2 w-full border border-[#cfc8bb] bg-white px-3 py-3 font-normal">
                {tracks.map((row) => <option key={row.id} value={row.id}>{row.label}</option>)}
              </select>
            </label>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-bold text-[#203b4d]">จำนวนข้อ
              <input type="number" min={0} max={500} value={count || ""} placeholder={`ค่าแนะนำ ${preset.requirements.question_count}`} onChange={(event) => setCount(Number(event.target.value) || 0)} className="mt-2 w-full border border-[#cfc8bb] px-3 py-3 font-normal" />
              <small className="mt-1 block font-normal text-[#6d7478]">เว้นว่างเพื่อใช้ค่าที่ออกแบบไว้</small>
            </label>
            <label className="text-sm font-bold text-[#203b4d]">ชุดสุ่ม
              <input type="number" min={1} value={seed} onChange={(event) => setSeed(Math.max(1, Number(event.target.value) || 1))} className="mt-2 w-full border border-[#cfc8bb] px-3 py-3 font-normal" />
              <small className="mt-1 block font-normal text-[#6d7478]">เปลี่ยนเลขเพื่อสร้างชุดใหม่โดยไม่สุ่มมั่ว</small>
            </label>
          </div>

          <button type="button" onClick={build} disabled={status === "building"} className="mt-8 w-full bg-[#203b4d] px-5 py-4 font-bold text-white transition hover:bg-[#162f3f] disabled:cursor-wait disabled:bg-[#8c969d]">
            {status === "building" ? "กำลังสร้างและตรวจ…" : "สร้างแพ็ก PDF"}
          </button>
        </div>

        <aside className="border-t border-[#d6d0c5] bg-[#f8f5ee] p-6 sm:p-8 lg:border-l lg:border-t-0">
          <p className="text-xs font-bold tracking-[0.16em] text-[#c86543]">สิ่งที่จะได้รับ</p>
          <ul className="mt-5 space-y-3 text-sm leading-6">
            <li><b className="text-[#203b4d]">Student PDF</b> — พื้นที่เขียนและโจทย์พร้อมใช้</li>
            <li><b className="text-[#203b4d]">Tutor PDF</b> — เฉลยเป็นขั้นและจุดที่มักพลาด</li>
            <li><b className="text-[#203b4d]">Sample PDF</b> — ให้ผู้เรียนตรวจคุณภาพก่อนซื้อ</li>
            <li><b className="text-[#203b4d]">Manifest + QA</b> — จำนวนข้อ สิทธิ์ และผลตรวจรายหน้า</li>
            <li><b className="text-[#203b4d]">ZIP</b> — รวมทุกอย่างในไฟล์เดียว</li>
          </ul>
          <div className={`mt-7 border-l-4 p-4 ${status === "error" ? "border-[#9a3f2f] bg-red-50" : status === "done" ? "border-[#276653] bg-emerald-50" : "border-[#ddb75f] bg-[#fffefa]"}`} aria-live="polite">
            <p className="font-bold text-[#203b4d]">{status === "idle" ? "พร้อมสร้าง" : status === "building" ? "กำลังทำงาน" : status === "done" ? "แพ็กเสร็จแล้ว" : "ต้องตรวจอีกครั้ง"}</p>
            <p className="mt-1 text-sm leading-6 text-[#6d7478]">{message || "เลือกแบบสินค้าและบท จากนั้นกดเพียงครั้งเดียว"}</p>
          </div>
          {result && <div className="mt-6"><p className="text-sm font-bold text-[#9a3f2f]">ยังล็อกการขายจนกว่าจะยืนยันสิทธิ์และครูตรวจเคมี</p><div className="mt-4 grid gap-2">{result.files.map((file) => <a key={file.url} href={file.url} className="flex items-center justify-between border-b border-[#d6d0c5] py-2 text-sm font-bold text-[#203b4d] hover:text-[#c86543]"><span>{file.name}</span><span>ดาวน์โหลด ↓</span></a>)}</div></div>}
        </aside>
      </section>
    </div>
  );
}
