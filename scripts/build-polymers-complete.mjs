import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import katex from "katex";
import { marked } from "marked";
import puppeteer from "puppeteer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const configOverrides = {
  polymers: { chapter:"13", expected:80, lesson:"13-polymers.lesson.intake.md", title:"พอลิเมอร์ · โครงสร้าง สมบัติ และการเลือกใช้", shortTitle:"พอลิเมอร์", headline:"อ่านสายให้ขาด", accent:"ออกแบบคำตอบให้ครบ", coverImage:"/images/ch13/structure-property-map.svg", mapPrinciple:"อย่าตัดสินสมบัติจากชื่อพอลิเมอร์เพียงอย่างเดียว ให้ไล่จากหน่วยซ้ำ รูปร่างสาย แรงยึดเหนี่ยว การเรียงตัว อุณหภูมิใช้งาน และปลายทางหลังใช้", fileSlug:"Polymers" },
  kinetics: { chapter:"14", expected:100, lesson:"14-kinetics.lesson.intake.md", title:"อัตราการเกิดปฏิกิริยาเคมี", shortTitle:"จลนพลศาสตร์เคมี", headline:"อ่านข้อมูลให้เป็น", accent:"เห็นกฎอัตราและกลไก", coverImage:"/images/ch14/catalyzed-energy-profile.svg", mapPrinciple:"แยกสิ่งที่สังเกตได้ออกจากแบบจำลอง: อ่านอัตรา หาอันดับ เลือกสมการ ตรวจหน่วย แล้วจึงอธิบายกลไกจากหลักฐาน", fileSlug:"Kinetics" },
  thermochemistry: { chapter:"15", expected:120, lesson:"15-thermochemistry.lesson.intake.md", title:"เทอร์โมเคมีและการถ่ายเทพลังงาน", shortTitle:"เทอร์โมเคมี", headline:"รักษาขอบเขตให้ชัด", accent:"จัดบัญชีพลังงานให้ครบ", coverImage:"/images/ch15/heating-curve.svg", mapPrinciple:"กำหนดระบบและชนิดกระบวนการก่อนเลือกสมการ รักษาเครื่องหมายและหน่วย แยก q, w, ΔU และ ΔH แล้วตรวจผลด้วยกฎข้อที่หนึ่ง", fileSlug:"Thermochemistry" },
  "analytical-chemistry": { chapter:"16", expected:120, lesson:"16-analytical-chemistry.lesson.intake.md", title:"เคมีวิเคราะห์เชิงปริมาณ", shortTitle:"เคมีวิเคราะห์", headline:"เริ่มจากตัวอย่างที่ใช่", accent:"จบด้วยผลที่ตรวจสอบได้", coverImage:"/images/ch16/calibration-residuals.svg", mapPrinciple:"คุณภาพผลวิเคราะห์เริ่มตั้งแต่การสุ่มตัวอย่าง ไม่ใช่หน้าเครื่องมือ: ควบคุม traceability, calibration, blank, recovery, precision และ QC ก่อนตัดสินใจ", fileSlug:"Analytical-Chemistry" },
  "inorganic-advanced": { chapter:"17", expected:150, lesson:"17-inorganic-advanced.lesson.intake.md", title:"เคมีอนินทรีย์และสารประกอบเชิงซ้อน", shortTitle:"เคมีอนินทรีย์", headline:"เริ่มจากประจุและ d count", accent:"จบด้วยหลักฐานที่สอดคล้อง", coverImage:"/images/ch17/cft-splitting.svg", mapPrinciple:"รักษาประจุให้ครบก่อนหา oxidation state และ d count จากนั้นจึงเลือก geometry, splitting และ spin state แล้วตรวจด้วยสี แม่เหล็ก สมดุล และข้อมูลทดลอง", fileSlug:"Inorganic-Advanced" }
};
configOverrides.thermochemistry.coverImage = "/images/ch15/system-boundary-energy.svg";
configOverrides.thermochemistry.coverFormula = "$\\Delta U=q+w$ · $\\Delta H=\\Delta U+\\Delta n_gRT$ · $w=-P_{ext}\\Delta V$";
const flag=(name,fallback=null)=>process.argv.includes(name)?process.argv[process.argv.indexOf(name)+1]:fallback;
const unitArg = flag("--unit", "polymers");
const trackArg = flag("--track", null);
const presetArg = flag("--preset", "complete");
const countOverride = Number(flag("--count", "0")) || 0;
const seed = Number(flag("--seed", "0")) || 0;
const dryRun = process.argv.includes("--dry-run");
const INTAKE = path.join(ROOT, "content", "intake");
const master=JSON.parse(fs.readFileSync(path.join(ROOT,"content","unified","master-chemistry-map.json"),"utf8"));
const admissionBlueprints=JSON.parse(fs.readFileSync(path.join(ROOT,"content","unified","admission-exam-blueprints.json"),"utf8"));
const scopeUnits=trackArg?master.units.filter((row)=>row.tracks.includes(trackArg)):[master.units.find((row)=>row.id===unitArg)].filter(Boolean);
if(!scopeUnits.length)throw new Error(trackArg?"unknown or empty track "+trackArg:"unknown unit "+unitArg+"; choose "+master.units.map((row)=>row.id).join(", "));
const trackMeta=master.tracks.find((row)=>row.id===trackArg);
const unit=trackArg?{id:trackArg,title:trackMeta?.title??trackMeta?.label??trackArg,question_topics:[...new Set(scopeUnits.flatMap((row)=>row.question_topics))],lesson_ids:scopeUnits.flatMap((row)=>row.lesson_ids??[])}:scopeUnits[0];
const scopeUnitIds=new Set(scopeUnits.map((row)=>row.id));
const presetRules={
  complete:{label:"ฉบับเต็ม",count:"all",lessons:true,difficulty:"all",slug:"Complete"},
  "full-chapter-book":{label:"หนังสือเนื้อหาเต็มรายบท",count:"all",lessons:true,difficulty:"all",slug:"Full-Chapter"},
  "summary-sheet":{label:"ชีทสรุปรายบท",count:10,lessons:true,difficulty:"all",slug:"Summary-Sheet"},
  "mini-course":{label:"คอร์สราคาถูกรายบท",count:30,lessons:true,difficulty:"all",slug:"Mini-Course"},
  "topic-workbook":{label:"ตะลุยโจทย์รายบท",count:80,lessons:true,difficulty:"all",slug:"Topic-Workbook"},
  "daily-free":{label:"โจทย์ฟรีรายวัน",count:1,lessons:false,difficulty:"all",slug:"Daily-Free"},
  "lead-magnet":{label:"ของแจกทดลองคุณภาพ",count:5,lessons:false,difficulty:"all",slug:"Free-Sample"},
  "diagnostic-30":{label:"ชุดวัดระดับ 30 ข้อ",count:30,lessons:false,difficulty:"all",slug:"Diagnostic-30"},
  "posn-selection-mock":{label:"Mock คัดเลือก สอวน.",count:50,lessons:false,difficulty:"advanced",slug:"POSN-Mock"},
  "alevel-official-shape":{label:"Mock A-Level",count:35,lessons:false,difficulty:"all",slug:"ALevel-Mock"},
  "nine-subject-official-shape":{label:"Mock เคมี 9 วิชาสามัญ",count:50,lessons:false,difficulty:"all",slug:"Nine-Subject-Mock"}
};
const preset=presetRules[presetArg];if(!preset)throw new Error("unknown preset "+presetArg);
let lessonPath=null;
for(const id of unit.lesson_ids??[]){const candidate=path.join(ROOT,"content","lessons",id+".md");if(fs.existsSync(candidate)){lessonPath=candidate;break;}}
if(!lessonPath){for(const file of fs.readdirSync(path.join(INTAKE,"lessons")).filter((name)=>name.endsWith(".lesson.json"))){const data=JSON.parse(fs.readFileSync(path.join(INTAKE,"lessons",file),"utf8"));if(data.unit_id===unitArg){lessonPath=path.join(INTAKE,"lessons",data.markdown_file);break;}}}
if(!lessonPath)throw new Error("lesson not found for "+unitArg);
const lessonMarkdown = fs.readFileSync(lessonPath, "utf8").replace(/\r\n/g, "\n");
const firstImage=lessonMarkdown.match(/!\[[^\]]*\]\((\/images\/[^)]+)\)/)?.[1]??"/images/ch13/structure-property-map.svg";
const chapter=trackArg?"TRACK":String((unit.lesson_ids?.[0]??path.basename(lessonPath)).match(/^(\d+)/)?.[1]??(master.units.findIndex((row)=>row.id===unitArg)+1)).padStart(2,"0");
const generic={chapter,title:unit.title,shortTitle:unit.title,headline:"เข้าใจแกนให้ครบ",accent:"ฝึกจนใช้ได้จริง",coverImage:firstImage,mapPrinciple:"เริ่มจากนิยามและเงื่อนไข เลือกแบบจำลองให้ตรงข้อมูล แสดงวิธีทำเป็นขั้น และตรวจหน่วยหรือหลักฐานก่อนสรุป",fileSlug:(trackArg??unitArg).split("-").map((part)=>part[0].toUpperCase()+part.slice(1)).join("-")};
const config={...generic,...(!trackArg?(configOverrides[unitArg]??{}):{}),productLabel:preset.label,productSlug:preset.slug};
const TMP = path.join(ROOT, "tmp", "pdfs", (trackArg??unitArg) + "-" + preset.slug.toLowerCase());
const OUT = path.join(ROOT, "output", "pdf");
const labels = ["ก", "ข", "ค", "ง", "จ"];

