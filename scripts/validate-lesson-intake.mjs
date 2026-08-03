import fs from "node:fs";
import path from "node:path";
import katex from "katex";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIR = path.join(ROOT, "content", "intake", "lessons");
const MASTER = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "master-chemistry-map.json"), "utf8"));
const validUnits = new Map(MASTER.units.map((unit) => [unit.id, unit]));
const errors = [];
const warnings = [];
const rows = [];

function issue(bucket, where, message) {
  bucket.push(where + ": " + message);
}

function validateMath(text, where) {
  const mathRe = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let match;
  let count = 0;
  while ((match = mathRe.exec(text)) !== null) {
    const expression = match[1] ?? match[2];
    count += 1;
    if (/[\u0E00-\u0E7F]/.test(expression)) {
      issue(errors, where, "มีอักษรไทยใน math mode: " + expression.slice(0, 50));
      continue;
    }
    try {
      katex.renderToString(expression, { throwOnError: true, strict: "ignore" });
    } catch (error) {
      issue(errors, where, "KaTeX ไม่ผ่าน: " + expression.slice(0, 60) + " — " + error.message);
    }
  }
  if ((text.match(/\$/g) ?? []).length % 2 !== 0) issue(errors, where, "เครื่องหมาย $ ไม่ครบคู่");
  return count;
}

if (!fs.existsSync(DIR)) {
  console.log("ยังไม่มีโฟลเดอร์บทเรียนพักตรวจ");
  process.exit(0);
}

const files = fs.readdirSync(DIR).filter((name) => name.endsWith(".lesson.json")).sort();
for (const file of files) {
  const metadataPath = path.join(DIR, file);
  let metadata;
  try {
    metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
  } catch (error) {
    issue(errors, file, "metadata JSON เปิดไม่ได้ — " + error.message);
    continue;
  }
  const unit = validUnits.get(metadata.unit_id);
  if (!metadata.lesson_id || !metadata.title || !metadata.markdown_file) issue(errors, file, "lesson_id, title หรือ markdown_file ไม่ครบ");
  if (!unit) issue(errors, file, "unit_id ไม่อยู่ใน Master Chemistry Map");
  if (!Array.isArray(metadata.tracks) || metadata.tracks.some((track) => !unit?.tracks.includes(track))) {
    issue(errors, file, "tracks ไม่สอดคล้องกับหน่วยใน Master Chemistry Map");
  }
  if (!metadata.source?.license || !metadata.source?.evidence_note) issue(errors, file, "หลักฐานแหล่งที่มาและสิทธิ์ไม่ครบ");
  if (metadata.status === "approved" && !metadata.source?.commercial_use_confirmed) issue(errors, file, "ห้าม approved เมื่อยังไม่ยืนยันสิทธิ์เชิงพาณิชย์");
  if (metadata.review?.chemistry_status === "approved" && (!metadata.review?.reviewer || !metadata.review?.reviewed_at)) {
    issue(errors, file, "บทที่ผ่านเคมีต้องมีชื่อผู้ตรวจและวันที่");
  }

  const markdownPath = path.join(DIR, metadata.markdown_file ?? "");
  if (!fs.existsSync(markdownPath)) {
    issue(errors, file, "ไม่พบ " + metadata.markdown_file);
    continue;
  }
  const markdown = fs.readFileSync(markdownPath, "utf8");
  const sectionCount = (markdown.match(/^##\s+/gm) ?? []).length;
  const mathCount = validateMath(markdown, metadata.markdown_file);
  if (!markdown.trimStart().startsWith("# ")) issue(errors, metadata.markdown_file, "ต้องเริ่มด้วยหัวเรื่อง #");
  if (sectionCount < 8) issue(errors, metadata.markdown_file, "มีหัวข้อหลักเพียง " + sectionCount + " หัวข้อ");
  if (markdown.length < 5000) issue(warnings, metadata.markdown_file, "เนื้อหายังสั้น (" + markdown.length + " ตัวอักษร)");
  if (!markdown.includes("Error log")) issue(warnings, metadata.markdown_file, "ยังไม่มี Error log");
  rows.push({ file, lesson_id: metadata.lesson_id, status: metadata.status, characters: markdown.length, sections: sectionCount, equations: mathCount });
}

console.log("ตรวจบทเรียนพัก " + rows.length + " บท");
rows.forEach((row) => console.log("  " + row.lesson_id + ": " + row.sections + " หัวข้อ, " + row.equations + " สมการ, " + row.characters + " ตัวอักษร, " + row.status));
warnings.forEach((warning) => console.log("คำเตือน: " + warning));
if (errors.length) {
  errors.forEach((error) => console.error("ไม่ผ่าน: " + error));
  process.exit(1);
}
console.log("ผ่านด่านบทเรียน intake — พร้อมส่งให้ผู้สอนตรวจเคมี");
