import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const BLUEPRINT_PATH = path.join(ROOT, "content", "unified", "question-blueprints", "advanced-bonding.json");
const REPORT = path.join(ROOT, "content", "unified", "advanced-bonding-bank-audit.json");
const H = 6.62607015e-34;
const C = 299792458;
const NA = 6.02214076e23;

const files = fs.readdirSync(INTAKE).filter((name) => /^2026-08-04-advanced-bonding-b\d+\.intake\.json$/.test(name)).sort();
const batches = files.map((file) => JSON.parse(fs.readFileSync(path.join(INTAKE, file), "utf8")));
const rows = batches.flatMap((batch) => batch.questions);
const blueprint = JSON.parse(fs.readFileSync(BLUEPRINT_PATH, "utf8"));
const errors = [];

function recompute(verification) {
  switch (verification.kind) {
    case "ao_to_mo_count":
      return verification.left_ao + verification.right_ao;
    case "steric_number":
      return verification.bonded_regions + verification.lone_pairs;
    case "bond_component": {
      const sigma = verification.single_bonds + verification.double_bonds + verification.triple_bonds;
      const pi = verification.double_bonds + 2 * verification.triple_bonds;
      return verification.component === "sigma" ? sigma : pi;
    }
    case "resonance_average_bond_order":
      return verification.total_bond_order / verification.equivalent_bonds;
    case "valence_electron_count":
      return verification.atomic_valence_electrons.reduce((sum, item) => sum + item, 0) - verification.charge;
    case "mo_bond_order":
      return (verification.bonding_electrons - verification.antibonding_electrons) / 2;
    case "unpaired_from_occupancies":
      return verification.orbital_occupancies.filter((occupancy) => occupancy === 1).length;
    case "pi_electron_count":
      return verification.contributions.reduce((sum, item) => sum + item, 0);
    case "photon_energy":
      return H * C * NA / (verification.wavelength_nm * 1e-9) / 1000;
    default:
      throw new Error(`unknown verification kind ${verification.kind}`);
  }
}

const countBy = (key) => Object.fromEntries([...rows.reduce((map, row) => map.set(String(row[key]), (map.get(String(row[key])) ?? 0) + 1), new Map())]);
const compareQuota = (actual, quotas, key, label) => {
  for (const quota of quotas) {
    const id = String(quota[key]);
    if (actual[id] !== quota.target) errors.push(`${label} ${id}: ${actual[id] ?? 0} != ${quota.target}`);
  }
};

if (files.length !== 6) errors.push(`batch count ${files.length} != 6`);
if (rows.length !== blueprint.target_questions) errors.push(`question count ${rows.length} != ${blueprint.target_questions}`);
if (new Set(rows.map((row) => row.id)).size !== rows.length) errors.push("duplicate question ids");
if (new Set(rows.map((row) => row.stem)).size !== rows.length) errors.push("duplicate stems");

const responseTypes = countBy("response_type");
const difficultyLevels = countBy("difficulty");
const subtopics = countBy("blueprint_subtopic_id");
compareQuota(responseTypes, blueprint.response_type_quotas, "response_type", "response type");
compareQuota(difficultyLevels, blueprint.difficulty_quotas, "difficulty", "difficulty");
compareQuota(subtopics, blueprint.subtopic_quotas, "id", "subtopic");

for (const [index, batch] of batches.entries()) {
  if (batch.questions.length !== 20) errors.push(`${files[index]}: ${batch.questions.length} questions != 20`);
  if (batch.batch?.status !== "approved") errors.push(`${files[index]}: batch not approved`);
  if (batch.batch?.source?.kind !== "original") errors.push(`${files[index]}: source is not original`);
  if (batch.batch?.source?.commercial_use_confirmed !== true) errors.push(`${files[index]}: commercial rights not confirmed`);
  if (batch.batch?.source?.license !== "owner_confirmed_commercial_use") errors.push(`${files[index]}: owner commercial license missing`);
}

let numericRecomputed = 0;
for (const question of rows) {
  if (question.unit_id !== "advanced-bonding") errors.push(`${question.id}: wrong unit_id ${question.unit_id}`);
  if (question.topic !== "พันธะเคมีขั้นสูง") errors.push(`${question.id}: wrong topic`);
  if (!Array.isArray(question.tracks) || !question.tracks.includes("posn_camp")) errors.push(`${question.id}: POSN camp track missing`);
  if (question.review?.chemistry_status !== "approved") errors.push(`${question.id}: chemistry review not approved`);
  if ((question.explanation ?? "").length < 80) errors.push(`${question.id}: explanation too short`);
  if ((question.misconception ?? "").length < 35) errors.push(`${question.id}: misconception note too short`);
  if (question.response_type === "multiple_choice") {
    if (!Array.isArray(question.choices) || question.choices.length !== 4) errors.push(`${question.id}: choices must contain 4 items`);
    if (!Number.isInteger(question.correct_index) || question.correct_index < 0 || question.correct_index > 3) errors.push(`${question.id}: invalid correct_index`);
  }
  if (question.response_type === "numeric") {
    numericRecomputed += 1;
    if (!question.verification?.kind) {
      errors.push(`${question.id}: numeric verification missing`);
      continue;
    }
    const actual = recompute(question.verification);
    const expected = Number(question.answer?.value);
    const tolerance = Math.max(Number(question.answer?.tolerance ?? 0), Math.abs(expected) * 0.002, 0.001);
    if (Math.abs(actual - expected) > tolerance) errors.push(`${question.id}: recomputed ${actual} != ${expected}`);
  }
  if (["short_answer", "written_solution"].includes(question.response_type) && String(question.answer?.value ?? "").length < 100) {
    errors.push(`${question.id}: constructed-response answer too short`);
  }
}

const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  pass: errors.length === 0,
  summary: {
    batches: files.length,
    questions: rows.length,
    subtopics: Object.keys(subtopics).length,
    numeric_recomputed: numericRecomputed,
    response_types: responseTypes,
    difficulty_levels: difficultyLevels,
    commercial_rights_confirmed: batches.every((batch) => batch.batch?.source?.commercial_use_confirmed === true),
    original_source_batches: batches.filter((batch) => batch.batch?.source?.kind === "original").length
  },
  errors
};

fs.writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report.summary, null, 2));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("Advanced Bonding question bank audit passed");
