import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const blueprint = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "admission-exam-blueprints.json"), "utf8"));
const files = fs.readdirSync(INTAKE).filter((name) => name.endsWith(".intake.json"));
const rows = files.flatMap((name) => {
  const data = JSON.parse(fs.readFileSync(path.join(INTAKE, name), "utf8"));
  return (data.questions ?? []).map((question) => ({ ...question, _file: name }));
});
const errors = [];
const warnings = [];

function fail(condition, message) {
  if (!condition) errors.push(message);
}

function countsBy(rowsToCount, key) {
  return Object.fromEntries([...new Set(rowsToCount.map((row) => row[key]).filter(Boolean))]
    .sort()
    .map((value) => [value, rowsToCount.filter((row) => row[key] === value).length]));
}

function duplicates(values) {
  const seen = new Set();
  return [...new Set(values.filter((value) => seen.has(value) || !seen.add(value)))];
}

const archive = blueprint.archive_years ?? [];
const archiveYears = archive.map((row) => row.buddhist_year);
const expectedArchiveYears = Array.from({ length: 15 }, (_, index) => 2555 + index);
fail(archive.length === expectedArchiveYears.length, `คลังปีข้อสอบต้องมี 15 ปี พบ ${archive.length}`);
fail(JSON.stringify(archiveYears) === JSON.stringify(expectedArchiveYears), `ปีข้อสอบต้องต่อเนื่อง 2555–2569 พบ ${archiveYears.join(", ")}`);
fail(new Set(archive.map((row) => row.source?.url).filter(Boolean)).size === archive.length, "ลิงก์หลักฐานรายปีต้องมีและไม่ซ้ำกัน");
fail(archive.every((row) => row.official_evidence === "confirmed"), "ทุกปีในคลังต้องมีหลักฐานทางการยืนยัน");
const archiveSeriesCounts = countsBy(archive, "series");
fail(archiveSeriesCounts.seven_subject === 4, `7 วิชาสามัญต้องมี 4 ปี พบ ${archiveSeriesCounts.seven_subject ?? 0}`);
fail(archiveSeriesCounts.nine_subject === 7, `9 วิชาสามัญต้องมี 7 ปี พบ ${archiveSeriesCounts.nine_subject ?? 0}`);
fail(archiveSeriesCounts.alevel === 4, `A-Level ต้องมี 4 ปี พบ ${archiveSeriesCounts.alevel ?? 0}`);

const ids = rows.map((row) => row.id);
const duplicateIds = duplicates(ids);
fail(duplicateIds.length === 0, `รหัสโจทย์ซ้ำ ${duplicateIds.slice(0, 8).join(", ")}`);

const officialRows = rows.filter((row) => row.exam_formats?.some((id) => ["alevel", "nine_subject_chem"].includes(id)));
const duplicateStems = duplicates(officialRows.map((row) => row.stem?.trim()).filter(Boolean));
fail(duplicateStems.length === 0, `โจทย์ทางการจำลองมี stem ซ้ำ ${duplicateStems.length} รายการ`);

const placeholders = ["ค่าฐานเท่ากับ", "จำนวนหน่วยพื้นฐาน", "คำนวณค่าตามความสัมพันธ์ที่กำหนด"];
for (const phrase of placeholders) {
  const found = officialRows.filter((row) => `${row.stem}\n${row.explanation}`.includes(phrase));
  fail(found.length === 0, `พบข้อความ placeholder “${phrase}” ${found.length} ข้อ`);
}

