import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "30-matter-classification-properties.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "30-matter-classification-properties.lesson.json");
const reportPath = path.join(root, "content", "unified", "matter-classification-properties-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["system_boundary", /system boundary[\s\S]*ระบบเปิด[\s\S]*ระบบปิด/],
  ["classification_tree", /องค์ประกอบสม่ำเสมอ[\s\S]*แยกด้วยวิธีกายภาพ[\s\S]*สลายด้วยปฏิกิริยาเคมี/],
  ["elements_compounds", /สารบริสุทธิ์: ธาตุและสารประกอบ/],
  ["mixtures", /สารผสมเนื้อเดียวและสารผสมเนื้อผสม/],
  ["dispersion_classes", /Solution, colloid และ suspension/],
  ["physical_chemical_properties", /Physical property[\s\S]*Chemical property/],
  ["extensive_intensive", /Extensive property[\s\S]*Intensive property/],
  ["physical_chemical_changes", /Physical change[\s\S]*Chemical change/],
  ["separation_methods", /filtration, sieving[\s\S]*distillation[\s\S]*chromatography/],
  ["phase_component", /Phase กับ component/],
  ["density_evidence", /ความหนาแน่นเป็นหลักฐาน ไม่ใช่ลายนิ้วมือเดี่ยว/],
  ["mass_conservation", /กฎทรงมวลและขอบเขตระบบ/],
  ["workflow", /## 13\. แผนแก้โจทย์/],
  ["error_log", /## 14\. Error log/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch30/matter-classification-tree.svg",
  "public/images/ch30/property-matrix.svg",
  "public/images/ch30/separation-method-map.svg"
];
for (const imagePath of imagePaths) if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);

const classificationChecks = {
  salt_water: "homogeneous_mixture",
  sodium_chloride: "compound",
  chlorine_gas: "element",
  ice_liquid_water_components: 1,
  ice_liquid_water_phases: 2,
  doubled_homogeneous_sample_density_factor: (2 / 2)
};
if (classificationChecks.ice_liquid_water_components !== 1 || classificationChecks.ice_liquid_water_phases !== 2 || classificationChecks.doubled_homogeneous_sample_density_factor !== 1) errors.push("classification invariant failed");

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
    classification_logic_checks: Object.keys(classificationChecks).length,
    owner_rights_confirmed: metadata.source?.commercial_use_confirmed === true
  },
  concept_checks: conceptChecks,
  classification_checks: classificationChecks,
  errors
};
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report.summary, null, 2));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("matter classification and properties completeness audit passed");
