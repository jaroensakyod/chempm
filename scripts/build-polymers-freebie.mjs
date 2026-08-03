import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import katex from "katex";
import puppeteer from "puppeteer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "content", "freebies", "polymers-free-01.json");
const INTAKE = path.join(ROOT, "content", "intake");
const TMP = path.join(ROOT, "tmp", "pdfs", "polymers-free-01");
const OUT = path.join(ROOT, "output", "pdf");
const data = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
const labels = ["ก", "ข", "ค", "ง"];

fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const bankFiles = fs.readdirSync(INTAKE)
  .filter((name) => /^2026-08-03-polymers-b\d\d\.intake\.json$/.test(name))
  .sort();
const bank = bankFiles.flatMap((name) => JSON.parse(fs.readFileSync(path.join(INTAKE, name), "utf8")).questions);
const byId = new Map(bank.map((question) => [question.id, question]));
const [worked, practiceOne, practiceTwo] = data.question_ids.map((id) => {
  const question = byId.get(id);
  if (!question) throw new Error(`missing question ${id}`);
  return question;
});

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function inline(value) {
  const source = String(value);
  let result = "";
  let cursor = 0;
  const pattern = /\$([^$\n]+)\$/g;
  for (const match of source.matchAll(pattern)) {
    result += esc(source.slice(cursor, match.index));
    result += katex.renderToString(match[1], { throwOnError: true, strict: "ignore" });
    cursor = match.index + match[0].length;
  }
  return result + esc(source.slice(cursor));
}

function display(expression) {
  return katex.renderToString(expression, { throwOnError: true, displayMode: true, strict: "ignore" });
}

function richBlocks(value) {
  return String(value).split(/\n\n+/).map((block) => {
    const trimmed = block.trim();
    if (trimmed.startsWith("$$") && trimmed.endsWith("$$")) {
      return `<div class="equation">${display(trimmed.slice(2, -2).trim())}</div>`;
    }
    return `<p>${inline(trimmed.replaceAll("\n", " "))}</p>`;
  }).join("");
}

function footer(page) {
  return `<footer><span>CHEM P'M · พอลิเมอร์ ฉบับทดลองคุณภาพ 01</span><span>${page} / 4</span></footer>`;
}

function interiorShell(page, edition, kicker, title, body) {
  return `<section class="page interior">
    <header class="paper-head">
      <div class="brand">CHEM <strong>P'M</strong></div>
      <div class="head-title"><small>${kicker}</small><b>${title}</b></div>
      <div class="edition">${edition}</div>
    </header>
    <main>${body}</main>
    ${footer(page)}
  </section>`;
}

function cover(edition) {
  return `<section class="page cover">
    <div class="cover-top"><span>CHEM <strong>P'M</strong></span><em>FREE CORE SHEET · 01</em></div>
    <div class="cover-copy">
      <p>บทที่ 13 · พอลิเมอร์</p>
      <h1>อ่านโครงสร้างให้เป็น<br><span>เลือกสมบัติให้ถูก</span></h1>
      <h2>สรุปแกนกลาง + ตัวอย่าง + แบบฝึกคุณภาพ</h2>
    </div>
    <div class="polymer-art" aria-label="ภาพสายพอลิเมอร์">
      <svg viewBox="0 0 760 300" xmlns="http://www.w3.org/2000/svg">
        <path d="M30 90 C95 20 145 160 215 90 S335 160 405 90 S525 160 595 90 S680 135 730 85"/>
        <path d="M55 205 C115 145 175 265 235 205 S355 265 415 205 S535 265 595 205 S680 245 725 200"/>
        <line x1="165" y1="75" x2="185" y2="215"/><line x1="395" y1="92" x2="420" y2="205"/><line x1="600" y1="92" x2="605" y2="205"/>
        <circle cx="175" cy="145" r="10"/><circle cx="408" cy="150" r="10"/><circle cx="603" cy="150" r="10"/>
      </svg>
      <div><b>โครงสร้าง</b><span>กำหนดการเรียงตัว</span><b>การเรียงตัว</b><span>กำหนดสมบัติ</span></div>
    </div>
    <div class="formula-field">
      <div>${display("X_n\\approx \\frac{M_n}{M_0}")}</div>
      <p><b>แกนตัดสิน:</b> ${inline("หน่วยซ้ำ · รูปร่างสาย · แรงยึดเหนี่ยว · $T_g$ / $T_m$ · ปลายทางหลังใช้")}</p>
    </div>
    <div class="cover-bottom"><span>${edition}</span><span>ฉบับทดลองคุณภาพ · 3 สิงหาคม 2026</span></div>
  </section>`;
}

