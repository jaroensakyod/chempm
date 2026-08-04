import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import katex from "katex";
import puppeteer from "puppeteer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "content", "freebies", "thermochemistry-redesign-proof-01.json");
const TMP = path.join(ROOT, "tmp", "pdfs", "thermochemistry-redesign-proof-01");
const OUT = path.join(ROOT, "output", "pdf");
const data = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
const baseCss = fs.readFileSync(path.join(ROOT, "assets", "chem-pm-print.css"), "utf8");

fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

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
  return katex.renderToString(expression, {
    throwOnError: true,
    strict: "ignore",
    displayMode: true,
  });
}

function footer(page) {
  return `<footer><span>CHEM P'M · ${data.title} · REDESIGN PROOF 01</span><span>${page} / 4</span></footer>`;
}

function shell(page, edition, kicker, title, body, className = "") {
  return `<section class="page interior ${className}">
    <header class="paper-head">
      <div class="brand">CHEM <strong>P'M</strong></div>
      <div><small>${kicker}</small><b>${title}</b></div>
      <span>${edition}</span>
    </header>
    <main>${body}</main>
    ${footer(page)}
  </section>`;
}

function systemDiagram(className = "") {
  return `<figure class="system-diagram ${className}" aria-label="ขอบเขตระบบและทิศการถ่ายเทพลังงาน">
    <svg viewBox="0 0 760 300" xmlns="http://www.w3.org/2000/svg" role="img">
      <defs>
        <marker id="arrow-orange" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0 0L9 3L0 6Z" fill="#c86543"/></marker>
        <marker id="arrow-navy" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0 0L9 3L0 6Z" fill="#203b4d"/></marker>
      </defs>
      <rect x="205" y="48" width="350" height="205" rx="34" fill="#fffefa" stroke="#203b4d" stroke-width="5" stroke-dasharray="13 10"/>
      <circle cx="330" cy="151" r="48" fill="#f8f5ee" stroke="#c86543" stroke-width="4"/>
      <circle cx="430" cy="151" r="48" fill="#f8f5ee" stroke="#c86543" stroke-width="4"/>
      <text x="380" y="86" text-anchor="middle" font-family="Sarabun,sans-serif" font-size="24" font-weight="700" fill="#203b4d">ระบบ: ปฏิกิริยา</text>
      <text x="330" y="158" text-anchor="middle" font-family="Sarabun,sans-serif" font-size="21" fill="#202b33">สารตั้งต้น</text>
      <text x="430" y="158" text-anchor="middle" font-family="Sarabun,sans-serif" font-size="21" fill="#202b33">ผลิตภัณฑ์</text>
      <path d="M72 118H230" stroke="#c86543" stroke-width="7" marker-end="url(#arrow-orange)"/>
      <path d="M530 205H688" stroke="#203b4d" stroke-width="7" marker-end="url(#arrow-navy)"/>
      <text x="73" y="92" font-family="Sarabun,sans-serif" font-size="23" fill="#c86543">q &gt; 0 รับเข้า</text>
      <text x="548" y="184" font-family="Sarabun,sans-serif" font-size="23" fill="#203b4d">q &lt; 0 คายออก</text>
      <text x="380" y="286" text-anchor="middle" font-family="Sarabun,sans-serif" font-size="19" fill="#6d7478">กำหนดขอบเขตเดิมตลอดวิธีทำ</text>
    </svg>
  </figure>`;
}

