import fs from "node:fs";
import path from "node:path";
import katex from "katex";

const ROOT=path.resolve(import.meta.dirname,".."),INTAKE=path.join(ROOT,"content","intake"),QUESTIONS=path.join(ROOT,"content","questions");
const expected={"lab-basics":10,"atomic-structure":21,"periodic-table":60,"chemical-bonding":60,"mole-stoichiometry":55,gases:39,solutions:57,"solids-liquids":40,"organic-chemistry":30};
const target={"lab-basics":80,"atomic-structure":120,"periodic-table":120,"chemical-bonding":120,"mole-stoichiometry":120,gases:100,solutions:120,"solids-liquids":100,"organic-chemistry":150};
const normalize=(s)=>s.toLowerCase().replace(/\$+/g,"").replace(/\\[a-z]+/g," ").replace(/[^a-z0-9ก-๙]+/g," ").trim().replace(/\s+/g," ");
const errors=[],warnings=[],units={};
function checkMath(text,where){if(typeof text!=="string")return;if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text))errors.push(`${where}: control character`);if(/\t(?=imes|ext|heta|o\b)/.test(text))errors.push(`${where}: escaped LaTeX became a tab`);if((text.match(/\$/g)??[]).length%2)errors.push(`${where}: unmatched $`);const re=/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;let m;while((m=re.exec(text))){const expression=m[1]??m[2];if(/(^|[^\\])\b(mathrm|dfrac|frac|sqrt|times|Delta|lambda|rho|theta)(?=\s*[{(]|\b)/.test(expression))errors.push(`${where}: likely missing LaTeX backslash`);try{katex.renderToString(expression,{throwOnError:true,strict:"ignore"});}catch(e){errors.push(`${where}: invalid KaTeX ${e.message}`);}}}
const allIntake=fs.readdirSync(INTAKE).filter(f=>f.endsWith(".intake.json")).map(f=>[f,JSON.parse(fs.readFileSync(path.join(INTAKE,f),"utf8"))]);
const main=[];for(const file of fs.readdirSync(QUESTIONS).filter(f=>f.endsWith(".json"))){for(const q of JSON.parse(fs.readFileSync(path.join(QUESTIONS,file),"utf8")))main.push({...q,_file:file});}
const mainCounts={};for(const q of main){for(const [unit] of Object.entries(expected)){const topics={"lab-basics":"ทักษะพื้นฐานปฏิบัติการเคมี","atomic-structure":"โครงสร้างอะตอม","periodic-table":"ตารางธาตุและสมบัติของธาตุ","chemical-bonding":"พันธะเคมี","mole-stoichiometry":"โมลและปริมาณสารสัมพันธ์",gases:"แก๊สและสมบัติของแก๊ส",solutions:"สารละลาย","solids-liquids":"ของแข็งและของเหลว","organic-chemistry":"เคมีอินทรีย์"};if(q.topic===topics[unit])mainCounts[unit]=(mainCounts[unit]??0)+1;}}
for(const [unit,count] of Object.entries(expected)){
 const selected=allIntake.filter(([,p])=>p.batch?.id===`2026-08-03-${unit}-foundation-supplement`);if(selected.length!==1){errors.push(`${unit}: expected one supplement batch, found ${selected.length}`);continue;}
 const [file,payload]=selected[0],qs=payload.questions??[];if(qs.length!==count)errors.push(`${unit}: expected ${count}, found ${qs.length}`);
 const stems=new Set(),ids=new Set(),types={},levels={},subtopics=new Set();
 for(const [i,q] of qs.entries()){
  const where=`${file}[${i}]`;const stem=normalize(q.stem);if(stems.has(stem))errors.push(`${where}: normalized duplicate stem`);stems.add(stem);if(ids.has(q.id))errors.push(`${where}: duplicate id`);ids.add(q.id);subtopics.add(q.blueprint_subtopic_id);types[q.response_type]=(types[q.response_type]??0)+1;levels[q.difficulty]=(levels[q.difficulty]??0)+1;
  if(q.explanation?.trim().length<30)errors.push(`${where}: explanation too short`);if(q.misconception?.trim().length<15)errors.push(`${where}: misconception too short`);if(q.ai_review?.status!=="passed_first_review")errors.push(`${where}: AI review missing`);
  if(q.response_type==="multiple_choice"){if(q.choices?.length!==4||new Set(q.choices).size!==4)errors.push(`${where}: choices not four unique`);if(!Number.isInteger(q.correct_index)||q.correct_index<0||q.correct_index>3)errors.push(`${where}: correct index`);}
  if(q.response_type==="numeric"&&(!Number.isFinite(q.answer?.value)||!(q.answer?.tolerance>=0)))errors.push(`${where}: numeric answer invalid`);
  for(const [part,text] of [["stem",q.stem],["explanation",q.explanation],["misconception",q.misconception],...(q.choices??[]).map((x,j)=>[`choice${j}`,x])])checkMath(text,`${where}.${part}`);
 }
 const mainStems=new Set(main.filter(q=>({"lab-basics":"ทักษะพื้นฐานปฏิบัติการเคมี","atomic-structure":"โครงสร้างอะตอม","periodic-table":"ตารางธาตุและสมบัติของธาตุ","chemical-bonding":"พันธะเคมี","mole-stoichiometry":"โมลและปริมาณสารสัมพันธ์",gases:"แก๊สและสมบัติของแก๊ส",solutions:"สารละลาย","solids-liquids":"ของแข็งและของเหลว","organic-chemistry":"เคมีอินทรีย์"})[unit]===q.topic).map(q=>normalize(q.stem)));
 const overlaps=[...stems].filter(s=>mainStems.has(s));if(overlaps.length)errors.push(`${unit}: ${overlaps.length} exact overlaps with main bank`);
 const intakeTotal=allIntake.flatMap(([,p])=>p.questions??[]).filter(q=>q.unit_id===unit).length,pipeline=(mainCounts[unit]??0)+intakeTotal;if(pipeline<target[unit])errors.push(`${unit}: pipeline ${pipeline}<target ${target[unit]}`);
 if(unit==="organic-chemistry"&&subtopics.size<20)errors.push(`${unit}: only ${subtopics.size} supplement subtopics`);
 units[unit]={supplement:qs.length,main:mainCounts[unit]??0,all_intake:intakeTotal,pipeline,target:target[unit],response_types:types,difficulty:levels,subtopics:subtopics.size,exact_main_overlaps:overlaps.length};
}
const report={created_at:"2026-08-03",supplement_questions:Object.values(expected).reduce((a,b)=>a+b,0),units,warnings,errors};
fs.writeFileSync(path.join(ROOT,"content","unified","foundation-supplement-review-report.json"),JSON.stringify(report,null,2)+"\n","utf8");
console.log(JSON.stringify(report,null,2));if(errors.length)process.exit(1);console.log("foundation supplement QA passed");
