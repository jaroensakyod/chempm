import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const UNIFIED = path.join(ROOT, "content", "unified");
const master = JSON.parse(fs.readFileSync(path.join(UNIFIED, "master-chemistry-map.json"), "utf8"));
const standard = JSON.parse(fs.readFileSync(path.join(UNIFIED, "question-coverage-standard.json"), "utf8"));
const outputPath = path.join(UNIFIED, "coverage-report.json");
const lessonDir = path.join(ROOT, "content", "lessons");
const intakeDir = path.join(ROOT, "content", "intake");
const questionDir = path.join(ROOT, "content", "questions");

const lessonFiles = new Map(
  fs.readdirSync(lessonDir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => [file.replace(/\.md$/, ""), fs.readFileSync(path.join(lessonDir, file), "utf8")]),
);

const intakeLessonIds = new Set();
const intakeLessonUnitIds = new Set();
const intakeLessonSectionCounts = new Map();
const intakeLessonDir = path.join(intakeDir, "lessons");
if (fs.existsSync(intakeLessonDir)) {
  for (const file of fs.readdirSync(intakeLessonDir)) {
    const match = file.match(/^(.*)\.lesson\.(?:json|intake\.md)$/);
    if (match) intakeLessonIds.add(match[1]);
    if (file.endsWith(".lesson.json")) {
      const metadata = JSON.parse(fs.readFileSync(path.join(intakeLessonDir, file), "utf8"));
      if (metadata.unit_id) {
        intakeLessonUnitIds.add(metadata.unit_id);
        const markdownPath = path.join(intakeLessonDir, metadata.markdown_file ?? "");
        const sectionCount = fs.existsSync(markdownPath) ? (fs.readFileSync(markdownPath, "utf8").match(/^##\s+/gm)?.length ?? 0) : 0;
        intakeLessonSectionCounts.set(metadata.unit_id, sectionCount);
      }
    }
  }
}

function uniqueRows(rows, identity) {
  const seen = new Set();
  return rows.filter((row) => {
    const key = identity(row);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const mainRows = [];
for (const file of fs.readdirSync(questionDir).filter((name) => name.endsWith(".json"))) {
  const rows = JSON.parse(fs.readFileSync(path.join(questionDir, file), "utf8"));
  for (const row of rows) mainRows.push(row);
}
const questions = uniqueRows(mainRows, (row) => String(row.stem ?? "").trim()).map((row) => ({
  topic: String(row.topic ?? "ไม่ระบุ"),
  subtopic: String(row.subtopic ?? "ทั่วไป"),
  blueprint_subtopic_id: String(row.blueprint_subtopic_id ?? ""),
  difficulty: Number(row.difficulty ?? 1),
}));

const intakeRows = [];
for (const file of fs.readdirSync(intakeDir).filter((name) => name.endsWith(".intake.json"))) {
  const payload = JSON.parse(fs.readFileSync(path.join(intakeDir, file), "utf8"));
  const rows = Array.isArray(payload) ? payload : payload.questions ?? payload.items ?? [];
  for (const row of rows) intakeRows.push(row);
}
const intakeQuestions = uniqueRows(intakeRows, (row) => String(row.id ?? row.stem ?? "").trim()).map((row) => ({
  unit_id: String(row.unit_id ?? ""),
  topic: String(row.topic ?? "ไม่ระบุ"),
  subtopic: String(row.subtopic ?? "ทั่วไป"),
  blueprint_subtopic_id: String(row.blueprint_subtopic_id ?? ""),
  difficulty: Number(row.difficulty ?? 1),
  response_type: String(row.response_type ?? "multiple_choice"),
  // chemistry review status lives on the intake row itself (set by the
  // second-pass QA / --approve pipeline); mirror the quality-gate rule.
  reviewed: row.review?.chemistry_status === "approved" || row.review?.status === "approved",
}));

const milestones = [...standard.milestones].sort((a, b) => a.minimum_questions - b.minimum_questions);
function milestoneFor(count) {
  return [...milestones].reverse().find((item) => count >= item.minimum_questions) ?? {
    id: "not_started",
    minimum_questions: 0,
    label: "ยังไม่ถึงชุดเริ่มต้น",
    meaning: "ยังมีโจทย์ไม่พอสำหรับตรวจแนวและคุณภาพ",
  };
}

function nextMilestone(count, target) {
  return milestones.find((item) => item.minimum_questions > count && item.minimum_questions <= target)
    ?? (count < target ? { id: "unit_target", minimum_questions: target, label: "ครบเป้าหมายรายบท" } : null);
}

function readiness({ lessonPresent, questionCount, subtopicCount, difficultyLevels, target }) {
  const lessonScore = lessonPresent ? 35 : 0;
  const volumeScore = Math.min(questionCount / target, 1) * 40;
  const breadthScore = Math.min(subtopicCount / 8, 1) * 15;
  const ladderScore = Math.min(difficultyLevels / 5, 1) * 10;
  const score = Math.round(lessonScore + volumeScore + breadthScore + ladderScore);
  const status = lessonPresent && questionCount >= 80 && subtopicCount >= 6 && difficultyLevels >= 4
    ? "strong"
    : lessonPresent && questionCount >= 30
      ? "foundation"
      : lessonPresent || questionCount > 0
        ? "partial"
        : "missing";
  const gaps = [];
  if (!lessonPresent) gaps.push("เนื้อหาหลักที่ผ่านตรวจ");
  const next = nextMilestone(questionCount, target);
  if (next) gaps.push(`โจทย์อีก ${next.minimum_questions - questionCount} ข้อ เพื่อถึง “${next.label}”`);
  if (subtopicCount < 6) gaps.push(`หัวข้อย่อยอีกอย่างน้อย ${6 - subtopicCount} แนว`);
  if (difficultyLevels < 4) gaps.push(`ระดับความยากอีก ${4 - difficultyLevels} ระดับ`);
  return { score, status, gaps };
}

const units = master.units.map((unit) => {
  const unitQuestions = questions.filter((question) => unit.question_topics.includes(question.topic));
  const unitIntake = intakeQuestions.filter((question) => question.unit_id === unit.id || unit.question_topics.includes(question.topic));
  const lessons = unit.lesson_ids.filter((id) => lessonFiles.has(id));
  const lessonPresent = lessons.length > 0;
  const intakeLessonPresent = intakeLessonUnitIds.has(unit.id) || unit.lesson_ids.some((id) => intakeLessonIds.has(id));
  const sectionCount = lessons.reduce((total, id) => total + (lessonFiles.get(id).match(/^##\s+/gm)?.length ?? 0), 0);
  const intakeSectionCount = intakeLessonSectionCounts.get(unit.id) ?? 0;
  const effectiveLessonPresent = lessonPresent || intakeLessonPresent;
  const subtopics = new Set(unitQuestions.map((question) => question.subtopic));
  const difficulties = new Set(unitQuestions.map((question) => question.difficulty));
  const pipelineSubtopics = new Set([...unitQuestions.map((question) => question.subtopic), ...unitIntake.map((question) => question.blueprint_subtopic_id || question.subtopic)]);
  const pipelineDifficulties = new Set([...unitQuestions.map((question) => question.difficulty), ...unitIntake.map((question) => question.difficulty)]);
  const target = Number(standard.unit_targets[unit.id] ?? 120);
  const intakeApproved = unitIntake.filter((question) => question.reviewed);
  const intakePending = unitIntake.filter((question) => !question.reviewed);
  const intakePendingSubtopics = new Set(intakePending.map((question) => question.blueprint_subtopic_id || question.subtopic));
  const intakePendingDifficulties = new Set(intakePending.map((question) => question.difficulty));
  const verifiedReady = readiness({
    lessonPresent,
    questionCount: unitQuestions.length,
    subtopicCount: subtopics.size,
    difficultyLevels: difficulties.size,
    target,
  });
  const pipelineReady = readiness({
    lessonPresent: effectiveLessonPresent,
    questionCount: unitQuestions.length + unitIntake.length,
    subtopicCount: pipelineSubtopics.size,
    difficultyLevels: pipelineDifficulties.size,
    target,
  });
  return {
    ...unit,
    lesson_present: lessonPresent,
    intake_lesson_present: intakeLessonPresent,
    lesson_sections: sectionCount,
    intake_lesson_sections: intakeSectionCount,
    pipeline_lesson_present: effectiveLessonPresent,
    pipeline_lesson_sections: Math.max(sectionCount, intakeSectionCount),
    question_count: unitQuestions.length,
    intake_question_count: unitIntake.length,
    intake_approved_question_count: intakeApproved.length,
    intake_pending_question_count: intakePending.length,
    pipeline_question_count: unitQuestions.length + unitIntake.length,
    target_question_count: target,
    milestone: milestoneFor(unitQuestions.length),
    pipeline_milestone: milestoneFor(unitQuestions.length + unitIntake.length),
    subtopic_count: subtopics.size,
    intake_subtopic_count: new Set(unitIntake.map((question) => question.blueprint_subtopic_id || question.subtopic)).size,
    intake_pending_subtopic_count: intakePendingSubtopics.size,
    pipeline_subtopic_count: pipelineSubtopics.size,
    difficulty_levels: [...difficulties].sort((a, b) => a - b),
    intake_difficulty_levels: [...new Set(unitIntake.map((question) => question.difficulty))].sort((a, b) => a - b),
    intake_pending_difficulty_levels: [...intakePendingDifficulties].sort((a, b) => a - b),
    pipeline_difficulty_levels: [...pipelineDifficulties].sort((a, b) => a - b),
    intake_numeric_count: unitIntake.filter((question) => question.response_type === "numeric").length,
    verified_readiness_score: verifiedReady.score,
    verified_status: verifiedReady.status,
    readiness_score: pipelineReady.score,
    status: pipelineReady.status,
    gaps: pipelineReady.gaps,
    content_stage: lessonPresent && intakePending.length === 0 ? "verified_main" : intakePending.length === 0 ? "owner_chemistry_approved" : "ai_reviewed_pending_owner",
    product_readiness: {
      daily_free: unitQuestions.length + unitIntake.length >= 3,
      summary_sheet: effectiveLessonPresent && unitQuestions.length + unitIntake.length >= 10,
      low_ticket: effectiveLessonPresent && unitQuestions.length + unitIntake.length >= 30 && pipelineDifficulties.size >= 3,
      topic_workbook: effectiveLessonPresent && unitQuestions.length + unitIntake.length >= 80 && pipelineDifficulties.size >= 4,
      mock_exam: unitQuestions.length + unitIntake.length >= 35 && pipelineDifficulties.size >= 3,
      full_course: effectiveLessonPresent && Math.max(sectionCount, intakeSectionCount) >= 8 && unitQuestions.length + unitIntake.length >= target && pipelineDifficulties.size >= 5,
    },
  };
});

const trackRows = master.tracks.map((track) => {
  const trackUnits = units.filter((unit) => unit.tracks.includes(track.id));
  return {
    ...track,
    unit_count: trackUnits.length,
    average_readiness: Math.round(trackUnits.reduce((sum, unit) => sum + unit.readiness_score, 0) / Math.max(1, trackUnits.length)),
    strong_units: trackUnits.filter((unit) => unit.status === "strong").length,
    missing_units: trackUnits.filter((unit) => unit.status === "missing").map((unit) => unit.title),
  };
});

const mappedQuestionCount = units.reduce((sum, unit) => sum + unit.question_count, 0);
const report = {
  schema_version: 2,
  generated_at: new Date().toISOString(),
  scoring: {
    lesson: 35,
    question_volume: 40,
    subtopic_breadth: 15,
    difficulty_ladder: 10,
    milestones,
    note: "20 ข้อเป็นเพียงชุดเริ่มต้น ไม่ใช่เกณฑ์ว่าสินค้ารายบทครบ readiness_score นับ pipeline ทั้งคลังหลักและ intake ที่ผ่านตรวจเคมีแล้ว; verified_readiness_score แยกเฉพาะคลังหลัก ส่วนการเผยแพร่ยังต้องผ่านสิทธิ์เชิงพาณิชย์และ render QA",
  },
  summary: {
    total_units: units.length,
    units_with_lessons: units.filter((unit) => unit.pipeline_lesson_present).length,
    units_with_questions: units.filter((unit) => unit.pipeline_question_count > 0).length,
    strong_units: units.filter((unit) => unit.status === "strong").length,
    foundation_units: units.filter((unit) => unit.status === "foundation").length,
    partial_units: units.filter((unit) => unit.status === "partial").length,
    missing_units: units.filter((unit) => unit.status === "missing").length,
    total_original_questions: questions.length,
    intake_questions: intakeQuestions.length,
    intake_approved_questions: intakeQuestions.filter((question) => question.reviewed).length,
    intake_pending_questions: intakeQuestions.filter((question) => !question.reviewed).length,
    pipeline_questions: questions.length + intakeQuestions.length,
    target_questions: units.reduce((sum, unit) => sum + unit.target_question_count, 0),
    mapped_questions: mappedQuestionCount,
    unmapped_questions: Math.max(0, questions.length - mappedQuestionCount),
  },
  tracks: trackRows,
  units: units.sort((a, b) => a.priority - b.priority || a.group.localeCompare(b.group, "th") || a.title.localeCompare(b.title, "th")),
};

fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(`created ${path.relative(ROOT, outputPath)}`);
console.log(JSON.stringify(report.summary));
