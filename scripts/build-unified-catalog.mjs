import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const questionDir = path.join(root, "content", "questions");
const lessonDir = path.join(root, "content", "lessons");
const blueprintPath = path.join(root, "content", "unified", "past-exam-blueprint.json");
const outputPath = path.join(root, "content", "unified", "catalog.json");

const questionFiles = fs.readdirSync(questionDir).filter((name) => name.endsWith(".json"));
let questionCount = 0;
const topics = new Map();
for (const file of questionFiles) {
  const rows = JSON.parse(fs.readFileSync(path.join(questionDir, file), "utf8"));
  questionCount += rows.length;
  for (const row of rows) topics.set(row.topic || "ไม่ระบุ", (topics.get(row.topic || "ไม่ระบุ") || 0) + 1);
}
const lessonFiles = fs.readdirSync(lessonDir).filter((name) => name.endsWith(".md"));
const blueprint = fs.existsSync(blueprintPath)
  ? JSON.parse(fs.readFileSync(blueprintPath, "utf8"))
  : { totals: { years: 0, objective_questions: 0, subjective_rows: 0 } };

const catalog = {
  schema_version: 1,
  brand: "CHEM P'M",
  source_of_truth: {
    lessons: "content/lessons",
    original_questions: "content/questions",
    historical_blueprint: "content/unified/past-exam-blueprint.json",
    print_design: "assets/chem-pm-print.css",
  },
  counts: {
    lessons: lessonFiles.length,
    original_questions: questionCount,
    question_files: questionFiles.length,
    historical_years: blueprint.totals.years,
    historical_objective_questions_analyzed: blueprint.totals.objective_questions,
    historical_subjective_rows_analyzed: blueprint.totals.subjective_rows,
  },
  topics: Object.fromEntries([...topics.entries()].sort((a, b) => b[1] - a[1])),
  publication_gate: ["rights_cleared", "chemistry_reviewed", "render_qa_passed"],
};
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
console.log(JSON.stringify(catalog.counts));
