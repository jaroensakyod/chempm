import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));
const master = readJson("content/unified/master-chemistry-map.json");
const coverage = readJson("content/unified/coverage-report.json");
const quality = readJson("content/unified/quality-gate-report.json");
const masterySource = fs.readFileSync(path.join(ROOT, "src", "lib", "local-mastery.ts"), "utf8");
const databaseSchema = fs.readFileSync(path.join(ROOT, "supabase", "schema.sql"), "utf8");
const cloudProgressImplemented = masterySource.includes("function syncMastery") && databaseSchema.includes("public.mastery_attempts");
const topicToUnit = new Map(master.units.flatMap((unit) => unit.question_topics.map((topic) => [topic, unit.id])));

const questions = [];
const publishedDir = path.join(ROOT, "content", "questions");
for (const file of fs.readdirSync(publishedDir).filter((name) => name.endsWith(".json")).sort()) {
  const rows = JSON.parse(fs.readFileSync(path.join(publishedDir, file), "utf8"));
  for (const row of rows) questions.push({ ...row, unit_id: topicToUnit.get(String(row.topic ?? "")), response_type: row.response_type ?? "multiple_choice", source: "core" });
}
const intakeDir = path.join(ROOT, "content", "intake");
for (const file of fs.readdirSync(intakeDir).filter((name) => name.endsWith(".intake.json")).sort()) {
  const payload = JSON.parse(fs.readFileSync(path.join(intakeDir, file), "utf8"));
  for (const row of payload.questions ?? []) questions.push({ ...row, source: "expanded" });
}

const responseTypes = {};
for (const row of questions) responseTypes[row.response_type] = (responseTypes[row.response_type] ?? 0) + 1;

const units = master.units.map((unit, index) => {
  const rows = questions.filter((row) => row.unit_id === unit.id);
  // ถ้ามี blueprint_subtopic_id ให้ใช้ทะเบียนนั้นเป็นแกนวัดความลึก
  // ส่วนโจทย์เก่าที่ใช้ชื่อย่อยอิสระนับเป็น enrichment ไม่ควรทำให้ตัวหารพองเกินจริง
  const blueprintRows = rows.filter((row) => String(row.blueprint_subtopic_id ?? "").trim());
  const rowsForDepth = blueprintRows.length ? blueprintRows : rows;
  const groups = new Map();
  for (const row of rowsForDepth) {
    const key = String(row.blueprint_subtopic_id ?? row.subtopic ?? "general");
    const group = groups.get(key) ?? { count: 0, difficulties: new Set(), responseTypes: new Set() };
    group.count += 1;
    group.difficulties.add(Number(row.difficulty ?? 1));
    group.responseTypes.add(String(row.response_type));
    groups.set(key, group);
  }
  const ladderComplete = [...groups.values()].filter((group) => group.difficulties.size === 5).length;
  const deepEnough = [...groups.values()].filter((group) => group.count >= 8).length;
  const imageDir = path.join(ROOT, "public", "images", `ch${String(index + 1).padStart(2, "0")}`);
  const assetPaths = new Set(fs.existsSync(imageDir) ? fs.readdirSync(imageDir).filter((name) => /\.(svg|png|jpe?g|webp)$/i.test(name)).map((name) => `/images/ch${String(index + 1).padStart(2, "0")}/${name}`) : []);
  for (const lessonId of unit.lesson_ids ?? []) {
    const lessonFile = path.join(ROOT, "content", "lessons", `${lessonId}.md`);
    if (!fs.existsSync(lessonFile)) continue;
    for (const match of fs.readFileSync(lessonFile, "utf8").matchAll(/\((\/images\/[^)]+)\)/g)) assetPaths.add(match[1]);
  }
  const visualAssets = assetPaths.size;
  return {
    id: unit.id,
    title: unit.title,
    question_count: rows.length,
    target_question_count: coverage.units.find((row) => row.id === unit.id)?.target_question_count ?? 0,
    subtopic_count: groups.size,
    ladder_complete_subtopics: ladderComplete,
    deep_subtopics: deepEnough,
    difficulty_levels: [...new Set(rows.map((row) => Number(row.difficulty ?? 1)))].sort(),
    response_types: [...new Set(rows.map((row) => String(row.response_type)))].sort(),
    five_choice_count: rows.filter((row) => Array.isArray(row.choices) && row.choices.length === 5).length,
    numeric_count: rows.filter((row) => row.response_type === "numeric").length,
    visual_assets: visualAssets,
    status: rows.length >= (coverage.units.find((row) => row.id === unit.id)?.target_question_count ?? 0) && ladderComplete === groups.size && deepEnough === groups.size && visualAssets > 0 ? "strong" : "needs_depth",
  };
});

