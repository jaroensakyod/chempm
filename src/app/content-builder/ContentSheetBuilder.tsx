"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MathMarkdown } from "@/components/MathMarkdown";

export type ContentSection = { id: string; title: string; body: string };
export type ContentLesson = {
  id: string;
  title: string;
  questionTopic: string;
  status: "published" | "draft";
  intro: string;
  sections: ContentSection[];
};
export type ContentPracticeQuestion = {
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
const ALL_SECTIONS_ID = "__all_sections__";

const contentModes = [
  { id: "custom", label: "กำหนดเอง", note: "เลือกหัวข้อ ระดับเนื้อหา และจำนวนแบบฝึกเอง", allSections: false, detail: "compact", noteSpace: "standard", practice: 3, edition: "student" },
  { id: "free-sample", label: "ของแจกฟรี", note: "หนึ่งหัวข้อแบบกระชับ พร้อมแบบฝึกและพื้นที่จด", allSections: false, detail: "compact", noteSpace: "standard", practice: 3, edition: "student" },
  { id: "summary", label: "ชีทสรุปทั้งบท", note: "รวมทุกหัวข้อแบบสรุปแก่น พร้อมแบบฝึกท้ายบท", allSections: true, detail: "compact", noteSpace: "standard", practice: 10, edition: "student" },
  { id: "mini-course", label: "คอร์สราคาย่อมเยา", note: "เนื้อหาครบทั้งบท แบบกระชับ และแบบฝึก 20 ข้อ", allSections: true, detail: "compact", noteSpace: "large", practice: 20, edition: "student" },
  { id: "full-chapter", label: "เนื้อหาเต็มทั้งบท", note: "ใช้ทุกหัวข้อ เนื้อหาเต็ม และแบบฝึกทั้งหมดที่มี", allSections: true, detail: "full", noteSpace: "large", practice: "all", edition: "student" },
  { id: "tutor-guide", label: "คู่มือครูเต็มบท", note: "เนื้อหาเต็ม เฉลย และแนวสอนสำหรับทุกข้อ", allSections: true, detail: "full", noteSpace: "large", practice: "all", edition: "tutor" },
] as const;

type ContentMode = (typeof contentModes)[number]["id"];

function shouldShowAnswerValue(question: ContentPracticeQuestion) {
  if (!question.answer) return false;
  if (question.responseType === "numeric") return true;
  const answer = String(question.answer.value).trim();
  return Boolean(answer) && !question.explanation.trim().startsWith(answer);
}

function compactMarkdown(body: string) {
  const clean = body.trim();
  const blocks = clean.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const selected = new Set<number>();
  blocks.slice(0, 3).forEach((_, index) => selected.add(index));
  blocks.forEach((block, index) => {
    if (/^!\[[^\]]+\]\([^)]+\)/.test(block)) selected.add(index);
    if (/^\||กฎเหล็ก|สูตรลัด|จำไว้|ระวัง|จุดพลาด|ขั้นตอน|สรุป/.test(block)) selected.add(index);
  });
  const exampleIndex = blocks.findIndex((block) => /\*\*ตัวอย่าง/.test(block));
  if (exampleIndex >= 0) {
    for (let index = exampleIndex; index <= Math.min(exampleIndex + 4, blocks.length - 1); index += 1) selected.add(index);
  }
  const imageBlocks = [...selected].filter((index) => /^!\[[^\]]+\]\([^)]+\)/.test(blocks[index]));
  const prioritized = [...new Set([...imageBlocks, ...selected])].slice(0, 11);
  return prioritized
    .sort((a, b) => a - b)
    .map((index) => blocks[index])
    .join("\n\n");
}

function visualCount(body: string) {
  return (body.match(/!\[[^\]]+\]\([^)]+\)/g) ?? []).length;
}

function normalizedTokens(value: string) {
  return value
    .replace(/^\s*\d+(?:\.\d+)*[.\s-]*/, "")
    .split(/\s+|และ|จาก|ด้วย|ของ|ที่|ใน|กับ|แบบ|[—–:(),/]/)
    .map((token) => token.replace(/^(การ|ความ|สูตร)/, "").replace(/[^ก-๙A-Za-z0-9]/g, ""))
    .filter((token) => token.length >= 3);
}

function matchesSection(question: ContentPracticeQuestion, sectionTitle: string) {
  const sectionText = sectionTitle.replace(/\s+/g, "").toLowerCase();
  return normalizedTokens(question.subtopic).some((token) => sectionText.includes(token.toLowerCase()));
}

