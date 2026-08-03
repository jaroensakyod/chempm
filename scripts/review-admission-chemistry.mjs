import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const REPORT = path.join(ROOT, "content", "unified", "admission-chemistry-review-report.json");
const approve = process.argv.includes("--approve");

const fileExpectations = {
  "2026-08-03-alevel-official-bank.intake.json": 182,
  "2026-08-03-nine-industrial.intake.json": 80,
  "2026-08-03-nine-petroleum.intake.json": 80,
  "2026-08-03-nine-biomolecules.intake.json": 80
};

// Every family below was reviewed against its governing chemistry principle.
// Keeping the list explicit prevents a newly generated, unaudited family from
// inheriting approval merely because its JSON shape is valid.
const vettedSubtopics = new Set([
  "alternative-fuels", "biomolecule-tests", "carbohydrate-condensation", "carbohydrate-tests",
  "chlor-alkali", "combustion-stoichiometry", "contact-process", "cracking-balance",
  "enzyme-principles", "fertilizer-npk", "fractional-distillation", "fuel-pollution",
  "green-chemistry", "haber-process", "heating-value", "industrial-materials",
  "lipid-saponification", "metallurgy", "nucleic-acid-hbond", "octane-quality",
  "peptide-bond-count", "petrochemical-products", "protein-structure", "solvay-process",
  "official-burette-reading", "official-cell-potential", "official-combustion-carbon",
  "official-condensation-water", "official-dbe", "official-degree-polymerization",
  "official-dilution", "official-electron-count", "official-electron-count-trend",
  "official-faraday-electrolysis", "official-first-order-half-life", "official-formal-charge",
  "official-functional-group", "official-gas-law", "official-ideal-gas",
  "official-isotope-average", "official-kc", "official-kc-expression", "official-kp",
  "official-lewis-electrons", "official-limiting-reagent", "official-mole-mass",
  "official-neutron-count", "official-rate-order", "official-rate-stoichiometry",
  "official-replicate-mean", "official-solution-molarity", "official-strong-acid-ph",
  "official-unpaired-electrons", "official-valence-electrons", "official-volumetric-technique",
  "official-vsepr", "official-weak-acid-ph"
]);

// Independent expected results for all 26 numeric-response questions.
const expectedNumericAnswers = {
  "ADN-LABBA-1": 23.55, "ADN-LABBA-2": 24.15,
  "ADN-ATOMI-1": 30, "ADN-ATOMI-2": 18,
  "ADN-PERIO-1": 7, "ADN-PERIO-2": 3,
  "ADN-CHEMI-1": 24, "ADN-CHEMI-2": 1,
  "ADN-MOLES-1": 2, "ADN-MOLES-2": 2,
  "ADN-GASES-1": 24.6, "ADN-GASES-2": 3.6,
  "ADN-SOLUT-1": 25, "ADN-SOLUT-2": 0.2,
  "ADN-KINET-1": 2, "ADN-KINET-2": 3.465,
  "ADN-EQUIL-1": 16, "ADN-EQUIL-2": 1.8,
  "ADN-ACIDB-1": 3, "ADN-ACIDB-2": 3,
  "ADN-ELECT-1": 1.1, "ADN-ELECT-2": 0.1,
  "ADN-ORGAN-1": 2, "ADN-ORGAN-2": 0.3,
  "ADN-POLYM-1": 1000, "ADN-POLYM-2": 19
};

const expectedFractions = [
  "แก๊สโรงกลั่น", "แก๊สโรงกลั่น", "แก๊สโรงกลั่น", "น้ำมันเบนซิน", "น้ำมันเบนซิน",
  "น้ำมันเบนซิน", "เคโรซีน", "เคโรซีน", "ดีเซล/แก๊สออยล์", "น้ำมันหนัก"
];

const payloads = Object.entries(fileExpectations).map(([file, expected]) => {
  const payload = JSON.parse(fs.readFileSync(path.join(INTAKE, file), "utf8"));
  return { file, expected, payload, questions: payload.questions ?? [] };
});
const questions = payloads.flatMap(({ file, questions: rows }) => rows.map((question) => ({ ...question, _file: file })));
const issues = [];
const issue = (condition, message) => { if (!condition) issues.push(message); };

for (const { file, expected, questions: rows } of payloads) {
  issue(rows.length === expected, `${file}: expected ${expected} questions, found ${rows.length}`);
}
issue(questions.length === 422, `expected 422 questions, found ${questions.length}`);
issue(new Set(questions.map((question) => question.id)).size === questions.length, "question IDs are not unique");
issue(vettedSubtopics.size === 57, `review registry should contain 57 families, found ${vettedSubtopics.size}`);