const subtopicGuides = {
  "system-surroundings-sign": {
    route: "กำหนดขอบเขตระบบ → วาดทิศ q และ w → ใส่เครื่องหมาย → ใช้ ΔU = q + w",
    check: "คำตอบต้องสอดคล้องกับว่าใครรับหรือคายพลังงาน",
  },
  "solution-calorimetry": {
    route: "รวมมวลสารละลาย → หา ΔT → คำนวณ q ของสิ่งแวดล้อม → กลับเครื่องหมาย → หารด้วยโมล",
    check: "อุณหภูมิสูงขึ้นต้องได้ q_solution > 0 และ q_rxn < 0",
  },
  "calorimeter-constant": {
    route: "เขียนสมดุลพลังงาน → รวม q_solution และ q_cal → ตรวจหน่วย J/K หรือ kJ/K",
    check: "C_cal ต้องคูณ ΔT และพลังงานทุกพจน์ต้องอยู่หน่วยเดียวกัน",
  },
  "thermochemical-equations": {
    route: "ดุลสมการและสถานะ → ระบุหนึ่งรอบปฏิกิริยา → ปรับจำนวนโมล → ปรับ ΔH ด้วยตัวคูณเดียวกัน",
    check: "กลับทิศต้องกลับเครื่องหมาย และคูณสมการต้องคูณ ΔH",
  },
  "hess-law": {
    route: "เขียนสมการเป้าหมาย → กลับทิศ/คูณสมการย่อย → ตัดสารกลาง → รวม ΔH",
    check: "หลังรวมต้องเหลือสูตร สถานะ และสัมประสิทธิ์ตรงสมการเป้าหมายทุกตัว",
  },
  "standard-formation-enthalpy": {
    route: "ทำตาราง νΔHf° แยกสองฝั่ง → รวมผลิตภัณฑ์ → ลบสารตั้งต้น",
    check: "ตรวจสัมประสิทธิ์ สถานะ และวงเล็บเมื่อลบค่าติดลบ",
  },
  "bond-enthalpy": {
    route: "ดุลสมการ → วาดโครงสร้าง → นับพันธะที่แตก → นับพันธะที่เกิด → แตก ลบ เกิด",
    check: "พลังงานพันธะเป็นค่าประมาณเฟสแก๊สและต้องนับพันธะทุกเส้น",
  },
  "phase-change-heating-curve": {
    route: "แบ่งเส้นทางเป็นช่วงเอียงและช่วงราบ → ใช้ mcΔT หรือ nΔHphase ตามช่วง → รวมทุกพจน์",
    check: "ช่วงราบมี ΔT = 0 แต่ยังรับหรือคายพลังงานแฝง",
  },
  "fuel-energy-sustainability": {
    route: "เลือกฐานเปรียบเทียบเดียวกัน → หาพลังงานป้อน → คิดประสิทธิภาพ → ตรวจต้นทุนและผลกระทบ",
    check: "ค่าต่อ mol, kg และ L เปรียบเทียบกันตรง ๆ ไม่ได้จนกว่าจะแปลงฐาน",
  },
  "thermochemistry-synthesis-lab": {
    route: "กำหนดระบบ → ทำบัญชีพลังงาน → หาสารจำกัด → รายงานต่อโมล → ประเมินความร้อนรั่วและความไม่แน่นอน",
    check: "ผลทดลองต้องมีหน่วย เลขนัยสำคัญ สมมติฐาน และทิศทางความคลาดเคลื่อน",
  },
  "advanced-thermodynamic-relations": {
    route: "ระบุระบบและเงื่อนไข → แยกฟังก์ชันสภาวะ/เส้นทาง → เลือก ΔU, ΔH, CP หรือ CV → ตรวจหน่วยและเครื่องหมาย",
    check: "ทุกสมการต้องมีเงื่อนไขกำกับ โดยเฉพาะ ideal gas, อุณหภูมิคงที่ และชนิดงาน",
  },
  "thermodynamic-processes-pv": {
    route: "ตั้ง q, w จากชนิดกระบวนการ → อ่านเส้นทางบนกราฟ P–V → ใช้กฎข้อที่หนึ่ง → ตรวจจุดต้นและปลาย",
    check: "แยก isothermal ออกจาก adiabatic และแยก reversible ออกจาก free expansion ให้ชัด",
  },
};

