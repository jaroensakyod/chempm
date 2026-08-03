import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const UNIFIED = path.join(ROOT, "content", "unified");
const presets = JSON.parse(fs.readFileSync(path.join(UNIFIED, "product-presets.json"), "utf8"));
const coverage = JSON.parse(fs.readFileSync(path.join(UNIFIED, "coverage-report.json"), "utf8"));
const quality = JSON.parse(fs.readFileSync(path.join(UNIFIED, "quality-gate-report.json"), "utf8"));
const OUTPUT = path.join(UNIFIED, "product-readiness-report.json");

function unitSnapshot(unit) {
  return {
    id: unit.id,
    title: unit.title,
    questions: unit.pipeline_question_count,
    staged_questions: unit.intake_question_count ?? 0,
    lesson_units: unit.pipeline_lesson_present ? 1 : 0,
    topic_breadth: unit.pipeline_subtopic_count,
    numeric_questions: unit.intake_numeric_count ?? 0,
    readiness: unit.readiness_score,
  };
}

function trackSnapshot(units) {
  return {
    questions: units.reduce((sum, unit) => sum + unit.pipeline_question_count, 0),
    staged_questions: units.reduce((sum, unit) => sum + (unit.intake_question_count ?? 0), 0),
    lesson_units: units.filter((unit) => unit.pipeline_lesson_present).length,
    topic_breadth: units.filter((unit) => unit.pipeline_question_count > 0).length,
    numeric_questions: units.reduce((sum, unit) => sum + (unit.intake_numeric_count ?? 0), 0),
  };
}

function gapList(available, requirements, scope) {
  const gaps = [];
  if (available.questions < requirements.question_count) gaps.push(`ขาดโจทย์${scope === "per_unit" ? "ในบทเดียวกัน" : "ในเส้นทาง"} ${requirements.question_count - available.questions} ข้อ`);
  if (available.lesson_units < requirements.lesson_units) gaps.push(`ขาดบทเรียนที่ผ่านตรวจ ${requirements.lesson_units - available.lesson_units} หน่วย`);
  if (available.topic_breadth < requirements.topic_breadth) gaps.push(`ขาดความกว้างอีก ${requirements.topic_breadth - available.topic_breadth} ${scope === "per_unit" ? "หัวข้อย่อย" : "หน่วย"}`);
  if (available.numeric_questions < (requirements.numeric_count ?? 0)) gaps.push(`ขาดโจทย์ระบายตัวเลข ${requirements.numeric_count - available.numeric_questions} ข้อ`);
  return gaps;
}

const rows = presets.presets.map((preset) => {
  const scope = preset.scope ?? "track";
  const eligible = coverage.units.filter((unit) => unit.tracks.includes(preset.track));
  const requirements = preset.requirements;
  let available;
  let selectedUnit = null;

  if (scope === "per_unit") {
    const ranked = eligible
      .map((unit) => ({ unit, snapshot: unitSnapshot(unit) }))
      .sort((a, b) => {
        const gapA = gapList(a.snapshot, requirements, scope).length;
        const gapB = gapList(b.snapshot, requirements, scope).length;
        return gapA - gapB || b.snapshot.questions - a.snapshot.questions || b.snapshot.topic_breadth - a.snapshot.topic_breadth;
      });
    selectedUnit = ranked[0]?.unit ?? null;
    available = ranked[0]?.snapshot ?? { questions: 0, staged_questions: 0, lesson_units: 0, topic_breadth: 0, numeric_questions: 0 };
  } else {
    available = trackSnapshot(eligible);
  }

  const gaps = gapList(available, requirements, scope);
  const topicCandidates = eligible
    .slice()
    .sort((a, b) => b.pipeline_question_count - a.pipeline_question_count || b.pipeline_subtopic_count - a.pipeline_subtopic_count)
    .slice(0, 5)
    .map(unitSnapshot);
  const contentReady = gaps.length === 0;
  const publicationGaps = [];
  if (!quality.summary.rights_ready_for_commercial_use) publicationGaps.push("ยังไม่ยืนยันสิทธิ์เชิงพาณิชย์ของคลังหลัก");
  if (quality.summary.chemistry_pending > 0) publicationGaps.push(`ยังรอครูตรวจเคมี ${quality.summary.chemistry_pending} ข้อ`);
  publicationGaps.push("ยังไม่ผ่าน render QA ของแพ็กนี้");

  return {
    ...preset,
    scope,
    evaluation_basis: scope === "per_unit" ? "ต้องครบภายในบทเดียว ห้ามรวมหลายบท" : "นับรวมทั้งเส้นทาง",
    selected_unit: selectedUnit ? { id: selectedUnit.id, title: selectedUnit.title } : null,
    available,
    content_ready: contentReady,
    publication_ready: contentReady && publicationGaps.length === 0,
    content_gaps: gaps,
    publication_gaps: publicationGaps,
    suggested_units: topicCandidates,
  };
});

const report = {
  schema_version: 2,
  generated_at: new Date().toISOString(),
  summary: {
    preset_count: rows.length,
    per_unit_presets: rows.filter((row) => row.scope === "per_unit").length,
    track_presets: rows.filter((row) => row.scope === "track").length,
    content_ready: rows.filter((row) => row.content_ready).length,
    needs_more_content: rows.filter((row) => !row.content_ready).length,
    publication_ready: rows.filter((row) => row.publication_ready).length,
  },
  presets: rows,
};
fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(`created ${path.relative(ROOT, OUTPUT)}`);
console.log(JSON.stringify(report.summary));
