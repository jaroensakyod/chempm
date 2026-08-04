"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MathMarkdown } from "@/components/MathMarkdown";
import { appendAttempts, type MasteryAttempt } from "@/lib/local-mastery";
import type { LocalQuestion } from "@/lib/local-question-bank";

const labels = ["ก", "ข", "ค", "ง"];

export default function MasteryRunner({ questions, source, title }: { questions: LocalQuestion[]; source: "diagnostic" | "practice"; title: string }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<{ choice: number; correct: boolean } | null>>(() => questions.map(() => null));
  const [finished, setFinished] = useState(false);
  const [saved, setSaved] = useState(false);
  const current = questions[index];
  const answer = answers[index];

  useEffect(() => {
    if (!finished || saved) return;
    const at = new Date().toISOString();
    const attempts = questions.flatMap((question, questionIndex): MasteryAttempt[] => {
      const row = answers[questionIndex];
      return row ? [{ at, source, unitId: question.unitId, questionId: question.id, subtopic: question.subtopic, difficulty: question.difficulty, correct: row.correct }] : [];
    });
    appendAttempts(attempts, source === "diagnostic");
    setSaved(true);
  }, [answers, finished, questions, saved, source]);

  const unitResults = useMemo(() => {
    const grouped = new Map<string, { id: string; title: string; correct: number; total: number }>();
    questions.forEach((question, questionIndex) => {
      const row = grouped.get(question.unitId) ?? { id: question.unitId, title: question.unitTitle, correct: 0, total: 0 };
      const selected = answers[questionIndex];
      if (selected) { row.total += 1; if (selected.correct) row.correct += 1; }
      grouped.set(question.unitId, row);
    });
    return [...grouped.values()].map((row) => ({ ...row, pct: row.total ? Math.round(row.correct * 100 / row.total) : 0 })).sort((a, b) => a.pct - b.pct);
  }, [answers, questions]);

  function choose(choice: number) {
    if (answer) return;
    setAnswers((currentAnswers) => currentAnswers.map((row, rowIndex) => rowIndex === index ? { choice, correct: choice === current.correctIndex } : row));
  }
  function next() {
    if (!answer) return;
    if (index + 1 >= questions.length) setFinished(true);
    else setIndex((value) => value + 1);
  }

  if (!questions.length) return <main className="mx-auto max-w-2xl px-4 py-16"><p>ยังไม่มีโจทย์ที่เหมาะกับชุดนี้</p></main>;
  if (finished) {
    const totalCorrect = unitResults.reduce((sum, row) => sum + row.correct, 0);
    const overall = Math.round(totalCorrect * 100 / questions.length);
    return (
      <main className="min-h-screen bg-[#f4f1eb] px-4 py-12 text-[#202b33]">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold tracking-[0.18em] text-[#c86543]">RESULT & REPAIR PLAN</p>
          <h1 className="mt-3 text-4xl font-extrabold text-[#203b4d]">ผลของคุณ {overall}%</h1>
          <p className="mt-3 text-[#6d7478]">ข้อมูลถูกเก็บในเครื่องทันที และซิงก์กับบัญชี Supabase อัตโนมัติเมื่อเชื่อมต่อไว้</p>
          <div className="mt-8 border-t border-[#8c8c86]">
            {unitResults.map((row, rowIndex) => (
              <article key={row.id} className="grid gap-3 border-b border-[#d6d0c5] py-5 sm:grid-cols-[42px_1fr_100px_150px] sm:items-center">
                <span className="text-sm font-bold text-[#c86543]">{String(rowIndex + 1).padStart(2, "0")}</span>
                <div><h2 className="font-bold text-[#203b4d]">{row.title}</h2><p className="mt-1 text-sm text-[#6d7478]">ถูก {row.correct}/{row.total} ข้อ</p></div>
                <b className={row.pct >= 75 ? "text-[#276653]" : row.pct >= 50 ? "text-[#b27819]" : "text-[#9a3f2f]"}>{row.pct}%</b>
                <Link href={`/practice/${row.id}`} className="border border-[#203b4d] px-3 py-2 text-center text-sm font-bold text-[#203b4d] hover:bg-white">ฝึกซ่อมบทนี้</Link>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/learning-path" className="bg-[#203b4d] px-5 py-3 font-bold text-white">ดูแผนเรียนของฉัน</Link><Link href="/diagnostic" className="border border-[#203b4d] px-5 py-3 font-bold text-[#203b4d]">วัดระดับใหม่</Link></div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f1eb] px-4 py-8 text-[#202b33]">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-end justify-between border-b border-[#203b4d] pb-4"><div><p className="text-xs font-bold tracking-[0.16em] text-[#c86543]">{source === "diagnostic" ? "DIAGNOSTIC" : "REPAIR PRACTICE"}</p><h1 className="mt-1 text-2xl font-extrabold text-[#203b4d]">{title}</h1></div><b className="text-[#6d7478]">{index + 1} / {questions.length}</b></header>
        <div className="mt-3 h-1 bg-[#ded9cf]"><div className="h-full bg-[#c86543] transition-all" style={{ width: `${(index + (answer ? 1 : 0)) * 100 / questions.length}%` }} /></div>
        <section className="mt-7 border border-[#d6d0c5] bg-[#fffefa] p-6 sm:p-8">
          <div className="flex flex-wrap justify-between gap-2 text-xs font-bold"><span className="text-[#c86543]">{current.unitTitle}</span><span className="text-[#6d7478]">{current.subtopic} · ระดับ {current.difficulty}</span></div>
          <div className="mt-5 text-lg leading-8"><MathMarkdown>{current.stem}</MathMarkdown></div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">{current.choices.map((choice, choiceIndex) => {
            const selected = answer?.choice === choiceIndex;
            const correct = answer && current.correctIndex === choiceIndex;
            const style = correct ? "border-[#276653] bg-emerald-50" : selected ? "border-[#9a3f2f] bg-red-50" : "border-[#cfc8bb] bg-white hover:border-[#c86543]";
            return <button key={choiceIndex} type="button" onClick={() => choose(choiceIndex)} disabled={Boolean(answer)} className={`flex gap-3 border p-4 text-left ${style}`}><b className="text-[#c86543]">{labels[choiceIndex]}</b><span className="min-w-0"><MathMarkdown>{choice}</MathMarkdown></span></button>;
          })}</div>
          {answer && <div className={`mt-6 border-l-4 p-4 ${answer.correct ? "border-[#276653] bg-emerald-50" : "border-[#c86543] bg-[#f8f5ee]"}`}><b className={answer.correct ? "text-[#276653]" : "text-[#9a3f2f]"}>{answer.correct ? "เข้าใจแกนนี้แล้ว" : `คำตอบที่ถูกคือ ${labels[current.correctIndex]}`}</b><div className="mt-2 text-sm leading-7"><MathMarkdown>{current.explanation}</MathMarkdown></div></div>}
        </section>
        <div className="mt-5 flex justify-between"><Link href="/learning-path" className="px-3 py-3 text-sm font-bold text-[#6d7478]">ออกไปดูแผนเรียน</Link><button type="button" onClick={next} disabled={!answer} className="bg-[#203b4d] px-6 py-3 font-bold text-white disabled:bg-[#aab0b4]">{index + 1 === questions.length ? "สรุปผล" : "ข้อต่อไป →"}</button></div>
      </div>
    </main>
  );
}
