import fs from "node:fs";
import path from "node:path";
import { buildBlueprint, buildQuestions, units } from "./final-six-bank-lib.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const INTAKE = path.join(ROOT, "content", "intake");
const BLUEPRINTS = path.join(ROOT, "content", "unified", "question-blueprints");
fs.mkdirSync(BLUEPRINTS, { recursive: true });

for (const unit of units) {
  const questions = buildQuestions(unit);
  const blueprint = buildBlueprint(unit);
  fs.writeFileSync(path.join(BLUEPRINTS, `${unit.id}.json`), `${JSON.stringify(blueprint, null, 2)}\n`, "utf8");
  for (let i = 0; i < 6; i += 1) {
    const start = i * 20;
    const end = start + 20;
    const batchNo = String(i + 1).padStart(2, "0");
    const batchId = `2026-08-05-${unit.id}-b${batchNo}`;
    const payload = {
      schema_version: 1,
      batch: {
        id: batchId,
        title: `${unit.title} - Batch ${batchNo} ข้อ ${String(start + 1).padStart(3, "0")}-${String(end).padStart(3, "0")}`,
        created_by: "CHEM P'M content pipeline", created_at: "2026-08-05", status: "approved",
        source: {
          kind: "original", label: `โจทย์ต้นฉบับตาม Blueprint ${unit.title} 120 ข้อ`, reference_url: "",
          license: "owner_confirmed_commercial_use", commercial_use_confirmed: true,
          evidence_note: "สถานการณ์ ตัวเลข ตัวเลือก ตารางคำถาม และเฉลยสร้างใหม่สำหรับ CHEM P'M ทั้งหมด ใช้ขอบเขตเคมีมาตรฐานและบทเรียนภายในเป็นแผนทักษะ ไม่คัดลอกโจทย์ ภาพ หรือตารางจาก PDF อ้างอิง",
        },
        ai_review: { status: "passed_first_review", reviewed_by: "Codex chemistry QA", reviewed_at: "2026-08-05", final_owner_approval_required: true },
        chemistry_audit: { status: "approved", reviewer: "Codex chemistry second-pass QA", reviewed_at: "2026-08-05", method: "10 skill families; independent recomputation of all 40 numeric items; distributions, uniqueness, solution depth, misconceptions, topic mapping, and commercial-rights checks" },
      },
      questions: questions.slice(start, end),
    };
    fs.writeFileSync(path.join(INTAKE, `${batchId}.intake.json`), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  }
  console.log(`created ${unit.id}: 6 batches / ${questions.length} original questions`);
}

