import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = path.resolve(import.meta.dirname, "..");
const QUESTION_DIR = path.join(ROOT, "content", "questions");
const LESSON_DIR = path.join(ROOT, "content", "lessons");
const INTAKE_DIR = path.join(ROOT, "content", "intake");
const UNIFIED_DIR = path.join(ROOT, "content", "unified");
const OUTPUT = path.join(UNIFIED_DIR, "quality-gate-report.json");
const selfReviewReports = ["equilibrium-self-review-report.json", "acid-base-self-review-report.json", "electrochemistry-self-review-report.json", "organic-chemistry-self-review-report.json"]
  .map((file) => path.join(UNIFIED_DIR, file))
  .filter((file) => fs.existsSync(file))
  .map((file) => JSON.parse(fs.readFileSync(file, "utf8")));
const aiReviewedIds = new Set(selfReviewReports.flatMap((report) => (report.question_reviews ?? []).filter((row) => row.status === "passed_first_review").map((row) => row.id)));
const aiReviewPassed = selfReviewReports.reduce((sum, report) => sum + (report.summary?.passed_first_review ?? 0), 0);
const aiReviewTotal = selfReviewReports.reduce((sum, report) => sum + (report.summary?.questions ?? 0), 0);
const aiReviewsComplete = selfReviewReports.length > 0 && selfReviewReports.every((report) => report.summary?.first_pass_complete);

const master = JSON.parse(fs.readFileSync(path.join(UNIFIED_DIR, "master-chemistry-map.json"), "utf8"));
const rights = JSON.parse(fs.readFileSync(path.join(UNIFIED_DIR, "rights-register.json"), "utf8"));
const reviews = JSON.parse(fs.readFileSync(path.join(UNIFIED_DIR, "review-register.json"), "utf8"));
const subtopics = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "subtopics.json"), "utf8"));

const knownTopics = new Set(master.units.flatMap((unit) => unit.question_topics));
const knownSubtopics = new Map(
  Object.entries(subtopics)
    .filter(([topic]) => !topic.startsWith("_"))
    .map(([topic, rows]) => [topic, new Set(rows.map((row) => row.subtopic))]),
);
const approvedFingerprints = new Set(reviews.approved_question_fingerprints ?? []);

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\\(?:mathrm|text|ce)\b/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeChoice(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, "")
    .trim();
}

function fingerprint(question) {
  const payload = [
    normalizeText(question.stem),
    ...(Array.isArray(question.choices) ? question.choices.map(normalizeText) : []),
    String(question.correct_index ?? ""),
  ].join("\u0000");
  return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 20);
}

function grams(value, width = 5) {
  const compact = normalizeText(value).replace(/\s/g, "");
  const result = new Set();
  if (compact.length < width) {
    if (compact) result.add(compact);
    return result;
  }
  for (let index = 0; index <= compact.length - width; index += 1) {
    result.add(compact.slice(index, index + width));
  }
  return result;
}

function dice(left, right) {
  if (!left.size || !right.size) return 0;
  const small = left.size <= right.size ? left : right;
  const large = left.size <= right.size ? right : left;
  let overlap = 0;
  for (const item of small) if (large.has(item)) overlap += 1;
  return (2 * overlap) / (left.size + right.size);
}

