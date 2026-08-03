import fs from "node:fs";
import path from "node:path";
import katex from "katex";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIR = path.join(ROOT, "content", "intake");
const files = fs.readdirSync(DIR).filter((name) => /^2026-08-03-polymers-b\d\d\.intake\.json$/.test(name)).sort();
const questions = files.flatMap((file) => JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")).questions);
const errors = [];
const countBy = (key) => questions.reduce((map, q) => map.set(q[key], (map.get(q[key]) ?? 0) + 1), new Map());
const expectedTypes = { multiple_choice: 40, numeric: 20, short_answer: 10, written_solution: 10 };
const expectedDifficulty = { 1: 10, 2: 20, 3: 20, 4: 20, 5: 10 };

function checkLatex(text, where) {
  if (typeof text !== "string") return;
  const dollars = (text.match(/\$/g) ?? []).length;
  if (dollars % 2 !== 0) {
    errors.push(`${where}: unmatched math delimiter`);
    return;
  }
  const mathRe = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let match;
  while ((match = mathRe.exec(text)) !== null) {
    const expression = match[1] ?? match[2];
    if (/[ก-๙]/.test(expression)) {
      errors.push(`${where}: Thai text inside math mode`);
      continue;
    }
    try {
      katex.renderToString(expression, { throwOnError: true, strict: "ignore" });
    } catch (error) {
      errors.push(`${where}: invalid KaTeX (${error.message})`);
    }
  }
}

if (files.length !== 4) errors.push("ต้องมี 4 batch แต่พบ " + files.length);
if (questions.length !== 80) errors.push("ต้องมี 80 ข้อ แต่พบ " + questions.length);
if (new Set(questions.map((q) => q.id)).size !== questions.length) errors.push("มี id ซ้ำ");
if (new Set(questions.map((q) => q.stem.trim().toLowerCase())).size !== questions.length) errors.push("มี stem ซ้ำตรงตัว");
for (const [type, expected] of Object.entries(expectedTypes)) {
  const actual = countBy("response_type").get(type) ?? 0;
  if (actual !== expected) errors.push(type + " ต้องมี " + expected + " แต่พบ " + actual);
}
for (const [level, expected] of Object.entries(expectedDifficulty)) {
  const actual = countBy("difficulty").get(Number(level)) ?? 0;
  if (actual !== expected) errors.push("ระดับ " + level + " ต้องมี " + expected + " แต่พบ " + actual);
}
for (const [subtopic, count] of countBy("blueprint_subtopic_id")) {
  if (count !== 8) errors.push(subtopic + " ต้องมี 8 ข้อ แต่พบ " + count);
}
for (const q of questions) {
  if (q.response_type === "multiple_choice" && new Set(q.choices).size !== 4) errors.push(q.id + " ตัวเลือกซ้ำ");
  if (q.response_type === "numeric" && !q.explanation.includes("\n\n")) errors.push(q.id + " เฉลยตัวเลขยังไม่แยกบรรทัด");
  if (q.response_type === "written_solution" && !q.explanation.includes("\n\n")) errors.push(q.id + " เฉลยอัตนัยยังไม่แยกบรรทัด");
  if (q.explanation.trim().length < 30) errors.push(q.id + " เฉลยสั้นเกินไป");
  if (q.misconception.trim().length < 15) errors.push(q.id + " misconception สั้นเกินไป");
}
for (const q of questions) {
  checkLatex(q.stem, `${q.id}.stem`);
  checkLatex(q.explanation, `${q.id}.explanation`);
  checkLatex(q.misconception, `${q.id}.misconception`);
  for (const [index, choice] of (q.choices ?? []).entries()) {
    checkLatex(choice, `${q.id}.choices[${index}]`);
  }
  if (typeof q.answer?.value === "string") checkLatex(q.answer.value, `${q.id}.answer`);
}

const report = {
  files,
  total: questions.length,
  response_types: Object.fromEntries(countBy("response_type")),
  difficulty: Object.fromEntries(countBy("difficulty")),
  subtopics: Object.fromEntries(countBy("blueprint_subtopic_id")),
  errors
};
fs.writeFileSync(path.join(ROOT, "content", "unified", "polymers-review-report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
console.log("polymer bank QA passed");
