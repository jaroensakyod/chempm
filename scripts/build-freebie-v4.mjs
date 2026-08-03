import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import katex from "katex";
import puppeteer from "puppeteer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "content", "freebies", "quality-check-01.json");
const TMP = path.join(ROOT, "tmp", "pdfs", "free-quality-check-v4");
const OUT = path.join(ROOT, "output", "pdf");
const data = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
const labels = ["ก", "ข", "ค", "ง"];

fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function rich(value) {
  const source = String(value);
  let result = "";
  let cursor = 0;
  const pattern = /\$([^$]+)\$/g;
  for (const match of source.matchAll(pattern)) {
    result += esc(source.slice(cursor, match.index));
    result += katex.renderToString(match[1], {
      throwOnError: false,
      strict: "ignore",
    });
    cursor = match.index + match[0].length;
  }
  return result + esc(source.slice(cursor));
}

function choices(q) {
  return `<ol class="choices">${q.choices
    .map((choice, i) => `<li><b>${labels[i]}</b><span>${rich(choice)}</span></li>`)
    .join("")}</ol>`;
}

function questionHead(q, index, tutor) {
  return `<header class="question-head">
    <div><strong>ข้อ ${index + 1}</strong><span>ระดับ ${q.difficulty}</span></div>
    <em>${esc(q.skill)}</em>
    ${tutor ? `<b class="answer-key">ตอบ ${labels[q.correct_index]}</b>` : ""}
  </header>
  <p class="stem">${rich(q.stem)}</p>
  ${choices(q)}`;
}

function writeLines(count = 4) {
  return `<div class="write-lines">${Array.from({ length: count }, () => "<i></i>").join("")}</div>`;
}

function tutorNote(q) {
  return `<aside class="teacher-note"><b>จุดที่มักพลาด</b> ${rich(q.misconception)}<br>
    <b>แก้ครั้งหน้า</b> ${rich(q.repair)}</aside>`;
}

function pageShell(page, edition, title, subtitle, body) {
  return `<section class="sheet">
    <header class="paper-head">
      <div class="brand">CHEM <strong>P'M</strong></div>
      <div><b>${title}</b><span>${subtitle}</span></div>
      <div class="edition">${edition}</div>
    </header>
    <main>${body}</main>
    <footer><span>CHEM P'M · ชุดตรวจคุณภาพฟรี 01</span><span>${page} / 4</span></footer>
  </section>`;
}

function pageOne(tutor) {
  const q1 = data.questions[0];
  const q2 = data.questions[1];
  return `<section class="identity-row">
      <span>ชื่อ __________________________________________</span>
      <span>วันที่ __________________</span>
      <span>คะแนน ______ / 5</span>
    </section>
    <p class="instruction"><b>วิธีใช้:</b> เขียนขั้นคิดลงในช่องให้ครบก่อนเลือกคำตอบ พื้นที่ว่างเป็นส่วนหนึ่งของโจทย์ ไม่ใช่พื้นที่เหลือ</p>
    <article class="exercise compact">
      ${questionHead(q1, 0, tutor)}
      <h2><span>พื้นที่ทำโจทย์</span> อ่านค่าและรวมความคลาดเคลื่อน</h2>
      <table class="work-table q1-table">
        <thead><tr><th>สิ่งที่ต้องหา</th><th>การคำนวณ</th><th>ผลลัพธ์พร้อมหน่วย</th></tr></thead>
        <tbody>
          <tr><td>ปริมาตรที่ใช้</td><td>${tutor ? rich("$23.65-1.20$") : ""}</td><td>${tutor ? rich("$22.45\\,\\mathrm{mL}$") : ""}</td></tr>
          <tr><td>ความคลาดเคลื่อนรวม</td><td>${tutor ? rich("$0.05+0.05$") : ""}</td><td>${tutor ? rich("$0.10\\,\\mathrm{mL}$") : ""}</td></tr>
          <tr><td>คำตอบ</td><td colspan="2">${tutor ? rich("$22.45\\pm0.10\\,\\mathrm{mL}$") : ""}</td></tr>
        </tbody>
      </table>
      ${tutor ? tutorNote(q1) : writeLines(2)}
    </article>
    <article class="exercise compact">
      ${questionHead(q2, 1, tutor)}
      <h2><span>พื้นที่ทำโจทย์</span> ตั้งตัวแปรก่อนแทนค่า</h2>
      <table class="work-table q2-table">
        <tbody>
          <tr><th>กำหนดตัวแปร</th><td>${tutor ? rich("$^{35}X=x,\\;^{37}X=1-x$") : ""}</td></tr>
          <tr><th>สร้างสมการค่าเฉลี่ย</th><td>${tutor ? rich("$35x+37(1-x)=35.50$") : ""}</td></tr>
          <tr><th>แก้สมการและตอบ</th><td>${tutor ? rich("$x=0.750=75.0\\%$") : ""}</td></tr>
        </tbody>
      </table>
      ${tutor ? tutorNote(q2) : writeLines(2)}
    </article>`;
}

