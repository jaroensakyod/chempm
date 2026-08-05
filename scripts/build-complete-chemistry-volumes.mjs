import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import katex from "katex";
import { marked } from "marked";
import puppeteer from "puppeteer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INTAKE = path.join(ROOT, "content", "intake");
const LESSONS = path.join(INTAKE, "lessons");
const OUT = path.join(ROOT, "output", "pdf");
const TMP = path.join(ROOT, "tmp", "pdfs", "complete-chemistry-volumes");
const proofMode = process.argv.includes("--proof");
const requestedVolume = Number(process.argv[process.argv.indexOf("--volume") + 1]) || 0;

const volumes = [
  {
    id: 1, title: "พื้นฐานและภาษาของเคมี", subtitle: "วัด คิด นับ และสร้างแบบจำลองอะตอม",
    units: ["lab-basics", "matter-classification-properties", "chemistry-toolkit-appendices", "atomic-structure", "wave-quantum-blackbody", "periodic-table", "mole-stoichiometry", "gases"],
  },
  {
    id: 2, title: "โครงสร้างและสมบัติของสาร", subtitle: "จากพันธะสู่ผลึก สารละลาย และธาตุ",
    units: ["chemical-bonding", "advanced-bonding", "solids-liquids", "crystallography-xray", "solutions", "inorganic-nomenclature", "main-group-chemistry", "transition-metallurgy-band-theory"],
  },
  {
    id: 3, title: "ปฏิกิริยา พลังงาน และสมดุล", subtitle: "อธิบายทิศทาง อัตรา และขอบเขตของการเปลี่ยนแปลง",
    units: ["aqueous-reactions", "thermochemistry", "thermodynamics-ii", "kinetics", "equilibrium", "advanced-solution-equilibria", "acid-base", "electrochemistry"],
  },
  {
    id: 4, title: "เคมีขั้นสูงและการประยุกต์", subtitle: "วิเคราะห์สาร ออกแบบกระบวนการ และอ่านชีวโมเลกุล",
    units: ["analytical-chemistry", "inorganic-advanced", "organic-chemistry", "polymers", "industrial-chemistry", "petroleum-fuels", "biomolecules", "biochemical-stereochemistry"],
  },
];

const master = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "master-chemistry-map.json"), "utf8"));
const unitMap = new Map(master.units.map((unit) => [unit.id, unit]));
const lessonMeta = fs.readdirSync(LESSONS).filter((name) => name.endsWith(".lesson.json")).map((name) => JSON.parse(fs.readFileSync(path.join(LESSONS, name), "utf8")));
const lessonByUnit = new Map(lessonMeta.map((meta) => [meta.unit_id, meta]));

const questionRows = [];
for (const file of fs.readdirSync(INTAKE).filter((name) => name.endsWith(".intake.json")).sort()) {
  const batch = JSON.parse(fs.readFileSync(path.join(INTAKE, file), "utf8"));
  if (batch.batch?.source?.kind !== "original") continue;
  for (const question of batch.questions ?? []) {
    if (question.review?.chemistry_status === "approved") questionRows.push(question);
  }
}

function esc(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function protectMath(text) {
  const replacements = [];
  let source = String(text ?? "");
  source = source.replace(/\$\$([\s\S]*?)\$\$/g, (_, expression) => {
    const token = `@@CHEMMATH${replacements.length}@@`;
    replacements.push(katex.renderToString(expression.trim(), { throwOnError: false, displayMode: true, strict: "ignore" }));
    return token;
  });
  source = source.replace(/\$([^$\n]+?)\$/g, (_, expression) => {
    const token = `@@CHEMMATH${replacements.length}@@`;
    replacements.push(katex.renderToString(expression.trim(), { throwOnError: false, displayMode: false, strict: "ignore" }));
    return token;
  });
  return { source, replacements };
}

function localImage(src) {
  const clean = String(src).replace(/^\/images\//, "images/");
  return pathToFileURL(path.join(ROOT, "public", clean)).href;
}

function renderMarkdown(text) {
  const withImages = String(text ?? "").replace(/!\[([^\]]*)\]\((\/images\/[^)]+)\)/g, (_, alt, src) => `<figure><img src="${localImage(src)}" alt="${esc(alt)}"><figcaption>${esc(alt)}</figcaption></figure>`);
  const protectedMath = protectMath(withImages);
  let html = marked.parse(protectedMath.source, { gfm: true, breaks: false });
  protectedMath.replacements.forEach((replacement, index) => { html = html.replaceAll(`@@CHEMMATH${index}@@`, replacement); });
  return html;
}

