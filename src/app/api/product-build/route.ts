import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";
import presetsData from "../../../../content/unified/product-presets.json";
import masterData from "../../../../content/unified/master-chemistry-map.json";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const run = promisify(execFile);
const presetIds = new Set(presetsData.presets.map((row) => row.id));
const unitIds = new Set(masterData.units.map((row) => row.id));
const trackIds = new Set(masterData.tracks.map((row) => row.id));

function parseBuilderOutput(output: string) {
  for (let index = output.lastIndexOf("{"); index >= 0; index = output.lastIndexOf("{", index - 1)) {
    try { return JSON.parse(output.slice(index)); } catch { /* keep looking */ }
  }
  throw new Error("ไม่พบผลลัพธ์จากระบบสร้างแพ็ก");
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production" && process.env.CHEM_PM_ENABLE_LOCAL_BUILDER !== "1") {
    return NextResponse.json({ error: "ระบบสร้างไฟล์เปิดเฉพาะเครื่องเจ้าของคลัง" }, { status: 403 });
  }
  const body = await request.json();
  const preset = String(body.preset ?? "");
  const unit = String(body.unit ?? "");
  const track = String(body.track ?? "");
  const count = Math.max(0, Math.min(500, Number(body.count ?? 0) || 0));
  const seed = Math.max(1, Math.min(999999, Number(body.seed ?? 1) || 1));
  if (!presetIds.has(preset)) return NextResponse.json({ error: "รูปแบบสินค้าไม่ถูกต้อง" }, { status: 400 });
  const presetRow = presetsData.presets.find((row) => row.id === preset)!;
  if (presetRow.scope === "track" && !trackIds.has(track)) return NextResponse.json({ error: "เส้นทางสอบไม่ถูกต้อง" }, { status: 400 });
  if (presetRow.scope === "per_unit" && !unitIds.has(unit)) return NextResponse.json({ error: "บทเรียนไม่ถูกต้อง" }, { status: 400 });

  const args = [path.join(process.cwd(), "scripts", "build-product-pack.mjs"), "--preset", preset, "--seed", String(seed)];
  if (presetRow.scope === "track") args.push("--track", track);
  else args.push("--unit", unit);
  if (count) args.push("--count", String(count));
  try {
    const { stdout } = await run(process.execPath, args, { cwd: process.cwd(), maxBuffer: 20 * 1024 * 1024, timeout: 180_000 });
    const result = parseBuilderOutput(stdout);
    const packageId = path.basename(result.packageDir);
    const files = (result.files as string[]).map((name) => ({ name, url: `/api/product-files?package=${encodeURIComponent(packageId)}&file=${encodeURIComponent(name)}` }));
    files.push({ name: `${packageId}.zip`, url: `/api/product-files?package=${encodeURIComponent(packageId)}&file=package.zip` });
    return NextResponse.json({ ok: true, packageId, questions: result.questions, scope: result.scope, publicationReady: false, files });
  } catch (error) {
    const message = error instanceof Error ? error.message : "สร้างแพ็กไม่สำเร็จ";
    return NextResponse.json({ error: message.slice(0, 1400) }, { status: 500 });
  }
}
