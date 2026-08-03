import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE_DIR = path.join(ROOT, "content", "intake");
const MASTER = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "master-chemistry-map.json"), "utf8"));
const validUnits = new Map(MASTER.units.map((unit) => [unit.id, unit]));
const validTracks = new Set(MASTER.tracks.map((track) => track.id));
const files = fs.readdirSync(INTAKE_DIR).filter((name) => name.endsWith(".intake.json")).sort();
const errors = [];
const warnings = [];
let questionCount = 0;

function add(bucket, file, message) {
  bucket.push(`${file}: ${message}`);
}

for (const file of files) {
  let data;
  try {
    data = JSON.parse(fs.readFileSync(path.join(INTAKE_DIR, file), "utf8"));
  } catch (error) {
    add(errors, file, `JSON เปิดไม่ได้ — ${error.message}`);
    continue;
  }
  if (data.schema_version !== 1) add(errors, file, "schema_version ต้องเป็น 1");
  if (!data.batch?.id || !data.batch?.title || !data.batch?.created_by) add(errors, file, "ข้อมูล batch ไม่ครบ");
  if (!data.batch?.source?.license || !data.batch?.source?.evidence_note) add(errors, file, "ข้อมูลแหล่งที่มา/สิทธิ์ไม่ครบ");
  if (data.batch?.status === "approved" && !data.batch?.source?.commercial_use_confirmed) {
    add(errors, file, "ห้าม approved เมื่อยังไม่ยืนยันสิทธิ์ใช้เชิงพาณิชย์");
  }
  if (!Array.isArray(data.questions) || data.questions.length === 0) {
    add(errors, file, "ต้องมี questions อย่างน้อย 1 ข้อ");
    continue;
  }
  const ids = new Set();
  data.questions.forEach((question, index) => {
    questionCount += 1;
    const where = `${file} questions[${index}]`;
    if (!question.id || ids.has(question.id)) add(errors, where, "id ว่างหรือซ้ำในชุด");
    ids.add(question.id);
    const unit = validUnits.get(question.unit_id);
    if (!unit) add(errors, where, "unit_id ไม่อยู่ใน Master Chemistry Map");
    if (!question.topic || !unit?.question_topics.includes(question.topic)) add(errors, where, "topic ไม่ตรงกับ unit_id");
    if (!Array.isArray(question.tracks) || !question.tracks.length || question.tracks.some((track) => !validTracks.has(track))) {
      add(errors, where, "tracks ไม่ถูกต้อง");
    }
    if (!["multiple_choice", "numeric", "short_answer", "written_solution"].includes(question.response_type)) add(errors, where, "response_type ไม่ถูกต้อง");
    if (!Number.isInteger(question.difficulty) || question.difficulty < 1 || question.difficulty > 5) add(errors, where, "difficulty ต้องเป็น 1–5");
    if (!(Number(question.estimated_minutes) > 0)) add(errors, where, "estimated_minutes ต้องมากกว่า 0");
    if (typeof question.stem !== "string" || question.stem.trim().length < 10) add(errors, where, "stem สั้นเกินไป");
    if (question.response_type === "multiple_choice") {
      const choiceCount = Array.isArray(question.choices) ? question.choices.length : 0;
      if (![4, 5].includes(choiceCount)) add(errors, where, "multiple_choice ต้องมี choices 4 หรือ 5 ตัว");
      if (!Number.isInteger(question.correct_index) || question.correct_index < 0 || question.correct_index >= choiceCount) add(errors, where, "correct_index ต้องอยู่ในช่วงของ choices");
    }
    if (typeof question.explanation !== "string" || question.explanation.trim().length < 20) add(errors, where, "explanation สั้นเกินไป");
    if (question.review?.chemistry_status === "approved" && (!question.review?.reviewer || !question.review?.reviewed_at)) {
      add(errors, where, "ข้อ approved ต้องมีชื่อผู้ตรวจและวันที่");
    }
    if (!question.misconception) add(warnings, where, "ยังไม่ระบุ misconception");
  });
}

if (!files.length) {
  console.log("ยังไม่มีไฟล์ *.intake.json — ใช้ content/intake/question-template.json เป็นแม่แบบ");
  process.exit(0);
}
console.log(`ตรวจ ${files.length} ชุด รวม ${questionCount} ข้อ`);
warnings.forEach((warning) => console.log(`คำเตือน: ${warning}`));
if (errors.length) {
  errors.forEach((error) => console.error(`ไม่ผ่าน: ${error}`));
  process.exit(1);
}
console.log("ผ่านด่าน intake — พร้อมส่งให้ผู้สอนตรวจเคมี");
