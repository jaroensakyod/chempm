import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import katex from "katex";
import puppeteer from "puppeteer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "content", "freebies", "quality-check-01.json");
const TMP = path.join(ROOT, "tmp", "pdfs", "free-quality-check-01");
const OUT = path.join(ROOT, "output", "pdf");
const baseCss = fs.readFileSync(path.join(ROOT, "assets", "chem-pm-print.css"), "utf8");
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
  const out = [];
  let cursor = 0;
  const math = /\$([^$]+)\$/g;
  for (const match of source.matchAll(math)) {
    out.push(esc(source.slice(cursor, match.index)));
    out.push(katex.renderToString(match[1], { throwOnError: false, strict: "ignore" }));
    cursor = match.index + match[0].length;
  }
  out.push(esc(source.slice(cursor)));
  return out.join("");
}

function footer(pageNo, edition) {
  return `<footer><span>CHEM P'M · ${edition}</span><span>${pageNo} / 4</span></footer>`;
}

function page(content, pageNo, edition, className = "") {
  return `<section class="page ${className}">${content}${footer(pageNo, edition)}</section>`;
}

function cover(edition) {
  return `<div class="cover-top"><strong>CHEM P'M</strong><span>FREE QUALITY CHECK · 01</span></div>
  <div class="cover-grid">
    <div>
      <p class="eyebrow">ลองก่อนเรียนจริง</p>
      <h1>${esc(data.title)}</h1>
      <p class="cover-sub">${esc(data.subtitle)}</p>
      <div class="formula-field">สังเกต → แปลงเป็น mol → เทียบความสัมพันธ์ → ตรวจหน่วย</div>
      <p class="edition">${edition}</p>
    </div>
    <svg class="cover-art" viewBox="0 0 330 410" role="img" aria-label="โครงสร้างอะตอมและขวดทดลอง">
      <circle cx="160" cy="140" r="18" fill="#c86543"/>
      <ellipse cx="160" cy="140" rx="120" ry="48" fill="none" stroke="#203b4d" stroke-width="5" transform="rotate(-18 160 140)"/>
      <ellipse cx="160" cy="140" rx="120" ry="48" fill="none" stroke="#ddb75f" stroke-width="5" transform="rotate(52 160 140)"/>
      <circle cx="55" cy="169" r="9" fill="#203b4d"/><circle cx="258" cy="75" r="9" fill="#c86543"/>
      <path d="M108 230h104v20l-19 30v69c0 20-14 34-33 34s-33-14-33-34v-69l-19-30z" fill="#f8f5ee" stroke="#203b4d" stroke-width="6"/>
      <path d="M128 318c20-11 43 14 64 0v31c0 17-12 27-32 27s-32-10-32-27z" fill="#ddb75f"/>
      <circle cx="149" cy="330" r="5" fill="#c86543"/><circle cx="174" cy="345" r="7" fill="#c86543"/>
    </svg>
  </div>
  <div class="cover-bottom"><span>5 ทักษะสำคัญ</span><span>ประมาณ 12 นาที</span><span>โจทย์แต่งใหม่</span></div>`;
}

function summary() {
  return `<header class="inside-head"><span class="chapter-number">01</span><div><p>ก่อนเริ่มทำ</p><h2>แผนที่คิด 5 ทักษะ</h2></div></header>
  <div class="summary-cols">
    <div>
      <section class="summary-item"><span class="section-number">1</span><div><h3>ค่าจากการวัด</h3><p>ผลต่างของบิวเรตใช้ค่าหลังลบค่าก่อน ส่วนขอบเขตแบบ worst-case ให้บวกขอบเขตสัมบูรณ์ของการอ่านทั้งสองครั้ง</p></div></section>
      <section class="summary-item"><span class="section-number">2</span><div><h3>ค่าเฉลี่ยถ่วงน้ำหนัก</h3><p class="equation">${rich("$\\bar{M}=\\sum f_iM_i$ และ $\\sum f_i=1$")}</p><p>คำตอบต้องอยู่ระหว่างมวลไอโซโทปที่เบาที่สุดกับหนักที่สุด</p></div></section>
      <section class="summary-item"><span class="section-number">3</span><div><h3>ไอโซอิเล็กทรอนิก</h3><p>ถ้าจำนวนอิเล็กตรอนเท่ากัน อนุภาคที่มีโปรตอนมากกว่าจะดึงอิเล็กตรอนแน่นกว่าและมีรัศมีเล็กกว่า</p></div></section>
    </div>
    <div>
      <section class="summary-item"><span class="section-number">4</span><div><h3>สารกำหนดปริมาณ</h3><p class="equation">${rich("$n=\\dfrac{m}{M}$")}</p><p>เปรียบเทียบ ${rich("$n$")}/สัมประสิทธิ์ ไม่เปรียบเทียบมวลหรือจำนวนโมลตรง ๆ</p></div></section>
      <section class="summary-item"><span class="section-number">5</span><div><h3>โจทย์หลายสะพาน</h3><p class="path">${rich("$MV$ → mol สารตั้งต้น → mol ผลิตภัณฑ์ → $PV=nRT$")}</p><p>แปลง mL เป็น L และองศาเซลเซียสเป็นเคลวินก่อนแทนค่า</p></div></section>
      <aside class="teacher-note"><strong>เช็กเร็ว</strong><br/>ก่อนเลือกคำตอบ ถาม 3 อย่าง: หน่วยถูกไหม ขนาดสมเหตุผลไหม และใช้ความสัมพันธ์จากสมการครบหรือยัง</aside>
    </div>
  </div>`;
}

