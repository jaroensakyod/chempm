import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import UnifiedNav from "@/components/UnifiedNav";

export const dynamic = "force-dynamic";

type Manifest = { generated_at: string; package_id: string; product: { id: string; label: string; tier: string }; scope: { type: string; id: string }; selection: { actual_count: number }; publication_gate: { publication_ready: boolean; rights_cleared: boolean; owner_chemistry_approval_complete: boolean }; files: Array<{ name: string; role: string; bytes: number }> };

function loadPackages() {
  const root = path.join(process.cwd(), "output", "packages");
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory()).flatMap((entry) => {
    const manifestPath = path.join(root, entry.name, "manifest.json");
    if (!fs.existsSync(manifestPath)) return [];
    try { return [JSON.parse(fs.readFileSync(manifestPath, "utf8")) as Manifest]; } catch { return []; }
  }).sort((a, b) => b.generated_at.localeCompare(a.generated_at)).slice(0, 50);
}

export default function PackageLibraryPage() {
  const packages = loadPackages();
  return <main className="min-h-screen bg-[#fffefa] text-[#202b33]"><UnifiedNav /><div className="mx-auto max-w-6xl px-4 py-10 sm:py-14"><header className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-bold tracking-[0.2em] text-[#c86543]">OWNER PACKAGE LIBRARY</p><h1 className="mt-3 text-4xl font-extrabold text-[#203b4d]">แพ็กที่ระบบสร้างไว้</h1><p className="mt-3 text-[#6d7478]">เปิดซ้ำ ดาวน์โหลด หรือดูว่ายังติดด่านสิทธิ์และครูตรวจตรงไหน</p></div><Link href="/product-builder" className="bg-[#203b4d] px-5 py-3 font-bold text-white">สร้างแพ็กใหม่</Link></header><section className="mt-10 border-t border-[#8c8c86]">{packages.map((pack, index) => <article key={pack.package_id} className="grid gap-4 border-b border-[#d6d0c5] py-6 lg:grid-cols-[48px_1fr_180px_260px]"><b className="text-[#c86543]">{String(index + 1).padStart(2, "0")}</b><div><h2 className="text-lg font-bold text-[#203b4d]">{pack.product.label}</h2><p className="mt-1 text-sm text-[#6d7478]">{pack.scope.type === "track" ? "เส้นทาง" : "บท"}: {pack.scope.id} · {pack.selection.actual_count} ข้อ</p><p className="mt-1 text-xs text-[#8a9093]">{new Date(pack.generated_at).toLocaleString("th-TH")}</p></div><div><p className={`text-sm font-bold ${pack.publication_gate.publication_ready ? "text-[#276653]" : "text-[#9a3f2f]"}`}>{pack.publication_gate.publication_ready ? "พร้อมเผยแพร่" : "ยังล็อกการขาย"}</p><p className="mt-1 text-xs text-[#6d7478]">สิทธิ์ {pack.publication_gate.rights_cleared ? "ผ่าน" : "รอตรวจ"} · เคมี {pack.publication_gate.owner_chemistry_approval_complete ? "ผ่าน" : "รอตรวจ"}</p></div><div className="flex flex-wrap content-start gap-2">{pack.files.map((file) => <a key={file.name} href={`/api/product-files?package=${encodeURIComponent(pack.package_id)}&file=${encodeURIComponent(file.name)}`} className="border border-[#cfc8bb] px-3 py-2 text-xs font-bold text-[#203b4d] hover:border-[#c86543]">{file.role}</a>)}<a href={`/api/product-files?package=${encodeURIComponent(pack.package_id)}&file=package.zip`} className="bg-[#c86543] px-3 py-2 text-xs font-bold text-white">ZIP</a></div></article>)}{packages.length === 0 && <p className="py-12 text-[#6d7478]">ยังไม่มีแพ็ก กดสร้างแพ็กใหม่เพื่อเริ่ม</p>}</section></div></main>;
}
