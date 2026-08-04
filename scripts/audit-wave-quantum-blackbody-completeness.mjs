import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const lessonPath = path.join(root, "content", "intake", "lessons", "31-wave-quantum-blackbody.lesson.intake.md");
const metadataPath = path.join(root, "content", "intake", "lessons", "31-wave-quantum-blackbody.lesson.json");
const reportPath = path.join(root, "content", "unified", "wave-quantum-blackbody-completeness-audit.json");
const lesson = fs.readFileSync(lessonPath, "utf8");
const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
const errors = [];

const requiredConcepts = [
  ["wave_parameters", /Amplitude[\s\S]*wavelength[\s\S]*frequency[\s\S]*period/],
  ["wave_equation", /y\(x,t\)=A\\sin\(kx-\\omega t\+\\phi\)/],
  ["electromagnetic_spectrum", /radio, microwave, infrared, visible, ultraviolet, X-ray และ gamma ray/],
  ["inverse_square", /I=\\frac\{P\}\{4\\pi r\^2\}/],
  ["interference", /Constructive interference[\s\S]*destructive interference/],
  ["standing_wave", /Standing wave[\s\S]*L=n\\frac\{\\lambda\}\{2\}/],
  ["ultraviolet_catastrophe", /ultraviolet catastrophe/],
  ["planck_quantization", /E_n=nh\\nu/],
  ["blackbody_graph", /พื้นที่ใต้กราฟเพิ่ม[\s\S]*wavelength สั้นลง/],
  ["wien_law", /\\lambda_\{max\}T=b/],
  ["stefan_boltzmann", /\\frac\{P\}\{A\}=\\sigma T\^4/],
  ["photon_energy", /E=h\\nu=\\frac\{hc\}\{\\lambda\}/],
  ["photoelectric", /K_\{max\}=h\\nu-\\phi/],
  ["frequency_vs_intensity", /เพิ่ม frequency[\s\S]*เพิ่ม intensity[\s\S]*ไม่เพิ่ม \$K_\{max\}\$/],
  ["hydrogen_spectrum", /สมการ Rydberg/],
  ["matter_waves", /de Broglie[\s\S]*Heisenberg uncertainty relation/]
];
const conceptChecks = requiredConcepts.map(([id, pattern]) => ({ id, pass: pattern.test(lesson) }));
for (const check of conceptChecks) if (!check.pass) errors.push(`missing concept: ${check.id}`);

const imagePaths = [
  "public/images/ch31/wave-parameter-map.svg",
  "public/images/ch31/electromagnetic-spectrum.svg",
  "public/images/ch31/blackbody-curves.svg",
  "public/images/ch31/photoelectric-threshold.svg"
];
for (const imagePath of imagePaths) if (!fs.existsSync(path.join(root, imagePath))) errors.push(`missing visual: ${imagePath}`);

const h = 6.62607015e-34;
const c = 2.99792458e8;
const eV = 1.602176634e-19;
const R = 1.097373156816e7;
const calculations = {
  frequency_500_nm_hz: c / (500e-9),
  photon_energy_500_nm_j: h * c / (500e-9),
  wien_peak_5800_k_nm: (2.898e-3 / 5800) * 1e9,
  stefan_ratio_double_temperature: 2 ** 4,
  photoelectron_kmax_400_nm_ev: (h * c / (400e-9)) / eV - 2.20,
  balmer_3_to_2_nm: (1 / (R * (1 / 2 ** 2 - 1 / 3 ** 2))) * 1e9
};
const expected = { frequency_500_nm_hz: 5.996e14, photon_energy_500_nm_j: 3.973e-19, wien_peak_5800_k_nm: 499.7, stefan_ratio_double_temperature: 16, photoelectron_kmax_400_nm_ev: 0.90, balmer_3_to_2_nm: 656.1 };
for (const [id, target] of Object.entries(expected)) {
  const tolerance = Math.max(Math.abs(target) * 0.005, 0.02);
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
console.log("wave, quantum, and blackbody completeness audit passed");