function questions(edition, tutor) {
  const items = data.questions.map((q, index) => {
    const choices = q.choices.map((choice, ci) => `<li><span>${labels[ci]}</span>${rich(choice)}</li>`).join("");
    const answer = tutor ? `<span class="answer-mark">ตอบ ${labels[q.correct_index]}</span>` : "";
    return `<article class="question"><div class="qhead"><span>${index + 1}</span><p>${esc(q.skill)} · ระดับ ${q.difficulty}</p>${answer}</div><div class="stem">${rich(q.stem)}</div><ol>${choices}</ol></article>`;
  }).join("");
  return `<header class="inside-head compact"><span class="chapter-number">02</span><div><p>ลงมือคิด</p><h2>Quality Check · 5 ข้อ</h2></div><span class="time">เวลาแนะนำ 12 นาที</span></header>
  <div class="question-list">${items}</div>
  <div class="answer-strip"><strong>คำตอบของฉัน</strong>${data.questions.map((_, i) => `<span>${i + 1}. ____</span>`).join("")}</div>`;
}

function solutions(edition, tutor) {
  const items = data.questions.map((q, index) => {
    if (!tutor) {
      return `<article class="solution-slot"><h3>ข้อ ${index + 1} · ${esc(q.skill)}</h3><p class="student-prompt">เขียนเหตุผลสำคัญหนึ่งบรรทัดก่อนเปิดฉบับเฉลย</p><div class="writing-lines"></div></article>`;
    }
    return `<article class="solution-slot solved"><h3>ข้อ ${index + 1} · <span class="final-answer">ตอบ ${labels[q.correct_index]}</span></h3><ol>${q.solution.map((step) => `<li>${rich(step)}</li>`).join("")}</ol><p class="repair"><strong>จุดพลาด:</strong> ${rich(q.misconception)}<br/><strong>แก้ครั้งหน้า:</strong> ${rich(q.repair)}</p></article>`;
  }).join("");
  return `<header class="inside-head compact"><span class="chapter-number">03</span><div><p>${tutor ? "เฉลยและวินิจฉัย" : "คิดให้จบก่อนดูเฉลย"}</p><h2>${tutor ? "ทางคิดที่ตรวจย้อนกลับได้" : "บันทึกวิธีคิดของฉัน"}</h2></div></header>
  <div class="solution-grid">${items}</div>
  <div class="error-log"><strong>${tutor ? "แผนซ่อมหลังตรวจ" : "บันทึกหลังตรวจ"}</strong><span>ข้อที่พลาด: __________</span><span>สาเหตุ: __________________________</span><span>ครั้งหน้าจะ: __________________________</span></div>`;
}

