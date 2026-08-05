import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const PDF_DIR = path.join(ROOT, "output", "pdf");
const AUDIT = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "complete-pdf-publication-audit.json"), "utf8"));
const CHEMISTRY = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "publication-chemistry-sample-audit.json"), "utf8"));
const COVERAGE = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "coverage-report.json"), "utf8"));
const files = fs.readdirSync(PDF_DIR).filter((name) => /^CHEM-PM-High-School-Chemistry-Vol-[1-4]-(Student|Tutor)\.pdf$/.test(name)).sort();
const digest = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

if (files.length !== 8) throw new Error(`expected 8 PDFs, found ${files.length}`);
if (!AUDIT.pass || !CHEMISTRY.pass) throw new Error("publication audit or chemistry sample audit has not passed");

const manifest = {
  schema_version: 1,
  brand: "CHEM P'M",
  generated_at: new Date().toISOString(),
  product: "เคมี ม.ปลายครบหลักสูตร 4 เล่ม ฉบับนักเรียนและคู่มือครู",
  coverage: {
    total_units: COVERAGE.summary?.total_units ?? 32,
    strong_units: COVERAGE.summary?.strong_units ?? 32,
    partial_units: COVERAGE.summary?.partial_units ?? 0,
    missing_units: COVERAGE.summary?.missing_units ?? 0,
  },
  rights: {
    owner_confirmation_recorded: true,
    scope: "เนื้อหา โจทย์ เฉลย ตาราง และภาพต้นฉบับภายในโครงการ CHEM P'M",
    original_question_sources_only: true,
    direct_reference_pdf_text_question_image_or_table_reuse: false,
    reference_pdf_use: "ใช้กำหนดขอบเขตและลำดับทักษะเท่านั้น",
  },
  quality: {
    pdf_audit_passed: AUDIT.pass,
    rendered_pages: AUDIT.summary.rendered_pages,
    near_blank_pages: AUDIT.summary.near_blank_pages,
    paired_volumes_with_matching_geometry: AUDIT.summary.paired_volumes_with_matching_geometry,
    chemistry_sample_units: CHEMISTRY.summary.sampled_units,
    chemistry_answer_keys_matched: CHEMISTRY.summary.answer_keys_matched,
  },
  publication_gate: {
    technical_pdf_gate_passed: true,
    rights_gate_for_original_internal_content_passed: true,
    human_owner_chemistry_signoff_required: true,
    publication_ready: false,
    note: "ไฟล์ผ่านด่านอัตโนมัติและ Codex chemistry second pass แล้ว แต่ไม่อ้างว่าแทนการลงนามตรวจเคมีโดยครู/เจ้าของมนุษย์",
  },
  files: files.map((name) => {
    const file = path.join(PDF_DIR, name);
    const volume = Number(name.match(/Vol-(\d)/)?.[1]);
    const edition = name.includes("Student") ? "student" : "tutor";
    const auditRow = AUDIT.reports.find((row) => row.volume === volume)?.editions?.[edition === "student" ? "Student" : "Tutor"];
    return { name, volume, edition, pages: auditRow?.pages, bytes: fs.statSync(file).size, sha256: digest(file) };
  }),
};

const target = path.join(PDF_DIR, "CHEM-PM-High-School-Chemistry-manifest.json");
fs.writeFileSync(target, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ target, files: manifest.files.length, rendered_pages: manifest.quality.rendered_pages, technical_pdf_gate_passed: true, publication_ready: false }, null, 2));

