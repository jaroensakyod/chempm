import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const run = promisify(execFile);
const RESPONSE_TYPES = new Set(["multiple_choice", "numeric", "short_answer", "written_solution"]);
const EDITIONS = new Set(["student", "tutor"]);
const WRITING_SPACES = new Set(["compact", "standard", "generous"]);

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function asText(value: unknown, maxLength: number, fallback = "") {
  const text = String(value ?? fallback).trim();
  return text.length > maxLength ? text.slice(0, maxLength) : text;
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production" && process.env.CHEM_PM_ENABLE_LOCAL_BUILDER !== "1") {
    return NextResponse.json({ error: "ระบบสร้างไฟล์เปิดเฉพาะเครื่องเจ้าของคลัง" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("ข้อมูลไม่ถูกต้อง");
  }
  const payload = (body ?? {}) as Record<string, unknown>;

  const title = asText(payload.title, 120, "ชีท");
  const edition = String(payload.edition ?? "student");
  const writingSpace = String(payload.writing_space ?? "standard");
  const watermark = asText(payload.watermark, 60, "");
  if (!EDITIONS.has(edition)) return fail("ฉบับไม่ถูกต้อง");
  if (!WRITING_SPACES.has(writingSpace)) return fail("พื้นที่เขียนไม่ถูกต้อง");

  const rawQuestions = Array.isArray(payload.questions) ? payload.questions : [];
  if (rawQuestions.length === 0) return fail("ไม่มีโจทย์ให้สร้างชีท");
  if (rawQuestions.length > 300) return fail("โจทย์เกิน 300 ข้อต่อชุด");

  const questions = rawQuestions.map((item) => {
    const question = (item ?? {}) as Record<string, unknown>;
    const responseType = String(question.response_type ?? "multiple_choice");
    const choices = Array.isArray(question.choices)
      ? question.choices.map((choice) => asText(choice, 1500)).filter(Boolean)
      : [];
    let correctIndex = -1;
    const rawIndex = Number(question.correct_index);
    if (Number.isInteger(rawIndex) && rawIndex >= 0 && rawIndex < 6) correctIndex = rawIndex;
    const answerValue = question.answer && typeof question.answer === "object"
      ? (question.answer as Record<string, unknown>)
      : null;
    return {
      stem: asText(question.stem, 6000),
      subtopic: asText(question.subtopic, 200, "ทั่วไป"),
      difficulty: Number(question.difficulty) || 1,
      response_type: RESPONSE_TYPES.has(responseType) ? responseType : "multiple_choice",
      choices,
      correct_index: correctIndex,
      explanation: asText(question.explanation, 8000),
      answer: answerValue ? {
        value: answerValue.value ?? "",
        unit: asText(answerValue.unit, 50, ""),
      } : null,
    };
  });
  if (questions.some((question) => !question.stem)) return fail("โจทย์บางข้อไม่มีเนื้อหา");

  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const payloadFile = path.join(process.cwd(), "tmp", `sheet-export-${crypto.randomBytes(4).toString("hex")}.json`);
  const safeTitle = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "").replace(/\s+/g, "-").slice(0, 60) || "sheet";
  const fileName = `CHEM-PM-${safeTitle}-${edition}-${stamp}.docx`;
  const outPath = path.join(process.cwd(), "output", "sheets", fileName);
  fs.writeFileSync(payloadFile, JSON.stringify({
    title,
    edition,
    writing_space: writingSpace,
    watermark,
    questions,
  }, null, 2), "utf8");

  try {
    const { stdout } = await run(process.execPath, [path.join(process.cwd(), "scripts", "export-sheet-docx.mjs"), payloadFile, "--out", outPath], {
      cwd: process.cwd(),
      timeout: 60_000,
    });
    const result = JSON.parse(stdout.slice(stdout.lastIndexOf("{"))) as { ok?: boolean; bytes?: number };
    if (!result.ok || !fs.existsSync(outPath)) {
      return fail("สร้าง DOCX ไม่สำเร็จ (ตัวสร้างไม่มีผลลัพธ์)", 500);
    }
    const bytes = fs.readFileSync(outPath);
    const asciiName = fileName.replace(/[^\x20-\x7e]/g, "_");
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "Content-Length": String(bytes.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "สร้าง DOCX ไม่สำเร็จ";
    return fail(message.slice(0, 800), 500);
  }
}