const sectionGuideKeys = [
  "advanced-thermodynamic-relations",
  "advanced-thermodynamic-relations",
  "advanced-thermodynamic-relations",
  "advanced-thermodynamic-relations",
  "solution-calorimetry",
  "calorimeter-constant",
  "thermochemical-equations",
  "hess-law",
  "standard-formation-enthalpy",
  "advanced-thermodynamic-relations",
  "bond-enthalpy",
  "phase-change-heating-curve",
  "advanced-thermodynamic-relations",
  "advanced-thermodynamic-relations",
  "thermodynamic-processes-pv",
  "thermodynamic-processes-pv",
  "thermodynamic-processes-pv",
  "thermodynamic-processes-pv",
  "fuel-energy-sustainability",
  "thermochemistry-synthesis-lab",
  "thermochemistry-synthesis-lab",
];

const defaultGuide = {
  route: "ระบุข้อมูล → เลือกหลักเคมี → แสดงวิธีทำ → ตรวจหน่วยและความสมเหตุผล",
  check: "คำตอบต้องตอบสิ่งที่โจทย์ถามและตรวจย้อนกลับได้",
};

function guideForQuestion(question) {
  return subtopicGuides[question.blueprint_subtopic_id || question.subtopic] || defaultGuide;
}

fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const all=[];
for(const file of fs.readdirSync(path.join(ROOT,"content","questions")).filter((name)=>name.endsWith(".json")).sort()){
 const rows=JSON.parse(fs.readFileSync(path.join(ROOT,"content","questions",file),"utf8"));rows.forEach((row,index)=>{if(unit.question_topics.includes(row.topic)){const sourceUnit=scopeUnits.find((candidate)=>candidate.question_topics.includes(row.topic));all.push({...row,unit_id:sourceUnit?.id??unitArg,id:row.id??`${chapter}-${path.basename(file,".json")}-${index+1}`,response_type:row.response_type??(Array.isArray(row.choices)?"multiple_choice":"short_answer")});}});
}
for(const file of fs.readdirSync(INTAKE).filter((name)=>name.endsWith(".intake.json")).sort()){
 const rows=JSON.parse(fs.readFileSync(path.join(INTAKE,file),"utf8")).questions??[];for(const row of rows)if(scopeUnitIds.has(row.unit_id))all.push(row);
}
const seen=new Set(),unique=all.filter((row)=>{const key=String(row.stem??"").trim().toLowerCase();if(!key||seen.has(key))return false;seen.add(key);return true;});
function balanced(rows){const buckets=new Map();for(const row of rows){const key=trackArg?(row.unit_id||"ไม่ระบุบท"):(row.blueprint_subtopic_id||row.subtopic||"ทั่วไป");if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(row);}const keys=[...buckets.keys()].sort(),ordered=[];for(const key of keys){buckets.get(key).sort((a,b)=>a.difficulty-b.difficulty||String(a.id).localeCompare(String(b.id)));}for(let round=0;[...buckets.values()].some((rows)=>round<rows.length);round+=1){for(let offset=0;offset<keys.length;offset+=1){const key=keys[(offset+seed)%keys.length],row=buckets.get(key)[round];if(row)ordered.push(row);}}return ordered;}
const friendlyMultipleChoice = new Set(["daily-free", "lead-magnet", "diagnostic-30"]);
const eligible=unique.filter((row)=>(preset.difficulty!=="advanced"||row.difficulty>=3)&&(!friendlyMultipleChoice.has(presetArg)||row.response_type==="multiple_choice"));
const wanted=countOverride|| (preset.count==="all"?eligible.length:preset.count);
function examBalanced(rows){const buckets=new Map();for(const row of rows){const key=row.unit_id||"ไม่ระบุบท";if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(row);}const keys=[...buckets.keys()].sort(),ordered=[];for(const [unitIndex,key] of keys.entries()){const source=buckets.get(key),levels=[1,2,3,4,5].map((_,offset)=>1+((offset+unitIndex+seed)%5)),queue=[];for(let round=0;levels.some((level)=>round<source.filter((row)=>row.difficulty===level).length);round+=1){for(const level of levels){const row=source.filter((item)=>item.difficulty===level).sort((a,b)=>String(a.id).localeCompare(String(b.id)))[round];if(row)queue.push(row);}}buckets.set(key,queue);}for(let round=0;keys.some((key)=>round<buckets.get(key).length);round+=1){for(let offset=0;offset<keys.length;offset+=1){const key=keys[(offset+seed)%keys.length],row=buckets.get(key)[round];if(row)ordered.push(row);}}return ordered;}
function requireCount(rows, count, label) { const selected=examBalanced(rows).slice(0,count); if(selected.length<count)throw new Error(`${label}: need ${count}, found ${selected.length}`); return selected; }
function officialRows(examId){return eligible.filter((row)=>Array.isArray(row.exam_formats)&&row.exam_formats.includes(examId));}
function selectAlevel(){
 const rows=officialRows("alevel"), mc=rows.filter((row)=>row.response_type==="multiple_choice"&&row.choices?.length===5), numeric=rows.filter((row)=>row.response_type==="numeric");
 return [
  ...requireCount(mc.filter((row)=>row.exam_section==="properties"),14,"A-Level section 1 MC"),
  ...requireCount(numeric.filter((row)=>row.exam_section==="properties"),2,"A-Level section 1 numeric"),
  ...requireCount(mc.filter((row)=>row.exam_section==="chemical-change"),14,"A-Level section 2 MC"),
  ...requireCount(numeric.filter((row)=>row.exam_section==="chemical-change"),2,"A-Level section 2 numeric"),
  ...requireCount(mc.filter((row)=>row.exam_section==="lab-calculation"),2,"A-Level section 3 MC"),
  ...requireCount(numeric.filter((row)=>row.exam_section==="lab-calculation"),1,"A-Level section 3 numeric")
 ];
}
function selectNineSubject(){
 const exam=admissionBlueprints.exams.find((row)=>row.id==="nine_subject_chem");
 const rows=officialRows("nine_subject_chem").filter((row)=>row.response_type==="multiple_choice"&&row.choices?.length===5);
 return exam.categories.flatMap((category)=>requireCount(rows.filter((row)=>row.exam_category===category.id),category.mock_quota,`9 วิชาสามัญ ${category.id}`));
}
const bank=!countOverride&&presetArg==="alevel-official-shape"
 ? selectAlevel()
 : !countOverride&&presetArg==="nine-subject-official-shape"
  ? selectNineSubject()
  : presetArg==="alevel-official-shape"||presetArg==="nine-subject-official-shape"
   ? balanced(officialRows(trackArg)).slice(0,Math.min(wanted,officialRows(trackArg).length))
   : balanced(eligible).slice(0,Math.min(wanted,eligible.length));
