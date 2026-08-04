"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MathMarkdown } from "@/components/MathMarkdown";
import { appendAttempts, loadMastery, syncMastery, type MasteryAttempt } from "@/lib/local-mastery";
import type { LocalQuestion } from "@/lib/local-question-bank";

const labels = ["ก", "ข", "ค", "ง", "จ"];
const intervals = [0, 1, 3, 7, 14, 30];
type QueueRow = { id: string; dueAt: number; lastCorrect: boolean; streak: number; wrongCount: number };
type ReviewQuestion = LocalQuestion & { responseType?: "multiple_choice" | "numeric"; numericAnswer?: { value: number; tolerance: number; unit: string } };

function checkAnswer(question: ReviewQuestion, answer: number | string | null) {
  if (question.responseType !== "numeric") return answer === question.correctIndex;
  const value = typeof answer === "string" ? Number(answer.trim()) : Number.NaN;
  return Number.isFinite(value) && Boolean(question.numericAnswer) && Math.abs(value - question.numericAnswer!.value) <= question.numericAnswer!.tolerance;
}

function buildQueue(attempts: MasteryAttempt[]) {
  const grouped = new Map<string, MasteryAttempt[]>();
  for (const attempt of attempts) { const bucket = grouped.get(attempt.questionId) ?? []; bucket.push(attempt); grouped.set(attempt.questionId, bucket); }
  const now = Date.now();
  const rows: QueueRow[] = [];
  for (const [id, history] of grouped) {
    const ordered = history.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    const wrongCount = ordered.filter((attempt) => !attempt.correct).length;
    if (!wrongCount) continue;
    const last = ordered.at(-1)!;
    let streak = 0;
    for (let index = ordered.length - 1; index >= 0 && ordered[index].correct; index -= 1) streak += 1;
    const waitDays = last.correct ? intervals[Math.min(streak, intervals.length - 1)] : 0;
    rows.push({ id, dueAt: Date.parse(last.at) + waitDays * 86_400_000, lastCorrect: last.correct, streak, wrongCount });
  }
  return { all: rows.sort((a, b) => a.dueAt - b.dueAt || b.wrongCount - a.wrongCount), due: rows.filter((row) => row.dueAt <= now).sort((a, b) => Number(a.lastCorrect) - Number(b.lastCorrect) || a.dueAt - b.dueAt) };
}

