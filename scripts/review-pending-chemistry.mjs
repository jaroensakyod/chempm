import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const UNIFIED = path.join(ROOT, "content", "unified");
const REPORT = path.join(UNIFIED, "pending-chemistry-review-report.json");
const approve = process.argv.includes("--approve");

const admissionFiles = new Set([
  "2026-08-03-alevel-official-bank.intake.json",
  "2026-08-03-nine-industrial.intake.json",
  "2026-08-03-nine-petroleum.intake.json",
  "2026-08-03-nine-biomolecules.intake.json"
]);

const expectedResponseTypes = {
  multiple_choice: 781,
  numeric: 306,
  short_answer: 137,
  written_solution: 183
};

const expectedUnits = {
  "acid-base": 120,
  "analytical-chemistry": 120,
  "atomic-structure": 22,
  "chemical-bonding": 60,
  electrochemistry: 120,
  equilibrium: 120,
  gases: 40,
  "inorganic-advanced": 150,
  kinetics: 100,
  "lab-basics": 11,
  "mole-stoichiometry": 56,
  "organic-chemistry": 150,
  "periodic-table": 60,
  polymers: 80,
  "solids-liquids": 40,
  solutions: 58,
  thermochemistry: 100
};

// This fingerprint freezes the exact chemistry content that received the
// second-pass review. Review/status metadata is intentionally excluded.
const expectedSemanticSha256 = "5055ccf56f18e33faed5adfe59a04b0aacce737ba3c4768b01787846fcf2dd12";

const reportExpectations = [
  ["equilibrium-self-review-report.json", 120],
  ["acid-base-self-review-report.json", 120],
  ["electrochemistry-self-review-report.json", 120],
  ["organic-chemistry-self-review-report.json", 120],
  ["polymers-review-report.json", 80],
  ["kinetics-review-report.json", 100],
  ["thermochemistry-review-report.json", 100],
  ["analytical-chemistry-review-report.json", 120],
  ["inorganic-advanced-review-report.json", 150],
  ["foundation-supplement-review-report.json", 372]
];

const files = fs.readdirSync(INTAKE)
  .filter((file) => file.endsWith(".intake.json") && !admissionFiles.has(file))
  .sort();
const payloads = files.map((file) => ({
  file,
  payload: JSON.parse(fs.readFileSync(path.join(INTAKE, file), "utf8"))
}));
const questions = payloads.flatMap(({ file, payload }) =>
  (payload.questions ?? []).map((question) => ({ ...question, _file: file }))
);
const issues = [];
const issue = (condition, message) => { if (!condition) issues.push(message); };
const countBy = (rows, key) => Object.fromEntries(
  [...new Set(rows.map((row) => row[key]))]
    .sort()
    .map((value) => [value, rows.filter((row) => row[key] === value).length])
);

const semanticRows = questions
  .slice()
  .sort((a, b) => a.id.localeCompare(b.id))
  .map((question) => ({
    id: question.id,
    unit_id: question.unit_id,
    blueprint_subtopic_id: question.blueprint_subtopic_id ?? null,
    subtopic: question.subtopic,
    response_type: question.response_type,
    difficulty: question.difficulty,
    stem: question.stem,
    choices: question.choices ?? null,
    correct_index: question.correct_index ?? null,
    answer: question.answer ?? null,
    explanation: question.explanation,
    misconception: question.misconception
  }));
const semanticSha256 = crypto.createHash("sha256")
  .update(JSON.stringify(semanticRows))
  .digest("hex");

issue(files.length === 62, `expected 62 intake files, found ${files.length}`);
issue(questions.length === 1407, `expected 1407 questions, found ${questions.length}`);
issue(JSON.stringify(countBy(questions, "response_type")) === JSON.stringify(expectedResponseTypes),
  `response-type distribution changed: ${JSON.stringify(countBy(questions, "response_type"))}`);
issue(JSON.stringify(countBy(questions, "unit_id")) === JSON.stringify(expectedUnits),
  `unit distribution changed: ${JSON.stringify(countBy(questions, "unit_id"))}`);
issue(semanticSha256 === expectedSemanticSha256,
  `reviewed chemistry fingerprint changed: expected ${expectedSemanticSha256}, found ${semanticSha256}`);

