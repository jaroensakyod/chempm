import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "23-aqueous-reactions.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "23-aqueous-reactions.lesson.json");
const reportPath = path.join(root, "content", "unified", "aqueous-reactions-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["electrolytes", /อิเล็กโทรไลต์แก่/],
  ["solubility_rules", /กฎการละลาย/],
  ["reaction_drivers", /แรงขับของปฏิกิริยา/],
  ["net_ionic", /สมการไอออนิกสุทธิ/],
  ["precipitation_qsp", /Q_\{sp\}[\s\S]+K_\{sp\}/],
  ["acid_base", /H\^\+\(aq\)\+OH\^-\(aq\)/],
  ["gas_evolution", /CO_3\^\{2-\}[\s\S]+CO_2\(g\)/],
  ["redox", /ครึ่งปฏิกิริยา/],
  ["solution_stoichiometry", /0\.430\\\s*\\mathrm\{g\}/],
  ["titration", /จุดสมมูล/],
  ["selective_precipitation", /การตกตะกอนแบบเลือก/],
  ["error_log", /## 14\. Error log/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch23/solubility-decision-tree.svg",
  "public/images/ch23/aqueous-reaction-drivers.svg",
  "public/images/ch23/net-ionic-workflow.svg"
];
for (const imagePath of imagePaths) {
  if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);
}

const calculations = {
  silver_mmol: 0.0500 * 0.100 * 1000,
  chloride_mmol: 0.0300 * 0.100 * 1000,
  silver_chloride_mass_g: 0.00300 * 143.32,
  silver_leftover_m: 0.00200 / 0.0800
};
const expected = {
  silver_mmol: 5.00,
  chloride_mmol: 3.00,
  silver_chloride_mass_g: 0.430,
  silver_leftover_m: 0.0250
};
for (const [key, value] of Object.entries(expected)) {
  if (Math.abs(calculations[key] - value) > 0.0001) errors.push(`${key}: ${calculations[key]} != ${value}`);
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
console.log("aqueous reactions completeness audit passed");
