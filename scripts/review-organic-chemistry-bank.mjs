import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const OUTPUT = path.join(ROOT, "content", "unified", "organic-chemistry-self-review-report.json");
const files = fs.readdirSync(INTAKE).filter((name) => /^2026-08-02-organic-chemistry-b\d\d\.intake\.json$/.test(name)).sort();
const questions = files.flatMap((file) => {
  const data = JSON.parse(fs.readFileSync(path.join(INTAKE, file), "utf8"));
  return data.questions.map((question) => ({ ...question, source_file: file, source_original: data.batch?.source?.kind === "original" }));
});

function recalculate(v) {
  switch (v.kind) {
    case "literal": return v.value;
    case "molar_mass": return Object.entries(v.atoms).reduce((sum, [element, count]) => sum + v.masses[element] * count, 0);
    case "mass_percent": return v.part / v.total * 100;
    case "dbe": return (2 * v.c + 2 + (v.n ?? 0) - v.h - (v.x ?? 0)) / 2;
    case "combustion_c_moles": return v.co2_mass / 44;
    case "combustion_h_moles": return 2 * v.h2o_mass / 18;
    case "hydrogenation_moles": return v.substrate_moles * v.equivalents;
    case "reagent_mass": return v.substrate_moles * v.equivalents * v.molar_mass;
    case "product_mass": return v.substrate_moles * v.stoich * v.molar_mass * v.yield_fraction;
    case "percent_yield": return v.actual / v.theoretical * 100;
    case "solution_moles": return v.volume_l * v.concentration * v.stoich;
    default: throw new Error("unknown verification kind: " + v.kind);
  }
}

const normalize = (value) => String(value ?? "").normalize("NFKC").toLowerCase()
  .replace(/\\(?:mathrm|text|dfrac|frac|times|rightarrow|equiv)\b/g, " ")
  .replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
function grams(value, width = 5) {
  const cleaned = normalize(value).replace(/\s/g, "");
  const result = new Set();
  for (let index = 0; index <= cleaned.length - width; index += 1) result.add(cleaned.slice(index, index + width));
  return result;
}
function dice(left, right) {
  if (!left.size || !right.size) return 0;
  let overlap = 0;
  for (const item of left) if (right.has(item)) overlap += 1;
  return 2 * overlap / (left.size + right.size);
}

const structuralIssues = [];
const idSet = new Set();
for (const question of questions) {
  const issues = [];
  if (idSet.has(question.id)) issues.push("duplicate_id");
  idSet.add(question.id);
  if (!question.source_original) issues.push("source_not_original");
  if (!question.blueprint_subtopic_id) issues.push("missing_blueprint_subtopic_id");
  if (!question.stem || !question.explanation || !question.misconception) issues.push("missing_teaching_field");
  if (question.explanation.length < 20) issues.push("explanation_too_short");
  if ((question.stem.match(/\$/g) ?? []).length % 2) issues.push("unbalanced_stem_math");
  if ((question.explanation.match(/\$/g) ?? []).length % 2) issues.push("unbalanced_explanation_math");
  if (question.response_type === "multiple_choice") {
    if (question.choices?.length !== 4) issues.push("invalid_choice_count");
    if (new Set((question.choices ?? []).map((choice) => String(choice).normalize("NFKC").replace(/\s+/g, ""))).size !== 4) issues.push("duplicate_choices");
    if (!Number.isInteger(question.correct_index) || question.correct_index < 0 || question.correct_index > 3) issues.push("invalid_correct_index");
  } else if (question.answer?.value === undefined || question.answer?.value === "") {
    issues.push("missing_answer");
  }
  if (issues.length) structuralIssues.push({ id: question.id, issues });
}

const numericChecks = questions.filter((q) => q.response_type === "numeric").map((question) => {
  if (!question.verification) return { id: question.id, status: "missing_verification" };
  const expected = recalculate(question.verification);
  const actual = Number(question.answer.value);
  const allowed = Math.max(Number(question.answer.tolerance ?? 0), Math.abs(expected) * 0.005, 1e-12);
  return { id: question.id, status: Math.abs(actual - expected) <= allowed ? "pass" : "fail", actual, expected, allowed_difference: allowed, kind: question.verification.kind };
});