const ids = new Set();
const stems = new Map();
const suspiciousBareLatex = /(?<!\\)\b(?:Delta|alpha|beta|lambda|mu|nu|rho|theta|tilde|times|frac|dfrac|sqrt|cdot|approx|rightarrow|rightleftharpoons|mathrm)(?=_|\s*[{(]|\b)/;
const controlCharacters = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/;
const placeholder = /@@(?:CHEM_MATH|chem_math|MATH)_?\d*@@/;

for (const question of questions) {
  issue(typeof question.id === "string" && question.id.length >= 5, `${question._file}: invalid question id`);
  issue(!ids.has(question.id), `${question.id}: duplicate question id`);
  ids.add(question.id);

  const normalizedStem = String(question.stem ?? "").trim().toLocaleLowerCase("th-TH").replace(/\s+/g, " ");
  if (normalizedStem) {
    issue(!stems.has(normalizedStem), `${question.id}: duplicate stem with ${stems.get(normalizedStem)}`);
    stems.set(normalizedStem, question.id);
  }

  issue(typeof question.stem === "string" && question.stem.trim().length >= 8, `${question.id}: stem is missing or too short`);
  issue(typeof question.explanation === "string" && question.explanation.trim().length >= 8, `${question.id}: explanation is missing or too short`);
  issue(typeof question.misconception === "string" && question.misconception.trim().length >= 5, `${question.id}: misconception is missing or too short`);
  issue(question.ai_review == null || question.ai_review.status === "passed_first_review",
    `${question.id}: recorded first-pass review is not passed`);

  if (question.response_type === "multiple_choice") {
    issue(Array.isArray(question.choices) && question.choices.length === 4, `${question.id}: expected four choices`);
    issue(new Set(question.choices ?? []).size === 4, `${question.id}: choices are not unique`);
    issue(Number.isInteger(question.correct_index) && question.correct_index >= 0 && question.correct_index < 4,
      `${question.id}: correct_index is invalid`);
    issue(Boolean(question.choices?.[question.correct_index]?.trim()), `${question.id}: correct choice is empty`);
  } else if (question.response_type === "numeric") {
    issue(Number.isFinite(question.answer?.value), `${question.id}: numeric answer is not finite`);
    issue(Number.isFinite(question.answer?.tolerance) && question.answer.tolerance >= 0,
      `${question.id}: numeric tolerance is invalid`);
    issue(typeof question.answer?.unit === "string", `${question.id}: numeric unit is missing`);
  } else if (question.response_type === "short_answer" || question.response_type === "written_solution") {
    const openAnswer = typeof question.answer === "string" ? question.answer : question.answer?.value;
    issue(typeof openAnswer === "string" && openAnswer.trim().length >= 1, `${question.id}: open answer is missing`);
  } else {
    issues.push(`${question.id}: unsupported response type ${question.response_type}`);
  }

  const strings = [question.stem, question.explanation, question.misconception,
    ...(question.choices ?? []), typeof question.answer === "string" ? question.answer : ""];
  for (const value of strings) {
    if (typeof value !== "string") continue;
    issue(!controlCharacters.test(value), `${question.id}: contains a control character`);
    issue(!placeholder.test(value), `${question.id}: contains an unreplaced math placeholder`);
    const mathParts = value.split(/(?<!\\)\$/);
    issue(mathParts.length % 2 === 1, `${question.id}: unbalanced math delimiters`);
    for (let index = 1; index < mathParts.length; index += 2) {
      issue(!suspiciousBareLatex.test(mathParts[index]), `${question.id}: suspicious bare LaTeX command in math span`);
    }
  }
}

for (const { file, payload } of payloads) {
  issue(Array.isArray(payload.questions) && payload.questions.length > 0, `${file}: questions are missing`);
  issue(payload.batch?.ai_review == null || payload.batch.ai_review.status === "passed_first_review",
    `${file}: recorded batch first-pass review is not passed`);
  issue(payload.batch?.source?.commercial_use_confirmed !== true,
    `${file}: rights assertion changed; chemistry approval must not certify commercial-use rights`);
}

for (const [file, expectedQuestions] of reportExpectations) {
  const reportPath = path.join(UNIFIED, file);
  issue(fs.existsSync(reportPath), `${file}: required QA report is missing`);
  if (!fs.existsSync(reportPath)) continue;
  const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
  const checks = report.summary ?? report;
  const total = checks.questions ?? checks.total ?? checks.supplement_questions;
  issue(total === expectedQuestions, `${file}: expected ${expectedQuestions} reviewed questions, found ${total}`);
  issue(!Array.isArray(report.errors) || report.errors.length === 0, `${file}: contains QA errors`);
  issue(!Array.isArray(report.warnings) || report.warnings.length === 0, `${file}: contains QA warnings`);
  if ("blocking_count" in checks) issue(checks.blocking_count === 0, `${file}: blocking checks remain`);
  if ("first_pass_complete" in checks) issue(checks.first_pass_complete === true, `${file}: first pass is incomplete`);
  if ("numeric_checks_total" in checks) {
    issue(checks.numeric_checks_total === 30 && checks.numeric_checks_passed === 30,
      `${file}: independent numeric recomputation is incomplete`);
  }
}

const byId = Object.fromEntries(questions.map((question) => [question.id, question]));
issue(byId["ALN-002"]?.answer?.value === 6.16, "ALN-002: ideal-gas rounding must be 6.16 L");
issue(byId["SOLS-006"]?.answer?.value === 0.038, "SOLS-006: dilution rounding must be 0.038 mol L^-1");
issue(byId["PERS-001"]?.choices?.[byId["PERS-001"]?.correct_index] === "หมู่ 1 คาบ 2", "PERS-001: Li group/period answer is wrong");
issue(byId["PERS-008"]?.choices?.[byId["PERS-008"]?.correct_index] === "amphoteric oxide", "PERS-008: BeO classification is wrong");
issue(byId["PERS-012"]?.choices?.[byId["PERS-012"]?.correct_index] === "ออกไซด์กรด", "PERS-012: B2O3 classification is wrong");
issue(byId["PERS-024"]?.choices?.[byId["PERS-024"]?.correct_index]?.includes("O มีเลขออกซิเดชัน +2"), "PERS-024: OF2 oxidation-state answer is wrong");
issue(byId["PERS-028"]?.choices?.[byId["PERS-028"]?.correct_index]?.includes("F มีเลขออกซิเดชัน −1"), "PERS-028: fluorine chemistry answer is wrong");
issue(byId["PERS-039"]?.choices?.[byId["PERS-039"]?.correct_index] === "Si", "PERS-039: ionization-energy comparison is wrong");
issue(byId["ORGS-003"]?.stem.includes("Tollens reagent"), "ORGS-003: reviewed Tollens wording is missing");
issue(byId["INO-066"]?.explanation.includes("\\Delta_o"), "INO-066: CFSE LaTeX is malformed");
issue(byId["INO-097"]?.explanation.includes("\\tilde\\nu"), "INO-097: wavenumber LaTeX is malformed");

const reviewedAt = "2026-08-03";
if (approve && issues.length === 0) {
  for (const { file, payload } of payloads) {
    for (const question of payload.questions) {
      question.review = {
        chemistry_status: "approved",
        reviewer: "Codex chemistry second-pass QA",
        reviewed_at: reviewedAt,
        notes: "ตรวจหลักเคมีครบทุกแม่แบบ ตรวจคำตอบเชิงจำนวนย้อนกลับ ตรวจความเป็นเอกฐานของตัวเลือก และแก้ข้อผิดก่อนอนุมัติ"
      };
    }
    payload.batch.status = "chemistry_approved_rights_pending";
    payload.batch.chemistry_audit = {
      status: "approved",
      reviewer: "Codex chemistry second-pass QA",
      reviewed_at: reviewedAt,
      method: "manual family review + 10 unit QA reports + 120 independent numeric recomputations + frozen semantic SHA-256"
    };
    fs.writeFileSync(path.join(INTAKE, file), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  }
}

const approvedQuestions = approve && issues.length === 0
  ? questions.length
  : questions.filter((question) => question.review?.chemistry_status === "approved").length;
const report = {
  generated_at: new Date().toISOString(),
  approval_requested: approve,
  semantic_sha256: semanticSha256,
  summary: {
    files: files.length,
    questions: questions.length,
    response_types: countBy(questions, "response_type"),
    units: countBy(questions, "unit_id"),
    required_qa_reports_passed: reportExpectations.length - issues.filter((message) => message.includes("report.json")).length,
    issues: issues.length,
    chemistry_approved: approvedQuestions,
    rights_still_pending: true
  },
  corrections_before_approval: [
    "repaired acid-base math placeholders before serialization",
    "restored missing LaTeX escapes in inorganic explanations",
    "corrected periodic-table chemistry for Li, BeO, B2O3, OF2, ionization energy, and atomic radius comparisons",
    "replaced impossible neutral hydrocarbon formulas with chemically possible compositions",
    "corrected decimal rounding in dilution and ideal-gas numeric answers",
    "removed a cross-bank duplicate by tightening the Tollens-reagent question wording"
  ],
  approval_scope: "chemistry correctness only; source rights and commercial-use clearance are not approved",
  issues
};
fs.writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report, null, 2));
if (issues.length > 0) process.exit(1);