function pageTwo(tutor) {
  const q = data.questions[2];
  const rows = [
    ["Mg²⁺", "12", "10", "มากที่สุด", "1"],
    ["Na⁺", "11", "10", "มาก", "2"],
    ["F⁻", "9", "10", "น้อย", "3"],
    ["O²⁻", "8", "10", "น้อยที่สุด", "4"],
  ];
  return `<article class="exercise full">
    ${questionHead(q, 2, tutor)}
    <h2><span>ตารางคิด</span> เปรียบเทียบจำนวนโปรตอนเมื่ออิเล็กตรอนเท่ากัน</h2>
    <table class="work-table compare-table">
      <thead><tr><th>อนุภาค</th><th>โปรตอน</th><th>อิเล็กตรอน</th><th>แรงดึงต่อชุดอิเล็กตรอน</th><th>อันดับรัศมี<br>เล็ก → ใหญ่</th></tr></thead>
      <tbody>${rows.map((row) => `<tr>${row.map((cell, i) => `<td>${tutor || i === 0 ? cell : ""}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
    <section class="reasoning">
      <h2><span>อธิบาย</span> เหตุใดการเรียงตามประจุอย่างเดียวจึงไม่พอ</h2>
      ${tutor ? `<p>อนุภาคทั้งสี่มีอิเล็กตรอน 10 ตัวเท่ากัน จึงเปรียบเทียบแรงดึงจากจำนวนโปรตอนโดยตรง จำนวนโปรตอนมากกว่าจะดึงกลุ่มอิเล็กตรอนเดิมแน่นกว่าและมีรัศมีเล็กกว่า</p>${writeLines(3)}` : writeLines(8)}
    </section>
    <section class="final-row"><b>สรุปลำดับรัศมีจากน้อยไปมาก</b><span>${tutor ? rich("$\\mathrm{Mg^{2+}<Na^+<F^-<O^{2-}}$") : ""}</span></section>
    ${tutor ? tutorNote(q) : `<section class="self-check">□ นับอิเล็กตรอนครบ &nbsp;&nbsp; □ เทียบโปรตอนแล้ว &nbsp;&nbsp; □ ตรวจทิศทางเล็ก → ใหญ่</section>`}
  </article>`;
}

function pageThree(tutor) {
  const q = data.questions[3];
  return `<article class="exercise full">
    ${questionHead(q, 3, tutor)}
    <h2><span>ตารางคิด</span> ตัดสินสารกำหนดปริมาณด้วย ${rich("$n/\\nu$")}</h2>
    <table class="work-table limit-table">
      <thead><tr><th>สาร</th><th>มวลที่ให้</th><th>จำนวน mol</th><th>สัมประสิทธิ์ ${rich("$\\nu$")}</th><th>${rich("$n/\\nu$")}</th><th>ข้อสรุป</th></tr></thead>
      <tbody>
        <tr><td>Al</td><td>5.40 g</td><td>${tutor ? "0.200" : ""}</td><td>4</td><td>${tutor ? "0.0500" : ""}</td><td>${tutor ? "เกิน" : ""}</td></tr>
        <tr><td>O₂</td><td>3.20 g</td><td>${tutor ? "0.100" : ""}</td><td>3</td><td>${tutor ? "0.0333" : ""}</td><td>${tutor ? "สารกำหนดปริมาณ" : ""}</td></tr>
      </tbody>
    </table>
    <section class="calculation-area">
      <h2><span>คำนวณต่อ</span> จากสารกำหนดปริมาณไปยังผลิตภัณฑ์</h2>
      ${tutor ? `<div class="solution-steps">
          <p><b>1</b><span>${rich("$n(\\mathrm{Al_2O_3})=(2/3)(0.100)=0.0667\\,\\mathrm{mol}$")}</span></p>
          <p><b>2</b><span>${rich("$m=(0.0667)(102)=6.80\\,\\mathrm{g}$")}</span></p>
          <p><b>3</b><span>ดังนั้น O₂ เป็นสารกำหนดปริมาณ และได้ Al₂O₃ 6.80 g</span></p>
        </div>${writeLines(5)}` : writeLines(12)}
    </section>
    <section class="final-row"><b>คำตอบพร้อมเหตุผลหนึ่งบรรทัด</b><span>${tutor ? "ค · O₂ เป็นสารกำหนดปริมาณ; 6.80 g" : ""}</span></section>
    ${tutor ? tutorNote(q) : `<section class="self-check">□ แปลงเป็น mol แล้ว &nbsp;&nbsp; □ หารสัมประสิทธิ์แล้ว &nbsp;&nbsp; □ แปลงกลับเป็นกรัมแล้ว</section>`}
  </article>`;
}

function pageFour(tutor) {
  const q = data.questions[4];
  const values = tutor
    ? [
        rich("$0.250\\times0.02000$"),
        rich("$0.00500\\,\\mathrm{mol}$"),
        "1 : 1",
        rich("$0.00500\\,\\mathrm{mol}$"),
        rich("$300\\,\\mathrm{K}$"),
        rich("$0.123\\,\\mathrm{L}$"),
      ]
    : Array(6).fill("");
  const heads = ["MV", "mol Na₂CO₃", "อัตราส่วน", "mol CO₂", "T/K", "PV=nRT"];
  return `<article class="exercise full">
    ${questionHead(q, 4, tutor)}
    <h2><span>เส้นทางคำนวณ</span> เขียนหน่วยทุกขั้นก่อนแทนสูตรถัดไป</h2>
    <table class="work-table path-table">
      <thead><tr>${heads.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
      <tbody><tr>${values.map((v) => `<td>${v}</td>`).join("")}</tr></tbody>
    </table>
    <section class="calculation-area tall">
      <h2><span>พื้นที่ทำโจทย์</span> แสดงการคำนวณอย่างเป็นลำดับ</h2>
      ${tutor ? `<div class="solution-steps">
          <p><b>1</b><span>${rich("$n(\\mathrm{Na_2CO_3})=MV=(0.250)(0.02000)=0.00500\\,\\mathrm{mol}$")}</span></p>
          <p><b>2</b><span>${rich("$n(\\mathrm{CO_2})=0.00500\\,\\mathrm{mol}$")} จากอัตราส่วน 1 : 1</span></p>
          <p><b>3</b><span>${rich("$T=27+273=300\\,\\mathrm{K}$")}</span></p>
          <p><b>4</b><span>${rich("$V=nRT/P=(0.00500)(0.08206)(300)/1.00=0.123\\,\\mathrm{L}$")}</span></p>
        </div>${writeLines(7)}` : writeLines(15)}
    </section>
    <section class="final-row"><b>คำตอบพร้อมหน่วย</b><span>${tutor ? "ข · 0.123 L" : ""}</span></section>
    ${tutor ? tutorNote(q) : `<section class="self-check">□ mL → L &nbsp;&nbsp; □ °C → K &nbsp;&nbsp; □ mol ถูกชนิดสาร &nbsp;&nbsp; □ คำตอบสมเหตุผล</section>`}
  </article>`;
}

const fontRegular = pathToFileURL(path.join(ROOT, "assets", "fonts", "sarabun", "Sarabun-Regular.ttf")).href;
const fontSemiBold = pathToFileURL(path.join(ROOT, "assets", "fonts", "sarabun", "Sarabun-SemiBold.ttf")).href;
const fontBold = pathToFileURL(path.join(ROOT, "assets", "fonts", "sarabun", "Sarabun-Bold.ttf")).href;
const fontExtraBold = pathToFileURL(path.join(ROOT, "assets", "fonts", "sarabun", "Sarabun-ExtraBold.ttf")).href;

const css = `
@font-face{font-family:Sarabun;src:url("${fontRegular}") format("truetype");font-weight:400}
@font-face{font-family:Sarabun;src:url("${fontSemiBold}") format("truetype");font-weight:600}
@font-face{font-family:Sarabun;src:url("${fontBold}") format("truetype");font-weight:700}
@font-face{font-family:Sarabun;src:url("${fontExtraBold}") format("truetype");font-weight:800}
@page{size:A4;margin:0}*{box-sizing:border-box}
:root{--ink:#202b33;--teal:#0f766e;--teal-soft:#eef7f5;--gray:#e7e9e8;--muted:#667276;--orange:#c85b35;--warm:#fbf7f1}
body{margin:0;background:#bbb;color:var(--ink);font-family:Sarabun,Tahoma,sans-serif;font-size:12px;line-height:1.45}
.sheet{position:relative;width:210mm;height:297mm;margin:0 auto;background:#fff;overflow:hidden;page-break-after:always}.sheet:last-child{page-break-after:auto}
.paper-head{position:absolute;left:16mm;right:16mm;top:9mm;height:15mm;display:grid;grid-template-columns:28mm 1fr auto;align-items:center;border-bottom:1.5px solid var(--ink)}
.brand{font-size:12px;font-weight:700;letter-spacing:.08em;color:var(--teal)}.brand strong{font-size:18px}.paper-head>div:nth-child(2){display:flex;gap:3mm;align-items:baseline}.paper-head>div:nth-child(2)b{font-size:17px}.paper-head>div:nth-child(2)span{color:var(--muted);font-size:9px}.edition{font-size:9px;color:var(--muted)}
.sheet main{position:absolute;left:16mm;right:16mm;top:28mm;bottom:14mm}footer{position:absolute;left:16mm;right:16mm;bottom:5mm;display:flex;justify-content:space-between;color:#8b9496;font-size:8px}
.identity-row{display:grid;grid-template-columns:1fr auto auto;gap:8mm;margin-bottom:3mm;font-size:10px}.instruction{margin:0 0 4mm;padding:2.5mm 3mm;background:#f5f5f4;font-size:10px}
.exercise{position:relative}.exercise.compact{min-height:112mm;padding-top:3mm;border-top:2px solid var(--teal)}.exercise.compact+.exercise.compact{margin-top:5mm}.exercise.full{height:100%}
.question-head{display:grid;grid-template-columns:auto 1fr auto;align-items:baseline;gap:4mm;margin-bottom:2mm}.question-head>div{display:flex;gap:2mm;align-items:baseline}.question-head strong{color:var(--teal);font-size:18px}.question-head span{color:var(--muted);font-size:8px}.question-head em{font-style:normal;font-weight:600;color:var(--muted)}.answer-key{color:var(--orange);font-size:14px}
.stem{margin:0;font-size:11.3px;line-height:1.55}.choices{display:grid;grid-template-columns:1fr 1fr;gap:1mm 7mm;margin:2mm 0 3mm;padding:0;list-style:none}.choices li{display:flex;gap:2mm;min-height:5mm}.choices b{color:var(--teal)}
h2{display:flex;align-items:center;gap:3mm;margin:3mm 0 2mm;font-size:11px;font-weight:600}h2 span{display:inline-block;padding:1mm 2.5mm;background:var(--gray);font-size:10px;font-weight:700}
.work-table{width:100%;border-collapse:collapse;table-layout:fixed}.work-table th,.work-table td{border:1px solid #5b6366;padding:2mm 2.5mm;vertical-align:middle}.work-table th{font-weight:600;background:#f7f7f6}.work-table td{height:10mm}
.q1-table th:first-child,.q1-table td:first-child{width:30%}.q2-table th{width:31%}.compare-table th:first-child{width:18%}.compare-table td{height:13mm;text-align:center}.limit-table td{height:16mm;text-align:center}.path-table th,.path-table td{text-align:center}.path-table td{height:19mm;font-size:9px;overflow:hidden}.path-table td .katex{font-size:.9em}
.write-lines{display:grid;gap:4mm;margin-top:3mm}.write-lines i{display:block;height:5mm;border-bottom:1px solid #a3aaac}.teacher-note{margin-top:3mm;padding:2.5mm 3mm;border-left:3px solid var(--orange);background:var(--warm);font-size:9px;line-height:1.4}.teacher-note b{color:var(--orange)}
.reasoning{margin-top:8mm}.reasoning p{font-size:12px;line-height:1.7}.final-row{display:grid;grid-template-columns:62mm 1fr;min-height:17mm;margin-top:6mm;border:1px solid #5b6366}.final-row>*{display:flex;align-items:center;padding:3mm}.final-row b{background:#f5f5f4}.final-row span{color:var(--teal);font-size:13px;font-weight:700}
.self-check{margin-top:5mm;padding:3mm;border-top:1px solid #a3aaac;color:var(--muted);font-size:10px}.calculation-area{min-height:119mm;margin-top:6mm}.calculation-area.tall{min-height:133mm}.solution-steps{display:grid;gap:3mm;padding:3mm 4mm;background:var(--teal-soft)}.solution-steps p{display:grid;grid-template-columns:7mm 1fr;gap:2mm;margin:0;font-size:11.5px}.solution-steps p b{display:flex;align-items:center;justify-content:center;width:5mm;height:5mm;border-radius:50%;background:var(--teal);color:#fff;font-size:9px}
.katex{font-size:1em}
`;

function html(edition, tutor) {
  const katexCss = pathToFileURL(path.join(ROOT, "node_modules", "katex", "dist", "katex.min.css")).href;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><link rel="stylesheet" href="${katexCss}"><style>${css}</style></head><body>
    ${pageShell(1, edition, "ชุดตรวจคุณภาพเคมี", "ข้อ 1-2 · วัดค่าและมวลอะตอมเฉลี่ย", pageOne(tutor))}
    ${pageShell(2, edition, "ชุดตรวจคุณภาพเคมี", "ข้อ 3 · อนุภาคไอโซอิเล็กทรอนิก", pageTwo(tutor))}
    ${pageShell(3, edition, "ชุดตรวจคุณภาพเคมี", "ข้อ 4 · สารกำหนดปริมาณ", pageThree(tutor))}
    ${pageShell(4, edition, "ชุดตรวจคุณภาพเคมี", "ข้อ 5 · สารละลายถึงแก๊ส", pageFour(tutor))}
  </body></html>`;
}

const editions = [
  { key: "Student", label: "ฉบับนักเรียน", tutor: false },
  { key: "Tutor", label: "ฉบับครู", tutor: true },
];
const runId = Date.now();

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
  timeout: 30000,
});
for (const edition of editions) {
  const htmlPath = path.join(TMP, `CHEM-PM-Free-Quality-Check-01-V4-${edition.key}-${runId}.html`);
  const pdfPath = path.join(OUT, `CHEM-PM-Free-Quality-Check-01-V4-${edition.key}.pdf`);
  fs.writeFileSync(htmlPath, html(edition.label, edition.tutor), "utf8");
  const page = await browser.newPage();
  console.log(`rendering ${edition.key}`);
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load", timeout: 60000 });
  console.log(`loaded ${edition.key}`);
  await page.evaluate(async () => { await document.fonts.ready; });
  console.log(`fonts ready ${edition.key}`);
  await page.pdf({
    path: pdfPath,
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: false,
  });
  await page.close();
  console.log(`created ${path.relative(ROOT, pdfPath)}`);
}
await browser.close();
