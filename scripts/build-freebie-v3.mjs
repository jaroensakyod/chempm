import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import katex from "katex";
import puppeteer from "puppeteer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "content", "freebies", "quality-check-01.json");
const TMP = path.join(ROOT, "tmp", "pdfs", "free-quality-check-v3");
const OUT = path.join(ROOT, "output", "pdf");
const data = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
const labels = ["ก", "ข", "ค", "ง"];

fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

function esc(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function rich(value) {
  const source = String(value);
  let result = "";
  let cursor = 0;
  const pattern = /\$([^$]+)\$/g;
  for (const match of source.matchAll(pattern)) {
    result += esc(source.slice(cursor, match.index));
    result += katex.renderToString(match[1], { throwOnError: false, strict: "ignore" });
    cursor = match.index + match[0].length;
  }
  return result + esc(source.slice(cursor));
}

function shell(pageNo, edition, section, body, cls = "") {
  return `<section class="sheet ${cls}">
    <aside class="rail"><div class="rail-brand">CHEM<br><strong>P'M</strong></div><span>${section}</span><em>TRACE / 01</em></aside>
    <main>${body}</main>
    <footer><span>${edition}</span><span>${String(pageNo).padStart(2, "0")} / 04</span></footer>
  </section>`;
}

function cover(edition) {
  const formulas = ["ΔV", "ΣfᵢMᵢ", "e⁻", "n/ν", "PV=nRT"];
  return `<div class="cover-wordmark"><span>CHEM</span><strong>P'M</strong></div>
    <div class="cover-meta">FREE TRACE · 01<br>${edition}</div>
    <div class="cover-copy"><p>แกนการคิดสำหรับเคมีแข่งขัน</p><h1>คิดเป็น<br><span>เส้นทาง</span></h1><h2>5 โจทย์ที่ไม่ได้วัดแค่จำสูตร</h2></div>
    <div class="trace-hero"><svg viewBox="0 0 760 400" aria-hidden="true"><path d="M20 315 C150 315 130 80 285 80 S420 330 565 245 S645 65 745 65" fill="none" stroke="#c86543" stroke-width="7"/><path d="M20 335 C160 335 150 110 300 110 S430 360 580 275 S660 95 745 95" fill="none" stroke="#ddb75f" stroke-width="2" opacity=".75"/></svg>${formulas.map((f, i) => `<span class="hero-node n${i + 1}"><b>0${i + 1}</b>${f}</span>`).join("")}</div>
    <div class="cover-promise"><strong>สังเกต</strong><span>→</span><strong>แปลง</strong><span>→</span><strong>เชื่อม</strong><span>→</span><strong>ตรวจ</strong><span>→</span><strong>อธิบาย</strong></div>`;
}

const stations = [
  { code: "T01", title: "อ่านค่าที่เกิดจากการวัด", note: "ค่ากลางกับขอบเขตความคลาดเคลื่อนต้องคำนวณแยกกัน", math: "$\\Delta V=V_f-V_i$" },
  { code: "T02", title: "ถ่วงน้ำหนัก ไม่ใช่เฉลี่ยตรง ๆ", note: "สัดส่วนรวมต้องเท่ากับหนึ่ง และคำตอบต้องอยู่ระหว่างค่าปลาย", math: "$\\bar M=\\sum f_iM_i$" },
  { code: "T03", title: "เทียบแรงดึงเมื่ออิเล็กตรอนเท่ากัน", note: "จำนวนโปรตอนมากกว่า ดึงชุดอิเล็กตรอนเดิมแน่นกว่า", math: "$r\\downarrow\\;\\text{เมื่อ}\\;Z\\uparrow$" },
  { code: "T04", title: "หาเจ้าของเส้นทางปฏิกิริยา", note: "หารจำนวนโมลด้วยสัมประสิทธิ์ก่อนตัดสินสารกำหนดปริมาณ", math: "$\\min(n/\\nu)$" },
  { code: "T05", title: "ข้ามสะพานโดยไม่ทำหน่วยหล่น", note: "สารละลายไป mol ไปแก๊ส แล้วตรวจขนาดคำตอบ", math: "$MV\\rightarrow n\\rightarrow PV=nRT$" }
];

function routeMap() {
  return `<header class="editorial-head"><div><p>THE CHEM P'M METHOD</p><h1>เส้นทางเดียว<br>ใช้แก้ได้หลายบท</h1></div><span>อย่าจำสูตรเป็นเกาะ<br>ให้เชื่อมเป็นเส้น</span></header>
  <div class="route-map"><div class="route-line"></div>${stations.map((s, i) => `<article class="station s${i + 1}"><div class="node"></div><p>${s.code}</p><h2>${s.title}</h2><div class="station-math">${rich(s.math)}</div><span>${s.note}</span></article>`).join("")}</div>
  <div class="route-note"><strong>P'M CHECK</strong><span>ก่อนเลือกคำตอบ ให้ตรวจ “หน่วย / ขนาด / ความสัมพันธ์” ตามลำดับนี้ทุกครั้ง</span></div>`;
}

function questionPage(tutor) {
  const qs = data.questions.map((q, i) => {
    const choices = q.choices.map((choice, ci) => `<li><b>${labels[ci]}</b>${rich(choice)}</li>`).join("");
    return `<article class="q q${i + 1}"><header><strong>Q${String(i + 1).padStart(2, "0")}</strong><span>${stations[i].code} · LEVEL ${q.difficulty}</span>${tutor ? `<em>KEY ${labels[q.correct_index]}</em>` : ""}</header><p>${rich(q.stem)}</p><ol>${choices}</ol></article>`;
  }).join("");
  const deepValues = tutor
    ? ["0.250 × 0.02000", "0.00500 mol", "1 : 1", "300 K", "0.123 L"]
    : ["____________", "____________", "____________", "____________", "____________"];
  const deepLabels = ["MV", "mol สารตั้งต้น", "อัตราส่วน", "T/K", "PV=nRT"];
  return `<header class="practice-head"><div><p>TRACE TEST</p><h1>ลงมือโดยไม่กระโดดขั้น</h1></div><div><strong>12</strong><span>นาที</span></div></header><div class="practice-grid">${qs}</div>
  <section class="deep-trace"><header><strong>DEEP TRACE / Q05</strong><span>${tutor ? "ค่าตรวจตามเส้นทาง" : "ใช้พื้นที่นี้แทนการทดเลขกระจัดกระจาย"}</span></header><div class="deep-line">${deepLabels.map((label, i) => `<div><i></i><b>${label}</b><span>${deepValues[i]}</span></div>`).join("")}</div></section>
  <div class="answer-line"><strong>MY TRACE</strong>${data.questions.map((_, i) => `<span>Q0${i + 1} ____</span>`).join("")}</div>`;
}

function solutionPage(tutor) {
  const qs = data.questions.map((q, i) => {
    if (!tutor) {
      return `<article class="trace-answer a${i + 1}"><header><strong>Q0${i + 1}</strong><span>${stations[i].code}</span></header><div class="blank-path"><i>ให้มา</i><i>แปลง</i><i>เชื่อม</i><i>ตรวจ</i><i>ตอบ</i></div><p>เขียนหนึ่งบรรทัดต่อหนึ่งการตัดสินใจ แล้วค่อยเปิดฉบับเฉลย</p></article>`;
    }
    const verbs = ["ให้มา", "แปลง", "เชื่อม"];
    return `<article class="trace-answer solved a${i + 1}"><header><strong>Q0${i + 1}</strong><span>${stations[i].code}</span><em>ตอบ ${labels[q.correct_index]}</em></header><ol>${q.solution.map((step, si) => `<li><b>${verbs[si] ?? "ตรวจ"}</b><span>${rich(step)}</span></li>`).join("")}</ol><p><strong>รอยพลาด</strong> ${rich(q.misconception)}<br><strong>แก้ครั้งหน้า</strong> ${rich(q.repair)}</p></article>`;
  }).join("");
  return `<header class="solution-head"><p>${tutor ? "P'M DIAGNOSIS" : "MY WORKING TRACE"}</p><h1>${tutor ? "เฉลยที่เห็นการตัดสินใจ" : "วางรอยคิดของตัวเอง"}</h1><span>${tutor ? "คำตอบไม่พอ ต้องรู้ว่าพลาดตรงไหน" : "พื้นที่นี้ไม่ใช่กระดาษทด แต่เป็นหลักฐานการคิด"}</span></header><div class="solution-grid">${qs}</div><div class="repair-bar"><strong>${tutor ? "NEXT REPAIR" : "AFTER CHECK"}</strong><span>ข้อที่พลาด ______</span><span>สาเหตุ __________________</span><span>ครั้งหน้าจะ __________________</span></div>`;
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
@page{size:A4;margin:0}
:root{--teal:#0d9488;--teal-dark:#115e59;--teal-light:#f0fdfa;--teal-tint:#ccfbf1;--ink:#1e293b;--muted:#64748b;--orange:#ea580c;--orange-light:#fff7ed;--paper:#fff;--line:#d1e7e5}
*{box-sizing:border-box}
body{margin:0;background:#cbd5e1;color:var(--ink);font-family:Sarabun,"Noto Sans Thai",Tahoma,sans-serif}
.sheet{position:relative;width:210mm;height:297mm;margin:0 auto;background:var(--paper);overflow:hidden;page-break-after:always}
.sheet:last-child{page-break-after:auto}.sheet main{position:absolute;left:16mm;right:16mm;top:13mm;bottom:16mm}.rail{display:none}
footer{position:absolute;left:16mm;right:16mm;bottom:6mm;display:flex;justify-content:space-between;color:#94a3b8;font-size:8px;line-height:1}
.cover-v2{background:#fff}.cover-v2 footer{display:none}.cover-v2 main{inset:0}
.cover-wordmark{position:absolute;left:17mm;top:16mm;color:var(--teal-dark);font-size:17px;font-weight:800;line-height:.9;letter-spacing:.08em}
.cover-wordmark span,.cover-wordmark strong{display:block}.cover-wordmark strong{color:var(--teal);font-size:28px;letter-spacing:.02em}
.cover-meta{position:absolute;right:17mm;top:17mm;text-align:right;color:var(--muted);font-size:8px;font-weight:600;line-height:1.6;letter-spacing:.11em}
.cover-copy{position:absolute;left:17mm;right:17mm;top:58mm;z-index:2}.cover-copy p{margin:0 0 3mm;color:var(--teal-dark);font-size:13px;font-weight:600}
.cover-copy h1{margin:0;color:var(--ink);font-size:50px;font-weight:800;line-height:.98;letter-spacing:-.035em}.cover-copy h1 span{color:var(--teal)}
.cover-copy h2{width:120mm;margin:7mm 0 0;color:var(--muted);font-size:16px;font-weight:400;line-height:1.5}
.trace-hero{position:absolute;left:17mm;right:17mm;top:144mm;height:76mm;border-radius:6mm;background:var(--teal-light);overflow:hidden}
.trace-hero svg{position:absolute;left:6mm;right:6mm;top:5mm;width:calc(100% - 12mm);height:62mm}.trace-hero path:first-child{stroke:var(--teal)!important;stroke-width:5!important}.trace-hero path:last-child{stroke:var(--orange)!important;stroke-width:2!important;opacity:.55!important}
.hero-node{position:absolute;display:flex;flex-direction:column;gap:1mm;color:var(--ink);font:600 14px/1 "Cambria Math","Times New Roman",serif}
.hero-node b{font:700 7px/1 Sarabun,sans-serif;color:var(--teal-dark);letter-spacing:.06em}.hero-node:before{content:"";position:absolute;left:-4mm;top:-2.5mm;width:2.7mm;height:2.7mm;border:1.5px solid #fff;border-radius:50%;background:var(--orange)}
.n1{left:8%;top:65%}.n2{left:27%;top:13%}.n3{left:47%;top:65%}.n4{left:69%;top:48%}.n5{right:5%;top:10%}
.cover-promise{position:absolute;left:17mm;right:17mm;bottom:20mm;display:flex;justify-content:space-between;align-items:center;padding:5mm 7mm;border-radius:4mm;background:var(--teal-dark);color:#fff;font-size:11px;font-weight:600}.cover-promise span{color:#99f6e4}
.editorial-head,.practice-head,.solution-head{min-height:31mm;padding:6mm 7mm;border-radius:4mm;background:var(--teal-dark);color:#fff}
.editorial-head{display:grid;grid-template-columns:1fr auto}.editorial-head p,.practice-head p,.solution-head p{margin:0 0 1.5mm;color:#99f6e4;font-size:8px;font-weight:700;line-height:1;letter-spacing:.11em}
.editorial-head h1,.practice-head h1,.solution-head h1{margin:0;color:#fff;font-size:24px;font-weight:700;line-height:1.14}.editorial-head>span{align-self:end;text-align:right;color:#ccfbf1;font-size:9px;line-height:1.45}
.route-map{position:relative;height:194mm;margin-top:5mm;display:grid;grid-template-rows:repeat(5,1fr)}.route-line{display:none}
.station,.station:nth-child(odd),.station:nth-child(even){position:relative;left:auto;right:auto;top:auto!important;width:auto;padding:5mm 0 4mm 18mm;text-align:left;border-bottom:1px solid var(--line);display:grid;grid-template-columns:14mm minmax(0,1fr) 43mm;grid-template-rows:auto auto;column-gap:4mm;align-content:center}
.station .node,.station:nth-child(odd) .node,.station:nth-child(even) .node{position:absolute;left:2mm;right:auto;top:50%;width:9mm;height:9mm;transform:translateY(-50%);border:2px solid var(--teal);border-radius:50%;background:#fff}
.station .node:after{content:"";position:absolute;left:50%;top:50%;width:3mm;height:3mm;border-radius:50%;background:var(--teal);transform:translate(-50%,-50%)}
.station p{grid-column:1;grid-row:1/3;align-self:center;margin:0;color:var(--teal);font-size:9px;font-weight:700;letter-spacing:.08em}.station h2{grid-column:2;grid-row:1;margin:0;color:var(--teal-dark);font-size:15px;font-weight:700;line-height:1.25}
.station-math{grid-column:3;grid-row:1/3;align-self:center;text-align:center;color:var(--ink);font-family:"Cambria Math",serif;font-size:14px}.station>span{grid-column:2;grid-row:2;display:block;margin-top:1.5mm;color:var(--muted);font-size:9.5px;line-height:1.45}
.route-note{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:auto 1fr;gap:5mm;padding:3mm 4mm;border-left:4px solid var(--orange);border-radius:2mm;background:var(--orange-light);font-size:9.5px}.route-note strong{color:var(--orange);font-size:8px;font-weight:700;letter-spacing:.08em}
.practice-head{display:flex;justify-content:space-between;align-items:center}.practice-head>div:last-child{display:flex;align-items:flex-end;color:#fff}.practice-head>div:last-child strong{font-size:34px;font-weight:800;line-height:.8}.practice-head>div:last-child span{font-size:9px;color:#ccfbf1}
.practice-grid{display:grid;grid-template-columns:1fr 1fr;gap:5mm 9mm;margin-top:5mm}.practice-grid:after{content:"พื้นที่ทดและตรวจหน่วย";grid-column:1/-1;display:block;min-height:24mm;margin-top:1mm;padding-top:2mm;border-bottom:1px solid var(--line);color:#94a3b8;font-size:8px}.q{position:relative}.q5{grid-column:1/-1;padding:3mm 4mm;border-radius:2mm;background:var(--teal-light)}
.q header{display:flex;align-items:baseline;gap:2mm;margin-bottom:1.5mm}.q header strong{color:var(--teal);font-size:15px;font-weight:800;line-height:1}.q header span{color:var(--muted);font-size:7.5px;font-weight:600;letter-spacing:.07em}.q header em{margin-left:auto;color:var(--orange);font-size:8px;font-weight:700;font-style:normal}
.q>p{margin:0;font-size:10.8px;line-height:1.48}.q ol{display:grid;grid-template-columns:1fr 1fr;list-style:none;padding:0;margin:2mm 0 0;gap:1mm 3mm}.q li{display:flex;gap:1.5mm;font-size:10px;line-height:1.4}.q li b{color:var(--teal-dark)}
.deep-trace{position:absolute;left:0;right:0;bottom:22mm;height:55mm;padding:4mm 5mm;border-radius:3mm;background:var(--teal-light)}.deep-trace header{display:flex;justify-content:space-between;align-items:baseline}.deep-trace header strong{color:var(--teal-dark);font-size:8px;font-weight:700;letter-spacing:.08em}.deep-trace header span{color:var(--muted);font-size:8px}
.deep-line{position:relative;display:grid;grid-template-columns:repeat(5,1fr);margin-top:10mm}.deep-line:before{content:"";position:absolute;left:6%;right:6%;top:2mm;height:2px;background:var(--teal)}.deep-line>div{position:relative;text-align:center}.deep-line i{display:block;position:relative;z-index:1;width:5mm;height:5mm;margin:0 auto 3mm;border:2px solid var(--teal);border-radius:50%;background:#fff}.deep-line b{display:block;color:var(--teal-dark);font-size:8px}.deep-line span{display:block;margin-top:2mm;color:var(--muted);font:9px/1.2 "Cambria Math","Times New Roman",serif}
.answer-line{position:absolute;left:0;right:0;bottom:1mm;display:flex;gap:7mm;padding-top:3mm;border-top:1px solid var(--line);font-size:9px;font-weight:600}.answer-line strong{color:var(--teal-dark);letter-spacing:.08em}
.solution-head{position:relative}.solution-head>span{position:absolute;right:7mm;bottom:6mm;color:#ccfbf1;font-size:9px}
.solution-grid{display:grid;grid-template-columns:1fr 1fr;gap:5mm 10mm;margin-top:5mm}.trace-answer{min-height:59mm;padding-bottom:3mm;border-bottom:1px solid var(--line)}.trace-answer.a5{grid-column:1/-1;min-height:47mm}.trace-answer header{display:flex;gap:2mm;align-items:baseline}.trace-answer header strong{color:var(--teal);font-size:14px;font-weight:800;line-height:1}.trace-answer header span{color:var(--muted);font-size:7px;font-weight:600;letter-spacing:.07em}.trace-answer header em{margin-left:auto;color:var(--orange);font-style:normal;font-weight:700}
.blank-path{position:relative;display:flex;justify-content:space-between;margin:8mm 0 5mm;color:var(--muted);font-size:8px}.blank-path:before{content:"";position:absolute;left:2mm;right:2mm;top:3mm;height:1.5px;background:var(--teal)}.blank-path i{position:relative;padding-top:7mm;font-style:normal}.blank-path i:before{content:"";position:absolute;left:50%;top:1mm;width:3mm;height:3mm;border:1.5px solid var(--teal);border-radius:50%;background:#fff;transform:translateX(-50%)}.trace-answer>p{margin:0;color:var(--muted);font-size:9px;line-height:1.45}
.solved ol{list-style:none;padding:0;margin:2.5mm 0}.solved li{display:grid;grid-template-columns:11mm 1fr;gap:2mm;margin-bottom:1.2mm;font-size:10px;line-height:1.38}.solved li b{color:var(--teal-dark);font-size:8px;font-weight:700;line-height:1.4}.solved>p{margin:0;padding:2mm 3mm;border-left:3px solid var(--orange);border-radius:1.5mm;background:var(--orange-light);color:var(--ink);font-size:8.8px;line-height:1.4}.solved>p strong{color:var(--orange)}
.repair-bar{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:auto auto 1fr 1fr;gap:4mm;padding:3mm 4mm;border-radius:2mm;background:var(--teal-light);font-size:8.5px}.repair-bar strong{color:var(--teal-dark);letter-spacing:.06em}.katex{font-size:1em}
`;

function html(edition, tutor) {
  const katexCss = pathToFileURL(path.join(ROOT, "node_modules", "katex", "dist", "katex.min.css")).href;
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><link rel="stylesheet" href="${katexCss}"><style>${css}</style></head><body>${shell(1, edition, "COVER", cover(edition), "cover-v2")}${shell(2, edition, "METHOD", routeMap())}${shell(3, edition, "PRACTICE", questionPage(tutor))}${shell(4, edition, "DIAGNOSIS", solutionPage(tutor))}</body></html>`;
}

const editions = [
  { key: "Student", label: "ฉบับทำโจทย์", tutor: false },
  { key: "Tutor", label: "ฉบับเฉลยสำหรับผู้สอน", tutor: true }
];

const browser = await puppeteer.launch({ headless: true });
for (const edition of editions) {
  const htmlPath = path.join(TMP, `CHEM-PM-Free-Quality-Check-01-V3-${edition.key}.html`);
  const pdfPath = path.join(OUT, `CHEM-PM-Free-Quality-Check-01-V3-${edition.key}.pdf`);
  fs.writeFileSync(htmlPath, html(edition.label, edition.tutor), "utf8");
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: pdfPath, printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false });
  await page.close();
  console.log(`created ${path.relative(ROOT, pdfPath)}`);
}
await browser.close();
