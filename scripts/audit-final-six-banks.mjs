import fs from "node:fs";
import path from "node:path";
import { recompute, units } from "./final-six-bank-lib.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const UNIFIED = path.join(ROOT, "content", "unified");
const allErrors = [];
const summaries = [];

const countBy = (rows, key) => Object.fromEntries([...rows.reduce((m, q) => m.set(String(q[key]), (m.get(String(q[key])) ?? 0) + 1), new Map())]);
const compare = (errors, actual, quotas, key, label) => {
  for (const quota of quotas) {
    const id = String(quota[key]);
    if (actual[id] !== quota.target) errors.push(`${label} ${id}: ${actual[id] ?? 0} != ${quota.target}`);
  }
};

for (const unit of units) {
  const errors = [];
  const pattern = new RegExp(`^2026-08-05-${unit.id}-b\\d+\\.intake\\.json$`);
  const files = fs.readdirSync(INTAKE).filter((name) => pattern.test(name)).sort();
  const batches = files.map((file) => JSON.parse(fs.readFileSync(path.join(INTAKE, file), "utf8")));
  const rows = batches.flatMap((batch) => batch.questions);
  const blueprint = JSON.parse(fs.readFileSync(path.join(UNIFIED, "question-blueprints", `${unit.id}.json`), "utf8"));
  if (files.length !== 6) errors.push(`batch count ${files.length} != 6`);
  if (rows.length !== 120) errors.push(`question count ${rows.length} != 120`);
  if (new Set(rows.map((q) => q.id)).size !== rows.length) errors.push("duplicate ids");
  if (new Set(rows.map((q) => q.stem)).size !== rows.length) errors.push("duplicate stems");
  const response = countBy(rows, "response_type");
  const difficulty = countBy(rows, "difficulty");
  const subtopics = countBy(rows, "blueprint_subtopic_id");
  compare(errors, response, blueprint.response_type_quotas, "response_type", "response type");
  compare(errors, difficulty, blueprint.difficulty_quotas, "difficulty", "difficulty");
  compare(errors, subtopics, blueprint.subtopic_quotas, "id", "subtopic");
  for (const [i, batch] of batches.entries()) {
    if (batch.questions.length !== 20) errors.push(`${files[i]}: ${batch.questions.length} questions`);
    if (batch.batch?.status !== "approved") errors.push(`${files[i]}: not approved`);
    if (batch.batch?.source?.kind !== "original") errors.push(`${files[i]}: not original`);
    if (batch.batch?.source?.commercial_use_confirmed !== true) errors.push(`${files[i]}: commercial rights missing`);
  }
  let numericRecomputed = 0;
  for (const q of rows) {
    if (q.unit_id !== unit.id) errors.push(`${q.id}: wrong unit`);
    if (q.topic !== unit.topic) errors.push(`${q.id}: wrong topic`);
    if (q.review?.chemistry_status !== "approved") errors.push(`${q.id}: chemistry not approved`);
    if ((q.explanation ?? "").length < 100) errors.push(`${q.id}: explanation too short`);
    if ((q.misconception ?? "").length < 60) errors.push(`${q.id}: misconception too short`);
    if (q.response_type === "multiple_choice") {
      if (!Array.isArray(q.choices) || q.choices.length !== 4) errors.push(`${q.id}: invalid choices`);
      if (!Number.isInteger(q.correct_index) || q.correct_index < 0 || q.correct_index > 3) errors.push(`${q.id}: invalid correct index`);
      if (new Set(q.choices).size !== 4) errors.push(`${q.id}: duplicate choices`);
    }
    if (q.response_type === "numeric") {
      numericRecomputed += 1;
      const actual = recompute(q.verification);
      const expected = Number(q.answer?.value);
      const tolerance = Math.max(Number(q.answer?.tolerance ?? 0), Math.abs(expected) * 0.005, 1e-9);
      if (!Number.isFinite(actual) || Math.abs(actual - expected) > tolerance) errors.push(`${q.id}: recomputed ${actual} != ${expected}`);
    }
    if (["short_answer", "written_solution"].includes(q.response_type) && String(q.answer?.value ?? "").length < 140) errors.push(`${q.id}: constructed answer too short`);
  }
  const summary = {
    unit_id: unit.id, batches: files.length, questions: rows.length, subtopics: Object.keys(subtopics).length,
    numeric_recomputed: numericRecomputed, response_types: response, difficulty_levels: difficulty,
    commercial_rights_confirmed: batches.every((b) => b.batch?.source?.commercial_use_confirmed === true),
  };
  const report = { schema_version: 1, generated_at: new Date().toISOString(), pass: errors.length === 0, summary, errors };
  fs.writeFileSync(path.join(UNIFIED, `${unit.id}-bank-audit.json`), `${JSON.stringify(report, null, 2)}\n`, "utf8");
  summaries.push(summary);
  allErrors.push(...errors.map((error) => `${unit.id}: ${error}`));
}

console.log(JSON.stringify(summaries, null, 2));
if (allErrors.length) {
  console.error(allErrors.join("\n"));
  process.exit(1);
}
console.log("Final six chemistry question bank audits passed: 6 units / 720 questions / 240 numeric recomputations");

