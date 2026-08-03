import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const root = process.cwd();
const unifiedDir = path.join(root, "content", "unified");
const reportPath = path.join(unifiedDir, "quality-gate-report.json");
const registerPath = path.join(unifiedDir, "review-register.json");
const backupPath = path.join(unifiedDir, "review-register.backup.json");

type ReviewStatus = "pending" | "approved" | "changes_requested" | "rejected";
type ReviewRecord = {
  status: ReviewStatus;
  reviewer: string;
  notes: string;
  reviewed_at: string;
  source_file?: string;
  source_index?: number;
};

function readJson(file: string) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export async function GET(request: NextRequest) {
  const report = readJson(reportPath);
  const register = readJson(registerPath);
  const params = request.nextUrl.searchParams;
  const scope = params.get("scope") === "intake" ? "intake" : "bank";
  const status = params.get("status") ?? "pending";
  const topic = params.get("topic") ?? "";
  const search = (params.get("q") ?? "").trim().toLowerCase();
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const limit = Math.min(30, Math.max(5, Number(params.get("limit") ?? 10)));
  const reviewMap = (register.question_reviews ?? {}) as Record<string, ReviewRecord>;

  const selectedQueue = scope === "intake" ? report.intake_review_queue.questions : report.review_queue.questions;
  const sourceItems = selectedQueue.map((item: Record<string, unknown>) => {
    const fingerprint = String(item.fingerprint);
    const review = reviewMap[fingerprint];
    return {
      ...item,
      review_status: review?.status ?? (item.chemistry_reviewed ? "approved" : "pending"),
      reviewer: review?.reviewer ?? "",
      review_notes: review?.notes ?? "",
      reviewed_at: review?.reviewed_at ?? "",
    };
  });
  const topics = Array.from(new Set<string>(sourceItems.map((item: Record<string, unknown>) => String(item.topic))))
    .sort((a, b) => a.localeCompare(b, "th"));
  const filtered = sourceItems.filter((item: Record<string, unknown>) => {
    if (status !== "all" && item.review_status !== status) return false;
    if (topic && item.topic !== topic) return false;
    if (search) {
      const haystack = [item.stem, item.explanation, item.subtopic, item.source_file].join(" ").toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / limit));
  const safePage = Math.min(page, pageCount);
  const start = (safePage - 1) * limit;
  return NextResponse.json({
    scope,
    summary: scope === "intake"
      ? { chemistry_reviewed: report.summary.intake_chemistry_reviewed, chemistry_pending: report.summary.intake_chemistry_pending }
      : { chemistry_reviewed: report.summary.chemistry_reviewed, chemistry_pending: report.summary.chemistry_pending },
    topics,
    total: filtered.length,
    page: safePage,
    page_count: pageCount,
    items: filtered.slice(start, start + limit),
  });
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "คิวรีวิวแบบเขียนไฟล์เปิดใช้เฉพาะเครื่อง local; ระบบออนไลน์จะย้ายไปฐานข้อมูลใน Phase 6" }, { status: 403 });
  }
  const body = await request.json();
  const fingerprint = String(body.fingerprint ?? "");
  const status = String(body.status ?? "") as ReviewStatus;
  const reviewer = String(body.reviewer ?? "").trim();
  const notes = String(body.notes ?? "").trim();
  if (!/^[a-f0-9]{20}$/.test(fingerprint)) return NextResponse.json({ error: "fingerprint ไม่ถูกต้อง" }, { status: 400 });
  if (!["pending", "approved", "changes_requested", "rejected"].includes(status)) return NextResponse.json({ error: "สถานะไม่ถูกต้อง" }, { status: 400 });
  if (!reviewer) return NextResponse.json({ error: "กรุณาระบุชื่อผู้ตรวจ" }, { status: 400 });

  const report = readJson(reportPath);
  const question = [...report.review_queue.questions, ...report.intake_review_queue.questions]
    .find((item: { fingerprint: string }) => item.fingerprint === fingerprint);
  if (!question) return NextResponse.json({ error: "ไม่พบโจทย์ในคิวปัจจุบัน" }, { status: 404 });

  const register = readJson(registerPath);
  fs.copyFileSync(registerPath, backupPath);
  const reviewedAt = new Date().toISOString();
  register.question_reviews ??= {};
  register.question_reviews[fingerprint] = {
    status,
    reviewer,
    notes,
    reviewed_at: reviewedAt,
    source_file: question.source_file,
    source_index: question.source_index,
  };
  const approved = new Set<string>(register.approved_question_fingerprints ?? []);
  if (status === "approved") approved.add(fingerprint);
  else approved.delete(fingerprint);
  register.approved_question_fingerprints = [...approved].sort();
  register.reviewers = [...new Set([...(register.reviewers ?? []), reviewer])].sort((a, b) => a.localeCompare(b, "th"));
  register.history ??= [];
  register.history.push({
    at: reviewedAt,
    fingerprint,
    source_file: question.source_file,
    source_index: question.source_index,
    status,
    reviewer,
    notes,
  });
  fs.writeFileSync(registerPath, `${JSON.stringify(register, null, 2)}\n`, "utf8");
  execFileSync(process.execPath, [path.join(root, "scripts", "build-quality-gate.mjs")], { cwd: root, stdio: "ignore" });
  return NextResponse.json({ ok: true, fingerprint, status, reviewed_at: reviewedAt });
}