function languageDiagram() {
  return `<div class="language-path">
    <div><small>มอนอเมอร์ไวนิล</small>${display("\\mathrm{CH_2=CHR}")}</div>
    <span>เปิดพันธะคู่</span>
    <div><small>หน่วยซ้ำ</small>${display("[-\\mathrm{CH_2-CHR-}]_n")}</div>
  </div>`;
}

function architectureDiagram() {
  return `<div class="architecture">
    <div><i class="line"></i><b>เส้นตรง</b><span>เรียงชิดได้ดี</span></div>
    <div><i class="branch"></i><b>แตกกิ่ง</b><span>แพ็กตัวลดลง</span></div>
    <div><i class="network"></i><b>ร่างแห</b><span>ไม่หลอมไหล</span></div>
  </div>`;
}

function summaryPage(edition) {
  const body = `<section class="summary-grid">
    <article>
      <h2><span>1</span> อ่านภาษาของสายให้ถูก</h2>
      <p><b>มอนอเมอร์</b> คือสารตั้งต้น ส่วน <b>หน่วยซ้ำ</b> คือช่วงโครงสร้างที่พบซ้ำตามสาย จึงไม่จำเป็นต้องมีอะตอมเท่ามอนอเมอร์เสมอ โดยเฉพาะปฏิกิริยาแบบควบแน่น</p>
      ${languageDiagram()}
      <p class="micro">พันธะที่ตัดผ่านวงเล็บต้องต่อกับหน่วยข้างเคียงได้จริง</p>
    </article>
    <article>
      <h2><span>2</span> เติมหรือควบแน่น</h2>
      <table><thead><tr><th>แบบเติม</th><th>แบบควบแน่น</th></tr></thead><tbody>
        <tr><td>${inline("มักเริ่มจาก $\\mathrm{C=C}$")}</td><td>ต้องมีหมู่ฟังก์ชันอย่างน้อยสองด้าน</td></tr>
        <tr><td>โดยทั่วไปไม่มีโมเลกุลเล็กหลุด</td><td>${inline("อาจมี $\\mathrm{H_2O}$ หรือโมเลกุลเล็กหลุด")}</td></tr>
        <tr><td>ย้อนมอนอเมอร์ด้วยการคืนพันธะคู่</td><td>ย้อนจากพันธะเอสเทอร์/เอไมด์</td></tr>
      </tbody></table>
    </article>
    <article>
      <h2><span>3</span> รูปร่างสายเปลี่ยนสมบัติ</h2>
      ${architectureDiagram()}
      <p>แตกกิ่งมากขึ้นมักทำให้เรียงชิดและเกิดผลึกยากขึ้น ส่วนจุดเชื่อมขวางจำกัดการเลื่อนของสาย ช่วยคืนรูป แต่ถ้าเป็นร่างแหหนาแน่นจะไม่หลอมไหลเหมือนเทอร์มอพลาสติก</p>
    </article>
    <article>
      <h2><span>4</span> เทียบอุณหภูมิก่อนเลือกใช้</h2>
      <div class="temperature-line"><b>แข็งคล้ายแก้ว</b><i></i><b>ยืดหยุ่น/หนืด</b><i></i><b>หลอมไหล</b><small>${inline("$T_g$")}</small><small>${inline("$T_m$")}</small></div>
      <p>${inline("$T_g$ เกี่ยวกับบริเวณอสัณฐาน ส่วน $T_m$ เกี่ยวกับบริเวณผลึก จึงต้องระบุทั้งชนิดพอลิเมอร์และอุณหภูมิใช้งาน")}</p>
    </article>
  </section>
  <aside class="caution"><b>คำที่ห้ามสรุปแทนกัน</b><span>bio-based บอกแหล่งวัตถุดิบ ไม่ได้แปลว่าย่อยสลายได้ทุกที่ · รหัสเรซินช่วยคัดแยก แต่ไม่รับประกันว่าจะถูกรีไซเคิลจริง</span></aside>`;
  return interiorShell(2, edition, "CORE MAP", "สรุปแกนกลางก่อนทำโจทย์", body);
}