if(!bank.length)throw new Error("no questions selected for "+unitArg+"/"+presetArg);
const sectionMatches = [...lessonMarkdown.matchAll(/^##\s+(.+)$/gm)];
const sections = sectionMatches.map((match, index) => {
  const start = (match.index ?? 0) + match[0].length;
  const end = sectionMatches[index + 1]?.index ?? lessonMarkdown.length;
  return { title: match[1].trim(), body: lessonMarkdown.slice(start, end).trim() };
});
if (!sections.length) throw new Error(`expected lesson sections, found ${sections.length}`);

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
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

function localImage(relative) {
  const clean = String(relative).replace(/^\/images\//, "images/");
  return pathToFileURL(path.join(ROOT, "public", clean)).href;
}

function renderMarkdown(text) {
  const withImages = String(text ?? "").replace(/!\[([^\]]*)\]\((\/images\/[^)]+)\)/g, (_, alt, src) =>
    `<figure class="lesson-figure"><img src="${localImage(src)}" alt="${esc(alt)}"><figcaption>${esc(alt)}</figcaption></figure>`);
  const protectedMath = protectMath(withImages);
  let html = marked.parse(protectedMath.source, { gfm: true, breaks: false });
  protectedMath.replacements.forEach((replacement, index) => {
    html = html.replaceAll(`@@CHEMMATH${index}@@`, replacement);
  });
  return html;
}

function renderInline(text) {
  const protectedMath = protectMath(String(text ?? ""));
  let html = marked.parseInline(protectedMath.source, { gfm: true });
  protectedMath.replacements.forEach((replacement, index) => {
    html = html.replaceAll(`@@CHEMMATH${index}@@`, replacement);
  });
  return html;
}

function formatSolution(text) {
  return String(text ?? "")
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, math) => `$$\n${math.trim()}\n$$`)
    .replace(/[ \t]+(?=(?:ดังนั้น|เพราะ|จึง|ตรวจ|เกณฑ์ตรวจคำตอบ|ขั้นที่\s*\d+))/g, "\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function shouldShowAnswer(question) {
  if (!question.answer) return false;
  if (question.response_type === "numeric") return true;
  const answer = String(question.answer.value ?? "").trim();
  return Boolean(answer) && !String(question.explanation ?? "").trim().startsWith(answer);
}

