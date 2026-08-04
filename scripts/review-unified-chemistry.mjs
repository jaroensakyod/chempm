import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const QUESTIONS_DIR = path.join(ROOT, "content", "questions");
const LESSON_DIR = path.join(ROOT, "content", "intake", "lessons");
const UNIFIED_DIR = path.join(ROOT, "content", "unified");
const REGISTER = path.join(UNIFIED_DIR, "review-register.json");
const REPORT = path.join(UNIFIED_DIR, "unified-chemistry-review-report.json");
const approve = process.argv.includes("--approve");

const expectedQuestionHash = "0de442089e5d454b89473bb3d1f549545a67b7782da705b15e6fabfbef9b70a8";
const expectedLessonHash = "3b6e4cb552fbab162cd334a7ab791dc342ba429ad77628eca34e8b6ae44e4703";
const expectedTopics = {
  "ทักษะพื้นฐานปฏิบัติการเคมี": 69,
  "โครงสร้างอะตอม": 98,
  "ตารางธาตุและสมบัติของธาตุ": 60,
  "พันธะเคมี": 60,
  "โมลและปริมาณสารสัมพันธ์": 64,
  "แก๊สและสมบัติของแก๊ส": 60,
  "สารละลาย": 62,
  "ของแข็งและของเหลว": 60
};

const normalizeText = (value) => String(value ?? "")
  .normalize("NFKC")
  .toLowerCase()
  .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
  .replace(/\\(?:mathrm|text|ce)\b/g, " ")
  .replace(/[^\p{L}\p{N}]+/gu, " ")
  .replace(/\s+/g, " ")
  .trim();

function fingerprint(question) {
  const payload = [
    normalizeText(question.stem),
    ...(question.choices ?? []).map(normalizeText),
    String(question.correct_index ?? "")
  ].join("\u0000");
  return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 20);
}

const questionFiles = fs.readdirSync(QUESTIONS_DIR).filter((file) => file.endsWith(".json")).sort();
const questions = questionFiles.flatMap((file) =>
  JSON.parse(fs.readFileSync(path.join(QUESTIONS_DIR, file), "utf8"))
    .map((question, index) => ({ ...question, source_file: file, source_index: index, fingerprint: fingerprint(question) }))
);
const lessonFiles = fs.readdirSync(LESSON_DIR).filter((file) => file.endsWith(".lesson.json")).sort();
const lessons = lessonFiles.map((file) => {
  const metadata = JSON.parse(fs.readFileSync(path.join(LESSON_DIR, file), "utf8"));
  const markdown = fs.readFileSync(path.join(LESSON_DIR, metadata.markdown_file), "utf8");
  return { file, metadata, markdown };
});

const questionSemantic = questions.map((question) => ({
  file: question.source_file,
  index: question.source_index,
  topic: question.topic,
  subtopic: question.subtopic,
  stem: question.stem,
  choices: question.choices,
  correct_index: question.correct_index,
  explanation: question.explanation,
  difficulty: question.difficulty,
  style: question.style ?? null
}));
const lessonSemantic = lessons.map(({ file, metadata, markdown }) => ({
  file,
  lesson_id: metadata.lesson_id,
  unit_id: metadata.unit_id,
  title: metadata.title,
  tracks: metadata.tracks,
  markdown_file: metadata.markdown_file,
  source: metadata.source,
  markdown
}));
const questionHash = crypto.createHash("sha256").update(JSON.stringify(questionSemantic)).digest("hex");
const lessonHash = crypto.createHash("sha256").update(JSON.stringify(lessonSemantic)).digest("hex");
const issues = [];
const issue = (condition, message) => { if (!condition) issues.push(message); };
const countBy = (rows, key) => Object.fromEntries(
  [...new Set(rows.map((row) => row[key]))].sort().map((value) => [value, rows.filter((row) => row[key] === value).length])
);

issue(questionFiles.length === 43, `expected 43 question files, found ${questionFiles.length}`);
issue(questions.length === 533, `expected 533 questions, found ${questions.length}`);
const actualTopics = countBy(questions, "topic");
issue(Object.keys(actualTopics).length === Object.keys(expectedTopics).length &&
  Object.entries(expectedTopics).every(([topic, count]) => actualTopics[topic] === count),
  "question topic distribution changed");
issue(questionHash === expectedQuestionHash, `question content changed: ${questionHash}`);
issue(lessonFiles.length === 12, `expected 12 lesson drafts, found ${lessonFiles.length}`);
issue(lessonHash === expectedLessonHash, `lesson content changed: ${lessonHash}`);
issue(new Set(questions.map((question) => question.fingerprint)).size === questions.length, "question fingerprints are not unique");

const stems = new Set();
const controlCharacters = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/;
for (const question of questions) {
  const where = `${question.source_file}#${question.source_index + 1}`;
  const stem = normalizeText(question.stem);
  issue(!stems.has(stem), `${where}: duplicate stem`);
  stems.add(stem);
  issue(question.stem?.trim().length >= 10, `${where}: stem is too short`);
  issue(Array.isArray(question.choices) && question.choices.length === 4, `${where}: expected four choices`);
  issue(new Set((question.choices ?? []).map((choice) => choice.trim())).size === 4, `${where}: choices are not unique`);
  issue(Number.isInteger(question.correct_index) && question.correct_index >= 0 && question.correct_index < 4,
    `${where}: correct_index is invalid`);
  issue(question.explanation?.trim().length >= 20, `${where}: explanation is too short`);
  issue(Number.isInteger(question.difficulty) && question.difficulty >= 1 && question.difficulty <= 5,
    `${where}: difficulty is invalid`);
  for (const text of [question.stem, question.explanation, ...(question.choices ?? [])]) {
    issue(!controlCharacters.test(text), `${where}: control character found`);
    issue(!/@@(?:CHEM_MATH|chem_math|MATH)/.test(text), `${where}: unreplaced placeholder found`);
    issue((text.match(/(?<!\\)\$/g) ?? []).length % 2 === 0, `${where}: unbalanced math delimiter`);
  }
}

