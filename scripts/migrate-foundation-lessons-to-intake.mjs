import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const sourceDir = path.join(root, "content", "lessons");
const targetDir = path.join(root, "content", "intake", "lessons");
const mapPath = path.join(root, "content", "unified", "master-chemistry-map.json");
const masterMap = JSON.parse(fs.readFileSync(mapPath, "utf8"));
const unitByLessonId = new Map();

for (const unit of masterMap.units) {
  for (const lessonId of unit.lesson_ids ?? []) unitByLessonId.set(lessonId, unit);
}

const files = fs.readdirSync(sourceDir)
  .filter((name) => /^0[1-8]-.+\.md$/.test(name))
  .sort();

if (files.length !== 8) throw new Error(`expected 8 foundation lessons, found ${files.length}`);

const errorLog = `

## 99. Error log และแผนซ่อมความเข้าใจ

หลังทำแบบฝึกหัด ให้บันทึกเฉพาะข้อที่ผิดโดยตอบให้ครบสามช่อง เพื่อให้แก้ความเข้าใจได้จริง

| ทักษะหรือข้อที่พลาด | แนวคิดหรือขั้นตอนที่ทำให้ผิด | การซ่อมครั้งถัดไป |
|---|---|---|
| ระบุเลขข้อและหัวข้อ | เขียนสาเหตุเฉพาะ เช่น แปลงหน่วยผิด อ่านประจุผิด หรือเลือกสมการไม่ตรงเงื่อนไข | เขียนการกระทำที่ตรวจได้ เช่น ทำโจทย์ชนิดเดียวกันใหม่ 2 ข้อและตรวจหน่วยทุกบรรทัด |
`;

const generated = [];
for (const file of files) {
  const lessonId = file.replace(/\.md$/, "");
  const unit = unitByLessonId.get(lessonId);
  if (!unit) throw new Error(`no unit mapping for ${lessonId}`);

  const sourcePath = path.join(sourceDir, file);
  let markdown = fs.readFileSync(sourcePath, "utf8").trimEnd();
  const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (!title) throw new Error(`title missing in ${file}`);
  if (!markdown.includes("Error log")) markdown += errorLog;
  markdown += "\n";

  const markdownFile = `${lessonId}.lesson.intake.md`;
  const metadataFile = `${lessonId}.lesson.json`;
  fs.writeFileSync(path.join(targetDir, markdownFile), markdown, "utf8");

  const metadata = {
    schema_version: 1,
    lesson_id: lessonId,
    unit_id: unit.id,
    title,
    tracks: unit.tracks,
    status: "chemistry_review_pending_rights_pending",
    markdown_file: markdownFile,
    created_at: "2026-08-04",
    created_by: "CHEM P'M foundation lesson migration",
    visual_policy: "required",
    source: {
      kind: "original_internal_migration",
      label: `ย้ายเนื้อหาต้นฉบับภายในจาก content/lessons/${file} เข้าสู่โครงสร้าง intake โดยไม่ใช้ข้อความ ตาราง หรือภาพจาก PDF อ้างอิง`,
      license: "owner_copyright_pending_confirmation",
      commercial_use_confirmed: false,
      evidence_note: "การย้ายไฟล์นี้รักษาเนื้อหาเดิมและเพิ่มเฉพาะ Error log มาตรฐาน CHEM P'M; ต้องยืนยันสิทธิ์เชิงพาณิชย์ของต้นฉบับเดิมก่อนเผยแพร่"
    },
    ai_review: {
      status: "migration_structure_checked",
      reviewed_by: "Codex structure QA",
      reviewed_at: "2026-08-04",
      final_owner_approval_required: true
    },
    review: {
      chemistry_status: "pending",
      reviewer: "",
      reviewed_at: "",
      notes: "รอตรวจวิชาเคมีรายบทตาม reference-chemistry-scope.json"
    }
  };
  fs.writeFileSync(path.join(targetDir, metadataFile), `${JSON.stringify(metadata, null, 2)}\n`, "utf8");
  generated.push({ lesson_id: lessonId, unit_id: unit.id, title, markdown_file: markdownFile, metadata_file: metadataFile });
}

console.log(JSON.stringify({ generated: generated.length, lessons: generated }, null, 2));
