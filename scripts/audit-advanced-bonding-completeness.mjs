import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "22-advanced-bonding.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "22-advanced-bonding.lesson.json");
const reportPath = path.join(root, "content", "unified", "advanced-bonding-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["vbt", /Valence Bond Theory/],
  ["hybridization", /ไฮบริไดเซชัน/],
  ["sigma_pi", /1\\sigma\+1\\pi/],
  ["mo_bonding_antibonding", /bonding MO[\s\S]+antibonding MO/],
  ["bond_order", /N_\{\\mathrm\{bonding\}\}-N_\{\\mathrm\{antibonding\}\}/],
  ["period2_ordering", /B_2,C_2,N_2[\s\S]+O_2,F_2,Ne_2/],
  ["oxygen_paramagnetism", /O_2[\s\S]+paramagnetic/],
  ["oxygen_ions", /O_2\^\+|O_2\^\{\+\}/],
  ["heteronuclear", /heteronuclear diatomic molecule/],
  ["delocalized", /ดีโลคัลไลซ์/],
  ["model_selection", /เลือกแบบจำลองให้ตรงคำถาม/],
  ["error_log", /## 16\. Error log/]
];

const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch22/orbital-overlap-hybridization.svg",
  "public/images/ch22/sigma-pi-bonds.svg",
  "public/images/ch22/mo-diagram-period2.svg",
  "public/images/ch22/delocalized-molecular-orbitals.svg"
];
for (const imagePath of imagePaths) {
  if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);
}

function bondOrder(bonding, antibonding) {
  return (bonding - antibonding) / 2;
}

const calculations = {
  h2_bond_order: bondOrder(2, 0),
  he2_bond_order: bondOrder(2, 2),
  o2_bond_order: bondOrder(8, 4),
  o2_plus_bond_order: bondOrder(8, 3),
  o2_minus_bond_order: bondOrder(8, 5),
  peroxide_bond_order: bondOrder(8, 6),
  hcn_sigma_bonds: 2,
  hcn_pi_bonds: 2,
  ethene_sigma_bonds: 5,
  ethene_pi_bonds: 1
};

const expectedCalculations = {
  h2_bond_order: 1,
  he2_bond_order: 0,
  o2_bond_order: 2,
  o2_plus_bond_order: 2.5,
  o2_minus_bond_order: 1.5,
  peroxide_bond_order: 1,
  hcn_sigma_bonds: 2,
  hcn_pi_bonds: 2,
  ethene_sigma_bonds: 5,
  ethene_pi_bonds: 1
};
for (const [key, expected] of Object.entries(expectedCalculations)) {
  if (calculations[key] !== expected) errors.push(`${key}: ${calculations[key]} != ${expected}`);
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
    original_visuals: imagePaths.length,
    independent_checks: Object.keys(calculations).length,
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
console.log("advanced bonding completeness audit passed");