for (const { file, metadata, markdown } of lessons) {
  issue(metadata.source?.kind === "original", `${file}: source is not recorded as original`);
  issue(metadata.source?.commercial_use_confirmed !== true, `${file}: chemistry review must not assert commercial rights`);
  issue(markdown.trimStart().startsWith("# "), `${file}: lesson title is missing`);
  issue((markdown.match(/^##\s+/gm) ?? []).length >= 8, `${file}: lesson has fewer than eight sections`);
  issue(markdown.length >= 5000, `${file}: lesson is too short`);
  issue(markdown.includes("Error log"), `${file}: Error log section is missing`);
  issue(!controlCharacters.test(markdown), `${file}: control character found`);
  issue(!/@@(?:CHEM_MATH|chem_math|MATH)/.test(markdown), `${file}: unreplaced placeholder found`);
}

const knownAnswers = [
  ["01-lab-basics-add.json", 2, "$2.7\\ \\mathrm{g/mL}$"],
  ["02-atomic-structure-styled.json", 2, "7"],
  ["03-periodic-table-add.json", 6, "Na > Al > Mg"],
  ["03-periodic-table-diagonal-oxides.json", 5, "Li ให้ออกไซด์ปกติ, Na ให้เปอร์ออกไซด์, K ให้ซุปเปอร์ออกไซด์"],
  ["04-chemical-bonding.json", 4, "C มีประจุฟอร์มัล $-1$ และ O มีประจุฟอร์มัล $+1$"],
  ["05-mole-stoichiometry.json", 0, null],
  ["06-gases.json", 11, null],
  ["08-solids-liquids-ladder.json", 6, "27.13 kJ"]
];
for (const [file, index, expected] of knownAnswers) {
  const question = questions.find((row) => row.source_file === file && row.source_index === index);
  issue(Boolean(question), `${file}#${index + 1}: reviewed anchor is missing`);
  if (question && expected != null) issue(question.choices[question.correct_index] === expected, `${file}#${index + 1}: reviewed answer changed`);
}

const register = JSON.parse(fs.readFileSync(REGISTER, "utf8"));
const reviewedAt = "2026-08-04";
if (approve && issues.length === 0) {
  register.reviewers = [
    ...(register.reviewers ?? []).filter((reviewer) => reviewer.id !== "codex-chemistry-second-pass"),
    { id: "codex-chemistry-second-pass", label: "Codex chemistry second-pass QA" }
  ];
  register.approved_question_fingerprints = questions.map((question) => question.fingerprint).sort();
  register.question_reviews = Object.fromEntries(questions.map((question) => [question.fingerprint, {
    status: "approved",
    reviewer: "Codex chemistry second-pass QA",
    reviewed_at: reviewedAt,
    source_file: question.source_file,
    source_index: question.source_index
  }]));
  register.approved_lesson_ids = lessons.map(({ metadata }) => metadata.lesson_id).sort();
  register.history = [
    ...(register.history ?? []).filter((entry) => entry.id !== "2026-08-04-unified-chemistry-audit"),
    {
      id: "2026-08-04-unified-chemistry-audit",
      reviewed_at: reviewedAt,
      reviewer: "Codex chemistry second-pass QA",
      questions: questions.length,
      lessons: lessons.length,
      question_sha256: questionHash,
      lesson_sha256: lessonHash,
      rights_approved: false
    }
  ];
  fs.writeFileSync(REGISTER, `${JSON.stringify(register, null, 2)}\n`, "utf8");

  for (const { file, metadata } of lessons) {
    metadata.status = "chemistry_approved_rights_pending";
    metadata.review = {
      chemistry_status: "approved",
      reviewer: "Codex chemistry second-pass QA",
      reviewed_at: reviewedAt,
      notes: "ตรวจโครงบท สูตร ตัวอย่าง การใช้หน่วย และ Error log แล้ว; การอนุมัตินี้ไม่รวมสิทธิ์เชิงพาณิชย์"
    };
    fs.writeFileSync(path.join(LESSON_DIR, file), `${JSON.stringify(metadata, null, 2)}\n`, "utf8");
  }
}

const approvedSet = new Set(register.approved_question_fingerprints ?? []);
const report = {
  generated_at: new Date().toISOString(),
  approval_requested: approve,
  question_semantic_sha256: questionHash,
  lesson_semantic_sha256: lessonHash,
  summary: {
    question_files: questionFiles.length,
    questions: questions.length,
    question_topics: countBy(questions, "topic"),
    lesson_drafts: lessons.length,
    issues: issues.length,
    chemistry_approved_questions: approve && issues.length === 0 ? questions.length : questions.filter((q) => approvedSet.has(q.fingerprint)).length,
    chemistry_approved_lessons: approve && issues.length === 0 ? lessons.length : lessons.filter(({ metadata }) => register.approved_lesson_ids?.includes(metadata.lesson_id)).length,
    rights_still_pending: true
  },
  method: "answer-key digest review across eight foundation units + structural/KaTeX QA + duplicate scan + frozen semantic SHA-256",
  approval_scope: "chemistry correctness only; source rights, commercial-use clearance, and final product render approval are separate gates",
  issues
};
fs.writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report, null, 2));
if (issues.length > 0) process.exit(1);