function workedExample() {
  return `<section class="worked-example">
    <div class="worked-label"><b>ตัวอย่างนำทาง</b><span>${worked.id} · ระดับ ${worked.difficulty}</span></div>
    <p>${inline(worked.stem)}</p>
    <div class="worked-flow"><span><b>ให้มา</b>${inline("$M_n=112{,}000$ และ $M_0=28.0$")}</span><span><b>เลือกความสัมพันธ์</b>${inline("$X_n\\approx M_n/M_0$")}</span><span><b>แทนค่า</b>${inline("$X_n=4{,}000$")}</span></div>
    <p class="meaning"><b>แปลความ:</b> หนึ่งสายมีหน่วยซ้ำเฉลี่ยประมาณ 4,000 หน่วย ไม่ได้หมายความว่าทุกสายยาวเท่ากัน</p>
  </section>`;
}

function choices(question) {
  return `<ol class="choices">${question.choices.map((choice, index) => `<li><b>${labels[index]}</b><span>${inline(choice)}</span></li>`).join("")}</ol>`;
}

function answerField(tutor, height, content, prompt) {
  return `<div class="answer-field ${tutor ? "tutor-overlay" : ""}" style="height:${height}mm">
    <small>${tutor ? "แนวตรวจและคำตอบ" : prompt}</small>
    ${tutor ? content : "<div class=\"writing-lines\"><i></i><i></i><i></i><i></i><i></i><i></i></div>"}
  </div>`;
}

function practicePage(edition, tutor) {
  const q1Solution = `<p><b class="final-answer">ตอบ ${labels[practiceOne.correct_index]}</b> ${inline("คืนพันธะคู่ระหว่างคาร์บอนโซ่หลักสองอะตอมและคง Cl ที่ตำแหน่งเดิม จึงได้ $\\mathrm{CH_2=CHCl}$")}</p>`;
  const q2Solution = `<p>หนึ่งหน่วยซ้ำรวมมอนอเมอร์อย่างละหนึ่ง และเกิดพันธะเอไมด์สองตำแหน่ง</p><div class="equation">${display("M_0=116+146-2(18)=226\\ \\mathrm{g\\,mol^{-1}}")}</div><p><b class="final-answer">${inline("มวลหน่วยซ้ำ = $226\\ \\mathrm{g\\,mol^{-1}}$")}</b></p>`;
  const body = `${workedExample()}
    <section class="practice-item first">
      <header><b>แบบฝึก 1</b><span>${practiceOne.id} · ระดับ ${practiceOne.difficulty}</span></header>
      <p>${inline(practiceOne.stem)}</p>${choices(practiceOne)}
      ${answerField(tutor, 30, q1Solution, "เลือกคำตอบและเขียนเหตุผลสั้น ๆ")}
    </section>
    <section class="practice-item second">
      <header><b>แบบฝึก 2</b><span>${practiceTwo.id} · ระดับ ${practiceTwo.difficulty}</span></header>
      <p>${inline(practiceTwo.stem)}</p>
      ${answerField(tutor, 61, q2Solution, "พื้นที่แสดงวิธีทำ: นับพันธะที่เกิด → หักโมเลกุลเล็ก → ตรวจหน่วย")}
    </section>`;
  return interiorShell(3, edition, "WORKED PATH + PRACTICE", "ทำตามเส้นคิด แล้วลงมือเอง", body);
}

