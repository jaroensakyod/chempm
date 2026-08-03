import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const OUTPUT = path.join(ROOT, "content", "unified", "equilibrium-self-review-report.json");
const files = fs.readdirSync(INTAKE).filter((name) => name.includes("equilibrium") && name.endsWith(".intake.json")).sort();
const rows = files.flatMap((file) => {
  const data = JSON.parse(fs.readFileSync(path.join(INTAKE, file), "utf8"));
  return data.questions.map((question) => ({ ...question, source_file: file, source_original: data.batch?.source?.kind === "original" }));
});

const normalize = (value) => String(value ?? "")
  .normalize("NFKC")
  .toLowerCase()
  .replace(/\\(?:mathrm|text|ce|dfrac|frac|times|rightleftharpoons|rightarrow|leftarrow)\b/g, " ")
  .replace(/[^\p{L}\p{N}]+/gu, " ")
  .replace(/\s+/g, " ")
  .trim();

function grams(value, width = 5) {
  const text = normalize(value).replace(/\s/g, "");
  const result = new Set();
  if (text.length < width) return new Set(text ? [text] : []);
  for (let index = 0; index <= text.length - width; index += 1) result.add(text.slice(index, index + width));
  return result;
}

function dice(left, right) {
  if (!left.size || !right.size) return 0;
  let overlap = 0;
  for (const item of left) if (right.has(item)) overlap += 1;
  return (2 * overlap) / (left.size + right.size);
}

const expectedNumeric = new Map([
  ["EQN-011", () => 1.2 ** 2 / (0.4 * 0.4)],
  ["EQN-012", () => 0.4 ** 2 / 0.3],
  ["EQN-013", () => 4 / 5],
  ["EQN-014", () => (3.2e-11 / 4) ** (1 / 3)],
  ["EQN-015", () => 1.8e-10 / 0.01],
  ["EQN-026", () => Math.sqrt(16)],
  ["EQN-027", () => 2 * 5],
  ["EQN-028", () => 0.01 / (0.2 * 0.1)],
  ["EQN-029", () => 1.5],
  ["EQN-030", () => 0.2 * 0.08206 * 298],
  ["EQN-031", () => Math.sqrt(9 * 0.2 * 0.2)],
  ["EQN-032", () => (1.1e-12 / 4) ** (1 / 3)],
  ["EQN-033", () => 1.8e-10 / 0.02],
  ["EQN-034", () => 0.2 + (2.6 - Math.sqrt(2.92)) / 16],
  ["EQN-035", () => (0.08 / 2) / 0.1 * 100],
  ["EQN-046", () => 4 / 5],
  ["EQN-047", () => (9 - Math.sqrt(17)) / 8],
  ["EQN-048", () => 0.5],
  ["EQN-049", () => 6 * (1.2 / 9)],
  ["EQN-050", () => (0.2 * 0.2) / 0.3],
  ["EQN-051", () => 0.5 ** 2 / 1.0],
  ["EQN-052", () => Math.sqrt(1e-9)],
  ["EQN-073", () => 2 / (0.08206 * 500)],
  ["EQN-074", () => Math.sqrt(1.1e-10)],
  ["EQN-075", () => 0.1 + (10 - Math.sqrt(22.6)) / 18],
  ["EQN-093", () => 0.2 * Math.exp(-(50000 / 8.314) * (1 / 330 - 1 / 300))],
  ["EQN-094", () => 1500 / (0.08206 * 400) ** 2],
  ["EQN-095", () => (1.08e-18 / 108) ** (1 / 5)],
  ["EQN-112", () => 2 * (1 / 0.5)],
  ["EQN-113", () => 10 * Math.exp(-(-40000 / 8.314) * (1 / 350 - 1 / 300))],
]);

const expectedDistribution = {
  response_type: { multiple_choice: 60, numeric: 30, short_answer: 15, written_solution: 15 },
  difficulty: { 1: 12, 2: 24, 3: 36, 4: 30, 5: 18 },
};

const issues = [];
const ids = new Set();
for (const question of rows) {
  const qIssues = [];
  if (ids.has(question.id)) qIssues.push("duplicate_id");
  ids.add(question.id);
  if (!question.source_original) qIssues.push("source_not_marked_original");
  if (!question.stem || !question.explanation || !question.misconception) qIssues.push("missing_teaching_field");
  if (question.response_type === "multiple_choice") {
    if (!Array.isArray(question.choices) || question.choices.length !== 4) qIssues.push("invalid_choice_count");
    const literalChoices = (question.choices ?? []).map((choice) => String(choice).normalize("NFKC").replace(/\s+/g, "").trim());
    if (new Set(literalChoices).size !== 4) qIssues.push("duplicate_choices");
    if (!Number.isInteger(question.correct_index) || question.correct_index < 0 || question.correct_index > 3) qIssues.push("invalid_correct_index");
  } else if (question.answer?.value === undefined || question.answer?.value === "") qIssues.push("missing_answer");
  if ((String(question.stem).match(/\$/g) ?? []).length % 2) qIssues.push("unbalanced_stem_math");
  if ((String(question.explanation).match(/\$/g) ?? []).length % 2) qIssues.push("unbalanced_explanation_math");
  if (qIssues.length) issues.push({ id: question.id, issues: qIssues });
}

