import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const REPORT = path.join(ROOT, "content", "unified", "publication-chemistry-sample-audit.json");

const expectations = {
  "ALN-005": 0.6, "MAT-005": 87, "TKT-005": 800, "ALN-001": 70,
  "WQB-005": 749.481, "PERS-024": "เป็น oxygen fluoride โดย O มีเลขออกซิเดชัน +2", "ALN-003": 3.96, "ALN-002": 6.16,
  "ADN-CHEMI-1": 24, "ADB-005": 2, "SLDS-006": 4.151, "XRD-005": 1,
  "ALN-004": 0.14, "NOM-005": 2, "MGR-005": 1, "TMB-005": 4,
  "AQR-005": 0.24, "THM-006": 2.4, "TD2-005": 11.5, "ADN-KINET-1": 2,
  "EQN-073": 0.04875, "ASE-005": 1.69e-10, "ABN-061": -2, "ECN-061": 7,
  "ANA-006": 10.25, "INO-006": 0.05, "ORN-061": 7, "ADN-POLYM-1": 1000,
  "IND-001": "2.4 mol", "PET-001": "แก๊สโรงกลั่น", "BIO-001": "2", "BST-005": 4,
};

const questions = new Map();
for (const file of fs.readdirSync(INTAKE).filter((name) => name.endsWith(".intake.json")).sort()) {
  const batch = JSON.parse(fs.readFileSync(path.join(INTAKE, file), "utf8"));
  for (const question of batch.questions ?? []) {
    if (expectations[question.id] !== undefined && !questions.has(question.id)) questions.set(question.id, { ...question, source_file: file, source_kind: batch.batch?.source?.kind });
  }
}

const errors = [];
const rows = [];
for (const [id, expected] of Object.entries(expectations)) {
  const question = questions.get(id);
  if (!question) { errors.push(`${id}: not found`); continue; }
  const actual = question.response_type === "multiple_choice" ? question.choices?.[question.correct_index] : question.answer?.value;
  let match;
  if (typeof expected === "number") {
    const numeric = Number(actual);
    const tolerance = Math.max(Math.abs(expected) * 0.006, Number(question.answer?.tolerance ?? 0), 1e-9);
    match = Number.isFinite(numeric) && Math.abs(numeric - expected) <= tolerance;
  } else {
    match = String(actual).trim() === expected;
  }
  if (!match) errors.push(`${id}: expected ${expected}, found ${actual}`);
  if ((question.explanation ?? "").length < 60) errors.push(`${id}: explanation too short`);
  if (!question.misconception) errors.push(`${id}: misconception missing`);
  if (question.review?.chemistry_status !== "approved") errors.push(`${id}: chemistry review not approved`);
  rows.push({ id, unit_id: question.unit_id, response_type: question.response_type, expected, actual, answer_match: match, source_file: question.source_file, source_kind: question.source_kind, review_status: question.review?.chemistry_status });
}

const units = new Set(rows.map((row) => row.unit_id));
const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  pass: errors.length === 0 && rows.length === 32 && units.size === 32,
  scope: "representative publication sample: one independently reasoned item from every curriculum unit",
  limitation: "This is a Codex second-pass chemistry audit and does not impersonate a human teacher or replace final owner sign-off.",
  summary: { sampled_questions: rows.length, sampled_units: units.size, answer_keys_matched: rows.filter((row) => row.answer_match).length, explanations_present: rows.filter((row) => row.review_status === "approved").length },
  rows,
  errors,
};
fs.writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ pass: report.pass, ...report.summary, errors: errors.length }, null, 2));
if (!report.pass) process.exit(1);