const capabilities = [
  { id: "curriculum", group: "เนื้อหา", label: "หลักสูตร 20 บท", status: "complete", evidence: "มีบทเรียนและโจทย์ครบ 20 หน่วย" },
  { id: "question_bank", group: "เนื้อหา", label: "คลังโจทย์หลายรูปแบบ", status: "complete", evidence: `${questions.length.toLocaleString()} ข้อ · ปรนัย ตัวเลข คำตอบสั้น และเขียนวิธีทำ` },
  { id: "solutions", group: "เนื้อหา", label: "เฉลยและตรวจเคมี", status: "complete", evidence: `${quality.summary.intake_chemistry_reviewed + quality.summary.chemistry_reviewed} ข้อผ่าน chemistry review` },
  { id: "diagnostic", group: "ผู้เรียน", label: "Diagnostic ครบทุกบท", status: "complete", evidence: "วัดพื้นฐานและบันทึกผลในเครื่อง" },
  { id: "learning_path", group: "ผู้เรียน", label: "แผนเรียนและฝึกซ่อม", status: "complete", evidence: "แนะนำบทจาก mastery และ prerequisite" },
  { id: "mock", group: "ผู้เรียน", label: "สนามสอบจำลองจับเวลา", status: "complete", evidence: "A-Level 35 ข้อ และ 9 วิชาสามัญ 50 ข้อ · 90 นาที" },
  { id: "review_book", group: "ผู้เรียน", label: "สมุดข้อผิด", status: "complete", evidence: "รวมข้อที่เคยผิดจาก Diagnostic, ชุดฝึก, Mock และรอบทบทวน" },
  { id: "spaced", group: "ผู้เรียน", label: "Spaced repetition", status: "complete", evidence: "เรียกทบทวนซ้ำหลัง 1, 3, 7, 14 และ 30 วัน" },
  { id: "cloud_progress", group: "บัญชี", label: "ความคืบหน้าข้ามอุปกรณ์", status: cloudProgressImplemented ? "complete" : "partial", evidence: cloudProgressImplemented ? "Offline-first และซิงก์ attempt กับบัญชี Supabase อัตโนมัติ" : "Supabase มี schema แล้ว แต่ flow หลักยังใช้ local storage" },
  { id: "teacher_analytics", group: "ผู้สอน", label: "Teacher analytics", status: "missing", evidence: "ยังไม่มี dashboard รายห้อง/รายนักเรียน" },
  { id: "visuals", group: "ภาพ", label: "ภาพประกอบครบทุกบท", status: units.every((unit) => unit.visual_assets > 0) ? "complete" : "partial", evidence: `${units.filter((unit) => unit.visual_assets > 0).length}/${units.length} บทมีคลังภาพ` },
  { id: "rights", group: "การเผยแพร่", label: "สิทธิ์เชิงพาณิชย์", status: quality.summary.rights_ready_for_commercial_use ? "complete" : "blocked", evidence: quality.summary.rights_ready_for_commercial_use ? "ทะเบียนสิทธิ์ผ่าน" : "รอเจ้าของยืนยันทะเบียนสิทธิ์" },
];

const completeCapabilities = capabilities.filter((row) => row.status === "complete").length;
const strongUnits = units.filter((row) => row.status === "strong").length;
const visualUnits = units.filter((row) => row.visual_assets > 0).length;
const lowVisualUnits = units.filter((row) => row.visual_assets < 3);
const needsDepthUnits = units.filter((row) => row.status !== "strong");
const priorities = [];
if (lowVisualUnits.length) priorities.push({
  priority: "P0",
  title: `เพิ่มความลึกภาพ ${lowVisualUnits.length} บท`,
  reason: `${lowVisualUnits.map((unit) => unit.title).join(" · ")} มีภาพน้อยกว่า 3 ชิ้น แม้ไม่ใช่ศูนย์`,
});
if (!cloudProgressImplemented) priorities.push({ priority: "P1", title: "Progress ข้ามอุปกรณ์", reason: "รวม local mastery เข้ากับบัญชี Supabase" });
priorities.push({ priority: "P1", title: "Teacher analytics", reason: "จำเป็นเมื่อเริ่มใช้กับกลุ่มเรียนหรือคอร์สสด" });
if (needsDepthUnits.length) priorities.push({ priority: "P1", title: `เติมความลึกโจทย์ ${needsDepthUnits.length} บท`, reason: "เพิ่มบันไดระดับ 1–5 และความหนาแน่นรายหัวข้อย่อยตามช่องว่างจริง" });
priorities.push({ priority: "ก่อนขาย", title: "ปิดทะเบียนสิทธิ์", reason: "เป็น publication blocker แม้เนื้อหาและระบบจะพร้อม" });
const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  summary: {
    questions: questions.length,
    units: units.length,
    complete_capabilities: completeCapabilities,
    total_capabilities: capabilities.length,
    strong_units: strongUnits,
    visual_units: visualUnits,
    publication_blocked: !quality.summary.rights_ready_for_commercial_use,
    five_choice_questions: questions.filter((row) => Array.isArray(row.choices) && row.choices.length === 5).length,
  },
  response_types: responseTypes,
  capabilities,
  units,
  priorities,
};

fs.writeFileSync(path.join(ROOT, "content", "unified", "system-readiness-report.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(`System readiness: ${completeCapabilities}/${capabilities.length} capabilities complete · ${strongUnits}/${units.length} units strong · ${visualUnits}/${units.length} units illustrated`);
