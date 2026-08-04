import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "26-main-group-chemistry.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "26-main-group-chemistry.lesson.json");
const reportPath = path.join(root, "content", "unified", "main-group-chemistry-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["hydrogen", /## 2\. ไฮโดรเจน/],
  ["group_1", /## 3\. หมู่ 1/],
  ["group_2", /## 4\. หมู่ 2/],
  ["group_13", /## 5\. หมู่ 13/],
  ["group_14", /## 6\. หมู่ 14/],
  ["group_15", /## 7\. หมู่ 15/],
  ["group_16", /## 8\. หมู่ 16/],
  ["group_17", /## 9\. หมู่ 17/],
  ["halogen_disproportionation", /## 10\. disproportionation/],
  ["group_18", /## 11\. หมู่ 18/],
  ["hydride_trends", /## 12\. แนวโน้ม hydride/],
  ["oxide_acid_base", /## 13\. ออกไซด์กับแนวโน้มกรด-เบส/],
  ["industry_links", /Haber:[\s\S]*Contact:[\s\S]*Chlor-alkali:[\s\S]*Solvay:/],
  ["inert_pair_effect", /inert pair effect/],
  ["prediction_workflow", /## 15\. แผนแก้โจทย์/],
  ["error_log", /## 16\. Error log/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch26/main-group-periodic-map.svg",
  "public/images/ch26/group1-group2-trends.svg",
  "public/images/ch26/halogen-displacement.svg",
  "public/images/ch26/pblock-oxide-acid-base.svg"
];
for (const imagePath of imagePaths) {
  if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);
}

function tally(species) {
  const atoms = {};
  let charge = 0;
  for (const [coefficient, formula, speciesCharge] of species) {
    for (const match of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) {
      atoms[match[1]] = (atoms[match[1]] ?? 0) + coefficient * Number(match[2] || 1);
    }
    charge += coefficient * speciesCharge;
  }
  return { atoms: Object.fromEntries(Object.entries(atoms).sort()), charge };
}

function equationPass(left, right) {
  return JSON.stringify(tally(left)) === JSON.stringify(tally(right));
}

const equations = {
  group_1_water: equationPass(
    [[2, "M", 0], [2, "H2O", 0]],
    [[2, "MOH", 0], [1, "H2", 0]]
  ),
  halogen_displacement: equationPass(
    [[1, "Cl2", 0], [2, "Br", -1]],
    [[2, "Cl", -1], [1, "Br2", 0]]
  ),
  chlorine_cold_base: equationPass(
    [[1, "Cl2", 0], [2, "OH", -1]],
    [[1, "Cl", -1], [1, "ClO", -1], [1, "H2O", 0]]
  ),
  chlorine_hot_base: equationPass(
    [[3, "Cl2", 0], [6, "OH", -1]],
    [[5, "Cl", -1], [1, "ClO3", -1], [3, "H2O", 0]]
  ),
  aluminium_hydroxide_acid: equationPass(
    [[1, "AlO3H3", 0], [3, "H", 1]],
    [[1, "Al", 3], [3, "H2O", 0]]
  ),
  aluminium_hydroxide_base: equationPass(
    [[1, "AlO3H3", 0], [1, "OH", -1]],
    [[1, "AlO4H4", -1]]
  )
};
for (const [id, pass] of Object.entries(equations)) if (!pass) errors.push(`unbalanced equation: ${id}`);

const sectionCount = [...lesson.matchAll(/^##\s+/gm)].length;
if (sectionCount !== 16) errors.push(`section count ${sectionCount} != 16`);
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
    balanced_equations_rechecked: Object.keys(equations).length,
    owner_rights_confirmed: metadata.source?.commercial_use_confirmed === true
  },
  concept_checks: conceptChecks,
  equation_checks: equations,
  errors
};

fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report.summary, null, 2));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("main group chemistry completeness audit passed");