function renderInline(text) {
  const protectedMath = protectMath(String(text ?? ""));
  let html = marked.parseInline(protectedMath.source, { gfm: true });
  protectedMath.replacements.forEach((replacement, index) => { html = html.replaceAll(`@@CHEMMATH${index}@@`, replacement); });
  return html;
}

function getLesson(unitId) {
  const meta = lessonByUnit.get(unitId);
  if (!meta) throw new Error(`lesson metadata missing for ${unitId}`);
  const markdown = fs.readFileSync(path.join(LESSONS, meta.markdown_file), "utf8").replace(/\r\n/g, "\n");
  return { meta, markdown };
}

function selectQuestions(unitId, count = 4) {
  const pool = questionRows.filter((q) => q.unit_id === unitId).sort((a, b) => (b.explanation?.length ?? 0) - (a.explanation?.length ?? 0) || a.id.localeCompare(b.id));
  if (!pool.length) throw new Error(`no approved original questions for ${unitId}`);
  const selected = [];
  const usedSubtopics = new Set();
  for (const type of ["multiple_choice", "numeric", "short_answer", "written_solution"]) {
    const candidate = pool.find((q) => q.response_type === type && !usedSubtopics.has(q.blueprint_subtopic_id || q.subtopic));
    if (candidate) { selected.push(candidate); usedSubtopics.add(candidate.blueprint_subtopic_id || candidate.subtopic); }
  }
  for (const q of pool) {
    if (selected.length >= count) break;
    if (selected.some((row) => row.id === q.id)) continue;
    const skill = q.blueprint_subtopic_id || q.subtopic;
    if (usedSubtopics.has(skill) && pool.some((row) => !usedSubtopics.has(row.blueprint_subtopic_id || row.subtopic))) continue;
    selected.push(q); usedSubtopics.add(skill);
  }
  return selected.slice(0, count);
}

function answerHeading(q) {
  if (q.response_type === "multiple_choice") return `ตอบ ${["ก", "ข", "ค", "ง", "จ"][q.correct_index] ?? "-"}`;
  if (q.response_type === "numeric") return `ตอบ ${q.answer?.value ?? ""} ${q.answer?.unit ?? ""}`.trim();
  return "แนวคำตอบและเกณฑ์ตรวจ";
}

function questionBlock(q, tutor) {
  const choices = Array.isArray(q.choices) ? `<ol class="choices">${q.choices.map((choice, i) => `<li><b>${["ก", "ข", "ค", "ง", "จ"][i]}.</b><span>${renderInline(choice)}</span></li>`).join("")}</ol>` : "";
  const answer = `<div class="solution ${tutor ? "shown" : "hidden"}"><h4>${answerHeading(q)}</h4>${renderMarkdown(q.explanation)}${q.misconception ? `<aside><b>จุดพลาดที่ต้องจับ</b>${renderMarkdown(q.misconception)}</aside>` : ""}</div>`;
  return `<article class="question"><header><b>${esc(q.id)}</b><span>ระดับ ${q.difficulty} · ${esc(q.subtopic || q.blueprint_subtopic_id || "")}</span></header><div class="stem">${renderMarkdown(q.stem)}</div>${choices}<div class="answer-space"><small>${tutor ? "เฉลยแบบสอน" : "พื้นที่ทำโจทย์ - เขียนหลัก สมการ หน่วย และคำตอบ"}</small>${answer}</div></article>`;
}

function cover(volume, edition) {
  const unitTitles = volume.units.map((id) => unitMap.get(id)?.title ?? id);
  return `<section class="cover"><div class="cover-brand">CHEM <strong>P'M</strong></div><div class="volume-no">เล่ม ${volume.id}</div><h1>${esc(volume.title)}</h1><p class="cover-sub">${esc(volume.subtitle)}</p><div class="cover-orbit"><i></i><i></i><i></i><b>32</b><span>หน่วยครบหลักสูตร</span></div><div class="cover-formula">matter → model → evidence → calculation → repair</div><ul>${unitTitles.map((title) => `<li>${esc(title)}</li>`).join("")}</ul><footer><span>${edition}</span><span>ฉบับปีการศึกษา 2569</span></footer></section>`;
}