export default function ReviewClient() {
  const [attempts, setAttempts] = useState<MasteryAttempt[]>([]);
  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<number | string | null>(null);
  const [locked, setLocked] = useState(false);
  const [completed, setCompleted] = useState(0);
  const queue = useMemo(() => buildQueue(attempts), [attempts]);
  const current = questions[index];

  useEffect(() => {
    setAttempts(loadMastery().attempts);
    void syncMastery().then((result) => setAttempts(result.store.attempts));
  }, []);
  useEffect(() => {
    const ids = queue.due.slice(0, 30).map((row) => row.id);
    if (!ids.length) { setQuestions([]); return; }
    fetch("/api/review-questions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids }) })
      .then((response) => response.json())
      .then((payload: { questions?: ReviewQuestion[] }) => setQuestions(payload.questions ?? []))
      .catch(() => setQuestions([]));
  }, [queue.due.length]);

  function submitAnswer(value: number | string) {
    if (locked || !current) return;
    setAnswer(value); setLocked(true);
    appendAttempts([{ at: new Date().toISOString(), source: "review", unitId: current.unitId, questionId: current.id, subtopic: current.subtopic, difficulty: current.difficulty, correct: checkAnswer(current, value) }]);
  }
  function next() { if (!locked) return; setCompleted((value) => value + 1); setAnswer(null); setLocked(false); setIndex((value) => value + 1); }

  if (!attempts.length) return <section className="mx-auto max-w-4xl px-4 py-16"><p className="text-xs font-bold tracking-[0.18em] text-[#c86543]">ERROR NOTEBOOK</p><h1 className="mt-3 text-4xl font-extrabold text-[#203b4d]">สมุดข้อผิดยังว่างอยู่</h1><p className="mt-4 max-w-xl leading-7 text-[#6d7478]">ทำ Diagnostic, ชุดฝึก หรือ Mock ก่อน ระบบจะเก็บข้อที่พลาดและจัดคิวทบทวนให้อัตโนมัติ</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/diagnostic" className="bg-[#203b4d] px-5 py-3 font-bold text-white">เริ่มวัดระดับ</Link><Link href="/mock-exam" className="border border-[#203b4d] px-5 py-3 font-bold text-[#203b4d]">เข้าสนามสอบ</Link></div></section>;
  if (!current) return <section className="mx-auto max-w-4xl px-4 py-16"><p className="text-xs font-bold tracking-[0.18em] text-[#c86543]">SPACED REVIEW</p><h1 className="mt-3 text-4xl font-extrabold text-[#203b4d]">{completed ? `ทบทวนครบ ${completed} ข้อแล้ว` : "วันนี้ไม่มีข้อถึงกำหนด"}</h1><p className="mt-4 leading-7 text-[#6d7478]">ข้อที่เคยผิดทั้งหมด {queue.all.length} ข้อ ระบบจะเรียกกลับมาหลัง 1, 3, 7, 14 และ 30 วันเมื่อทำถูกต่อเนื่อง</p><Link href="/learning-path" className="mt-7 inline-block bg-[#203b4d] px-5 py-3 font-bold text-white">กลับไปฝึกตามแผน →</Link></section>;

  const correct = checkAnswer(current, answer);
  return <section className="mx-auto max-w-5xl px-4 py-10"><header className="grid gap-5 border-b border-[#203b4d] pb-6 sm:grid-cols-[1fr_auto] sm:items-end"><div><p className="text-xs font-bold tracking-[0.18em] text-[#c86543]">ERROR NOTEBOOK · SPACED REVIEW</p><h1 className="mt-2 text-3xl font-extrabold text-[#203b4d]">ทบทวนเฉพาะข้อที่เคยพลาด</h1></div><div className="flex gap-6 text-sm"><div><span className="text-[#6d7478]">ถึงกำหนด</span><b className="ml-2 text-xl text-[#c86543]">{Math.max(0, questions.length - index)}</b></div><div><span className="text-[#6d7478]">ข้อผิดสะสม</span><b className="ml-2 text-xl text-[#203b4d]">{queue.all.length}</b></div></div></header><article className="mt-7 border border-[#d6d0c5] bg-[#fffefa] p-6 sm:p-8"><div className="flex flex-wrap justify-between gap-2 text-xs font-bold"><span className="text-[#c86543]">{current.unitTitle}</span><span className="text-[#6d7478]">{current.subtopic} · ระดับ {current.difficulty}</span></div><div className="mt-5 text-lg leading-8"><MathMarkdown>{current.stem}</MathMarkdown></div>{current.responseType === "numeric" ? <div className="mt-7 flex max-w-md items-center border border-[#cfc8bb] bg-white"><input inputMode="decimal" disabled={locked} value={typeof answer === "string" ? answer : ""} onChange={(event) => setAnswer(event.target.value)} className="min-w-0 flex-1 px-4 py-4 text-xl font-bold outline-none" placeholder="กรอกตัวเลข" /><span className="pr-4 text-sm text-[#6d7478]">{current.numericAnswer?.unit}</span>{!locked && typeof answer === "string" && answer.trim() && <button type="button" onClick={() => submitAnswer(answer)} className="self-stretch bg-[#203b4d] px-4 font-bold text-white">ตรวจ</button>}</div> : <div className="mt-7 grid gap-3 sm:grid-cols-2">{current.choices.map((choice, choiceIndex) => { const optionCorrect = locked && current.correctIndex === choiceIndex; const isWrong = locked && answer === choiceIndex && !optionCorrect; return <button key={choiceIndex} type="button" disabled={locked} onClick={() => submitAnswer(choiceIndex)} className={`flex gap-3 border p-4 text-left ${optionCorrect ? "border-[#276653] bg-emerald-50" : isWrong ? "border-[#9a3f2f] bg-red-50" : "border-[#cfc8bb] hover:border-[#c86543]"}`}><b className="text-[#c86543]">{labels[choiceIndex]}</b><span className="min-w-0"><MathMarkdown>{choice}</MathMarkdown></span></button>; })}</div>}{locked && <div className={`mt-6 border-l-4 p-4 ${correct ? "border-[#276653] bg-emerald-50" : "border-[#c86543] bg-[#f8f5ee]"}`}><b className={correct ? "text-[#276653]" : "text-[#9a3f2f]"}>{correct ? "ถูกแล้ว — ระยะทบทวนจะยาวขึ้น" : current.responseType === "numeric" ? `คำตอบที่ถูกคือ ${current.numericAnswer?.value} ${current.numericAnswer?.unit ?? ""}` : `คำตอบที่ถูกคือ ${labels[current.correctIndex]}`}</b><div className="mt-2 text-sm leading-7"><MathMarkdown>{current.explanation}</MathMarkdown></div></div>}</article><div className="mt-5 flex justify-between"><Link href="/learning-path" className="px-3 py-3 text-sm font-bold text-[#6d7478]">ออกไปดูแผนเรียน</Link><button type="button" disabled={!locked} onClick={next} className="bg-[#203b4d] px-6 py-3 font-bold text-white disabled:opacity-30">ข้อต่อไป →</button></div></section>;
}
