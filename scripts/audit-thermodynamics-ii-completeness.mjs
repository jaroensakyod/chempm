import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "21-thermodynamics-ii.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "21-thermodynamics-ii.lesson.json");
const reportPath = path.join(root, "content", "unified", "thermodynamics-ii-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["microstates", /S=k_\{\\mathrm\{B\}\}\\ln W/],
  ["second_law", /\\Delta S_\{\\mathrm\{univ\}\}/],
  ["third_law", /กฎข้อที่สาม/],
  ["standard_reaction_entropy", /\\Delta S\^\\circ_\{\\mathrm\{rxn\}\}/],
  ["gibbs_energy", /\\Delta G=\\Delta H-T\\Delta S/],
  ["nonstandard_gibbs", /\\Delta G=\\Delta G\^\\circ\+RT\\ln Q/],
  ["equilibrium_constant", /\\Delta G\^\\circ=-RT\\ln K/],
  ["temperature_crossover", /T_\{\\mathrm\{cross\}\}/],
  ["ideal_gas_entropy", /nR\\ln\\frac\{V_2\}\{V_1\}/],
  ["entropy_generation", /S_\{\\mathrm\{gen\}\}/],
  ["error_log", /## 16\. Error log/]
];

const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch21/entropy-microstates.svg",
  "public/images/ch21/gibbs-spontaneity-map.svg",
  "public/images/ch21/free-energy-equilibrium.svg"
];
for (const imagePath of imagePaths) {
  if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);
}

const sectionCount = [...lesson.matchAll(/^##\s+/gm)].length;
if (sectionCount !== 16) errors.push(`section count ${sectionCount} != 16`);
if (!metadata.source?.commercial_use_confirmed) errors.push("commercial-use confirmation missing for original lesson");

const calculations = {
  ice_fusion_entropy_j_mol_k: 6010 / 273.15,
  ammonia_reaction_entropy_j_mol_k: 2 * 192.8 - (191.5 + 3 * 130.7),
  ammonia_reaction_gibbs_kj_mol: -92.2 - 298 * -0.198,
  ln_k_from_minus_5_71_kj: 5710 / (8.314 * 298)
};
calculations.k_from_minus_5_71_kj = Math.exp(calculations.ln_k_from_minus_5_71_kj);

function close(actual, expected, tolerance, label) {
  if (Math.abs(actual - expected) > tolerance) errors.push(`${label}: ${actual} not within ${tolerance} of ${expected}`);
}
close(calculations.ice_fusion_entropy_j_mol_k, 22.0, 0.05, "ice fusion entropy");
close(calculations.ammonia_reaction_entropy_j_mol_k, -198.0, 0.05, "ammonia reaction entropy");
close(calculations.ammonia_reaction_gibbs_kj_mol, -33.2, 0.05, "ammonia reaction Gibbs energy");
close(calculations.k_from_minus_5_71_kj, 10.0, 0.1, "equilibrium constant");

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
console.log("thermodynamics II completeness audit passed");
