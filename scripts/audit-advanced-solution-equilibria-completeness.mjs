import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "25-advanced-solution-equilibria.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "25-advanced-solution-equilibria.lesson.json");
const reportPath = path.join(root, "content", "unified", "advanced-solution-equilibria-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["ksp_definition", /K_\{sp\}=\[\\mathrm\{M/],
  ["molar_solubility", /molar solubility/],
  ["common_ion", /ไอออนร่วม/],
  ["qsp", /Q_\{sp\}/],
  ["selective_precipitation", /การตกตะกอนแบบเลือก/],
  ["ph_effect", /ผลของ pH ต่อการละลาย/],
  ["hydroxide_threshold", /\[\\mathrm\{OH\^-\}\]_\{\\mathrm\{start\}\}/],
  ["complex_formation", /K_f=/],
  ["coupled_ksp_kf", /K_\{\\mathrm\{overall\}\}=K_\{sp\}K_f/],
  ["conditional_kf", /K_f'=\\alpha_LK_f/],
  ["amphoteric", /สมดุล amphoteric/],
  ["error_log", /## 14\. Error log/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch25/selective-precipitation-window.svg",
  "public/images/ch25/ph-solubility-map.svg",
  "public/images/ch25/ksp-kf-coupling.svg"
];
for (const imagePath of imagePaths) {
  if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);
}

const calculations = {
  agcl_ammonia_overall_k: 1.8e-10 * 1.7e7,
  silver_free_in_point_one_m_chloride: 1.8e-10 / 0.100,
  calcium_fluoride_factor: 1 * 2 ** 2,
  residual_fraction_for_99_9_percent: 1 - 0.999
};
const expected = {
  agcl_ammonia_overall_k: 3.06e-3,
  silver_free_in_point_one_m_chloride: 1.8e-9,
  calcium_fluoride_factor: 4,
  residual_fraction_for_99_9_percent: 0.001
};
for (const [key, value] of Object.entries(expected)) {
  const tolerance = Math.max(Math.abs(value) * 1e-9, 1e-15);
  if (Math.abs(calculations[key] - value) > tolerance) errors.push(`${key}: ${calculations[key]} != ${value}`);
}

const sectionCount = [...lesson.matchAll(/^##\s+/gm)].length;
if (sectionCount !== 14) errors.push(`section count ${sectionCount} != 14`);
if (!metadata.source?.commercial_use_confirmed) errors.push("commercial-use confirmation missing for original lesson");

const report = {
  schema_version: "1.0.0",
  generated_at: new Date().toISOString(),
  pass: errors.length === 0,
  lesson_id: metadata.lesson_id,
  summary: {
    sections: sectionCount,
    concepts_passed: conceptChecks.filter((check) => check.pass).length,
    concepts_total: conceptChecks.length,
    original_visuals: imagePaths.length,
    numeric_examples_recomputed: Object.keys(calculations).length,
    owner_rights_confirmed: metadata.source?.commercial_use_confirmed === true
  },
  concept_checks: conceptChecks,
  calculations,
  errors
};

fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report.summary, null, 2));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("advanced solution equilibria completeness audit passed");