export default function ContentSheetBuilder({
  lessons,
  questions,
}: {
  lessons: ContentLesson[];
  questions: ContentPracticeQuestion[];
}) {
  const initialLesson = [...lessons].reverse().find((lesson) => lesson.status === "draft")
    ?? lessons.find((lesson) => lesson.id.includes("05-mole"))
    ?? lessons[0];
  const [lessonId, setLessonId] = useState(initialLesson?.id ?? "");
  const [sectionId, setSectionId] = useState(initialLesson?.sections[0]?.id ?? "");
  const [contentMode, setContentMode] = useState<ContentMode>("free-sample");
  const [detail, setDetail] = useState<"compact" | "full">("compact");
  const [showIntro, setShowIntro] = useState(true);
  const [noteSpace, setNoteSpace] = useState<"none" | "standard" | "large">("standard");
  const [practiceCount, setPracticeCount] = useState(3);
  const [edition, setEdition] = useState<"student" | "tutor">("student");
  const [seed, setSeed] = useState(0);

  const lesson = lessons.find((item) => item.id === lessonId) ?? lessons[0];
  const allSections = sectionId === ALL_SECTIONS_ID;
  const section = lesson?.sections.find((item) => item.id === sectionId) ?? lesson?.sections[0];
  const sectionTitle = allSections ? "รวมทุกหัวข้อในบท" : section?.title ?? "";
  const body = allSections
    ? (lesson?.sections ?? []).map((item) => {
        const sectionBody = detail === "compact" ? compactMarkdown(item.body) : item.body;
        return `## ${item.title}\n\n${sectionBody}`;
      }).join("\n\n")
    : detail === "compact" ? compactMarkdown(section?.body ?? "") : section?.body ?? "";
  const practicePool = useMemo(() => {
    const sameLesson = questions
      .filter((question) => question.topic === lesson?.questionTopic)
      .sort((a, b) => a.difficulty - b.difficulty || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (allSections) return sameLesson;
    const sectionMatches = sameLesson.filter((question) => matchesSection(question, section?.title ?? ""));
    return sectionMatches.length ? sectionMatches : sameLesson;
  }, [questions, lesson?.questionTopic, section?.title, allSections]);

  useEffect(() => {
    setPracticeCount((current) => Math.min(current, practicePool.length));
  }, [practicePool.length]);

  const practice = useMemo(() => {
    if (!practicePool.length || practiceCount === 0) return [];
    const offset = seed % practicePool.length;
    return [...practicePool.slice(offset), ...practicePool.slice(0, offset)].slice(0, practiceCount);
  }, [practicePool, practiceCount, seed]);

  function applyContentMode(nextMode: ContentMode) {
    const mode = contentModes.find((item) => item.id === nextMode) ?? contentModes[0];
    setContentMode(nextMode);
    if (nextMode === "custom") return;
    setSectionId(mode.allSections ? ALL_SECTIONS_ID : lesson?.sections[0]?.id ?? "");
    setDetail(mode.detail);
    setShowIntro(true);
    setNoteSpace(mode.noteSpace);
    setEdition(mode.edition);
    const lessonQuestionCount = questions.filter((question) => question.topic === lesson?.questionTopic).length;
    setPracticeCount(mode.practice === "all" ? lessonQuestionCount : Math.min(mode.practice, lessonQuestionCount));
    setSeed(0);
  }

  function changeLesson(nextId: string) {
    const next = lessons.find((item) => item.id === nextId);
    setLessonId(nextId);
    const mode = contentModes.find((item) => item.id === contentMode) ?? contentModes[0];
    setSectionId(mode.allSections ? ALL_SECTIONS_ID : next?.sections[0]?.id ?? "");
    const nextQuestionCount = questions.filter((question) => question.topic === next?.questionTopic).length;
    setPracticeCount(mode.practice === "all" ? nextQuestionCount : Math.min(mode.practice, nextQuestionCount));
    setSeed(0);
  }

  function printPdf() {
    document.title = `CHEM-PM-content-${lesson?.title ?? "sheet"}`;
    window.print();
  }

  return (
    <main className="builder-screen min-h-screen bg-[#f4f1eb] text-[#202b33]">
      <header className="builder-topbar border-b border-[#d6d0c5] bg-[#fffefa]">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-3">
          <div className="flex items-baseline gap-4">
            <Link href="/" className="text-lg font-extrabold text-[#203b4d]">CHEM P&apos;M</Link>
            <span className="text-sm font-semibold text-[#6d7478]">สร้างชีทของฉัน</span>
          </div>
          <nav className="flex gap-2 text-sm font-semibold">
            <span className="border-b-2 border-[#c86543] px-3 py-1 text-[#203b4d]">ชีทเนื้อหา</span>
            <Link href="/sheet-builder" className="px-3 py-1 text-[#6d7478] hover:text-[#203b4d]">ชุดโจทย์</Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-5 p-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="builder-controls h-fit border border-[#d6d0c5] bg-[#fffefa] p-5 lg:sticky lg:top-5">
          <h1 className="text-xl font-bold text-[#203b4d]">สร้างชีทเนื้อหา</h1>
          <p className="mt-1 text-sm leading-6 text-[#6d7478]">เลือกสิ่งที่จะสอน แล้วจัดเป็นเอกสารอ่าน–จด–ฝึกในชุดเดียว</p>

          <div className="mt-6 space-y-5">
            <label className="block text-sm font-semibold">
              รูปแบบชีท
              <select
                value={contentMode}
                onChange={(event) => applyContentMode(event.target.value as ContentMode)}
                className="mt-2 w-full border border-[#cfc8bb] bg-white px-3 py-2.5 font-normal"
              >
                {contentModes.map((mode) => <option key={mode.id} value={mode.id}>{mode.label}</option>)}
              </select>
              <small className="mt-1 block font-normal leading-5 text-[#6d7478]">{contentModes.find((mode) => mode.id === contentMode)?.note}</small>
            </label>

            <label className="block text-sm font-semibold">
              1. บทเรียน
              <select
                id="content-lesson"
                value={lesson?.id ?? ""}
                onChange={(event) => changeLesson(event.target.value)}
                className="mt-2 w-full border border-[#cfc8bb] bg-white px-3 py-2.5 font-normal"
              >
                {lessons.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.status === "draft" ? `ใหม่ · ${item.title} (รอตรวจ)` : item.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-semibold">
              2. หัวข้อที่จะสอน
              <select
                id="content-section"
                value={allSections ? ALL_SECTIONS_ID : section?.id ?? ""}
                onChange={(event) => { setSectionId(event.target.value); setContentMode("custom"); }}
                className="mt-2 w-full border border-[#cfc8bb] bg-white px-3 py-2.5 font-normal"
              >
                <option value={ALL_SECTIONS_ID}>รวมทุกหัวข้อในบท</option>
                {lesson?.sections.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}{visualCount(item.body) ? ` · ภาพ ${visualCount(item.body)}` : ""}
                  </option>
                ))}
              </select>
            </label>

            <fieldset>
              <legend className="text-sm font-semibold">3. ระดับรายละเอียด</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[["compact", "สรุปแก่น"], ["full", "เนื้อหาเต็ม"]].map(([value, label]) => (
                  <label key={value} className={`cursor-pointer border px-3 py-2 text-center text-sm ${detail === value ? "border-[#c86543] bg-[#f8f5ee] font-bold text-[#203b4d]" : "border-[#cfc8bb]"}`}>
                    <input type="radio" className="sr-only" checked={detail === value} onChange={() => { setDetail(value as "compact" | "full"); setContentMode("custom"); }} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
              <input type="checkbox" checked={showIntro} onChange={(event) => { setShowIntro(event.target.checked); setContentMode("custom"); }} className="size-4 accent-[#c86543]" />
              ใส่ภาพรวมก่อนเริ่มบท
            </label>

            <fieldset>
              <legend className="text-sm font-semibold">4. พื้นที่จด</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[["none", "ไม่มี"], ["standard", "พอดี"], ["large", "มาก"]].map(([value, label]) => (
                  <label key={value} className={`cursor-pointer border px-2 py-2 text-center text-xs ${noteSpace === value ? "border-[#c86543] bg-[#f8f5ee] font-bold text-[#203b4d]" : "border-[#cfc8bb]"}`}>
                    <input type="radio" className="sr-only" checked={noteSpace === value} onChange={() => { setNoteSpace(value as "none" | "standard" | "large"); setContentMode("custom"); }} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="practice-amount" className="block text-sm font-semibold">
              5. {allSections ? "แบบฝึกท้ายบท" : "แบบฝึกท้ายหัวข้อ"}
              <input id="practice-amount" type="number" min="0" max={practicePool.length} value={practiceCount} onChange={(event) => { setPracticeCount(Math.min(Math.max(0, Number(event.target.value) || 0), practicePool.length)); setContentMode("custom"); }} className="mt-2 w-full border border-[#cfc8bb] px-3 py-2.5 font-normal" />
              </label>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[3, 10, 20].map((count) => (
                  <button key={count} type="button" disabled={count > practicePool.length} onClick={() => { setPracticeCount(count); setContentMode("custom"); }} className="border border-[#cfc8bb] px-1 py-1.5 text-xs disabled:cursor-not-allowed disabled:text-[#cfc8bb]">{count}</button>
                ))}
                <button type="button" disabled={!practicePool.length} onClick={() => { setPracticeCount(practicePool.length); setContentMode("custom"); }} className="border border-[#c86543] px-1 py-1.5 text-xs font-bold text-[#c86543] disabled:border-[#cfc8bb] disabled:text-[#cfc8bb]">ทั้งหมด</button>
              </div>
              <p className="mt-2 text-right text-xs text-[#6d7478]">
                {allSections ? "มีในบทนี้" : "มีตรงกับหัวข้อนี้"} {practicePool.length} ข้อ
              </p>
            </div>

            <fieldset>
              <legend className="text-sm font-semibold">6. ฉบับ</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[["student", "นักเรียน"], ["tutor", "ครู + แนวสอน"]].map(([value, label]) => (
                  <label key={value} className={`cursor-pointer border px-3 py-2 text-center text-sm ${edition === value ? "border-[#c86543] bg-[#f8f5ee] font-bold text-[#203b4d]" : "border-[#cfc8bb]"}`}>
                    <input type="radio" className="sr-only" checked={edition === value} onChange={() => { setEdition(value as "student" | "tutor"); setContentMode("custom"); }} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="mt-6 grid gap-2">
            <button type="button" onClick={() => setSeed((value) => value + Math.max(1, practiceCount))} className="border border-[#8c8c86] px-4 py-3 text-sm font-bold">เปลี่ยนแบบฝึก</button>
            <button type="button" onClick={printPdf} className="bg-[#203b4d] px-4 py-3 text-sm font-bold text-white">สร้าง / บันทึก PDF</button>
          </div>
        </aside>

        <section className="builder-preview min-w-0">
          <div className="mb-3 flex items-end justify-between px-1">
            <div>
              <h2 className="font-bold text-[#203b4d]">ตัวอย่างชีทเนื้อหา</h2>
              <p className="text-sm text-[#6d7478]">{sectionTitle} · {edition === "student" ? "ฉบับนักเรียน" : "ฉบับครู"}</p>
            </div>
            <span className="text-xs text-[#6d7478]">กดสร้าง PDF แล้วเลือก “บันทึกเป็น PDF”</span>
          </div>

          <article className="content-print print-document mx-auto min-h-[297mm] w-[210mm] bg-[#fffefa] px-[15mm] py-[13mm] shadow-lg">
            <header className="flex items-end justify-between border-b-2 border-[#203b4d] pb-3">
              <div>
                <span className="text-sm font-extrabold tracking-wide text-[#203b4d]">CHEM P&apos;M</span>
                <h1 className="mt-1 text-2xl font-bold text-[#203b4d]">{lesson?.title}</h1>
              </div>
              <div className="text-right text-xs text-[#6d7478]">
                <span>{edition === "student" ? "ฉบับนักเรียน" : "ฉบับครู"}</span>
                {lesson?.status === "draft" && <p className="mt-1 font-bold text-[#c86543]">ฉบับรอตรวจ</p>}
              </div>
            </header>
            <div className="mt-3 flex justify-between text-xs text-[#6d7478]">
              <span>ชื่อ __________________________________</span>
              <span>วันที่ __________________</span>
            </div>

            <section className="mt-7">
              <div className="flex items-start gap-4">
                <b className="text-3xl leading-none text-[#c86543]">{allSections ? "ALL" : String((lesson?.sections.indexOf(section!) ?? 0) + 1).padStart(2, "0")}</b>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6d7478]">LESSON NOTE</p>
                  <h2 className="mt-1 text-xl font-bold text-[#203b4d]">{sectionTitle}</h2>
                </div>
              </div>

              {showIntro && lesson?.intro && (
                <div className="mt-5 border-l-4 border-[#ddb75f] bg-[#f8f5ee] px-4 py-3 text-[12px] leading-6">
                  <MathMarkdown>{lesson.intro}</MathMarkdown>
                </div>
              )}

              <MathMarkdown className="content-body mt-6 text-[12.5px] leading-6">{body}</MathMarkdown>
              {visualCount(body) > 0 && (
                <p className="mt-3 text-right text-[10px] text-[#6d7478]">ภาพประกอบต้นฉบับ {visualCount(body)} ภาพ</p>
              )}
            </section>

            {noteSpace !== "none" && (
              <section className={`content-note-space mt-8 ${noteSpace === "large" ? "min-h-52" : "min-h-32"}`}>
                <h3 className="text-sm font-bold text-[#203b4d]">บันทึกของฉัน</h3>
                <div className="mt-4 grid gap-8">
                  <i className="border-b border-[#a8a8a0]" />
                  <i className="border-b border-[#a8a8a0]" />
                  {noteSpace === "large" && <><i className="border-b border-[#a8a8a0]" /><i className="border-b border-[#a8a8a0]" /></>}
                </div>
              </section>
            )}

            {practice.length > 0 && (
              <section className="content-practice-page mt-10">
                <div className="flex items-baseline gap-3">
                  <b className="text-2xl text-[#c86543]">ลองทำ</b>
                  <span className="text-sm text-[#6d7478]">ตรวจว่าเข้าใจ ไม่ใช่แค่จำสูตร</span>
                </div>
                {practice.map((question, index) => (
                  <article key={question.id} className="content-question mt-6 break-inside-avoid">
                    <p className="text-xs font-bold text-[#6d7478]">ข้อ {index + 1} · {question.subtopic} · ระดับ {question.difficulty}</p>
                    <MathMarkdown className="mt-1 text-[12.5px] leading-6">{question.stem}</MathMarkdown>
                    <ol className="mt-2 grid list-none grid-cols-2 gap-x-8 gap-y-1 p-0 text-[12px]">
                      {question.choices.map((choice, choiceIndex) => (
                        <li key={choiceIndex} className="flex gap-2">
                          <b className="text-[#c86543]">{choiceLabels[choiceIndex]}</b>
                          <MathMarkdown>{choice}</MathMarkdown>
                        </li>
                      ))}
                    </ol>
                    <div className={`relative mt-3 min-h-[180mm] px-4 py-3 ${edition === "student" ? "border-t border-[#8c8c86] bg-white" : "border-l-4 border-[#c86543] bg-[#f8f5ee]"}`}>
                      {edition === "student" && <span className="absolute left-0 top-3 text-xs text-[#6d7478]">พื้นที่ทำโจทย์</span>}
                      {edition === "student" && (
                        <div className="absolute inset-x-0 top-14 grid gap-9">
                          {Array.from({ length: 8 }, (_, line) => <i key={line} className="border-b border-[#c7c3ba]" />)}
                        </div>
                      )}
                      <div className={edition === "student" ? "invisible" : ""} aria-hidden={edition === "student"}>
                        <div className="font-bold text-[#c86543]">
                          <span>{question.choices.length ? "ตอบ" : question.responseType === "numeric" ? "คำตอบ" : "แนวคำตอบ"}</span>
                          {question.choices.length ? (
                            ` ${choiceLabels[question.correctIndex] ?? ""}`
                          ) : question.answer && shouldShowAnswerValue(question) ? (
                            <MathMarkdown className="mt-1 font-normal text-[#3e474d]">
                              {`${question.answer.value}${question.answer.unit ? ` ${question.answer.unit}` : ""}`}
                            </MathMarkdown>
                          ) : null}
                        </div>
                        <MathMarkdown className="mt-1 text-[11.5px] leading-5">{question.explanation}</MathMarkdown>
                        <div className="mt-8 border-t border-[#d6d0c5] pt-4 text-xs leading-6 text-[#6d7478]">
                          <b className="text-[#203b4d]">แนวสอนหลังตรวจ</b><br />
                          ให้ผู้เรียนอธิบายเหตุผลด้วยคำของตนเอง แล้วชี้จุดที่ทำให้ตัวเลือกอื่นผิดทีละข้อ
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            )}

            <footer className="mt-10 flex justify-between border-t border-[#d6d0c5] pt-3 text-[9px] text-[#8b8e8d]">
              <span>CHEM P&apos;M · ชีทเนื้อหาเฉพาะบท</span>
              <span>{detail === "compact" ? "สรุปแก่น" : "เนื้อหาเต็ม"}</span>
            </footer>
          </article>
        </section>
      </div>
    </main>
  );
}