function calorimeterDiagram() {
  return `<figure class="calorimeter" aria-label="สมดุลพลังงานในแคลอริมิเตอร์แก้วกาแฟ">
    <svg viewBox="0 0 520 250" xmlns="http://www.w3.org/2000/svg" role="img">
      <path d="M172 38H348L324 208H196Z" fill="#fffefa" stroke="#203b4d" stroke-width="5"/>
      <path d="M202 112H318L305 191H215Z" fill="#f3e5bd"/>
      <path d="M282 23V153" stroke="#c86543" stroke-width="7"/><circle cx="282" cy="164" r="15" fill="#c86543"/>
      <circle cx="244" cy="151" r="18" fill="#203b4d"/><circle cx="297" cy="182" r="18" fill="#ddb75f"/>
      <path d="M92 103H184" stroke="#c86543" stroke-width="6"/><path d="M336 128H430" stroke="#203b4d" stroke-width="6"/>
      <text x="34" y="88" font-family="Sarabun,sans-serif" font-size="21" fill="#c86543">q_rxn</text>
      <text x="372" y="112" font-family="Sarabun,sans-serif" font-size="21" fill="#203b4d">q_solution</text>
      <text x="260" y="238" text-anchor="middle" font-family="Cambria Math,serif" font-size="21" fill="#202b33">q_rxn + q_solution + q_cal = 0</text>
    </svg>
  </figure>`;
}

function cover(edition) {
  return `<section class="page cover">
    <div class="cover-top"><span>CHEM <strong>P'M</strong></span><em>CHAPTER ${data.chapter} · REDESIGN PROOF</em></div>
    <div class="cover-copy">
      <p>${data.title}</p>
      <h1>อ่านทิศพลังงานให้ขาด<br><span>${data.headline}</span></h1>
      <h2>${data.subtitle}</h2>
    </div>
    ${systemDiagram("cover-art")}
    <div class="formula-field">
      <div>${display("\\Delta U=q+w")}</div>
      <div>${display("q_p=\\Delta H")}</div>
      <p>ขอบเขตระบบ → เครื่องหมาย → สมดุลพลังงาน → ปริมาณต่อโมล</p>
    </div>
    <div class="cover-bottom"><span>${edition}</span><span>ต้นฉบับ CHEM P'M · สิงหาคม 2026</span></div>
  </section>`;
}

function summaryPage(edition) {
  const body = `<section class="summary-grid">
    <article>
      <h2><span>1</span> กำหนดระบบก่อนใส่เครื่องหมาย</h2>
      ${systemDiagram("summary-art")}
      <table class="sign-table">
        <thead><tr><th>มองจากระบบ</th><th>รับพลังงาน</th><th>คายพลังงาน</th></tr></thead>
        <tbody><tr><td>ความร้อน</td><td>${inline("$q>0$")}</td><td>${inline("$q<0$")}</td></tr><tr><td>งาน</td><td>${inline("$w>0$")}</td><td>${inline("$w<0$")}</td></tr></tbody>
      </table>
      <p>${inline("กฎข้อที่หนึ่ง: $\\Delta U=q+w$ และสำหรับงานความดัน-ปริมาตร $w=-P_{ext}\\Delta V$")}</p>
    </article>
    <article>
      <h2><span>2</span> เลือกสมการให้ตรงเงื่อนไข</h2>
      <p>${inline("ที่ความดันคงที่และมีเฉพาะงาน $PV$: $q_p=\\Delta H$ ส่วนบอมบ์แคลอริมิเตอร์ที่ปริมาตรคงที่วัด $q_v=\\Delta U$")}</p>
      <div class="equation-stack"><div>${display("q=mc\\Delta T")}</div><div>${display("q_{cal}=C_{cal}\\Delta T")}</div></div>
      <p>${inline("ใช้ $\\Delta T=T_f-T_i$ เสมอ ช่วงอุณหภูมิ 1 K มีขนาดเท่ากับ 1 °C แต่สมการแก๊สต้องใช้อุณหภูมิสัมบูรณ์เป็น K")}</p>
    </article>
    <article>
      <h2><span>3</span> ทำบัญชีพลังงานทั้งชุด</h2>
      ${calorimeterDiagram()}
      <p>${inline("ถ้าละเลยภาชนะ: $q_{rxn}=-q_{solution}$ ถ้ามีค่าคงที่แคลอริมิเตอร์: $q_{rxn}=-(mc+C_{cal})\\Delta T$")}</p>
      <p class="micro"><b>ข้อสังเกต:</b> อุณหภูมิสารละลายสูงขึ้นหมายถึงสารละลายรับความร้อน แต่ปฏิกิริยาคายความร้อน</p>
    </article>
    <article>
      <h2><span>4</span> ผูก ΔH กับสมการเคมี</h2>
      <div class="rule-pair"><p><b>กลับทิศสมการ</b><span>${inline("$\\Delta H\\rightarrow-\\Delta H$")}</span></p><p><b>คูณสมการด้วย k</b><span>${inline("$\\Delta H\\rightarrow k\\Delta H$")}</span></p></div>
      <p>สถานะของสารและสัมประสิทธิ์เป็นส่วนหนึ่งของข้อมูล ต้องคงไว้ทุกครั้งที่รวมสมการตามกฎของเฮสส์</p>
      <aside class="caution"><b>จุดพลาดสำคัญ</b><span>ห้ามนำค่า q ของสารละลายไปเรียกว่า ΔH ต่อโมลทันที ต้องกลับเครื่องหมายเป็น q ของปฏิกิริยา แล้วหารด้วยจำนวนโมลที่เกิดปฏิกิริยาจริง</span></aside>
    </article>
  </section>`;
  return shell(2, edition, "CORE SUMMARY", "แกนคิดที่ต้องคงเดิมทุกข้อ", body);
}

