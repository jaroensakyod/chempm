import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "29-biochemical-stereochemistry.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "29-biochemical-stereochemistry.lesson.json");
const reportPath = path.join(root, "content", "unified", "biochemical-stereochemistry-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["projection_languages", /wedge–dash[\s\S]*Fischer projection[\s\S]*Haworth projection/],
  ["stereoisomer_relations", /Enantiomers[\s\S]*diastereomers[\s\S]*Epimers/i],
  ["fischer_orientation", /เส้นแนวนอนพุ่งออก[\s\S]*เส้นแนวตั้งชี้ลึก/],
  ["fischer_rotation", /หมุนภาพทั้งแผ่น \$180\^\\circ\$[\s\S]*หมุน \$90\^\\circ\$/],
  ["d_l_sugars", /stereocenter ที่ไกลจากคาร์บอนิลที่สุด/],
  ["d_l_not_optical_rotation", /D\/L เป็น relative configuration ไม่ได้บอกเครื่องหมายการหมุนแสง/],
  ["sugar_relations", /D-glucose กับ D-mannose เป็น C-2 epimers/],
  ["anomeric_carbon", /คาร์บอนคาร์บอนิลเดิมกลายเป็น anomeric carbon/],
  ["fischer_haworth", /right-down\/left-up/],
  ["alpha_beta", /\$\\alpha\$ anomer[\s\S]*trans[\s\S]*\$\\beta\$[\s\S]*cis/],
  ["mutarotation", /เรียก mutarotation/],
  ["reducing_sugar", /anomeric carbon ที่ยังเป็น hemiacetal\/hemiketal/],
  ["glycosidic_notation", /\$\\alpha\(1\\rightarrow4\)\$/],
  ["amino_acid_stereochemistry", /cysteine เป็นข้อยกเว้น[\s\S]*glycine ไม่ chiral/],
  ["nucleic_acid_stereochemistry", /น้ำตาลใน DNA\/RNA เป็น D-furanose/],
  ["error_log", /## 16\. Error log/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch29/fischer-convention.svg",
  "public/images/ch29/stereochemical-relationships.svg",
  "public/images/ch29/fischer-to-haworth.svg",
  "public/images/ch29/glycosidic-anomer-map.svg"
];
for (const imagePath of imagePaths) if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);

const logicChecks = {
  aldohexose_maximum_stereoisomers: 2 ** 4,
  ketohexose_maximum_stereoisomers: 2 ** 3,
  one_pair_swap_changes_configuration: (-1) ** 1,
  two_pair_swaps_preserve_configuration: (-1) ** 2
};
const expected = { aldohexose_maximum_stereoisomers: 16, ketohexose_maximum_stereoisomers: 8, one_pair_swap_changes_configuration: -1, two_pair_swaps_preserve_configuration: 1 };
for (const [id, value] of Object.entries(expected)) if (logicChecks[id] !== value) errors.push(`${id}: ${logicChecks[id]} != ${value}`);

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
    stereochemical_logic_checks: Object.keys(logicChecks).length,
    owner_rights_confirmed: metadata.source?.commercial_use_confirmed === true
  },
  concept_checks: conceptChecks,
  logic_checks: logicChecks,
  errors
};
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report.summary, null, 2));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("biochemical stereochemistry completeness audit passed");