function choices(question) {
  if (!Array.isArray(question.choices) || !question.choices.length) return "";
  return `<ol class="choices">${question.choices.map((choice, index) => `<li><b>${labels[index]}</b><span>${renderInline(choice)}</span></li>`).join("")}</ol>`;
}

function writingLines(count) {
  return `<div class="writing-lines">${Array.from({ length: count }, () => "<i></i>").join("")}</div>`;
}

function solution(question) {
  const isChoice = question.response_type === "multiple_choice";
  const heading = isChoice ? `ตอบ ${labels[question.correct_index] ?? "-"}` : question.response_type === "numeric" ? "คำตอบ" : "แนวคำตอบ";
  const answer = !isChoice && question.answer
    ? `<div class="answer-value"><small>คำตอบสรุป</small>${renderMarkdown(`${question.answer.value}${question.answer.unit ? ` ${question.answer.unit}` : ""}`)}</div>`
    : "";
  const answerText = String(question.answer?.value ?? "").trim();
  let explanationText = formatSolution(question.explanation);
  if (answerText && explanationText.startsWith(answerText)) {
    explanationText = explanationText.slice(answerText.length).trim();
  }
  const guide = guideForQuestion(question);
  const misconception = question.misconception
    ? `<aside class="teacher-note"><b>จุดหลอก/ความเข้าใจผิด</b><span>${renderInline(question.misconception)}</span></aside>`
    : "";
  return `<div class="solution"><h3>${heading}</h3>${answer}<div class="solution-reason"><b>หลักที่ใช้</b>${renderMarkdown(explanationText)}</div>${misconception}<div class="repair-note"><b>เส้นทางตรวจ</b><span>${renderInline(guide.route)}</span><b>ตรวจคำตอบ</b><span>${renderInline(guide.check)}</span></div></div>`;
}

function questionBlock(question, tutor, compact = false) {
  const prompt = compact ? "เลือกคำตอบและเขียนเหตุผลสั้น ๆ" : "พื้นที่วางแผน แสดงวิธีทำ และตรวจหน่วย";
  const lineCount = compact ? 4 : 12;
  return `<section class="question ${compact ? "compact" : "long"}">
    <header><b>${question.id}</b><span>${esc(question.subtopic)} · ระดับ ${question.difficulty}</span></header>
    <div class="stem">${renderMarkdown(question.stem)}</div>
    ${choices(question)}
    <div class="response ${tutor ? "tutor" : "student"}">
      <small>${tutor ? "เฉลยและแนวตรวจ" : prompt}</small>
      ${tutor ? solution(question) : writingLines(lineCount)}
    </div>
  </section>`;
}

function cover(edition) {
  return `<section class="page cover">
    <div class="cover-top"><span>CHEM <strong>P'M</strong></span><em>CHAPTER ${config.chapter} · ${esc(config.productLabel).toUpperCase()}</em></div>
    <div class="cover-copy">
      <p>${config.title}</p>
      <h1>${config.headline}<br><span>${config.accent}</span></h1>
      <h2>${preset.lessons ? `${sections.length} บทเรียน · ` : ""}${bank.length} โจทย์ต้นฉบับพร้อมแนวตรวจ</h2>
    </div>
    <div class="cover-visual"><img src="${localImage(config.coverImage)}" alt="${esc(config.shortTitle)}"></div>
    ${config.coverFormula ? `<div class="cover-formula">${renderInline(config.coverFormula)}</div>` : ""}
    <div class="cover-path"><b>เข้าใจแกน</b><span>→</span><b>เห็นความสัมพันธ์</b><span>→</span><b>ลงมือทำ</b><span>→</span><b>ซ่อมจุดพลาด</b></div>
    <div class="cover-bottom"><span>${edition}</span><span>ฉบับตรวจคุณภาพ · สิงหาคม 2026</span></div>
  </section>`;
}

function mapPage() {
  const responseCounts = Object.fromEntries(["multiple_choice", "numeric", "short_answer", "written_solution"].map((type) => [type, bank.filter((question) => question.response_type === type).length]));
  const subtopicCount = new Set(bank.map((question) => question.blueprint_subtopic_id || question.subtopic)).size;
  return `<section class="map-page">
    <h2>เส้นทางเรียนทั้งบท</h2>
    <p>ใช้แผนนี้เป็นสารบัญและเช็กลิสต์: อ่านภาพรวมก่อน แล้วทำโจทย์ตามระดับโดยบันทึกจุดพลาดท้ายเล่ม</p>
    <ol>${sections.map((section, index) => `<li><b>${String(index + 1).padStart(2, "0")}</b><span>${esc(section.title.replace(/^\d+\.\s*/, ""))}</span></li>`).join("")}</ol>
    <div class="coverage-line"><b>${bank.length} โจทย์ต้นฉบับ</b><span>${subtopicCount} หัวข้อย่อย · ระดับ 1-5 · ปรนัย ${responseCounts.multiple_choice} · ตัวเลข ${responseCounts.numeric} · คำตอบสั้น ${responseCounts.short_answer} · อธิบาย ${responseCounts.written_solution}</span></div>
    <aside><b>หลักคิดประจำบท</b><span>${config.mapPrinciple}</span></aside>
  </section>`;
}

function lessonPage(section, index, tutor) {
  const guide = subtopicGuides[sectionGuideKeys[index]] || defaultGuide;
  return `<section class="lesson-page">
    <div class="lesson-title"><b>${String(index + 1).padStart(2, "0")}</b><div><small>LESSON NOTE</small><h2>${esc(section.title.replace(/^\d+\.\s*/, ""))}</h2></div></div>
    <div class="lesson-body">${renderMarkdown(section.body)}</div>
    <div class="lesson-note"><div><b>เส้นทางทำโจทย์</b><span>${renderInline(guide.route)}</span></div><div><b>${tutor ? "คำถามชวนตรวจ" : "ก่อนข้ามหน้า"}</b><span>${tutor ? `ให้ผู้เรียนอธิบายว่า: ${renderInline(guide.check)}` : renderInline(guide.check)}</span></div></div>
  </section>`;
}