function solutionPage(edition, tutor) {
  const tutorPrompt = tutor
    ? `<aside class="teacher-note"><b>จุดสังเกตระหว่างตรวจ</b><span>${inline("ถ้าเด็กวาด $\\mathrm{CH_3CH_2Cl}$ แปลว่ายังไม่คืนพันธะคู่ · ถ้าตอบ $262\\ \\mathrm{g\\,mol^{-1}}$ แปลว่ายังไม่นับน้ำที่หลุดสองโมเลกุล")}</span></aside>`
    : `<aside class="self-check"><b>ตรวจตัวเอง</b><span>ฉันคืนพันธะคู่โดยไม่ย้ายหมู่ข้างหรือไม่? · ฉันนับจำนวนพันธะควบแน่นก่อนหักน้ำหรือไม่?</span></aside>`;
  const body = `<section class="solution-section">
      <h2><span>1</span> ย้อนหน่วยซ้ำ PVC ไปหามอนอเมอร์</h2>
      <div class="solution-path"><div>${display("[-\\mathrm{CH_2-CHCl-}]_n")}</div><b>คืนพันธะคู่</b><div>${display("\\mathrm{CH_2=CHCl}")}</div></div>
      <p>หมู่ Cl ต้องอยู่บนคาร์บอนเดิม คำตอบจึงเป็น <b class="final-answer">ข้อ ข ไวนิลคลอไรด์</b></p>
    </section>
    <section class="solution-section nylon">
      <h2><span>2</span> มวลหน่วยซ้ำไนลอน-6,6</h2>
      <p><b>ขั้น 1</b> ${inline("รวมมวลมอนอเมอร์อย่างละหนึ่ง: $116+146=262$")}</p>
      <p><b>ขั้น 2</b> หนึ่งหน่วยซ้ำมีพันธะเอไมด์สองตำแหน่ง จึงหักน้ำสองโมเลกุล</p>
      <div class="equation">${display("M_0=116+146-2(18)=226\\ \\mathrm{g\\,mol^{-1}}")}</div>
      <p><b>ขั้น 3</b> ${inline("ตรวจหน่วยและโครงสร้างช่วง $\\mathrm{-NH-(CH_2)_6-NH-CO-(CH_2)_4-CO-}$")}</p>
      <p class="final-answer">${inline("ตอบ $226\\ \\mathrm{g\\,mol^{-1}}$")}</p>
    </section>
    ${tutorPrompt}
    <section class="error-log">
      <h2>บันทึกข้อผิดพลาดเพื่อซ่อมครั้งถัดไป</h2>
      <table><thead><tr><th>ข้อ/ทักษะ</th><th>แนวคิดหรือขั้นที่พลาด</th><th>การซ่อมที่ทำได้ทันที</th></tr></thead><tbody>
        <tr><td>แบบฝึก 1<br>ย้อนมอนอเมอร์</td><td>${tutor ? inline(practiceOne.misconception) : ""}</td><td>${tutor ? inline(data.repairs[practiceOne.id]) : ""}</td></tr>
        <tr><td>แบบฝึก 2<br>ควบแน่น</td><td>${tutor ? inline(practiceTwo.misconception) : ""}</td><td>${tutor ? inline(data.repairs[practiceTwo.id]) : ""}</td></tr>
      </tbody></table>
    </section>
    <p class="next-step"><b>ไปต่อ:</b> ${inline("เมื่ออ่านหน่วยซ้ำได้แล้ว ให้เชื่อม “รูปร่างสาย → การเรียงตัว → $T_g/T_m$ → สมบัติใช้งาน” ทุกครั้งก่อนเลือกวัสดุ")}</p>`;
  return interiorShell(4, edition, "SOLUTIONS + REPAIR", "เฉลยเป็นขั้น และรู้ว่าต้องซ่อมตรงไหน", body);
}

