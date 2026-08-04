"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MathMarkdown } from "@/components/MathMarkdown";

export type BuilderQuestion = {
  id: string;
  topic: string;
  subtopic: string;
  difficulty: number;
  stem: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  responseType: string;
  answer?: { value: number | string; unit?: string; tolerance?: number } | null;
};

const choiceLabels = ["ก", "ข", "ค", "ง"];
const spaceClass = {
  compact: "min-h-24",
  standard: "min-h-40",
  generous: "min-h-60",
} as const;

const productModes = [
  { id: "custom", label: "กำหนดเอง", note: "เลือกหัวข้อ ระดับ และจำนวนข้อเอง", amount: 5, difficulty: "all", writing: "standard" },
  { id: "daily", label: "โจทย์ฟรีรายวัน", note: "1 ข้อจบในหน้าเดียว พร้อมพื้นที่คิด", amount: 1, difficulty: "all", writing: "generous" },
  { id: "free-5", label: "ของแจกฟรี 5 ข้อ", note: "ชิมคุณภาพ กระจายหัวข้อและระดับ", amount: 5, difficulty: "all", writing: "standard" },
  { id: "mini-10", label: "มินิเซต 10 ข้อ", note: "สินค้าราคาย่อมเยาสำหรับฝึกหนึ่งรอบ", amount: 10, difficulty: "all", writing: "standard" },
  { id: "chapter-30", label: "ตะลุยบท 30 ข้อ", note: "ฝึกแกนสำคัญให้ครบหลายรูปแบบ", amount: 30, difficulty: "all", writing: "standard" },
  { id: "posn-40", label: "เตรียม สอวน. 40 ข้อ", note: "เน้นระดับกลางถึงยากและการอธิบายเหตุผล", amount: 40, difficulty: "advanced", writing: "generous" },
  { id: "all", label: "คลังทั้งบท", note: "ใช้ทุกข้อที่มีตามตัวกรองปัจจุบัน", amount: "all", difficulty: "all", writing: "standard" },
] as const;

type ProductMode = (typeof productModes)[number]["id"];

function balancedOrder(rows: BuilderQuestion[], seed: number) {
  const buckets = new Map<string, BuilderQuestion[]>();
  for (const row of rows) {
    const key = row.subtopic;
    const bucket = buckets.get(key) ?? [];
    bucket.push(row);
    buckets.set(key, bucket);
  }
  const keys = [...buckets.keys()].sort();
  if (!keys.length) return [];
  const keyOffset = seed % keys.length;
  const rotatedKeys = [...keys.slice(keyOffset), ...keys.slice(0, keyOffset)];
  const difficultyPattern = [1, 2, 3, 4, 5];
  const queues = rotatedKeys.map((key, keyIndex) => {
    const targetDifficulty = difficultyPattern[(keyIndex + seed) % difficultyPattern.length];
    return [...(buckets.get(key) ?? [])].sort((a, b) =>
      Math.abs(a.difficulty - targetDifficulty) - Math.abs(b.difficulty - targetDifficulty)
      || a.difficulty - b.difficulty
      || a.id.localeCompare(b.id));
  });
  const output: BuilderQuestion[] = [];
  for (let index = 0; queues.some((queue) => index < queue.length); index += 1) {
    for (const queue of queues) if (queue[index]) output.push(queue[index]);
  }
  return output;
}

function shouldShowAnswerValue(question: BuilderQuestion) {
  if (!question.answer) return false;
  if (question.responseType === "numeric") return true;
  const answer = String(question.answer.value).trim();
  return Boolean(answer) && !question.explanation.trim().startsWith(answer);
}