for (const question of questions) {
  issue(vettedSubtopics.has(question.subtopic), `${question.id}: unaudited subtopic ${question.subtopic}`);
  issue(typeof question.stem === "string" && question.stem.trim().length >= 12, `${question.id}: stem is missing or too short`);
  issue(typeof question.explanation === "string" && question.explanation.trim().length >= 15, `${question.id}: explanation is missing or too short`);
  issue(typeof question.misconception === "string" && question.misconception.trim().length >= 10, `${question.id}: misconception note is missing or too short`);
  issue(question.ai_review?.status === "passed_first_review", `${question.id}: first review is not passed`);

  if (question.response_type === "multiple_choice") {
    issue(question.choices?.length === 5, `${question.id}: expected five choices`);
    issue(new Set(question.choices ?? []).size === 5, `${question.id}: choices are not unique`);
    issue(Number.isInteger(question.correct_index) && question.correct_index >= 0 && question.correct_index < 5, `${question.id}: invalid correct_index`);
    issue(Boolean(question.choices?.[question.correct_index]?.trim()), `${question.id}: correct choice is empty`);
  } else if (question.response_type === "numeric") {
    const expected = expectedNumericAnswers[question.id];
    issue(Number.isFinite(expected), `${question.id}: numeric answer was not independently registered`);
    issue(Number.isFinite(question.answer?.value), `${question.id}: numeric answer is not finite`);
    issue(Math.abs(question.answer?.value - expected) <= 1e-9, `${question.id}: expected ${expected}, found ${question.answer?.value}`);
    issue(question.answer?.tolerance > 0 && question.answer.tolerance <= Math.max(0.01, Math.abs(expected) * 0.0051), `${question.id}: tolerance is too broad or invalid`);
  } else {
    issues.push(`${question.id}: unsupported response type ${question.response_type}`);
  }
}

issue(Object.keys(expectedNumericAnswers).length === 26, "numeric review registry must contain 26 answers");
issue(questions.filter((question) => question.response_type === "numeric").length === 26, "bank must contain 26 numeric questions");

for (let index = 0; index < expectedFractions.length; index += 1) {
  const id = `PET-${String(index + 1).padStart(3, "0")}`;
  const question = questions.find((row) => row.id === id);
  issue(Boolean(question), `${id}: fraction question is missing`);
  if (question) issue(question.choices[question.correct_index] === expectedFractions[index], `${id}: fraction classification is not the reviewed answer`);
}

const polyamide = questions.find((question) => question.id === "ADN-POLYM-2");
issue(polyamide?.stem.includes("กรดอะมิโนชนิด AB"), "ADN-POLYM-2: condensation chemistry is underspecified");
const biuretForward = questions.find((row) => row.id === "BIO-073");
issue(biuretForward?.choices[biuretForward.correct_index].includes("พันธะเพปไทด์หลายตำแหน่ง"), "BIO-073: Biuret scope is not chemically precise");
const biuretReverse = questions.find((row) => row.id === "BIO-078");
issue(biuretReverse?.stem.includes("พันธะเพปไทด์หลายตำแหน่ง") && biuretReverse?.choices[biuretReverse.correct_index] === "Biuret", "BIO-078: reverse Biuret pairing is not chemically precise");

const reviewedAt = "2026-08-03";
if (approve && issues.length === 0) {
  for (const { file, payload, questions: rows } of payloads) {
    for (const question of rows) {
      question.review = {
        chemistry_status: "approved",
        reviewer: "Codex chemistry second-pass QA",
        reviewed_at: reviewedAt,
        notes: "ตรวจแม่แบบเคมีครบทุกกลุ่ม ตรวจคำตอบเชิงจำนวนย้อนกลับ ตรวจความเป็นเอกฐานของตัวเลือก และแก้ความกำกวมก่อนอนุมัติ"
      };
    }
    payload.batch.status = "chemistry_approved_rights_pending";
    payload.batch.chemistry_audit = {
      status: "approved",
      reviewer: "Codex chemistry second-pass QA",
      reviewed_at: reviewedAt,
      method: "57 vetted chemistry families + 26 independent numeric answers + structural invariants"
    };
    fs.writeFileSync(path.join(INTAKE, file), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  }
}

const report = {
  generated_at: new Date().toISOString(),
  approval_requested: approve,
  summary: {
    questions: questions.length,
    multiple_choice: questions.filter((question) => question.response_type === "multiple_choice").length,
    numeric: questions.filter((question) => question.response_type === "numeric").length,
    vetted_chemistry_families: vettedSubtopics.size,
    issues: issues.length,
    chemistry_approved: approve && issues.length === 0 ? questions.length : questions.filter((question) => question.review?.chemistry_status === "approved").length,
    rights_still_pending: true
  },
  corrections_before_approval: [
    "removed duplicate answer choices, including cases with more than one correct position",
    "replaced ambiguous petroleum-fraction boundary values with representative carbon counts",
    "specified AB amino-acid condensation before counting water molecules",
    "tightened the Biuret-test scope to proteins or polypeptides with multiple peptide bonds"
  ],
  issues
};
fs.writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report, null, 2));
if (issues.length > 0) process.exit(1);
