"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MathMarkdown } from "@/components/MathMarkdown";
import { appendAttempts, type MasteryAttempt } from "@/lib/local-mastery";
import type { MockExam } from "@/lib/mock-exam";

const labels = ["ก", "ข", "ค", "ง", "จ"];
type Answer = number | string | null;

function answerIsCorrect(question: MockExam["questions"][number], answer: Answer) {
  if (question.responseType === "multiple_choice") return answer === question.correctIndex;
  const value = typeof answer === "string" ? Number(answer.trim()) : Number.NaN;
  if (!Number.isFinite(value) || !question.numericAnswer) return false;
  return Math.abs(value - question.numericAnswer.value) <= question.numericAnswer.tolerance;
}

export default function MockExamRunner({ exam }: { exam: MockExam }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>(() => exam.questions.map(() => null));
  const [remaining, setRemaining] = useState(exam.durationMinutes * 60);
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const current = exam.questions[index];

  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => setRemaining((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [submitted]);

  useEffect(() => {
    if (remaining === 0 && !submitted) setSubmitted(true);
  }, [remaining, submitted]);

  useEffect(() => {
    if (!submitted || saved) return;
    const at = new Date().toISOString();
    const attempts: MasteryAttempt[] = exam.questions.map((question, questionIndex) => ({
      at,
      source: "mock",
      unitId: question.unitId,
      questionId: question.id,
      subtopic: question.subtopic,
      difficulty: question.difficulty,
      correct: answerIsCorrect(question, answers[questionIndex]),
    }));
    appendAttempts(attempts);
    setSaved(true);
  }, [answers, exam.questions, saved, submitted]);

  const answered = answers.filter((answer) => answer !== null && answer !== "").length;
  const result = useMemo(() => {
    if (!submitted) return null;
    const rows = exam.questions.map((question, questionIndex) => ({
      question,
      answer: answers[questionIndex],
      correct: answerIsCorrect(question, answers[questionIndex]),
    }));
    const points = rows.reduce((sum, row) => {
      if (!row.correct) return sum;
      if (exam.id === "alevel") return sum + (row.question.responseType === "numeric" ? 5 : 2.5);
      return sum + 2;
    }, 0);
    const grouped = new Map<string, { label: string; correct: number; total: number }>();
    for (const row of rows) {
      const group = grouped.get(row.question.sectionId) ?? { label: row.question.sectionLabel, correct: 0, total: 0 };
      group.total += 1;
      if (row.correct) group.correct += 1;
      grouped.set(row.question.sectionId, group);
    }
    return { rows, points, groups: [...grouped.values()] };
  }, [answers, exam.id, exam.questions, submitted]);

  const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
  const seconds = String(remaining % 60).padStart(2, "0");

  if (result) {
    return (
      <main className="min-h-screen bg-[#f4f1eb] px-4 py-10 text-[#202b33]">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold tracking-[0.18em] text-[#c86543]">MOCK EXAM RESULT</p>
          <div className="mt-3 grid gap-6 border-b border-[#203b4d] pb-8 md:grid-cols-[1fr_auto] md:items-end">
            <div><h1 className="text-4xl font-extrabold text-[#203b4d]">{exam.label}</h1><p className="mt-2 text-[#6d7478]">ตรวจทันที พร้อมแยกคะแนนตามหมวดและเปิดเฉลยทุกข้อ</p></div>
            <div className="bg-[#203b4d] px-8 py-5 text-white"><p className="text-xs font-bold tracking-wider text-[#ddb75f]">SCORE</p><p className="mt-1 text-5xl font-extrabold">{result.points}<span className="text-lg text-slate-300"> / 100</span></p></div>
          </div>
          <section className="mt-7 grid gap-3 md:grid-cols-3">
            {result.groups.map((group) => <article key={group.label} className="border border-[#d6d0c5] bg-[#fffefa] p-5"><p className="text-sm text-[#6d7478]">{group.label}</p><p className="mt-2 text-2xl font-bold text-[#203b4d]">{group.correct}/{group.total}</p></article>)}
          </section>
          <div className="mt-8 space-y-4">
            {result.rows.map(({ question, answer, correct }, questionIndex) => (
              <details key={question.id} className="border border-[#d6d0c5] bg-[#fffefa] open:border-[#c86543]">
                <summary className="flex cursor-pointer items-center gap-4 p-4"><span className={`flex h-9 w-9 shrink-0 items-center justify-center font-bold text-white ${correct ? "bg-[#276653]" : "bg-[#9a3f2f]"}`}>{questionIndex + 1}</span><span className="min-w-0 flex-1"><b>{correct ? "ถูก" : "ควรทบทวน"}</b><span className="ml-2 text-sm text-[#6d7478]">{question.unitTitle} · {question.subtopic}</span></span><span className="text-sm font-bold text-[#c86543]">ดูเฉลย</span></summary>
                <div className="border-t border-[#ded9cf] p-5 sm:p-7"><div className="leading-8"><MathMarkdown>{question.stem}</MathMarkdown></div><p className="mt-4 text-sm"><b>คำตอบของคุณ:</b> {answer === null || answer === "" ? "ไม่ได้ตอบ" : question.responseType === "multiple_choice" ? labels[Number(answer)] : String(answer)}</p><p className="mt-1 text-sm"><b>คำตอบที่ถูก:</b> {question.responseType === "multiple_choice" ? labels[question.correctIndex ?? 0] : `${question.numericAnswer?.value} ${question.numericAnswer?.unit ?? ""}`}</p><div className="mt-5 border-l-4 border-[#c86543] bg-[#f8f5ee] p-4 text-sm leading-7"><MathMarkdown>{question.explanation}</MathMarkdown></div></div>
              </details>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/mock-exam" className="bg-[#203b4d] px-5 py-3 font-bold text-white">เลือกสนามสอบใหม่</Link><Link href="/learning-path" className="border border-[#203b4d] px-5 py-3 font-bold text-[#203b4d]">ไปฝึกซ่อมตามจุดอ่อน</Link></div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f1eb] text-[#202b33]">
      <header className="sticky top-0 z-20 border-b border-[#203b4d] bg-[#fffefa]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3"><div><p className="text-[10px] font-bold tracking-[0.18em] text-[#c86543]">EXAM MODE</p><h1 className="font-extrabold text-[#203b4d]">{exam.label}</h1></div><div className={`px-4 py-2 font-mono text-xl font-bold ${remaining < 600 ? "bg-red-50 text-[#9a3f2f]" : "bg-[#203b4d] text-white"}`}>{minutes}:{seconds}</div></div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_260px]">
        <section className="border border-[#d6d0c5] bg-[#fffefa] p-5 sm:p-8">
          <div className="flex flex-wrap justify-between gap-2 text-xs font-bold"><span className="text-[#c86543]">ข้อ {index + 1} · {current.sectionLabel}</span><span className="text-[#6d7478]">{current.unitTitle} · ระดับ {current.difficulty}</span></div>
          <div className="mt-6 text-lg leading-8"><MathMarkdown>{current.stem}</MathMarkdown></div>
          {current.responseType === "multiple_choice" ? (
            <div className="mt-7 grid gap-3">{current.choices?.map((choice, choiceIndex) => <button key={choiceIndex} type="button" onClick={() => setAnswers((rows) => rows.map((row, rowIndex) => rowIndex === index ? choiceIndex : row))} className={`flex gap-4 border p-4 text-left transition ${answers[index] === choiceIndex ? "border-[#c86543] bg-[#f7e9df]" : "border-[#cfc8bb] bg-white hover:border-[#c86543]"}`}><b className="text-[#c86543]">{labels[choiceIndex]}</b><span className="min-w-0"><MathMarkdown>{choice}</MathMarkdown></span></button>)}</div>
          ) : (
            <label className="mt-8 block"><span className="text-sm font-bold text-[#203b4d]">ระบายคำตอบตัวเลข</span><div className="mt-2 flex max-w-md items-center border border-[#cfc8bb] bg-white focus-within:border-[#c86543]"><input inputMode="decimal" value={typeof answers[index] === "string" ? answers[index] : ""} onChange={(event) => setAnswers((rows) => rows.map((row, rowIndex) => rowIndex === index ? event.target.value : row))} className="min-w-0 flex-1 bg-transparent px-4 py-4 text-xl font-bold outline-none" placeholder="กรอกตัวเลข" /><span className="pr-4 text-sm text-[#6d7478]">{current.numericAnswer?.unit}</span></div></label>
          )}
          <div className="mt-8 flex justify-between"><button type="button" disabled={index === 0} onClick={() => setIndex((value) => Math.max(0, value - 1))} className="border border-[#203b4d] px-5 py-3 font-bold text-[#203b4d] disabled:opacity-30">← ก่อนหน้า</button><button type="button" disabled={index === exam.questions.length - 1} onClick={() => setIndex((value) => Math.min(exam.questions.length - 1, value + 1))} className="bg-[#203b4d] px-5 py-3 font-bold text-white disabled:opacity-30">ถัดไป →</button></div>
        </section>
        <aside className="h-fit border border-[#d6d0c5] bg-[#fffefa] p-4 lg:sticky lg:top-24"><div className="flex items-baseline justify-between"><b className="text-[#203b4d]">กระดาษคำตอบ</b><span className="text-xs text-[#6d7478]">{answered}/{exam.totalQuestions}</span></div><div className="mt-4 grid grid-cols-7 gap-2 lg:grid-cols-5">{answers.map((answer, questionIndex) => <button key={questionIndex} type="button" onClick={() => setIndex(questionIndex)} className={`aspect-square text-sm font-bold ${questionIndex === index ? "ring-2 ring-[#c86543] ring-offset-2" : ""} ${answer !== null && answer !== "" ? "bg-[#203b4d] text-white" : "bg-[#ede9e1] text-[#6d7478]"}`}>{questionIndex + 1}</button>)}</div><button type="button" onClick={() => setSubmitted(true)} className="mt-5 w-full bg-[#c86543] px-4 py-3 font-bold text-white">ส่งข้อสอบและดูคะแนน</button><p className="mt-3 text-xs leading-5 text-[#6d7478]">ส่งก่อนเวลาได้ ข้อที่ยังไม่ตอบจะนับเป็นผิดและเปิดเฉลยหลังส่ง</p></aside>
      </div>
    </main>
  );
}
