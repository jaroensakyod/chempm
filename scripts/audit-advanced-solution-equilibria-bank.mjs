import fs from "node:fs";
import path from "node:path";

const ROOT=path.resolve(import.meta.dirname,"..");
const INTAKE=path.join(ROOT,"content","intake");
const REPORT=path.join(ROOT,"content","unified","advanced-solution-equilibria-bank-audit.json");
const blueprint=JSON.parse(fs.readFileSync(path.join(ROOT,"content","unified","question-blueprints","advanced-solution-equilibria.json"),"utf8"));
const files=fs.readdirSync(INTAKE).filter(name=>/^2026-08-05-advanced-solution-equilibria-b\d+\.intake\.json$/.test(name)).sort();
const batches=files.map(file=>JSON.parse(fs.readFileSync(path.join(INTAKE,file),"utf8")));
const rows=batches.flatMap(batch=>batch.questions);
const errors=[];
const product=values=>values.reduce((a,b)=>a*b,1);

function recompute(v){
  switch(v.kind){
    case "ksp_from_s":return product(v.coefficients.map((c,i)=>(c*v.solubility)**v.powers[i]));
    case "s_from_reduced_ksp":return (v.ksp/v.factor)**(1/v.degree);
    case "common_ion_s":return v.ksp/v.common_concentration**v.common_power;
    case "ion_product":return product(v.concentrations.map((c,i)=>c**v.powers[i]));
    case "selective_threshold":return v.ksp/(v.initial_metal*v.residual_fraction);
    case "metal_from_hydroxide_ksp":return v.ksp/v.hydroxide**v.hydroxide_power;
    case "hydroxide_onset_ph":{const oh=(v.ksp/v.metal_concentration)**(1/v.hydroxide_power);return v.pkw+Math.log10(oh);}
    case "free_metal_complex":return v.total_metal/(1+v.kf*v.ligand**v.ligand_power);
    case "constant_product":return v.ksp*v.kf;
    case "conditional_kf":return v.alpha*v.kf;
    case "approximation_percent":return 100*v.solubility/v.background;
    case "coupled_solubility":return Math.sqrt(v.overall_k*v.ligand**v.ligand_power);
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
  if(batch.batch?.source?.kind!=="original")errors.push(`${files[i]}: source not original`);
  if(batch.batch?.source?.commercial_use_confirmed!==true)errors.push(`${files[i]}: rights missing`);
}

let numericRecomputed=0;
for(const q of rows){
  if(q.unit_id!=="advanced-solution-equilibria")errors.push(`${q.id}: wrong unit`);
  if(q.topic!=="สมดุลสารละลายขั้นสูง")errors.push(`${q.id}: wrong topic`);
  if(q.review?.chemistry_status!=="approved")errors.push(`${q.id}: chemistry not approved`);
  if((q.explanation??"").length<80)errors.push(`${q.id}: explanation too short`);
  if((q.misconception??"").length<45)errors.push(`${q.id}: misconception too short`);
  if(q.response_type==="multiple_choice"){
    if(!Array.isArray(q.choices)||q.choices.length!==4)errors.push(`${q.id}: invalid choices`);
    if(!Number.isInteger(q.correct_index)||q.correct_index<0||q.correct_index>3)errors.push(`${q.id}: invalid correct index`);
  }
  if(q.response_type==="numeric"){
    numericRecomputed+=1;
    const actual=recompute(q.verification),expected=Number(q.answer?.value),tol=Math.max(Number(q.answer?.tolerance??0),Math.abs(expected)*0.008,1e-30);
    if(Math.abs(actual-expected)>tol)errors.push(`${q.id}: recomputed ${actual} != ${expected}`);
  }
  if(["short_answer","written_solution"].includes(q.response_type)&&String(q.answer?.value??"").length<120)errors.push(`${q.id}: constructed answer too short`);
}

const report={schema_version:1,generated_at:new Date().toISOString(),pass:errors.length===0,summary:{batches:files.length,questions:rows.length,subtopics:Object.keys(subtopics).length,numeric_recomputed:numericRecomputed,response_types:response,difficulty_levels:difficulty,commercial_rights_confirmed:batches.every(b=>b.batch?.source?.commercial_use_confirmed===true)},errors};
fs.writeFileSync(REPORT,`${JSON.stringify(report,null,2)}\n`,"utf8");
console.log(JSON.stringify(report.summary,null,2));
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Advanced Solution Equilibria question bank audit passed");