const extraCss = `
${baseCss}
body{font-size:12.5px;line-height:1.45}.page:last-child{page-break-after:auto}footer{position:absolute;left:15mm;right:15mm;bottom:7mm;display:flex;justify-content:space-between;color:var(--chem-muted);font-size:9px;letter-spacing:.04em}.cover-page{background:var(--chem-paper);padding-top:14mm}.cover-top{display:flex;justify-content:space-between;align-items:center;color:var(--chem-navy);letter-spacing:.12em}.cover-top strong{font-size:22px}.cover-top span{font-size:9px}.cover-grid{display:grid;grid-template-columns:1.25fr .75fr;align-items:center;min-height:225mm}.eyebrow{color:var(--chem-orange);font-weight:700;letter-spacing:.12em;margin:0 0 5mm}.cover h1{font-size:40px;line-height:1.15;color:var(--chem-navy);margin:0 0 5mm}.cover-sub{font-size:18px;line-height:1.55;max-width:115mm}.formula-field{display:inline-block;margin-top:8mm;padding:4mm 6mm;background:var(--chem-page);font-family:"Cambria Math","Times New Roman",serif;color:var(--chem-navy)}.edition{margin-top:8mm;color:var(--chem-orange);font-weight:700}.cover-art{width:100%;max-height:145mm}.cover-bottom{display:flex;gap:12mm;color:var(--chem-muted);font-size:10px}.inside-head{display:flex;gap:5mm;align-items:flex-start;margin-bottom:8mm}.inside-head .chapter-number{font-size:34px;line-height:1}.inside-head p{margin:0;color:var(--chem-muted);font-size:10px;text-transform:uppercase;letter-spacing:.1em}.inside-head h2{margin:1mm 0 0;color:var(--chem-navy);font-size:23px}.inside-head.compact{margin-bottom:4mm}.inside-head .time{margin-left:auto;color:var(--chem-muted);font-size:10px}.summary-cols{display:grid;grid-template-columns:1fr 1fr;gap:10mm}.summary-item{display:grid;grid-template-columns:8mm 1fr;gap:3mm;margin-bottom:8mm}.summary-item h3{margin:0 0 2mm;color:var(--chem-navy);font-size:15px}.summary-item p{margin:0}.summary-item .equation{margin:2mm 0;background:#efe7d9}.path{font-family:"Cambria Math","Times New Roman",serif;font-size:15px;color:var(--chem-navy);margin:2mm 0!important}.question-list{display:grid;grid-template-columns:1fr 1fr;gap:4mm 8mm}.question{break-inside:avoid}.question:nth-child(5){grid-column:1/-1}.qhead{display:flex;align-items:center;gap:2mm;color:var(--chem-navy);margin-bottom:1mm}.qhead>span:first-child{display:inline-flex;width:7mm;height:7mm;align-items:center;justify-content:center;border-radius:50%;background:var(--chem-orange);color:#fff;font-weight:700}.qhead p{margin:0;font-size:9px;color:var(--chem-muted)}.answer-mark{margin-left:auto!important;background:var(--chem-note)!important;color:var(--chem-orange)!important;border-radius:0!important;width:auto!important;height:auto!important;padding:1mm 2mm}.stem{font-size:11px;line-height:1.42}.question ol{display:grid;grid-template-columns:1fr 1fr;gap:1mm 3mm;list-style:none;padding:0;margin:1.5mm 0 0}.question li{display:flex;gap:1.5mm;align-items:baseline;font-size:10px}.question li>span:first-child{font-weight:700;color:var(--chem-navy)}.answer-strip{position:absolute;left:15mm;right:15mm;bottom:16mm;display:flex;gap:8mm;padding:3mm 0;border-top:1px solid #ddd4c4;color:var(--chem-navy)}.solution-grid{display:grid;grid-template-columns:1fr 1fr;gap:4mm 7mm}.solution-slot{min-height:50mm;padding:3mm 0;border-bottom:1px solid #e7e0d4}.solution-slot:nth-child(5){grid-column:1/-1;min-height:39mm}.solution-slot h3{font-size:12px;color:var(--chem-navy);margin:0 0 2mm}.solution-slot ol{padding-left:5mm;margin:0}.solution-slot li{margin-bottom:1mm;font-size:9.5px}.repair{font-size:8.7px;margin:2mm 0 0;padding:2mm 2.5mm;background:var(--chem-note)}.student-prompt{font-size:9.5px;color:var(--chem-muted)}.writing-lines{height:30mm;background:repeating-linear-gradient(to bottom,transparent 0,transparent 8mm,#e7e0d4 8.2mm)}.error-log{position:absolute;left:15mm;right:15mm;bottom:15mm;display:grid;grid-template-columns:auto auto 1fr 1fr;gap:3mm;align-items:center;font-size:9px}.error-log strong{color:var(--chem-orange)}.katex{font-size:1em}
`;

function documentHtml(edition, tutor) {
  const katexCss = pathToFileURL(path.join(ROOT, "node_modules", "katex", "dist", "katex.min.css")).href;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>${esc(data.title)} · ${edition}</title><link rel="stylesheet" href="${katexCss}"><style>${extraCss}</style></head><body>
  ${page(cover(edition), 1, edition, "cover-page cover")}
  ${page(summary(), 2, edition)}
  ${page(questions(edition, tutor), 3, edition)}
  ${page(solutions(edition, tutor), 4, edition)}
  </body></html>`;
}

const editions = [
  { key: "Student", label: "ฉบับทำโจทย์", tutor: false },
  { key: "Tutor", label: "ฉบับเฉลยสำหรับผู้สอน", tutor: true }
];

const browser = await puppeteer.launch({ headless: true });
for (const edition of editions) {
  const htmlPath = path.join(TMP, `CHEM-PM-Free-Quality-Check-01-${edition.key}.html`);
  const pdfPath = path.join(OUT, `CHEM-PM-Free-Quality-Check-01-${edition.key}.pdf`);
  fs.writeFileSync(htmlPath, documentHtml(edition.label, edition.tutor), "utf8");
  const tab = await browser.newPage();
  await tab.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle0" });
  await tab.evaluate(() => document.fonts.ready);
  await tab.pdf({ path: pdfPath, printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false });
  await tab.close();
  console.log(`created ${path.relative(ROOT, pdfPath)}`);
}
await browser.close();

const manifest = {
  generated_at: new Date().toISOString(),
  source: path.relative(ROOT, SOURCE),
  question_count: data.questions.length,
  rights_status: data.rights_status,
  chemistry_review_status: data.chemistry_review_status,
  outputs: editions.map((edition) => `output/pdf/CHEM-PM-Free-Quality-Check-01-${edition.key}.pdf`)
};
fs.writeFileSync(path.join(OUT, "CHEM-PM-Free-Quality-Check-01-manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