function errorLog(tutor) {
  const examples = [];
  const seenSkills = new Set();
  for (const question of bank) {
    const skill = question.blueprint_subtopic_id || question.subtopic || question.id;
    if (!question.misconception || seenSkills.has(skill)) continue;
    seenSkills.add(skill);
    const repair = question.response_type === "multiple_choice"
      ? `ทำข้อ ${question.id} ใหม่ แล้วขีดข้อมูลที่ใช้ตัดตัวลวงทีละตัวเลือก`
      : question.response_type === "numeric"
        ? `ทำข้อ ${question.id} ใหม่ โดยเขียนสมการและหน่วยทุกบรรทัด แล้วตรวจขนาดคำตอบ`
        : `ทำข้อ ${question.id} ใหม่เป็นสายเหตุผล 3 ขั้น: หลักฐาน → หลักเคมี → ข้อสรุป`;
    examples.push({ skill, misconception: question.misconception, repair });
    if (examples.length === 3) break;
  }
  const rows = Array.from({ length: 10 }, (_, index) => {
    const example = tutor ? examples[index] : null;
    return `<tr><td>${index + 1}</td><td>${example ? esc(example.skill) : ""}</td><td>${example ? renderInline(example.misconception) : ""}</td><td>${example ? esc(example.repair) : ""}</td></tr>`;
  }).join("");
  return `<section class="log-page"><h2>บันทึกข้อผิดพลาดเพื่อซ่อมครั้งถัดไป</h2><p>บันทึกให้ครบสามส่วน: ข้อหรือทักษะที่พลาด → แนวคิดที่ทำให้พลาด → การซ่อมที่ลงมือทำได้ทันที</p><table><thead><tr><th>#</th><th>ข้อ/ทักษะ</th><th>แนวคิดหรือขั้นที่พลาด</th><th>การซ่อมครั้งถัดไป</th></tr></thead><tbody>${rows}</tbody></table><aside><b>ก่อนจบบท</b><span>เลือก 3 ข้อที่เคยผิด ทำใหม่โดยไม่เปิดเฉลย แล้วอธิบายเหตุผลออกเสียงให้ครบทุกขั้น</span></aside></section>`;
}

function buildPageSpecs(tutor) {
  const specs = [{ kind: "cover", body: cover(tutor ? "คู่มือครูและแนวตรวจ" : "ฉบับนักเรียน") }];
  if(preset.lessons){
    specs.push({ kind: "interior", kicker: "CHAPTER MAP", title: "ภาพรวมก่อนเริ่ม", body: mapPage() });
    sections.forEach((section, index) => specs.push({ kind: "interior", kicker: `LESSON ${String(index + 1).padStart(2, "0")}`, title: config.title, body: lessonPage(section, index, tutor) }));
  }
  const multipleChoice = bank.filter((question) => question.response_type === "multiple_choice");
  for (let index = 0; index < multipleChoice.length; index += 2) {
    const pair = multipleChoice.slice(index, index + 2);
    specs.push({ kind: "interior", kicker: "PRACTICE · MULTIPLE CHOICE", title: `โจทย์ปรนัย ${index + 1}-${index + pair.length}`, body: `<div class="question-pair">${pair.map((question) => questionBlock(question, tutor, true)).join("")}</div>` });
  }
  const longQuestions = bank.filter((question) => question.response_type !== "multiple_choice");
  longQuestions.forEach((question, index) => specs.push({ kind: "interior", kicker: `PRACTICE · ${question.response_type.replaceAll("_", " ").toUpperCase()}`, title: `โจทย์อธิบายและคำนวณ ${index + 1}/${longQuestions.length}`, body: questionBlock(question, tutor, false) }));
  if (preset.lessons || bank.length >= 5) {
    specs.push({ kind: "interior", kicker: "REPAIR LOG", title: "รู้ว่าพลาดตรงไหน แล้วซ่อมให้ถูก", body: errorLog(tutor) });
  }
  return specs;
}

function shell(spec, pageNumber, total, edition) {
  if (spec.kind === "cover") return spec.body;
  return `<section class="page interior">
    <header class="paper-head"><div class="brand">CHEM <strong>P'M</strong></div><div><small>${spec.kicker}</small><b>${spec.title}</b></div><span>${edition}</span></header>
    <main>${spec.body}</main>
    <footer><span>CHEM P'M · ${config.shortTitle} · ${config.productLabel}</span><span>${pageNumber} / ${total}</span></footer>
  </section>`;
}

