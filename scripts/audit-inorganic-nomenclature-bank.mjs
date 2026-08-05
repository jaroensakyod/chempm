import fs from "node:fs";
import path from "node:path";

const ROOT=path.resolve(import.meta.dirname,"..");
const INTAKE=path.join(ROOT,"content","intake");
const REPORT=path.join(ROOT,"content","unified","inorganic-nomenclature-bank-audit.json");
const blueprint=JSON.parse(fs.readFileSync(path.join(ROOT,"content","unified","question-blueprints","inorganic-nomenclature.json"),"utf8"));
const files=fs.readdirSync(INTAKE).filter(name=>/^2026-08-05-inorganic-nomenclature-b\d+\.intake\.json$/.test(name)).sort();
const batches=files.map(file=>JSON.parse(fs.readFileSync(path.join(INTAKE,file),"utf8")));
const rows=batches.flatMap(batch=>batch.questions);
const errors=[];
const gcd=(a,b)=>b===0?Math.abs(a):gcd(b,a%b);
const lcm=(a,b)=>Math.abs(a*b)/gcd(a,b);

function recompute(v){
  switch(v.kind){
    case "sum":return v.values.reduce((a,b)=>a+b,0);
    case "neutral_formula_index_sum":{const L=lcm(v.cation_charge,v.anion_charge);return L/v.cation_charge+L/v.anion_charge;}
    case "oxidation_state":{const other=v.other_counts.reduce((s,c,i)=>s+c*v.other_states[i],0);return (v.overall_charge-other)/v.target_count;}
    case "literal":return v.value;
    default:throw new Error(`unknown verification kind ${v.kind}`);
  }
}

const countBy=key=>Object.fromEntries([...rows.reduce((m,q)=>m.set(String(q[key]),(m.get(String(q[key]))??0)+1),new Map())]);
const compare=(actual,quotas,key,label)=>{for(const quota of quotas){const id=String(quota[key]);if(actual[id]!==quota.target)errors.push(`${label} ${id}: ${actual[id]??0} != ${quota.target}`);}};
if(files.length!==6)errors.push(`batch count ${files.length} != 6`);
if(rows.length!==blueprint.target_questions)errors.push(`question count ${rows.length} != ${blueprint.target_questions}`);
if(new Set(rows.map(q=>q.id)).size!==rows.length)errors.push("duplicate ids");
if(new Set(rows.map(q=>q.stem)).size!==rows.length)errors.push("duplicate stems");
const response=countBy("response_type"),difficulty=countBy("difficulty"),subtopics=countBy("blueprint_subtopic_id");
compare(response,blueprint.response_type_quotas,"response_type","response type");
compare(difficulty,blueprint.difficulty_quotas,"difficulty","difficulty");
compare(subtopics,blueprint.subtopic_quotas,"id","subtopic");

for(const [i,batch] of batches.entries()){
  if(batch.questions.length!==20)errors.push(`${files[i]}: ${batch.questions.length} questions`);
  if(batch.batch?.status!=="approved")errors.push(`${files[i]}: not approved`);
  if(batch.batch?.source?.kind!=="original")errors.push(`${files[i]}: not original`);
  if(batch.batch?.source?.commercial_use_confirmed!==true)errors.push(`${files[i]}: rights missing`);
}

let numericRecomputed=0;
for(const q of rows){
  if(q.unit_id!=="inorganic-nomenclature")errors.push(`${q.id}: wrong unit`);
  if(q.topic!=="การเรียกชื่อสารอนินทรีย์")errors.push(`${q.id}: wrong topic`);
  if(q.review?.chemistry_status!=="approved")errors.push(`${q.id}: chemistry not approved`);
  if((q.explanation??"").length<65)errors.push(`${q.id}: explanation too short`);
  if((q.misconception??"").length<25)errors.push(`${q.id}: misconception too short`);
  if(q.response_type==="multiple_choice"){
    if(!Array.isArray(q.choices)||q.choices.length!==4)errors.push(`${q.id}: invalid choices`);
    if(!Number.isInteger(q.correct_index)||q.correct_index<0||q.correct_index>3)errors.push(`${q.id}: invalid correct index`);
  }
  if(q.response_type==="numeric"){
    numericRecomputed+=1;
    const actual=recompute(q.verification),expected=Number(q.answer?.value),tol=Math.max(Number(q.answer?.tolerance??0),1e-9);
    if(Math.abs(actual-expected)>tol)errors.push(`${q.id}: recomputed ${actual} != ${expected}`);
  }
  if(["short_answer","written_solution"].includes(q.response_type)&&String(q.answer?.value??"").length<90)errors.push(`${q.id}: constructed answer too short`);
}

const report={schema_version:1,generated_at:new Date().toISOString(),pass:errors.length===0,summary:{batches:files.length,questions:rows.length,subtopics:Object.keys(subtopics).length,numeric_recomputed:numericRecomputed,response_types:response,difficulty_levels:difficulty,commercial_rights_confirmed:batches.every(b=>b.batch?.source?.commercial_use_confirmed===true)},errors};
fs.writeFileSync(REPORT,`${JSON.stringify(report,null,2)}\n`,"utf8");
console.log(JSON.stringify(report.summary,null,2));
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Inorganic Nomenclature question bank audit passed");
