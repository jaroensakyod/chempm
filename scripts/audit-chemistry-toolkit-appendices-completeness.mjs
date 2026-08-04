import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "32-chemistry-toolkit-appendices.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "32-chemistry-toolkit-appendices.lesson.json");
const reportPath = path.join(root, "content", "unified", "chemistry-toolkit-appendices-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["scientific_notation", /## A1\. สัญกรณ์วิทยาศาสตร์/],
  ["logs_exponentials", /## A2\. Logarithm, exponential/],
  ["algebra_graphs", /## A3\. พีชคณิต กราฟ/],
  ["dimensional_analysis", /## B1\. ปริมาณ หน่วย และ dimensional analysis/],
  ["energy_pressure", /## B2\. งาน พลังงาน กำลัง และความดัน/],
  ["electricity_waves", /## B3\. ไฟฟ้า คลื่น และพลังงานศักย์/],
  ["constants", /Avogadro constant[\s\S]*Faraday constant[\s\S]*Planck constant/],
  ["unit_conversions", /101325[\s\S]*4\.184/],
  ["constant_selection", /เลือก \$R\$ ให้หน่วยตรง/],
  ["orbital_capacity", /\\mathrm\{orbitals\}=2\\ell\+1/],
  ["electron_configuration", /Aufbau[\s\S]*Pauli[\s\S]*Hund/],
  ["microstates", /\\binom\{10\}\{2\}=45/],
  ["calculator_modes", /DEG\/RAD/],
  ["calculator_keyflow", /EXP\/EE[\s\S]*\$10\^x\$/],
  ["calculator_verification", /ประมาณ order of magnitude ก่อนกด/],
  ["error_log", /## 15\. Error log รวมภาคผนวก/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch32/unit-conversion-log-map.svg",
  "public/images/ch32/electron-configuration-counting.svg",
  "public/images/ch32/scientific-calculator-keyflow.svg"
];
for (const imagePath of imagePaths) if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);

const nA = 6.02214076e23;
const elementaryCharge = 1.602176634e-19;
const calculations = {
  faraday_from_exact_constants_c_mol: nA * elementaryCharge,
  r_l_atm_from_si: 8.314462618 / 101.325,
  d2_slater_determinants: (10 * 9) / 2,
  shell_n3_orbitals: 3 ** 2,
  shell_n3_max_electrons: 2 * 3 ** 2,
  p_subshell_capacity: 2 * (2 * 1 + 1),
  hydrogen_concentration_at_ph_3_2: 10 ** -3.2
};
const expected = { faraday_from_exact_constants_c_mol: 96485.332, r_l_atm_from_si: 0.08205737, d2_slater_determinants: 45, shell_n3_orbitals: 9, shell_n3_max_electrons: 18, p_subshell_capacity: 6, hydrogen_concentration_at_ph_3_2: 6.31e-4 };
for (const [id, target] of Object.entries(expected)) {
  const tolerance = Math.max(Math.abs(target) * 0.001, 1e-10);
  if (Math.abs(calculations[id] - target) > tolerance) errors.push(`${id}: ${calculations[id]} != ${target}`);
}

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
    reference_appendices_covered: 5,
    original_visuals: imagePaths.length,
    numeric_checks: Object.keys(calculations).length,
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
console.log("chemistry toolkit appendices completeness audit passed");