const fontRegular = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-Regular.ttf")).href;
const fontSemiBold = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-SemiBold.ttf")).href;
const fontBold = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-Bold.ttf")).href;
const fontExtraBold = pathToFileURL(path.join(ROOT, "public", "fonts", "sarabun", "Sarabun-ExtraBold.ttf")).href;
const css = `
@font-face{font-family:Sarabun;src:url("${fontRegular}");font-weight:400}@font-face{font-family:Sarabun;src:url("${fontSemiBold}");font-weight:600}@font-face{font-family:Sarabun;src:url("${fontBold}");font-weight:700}@font-face{font-family:Sarabun;src:url("${fontExtraBold}");font-weight:800}
:root{--ink:#202b33;--navy:#203b4d;--orange:#c86543;--ochre:#ddb75f;--page:#fffefa;--paper:#f5efe3;--wash:#f8f5ee;--note:#f3e5bd;--muted:#6d7478}@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#ddd;color:var(--ink);font-family:Sarabun,"Leelawadee UI",sans-serif;font-size:9.4pt;line-height:1.48}.page{position:relative;width:210mm;height:297mm;margin:0 auto;overflow:hidden;page-break-after:always;background:var(--page)}.interior{padding:13mm 15mm 16mm}.paper-head{height:17mm;display:grid;grid-template-columns:34mm 1fr 29mm;align-items:start;border-bottom:.45mm solid var(--navy);padding-bottom:4mm}.brand{font-size:13.5pt;color:var(--navy);font-weight:600;letter-spacing:.05em}.brand strong{color:var(--orange);font-weight:800}.paper-head>div:nth-child(2) small{display:block;color:var(--orange);font-size:7pt;font-weight:700;letter-spacing:.12em}.paper-head>div:nth-child(2) b{display:block;color:var(--navy);font-size:13pt}.paper-head>span{text-align:right;color:var(--muted);font-size:7.5pt}main{padding-top:5mm}footer{position:absolute;left:15mm;right:15mm;bottom:7mm;display:flex;justify-content:space-between;color:#8a9093;font-size:7pt}.katex{font-size:1em}.katex-display{margin:.25em 0}
.cover{padding:15mm;background:var(--paper)}.cover-top{display:flex;justify-content:space-between;color:var(--navy)}.cover-top span{font-size:16pt;font-weight:600;letter-spacing:.08em}.cover-top strong{color:var(--orange);font-weight:800}.cover-top em{font-style:normal;color:var(--muted);font-size:8pt;letter-spacing:.14em}.cover-copy{margin-top:31mm;width:170mm}.cover-copy p{color:var(--orange);font-weight:700;font-size:11pt}.cover-copy h1{margin:4mm 0 2mm;color:var(--navy);font-size:30pt;line-height:1.2}.cover-copy h1 span{color:var(--orange)}.cover-copy h2{margin:0;color:var(--muted);font-size:13pt;font-weight:600}.polymer-art{margin-top:14mm}.polymer-art svg{width:100%;height:68mm}.polymer-art path{fill:none;stroke:var(--navy);stroke-width:8}.polymer-art line{stroke:var(--orange);stroke-width:6}.polymer-art circle{fill:var(--ochre);stroke:var(--orange);stroke-width:3}.cover-path{display:flex;justify-content:center;gap:5mm;align-items:center;color:var(--muted);font-size:12pt}.cover-path b{color:var(--navy)}.cover-bottom{position:absolute;left:15mm;right:15mm;bottom:15mm;display:flex;justify-content:space-between;color:var(--muted);font-size:8pt}
.cover-visual{margin:9mm auto 4mm;height:69mm;display:flex;align-items:center;justify-content:center}.cover-visual img{width:100%;height:100%;object-fit:contain}.cover-formula{display:flex;justify-content:center;gap:7mm;margin:2mm auto 5mm;padding:3mm 4mm;background:var(--page);color:var(--navy);font-family:"Cambria Math","Times New Roman",serif}.map-page h2,.log-page h2{margin:0;color:var(--navy);font-size:22pt}.map-page>p,.log-page>p{color:var(--muted);max-width:155mm}.map-page ol{margin:7mm 0 5mm;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:3mm 9mm}.map-page li{display:grid;grid-template-columns:10mm 1fr;align-items:start}.map-page li b{color:var(--orange);font-size:14pt}.map-page li span{padding-top:1mm}.coverage-line{display:grid;grid-template-columns:38mm 1fr;gap:3mm;margin:4mm 0;padding:3mm 4mm;background:var(--wash)}.coverage-line b{color:var(--orange)}.map-page aside,.log-page aside{padding:4mm 5mm;background:var(--note)}.map-page aside b,.log-page aside b{display:block;color:var(--navy);margin-bottom:1mm}
.lesson-title{display:grid;grid-template-columns:14mm 1fr;gap:3mm;align-items:start}.lesson-title>b{color:var(--orange);font-size:27pt;line-height:1}.lesson-title small{color:var(--muted);font-size:7pt;letter-spacing:.13em}.lesson-title h2{margin:1mm 0 0;color:var(--navy);font-size:19pt;line-height:1.22}.lesson-body{margin-top:5mm;font-size:9.2pt}.lesson-body h3{margin:4mm 0 1.5mm;color:var(--navy);font-size:12pt}.lesson-body p{margin:1.6mm 0}.lesson-body ul,.lesson-body ol{margin:2mm 0;padding-left:6mm}.lesson-body table{width:100%;border-collapse:collapse;margin:3mm 0;font-size:8.4pt}.lesson-body th,.lesson-body td{padding:1.5mm 2mm;border-bottom:.2mm solid #cfc8bb;text-align:left}.lesson-body th{color:var(--navy);background:var(--wash)}.lesson-body blockquote{margin:3mm 0;padding:3mm 4mm;border-left:1mm solid var(--ochre);background:var(--wash)}.lesson-figure{margin:4mm auto;text-align:center}.lesson-figure img{display:block;max-width:100%;max-height:67mm;margin:auto}.lesson-figure figcaption{margin-top:1mm;color:var(--muted);font-size:7pt}.lesson-note{position:absolute;left:15mm;right:15mm;bottom:14mm;display:grid;grid-template-columns:1fr 1fr;gap:5mm;padding:3mm 4mm;background:var(--wash);color:var(--muted);font-size:8pt}.lesson-note b{display:block;margin-bottom:1mm;color:var(--navy)}
.question-pair{display:grid;gap:6mm}.question{position:relative}.question.compact{height:116mm}.question.long{height:232mm}.question>header{display:flex;align-items:baseline;gap:3mm}.question>header b{color:var(--orange);font-size:13pt}.question>header span{color:var(--muted);font-size:7.5pt}.stem p{margin:2mm 0}.choices{display:grid;grid-template-columns:1fr 1fr;gap:1mm 7mm;margin:2mm 0;padding:0;list-style:none}.choices li{display:flex;gap:2mm}.choices li b{color:var(--orange)}.response{position:absolute;left:0;right:0;bottom:0;padding:3mm 3.5mm}.compact .response{height:58mm}.long .response{height:174mm}.response.student{border-top:.25mm solid #8c8c86}.response.tutor{border-left:1mm solid var(--orange);background:var(--wash)}.response>small{display:block;color:var(--muted);font-size:7pt}.writing-lines{display:grid;gap:6mm;margin-top:5mm}.writing-lines i{border-bottom:.2mm solid #c7c3ba}.solution{font-size:8.2pt}.solution h3{margin:1mm 0;color:var(--orange);font-size:11pt}.solution p{margin:1mm 0}.solution .katex-display{padding:1mm 0;background:#efe7d9}.answer-value{margin:1mm 0 2mm;padding:1.5mm 2mm;background:var(--page)}.answer-value small{display:block;color:var(--muted);font-size:6.8pt}.answer-value p{margin:0;color:var(--orange);font-weight:700}.solution-reason>b{display:block;color:var(--navy);font-size:7pt}.teacher-note{display:grid;grid-template-columns:31mm 1fr;gap:2mm;margin-top:2mm;padding:1.7mm 2.5mm;background:var(--note)}.teacher-note b{color:var(--navy)}.repair-note{display:grid;grid-template-columns:21mm 1fr 21mm 1fr;gap:2mm;margin-top:2mm;padding-top:1.5mm;border-top:.2mm solid #c8c1b5}.repair-note b{color:var(--navy)}
.log-page table{width:100%;border-collapse:collapse;margin-top:6mm}.log-page th,.log-page td{height:15mm;padding:2mm;border-bottom:.2mm solid #bdb8af;text-align:left;vertical-align:top}.log-page th{height:auto;color:var(--navy);background:var(--wash)}.log-page th:first-child,.log-page td:first-child{width:8mm;text-align:center}.log-page aside{margin-top:7mm}
`;