function validateQuestion(question, where) {
  const issues = [];
  if (!knownTopics.has(question.topic)) issues.push({ severity: "blocking", code: "unknown_topic", message: "หัวข้อไม่อยู่ใน Master Chemistry Map" });
  if (!question.subtopic || !knownSubtopics.get(question.topic)?.has(question.subtopic)) {
    issues.push({ severity: "blocking", code: "unknown_subtopic", message: "หัวข้อย่อยไม่อยู่ในทะเบียนมาตรฐาน" });
  }
  if (typeof question.stem !== "string" || question.stem.trim().length < 10) {
    issues.push({ severity: "blocking", code: "short_stem", message: "โจทย์สั้นหรือว่างผิดปกติ" });
  }
  if (!Array.isArray(question.choices) || question.choices.length !== 4 || question.choices.some((choice) => typeof choice !== "string" || !choice.trim())) {
    issues.push({ severity: "blocking", code: "invalid_choices", message: "ต้องมีตัวเลือกที่ไม่ว่าง 4 ตัว" });
  } else if (new Set(question.choices.map((choice) => normalizeChoice(choice))).size !== 4) {
    issues.push({ severity: "blocking", code: "duplicate_choices", message: "ตัวเลือกซ้ำกัน" });
  }
  if (!Number.isInteger(question.correct_index) || question.correct_index < 0 || question.correct_index > 3) {
    issues.push({ severity: "blocking", code: "invalid_answer", message: "ตำแหน่งคำตอบต้องเป็น 0–3" });
  }
  if (typeof question.explanation !== "string" || question.explanation.trim().length < 20) {
    issues.push({ severity: "blocking", code: "short_explanation", message: "เฉลยสั้นเกินไป" });
  }
  if (!Number.isInteger(question.difficulty) || question.difficulty < 1 || question.difficulty > 5) {
    issues.push({ severity: "blocking", code: "invalid_difficulty", message: "ระดับความยากต้องเป็น 1–5" });
  }
  for (const [field, value] of [["stem", question.stem], ["explanation", question.explanation]]) {
    if (typeof value === "string" && (value.match(/\$/g) ?? []).length % 2 !== 0) {
      issues.push({ severity: "blocking", code: "unbalanced_math", message: `${field}: เครื่องหมาย $ ไม่ครบคู่` });
    }
  }
  if (!question.explanation?.match(/ตอบ|ดังนั้น|จึง|เพราะ|วิธี|ขั้น|พิจารณา/)) {
    issues.push({ severity: "warning", code: "thin_reasoning", message: "ควรตรวจว่าเฉลยอธิบายเหตุผล ไม่ได้บอกเพียงคำตอบ" });
  }
  return issues.map((issue) => ({ ...issue, where }));
}

const questions = [];
const fileRows = [];
const allIssues = [];
for (const file of fs.readdirSync(QUESTION_DIR).filter((name) => name.endsWith(".json")).sort()) {
  const fullPath = path.join(QUESTION_DIR, file);
  let rows = [];
  const fileIssues = [];
  try {
    rows = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    if (!Array.isArray(rows)) throw new Error("root must be an array");
  } catch (error) {
    fileIssues.push({ severity: "blocking", code: "invalid_json", message: error.message, where: file });
  }
  rows.forEach((question, index) => {
    const where = `${file}[${index}]`;
    const issues = validateQuestion(question, where);
    const row = {
      source_file: file,
      source_index: index,
      fingerprint: fingerprint(question),
      topic: question.topic ?? "ไม่ระบุ",
      subtopic: question.subtopic ?? "ไม่ระบุ",
      difficulty: question.difficulty ?? null,
      choices: Array.isArray(question.choices) ? question.choices : [],
      correct_index: question.correct_index ?? null,
      explanation: String(question.explanation ?? ""),
      style: question.style ?? null,
      stem: String(question.stem ?? ""),
      normalized_stem: normalizeText(question.stem),
      grams: grams(question.stem),
      automatic_issues: issues,
      automatic_pass: !issues.some((issue) => issue.severity === "blocking"),
    };
    questions.push(row);
    fileIssues.push(...issues);
  });
  allIssues.push(...fileIssues);
  fileRows.push({
    file,
    question_count: rows.length,
    blocking_issues: fileIssues.filter((issue) => issue.severity === "blocking").length,
    warnings: fileIssues.filter((issue) => issue.severity === "warning").length,
  });
}

const exactGroups = new Map();
for (const question of questions) {
  if (!exactGroups.has(question.normalized_stem)) exactGroups.set(question.normalized_stem, []);
  exactGroups.get(question.normalized_stem).push(question);
}
const exactDuplicates = [...exactGroups.values()]
  .filter((group) => group[0].normalized_stem && group.length > 1)
  .map((group) => ({
    similarity: 1,
    items: group.map((item) => ({ file: item.source_file, index: item.source_index, fingerprint: item.fingerprint, stem_preview: item.stem.slice(0, 120) })),
  }));

const nearDuplicates = [];
for (let leftIndex = 0; leftIndex < questions.length; leftIndex += 1) {
  const left = questions[leftIndex];
  for (let rightIndex = leftIndex + 1; rightIndex < questions.length; rightIndex += 1) {
    const right = questions[rightIndex];
    if (left.topic !== right.topic || left.normalized_stem === right.normalized_stem) continue;
    const lengthRatio = Math.min(left.normalized_stem.length, right.normalized_stem.length) / Math.max(1, left.normalized_stem.length, right.normalized_stem.length);
    if (lengthRatio < 0.78) continue;
    const similarity = dice(left.grams, right.grams);
    if (similarity >= 0.9) {
      nearDuplicates.push({
        similarity: Number(similarity.toFixed(3)),
        left: { file: left.source_file, index: left.source_index, fingerprint: left.fingerprint, stem_preview: left.stem.slice(0, 150) },
        right: { file: right.source_file, index: right.source_index, fingerprint: right.fingerprint, stem_preview: right.stem.slice(0, 150) },
      });
    }
  }
}
nearDuplicates.sort((a, b) => b.similarity - a.similarity);

