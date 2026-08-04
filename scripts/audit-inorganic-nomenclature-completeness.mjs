import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "24-inorganic-nomenclature.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "24-inorganic-nomenclature.lesson.json");
const reportPath = path.join(root, "content", "unified", "inorganic-nomenclature-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["classification", /จำแนกชนิดสาร/],
  ["fixed_charge_ionic", /สารประกอบไอออนิกที่ประจุคงที่/],
  ["roman_numerals", /เลขโรมัน/],
  ["polyatomic_ions", /ไอออนหลายอะตอม/],
  ["formula_from_name", /การเขียนสูตรสารประกอบไอออนิกจากชื่อ/],
  ["molecular_prefixes", /สารประกอบโมเลกุลของอโลหะ/],
  ["binary_acids", /กรดไบนารี/],
  ["oxyacids", /กรดออกซี/],
  ["hydrates", /ไฮเดรต/],
  ["oxidation_state_check", /ตรวจสูตรด้วยเลขออกซิเดชัน/],
  ["common_compounds", /สารประกอบสำคัญ/],
  ["error_log", /## 14\. Error log/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch24/naming-decision-tree.svg",
  "public/images/ch24/polyatomic-ion-families.svg",
  "public/images/ch24/name-formula-workflow.svg"
];
for (const imagePath of imagePaths) {
  if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);
}

const chargeChecks = {
  iron_in_fecl2: -2 * -1,
  iron_in_fecl3: -3 * -1,
  copper_in_cu2o: -(-2) / 2,
  copper_in_cuo: -(-2),
  aluminium_sulfate_total_positive: 2 * 3,
  aluminium_sulfate_total_negative: 3 * -2,
  chromium_in_dichromate: (-2 - 7 * -2) / 2
};
const expected = {
  iron_in_fecl2: 2,
  iron_in_fecl3: 3,
  copper_in_cu2o: 1,
  copper_in_cuo: 2,
  aluminium_sulfate_total_positive: 6,
  aluminium_sulfate_total_negative: -6,
  chromium_in_dichromate: 6
};
for (const [key, value] of Object.entries(expected)) {
  if (chargeChecks[key] !== value) errors.push(`${key}: ${chargeChecks[key]} != ${value}`);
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
    charge_checks: Object.keys(chargeChecks).length,
    owner_rights_confirmed: metadata.source?.commercial_use_confirmed === true
  },
  concept_checks: conceptChecks,
  charge_checks: chargeChecks,
  errors
};

fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report.summary, null, 2));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("inorganic nomenclature completeness audit passed");
