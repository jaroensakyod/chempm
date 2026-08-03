import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT = path.join(ROOT, "content");
const UNIFIED = path.join(CONTENT, "unified");
const BLUEPRINT_DIR = path.join(UNIFIED, "question-blueprints");
const OUTPUT = path.join(UNIFIED, "question-blueprint-report.json");
const master = JSON.parse(fs.readFileSync(path.join(UNIFIED, "master-chemistry-map.json"), "utf8"));

function readMainQuestions() {
  const rows = [];
  const dir = path.join(CONTENT, "questions");
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".json"))) {
    for (const row of JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))) rows.push(row);
  }
  const seen = new Set();
  return rows.filter((row) => {
    const key = String(row.stem ?? "").trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function readIntakeQuestions() {
  const rows = [];
  const dir = path.join(CONTENT, "intake");
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".intake.json"))) {
    const payload = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    const items = Array.isArray(payload) ? payload : payload.questions ?? payload.items ?? [];
    for (const row of items) rows.push(row);
  }
  const seen = new Set();
  return rows.filter((row) => {
    const key = String(row.id ?? row.stem ?? "").trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function countBy(rows, keyFn) {
  return Object.fromEntries([...rows.reduce((map, row) => {
    const key = String(keyFn(row) ?? "ไม่ระบุ");
    map.set(key, (map.get(key) ?? 0) + 1);
    return map;
  }, new Map()).entries()].sort(([a], [b]) => a.localeCompare(b, "th", { numeric: true })));
}

function equilibriumQuotaId(subtopic) {
  const text = String(subtopic ?? "");
  if (/การเขียนนิพจน์/.test(text)) return "kc-kp-expression";
  if (/ความสัมพันธ์ระหว่าง Kp/.test(text)) return "kp-kc-relation";
  if (/แปลงสมการ|สมการรวม/.test(text)) return "equation-transform";
  if (/Reaction quotient/.test(text)) return "reaction-quotient";
  if (/สมดุลไดนามิก|กราฟ/.test(text)) return "dynamic-equilibrium";
  if (/ความเข้มข้นต่อสมดุล/.test(text)) return "concentration-shift";
  if (/อุณหภูมิ/.test(text)) return "temperature";
  if (/ต่างวัฏภาค/.test(text)) return "heterogeneous";
  if (/^Ksp กับไอออนร่วม/.test(text)) return "ksp-solubility";
  if (/ไอออนร่วม|ตกตะกอน/.test(text)) return "common-ion-precipitation";
  if (/Ksp|ความสามารถละลาย|สภาพละลาย/.test(text)) return "ksp-solubility";
  if (/ความดัน|ปริมาตร|แก๊สเฉื่อย/.test(text)) return "pressure-volume";
  if (/ICE|องค์ประกอบสมดุล|ร้อยละการแตกตัว|ระดับการแตกตัว|small-x|กฎ 5/.test(text)) return "ice-table";
  return "mixed-synthesis";
}

function quotaId(unitId, row) {
  if (row.blueprint_subtopic_id) return row.blueprint_subtopic_id;
  return unitId === "equilibrium" ? equilibriumQuotaId(row.subtopic) : "unclassified";
}

const main = readMainQuestions();
const intake = readIntakeQuestions();
const blueprints = fs.readdirSync(BLUEPRINT_DIR)
  .filter((name) => name.endsWith(".json"))
  .map((name) => JSON.parse(fs.readFileSync(path.join(BLUEPRINT_DIR, name), "utf8")));

const reports = blueprints.map((blueprint) => {
  const unit = master.units.find((item) => item.id === blueprint.unit_id);
  if (!unit) throw new Error(`Unknown blueprint unit: ${blueprint.unit_id}`);
  const verified = main.filter((row) => unit.question_topics.includes(row.topic));
  const staged = intake.filter((row) => row.unit_id === unit.id || unit.question_topics.includes(row.topic));
  const pipeline = verified.length + staged.length;
  const target = Number(blueprint.target_questions);
  const selfReviewPath = path.join(UNIFIED, `${unit.id}-self-review-report.json`);
  const selfReview = fs.existsSync(selfReviewPath) ? JSON.parse(fs.readFileSync(selfReviewPath, "utf8")) : null;
  const stagedDifficulties = countBy(staged, (row) => Number(row.difficulty ?? 1));
  const stagedResponseTypes = countBy(staged, (row) => row.response_type ?? (Array.isArray(row.choices) ? "multiple_choice" : "written_solution"));
  const quotaCounts = countBy([...verified, ...staged], (row) => quotaId(unit.id, row));
  const quotaProgress = blueprint.subtopic_quotas.map((quota) => ({
    ...quota,
    actual: Number(quotaCounts[quota.id] ?? 0),
    remaining: Math.max(0, quota.target - Number(quotaCounts[quota.id] ?? 0)),
  }));
  return {
    ...blueprint,
    unit_title: unit.title,
    progress: {
      verified_questions: verified.length,
      staged_questions: staged.length,
      pipeline_questions: pipeline,
      remaining_to_target: Math.max(0, target - pipeline),
      pipeline_percent: Math.round((pipeline / target) * 100),
    },
    actual: {
      verified_subtopics: countBy(verified, (row) => row.subtopic),
      staged_subtopics: countBy(staged, (row) => row.subtopic),
      verified_difficulties: countBy(verified, (row) => Number(row.difficulty ?? 1)),
      staged_difficulties: stagedDifficulties,
      verified_response_types: countBy(verified, (row) => Array.isArray(row.choices) ? "multiple_choice" : "written_solution"),
      staged_response_types: stagedResponseTypes,
      quota_counts: quotaCounts,
    },
    quota_progress: quotaProgress,
    self_review_summary: selfReview?.summary ?? null,
  };
});

const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  policy: "verified คือโจทย์ในคลังหลักที่ผ่านกระบวนการแล้ว; staged คือโจทย์ในห้องพักที่ยังต้องให้ครูตรวจ จึงไม่นับแทนกัน",
  summary: {
    blueprint_count: reports.length,
    target_questions: reports.reduce((sum, row) => sum + row.target_questions, 0),
    verified_questions: reports.reduce((sum, row) => sum + row.progress.verified_questions, 0),
    staged_questions: reports.reduce((sum, row) => sum + row.progress.staged_questions, 0),
    remaining_to_target: reports.reduce((sum, row) => sum + row.progress.remaining_to_target, 0),
  },
  blueprints: reports,
};

fs.writeFileSync(OUTPUT, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(`created ${path.relative(ROOT, OUTPUT)}`);
console.log(JSON.stringify(report.summary));
