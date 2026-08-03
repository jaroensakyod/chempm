import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const errors = [];
const warnings = [];
const questionDir = path.join(root, "content", "questions");
const files = fs.readdirSync(questionDir).filter((name) => name.endsWith(".json"));
let count = 0;
for (const file of files) {
  const rows = JSON.parse(fs.readFileSync(path.join(questionDir, file), "utf8"));
  rows.forEach((row, index) => {
    count += 1;
    const id = `${file}:${index + 1}`;
    if (!row.stem?.trim()) errors.push(`${id} ไม่มีโจทย์`);
    if (!Array.isArray(row.choices) || row.choices.length !== 4) errors.push(`${id} ตัวเลือกไม่ครบ 4`);
    if (!Number.isInteger(row.correct_index) || row.correct_index < 0 || row.correct_index > 3) errors.push(`${id} correct_index ไม่ถูกต้อง`);
    if (!row.explanation?.trim()) errors.push(`${id} ไม่มีเฉลย`);
  });
}

const blueprintPath = path.join(root, "content", "unified", "past-exam-blueprint.json");
if (!fs.existsSync(blueprintPath)) {
  warnings.push("ยังไม่มี past-exam-blueprint.json; รัน npm run import:posn-blueprint -- --source <posn>");
} else {
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, "utf8"));
  const serialized = JSON.stringify(blueprint);
  for (const forbidden of ["stem", "choices", "answer", "imageUrl", "โจทย์", "ตัวเลือก", "เฉลย"]) {
    if (serialized.includes(`\"${forbidden}\"`)) errors.push(`blueprint มีฟิลด์ต้องห้าม: ${forbidden}`);
  }
  if (blueprint.rights_status !== "internal_analysis_only") errors.push("blueprint ต้องเป็น internal_analysis_only");
}

const sensitive = [".env.local", "pons-1e627-firebase-adminsdk-fbsvc-60cabddc6c.json"];
for (const name of sensitive) if (fs.existsSync(path.join(root, name))) errors.push(`พบไฟล์ลับในโปรเจกต์: ${name}`);

console.log(JSON.stringify({ questions: count, files: files.length, warnings, errors }, null, 2));
if (errors.length) process.exit(1);