export default function SheetBuilder({ questions }: { questions: BuilderQuestion[] }) {
  const topics = useMemo(() => [...new Set(questions.map((q) => q.topic))].sort(), [questions]);
  const initialTopic = topics.find((item) => item === "พอลิเมอร์") ?? topics[0] ?? "";
  const [topic, setTopic] = useState(initialTopic);
  const [subtopic, setSubtopic] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [amount, setAmount] = useState(5);
  const [productMode, setProductMode] = useState<ProductMode>("free-5");
  const [edition, setEdition] = useState<"student" | "tutor">("student");
  const [writingSpace, setWritingSpace] = useState<keyof typeof spaceClass>("standard");
  const [seed, setSeed] = useState(0);
  const [watermark, setWatermark] = useState("");
  const [customWatermark, setCustomWatermark] = useState("");
  const watermarkText = watermark === "custom" ? customWatermark.trim() : watermark;

  const topicQuestions = useMemo(() => questions.filter((q) => q.topic === topic), [questions, topic]);
  const subtopics = useMemo(
    () => [...new Set(topicQuestions.map((q) => q.subtopic))].sort(),
    [topicQuestions],
  );

  const filteredQuestions = useMemo(
    () => topicQuestions
      .filter((q) => subtopic === "all" || q.subtopic === subtopic)
      .filter((q) => difficulty === "all" || (difficulty === "advanced" ? q.difficulty >= 3 : q.difficulty === Number(difficulty)))
      .sort((a, b) => a.difficulty - b.difficulty || a.id.localeCompare(b.id)),
    [topicQuestions, subtopic, difficulty],
  );

  useEffect(() => {
    setAmount((current) => Math.min(Math.max(1, current), Math.max(1, filteredQuestions.length)));
  }, [filteredQuestions.length]);

  const selected = useMemo(() => {
    if (!filteredQuestions.length) return [];
    return balancedOrder(filteredQuestions, seed).slice(0, amount);
  }, [filteredQuestions, seed, amount]);

  function applyProductMode(nextMode: ProductMode) {
    const mode = productModes.find((item) => item.id === nextMode) ?? productModes[0];
    setProductMode(nextMode);
    if (nextMode === "custom") return;
    setSubtopic("all");
    setDifficulty(mode.difficulty);
    setWritingSpace(mode.writing as keyof typeof spaceClass);
    setAmount(mode.amount === "all" ? topicQuestions.length : Math.min(mode.amount, Math.max(1, topicQuestions.length)));
    setSeed(0);
  }

  function printPdf() {
    document.title = `CHEM-PM-${topic || "worksheet"}`;
    window.print();
  }

  async function exportDocx() {
    if (!selected.length) return;
    let response: Response;
    try {
      response = await fetch("/api/sheet-export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: topic,
          edition,
          writing_space: writingSpace,
          watermark: watermarkText,
          questions: selected.map((question) => ({
            stem: question.stem,
            subtopic: question.subtopic,
            difficulty: question.difficulty,
            response_type: question.responseType,
            choices: question.choices,
            correct_index: question.correctIndex,
            explanation: question.explanation,
            answer: question.answer ?? null,
          })),
        }),
      });
    } catch {
      alert("เชื่อมต่อระบบสร้าง DOCX ไม่ได้ ลองอีกครั้ง");
      return;
    }
    if (!response.ok) {
      let message = "สร้าง DOCX ไม่สำเร็จ";
      try {
        const data = (await response.json()) as { error?: string };
        if (data.error) message = data.error;
      } catch { /* keep default message */ }
      alert(message);
      return;
    }
    const blob = await response.blob();
    const disposition = response.headers.get("Content-Disposition") ?? "";
    const match = disposition.match(/filename\*=UTF-8''([^;]+)/);
    const fileName = match ? decodeURIComponent(match[1]) : `CHEM-PM-${topic}-${edition}.docx`;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  function changeTopic(nextTopic: string) {
    setTopic(nextTopic);
    setSubtopic("all");
    setSeed(0);
    setProductMode("custom");
  }

  return (
    <main className="builder-screen min-h-screen bg-[#f4f1eb] text-[#202b33]">
      <header className="builder-topbar border-b border-[#d6d0c5] bg-[#fffefa]">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-3">
          <div className="flex items-baseline gap-4">
            <Link href="/" className="text-lg font-extrabold text-[#203b4d]">CHEM P&apos;M</Link>
            <span className="text-sm font-semibold text-[#6d7478]">สร้างชีทของฉัน</span>
          </div>
          <nav className="flex items-center gap-2 text-sm font-semibold">
            <Link href="/content-builder" className="px-3 py-1 text-[#6d7478] hover:text-[#203b4d]">ชีทเนื้อหา</Link>
            <span className="border-b-2 border-[#c86543] px-3 py-1 text-[#203b4d]">ชุดโจทย์</span>
            <small className="ml-3 font-normal text-[#6d7478]">{questions.length} โจทย์</small>
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-5 p-5 lg:grid-cols-[330px_minmax(0,1fr)]">
        <aside className="builder-controls h-fit border border-[#d6d0c5] bg-[#fffefa] p-5 lg:sticky lg:top-5">
          <h1 className="text-xl font-bold text-[#203b4d]">เลือกแล้วสร้าง PDF</h1>
          <p className="mt-1 text-sm leading-6 text-[#6d7478]">เลือกแบบสินค้า หรือกำหนดจำนวนและพื้นที่เขียนเอง</p>

          <div className="mt-6 space-y-5">
            <label className="block text-sm font-semibold">
              รูปแบบชีท
              <select
                value={productMode}
                onChange={(event) => applyProductMode(event.target.value as ProductMode)}
                className="mt-2 w-full border border-[#cfc8bb] bg-white px-3 py-2.5 font-normal"
              >
                {productModes.map((mode) => <option key={mode.id} value={mode.id}>{mode.label}</option>)}
              </select>
              <small className="mt-1 block font-normal leading-5 text-[#6d7478]">{productModes.find((mode) => mode.id === productMode)?.note}</small>
            </label>

            <label className="block text-sm font-semibold">
              1. บทเรียน
              <select
                id="builder-topic"
                value={topic}
                onChange={(event) => changeTopic(event.target.value)}
                onInput={(event) => changeTopic((event.target as HTMLSelectElement).value)}
                className="mt-2 w-full border border-[#cfc8bb] bg-white px-3 py-2.5 font-normal"
              >
                {topics.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>

            <label className="block text-sm font-semibold">
              2. หัวข้อย่อย
              <select
                id="builder-subtopic"
                value={subtopic}
                onChange={(event) => { setSubtopic(event.target.value); setProductMode("custom"); }}
                onInput={(event) => { setSubtopic((event.target as HTMLSelectElement).value); setProductMode("custom"); }}
                className="mt-2 w-full border border-[#cfc8bb] bg-white px-3 py-2.5 font-normal"
              >
                <option value="all">ทุกหัวข้อย่อย</option>
                {subtopics.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>

            <div>
              <p className="text-sm font-semibold">3. ระดับโจทย์</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  ["all", "ทุกระดับ"],
                  ["advanced", "ระดับ 3–5"],
                  ["1", "พื้นฐาน"],
                  ["2", "ระดับ 2"],
                  ["3", "ระดับ 3"],
                  ["4", "ระดับ 4"],
                  ["5", "ระดับ 5"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => { setDifficulty(value); setProductMode("custom"); }}
                    className={`border px-2 py-2 text-xs ${difficulty === value ? "border-[#c86543] bg-[#f8f5ee] font-bold text-[#203b4d]" : "border-[#cfc8bb]"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="question-amount" className="block text-sm font-semibold">
              4. จำนวนข้อ
              <input
                id="question-amount"
                type="number"
                min={1}
                max={Math.max(1, filteredQuestions.length)}
                value={Math.min(amount, Math.max(1, filteredQuestions.length))}
                onChange={(event) => { setAmount(Math.min(Math.max(1, Number(event.target.value) || 1), Math.max(1, filteredQuestions.length))); setProductMode("custom"); }}
                className="mt-2 w-full border border-[#cfc8bb] px-3 py-2.5 font-normal"
              />
              </label>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[10, 20, 50].map((count) => (
                  <button key={count} type="button" disabled={count > filteredQuestions.length} onClick={() => { setAmount(count); setProductMode("custom"); }} className="border border-[#cfc8bb] px-1 py-1.5 text-xs disabled:cursor-not-allowed disabled:text-[#cfc8bb]">{count}</button>
                ))}
                <button type="button" disabled={!filteredQuestions.length} onClick={() => { setAmount(filteredQuestions.length); setProductMode("custom"); }} className="border border-[#c86543] px-1 py-1.5 text-xs font-bold text-[#c86543] disabled:border-[#cfc8bb] disabled:text-[#cfc8bb]">ทั้งหมด</button>
              </div>
              <p className="mt-2 text-right text-xs text-[#6d7478]">มีตรงตามตัวเลือก {filteredQuestions.length} ข้อ</p>
            </div>

            <fieldset>
              <legend className="text-sm font-semibold">5. พื้นที่เขียนต่อข้อ</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  ["compact", "น้อย"],
                  ["standard", "พอดี"],
                  ["generous", "มาก"],
                ].map(([value, label]) => (
                  <label key={value} className={`cursor-pointer border px-2 py-2 text-center text-xs ${writingSpace === value ? "border-[#c86543] bg-[#f8f5ee] font-bold text-[#203b4d]" : "border-[#cfc8bb]"}`}>
                    <input
                      type="radio"
                      className="sr-only"
                      checked={writingSpace === value}
                      onChange={() => { setWritingSpace(value as keyof typeof spaceClass); setProductMode("custom"); }}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold">6. ฉบับ</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className={`cursor-pointer border px-3 py-2 text-center text-sm ${edition === "student" ? "border-[#c86543] bg-[#f8f5ee] font-bold text-[#203b4d]" : "border-[#cfc8bb]"}`}>
                  <input type="radio" className="sr-only" checked={edition === "student"} onChange={() => setEdition("student")} />
                  นักเรียน
                </label>
                <label className={`cursor-pointer border px-3 py-2 text-center text-sm ${edition === "tutor" ? "border-[#c86543] bg-[#f8f5ee] font-bold text-[#203b4d]" : "border-[#cfc8bb]"}`}>
                  <input type="radio" className="sr-only" checked={edition === "tutor"} onChange={() => setEdition("tutor")} />
                  ครู + เฉลย
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold">7. ลายน้ำ (PDF และ DOCX)</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  ["", "ไม่มี"],
                  ["CHEM P'M", "CHEM P'M"],
                  ["custom", "กำหนดเอง"],
                ].map(([value, label]) => (
                  <label key={value} className={`cursor-pointer border px-2 py-2 text-center text-xs ${watermark === value ? "border-[#c86543] bg-[#f8f5ee] font-bold text-[#203b4d]" : "border-[#cfc8bb]"}`}>
                    <input type="radio" className="sr-only" checked={watermark === value} onChange={() => setWatermark(value)} />
                    {label}
                  </label>
                ))}
              </div>
              {watermark === "custom" && (
                <input
                  type="text"
                  value={customWatermark}
                  onChange={(event) => setCustomWatermark(event.target.value)}
                  placeholder="เช่น ตัวอย่าง / เฉพาะครู"
                  maxLength={40}
                  className="mt-2 w-full border border-[#cfc8bb] px-3 py-2 font-normal"
                />
              )}
            </fieldset>
          </div>

          <div className="mt-6 grid gap-2">
            <button type="button" onClick={() => setSeed((value) => value + Math.max(1, amount))} className="border border-[#8c8c86] px-4 py-3 text-sm font-bold">
              สุ่มชุดใหม่
            </button>
            <button type="button" onClick={printPdf} disabled={!selected.length} className="bg-[#203b4d] px-4 py-3 text-sm font-bold text-white disabled:bg-[#cfc8bb]">
              สร้าง / บันทึก PDF
            </button>
            <button type="button" onClick={exportDocx} disabled={!selected.length} className="border border-[#203b4d] px-4 py-3 text-sm font-bold text-[#203b4d] disabled:border-[#cfc8bb] disabled:text-[#cfc8bb]">
              ดาวน์โหลด DOCX
            </button>
          </div>
        </aside>

        <section className="builder-preview">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-bold">ตัวอย่างก่อนพิมพ์</h2>
              <p className="text-sm text-[#6d7478]">โจทย์ {selected.length} ข้อ · {edition === "student" ? "ฉบับนักเรียน" : "ฉบับครู"}{watermarkText ? ` · ลายน้ำ "${watermarkText}"` : ""}</p>
            </div>
            <span className="text-xs text-[#6d7478]">PDF: กด “สร้าง / บันทึก PDF” แล้วเลือก “บันทึกเป็น PDF” · DOCX: กด “ดาวน์โหลด DOCX”</span>
          </div>

          <article className="print-document sheet-print-document mx-auto min-h-[297mm] max-w-[210mm] bg-[#fffefa] px-[15mm] py-[13mm] shadow-lg">
            <header className="sheet-head">
              <div className="sheet-head-left">
                <b className="sheet-brand">CHEM P&apos;M</b>
                <h1 className="sheet-title">{topic}</h1>
              </div>
              <span className="sheet-edition">{edition === "student" ? "ฉบับนักเรียน" : "ฉบับครู + เฉลยละเอียด"}</span>
            </header>
            <div className="sheet-meta">
              <span>ชื่อ __________________________________</span>
              <span>วันที่ __________________</span>
            </div>

            {selected.length ? (
              <div className="sheet-questions">
                {selected.map((question, index) => (
                  <section key={question.id} className="worksheet-question">
                    <div className="sheet-q-head">
                      <span className="sheet-q-no">ข้อ {index + 1}</span>
                      <span className="sheet-q-tag">{question.subtopic} · ระดับ {question.difficulty}</span>
                    </div>
                    <MathMarkdown className="sheet-stem">{question.stem}</MathMarkdown>
                    <ol className="sheet-choices">
                      {question.choices.map((choice, choiceIndex) => (
                        <li key={choiceIndex} className="sheet-choice">
                          <b className="sheet-choice-label">{choiceLabels[choiceIndex]}</b>
                          <MathMarkdown>{choice}</MathMarkdown>
                        </li>
                      ))}
                    </ol>

                    {edition === "student" ? (
                      <div className={`sheet-work ${spaceClass[writingSpace]}`}>
                        <b className="sheet-work-label">พื้นที่ทำโจทย์</b>
                        <div className="sheet-work-lines">
                          <i />
                          <i />
                          {writingSpace === "generous" && <i />}
                        </div>
                      </div>
                    ) : (
                      <div className="sheet-answer">
                        <div className="sheet-answer-head">
                          <span className="sheet-answer-badge">เฉลย</span>
                          <span className="sheet-answer-key">
                            {question.responseType === "short_answer" || question.responseType === "written_solution" ? "แนวคำตอบ" : "คำตอบ"}
                            {question.responseType === "multiple_choice" ? (
                              `: ข้อ ${choiceLabels[question.correctIndex] ?? "—"}`
                            ) : question.answer && shouldShowAnswerValue(question) ? (
                              <>: {question.answer.value}{question.answer.unit ? ` ${question.answer.unit}` : ""}</>
                            ) : null}
                          </span>
                        </div>
                        <MathMarkdown className="sheet-answer-expl">{question.explanation || "ใช้หลักการตามหัวข้อและตรวจหน่วยก่อนสรุปคำตอบ"}</MathMarkdown>
                      </div>
                    )}
                  </section>
                ))}
              </div>
            ) : (
              <p className="mt-16 text-center text-[#6d7478]">ไม่มีโจทย์ตรงกับตัวเลือกนี้ ลองเปลี่ยนระดับหรือหัวข้อย่อย</p>
            )}

            <div className="sheet-footer">CHEM P&apos;M · {topic} · {edition === "student" ? "ฉบับนักเรียน" : "ฉบับครู"}</div>

            {watermarkText && (
              <div className="sheet-watermark" aria-hidden="true">
                <span>{watermarkText}</span>
              </div>
            )}
          </article>
        </section>
      </div>
    </main>
  );
}