function contents(volume, edition) {
  return `<section class="front-page"><div class="eyebrow">CHEM P'M · ROADMAP</div><h1>${esc(volume.title)}</h1><p>อ่านแกนเนื้อหา → ทำโจทย์คละรูปแบบ → ตรวจ misconception → บันทึกการซ่อม ทุกหน่วยใช้เนื้อหาและเลขหน้าชุดเดียวกันระหว่างฉบับนักเรียนกับฉบับครู</p><ol>${volume.units.map((id, index) => `<li><b>${String(index + 1).padStart(2, "0")}</b><span>${esc(unitMap.get(id)?.title ?? id)}</span><em>${esc(id)}</em></li>`).join("")}</ol><aside><b>${edition}</b><span>${edition === "คู่มือครู" ? "เฉลยอยู่ในพื้นที่เดียวกับช่องทำโจทย์ พร้อมจุดพลาดและเกณฑ์ซ่อม" : "ทำโจทย์ในพื้นที่ว่าง แล้วเทียบเลขข้อกับคู่มือครูซึ่งใช้ตำแหน่งตรงกัน"}</span></aside></section>`;
}

function chapter(volume, unitId, chapterIndex, tutor) {
  const unit = unitMap.get(unitId);
  const { markdown } = getLesson(unitId);
  const body = markdown.replace(/^#\s+.*\n+/, "");
  const questions = selectQuestions(unitId);
  const chapterNo = `${volume.id}.${chapterIndex + 1}`;
  return `<section class="chapter"><div class="chapter-open"><span>${chapterNo}</span><div><small>${esc(unit.group || "CHEMISTRY")}</small><h1>${esc(unit.title)}</h1><p>เป้าหมาย: อ่านนิยามและเงื่อนไขให้ครบ เลือกแบบจำลองให้ตรงข้อมูล แล้วตรวจคำตอบด้วยหน่วย อะตอม ประจุ หรือหลักฐานเชิงทดลอง</p></div></div><div class="lesson-content">${renderMarkdown(body)}</div></section><section class="practice"><div class="practice-head"><span>${chapterNo}</span><div><small>PRACTICE + REPAIR</small><h2>${esc(unit.title)}</h2></div></div>${questions.map((q) => questionBlock(q, tutor)).join("")}<table class="error-log"><thead><tr><th>ข้อ/ทักษะที่พลาด</th><th>แนวคิดหรือขั้นที่ทำให้ผิด</th><th>การซ่อมครั้งถัดไป</th></tr></thead><tbody><tr><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td></tr></tbody></table></section>`;
}

function proofPages(volume, tutor) {
  const edition = tutor ? "คู่มือครู" : "ฉบับนักเรียน";
  const first = volume.units[0];
  const unit = unitMap.get(first);
  const { markdown } = getLesson(first);
  const sections = markdown.replace(/^#\s+.*\n+/, "").split(/(?=^##\s+)/gm).filter(Boolean);
  const questions = selectQuestions(first, 2);
  return [
    cover(volume, edition),
    `<section class="proof-page">${contents(volume, edition)}</section>`,
    `<section class="proof-page"><div class="chapter-open"><span>${volume.id}.1</span><div><small>PROOF · SUMMARY</small><h1>${esc(unit.title)}</h1></div></div><div class="lesson-content proof-content">${renderMarkdown(sections.slice(0, 2).join("\n"))}</div></section>`,
    `<section class="proof-page"><div class="practice-head"><span>${volume.id}.1</span><div><small>PROOF · PRACTICE</small><h2>${esc(unit.title)}</h2></div></div>${questions.map((q) => questionBlock(q, tutor)).join("")}</section>`,
  ].join("");
}

const fontRegular = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-Regular.ttf")).href;
const fontSemi = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-SemiBold.ttf")).href;
const fontBold = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-Bold.ttf")).href;
const katexCss = pathToFileURL(path.join(ROOT, "node_modules", "katex", "dist", "katex.min.css")).href;

const css = `
@font-face{font-family:Sarabun;src:url('${fontRegular}')}@font-face{font-family:Sarabun;src:url('${fontSemi}');font-weight:600}@font-face{font-family:Sarabun;src:url('${fontBold}');font-weight:700}
:root{--ink:#202b33;--navy:#203b4d;--orange:#c86543;--ochre:#ddb75f;--page:#fffefa;--paper:#f5efe3;--wash:#f8f5ee;--note:#f3e5bd;--muted:#6d7478}
@page{size:A4;margin:16mm 15mm 18mm}*{box-sizing:border-box}html,body{margin:0;color:var(--ink);background:var(--page);font-family:Sarabun,"Leelawadee UI",sans-serif;font-size:10pt;line-height:1.54}body{print-color-adjust:exact;-webkit-print-color-adjust:exact}
.cover{position:relative;min-height:263mm;padding:8mm 6mm 5mm;background:var(--paper);break-after:page;overflow:hidden}.cover:before{content:"";position:absolute;width:92mm;height:92mm;border:1.4mm solid var(--navy);border-radius:50%;right:-25mm;top:25mm;opacity:.12}.cover-brand{color:var(--navy);font-size:18pt;font-weight:600;letter-spacing:.08em}.cover-brand strong{color:var(--orange)}.volume-no{margin-top:24mm;color:var(--orange);font-size:12pt;font-weight:700}.cover h1{width:130mm;margin:3mm 0 2mm;color:var(--navy);font-size:29pt;line-height:1.18}.cover-sub{width:125mm;color:var(--muted);font-size:13pt}.cover-orbit{position:absolute;right:12mm;top:82mm;width:54mm;height:54mm;border:1mm solid var(--navy);border-radius:50%;display:grid;place-items:center;color:var(--navy)}.cover-orbit:before,.cover-orbit:after{content:"";position:absolute;inset:8mm;border:.35mm solid var(--orange);border-radius:50%;transform:rotate(35deg)}.cover-orbit:after{transform:rotate(-35deg)}.cover-orbit b{font-size:23pt;color:var(--orange)}.cover-orbit span{position:absolute;top:37mm;width:45mm;text-align:center;font-size:7pt}.cover-formula{margin:10mm 0 6mm;padding:3mm 4mm;background:var(--navy);color:#fff;font-family:"Cambria Math",serif;letter-spacing:.04em}.cover ul{columns:2;column-gap:10mm;margin:0;padding-left:6mm;font-size:8.5pt}.cover li{margin:1mm 0}.cover footer{position:absolute;left:6mm;right:6mm;bottom:5mm;display:flex;justify-content:space-between;color:var(--muted);font-size:8pt}
.cover ul{columns:auto;column-gap:0;width:112mm}.front-page{break-after:page}.front-page .eyebrow,.chapter-open small,.practice-head small{color:var(--orange);font-size:7.5pt;font-weight:700;letter-spacing:.14em}.front-page h1{margin:3mm 0;color:var(--navy);font-size:24pt}.front-page>p{max-width:150mm}.front-page ol{list-style:none;margin:7mm 0;padding:0}.front-page li{display:grid;grid-template-columns:13mm 1fr 45mm;gap:3mm;align-items:baseline;padding:2.5mm 0;border-bottom:.2mm solid #d5cec2}.front-page li b{color:var(--orange);font-size:14pt}.front-page li em{text-align:right;color:var(--muted);font-size:7pt;font-style:normal}.front-page aside{display:grid;grid-template-columns:30mm 1fr;gap:4mm;margin-top:8mm;padding:4mm;background:var(--note)}.front-page aside b{color:var(--navy)}
.chapter,.practice{break-before:page}.chapter-open,.practice-head{display:grid;grid-template-columns:18mm 1fr;gap:4mm;align-items:start;margin-bottom:6mm}.chapter-open>span,.practice-head>span{color:var(--orange);font-size:26pt;font-weight:700;line-height:1}.chapter-open h1,.practice-head h2{margin:1mm 0;color:var(--navy);font-size:21pt;line-height:1.2}.chapter-open p{margin:2mm 0;color:var(--muted)}
.lesson-content h2{break-before:page;margin:0 0 4mm;padding-top:1mm;color:var(--navy);font-size:18pt}.lesson-content h2:first-child{break-before:auto}.lesson-content h3{margin:5mm 0 2mm;color:var(--navy);font-size:13pt}.lesson-content p{margin:2mm 0}.lesson-content ul,.lesson-content ol{padding-left:7mm}.lesson-content table{width:100%;border-collapse:collapse;margin:4mm 0;font-size:8.5pt}.lesson-content th,.lesson-content td{padding:1.7mm 2mm;border-bottom:.2mm solid #cfc8bb;text-align:left;vertical-align:top}.lesson-content th{color:var(--navy);background:var(--wash)}.lesson-content blockquote{margin:4mm 0;padding:3mm 4mm;border-left:1mm solid var(--ochre);background:var(--wash)}figure{break-inside:avoid;margin:5mm auto;text-align:center}figure img{max-width:100%;max-height:92mm}figcaption{margin-top:1mm;color:var(--muted);font-size:7pt}.katex-display{margin:3mm 0;padding:2mm;background:#efe7d9;overflow:hidden}.katex{font-size:1em}
.question{break-inside:avoid;margin:0 0 7mm;padding:0 0 6mm}.question>header{display:flex;gap:4mm;align-items:baseline}.question>header b{color:var(--orange);font-size:12pt}.question>header span{color:var(--muted);font-size:7.5pt}.stem p{margin:2mm 0}.choices{display:grid;grid-template-columns:1fr 1fr;gap:1.5mm 8mm;margin:2mm 0;padding:0;list-style:none}.choices li{display:flex;gap:2mm}.choices b{color:var(--orange)}.answer-space{position:relative;min-height:35mm;margin-top:3mm;padding:3mm 4mm;background:var(--wash)}.answer-space>small{display:block;margin-bottom:2mm;color:var(--muted);font-size:7pt}.solution h4{margin:0 0 2mm;color:var(--orange);font-size:12pt}.solution p{margin:1.5mm 0}.solution aside{margin-top:3mm;padding:2.5mm 3mm;background:var(--note)}.solution aside b{display:block;color:var(--navy)}.solution.hidden{visibility:hidden}.answer-space:has(.solution.hidden):after{content:"เขียนเส้นทางคิดและตรวจหน่วยในพื้นที่นี้";position:absolute;left:4mm;top:17mm;color:#aaa49b;font-size:8pt}.error-log{width:100%;border-collapse:collapse;margin-top:8mm;font-size:8pt;break-inside:avoid}.error-log th,.error-log td{height:12mm;padding:2mm;border-bottom:.2mm solid #c8c1b5;text-align:left}.error-log th{color:var(--navy);background:var(--wash)}
.proof-page{height:263mm;break-after:page;overflow:hidden}.proof-page .front-page{break-after:auto}.proof-content{font-size:9.2pt}.proof-page .question{font-size:8.3pt;margin-bottom:3mm;padding-bottom:2mm}.proof-page .answer-space{min-height:29mm}.proof-page .solution{font-size:7.3pt;line-height:1.35}
`;

async function buildOne(volume, tutor) {
  const edition = tutor ? "คู่มือครู" : "ฉบับนักเรียน";
  const suffix = tutor ? "Tutor" : "Student";
  const body = proofMode ? proofPages(volume, tutor) : [cover(volume, edition), contents(volume, edition), ...volume.units.map((id, index) => chapter(volume, id, index, tutor))].join("");
  const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>CHEM P'M เล่ม ${volume.id} ${edition}</title><link rel="stylesheet" href="${katexCss}"><style>${css}</style></head><body>${body}</body></html>`;
  fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync(proofMode ? path.join(OUT, "proof") : OUT, { recursive: true });
  const stem = proofMode ? `CHEM-PM-Complete-Set-Proof-${suffix}` : `CHEM-PM-High-School-Chemistry-Vol-${volume.id}-${suffix}`;
  const htmlPath = path.join(TMP, `${stem}.html`);
  const pdfPath = path.join(proofMode ? path.join(OUT, "proof") : OUT, `${stem}.pdf`);
  fs.writeFileSync(htmlPath, html, "utf8");
  const executablePath = path.join(process.env.USERPROFILE || "", ".cache", "puppeteer", "chrome", "win64-150.0.7871.24", "chrome-win64", "chrome.exe");
  const browser = await puppeteer.launch({ headless: true, executablePath, args: ["--no-sandbox", "--disable-setuid-sandbox", "--allow-file-access-from-files"] });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle0", timeout: 120000 });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => { img.onload = img.onerror = resolve; }))); });
    await page.pdf({ path: pdfPath, format: "A4", printBackground: true, preferCSSPageSize: true, displayHeaderFooter: !proofMode, headerTemplate: `<div style="width:100%;font-size:7px;color:#6d7478;padding:0 15mm;display:flex;justify-content:space-between"><span>CHEM P'M</span><span>เล่ม ${volume.id} · ${esc(volume.title)} · ${edition}</span></div>`, footerTemplate: `<div style="width:100%;font-size:7px;color:#6d7478;padding:0 15mm;display:flex;justify-content:space-between"><span>CHEM P'M · เนื้อหาและโจทย์ต้นฉบับ</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`, margin: proofMode ? undefined : { top: "16mm", right: "15mm", bottom: "18mm", left: "15mm" }, timeout: 120000 });
  } finally { await browser.close(); }
  return { volume: volume.id, edition, pdfPath, bytes: fs.statSync(pdfPath).size };
}

const targets = requestedVolume ? volumes.filter((volume) => volume.id === requestedVolume) : volumes;
if (!targets.length) throw new Error(`unknown volume ${requestedVolume}`);
if (proofMode && targets.length !== 1) throw new Error("proof mode requires --volume 1..4");
const results = [];
for (const volume of targets) {
  results.push(await buildOne(volume, false));
  results.push(await buildOne(volume, true));
}
console.log(JSON.stringify({ proof: proofMode, volumes: targets.map((v) => v.id), results }, null, 2));