async function buildEdition(tutor) {
  const edition = tutor ? "คู่มือครู" : "ฉบับนักเรียน";
  const specs = buildPageSpecs(tutor);
  const pages = specs.map((spec, index) => shell(spec, index + 1, specs.length, edition)).join("");
  const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>CHEM P'M ${config.shortTitle} ${config.productLabel}</title><link rel="stylesheet" href="${pathToFileURL(path.join(ROOT, "node_modules", "katex", "dist", "katex.min.css")).href}"><style>${css}</style></head><body>${pages}</body></html>`;
  const suffix = tutor ? "Tutor" : "Student";
  const htmlPath = path.join(TMP, `CHEM-PM-${config.fileSlug}-${config.productSlug}-${suffix}.html`);
  const pdfPath = path.join(OUT, `CHEM-PM-${config.fileSlug}-${config.productSlug}-${suffix}.pdf`);
  fs.writeFileSync(htmlPath, html, "utf8");
  const bundledChrome = path.join(process.env.USERPROFILE || "", ".cache", "puppeteer", "chrome", "win64-150.0.7871.24", "chrome-win64", "chrome.exe");
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: fs.existsSync(bundledChrome) ? bundledChrome : undefined,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
    timeout: 120000,
    protocolTimeout: 120000
  });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(120000);
    page.setDefaultNavigationTimeout(120000);
    console.error(`[build] loading ${suffix} HTML`);
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load", timeout: 120000 });
    console.error(`[build] waiting for ${suffix} fonts`);
    await page.evaluate(() => document.fonts.ready);
    console.error(`[build] printing ${suffix} PDF`);
    await page.pdf({ path: pdfPath, printBackground: true, preferCSSPageSize: true, timeout: 120000 });
    console.error(`[build] wrote ${suffix} PDF`);
  } finally {
    await browser.close();
  }
  return { edition, pages: specs.length, pdfPath };
}

const results = [];
if (!dryRun) {
  results.push(await buildEdition(false));
  results.push(await buildEdition(true));
}
console.log(JSON.stringify({
  scope: trackArg ? { type: "track", id: trackArg, units: [...scopeUnitIds] } : { type: "unit", id: unitArg },
  preset: presetArg,
  questions: bank.length,
  response_types: Object.fromEntries([...new Set(bank.map((row) => row.response_type))].sort().map((type) => [type, bank.filter((row) => row.response_type === type).length])),
  choice_counts: Object.fromEntries([...new Set(bank.filter((row)=>row.response_type==="multiple_choice").map((row)=>row.choices?.length??0))].sort().map((count)=>[count,bank.filter((row)=>row.response_type==="multiple_choice"&&(row.choices?.length??0)===count).length])),
  coverage: {
    units: [...new Set(bank.map((row) => row.unit_id).filter(Boolean))],
    subtopics: [...new Set(bank.map((row) => row.blueprint_subtopic_id || row.subtopic).filter(Boolean))],
    difficulties: [...new Set(bank.map((row) => row.difficulty))].sort(),
    exam_sections: Object.fromEntries([...new Set(bank.map((row)=>row.exam_section).filter(Boolean))].sort().map((section)=>[section,bank.filter((row)=>row.exam_section===section).length])),
    exam_categories: Object.fromEntries([...new Set(bank.map((row)=>row.exam_category).filter(Boolean))].sort().map((category)=>[category,bank.filter((row)=>row.exam_category===category).length]))
  },
  available: unique.length,
  sections: preset.lessons ? sections.length : 0,
  dry_run: dryRun,
  results
}, null, 2));
