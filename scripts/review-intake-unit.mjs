import fs from "node:fs";
import path from "node:path";
import katex from "katex";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIR = path.join(ROOT, "content", "intake");
const [unitId, expectedRaw, prefix] = process.argv.slice(2);
const expected = Number(expectedRaw);
if (!unitId || !Number.isInteger(expected) || !prefix) {
  throw new Error("usage: node scripts/review-intake-unit.mjs <unit-id> <expected-count> <id-prefix>");
}

const files = fs.readdirSync(DIR).filter((name) => name.endsWith(".intake.json")).sort();
const selected = [];
for (const file of files) {
  const payload = JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8"));
  if (payload.questions?.some((question) => question.unit_id === unitId && question.id.startsWith(`${prefix}-`))) selected.push({ file, payload });
}
const questions = selected.flatMap(({ payload }) => payload.questions.filter((question) => question.unit_id === unitId && question.id.startsWith(`${prefix}-`)));
const errors = [];
const countBy = (key) => questions.reduce((map, question) => map.set(question[key], (map.get(question[key]) ?? 0) + 1), new Map());

function checkMath(text, where) {
  if (typeof text !== "string") return;
  const dollars = (text.match(/\$/g) ?? []).length;
  if (dollars % 2) return errors.push(`${where}: unmatched math delimiter`);
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let match;
  while ((match = re.exec(text)) !== null) {
    const expression = match[1] ?? match[2];
    if (/[ก-๙]/.test(expression)) return errors.push(`${where}: Thai text inside math mode`);
    try { katex.renderToString(expression, { throwOnError: true, strict: "ignore" }); }
    catch (error) { errors.push(`${where}: invalid KaTeX (${error.message})`); }
  }
}

if (questions.length !== expected) errors.push(`ต้องมี ${expected} ข้อ แต่พบ ${questions.length}`);
if (new Set(questions.map((q) => q.id)).size !== questions.length) errors.push("มี id ซ้ำ");
if (new Set(questions.map((q) => q.stem.trim().toLowerCase())).size !== questions.length) errors.push("มี stem ซ้ำตรงตัว");
questions.forEach((question, index) => {
  if (!question.id.startsWith(`${prefix}-`)) errors.push(`${question.id}: prefix ไม่ตรง`);
  if (question.unit_id !== unitId) errors.push(`${question.id}: unit_id ไม่ตรง`);
  if (!question.blueprint_subtopic_id) errors.push(`${question.id}: ไม่มี blueprint_subtopic_id`);
  if (question.explanation.trim().length < 30) errors.push(`${question.id}: เฉลยสั้นเกินไป`);
  if (question.misconception.trim().length < 15) errors.push(`${question.id}: misconception สั้นเกินไป`);
  if (question.response_type === "multiple_choice" && new Set(question.choices ?? []).size !== 4) errors.push(`${question.id}: ตัวเลือกต้องมี 4 ตัวและไม่ซ้ำ`);
  if (["numeric", "written_solution"].includes(question.response_type) && !question.explanation.includes("\n\n")) errors.push(`${question.id}: เฉลยต้องแยกขั้นเป็นหลายบรรทัด`);
  [question.stem, question.explanation, question.misconception, ...(question.choices ?? [])].forEach((text, part) => checkMath(text, `${question.id}[${part}]`));
  if (typeof question.answer?.value === "string") checkMath(question.answer.value, `${question.id}.answer`);
  if (!Number.isInteger(question.difficulty) || question.difficulty < 1 || question.difficulty > 5) errors.push(`${question.id}: difficulty ไม่ถูกต้อง`);
});
for (const level of [1, 2, 3, 4, 5]) if (!(countBy("difficulty").get(level) > 0)) errors.push(`ไม่มีระดับ ${level}`);
for (const type of ["multiple_choice", "numeric", "short_answer", "written_solution"]) if (!(countBy("response_type").get(type) > 0)) errors.push(`ไม่มีชนิด ${type}`);

const report = {
  unit_id: unitId,
  files: selected.map(({ file }) => file),
  total: questions.length,
  response_types: Object.fromEntries(countBy("response_type")),
  difficulty: Object.fromEntries(countBy("difficulty")),
  subtopics: Object.fromEntries(countBy("blueprint_subtopic_id")),
  errors
};
const out = path.join(ROOT, "content", "unified", `${unitId}-review-report.json`);
fs.writeFileSync(out, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
console.log(`${unitId} bank QA passed`);