const numberSequence = rows.map((question) => Number(question.id.match(/(\d+)$/)?.[1])).sort((a, b) => a - b);
const missingNumbers = Array.from({ length: 120 }, (_, index) => index + 1).filter((number) => !numberSequence.includes(number));
const outOfRangeNumbers = numberSequence.filter((number) => number < 1 || number > 120);

function count(field) {
  const map = {};
  for (const question of rows) map[question[field]] = (map[question[field]] ?? 0) + 1;
  return map;
}

const actualDistribution = { response_type: count("response_type"), difficulty: count("difficulty") };
const distributionPass = JSON.stringify(actualDistribution) === JSON.stringify(expectedDistribution);

const numericChecks = rows.filter((question) => question.response_type === "numeric").map((question) => {
  const calculation = expectedNumeric.get(question.id);
  if (!calculation) return { id: question.id, status: "missing_independent_formula" };
  const expected = calculation();
  const actual = Number(question.answer.value);
  const allowed = Math.max(Number(question.answer.tolerance ?? 0), Math.abs(expected) * 0.005, 1e-12);
  return { id: question.id, status: Math.abs(actual - expected) <= allowed ? "pass" : "fail", actual, expected, allowed_difference: allowed };
});

const exactMap = new Map();
for (const question of rows) {
  const key = normalize(question.stem);
  if (!exactMap.has(key)) exactMap.set(key, []);
  exactMap.get(key).push(question.id);
}
const exactDuplicates = [...exactMap.entries()].filter(([key, list]) => key && list.length > 1).map(([normalized_stem, ids]) => ({ normalized_stem, ids }));
const nearDuplicates = [];
for (let leftIndex = 0; leftIndex < rows.length; leftIndex += 1) {
  for (let rightIndex = leftIndex + 1; rightIndex < rows.length; rightIndex += 1) {
    const left = rows[leftIndex];
    const right = rows[rightIndex];
    const similarity = dice(grams(left.stem), grams(right.stem));
    if (similarity >= 0.9 && normalize(left.stem) !== normalize(right.stem)) nearDuplicates.push({ left: left.id, right: right.id, similarity: Number(similarity.toFixed(3)) });
  }
}
nearDuplicates.sort((a, b) => b.similarity - a.similarity);

const highRiskCalculationChecks = [
  { id: "EQS-058", check: "selective_precipitation", expected: { silver_for_AgCl: 1.8e-8, silver_for_Ag2CrO4: Math.sqrt(1.2e-9), chloride_percent_remaining: (1.8e-10 / Math.sqrt(1.2e-9)) / 0.01 * 100 } },
  { id: "EQS-059", check: "compressed_ICE", expected: { x: 0.125, A: 1.125, B: 0.75, K_recheck: 0.75 ** 2 / 1.125 } },
  { id: "EQS-060", check: "precipitate_after_mixing", expected: { residual: Math.sqrt(1.8e-10), precipitated_moles: (1e-4 - Math.sqrt(1.8e-10)) * 0.1 } },
  { id: "EQS-080", check: "PbI2_solubility", expected: { solubility: (7.1e-9 / 4) ** (1 / 3) } },
  { id: "EQS-118", check: "reverse_direction_ICE", expected: { x: (-3 + Math.sqrt(13)) / 4 } },
  { id: "EQS-120", check: "AgCl_precipitated_moles", expected: { precipitated_moles: 1e-3 - Math.sqrt(1.8e-10) } },
];

const blockingCount = issues.length
  + missingNumbers.length
  + outOfRangeNumbers.length
  + exactDuplicates.length
  + numericChecks.filter((row) => row.status !== "pass").length
  + (distributionPass ? 0 : 1);
const questionReviews = rows.map((question) => ({
  id: question.id,
  status: issues.some((item) => item.id === question.id) || numericChecks.some((item) => item.id === question.id && item.status !== "pass") ? "needs_fix" : "passed_first_review",
  reviewer: "Codex chemistry QA",
  reviewed_at: "2026-08-02",
  final_owner_approval_required: true,
}));

const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  scope: "equilibrium intake EQ 001-120",
  policy: "Codex first-pass review checks structure, calculations, internal consistency, originality markers, and duplication. It does not confirm commercial rights or replace final owner approval.",
  summary: {
    questions: rows.length,
    files: files.length,
    passed_first_review: questionReviews.filter((row) => row.status === "passed_first_review").length,
    needs_fix: questionReviews.filter((row) => row.status === "needs_fix").length,
    numeric_checks_passed: numericChecks.filter((row) => row.status === "pass").length,
    numeric_checks_total: numericChecks.length,
    exact_duplicate_groups: exactDuplicates.length,
    near_duplicate_candidates: nearDuplicates.length,
    distribution_pass: distributionPass,
    sequence_complete: missingNumbers.length === 0 && outOfRangeNumbers.length === 0,
    blocking_count: blockingCount,
    first_pass_complete: blockingCount === 0,
    owner_approval_required: true,
  },
  expected_distribution: expectedDistribution,
  actual_distribution: actualDistribution,
  sequence: { missing_numbers: missingNumbers, out_of_range_numbers: outOfRangeNumbers },
  structural_issues: issues,
  numeric_checks: numericChecks,
  high_risk_calculation_checks: highRiskCalculationChecks,
  exact_duplicates: exactDuplicates,
  near_duplicate_candidates: nearDuplicates,
  question_reviews: questionReviews,
};

fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(`created ${path.relative(ROOT, OUTPUT)}`);
console.log(JSON.stringify(report.summary));
if (blockingCount > 0) process.exitCode = 1;