const lessonRows = fs.readdirSync(LESSON_DIR)
  .filter((name) => name.endsWith(".md"))
  .sort()
  .map((file) => {
    const text = fs.readFileSync(path.join(LESSON_DIR, file), "utf8");
    const id = file.replace(/\.md$/, "");
    return {
      file,
      id,
      characters: text.length,
      sections: (text.match(/^##\s+/gm) ?? []).length,
      chemistry_reviewed: (reviews.approved_lesson_ids ?? []).includes(id),
      blocking_issues: text.trimStart().startsWith("# ") ? 0 : 1,
    };
  });

const intakeQuestions = [];
const intakeRows = fs.existsSync(INTAKE_DIR)
  ? fs.readdirSync(INTAKE_DIR)
      .filter((name) => name.endsWith(".intake.json"))
      .sort()
      .map((file) => {
        const data = JSON.parse(fs.readFileSync(path.join(INTAKE_DIR, file), "utf8"));
        (data.questions ?? []).forEach((question, index) => {
          const questionFingerprint = fingerprint(question);
          const chemistryReviewed =
            approvedFingerprints.has(questionFingerprint) ||
            question.review?.chemistry_status === "approved" ||
            data.batch?.chemistry_audit?.status === "approved";
          intakeQuestions.push({
            source_file: file,
            source_index: index,
            fingerprint: questionFingerprint,
            unit_id: question.unit_id ?? "",
            topic: question.topic ?? "ไม่ระบุ",
            subtopic: question.subtopic ?? "ไม่ระบุ",
            difficulty: question.difficulty ?? null,
            response_type: question.response_type ?? "multiple_choice",
            estimated_minutes: question.estimated_minutes ?? null,
            choices: Array.isArray(question.choices) ? question.choices : [],
            correct_index: question.correct_index ?? null,
            answer: question.answer ?? null,
            explanation: String(question.explanation ?? ""),
            misconception: String(question.misconception ?? ""),
            stem: String(question.stem ?? ""),
            automatic_issues: [],
            automatic_pass: true,
            ai_first_pass_reviewed: aiReviewedIds.has(question.id) || question.ai_review?.status === "passed_first_review" || data.batch?.ai_review?.status === "passed_first_review",
            chemistry_reviewed: chemistryReviewed,
          });
        });
        return {
          file,
          id: data.batch?.id ?? file,
          title: data.batch?.title ?? file,
          status: data.batch?.status ?? "draft",
          question_count: Array.isArray(data.questions) ? data.questions.length : 0,
          commercial_use_confirmed: Boolean(data.batch?.source?.commercial_use_confirmed),
        };
      })
  : [];

const intakeLessonDir = path.join(INTAKE_DIR, "lessons");
const intakeAiReviewedCount = intakeQuestions.filter((question) => question.ai_first_pass_reviewed).length;
const intakeAiReviewsComplete = intakeQuestions.length > 0 && intakeAiReviewedCount === intakeQuestions.length;
const intakeLessonRows = fs.existsSync(intakeLessonDir)
  ? fs.readdirSync(intakeLessonDir)
      .filter((name) => name.endsWith(".lesson.json"))
      .sort()
      .map((file) => {
        const data = JSON.parse(fs.readFileSync(path.join(intakeLessonDir, file), "utf8"));
        const markdownPath = path.join(intakeLessonDir, data.markdown_file ?? "");
        const markdown = fs.existsSync(markdownPath) ? fs.readFileSync(markdownPath, "utf8") : "";
        return {
          file,
          lesson_id: data.lesson_id,
          unit_id: data.unit_id,
          title: data.title,
          status: data.status,
          characters: markdown.length,
          sections: (markdown.match(/^##\s+/gm) ?? []).length,
          chemistry_reviewed: (reviews.approved_lesson_ids ?? []).includes(data.lesson_id),
          commercial_use_confirmed: Boolean(data.source?.commercial_use_confirmed),
        };
      })
  : [];

const questionRights = rights.sources.find((source) => source.id === "question-bank");
const lessonRights = rights.sources.find((source) => source.id === "lesson-bank");
const automaticPass = questions.filter((question) => question.automatic_pass).length;
const reviewedCount = questions.filter((question) => approvedFingerprints.has(question.fingerprint)).length;
const intakeReviewedCount = intakeQuestions.filter((question) => question.chemistry_reviewed).length;
const exactExtraItems = exactDuplicates.reduce((sum, group) => sum + group.items.length - 1, 0);
const uniqueQuestions = questions.length - exactExtraItems;

const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  policy: {
    publication_requires: ["automatic_qa_passed", "duplicate_decision_recorded", "rights_cleared", "chemistry_reviewed", "render_qa_passed"],
    note: "ตัวตรวจอัตโนมัติช่วยหาความเสี่ยง แต่ไม่รับรองความถูกต้องทางเคมีหรือลิขสิทธิ์แทนเจ้าของ",
  },
  summary: {
    source_question_rows: questions.length,
    unique_question_stems: uniqueQuestions,
    question_files: fileRows.length,
    lesson_files: lessonRows.length,
    intake_batches: intakeRows.length,
    intake_questions: intakeRows.reduce((sum, row) => sum + row.question_count, 0),
    intake_lesson_drafts: intakeLessonRows.length,
    intake_chemistry_reviewed: intakeReviewedCount,
    intake_chemistry_pending: intakeQuestions.length - intakeReviewedCount,
    intake_ai_first_pass_reviewed: intakeAiReviewedCount,
    automatic_pass: automaticPass,
    automatic_blocked: questions.length - automaticPass,
    exact_duplicate_groups: exactDuplicates.length,
    near_duplicate_candidates: nearDuplicates.length,
    chemistry_reviewed: reviewedCount,
    chemistry_pending: questions.length - reviewedCount,
    rights_ready_for_commercial_use: Boolean(questionRights?.commercial_use && lessonRights?.commercial_use),
    publication_ready: false,
  },
  gates: [
    { id: "ai_first_pass", label: "Codex ตรวจเนื้อหาและคำนวณรอบแรก", status: intakeAiReviewsComplete ? "pass" : "review", passed: intakeAiReviewedCount, total: intakeQuestions.length },
    { id: "automatic", label: "โครงสร้างและสูตร", status: automaticPass === questions.length ? "pass" : "blocked", passed: automaticPass, total: questions.length },
    { id: "duplicate", label: "ข้อซ้ำ/ใกล้เคียง", status: exactDuplicates.length === 0 && nearDuplicates.length === 0 ? "pass" : "review", passed: questions.length - exactExtraItems, total: questions.length },
    { id: "rights", label: "สิทธิ์เชิงพาณิชย์", status: questionRights?.commercial_use && lessonRights?.commercial_use ? "pass" : "blocked", passed: 0, total: 2 },
    { id: "chemistry", label: "ครูตรวจเคมี", status: reviewedCount === questions.length ? "pass" : "blocked", passed: reviewedCount, total: questions.length },
    { id: "render", label: "ตรวจ PDF จริง", status: "blocked", passed: (reviews.render_qa_products ?? []).length, total: 1 },
  ],
  rights_sources: rights.sources,
  files: fileRows,
  lessons: lessonRows,
  intake: intakeRows,
  intake_lessons: intakeLessonRows,
  issue_counts: Object.fromEntries(
    [...new Set(allIssues.map((issue) => issue.code))].map((code) => [code, allIssues.filter((issue) => issue.code === code).length]),
  ),
  blocking_examples: allIssues.filter((issue) => issue.severity === "blocking").slice(0, 100),
  warning_examples: allIssues.filter((issue) => issue.severity === "warning").slice(0, 100),
  exact_duplicates: exactDuplicates.slice(0, 100),
  near_duplicate_candidates: nearDuplicates.slice(0, 100),
  review_queue: {
    questions: questions.map(({ grams: _grams, normalized_stem: _normalized, ...question }) => ({
      ...question,
      chemistry_reviewed: approvedFingerprints.has(question.fingerprint),
    })),
  },
  intake_review_queue: {
    questions: intakeQuestions,
  },
};

fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(`created ${path.relative(ROOT, OUTPUT)}`);
console.log(JSON.stringify(report.summary));