function writingLines(count) {
  return `<div class="writing-lines">${Array.from({ length: count }, () => "<i></i>").join("")}</div>`;
}

function practicePage(edition, tutor) {
  const body = `<section class="worked-example">
    <header><div><small>WORKED EXAMPLE · ${data.worked_example.id}</small><h2>แคลอริเมตรีของปฏิกิริยาสะเทิน</h2></div><b class="final-answer">${inline(`$${data.worked_example.final_answer_latex}$`)}</b></header>
    <p>${inline(data.worked_example.stem.replaceAll("mol L-1", "$\\mathrm{mol\\,L^{-1}}$").replaceAll("g mL-1", "$\\mathrm{g\\,mL^{-1}}$").replaceAll("J g-1 K-1", "$\\mathrm{J\\,g^{-1}\\,K^{-1}}$"))}</p>
    <div class="worked-ledger">
      <div><b>1 · มวลและ ΔT</b>${inline("$m=(50.0+50.0)(1.00)=100\\,\\mathrm{g}$")}<br>${inline("$\\Delta T=31.80-25.00=6.80\\,\\mathrm{K}$")}</div>
      <div><b>2 · ความร้อนสารละลาย</b>${inline("$q_{solution}=mc\\Delta T=+2.84\\,\\mathrm{kJ}$")}</div>
      <div><b>3 · กลับสู่ปฏิกิริยา</b>${inline("$q_{rxn}=-2.84\\,\\mathrm{kJ}$")}</div>
      <div><b>4 · หารด้วยโมลน้ำ</b>${inline("$n(\\mathrm{H_2O})=0.0500\\,\\mathrm{mol}$")}<br>${inline("$\\Delta H=-2.84/0.0500=-56.8\\,\\mathrm{kJ\\,mol^{-1}}$")}</div>
    </div>
  </section>
  <section class="practice">
    <header><div><small>PRACTICE · ${data.practice.id}</small><h2>จากกราฟอุณหภูมิ สู่ ΔH ต่อโมล Mg</h2></div>${tutor ? `<b class="answer-key">ตอบ ${inline(`$${data.practice.final_answer_latex}$`)}</b>` : ""}</header>
    <div class="practice-grid">
      <div><p>${inline(data.practice.stem.replaceAll("g mol-1", "$\\mathrm{g\\,mol^{-1}}$").replaceAll("J g-1 K-1", "$\\mathrm{J\\,g^{-1}\\,K^{-1}}$"))}</p><div class="reaction">${display(data.practice.equation)}</div></div>
      <div class="temperature-plot" aria-label="กราฟอุณหภูมิก่อนและหลังปฏิกิริยา"><span>36.4 °C</span><i></i><strong>ΔT = ?</strong><i></i><span>24.8 °C</span></div>
    </div>
    <div class="answer-space"><small>${tutor ? "แนวตรวจย่อ - เฉลยละเอียดอยู่หน้าถัดไป" : "พื้นที่ทำโจทย์: ΔT → q_solution → q_rxn → mol Mg → ΔH ต่อโมล"}</small>${tutor ? `<ol><li>${inline("$\\Delta T=11.6\\,\\mathrm{K}$")}</li><li>${inline("$q_{solution}=+4.85\\,\\mathrm{kJ}$")}</li><li>${inline("$n(\\mathrm{Mg})=0.0206\\,\\mathrm{mol}$")}</li></ol>` : writingLines(6)}</div>
  </section>`;
  return shell(3, edition, "WORKED EXAMPLE + PRACTICE", "เห็นตัวอย่างหนึ่งครั้ง แล้วทำด้วยเส้นทางเดียวกัน", body);
}

