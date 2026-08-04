import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const confirmedAt = "2026-08-04";
const confirmation = "เจ้าของงานยืนยันสิทธิ์ภาพและลิขสิทธิ์สำหรับใช้และเผยแพร่เชิงพาณิชย์ในบทสนทนาเมื่อ 2026-08-04";

function writeJson(file, data) {
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

const batchFiles = fs.readdirSync(INTAKE)
  .filter((name) => /^2026-08-0[34]-thermochemistry-b0[1-6]\.intake\.json$/.test(name))
  .sort();

if (batchFiles.length !== 6) throw new Error(`expected 6 thermochemistry batches, found ${batchFiles.length}`);

for (const name of batchFiles) {
  const file = path.join(INTAKE, name);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!data.questions?.every((question) => question.unit_id === "thermochemistry")) throw new Error(`${name}: mixed unit scope`);
  data.batch.status = "approved";
  data.batch.source.license = "owner_confirmed_commercial_use";
  data.batch.source.commercial_use_confirmed = true;
  if (!data.batch.source.evidence_note.includes(confirmation)) {
    data.batch.source.evidence_note = `${data.batch.source.evidence_note.replace(/[.;\s]+$/u, "")}; ${confirmation}`;
  }
  writeJson(file, data);
}

const lessonFile = path.join(INTAKE, "lessons", "15-thermochemistry.lesson.json");
const lesson = JSON.parse(fs.readFileSync(lessonFile, "utf8"));
lesson.status = "approved";
lesson.source.license = "owner_confirmed_commercial_use";
lesson.source.commercial_use_confirmed = true;
if (!lesson.source.evidence_note.includes(confirmation)) {
  lesson.source.evidence_note = `${lesson.source.evidence_note.replace(/[.;\s]+$/u, "")}; ${confirmation}`;
}
writeJson(lessonFile, lesson);

const evidence = {
  schema_version: 1,
  record_id: "thermochemistry-rights-confirmation-2026-08-04",
  unit_id: "thermochemistry",
  confirmed_by: "project owner (user)",
  confirmed_at: confirmedAt,
  confirmation_basis: "คำยืนยันโดยตรงในบทสนทนาโครงการว่าเรื่องสิทธิ์ภาพและลิขสิทธิ์ยืนยันได้",
  scope: {
    lesson: "content/intake/lessons/15-thermochemistry.lesson.intake.md",
    question_batches: batchFiles.map((name) => `content/intake/${name}`),
    original_visuals: fs.readdirSync(path.join(ROOT, "public", "images", "ch15")).filter((name) => name.endsWith(".svg")).sort().map((name) => `public/images/ch15/${name}`),
    final_product_family: "CHEM P'M Thermochemistry student and tutor editions",
  },
  assertions: [
    "เจ้าของยืนยันสิทธิ์ใช้ ทำซ้ำ ดัดแปลง จัดจำหน่าย และใช้เชิงพาณิชย์สำหรับขอบเขตที่ระบุ",
    "เนื้อหา โจทย์ ตัวเลือก ตัวเลข เฉลย และภาพ SVG ในผลิตภัณฑ์เรียบเรียงหรือวาดใหม่",
    "ไฟล์อ้างอิงภายนอกใช้เพื่อตรวจขอบเขตหัวข้อเท่านั้น ไม่ได้นำภาพหรือข้อความมาเผยแพร่ซ้ำในเล่ม",
  ],
  note: "ทะเบียนนี้บันทึกคำรับรองของเจ้าของโครงการและขอบเขตสินทรัพย์ ไม่ใช่คำปรึกษากฎหมายหรือการตรวจทะเบียนสิทธิ์ของบุคคลภายนอก",
};
writeJson(path.join(ROOT, "content", "unified", "thermochemistry-rights-confirmation.json"), evidence);
console.log(`updated ${batchFiles.length} batches, lesson metadata, and scoped rights evidence`);
