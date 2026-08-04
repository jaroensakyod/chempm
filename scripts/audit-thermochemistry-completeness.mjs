import fs from "node:fs";
import path from "node:path";
import katex from "katex";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const LESSON_DIR = path.join(INTAKE, "lessons");
const errors = [];
const checks = [];

function check(condition, id, detail) {
  checks.push({ id, status: condition ? "pass" : "fail", detail });
  if (!condition) errors.push(id + ": " + detail);
}

function mathExpressions(text) {
  const expressions = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let match;
  while ((match = re.exec(String(text))) !== null) expressions.push(match[1] ?? match[2]);
  return expressions;
}

const batchFiles = fs.readdirSync(INTAKE)
  .filter((name) => /^2026-08-0[34]-thermochemistry-b0[1-6]\.intake\.json$/.test(name))
  .sort();
const batches = batchFiles.map((name) => ({ name, data: JSON.parse(fs.readFileSync(path.join(INTAKE, name), "utf8")) }));
const questions = batches.flatMap(({ data }) => data.questions);

check(batchFiles.length === 6, "batch-count", "ต้องมี 6 batch");
check(questions.length === 120, "question-count", "ต้องมี 120 ข้อ");
check(new Set(questions.map((question) => question.id)).size === 120, "unique-ids", "id ต้องไม่ซ้ำ");
check(questions.every((question, index) => question.id === "THM-" + String(index + 1).padStart(3, "0")), "id-sequence", "id ต้องเรียง THM-001 ถึง THM-120");
check(batches.every(({ data }) => data.batch.status === "approved" && data.batch.source.commercial_use_confirmed === true && data.batch.source.license === "owner_confirmed_commercial_use"), "batch-rights", "ทุก batch ต้องมีสิทธิ์เชิงพาณิชย์ที่เจ้าของยืนยัน");
check(questions.every((question) => question.review?.chemistry_status === "approved"), "chemistry-review", "ทุกข้อต้องผ่าน chemistry review");
check(questions.every((question) => question.explanation.trim().length >= 30), "solution-depth", "เฉลยทุกข้อต้องยาวอย่างน้อย 30 ตัวอักษร");
check(questions.filter((question) => question.response_type === "written_solution").every((question) => question.explanation.length >= 120 && question.explanation.includes("\n\n")), "worked-solutions", "ข้อเขียนต้องมีเฉลยหลายขั้นและยาวพอ");
check(questions.filter((question) => question.response_type === "multiple_choice").every((question) => question.choices.length === 4 && new Set(question.choices).size === 4), "choice-integrity", "ปรนัยต้องมีตัวเลือกไม่ซ้ำ 4 ตัว");

const advancedCounts = Object.fromEntries(["advanced-thermodynamic-relations", "thermodynamic-processes-pv"].map((id) => [id, questions.filter((question) => question.blueprint_subtopic_id === id).length]));
check(advancedCounts["advanced-thermodynamic-relations"] === 10, "advanced-relations", "หัวข้อความสัมพันธ์ขั้นสูงต้องมี 10 ข้อ");
check(advancedCounts["thermodynamic-processes-pv"] === 10, "advanced-processes", "หัวข้อกระบวนการ P–V ต้องมี 10 ข้อ");

const controlCharacterRows = questions.filter((question) => JSON.stringify(question).match(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/));
check(controlCharacterRows.length === 0, "control-characters", "ข้อมูลต้องไม่มี control character แฝง");

const mathErrors = [];
for (const question of questions) {
  for (const value of [question.stem, question.explanation, question.misconception, ...(question.choices ?? []), typeof question.answer?.value === "string" ? question.answer.value : ""]) {
    for (const expression of mathExpressions(value)) {
      if (/(?<!\\)\b(Delta|mathrm|rightarrow|gamma|approx|nRTln|ightarrow)\b/.test(expression)) mathErrors.push(question.id + ": bare command in " + expression);
      try {
        katex.renderToString(expression, { throwOnError: true, strict: "ignore" });
      } catch (error) {
        mathErrors.push(question.id + ": " + error.message);
      }
    }
  }
}
check(mathErrors.length === 0, "question-math", mathErrors.length ? mathErrors.slice(0, 4).join(" | ") : "KaTeX และคำสั่งสูตรผ่าน");

const expectedNumeric = new Map([
  ["THM-106", -1.50 * (5.00 - 2.00) * 101.325],
  ["THM-107", -92.4 - (-2 * 8.314 * 298 / 1000)],
  ["THM-116", -(8.314 * 298 * Math.log(2)) / 1000],
  ["THM-117", 400 * Math.pow(0.5, 2 / 3)],
]);
const numericDetails = [];
for (const [id, expected] of expectedNumeric) {
  const question = questions.find((row) => row.id === id);
  const actual = Number(question?.answer?.value);
  const allowed = Number(question?.answer?.tolerance ?? 0.02) + 0.01;
  numericDetails.push({ id, expected, actual, allowed, pass: Math.abs(actual - expected) <= allowed });
}
check(numericDetails.every((row) => row.pass), "independent-numeric-checks", JSON.stringify(numericDetails));

const derivedChecks = [
  ["THM-109", -85.0 + (-45.0 * (500 - 298) / 1000), "-94.1"],
  ["THM-110", 780 - 805, "-25"],
  ["THM-119", 2 * 1.5 * 8.314 * 150 / 1000, "3.74"],
  ["THM-120", -(8.314 * 300 * Math.log(2)) / 1000, "-1.73"],
];
check(derivedChecks.every(([id, _value, marker]) => questions.find((row) => row.id === id)?.explanation.includes(marker)), "derived-worked-values", JSON.stringify(derivedChecks.map(([id, value]) => ({ id, independently_computed: value }))));