function solutionPage(edition, tutor) {
  const solution = tutor ? `<section class="solution-path">
      <div class="solution-step"><b>1</b><div><h3>หาอุณหภูมิที่เปลี่ยน</h3><p>${inline("$\\Delta T=T_f-T_i=36.4-24.8=11.6\\,\\mathrm{K}$")}</p><small>ค่าเป็นบวก จึงยืนยันว่าสารละลายอุ่นขึ้น</small></div></div>
      <div class="solution-step"><b>2</b><div><h3>คำนวณความร้อนที่สารละลายรับ</h3><p>${inline("$q_{solution}=mc\\Delta T=(100.0)(4.18)(11.6)=4.8488\\times10^3\\,\\mathrm{J}=+4.85\\,\\mathrm{kJ}$")}</p><small>เครื่องหมายบวกเป็นของสารละลาย ซึ่งอยู่ฝั่งสิ่งแวดล้อมของปฏิกิริยา</small></div></div>
      <div class="solution-step"><b>3</b><div><h3>กลับเครื่องหมายเป็นความร้อนของปฏิกิริยา</h3><p>${inline("$q_{rxn}+q_{solution}=0$ ดังนั้น $q_{rxn}=-4.85\\,\\mathrm{kJ}$")}</p><small>ปฏิกิริยาคายความร้อน สอดคล้องกับอุณหภูมิสารละลายที่เพิ่มขึ้น</small></div></div>
      <div class="solution-step"><b>4</b><div><h3>หาโมล Mg ที่เกิดปฏิกิริยา</h3><p>${inline("$n(\\mathrm{Mg})=m/M=0.500/24.305=0.0205719\\,\\mathrm{mol}$")}</p></div></div>
      <div class="solution-step"><b>5</b><div><h3>รายงานเอนทัลปีต่อ 1 mol Mg</h3><p>${inline("$\\Delta H_{rxn}=q_{rxn}/n=(-4.8488)/(0.0205719)=-235.7\\,\\mathrm{kJ\\,mol^{-1}}$")}</p><p class="final-answer">ตอบ ${inline(`$${data.practice.final_answer_latex}$`)}</p><small>ปัดเป็น 3 เลขนัยสำคัญตามข้อมูล 0.500 g และ 11.6 K</small></div></div>
    </section>` : `<section class="self-check-page"><h2>ตรวจเส้นทางก่อนเปิดเฉลย</h2><ol><li>ฉันกำหนดให้ปฏิกิริยาเป็นระบบตลอดวิธีทำ</li><li>ฉันใช้ ${inline("$\\Delta T=T_f-T_i$")} และใส่หน่วย K</li><li>ฉันให้ ${inline("$q_{solution}>0$")} เพราะสารละลายอุ่นขึ้น</li><li>ฉันใช้ ${inline("$q_{rxn}=-q_{solution}$")} ก่อนหารด้วยโมล</li><li>ฉันหารด้วยโมล Mg ไม่ใช่มวลหรือโมล HCl ที่มีเกิน</li></ol>${writingLines(10)}</section>`;
  const repair = `<aside class="repair-log"><div><small>ERROR LOG · ${data.practice.id}</small><h2>พลาดตรงไหน แล้วซ่อมอย่างไร</h2></div><dl><dt>ทักษะที่พลาด</dt><dd>เครื่องหมายความร้อนในแคลอริเมตรี</dd><dt>แนวคิดที่ทำให้พลาด</dt><dd>${inline(data.practice.misconception)}</dd><dt>การซ่อมครั้งถัดไป</dt><dd>${inline(data.practice.repair)}</dd></dl></aside>`;
  const body = `<header class="solution-intro"><div><small>DETAILED SOLUTION</small><h2>${tutor ? "เฉลยที่ตรวจได้ทุกเครื่องหมายและทุกหน่วย" : "บันทึกรอยคิดก่อนเทียบเฉลย"}</h2></div><p>โจทย์ ${data.practice.id}</p></header>${solution}${repair}`;
  return shell(4, edition, "SOLUTION + REPAIR", "จากคำตอบ ไปสู่เหตุผลที่ทำซ้ำได้", body);
}

