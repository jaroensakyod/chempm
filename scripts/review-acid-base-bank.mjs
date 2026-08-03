import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const OUTPUT = path.join(ROOT, "content", "unified", "acid-base-self-review-report.json");
const files = fs.readdirSync(INTAKE).filter((name) => name.includes("acid-base") && name.endsWith(".intake.json")).sort();
const questions = files.flatMap((file) => {
  const data = JSON.parse(fs.readFileSync(path.join(INTAKE, file), "utf8"));
  return data.questions.map((question) => ({ ...question, source_file: file, source_original: data.batch?.source?.kind === "original" }));
});

const normalize = (value) => String(value ?? "").normalize("NFKC").toLowerCase().replace(/\\(?:mathrm|text|ce|dfrac|frac|times|log|sqrt)\b/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
function grams(value, width = 5) {
  const text = normalize(value).replace(/\s/g, "");
  const set = new Set();
  for (let index = 0; index <= text.length - width; index += 1) set.add(text.slice(index, index + width));
  return set;
}
function dice(left, right) {
  if (!left.size || !right.size) return 0;
  let overlap = 0;
  for (const item of left) if (right.has(item)) overlap += 1;
  return 2 * overlap / (left.size + right.size);
}
const log10 = (value) => Math.log(value) / Math.LN10;
const weakIon = (concentration, constant) => (-constant + Math.sqrt(constant ** 2 + 4 * constant * concentration)) / 2;

function recalculate(verification) {
  const v = verification;
  switch (v.kind) {
    case "literal": return v.value;
    case "deprotonate_charge": return v.charge - 1;
    case "protonate_charge": return v.charge + 1;
    case "conjugate_constant": return v.kw / v.k;
    case "negative_log": return -log10(v.value);
    case "pka_ratio": return 10 ** (v.pka_weak - v.pka_strong);
    case "strong_acid_ph": return -log10(v.concentration * v.protons);
    case "strong_base_ph": return v.pkw + log10(v.concentration * v.hydroxides);
    case "diluted_strong_acid_ph": return -log10(v.concentration * v.initial_volume / v.final_volume);
    case "weak_acid_h": return weakIon(v.concentration, v.ka);
    case "weak_acid_ph": return -log10(weakIon(v.concentration, v.ka));
    case "weak_base_ph": return v.pkw + log10(weakIon(v.concentration, v.kb));
    case "ka_from_ph": { const x = 10 ** (-v.ph); return x ** 2 / (v.concentration - x); }
    case "amphiprotic_ph": return (v.pka1 + v.pka2) / 2;
    case "henderson_ratio": return 10 ** v.delta_ph;
    case "buffer_ph": return v.pka + log10(v.base / v.acid);
    case "buffer_after_acid": return v.pka + log10((v.base - v.strong_acid) / (v.acid + v.strong_acid));
    case "equivalence_volume": return v.acid_c * v.acid_v / (v.base_c * v.ratio);
    case "indicator_lower": return v.pka - 1;
    case "indicator_upper": return v.pka + 1;
    case "acidic_salt_ph": return -log10(weakIon(v.concentration, v.kw / v.kb_conjugate));
    case "basic_salt_ph": return v.pkw + log10(weakIon(v.concentration, v.kw / v.ka_conjugate));
    case "weak_weak_salt_ph": return v.pkw / 2 + 0.5 * log10(v.kb / v.ka);
    case "strong_mix_ph": {
      const acid = v.acid_c * v.acid_v / 1000;
      const base = v.base_c * v.base_v / 1000;
      const volume = (v.acid_v + v.base_v) / 1000;
      if (acid > base) return -log10((acid - base) / volume);
      if (base > acid) return v.pkw + log10((base - acid) / volume);
      return v.pkw / 2;
    }
    case "partial_neutralization_buffer": return v.pka + log10(v.base_added / (v.acid - v.base_added));
    case "percent_ionization_from_ph": return 10 ** (-v.ph) / v.concentration * 100;
    default: throw new Error(`unknown verification kind: ${v.kind}`);
  }
}

const structuralIssues = [];
const idSet = new Set();
for (const question of questions) {
  const row = [];
  if (idSet.has(question.id)) row.push("duplicate_id");
  idSet.add(question.id);
  if (!question.source_original) row.push("source_not_original");
  if (!question.blueprint_subtopic_id) row.push("missing_blueprint_subtopic_id");
  if (!question.stem || !question.explanation || !question.misconception) row.push("missing_teaching_field");
  if ((question.stem.match(/\$/g) ?? []).length % 2) row.push("unbalanced_stem_math");
  if ((question.explanation.match(/\$/g) ?? []).length % 2) row.push("unbalanced_explanation_math");
  if (question.response_type === "multiple_choice") {
    if (question.choices?.length !== 4) row.push("invalid_choice_count");
    const literal = (question.choices ?? []).map((choice) => String(choice).normalize("NFKC").replace(/\s+/g, ""));
    if (new Set(literal).size !== 4) row.push("duplicate_choices");
    if (!Number.isInteger(question.correct_index) || question.correct_index < 0 || question.correct_index > 3) row.push("invalid_correct_index");
  } else if (question.answer?.value === undefined || question.answer?.value === "") row.push("missing_answer");
  if (row.length) structuralIssues.push({ id: question.id, issues: row });
}

const numericChecks = questions.filter((question) => question.response_type === "numeric").map((question) => {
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
const quotaPass = Object.values(quotaActual).length === 12 && Object.values(quotaActual).every((count) => count === 10);
const distributionPass = JSON.stringify(responseActual) === JSON.stringify(responseExpected) && JSON.stringify(difficultyActual) === JSON.stringify(difficultyExpected) && quotaPass;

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
    if (similarity >= 0.9 && normalize(questions[left].stem) !== normalize(questions[right].stem)) nearDuplicates.push({ left: questions[left].id, right: questions[right].id, similarity: Number(similarity.toFixed(3)) });
  }
}

const blockingCount = structuralIssues.length + numericChecks.filter((row) => row.status !== "pass").length + exactDuplicates.length + missingNumbers.length + (distributionPass ? 0 : 1);
const questionReviews = questions.map((question) => ({ id: question.id, status: structuralIssues.some((row) => row.id === question.id) || numericChecks.some((row) => row.id === question.id && row.status !== "pass") ? "needs_fix" : "passed_first_review", reviewer: "Codex chemistry QA", reviewed_at: "2026-08-02", final_owner_approval_required: true }));
const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  scope: "acid-base intake AB 001-120",
  policy: "Codex first-pass review checks structure, independent numeric recalculation, distribution, originality markers, and duplication. Final owner approval and rights confirmation remain required.",
  summary: {
    questions: questions.length, files: files.length,
    passed_first_review: questionReviews.filter((row) => row.status === "passed_first_review").length,
    needs_fix: questionReviews.filter((row) => row.status === "needs_fix").length,
    numeric_checks_passed: numericChecks.filter((row) => row.status === "pass").length,
    numeric_checks_total: numericChecks.length,
    exact_duplicate_groups: exactDuplicates.length, near_duplicate_candidates: nearDuplicates.length,
    distribution_pass: distributionPass, sequence_complete: missingNumbers.length === 0,
    blocking_count: blockingCount, first_pass_complete: blockingCount === 0, owner_approval_required: true,
  },
  expected_distribution: { response_type: responseExpected, difficulty: difficultyExpected, subtopic_each: 10 },
  actual_distribution: { response_type: responseActual, difficulty: difficultyActual, subtopics: quotaActual },
  sequence: { missing_numbers: missingNumbers }, structural_issues: structuralIssues,
  numeric_checks: numericChecks, exact_duplicates: exactDuplicates, near_duplicate_candidates: nearDuplicates,
  question_reviews: questionReviews,
};
fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(`created ${path.relative(ROOT, OUTPUT)}`);
console.log(JSON.stringify(report.summary));
if (blockingCount > 0) process.exitCode = 1;