const responseExpected = { multiple_choice: 60, numeric: 30, short_answer: 15, written_solution: 15 };
const difficultyExpected = { 1: 12, 2: 24, 3: 36, 4: 30, 5: 18 };
const responseActual = Object.fromEntries(Object.keys(responseExpected).map((key) => [key, questions.filter((q) => q.response_type === key).length]));
const difficultyActual = Object.fromEntries(Object.keys(difficultyExpected).map((key) => [key, questions.filter((q) => q.difficulty === Number(key)).length]));
const quotaActual = Object.fromEntries([...new Set(questions.map((q) => q.blueprint_subtopic_id))].sort().map((id) => [id, questions.filter((q) => q.blueprint_subtopic_id === id).length]));
const quotaPass = Object.keys(quotaActual).length === 12 && Object.values(quotaActual).every((count) => count === 10);
const distributionPass = JSON.stringify(responseActual) === JSON.stringify(responseExpected)
  && JSON.stringify(difficultyActual) === JSON.stringify(difficultyExpected) && quotaPass;

const numbers = questions.map((q) => Number(q.id.match(/(\d+)$/)?.[1])).sort((a, b) => a - b);
const missingNumbers = Array.from({ length: 120 }, (_, index) => index + 1).filter((number) => !numbers.includes(number));
const exactMap = new Map();
for (const question of questions) {
  const key = normalize(question.stem);
  if (!exactMap.has(key)) exactMap.set(key, []);
  exactMap.get(key).push(question.id);
}
const exactDuplicates = [...exactMap.entries()].filter(([key, ids]) => key && ids.length > 1).map(([stem, ids]) => ({ stem, ids }));
const nearDuplicates = [];
for (let left = 0; left < questions.length; left += 1) {
  for (let right = left + 1; right < questions.length; right += 1) {
    const similarity = dice(grams(questions[left].stem), grams(questions[right].stem));
    if (similarity >= 0.9 && normalize(questions[left].stem) !== normalize(questions[right].stem)) {
      nearDuplicates.push({ left: questions[left].id, right: questions[right].id, similarity: Number(similarity.toFixed(3)) });
    }
  }
}

const blockingCount = structuralIssues.length + numericChecks.filter((row) => row.status !== "pass").length
  + exactDuplicates.length + missingNumbers.length + (distributionPass ? 0 : 1);
const questionReviews = questions.map((question) => ({
  id: question.id,
  status: structuralIssues.some((row) => row.id === question.id)
    || numericChecks.some((row) => row.id === question.id && row.status !== "pass") ? "needs_fix" : "passed_first_review",
  reviewer: "Codex chemistry QA", reviewed_at: "2026-08-02", final_owner_approval_required: true,
}));
const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  scope: "organic chemistry intake OR 001-120",
  policy: "Codex first-pass review checks structure, independent numeric recalculation, distribution, originality markers, and duplication. Final owner approval and rights confirmation remain required.",
  summary: {
    questions: questions.length, files: files.length,
    passed_first_review: questionReviews.filter((row) => row.status === "passed_first_review").length,
    needs_fix: questionReviews.filter((row) => row.status === "needs_fix").length,
    numeric_checks_passed: numericChecks.filter((row) => row.status === "pass").length,
    numeric_checks_total: numericChecks.length,
    exact_duplicate_groups: exactDuplicates.length,
    near_duplicate_candidates: nearDuplicates.length,
    distribution_pass: distributionPass,
    sequence_complete: missingNumbers.length === 0,
    blocking_count: blockingCount,
    first_pass_complete: blockingCount === 0,
    owner_approval_required: true
  },
  expected_distribution: { response_type: responseExpected, difficulty: difficultyExpected, subtopic_each: 10 },
  actual_distribution: { response_type: responseActual, difficulty: difficultyActual, subtopics: quotaActual },
  sequence: { missing_numbers: missingNumbers },
  structural_issues: structuralIssues,
  numeric_checks: numericChecks,
  exact_duplicates: exactDuplicates,
  near_duplicate_candidates: nearDuplicates,
  question_reviews: questionReviews
};
fs.writeFileSync(OUTPUT, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log("created " + path.relative(ROOT, OUTPUT));
console.log(JSON.stringify(report.summary));
if (blockingCount > 0) process.exitCode = 1;
