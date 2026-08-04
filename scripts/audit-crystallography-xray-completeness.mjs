import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "28-crystallography-xray.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "28-crystallography-xray.lesson.json");
const reportPath = path.join(root, "content", "unified", "crystallography-xray-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["lattice_basis_cell", /Lattice, basis และ unit cell/],
  ["shared_positions", /มุม[\s\S]*\$1\/8\$[\s\S]*กลาง cell/],
  ["cubic_cells", /simple cubic \(SC\)[\s\S]*body-centered cubic \(BCC\)[\s\S]*face-centered cubic \(FCC\)/],
  ["radius_edge", /SC สัมผัสตามขอบ[\s\S]*BCC สัมผัส[\s\S]*FCC สัมผัส/],
  ["holes", /tetrahedral holes เท่ากับ \$2N\$/],
  ["density", /\\rho=\\frac\{ZM\}\{N_A V_\{cell\}\}/],
  ["density_example", /ทองแดงเป็น FCC/],
  ["miller_indices", /Miller indices/],
  ["xrd_principle", /แทรกสอดเสริม/],
  ["bragg", /n\\lambda=2d\\sin\\theta/],
  ["two_theta_warning", /ต้องหารสองก่อนแทนในกฎ Bragg/],
  ["powder_indexing", /\\sin\^2\\theta\\propto h\^2\+k\^2\+l\^2/],
  ["systematic_absence", /BCC: พบเมื่อ \$h\+k\+l\$ เป็นจำนวนคู่/],
  ["data_quality", /Preferred orientation/],
  ["workflow", /## 15\. แผนแก้โจทย์/],
  ["error_log", /## 16\. Error log/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch28/unit-cell-atom-counting.svg",
  "public/images/ch28/cubic-lattice-comparison.svg",
  "public/images/ch28/bragg-geometry.svg",
  "public/images/ch28/powder-xrd-workflow.svg"
];
for (const imagePath of imagePaths) if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);

const calculations = {
  copper_fcc_density_g_cm3: (4 * 63.546) / (6.022e23 * (3.615e-8) ** 3),
  bragg_d_pm: 154.06 / (2 * Math.sin(20 * Math.PI / 180)),
  sc_atoms: 8 * (1 / 8),
  bcc_atoms: 8 * (1 / 8) + 1,
  fcc_atoms: 8 * (1 / 8) + 6 * (1 / 2)
};
const expected = { copper_fcc_density_g_cm3: 8.94, bragg_d_pm: 225.2, sc_atoms: 1, bcc_atoms: 2, fcc_atoms: 4 };
for (const [id, target] of Object.entries(expected)) {
  const tolerance = id.includes("density") ? 0.02 : id.includes("bragg") ? 0.2 : 1e-12;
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
console.log("crystallography and X-ray completeness audit passed");