const fontRegular = pathToFileURL(path.join(ROOT, "assets", "fonts", "sarabun", "Sarabun-Regular.ttf")).href;
const fontSemiBold = pathToFileURL(path.join(ROOT, "assets", "fonts", "sarabun", "Sarabun-SemiBold.ttf")).href;
const fontBold = pathToFileURL(path.join(ROOT, "assets", "fonts", "sarabun", "Sarabun-Bold.ttf")).href;
const fontExtraBold = pathToFileURL(path.join(ROOT, "assets", "fonts", "sarabun", "Sarabun-ExtraBold.ttf")).href;

const css = `
${baseCss}
@font-face{font-family:Sarabun;src:url("${fontRegular}") format("truetype");font-weight:400}
@font-face{font-family:Sarabun;src:url("${fontSemiBold}") format("truetype");font-weight:600}
@font-face{font-family:Sarabun;src:url("${fontBold}") format("truetype");font-weight:700}
@font-face{font-family:Sarabun;src:url("${fontExtraBold}") format("truetype");font-weight:800}
html,body{font-family:Sarabun,"Leelawadee UI",sans-serif;font-size:9.7pt;line-height:1.5}.page{font-family:Sarabun,"Leelawadee UI",sans-serif}.page:last-child{page-break-after:auto}.interior{padding-top:11mm}.paper-head{height:18mm;display:grid;grid-template-columns:33mm 1fr 30mm;align-items:start;padding-bottom:4mm;border-bottom:.45mm solid var(--chem-navy)}.brand{color:var(--chem-navy);font-size:13pt;font-weight:600;letter-spacing:.06em}.brand strong{color:var(--chem-orange);font-size:16pt;font-weight:800}.paper-head small{display:block;color:var(--chem-orange);font-size:7pt;font-weight:700;letter-spacing:.12em}.paper-head b{display:block;color:var(--chem-navy);font-size:13pt}.paper-head>span{text-align:right;color:var(--chem-muted);font-size:7.5pt}.interior main{padding-top:5mm}footer{position:absolute;left:15mm;right:15mm;bottom:6mm;display:flex;justify-content:space-between;color:#8a9093;font-size:7pt}.katex{font-size:1em}.katex-display{margin:.2em 0}
.cover{padding:15mm;background:var(--chem-paper)}.cover-top{display:flex;justify-content:space-between;color:var(--chem-navy)}.cover-top span{font-size:16pt;font-weight:600;letter-spacing:.08em}.cover-top strong{color:var(--chem-orange);font-weight:800}.cover-top em{font-style:normal;color:var(--chem-muted);font-size:8pt;letter-spacing:.14em}.cover-copy{margin-top:25mm}.cover-copy p{margin:0;color:var(--chem-orange);font-weight:700;font-size:11pt}.cover-copy h1{margin:4mm 0 2mm;color:var(--chem-navy);font-size:28pt;line-height:1.2}.cover-copy h1 span{color:var(--chem-orange)}.cover-copy h2{margin:0;color:var(--chem-muted);font-size:12pt;font-weight:600}.system-diagram{margin:0}.system-diagram svg{display:block;width:100%;height:100%}.cover-art{height:78mm;margin-top:8mm}.formula-field{display:grid;grid-template-columns:44mm 44mm 1fr;align-items:center;gap:4mm;margin-top:4mm;padding:4mm 5mm;background:var(--chem-page)}.formula-field>div{font-family:"Cambria Math",serif}.formula-field p{margin:0;color:var(--chem-muted);font-size:9pt}.cover-bottom{position:absolute;left:15mm;right:15mm;bottom:15mm;display:flex;justify-content:space-between;color:var(--chem-muted);font-size:8pt}
.summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:7mm 9mm}.summary-grid article{min-height:106mm}.summary-grid h2{display:flex;align-items:center;gap:3mm;margin:0 0 2mm;color:var(--chem-navy);font-size:14pt}.summary-grid h2 span{display:inline-flex;width:7mm;height:7mm;align-items:center;justify-content:center;border-radius:50%;background:var(--chem-navy);color:#fff;font-size:8pt}.summary-grid p{margin:2mm 0}.summary-art{height:41mm}.sign-table{width:100%;border-collapse:collapse;margin:1mm 0 2mm;font-size:8.3pt}.sign-table th,.sign-table td{padding:1.3mm 2mm;border-bottom:.2mm solid #c7c1b7;text-align:center}.sign-table th{color:var(--chem-navy);background:var(--chem-wash)}.calorimeter{height:43mm;margin:0}.calorimeter svg{width:100%;height:100%}.equation-stack{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin:3mm 0;background:var(--chem-wash)}.equation-stack>div{padding:2mm 0}.rule-pair{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin:4mm 0}.rule-pair p{padding-left:3mm;border-left:1mm solid var(--chem-ochre)}.rule-pair>p>b,.rule-pair>p>span{display:block}.micro{color:var(--chem-muted);font-size:8.2pt}.caution{margin-top:6mm;padding:3mm 4mm;background:var(--chem-note)}.caution b{display:block;color:var(--chem-navy)}
.worked-example{min-height:99mm;padding:4mm 5mm;background:var(--chem-wash)}.worked-example header,.practice header,.solution-intro{display:flex;justify-content:space-between;align-items:start;gap:6mm}.worked-example small,.practice small,.solution-intro small{color:var(--chem-orange);font-size:7pt;font-weight:700;letter-spacing:.09em}.worked-example h2,.practice h2,.solution-intro h2{margin:1mm 0;color:var(--chem-navy);font-size:15pt}.worked-example>p{margin:3mm 0}.worked-ledger{display:grid;grid-template-columns:1fr 1fr;gap:3mm 7mm}.worked-ledger>div{min-height:26mm;padding-left:3mm;border-left:1mm solid var(--chem-ochre)}.worked-ledger b{display:block;color:var(--chem-navy);font-size:8.5pt;margin-bottom:1mm}.final-answer{color:var(--chem-orange);font-weight:800;white-space:nowrap}.practice{margin-top:7mm}.answer-key{color:var(--chem-orange);font-size:12pt}.practice-grid{display:grid;grid-template-columns:1fr 35mm;gap:7mm}.practice-grid p{margin:2mm 0}.reaction{padding:1mm 0;background:var(--chem-wash)}.temperature-plot{height:62mm;display:grid;grid-template-rows:auto 1fr auto 1fr auto;justify-items:center;align-items:center;color:var(--chem-navy)}.temperature-plot i{display:block;width:1mm;height:100%;background:var(--chem-orange)}.temperature-plot strong{font-size:10pt}.answer-space{height:73mm;margin-top:3mm;padding:3mm 4mm;border-top:.3mm solid #9fa4a5}.answer-space>small{color:var(--chem-muted);font-size:8pt}.answer-space ol{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4mm;margin:7mm 0;padding:0;list-style:none}.answer-space li{padding:3mm;background:var(--chem-wash);text-align:center}.writing-lines{display:grid;gap:4mm;margin-top:3mm}.writing-lines i{display:block;height:5mm;border-bottom:.2mm solid #b7b8b4}
.solution-intro{align-items:end;margin-bottom:4mm}.solution-intro p{margin:0;color:var(--chem-muted)}.solution-path{display:grid;gap:3mm}.solution-step{display:grid;grid-template-columns:8mm 1fr;gap:3mm;padding:3mm 4mm;background:var(--chem-wash)}.solution-step>b{display:flex;width:6mm;height:6mm;align-items:center;justify-content:center;border-radius:50%;background:var(--chem-navy);color:#fff;font-size:8pt}.solution-step h3{margin:0;color:var(--chem-navy);font-size:10.5pt}.solution-step p{margin:1mm 0}.solution-step small{color:var(--chem-muted);font-size:8pt}.solution-step .final-answer{font-size:12pt}.self-check-page{height:169mm;padding:6mm;background:var(--chem-wash)}.self-check-page h2{margin:0;color:var(--chem-navy);font-size:18pt}.self-check-page ol{margin:5mm 0;padding-left:7mm}.self-check-page li{margin:2mm 0}.repair-log{display:grid;grid-template-columns:50mm 1fr;gap:7mm;margin-top:5mm;padding:4mm 5mm;background:var(--chem-note)}.repair-log small{color:var(--chem-orange);font-size:7pt;font-weight:700;letter-spacing:.09em}.repair-log h2{margin:1mm 0;color:var(--chem-navy);font-size:13pt}.repair-log dl{display:grid;grid-template-columns:35mm 1fr;gap:1.5mm 3mm;margin:0}.repair-log dt{color:var(--chem-navy);font-weight:700}.repair-log dd{margin:0}
`;