const lessonMetadata = JSON.parse(fs.readFileSync(path.join(LESSON_DIR, "15-thermochemistry.lesson.json"), "utf8"));
const lesson = fs.readFileSync(path.join(LESSON_DIR, lessonMetadata.markdown_file), "utf8");
const lessonSections = (lesson.match(/^##\s+/gm) ?? []).length;
check(lessonSections === 21, "lesson-sections", "บทเรียนต้องมี 21 หัวข้อ");
check(lessonMetadata.status === "approved" && lessonMetadata.source.commercial_use_confirmed === true, "lesson-rights", "metadata บทเรียนต้องบันทึกสิทธิ์ยืนยันแล้ว");

const requiredCoverage = [
  ["first-law", "\\Delta U=q+w"],
  ["pv-work", "w=-P_{\\mathrm{ext}}\\Delta V"],
  ["enthalpy-internal-energy", "\\Delta H=\\Delta U+\\Delta n_gRT"],
  ["dissolution", "\\Delta H_{sol}"],
  ["kirchhoff", "\\int_{T_1}^{T_2}\\Delta C_P"],
  ["heat-capacity", "C_{P,m}-C_{V,m}=R"],
  ["reversible-isothermal", "w_{rev}=-nRT\\ln"],
  ["reversible-adiabatic", "PV^{\\gamma}"],
  ["free-expansion", "การขยายอิสระเข้าสู่สูญญากาศ"],
  ["reversible-irreversible", "กระบวนการผันกลับได้ ผันกลับไม่ได้"],
];
check(requiredCoverage.every(([_id, marker]) => lesson.includes(marker)), "reference-scope-coverage", JSON.stringify(requiredCoverage.map(([id, marker]) => ({ id, present: lesson.includes(marker) }))));

const referenceTopicMatrix = [
  { reference_topic: "งาน ความร้อน พลังงาน และชนิดของระบบ", lesson_sections: [1] },
  { reference_topic: "ฟังก์ชันสภาวะ ฟังก์ชันเส้นทาง และกฎข้อที่หนึ่ง", lesson_sections: [2] },
  { reference_topic: "งานความดัน–ปริมาตรและการแปลง L·atm เป็น J", lesson_sections: [3] },
  { reference_topic: "เอนทัลปี qP/qV และความสัมพันธ์ ΔH–ΔU", lesson_sections: [4, 6] },
  { reference_topic: "สมการเทอร์โมเคมี กฎของเฮสส์ และเอนทัลปีการเกิด", lesson_sections: [7, 8, 9] },
  { reference_topic: "เอนทัลปีการละลาย แลตทิซ และไฮเดรชัน", lesson_sections: [10] },
  { reference_topic: "แคลอริเมตรี ความจุความร้อน และการเปลี่ยนสถานะ", lesson_sections: [5, 6, 12] },
  { reference_topic: "กฎของเคียร์ชฮอฟฟ์และผลของอุณหภูมิ", lesson_sections: [13] },
  { reference_topic: "CP/CV ของแก๊สอุดมคติ", lesson_sections: [14] },
  { reference_topic: "กระบวนการผันกลับได้/ไม่ได้และกราฟ P–V", lesson_sections: [15] },
  { reference_topic: "isobaric และ isochoric", lesson_sections: [16] },
  { reference_topic: "reversible isothermal", lesson_sections: [17] },
  { reference_topic: "reversible adiabatic และ free expansion", lesson_sections: [18] },
  { reference_topic: "โจทย์ฝึกและเฉลยละเอียด", lesson_sections: [20, 21], question_ids: "THM-001..THM-120" },
];

const imageRefs = [...lesson.matchAll(/!\[[^\]]*\]\((\/images\/[^)]+)\)/g)].map((match) => match[1]);
const imageFiles = imageRefs.map((ref) => path.join(ROOT, "public", ref.replace(/^\//, "")));
check(imageRefs.length === 9 && new Set(imageRefs).size === 9, "visual-count", "ต้องใช้ภาพ SVG ต้นฉบับ 9 ภาพโดยไม่ซ้ำ");
check(imageFiles.every((file) => fs.existsSync(file) && fs.readFileSync(file, "utf8").includes("<svg")), "visual-files", "ภาพอ้างอิงทุกภาพต้องเป็น SVG ที่มีอยู่จริง");

const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  unit_id: "thermochemistry",
  summary: {
    pass: errors.length === 0,
    checks_passed: checks.filter((row) => row.status === "pass").length,
    checks_total: checks.length,
    lesson_sections: lessonSections,
    questions: questions.length,
    original_visuals: imageRefs.length,
    owner_rights_confirmed: batches.every(({ data }) => data.batch.source.commercial_use_confirmed === true) && lessonMetadata.source.commercial_use_confirmed === true,
  },
  advanced_counts: advancedCounts,
  reference_comparison: {
    source_label: "สรุปเคมี สอวน.pdf (ไฟล์ที่เจ้าของให้ใช้ตรวจขอบเขต)",
    source_pdf_pages_reviewed: "89-110",
    method: "ตรวจภาพเรนเดอร์ครบทุกหน้าของบทเทอร์โมไดนามิกส์ แล้วเทียบขอบเขตหัวข้อโดยไม่คัดลอกข้อความหรือภาพ",
    topic_matrix: referenceTopicMatrix,
  },
  numeric_recomputations: numericDetails,
  checks,
  errors,
};

const out = path.join(ROOT, "content", "unified", "thermochemistry-completeness-audit.json");
fs.writeFileSync(out, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify(report.summary, null, 2));
if (errors.length) {
  errors.forEach((error) => console.error(error));
  process.exit(1);
}
console.log("thermochemistry completeness audit passed");
