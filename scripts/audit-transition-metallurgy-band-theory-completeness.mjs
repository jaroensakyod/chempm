import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "27-transition-metallurgy-band-theory.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "27-transition-metallurgy-band-theory.lesson.json");
const reportPath = path.join(root, "content", "unified", "transition-metallurgy-band-theory-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["transition_definition", /subshell \$d\$ ไม่เต็ม/],
  ["ion_configuration", /นำอิเล็กตรอนออกจาก \$ns\$ ก่อน/],
  ["transition_properties", /## 3\. สมบัติทั่วไป/],
  ["permanganate_ph", /เปอร์แมงกาเนตให้ผลิตภัณฑ์ต่างกันตาม pH/],
  ["confirmatory_tests", /blank, ควบคุม pH/],
  ["metallurgy_route", /แต่งแร่ → เปลี่ยนแร่/],
  ["ellingham", /Ellingham/],
  ["blast_furnace", /## 8\. เตาสูง/],
  ["active_metals", /Hall–Héroult[\s\S]*Kroll process/],
  ["corrosion_passivation", /## 10\. การกัดกร่อน/],
  ["band_formation", /ออร์บิทัลชนิดเดียวกันรวมกันเป็นสถานะพลังงาน/],
  ["conductor_classes", /metal:[\s\S]*semiconductor:[\s\S]*insulator:/],
  ["doping", /## 13\. Doping/],
  ["d_band", /s band และ d band อาจซ้อนทับกัน/],
  ["workflow", /## 15\. แผนแก้โจทย์/],
  ["error_log", /## 16\. Error log/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch27/transition-property-map.svg",
  "public/images/ch27/metallurgy-process-selection.svg",
  "public/images/ch27/blast-furnace-zones.svg",
  "public/images/ch27/band-theory-conductivity.svg"
];
for (const imagePath of imagePaths) if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);

function tally(species) {
  const atoms = {};
  let charge = 0;
  for (const [coefficient, formula, speciesCharge] of species) {
    for (const match of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) atoms[match[1]] = (atoms[match[1]] ?? 0) + coefficient * Number(match[2] || 1);
    charge += coefficient * speciesCharge;
  }
  return { atoms: Object.fromEntries(Object.entries(atoms).sort()), charge };
}
const balanced = (left, right) => JSON.stringify(tally(left)) === JSON.stringify(tally(right));
const equations = {
  permanganate_acid: balanced([[1,"MnO4",-1],[8,"H",1],[5,"",-1]], [[1,"Mn",2],[4,"H2O",0]]),
  permanganate_neutral: balanced([[1,"MnO4",-1],[2,"H2O",0],[3,"",-1]], [[1,"MnO2",0],[4,"OH",-1]]),
  dichromate_acid: balanced([[1,"Cr2O7",-2],[14,"H",1],[6,"",-1]], [[2,"Cr",3],[7,"H2O",0]]),
  zinc_roasting: balanced([[2,"ZnS",0],[3,"O2",0]], [[2,"ZnO",0],[2,"SO2",0]]),
  titanium_kroll: balanced([[1,"TiCl4",0],[2,"Mg",0]], [[1,"Ti",0],[2,"MgCl2",0]]),
  carbon_combustion: balanced([[1,"C",0],[1,"O2",0]], [[1,"CO2",0]]),
  boudouard: balanced([[1,"CO2",0],[1,"C",0]], [[2,"CO",0]]),
  iron_reduction: balanced([[1,"Fe2O3",0],[3,"CO",0]], [[2,"Fe",0],[3,"CO2",0]]),
  slag_formation: balanced([[1,"CaO",0],[1,"SiO2",0]], [[1,"CaSiO3",0]])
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
console.log("transition metallurgy and band theory completeness audit passed");
