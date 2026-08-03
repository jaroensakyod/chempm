import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const flag = (name, fallback = null) => process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback;
const presetId = flag("--preset", "lead-magnet");
const unitArg = flag("--unit", "organic-chemistry");
const countArg = Number(flag("--count", "0")) || 0;
const seed = Number(flag("--seed", "1")) || 1;
const presets = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "product-presets.json"), "utf8")).presets;
const preset = presets.find((row) => row.id === presetId);
if (!preset) throw new Error(`unknown preset ${presetId}`);
const trackArg = flag("--track", preset.scope === "track" ? preset.track : null);
if (preset.scope === "track" && !trackArg) throw new Error(`preset ${presetId} requires --track`);

const pythonCandidates = [
  process.env.CHEM_PM_PYTHON,
  path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "python", "python.exe"),
  "python"
].filter(Boolean);
const python = pythonCandidates.find((candidate) => {
  const probe = spawnSync(candidate, ["--version"], { encoding: "utf8" });
  return probe.status === 0;
});
if (!python) throw new Error("Python runtime not found; set CHEM_PM_PYTHON");

function parseLastJson(output) {
  const text = String(output ?? "").trim();
  for (let index = text.lastIndexOf("{"); index >= 0; index = text.lastIndexOf("{", index - 1)) {
    try { return JSON.parse(text.slice(index)); } catch { /* continue */ }
  }
  throw new Error(`builder did not return JSON:\n${text.slice(-1200)}`);
}

function build(id, sample = false) {
  const args = [path.join(ROOT, "scripts", "build-polymers-complete.mjs"), "--preset", id, "--seed", String(seed)];
  if (preset.scope === "track") args.push("--track", trackArg);
  else args.push("--unit", unitArg);
  if (countArg && !sample) args.push("--count", String(countArg));
  const result = spawnSync(process.execPath, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`PDF builder failed (${id}):\n${result.stderr || result.stdout}`);
  return parseLastJson(result.stdout);
}

function validate(pdfPath) {
  const result = spawnSync(python, [path.join(ROOT, "scripts", "validate-book.py"), pdfPath], { cwd: ROOT, encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  let report;
  try { report = JSON.parse(result.stdout); } catch { throw new Error(`invalid QA output for ${pdfPath}: ${result.stderr || result.stdout}`); }
  if (result.status !== 0 || report.errors?.length) throw new Error(`PDF QA failed for ${pdfPath}: ${JSON.stringify(report.errors)}`);
  return report;
}

function digest(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

const built = build(presetId);
const timestamp = new Date().toISOString().replaceAll(":", "-").replace(".", "-");
const scopeId = preset.scope === "track" ? trackArg : unitArg;
const packageSlug = `${scopeId}-${presetId}-seed-${seed}-${timestamp}`;
const packageDir = path.join(ROOT, "output", "packages", packageSlug);
fs.mkdirSync(packageDir, { recursive: true });

const copied = [];
for (const result of built.results) {
  const suffix = result.edition.includes("ครู") ? "Tutor" : "Student";
  const target = path.join(packageDir, `CHEM-PM-${suffix}.pdf`);
  fs.copyFileSync(result.pdfPath, target);
  copied.push({ role: suffix.toLowerCase(), path: target });
}

let sampleSource = built.results.find((row) => !row.edition.includes("ครู")).pdfPath;
let sampleBuild = null;
if (preset.tier !== "free" && presetId !== "lead-magnet") {
  sampleBuild = build("lead-magnet", true);
  sampleSource = sampleBuild.results.find((row) => !row.edition.includes("ครู")).pdfPath;
}
const sampleTarget = path.join(packageDir, "CHEM-PM-Sample.pdf");
fs.copyFileSync(sampleSource, sampleTarget);
copied.push({ role: "sample", path: sampleTarget });

const qa = copied.map((file) => ({ role: file.role, ...validate(file.path) }));
const quality = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "quality-gate-report.json"), "utf8"));
const readiness = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "product-readiness-report.json"), "utf8"));
const presetReadiness = readiness.presets.find((row) => row.id === presetId);
const manifestPath = path.join(packageDir, "manifest.json");
const manifest = {
  schema_version: 1,
  brand: "CHEM P'M",
  generated_at: new Date().toISOString(),
  package_id: packageSlug,
  product: { id: preset.id, label: preset.label, tier: preset.tier, purpose: preset.purpose },
  scope: built.scope,
  selection: { seed, requested_count: countArg || preset.requirements.question_count, actual_count: built.questions, response_types: built.response_types, available: built.available },
  source_state: { quality_generated_at: quality.generated_at, automatic_question_checks_passed: quality.summary.automatic_blocked === 0, content_ready: Boolean(presetReadiness?.content_ready) },
  publication_gate: {
    publication_ready: false,
    rights_cleared: Boolean(quality.summary.rights_ready_for_commercial_use),
    owner_chemistry_approval_complete: quality.summary.chemistry_pending === 0 && quality.summary.intake_chemistry_pending === 0,
    note: "ไฟล์ผ่าน QA อัตโนมัติของโครงสร้าง PDF แล้ว แต่ยังห้ามระบุว่าพร้อมขายจนกว่าเจ้าของจะยืนยันสิทธิ์และตรวจเคมี"
  },
  files: copied.map((file) => ({ role: file.role, name: path.basename(file.path), bytes: fs.statSync(file.path).size, sha256: digest(file.path) })),
  pdf_qa: qa.map((report) => ({ role: report.role, page_count: report.page_count, bytes: report.bytes, errors: report.errors }))
};
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");

const qaPath = path.join(packageDir, "qa-report.json");
fs.writeFileSync(qaPath, JSON.stringify({ generated_at: new Date().toISOString(), reports: qa }, null, 2), "utf8");
const readmePath = path.join(packageDir, "README.txt");
fs.writeFileSync(readmePath, [
  `CHEM P'M — ${preset.label}`,
  `ขอบเขต: ${scopeId}`,
  `จำนวนข้อ: ${built.questions}`,
  "",
  "CHEM-PM-Student.pdf: ฉบับนักเรียน มีพื้นที่เขียน",
  "CHEM-PM-Tutor.pdf: ฉบับครู พร้อมเฉลย",
  "CHEM-PM-Sample.pdf: ตัวอย่างสำหรับให้ตรวจคุณภาพ",
  "manifest.json: แหล่งที่มา สถานะสิทธิ์ จำนวนข้อ และลายนิ้วมือไฟล์",
  "qa-report.json: ผลตรวจ PDF รายหน้า",
  "",
  "สถานะเผยแพร่: ยังรอยืนยันสิทธิ์เชิงพาณิชย์และครูตรวจเคมี ห้ามนำไปขายโดยอ้างว่าผ่านอนุมัติแล้ว"
].join("\r\n"), "utf8");

const zipPath = `${packageDir}.zip`;
const packageFiles = fs.readdirSync(packageDir).map((name) => path.join(packageDir, name));
const zip = spawnSync(python, ["-m", "zipfile", "-c", zipPath, ...packageFiles], { cwd: packageDir, encoding: "utf8" });
if (zip.status !== 0) throw new Error(`ZIP creation failed: ${zip.stderr || zip.stdout}`);

console.log(JSON.stringify({ packageDir, zipPath, preset: presetId, scope: built.scope, questions: built.questions, files: fs.readdirSync(packageDir).sort(), publication_ready: false }, null, 2));