const alevelFile = rows.filter((row) => row._file === "2026-08-03-alevel-official-bank.intake.json");
const alevelMc = alevelFile.filter((row) => row.response_type === "multiple_choice");
const alevelNumeric = alevelFile.filter((row) => row.response_type === "numeric");
fail(alevelFile.length === 182, `คลัง A-Level ใหม่ต้องมี 182 ข้อ พบ ${alevelFile.length}`);
fail(alevelMc.length === 156, `คลัง A-Level ปรนัยต้องมี 156 ข้อ พบ ${alevelMc.length}`);
fail(alevelNumeric.length === 26, `คลัง A-Level ระบายตัวเลขต้องมี 26 ข้อ พบ ${alevelNumeric.length}`);
for (const row of alevelMc) {
  fail(row.choices?.length === 5, `${row.id}: A-Level ปรนัยต้องมี 5 ตัวเลือก`);
  fail(new Set(row.choices ?? []).size === 5, `${row.id}: A-Level มีตัวเลือกซ้ำ`);
  fail(Number.isInteger(row.correct_index) && row.correct_index >= 0 && row.correct_index < 5, `${row.id}: correct_index ไม่ถูกต้อง`);
}
for (const row of alevelNumeric) {
  fail(Number.isFinite(row.answer?.value), `${row.id}: คำตอบเชิงจำนวนไม่ถูกต้อง`);
  fail(typeof row.explanation === "string" && row.explanation.includes("\n"), `${row.id}: เฉลยเชิงจำนวนต้องแยกขั้นอย่างน้อยสองบรรทัด`);
}

const alevelBlueprint = blueprint.exams.find((exam) => exam.id === "alevel");
const alevelSectionPools = countsBy(alevelFile, "exam_section");
for (const section of alevelBlueprint.sections) {
  fail((alevelSectionPools[section.id] ?? 0) >= section.mock_quota, `A-Level หมวด ${section.id} มีคลังไม่พอ ${alevelSectionPools[section.id] ?? 0}/${section.mock_quota}`);
}

const specialtyFiles = [
  "2026-08-03-nine-industrial.intake.json",
  "2026-08-03-nine-petroleum.intake.json",
  "2026-08-03-nine-biomolecules.intake.json"
];
for (const name of specialtyFiles) {
  const fileRows = rows.filter((row) => row._file === name);
  fail(fileRows.length === 80, `${name}: ต้องมี 80 ข้อ พบ ${fileRows.length}`);
}

const nineRows = rows.filter((row) => row.exam_formats?.includes("nine_subject_chem"));
fail(nineRows.length >= 384, `คลัง 9 วิชาสามัญต้องมีอย่างน้อย 384 ข้อ พบ ${nineRows.length}`);
for (const row of nineRows) {
  fail(row.response_type === "multiple_choice", `${row.id}: 9 วิชาสามัญต้องเป็นปรนัย`);
  fail(row.choices?.length === 5, `${row.id}: 9 วิชาสามัญต้องมี 5 ตัวเลือก`);
  fail(new Set(row.choices ?? []).size === 5, `${row.id}: 9 วิชาสามัญมีตัวเลือกซ้ำ`);
  fail(Boolean(row.exam_category), `${row.id}: 9 วิชาสามัญไม่มี exam_category`);
}
const nineBlueprint = blueprint.exams.find((exam) => exam.id === "nine_subject_chem");
const nineCategoryPools = countsBy(nineRows, "exam_category");
for (const category of nineBlueprint.categories) {
  fail((nineCategoryPools[category.id] ?? 0) >= category.mock_quota, `9 วิชาสามัญหมวด ${category.id} มีคลังไม่พอ ${nineCategoryPools[category.id] ?? 0}/${category.mock_quota}`);
}

for (const row of officialRows) {
  fail(Number.isInteger(row.difficulty) && row.difficulty >= 1 && row.difficulty <= 5, `${row.id}: difficulty ต้องอยู่ระหว่าง 1–5`);
  fail(row.ai_review?.status === "passed_first_review", `${row.id}: ยังไม่ผ่าน AI first review`);
  if (row.review?.chemistry_status !== "approved") warnings.push(`${row.id}: รอครูอนุมัติเคมีขั้นสุดท้าย`);
}

const report = {
  generated_at: new Date().toISOString(),
  summary: {
    files_scanned: files.length,
    official_rows: officialRows.length,
    alevel_new_bank: { total: alevelFile.length, multiple_choice: alevelMc.length, numeric: alevelNumeric.length, section_pools: alevelSectionPools },
    nine_subject_bank: { total: nineRows.length, category_pools: nineCategoryPools },
    official_year_archive: { total: archive.length, first: archiveYears[0], latest: archiveYears.at(-1), series: archiveSeriesCounts },
    errors: errors.length,
    owner_review_pending: warnings.length
  },
  errors,
  rights_gate: "locked_until_owner_approval"
};
const reportPath = path.join(ROOT, "content", "unified", "admission-exam-validation-report.json");
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
