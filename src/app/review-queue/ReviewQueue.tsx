"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { MathMarkdown } from "@/components/MathMarkdown";

type ReviewStatus = "pending" | "approved" | "changes_requested" | "rejected";
export type ReviewItem = {
  fingerprint: string;
  source_file: string;
  source_index: number;
  topic: string;
  subtopic: string;
  difficulty: number;
  stem: string;
  choices: string[];
  correct_index: number;
  explanation: string;
  response_type?: string;
  answer?: { value: number | string; unit?: string; tolerance?: number } | null;
  automatic_pass: boolean;
  review_status: ReviewStatus;
  reviewer: string;
  review_notes: string;
  reviewed_at: string;
};
export type QueueData = {
  summary: { chemistry_reviewed: number; chemistry_pending: number };
  topics: string[];
  total: number;
  page: number;
  page_count: number;
  items: ReviewItem[];
};

const labels = ["ก", "ข", "ค", "ง"];
const statusOptions = [
  ["pending", "รอตรวจ"],
  ["approved", "ผ่านแล้ว"],
  ["changes_requested", "ขอแก้"],
  ["rejected", "ไม่ใช้"],
  ["all", "ทั้งหมด"],
] as const;

export default function ReviewQueue({ initialData, initialItems = [], initialTopic = "" }: { initialData?: QueueData; initialItems?: ReviewItem[]; initialTopic?: string }) {
  const [data, setData] = useState<QueueData | null>(initialData ?? null);
  const [intakeItems, setIntakeItems] = useState(initialItems);
  const skipInitialLoad = useRef(Boolean(initialData));
  const [scope, setScope] = useState("intake");
  const [status, setStatus] = useState("pending");
  const [topic, setTopic] = useState(initialTopic);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reviewer, setReviewer] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    if (scope === "intake" && intakeItems.length > 0 && initialData) {
      const filtered = intakeItems.filter((item) => {
        if (status !== "all" && item.review_status !== status) return false;
        if (topic && item.topic !== topic) return false;
        if (search) {
          const haystack = [item.stem, item.explanation, item.subtopic, item.source_file].join(" ").toLowerCase();
          if (!haystack.includes(search)) return false;
        }
        return true;
      });
      const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
      const safePage = Math.min(page, pageCount);
      setData({
        summary: initialData.summary,
        topics: initialData.topics,
        total: filtered.length,
        page: safePage,
        page_count: pageCount,
        items: filtered.slice((safePage - 1) * 10, safePage * 10),
      });
      if (safePage !== page) setPage(safePage);
      return;
    }
    const params = new URLSearchParams({ scope, status, topic, q: search, page: String(page), limit: "10" });
    const response = await fetch(`/api/reviews?${params}`, { cache: "no-store" });
    const payload = await response.json();
    setData(payload);
    if (payload.page !== page) setPage(payload.page);
  }, [scope, status, topic, search, page, intakeItems, initialData]);

  useEffect(() => {
    if (skipInitialLoad.current) {
      skipInitialLoad.current = false;
      return;
    }
    void load();
  }, [load]);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput);
  }

  async function review(item: ReviewItem, nextStatus: ReviewStatus) {
    if (!reviewer.trim()) {
      setMessage("กรุณาใส่ชื่อผู้ตรวจก่อนบันทึก");
      return;
    }
    setBusy(item.fingerprint);
    setMessage("");
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ fingerprint: item.fingerprint, status: nextStatus, reviewer, notes }),
    });
    const payload = await response.json();
    if (!response.ok) setMessage(payload.error ?? "บันทึกไม่สำเร็จ");
    else {
      setMessage(`บันทึก ${item.source_file} ข้อ ${item.source_index + 1} แล้ว`);
      setNotes("");
      setIntakeItems((items) => items.map((candidate) => candidate.fingerprint === item.fingerprint
        ? { ...candidate, review_status: nextStatus, reviewer, review_notes: notes, reviewed_at: new Date().toISOString() }
        : candidate));
      await load();
    }
    setBusy("");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">PHASE 2 · CHEMISTRY REVIEW QUEUE</p>
        <h1 className="mt-3 text-3xl font-extrabold text-[#203b4d] sm:text-4xl">คิวครูตรวจทีละข้อ</h1>
        <p className="mt-4 leading-7 text-[#6d7478]">ผลการตรวจถูกเก็บในทะเบียนแยกจากคลังโจทย์ จึงย้อนดูประวัติได้และไม่แก้ต้นฉบับโดยไม่ตั้งใจ</p>
      </header>

      <section className="mt-8 grid gap-4 border-y border-[#d6d0c5] py-5 sm:grid-cols-[1fr_1fr_1fr_2fr]">
        <label className="text-sm font-bold text-[#203b4d]">ชื่อผู้ตรวจ
          <input value={reviewer} onChange={(event) => setReviewer(event.target.value)} placeholder="เช่น ครูพี่เอ็ม" className="mt-2 w-full border border-[#b8b1a5] bg-white px-3 py-2 font-normal outline-none focus:border-[#c86543]" />
        </label>
        <label className="text-sm font-bold text-[#203b4d]">แหล่งคิว
          <select value={scope} onChange={(event) => { setScope(event.target.value); setTopic(""); setPage(1); }} className="mt-2 w-full border border-[#b8b1a5] bg-white px-3 py-2 font-normal">
            <option value="intake">ของใหม่ในห้องพัก</option>
            <option value="bank">คลังเดิม</option>
          </select>
        </label>
        <label className="text-sm font-bold text-[#203b4d]">สถานะคิว
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="mt-2 w-full border border-[#b8b1a5] bg-white px-3 py-2 font-normal">
            {statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <form onSubmit={submitSearch} className="flex items-end gap-2">
          <label className="flex-1 text-sm font-bold text-[#203b4d]">ค้นหา
            <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="คำในโจทย์ เฉลย หรือชื่อไฟล์" className="mt-2 w-full border border-[#b8b1a5] bg-white px-3 py-2 font-normal outline-none focus:border-[#c86543]" />
          </label>
          <button className="bg-[#203b4d] px-4 py-2 text-sm font-bold text-white">ค้นหา</button>
        </form>
        <label className="text-sm font-bold text-[#203b4d] sm:col-span-4">บันทึกถึงผู้เขียน
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} placeholder="เหตุผลที่ผ่าน หรือสิ่งที่ต้องแก้" className="mt-2 w-full border border-[#b8b1a5] bg-white px-3 py-2 font-normal outline-none focus:border-[#c86543]" />
        </label>
      </section>

      {message && <p className="mt-4 border-l-4 border-[#ddb75f] bg-[#f8f5ee] px-4 py-3 text-sm text-[#6d7478]">{message}</p>}

      <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[#6d7478]">พบ {data?.total ?? 0} ข้อ</p>
          <p className="text-xs text-[#6d7478]">ผ่านแล้ว {data?.summary.chemistry_reviewed ?? 0} · รอตรวจ {data?.summary.chemistry_pending ?? 0}</p>
        </div>
        <label className="text-sm text-[#6d7478]">หัวข้อ
          <select value={topic} onChange={(event) => { setTopic(event.target.value); setPage(1); }} className="ml-2 border border-[#b8b1a5] bg-white px-3 py-2 text-[#203b4d]">
            <option value="">ทุกหัวข้อ</option>
            {data?.topics.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>

      <section className="mt-4 border-t border-[#8c8c86]">
        {data?.items.map((item, index) => (
          <article key={item.fingerprint} className="border-b border-[#d6d0c5] py-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-[#c86543]">ข้อ {(data.page - 1) * 10 + index + 1} · ระดับ {item.difficulty}</p>
                <h2 className="mt-1 font-bold text-[#203b4d]">{item.topic} · {item.subtopic}</h2>
                <p className="mt-1 text-xs text-[#6d7478]">{item.source_file}[{item.source_index}]</p>
              </div>
              <span className="border border-[#b8b1a5] px-3 py-1 text-xs text-[#6d7478]">{item.review_status}</span>
            </div>
            <MathMarkdown className="mt-5 text-[15px] leading-7">{item.stem}</MathMarkdown>
            <ol className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {item.choices.map((choice, choiceIndex) => (
                <li key={choiceIndex} className={`flex gap-3 text-sm ${choiceIndex === item.correct_index ? "font-bold text-[#276653]" : "text-[#3e474d]"}`}>
                  <span>{labels[choiceIndex]}</span><MathMarkdown>{choice}</MathMarkdown>
                </li>
              ))}
            </ol>
            <details className="mt-5 border-l-4 border-[#203b4d] bg-[#f8f5ee] px-4 py-3">
              <summary className="cursor-pointer text-sm font-bold text-[#203b4d]">เปิดเฉลยเพื่อตรวจ</summary>
              {item.answer && (
                <div className="mt-3 text-sm font-bold text-[#c86543]">
                  <span>{item.response_type === "numeric" ? "คำตอบตัวเลข:" : "แนวคำตอบ:"}</span>
                  <MathMarkdown className="mt-1 font-normal leading-6 text-[#3e474d]">
                    {`${item.answer.value}${item.answer.unit ? ` ${item.answer.unit}` : ""}`}
                  </MathMarkdown>
                </div>
              )}
              <MathMarkdown className="solution-body mt-3 text-sm leading-6 text-[#3e474d]">{item.explanation}</MathMarkdown>
            </details>
            <div className="mt-5 flex flex-wrap gap-2">
              <button disabled={busy === item.fingerprint} onClick={() => void review(item, "approved")} className="border border-[#276653] px-4 py-2 text-sm font-bold text-[#276653] disabled:opacity-50">ผ่านเคมี</button>
              <button disabled={busy === item.fingerprint} onClick={() => void review(item, "changes_requested")} className="border border-[#c86543] px-4 py-2 text-sm font-bold text-[#c86543] disabled:opacity-50">ขอแก้</button>
              <button disabled={busy === item.fingerprint} onClick={() => void review(item, "rejected")} className="px-4 py-2 text-sm font-bold text-[#9a3f2f] disabled:opacity-50">ไม่ใช้ข้อนี้</button>
            </div>
          </article>
        ))}
        {data && data.items.length === 0 && <p className="py-10 text-center text-[#6d7478]">ไม่มีข้อในคิวนี้</p>}
      </section>

      <div className="mt-6 flex items-center justify-between">
        <button disabled={!data || data.page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="border border-[#203b4d] px-4 py-2 text-sm font-bold text-[#203b4d] disabled:opacity-30">← ก่อนหน้า</button>
        <p className="text-sm text-[#6d7478]">หน้า {data?.page ?? 1}/{data?.page_count ?? 1}</p>
        <button disabled={!data || data.page >= data.page_count} onClick={() => setPage((value) => value + 1)} className="border border-[#203b4d] px-4 py-2 text-sm font-bold text-[#203b4d] disabled:opacity-30">ถัดไป →</button>
      </div>
    </div>
  );
}