const fontRegular = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-Regular.ttf")).href;
const fontSemiBold = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-SemiBold.ttf")).href;
const fontBold = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-Bold.ttf")).href;
const fontExtraBold = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-ExtraBold.ttf")).href;

const css = `
@font-face{font-family:Sarabun;src:url("${fontRegular}") format("truetype");font-weight:400}
@font-face{font-family:Sarabun;src:url("${fontSemiBold}") format("truetype");font-weight:600}
@font-face{font-family:Sarabun;src:url("${fontBold}") format("truetype");font-weight:700}
@font-face{font-family:Sarabun;src:url("${fontExtraBold}") format("truetype");font-weight:800}
:root{--ink:#202b33;--navy:#203b4d;--orange:#c86543;--ochre:#ddb75f;--page:#fffefa;--paper:#f5efe3;--wash:#f8f5ee;--note:#f3e5bd;--muted:#6d7478}
@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#ddd;color:var(--ink);font-family:Sarabun,"Leelawadee UI",sans-serif;font-size:10.4pt;line-height:1.55}.page{position:relative;width:210mm;height:297mm;margin:0 auto;overflow:hidden;page-break-after:always;background:var(--page)}.interior{padding:13mm 15mm 16mm}.paper-head{height:17mm;display:grid;grid-template-columns:35mm 1fr 30mm;align-items:start;border-bottom:.45mm solid var(--navy);padding-bottom:4mm}.brand{font-size:14pt;letter-spacing:.06em;color:var(--navy);font-weight:600}.brand strong{color:var(--orange);font-weight:800}.head-title small{display:block;color:var(--orange);font-size:7.5pt;font-weight:700;letter-spacing:.13em}.head-title b{display:block;font-size:14.5pt;color:var(--navy);line-height:1.25}.edition{text-align:right;color:var(--muted);font-size:8pt}main{padding-top:6mm}footer{position:absolute;left:15mm;right:15mm;bottom:7mm;display:flex;justify-content:space-between;color:#8a9093;font-size:7pt}.katex{font-size:1em}.katex-display{margin:.2em 0}.equation{margin:2.5mm 0;padding:2.2mm 3mm;background:#efe7d9;text-align:center;font-family:"Cambria Math","Times New Roman",serif}.final-answer{color:var(--orange);font-weight:800}
.cover{padding:15mm;background:var(--paper)}.cover-top{display:flex;justify-content:space-between;align-items:center;color:var(--navy)}.cover-top span{font-size:16pt;font-weight:600;letter-spacing:.08em}.cover-top strong{color:var(--orange);font-weight:800}.cover-top em{font-style:normal;font-size:8pt;letter-spacing:.16em;color:var(--muted)}.cover-copy{margin-top:32mm;width:155mm}.cover-copy p{color:var(--orange);font-size:11pt;font-weight:700}.cover-copy h1{margin:4mm 0 2mm;color:var(--navy);font-size:31pt;line-height:1.22;letter-spacing:-.02em}.cover-copy h1 span{color:var(--orange)}.cover-copy h2{margin:0;color:var(--muted);font-size:14pt;font-weight:600}.polymer-art{margin:17mm 0 10mm;width:180mm}.polymer-art svg{display:block;width:100%;height:64mm}.polymer-art path{stroke:var(--navy);stroke-width:8;fill:none}.polymer-art line{stroke:var(--orange);stroke-width:6}.polymer-art circle{fill:var(--ochre);stroke:var(--orange);stroke-width:3}.polymer-art>div{display:flex;align-items:center;justify-content:center;gap:5mm;color:var(--muted)}.polymer-art b{color:var(--navy);font-size:12pt}.formula-field{width:152mm;padding:4mm 6mm;background:rgba(255,254,250,.75)}.formula-field>div{float:left;width:44mm;margin-right:6mm;color:var(--navy)}.formula-field p{margin:0;padding-top:1.5mm}.cover-bottom{position:absolute;left:15mm;right:15mm;bottom:15mm;display:flex;justify-content:space-between;color:var(--muted);font-size:8pt}
.summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:7mm 10mm}.summary-grid article{min-height:91mm}.summary-grid h2,.solution-section h2{margin:0 0 3mm;color:var(--navy);font-size:15.5pt}.summary-grid h2 span,.solution-section h2 span{display:inline-flex;width:7mm;height:7mm;margin-right:2mm;align-items:center;justify-content:center;border-radius:50%;background:var(--navy);color:white;font-size:9pt;vertical-align:2px}.summary-grid p{margin:0 0 3mm}.language-path{display:grid;grid-template-columns:1fr 24mm 1fr;align-items:center;margin:4mm 0;padding:3mm;background:var(--wash);text-align:center}.language-path small{display:block;color:var(--muted)}.language-path>span{color:var(--orange);font-size:8pt;font-weight:700}.micro{color:var(--muted);font-size:8.5pt}.summary-grid table{width:100%;border-collapse:collapse;font-size:8.8pt}.summary-grid th{padding:2mm;color:var(--navy);background:var(--wash);text-align:left}.summary-grid td{padding:2.2mm;border-bottom:.2mm solid #d8d2c8;vertical-align:top}.architecture{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:5mm 0}.architecture>div{text-align:center}.architecture i{position:relative;display:block;height:16mm;margin-bottom:2mm}.architecture i:before,.architecture i:after{content:"";position:absolute;left:5%;right:5%;height:0;border-top:1.3mm solid var(--navy);border-radius:50%;transform:rotate(-8deg);top:6mm}.architecture .branch:after{left:50%;right:auto;width:10mm;transform:rotate(55deg);border-color:var(--orange);top:8mm}.architecture .network:before{box-shadow:0 5mm 0 var(--navy),0 10mm 0 var(--navy);top:2mm}.architecture .network:after{left:50%;right:auto;width:0;height:13mm;border-top:0;border-left:1mm solid var(--orange);top:1mm}.architecture b,.architecture span{display:block}.architecture b{color:var(--navy)}.architecture span{font-size:7.5pt;color:var(--muted)}.temperature-line{position:relative;display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm;margin:8mm 0 5mm;padding-top:7mm;text-align:center;color:var(--navy);font-size:8.5pt}.temperature-line:before{content:"";position:absolute;left:4%;right:4%;top:2mm;border-top:1mm solid var(--navy)}.temperature-line i{position:absolute;top:0;width:1mm;height:5mm;background:var(--orange)}.temperature-line i:nth-of-type(1){left:34%}.temperature-line i:nth-of-type(2){left:67%}.temperature-line small{position:absolute;top:-6mm;color:var(--orange);font-weight:700}.temperature-line small:nth-of-type(1){left:31%}.temperature-line small:nth-of-type(2){left:64%}.caution{display:grid;grid-template-columns:43mm 1fr;gap:4mm;margin-top:4mm;padding:3.5mm 4mm;background:var(--note);font-size:9pt}.caution b{color:var(--navy)}
.worked-example{padding:4mm 5mm;background:var(--wash);min-height:54mm}.worked-label{display:flex;justify-content:space-between;color:var(--orange)}.worked-label b{font-size:12pt}.worked-label>span{font-size:8pt;color:var(--muted)}.worked-example>p{margin:2mm 0}.worked-flow{display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm;margin-top:3mm}.worked-flow>span{min-height:14mm;padding-left:3mm;border-left:1mm solid var(--ochre)}.worked-flow>span>b{display:block;color:var(--navy);font-size:8pt}.meaning{font-size:8.7pt;color:var(--muted)}.practice-item{margin-top:6mm}.practice-item header{display:flex;align-items:baseline;gap:3mm}.practice-item header b{color:var(--navy);font-size:15pt}.practice-item header>span{color:var(--muted);font-size:8pt}.practice-item>p{margin:2mm 0}.choices{display:grid;grid-template-columns:1fr 1fr;gap:1.5mm 6mm;margin:2mm 0;padding:0;list-style:none}.choices li{display:flex;gap:3mm}.choices li>b{color:var(--orange)}.answer-field{position:relative;margin-top:3mm;padding:3mm 4mm;background:#fff;border-left:.8mm solid var(--ochre);overflow:hidden}.answer-field>small{display:block;margin-bottom:2mm;color:var(--muted);font-size:8pt}.writing-lines{position:absolute;left:4mm;right:4mm;top:10mm;bottom:3mm;display:flex;flex-direction:column;justify-content:space-around}.writing-lines i{display:block;border-bottom:.2mm solid #aeb4b6}.tutor-overlay{background:var(--note)}.tutor-overlay p{margin:1.5mm 0}.tutor-overlay .equation{margin:1.5mm 0;padding:1.2mm}
.solution-section{margin-bottom:7mm}.solution-section p{margin:2mm 0}.solution-path{display:grid;grid-template-columns:1fr 30mm 1fr;align-items:center;padding:3mm 5mm;background:var(--wash);text-align:center}.solution-path>b{color:var(--orange);font-size:8pt}.nylon{padding-top:2mm}.teacher-note,.self-check{display:grid;grid-template-columns:45mm 1fr;gap:4mm;padding:3.5mm 4mm;background:var(--note);font-size:9pt}.teacher-note b,.self-check b{color:var(--navy)}.error-log{margin-top:7mm}.error-log h2{margin:0 0 2mm;color:var(--navy);font-size:13pt}.error-log table{width:100%;border-collapse:collapse;font-size:8.2pt}.error-log th{padding:2mm;background:var(--wash);color:var(--navy);text-align:left}.error-log td{height:20mm;padding:2mm;border-bottom:.25mm solid #b8b1a5;vertical-align:top}.error-log th:first-child,.error-log td:first-child{width:24mm}.error-log th:nth-child(2),.error-log td:nth-child(2){width:62mm}.next-step{margin-top:5mm;padding-left:4mm;border-left:1mm solid var(--orange);color:var(--muted)}
`;

function html(edition, tutor) {
  const katexCss = pathToFileURL(path.join(ROOT, "node_modules", "katex", "dist", "katex.min.css")).href;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><link rel="stylesheet" href="${katexCss}"><style>${css}</style></head><body>
    ${cover(edition)}
    ${summaryPage(edition)}
    ${practicePage(edition, tutor)}
    ${solutionPage(edition, tutor)}
  </body></html>`;
}

const editions = [
  { key: "Student", label: "ฉบับนักเรียน", tutor: false },
  { key: "Tutor", label: "ฉบับผู้สอน", tutor: true }
];
const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-gpu"], timeout: 30000 });
for (const edition of editions) {
  const htmlPath = path.join(TMP, `CHEM-PM-Polymers-Free-01-${edition.key}.html`);
  const pdfPath = path.join(OUT, `CHEM-PM-Polymers-Free-01-${edition.key}.pdf`);
  fs.writeFileSync(htmlPath, html(edition.label, edition.tutor), "utf8");
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load", timeout: 60000 });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.pdf({ path: pdfPath, printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false });
  await page.close();
  console.log(`created ${path.relative(ROOT, pdfPath)}`);
}
await browser.close();