function html(edition, tutor) {
  const katexCss = pathToFileURL(path.join(ROOT, "node_modules", "katex", "dist", "katex.min.css")).href;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>CHEM P'M ${data.title} Redesign Proof</title><link rel="stylesheet" href="${katexCss}"><style>${css}</style></head><body>${cover(edition)}${summaryPage(edition)}${practicePage(edition, tutor)}${solutionPage(edition, tutor)}</body></html>`;
}

const editions = [
  { key: "Student", label: "ฉบับนักเรียน", tutor: false },
  { key: "Tutor", label: "ฉบับครู · เฉลยละเอียด", tutor: true },
];

const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-gpu"] });
try {
  for (const edition of editions) {
    const htmlPath = path.join(TMP, `CHEM-PM-Thermochemistry-Redesign-Proof-01-${edition.key}.html`);
    const pdfPath = path.join(OUT, `CHEM-PM-Thermochemistry-Redesign-Proof-01-${edition.key}.pdf`);
    fs.writeFileSync(htmlPath, html(edition.label, edition.tutor), "utf8");
    const page = await browser.newPage();
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load", timeout: 60000 });
    await page.evaluate(async () => { await document.fonts.ready; });
    await page.pdf({ path: pdfPath, printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false });
    await page.close();
    console.log(`created ${path.relative(ROOT, pdfPath)}`);
  }
} finally {
  await browser.close();
}
