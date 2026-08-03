import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const allowedFiles = new Set(["CHEM-PM-Student.pdf", "CHEM-PM-Tutor.pdf", "CHEM-PM-Sample.pdf", "manifest.json", "qa-report.json", "README.txt"]);

export async function GET(request: NextRequest) {
  const packageId = request.nextUrl.searchParams.get("package") ?? "";
  const requestedFile = request.nextUrl.searchParams.get("file") ?? "";
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(packageId) || packageId.includes("..")) return NextResponse.json({ error: "แพ็กไม่ถูกต้อง" }, { status: 400 });
  if (requestedFile !== "package.zip" && !allowedFiles.has(requestedFile)) return NextResponse.json({ error: "ไฟล์ไม่ถูกต้อง" }, { status: 400 });
  const packageRoot = path.join(process.cwd(), "output", "packages");
  const filePath = requestedFile === "package.zip" ? path.join(packageRoot, `${packageId}.zip`) : path.join(packageRoot, packageId, requestedFile);
  const resolvedRoot = `${path.resolve(packageRoot)}${path.sep}`;
  if (!path.resolve(filePath).startsWith(resolvedRoot)) return NextResponse.json({ error: "แพ็กไม่ถูกต้อง" }, { status: 400 });
  if (!fs.existsSync(filePath)) return NextResponse.json({ error: "ไม่พบไฟล์" }, { status: 404 });
  const extension = path.extname(filePath).toLowerCase();
  const contentType = extension === ".pdf" ? "application/pdf" : extension === ".zip" ? "application/zip" : extension === ".json" ? "application/json; charset=utf-8" : "text/plain; charset=utf-8";
  return new NextResponse(fs.readFileSync(filePath), { headers: { "Content-Type": contentType, "Content-Disposition": `attachment; filename="${path.basename(filePath)}"`, "Cache-Control": "no-store" } });
}
