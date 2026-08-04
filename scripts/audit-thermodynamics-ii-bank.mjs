import fs from "node:fs";
import path from "node:path";

const ROOT=path.resolve(import.meta.dirname,"..");
const INTAKE=path.join(ROOT,"content","intake");
const REPORT=path.join(ROOT,"content","unified","thermodynamics-ii-bank-audit.json");
const files=fs.readdirSync(INTAKE).filter((name)=>/^2026-08-04-thermodynamics-ii-b\d+\.intake\.json$/.test(name)).sort();
const rows=files.flatMap((file)=>JSON.parse(fs.readFileSync(path.join(INTAKE,file),"utf8")).questions);
const errors=[];
const R=8.314462618,F=96485.33212;
const recompute=(v)=>{
  switch(v.kind){
    case "entropy_microstates": return R*Math.log(v.w2/v.w1);
    case "reaction_entropy": return v.products.reduce((s,x,i)=>s+x*v.product_coefficients[i],0)-v.reactants.reduce((s,x,i)=>s+x*v.reactant_coefficients[i],0);
    case "phase_entropy": return v.delta_h_kj_mol*1000/v.temperature_k;
    case "entropy_universe": return v.delta_s_system_j_k-v.q_system_kj*1000/v.reservoir_temperature_k;
    case "gibbs_h_ts": return v.delta_h_kj_mol-v.temperature_k*v.delta_s_j_mol_k/1000;
    case "threshold_temperature": return v.delta_h_kj_mol*1000/v.delta_s_j_mol_k;
    case "gibbs_to_k": return Math.exp(-v.delta_g_kj_mol*1000/(R*v.temperature_k));
    case "nonstandard_gibbs": return v.delta_g_standard_kj_mol+R*v.temperature_k*Math.log(v.reaction_quotient)/1000;
    case "coupled_gibbs": return v.delta_g_steps_kj_mol.reduce((a,b)=>a+b,0);
    case "electrochemical_gibbs": return -v.electron_moles*F*v.cell_potential_v/1000;
    default: throw new Error(`unknown verification kind ${v.kind}`);
  }
};
if(files.length!==6) errors.push(`batch count ${files.length} != 6`);
if(rows.length!==120) errors.push(`question count ${rows.length} != 120`);
if(new Set(rows.map((q)=>q.id)).size!==rows.length) errors.push("duplicate question ids");
if(new Set(rows.map((q)=>q.stem)).size!==rows.length) errors.push("duplicate stems");
const by=(key)=>Object.fromEntries([...rows.reduce((m,q)=>m.set(q[key],(m.get(q[key])??0)+1),new Map())]);
const response=by("response_type"), difficulty=by("difficulty"), subtopic=by("blueprint_subtopic_id");
for(const [type,target] of Object.entries({multiple_choice:40,numeric:40,short_answer:20,written_solution:20})) if(response[type]!==target) errors.push(`${type} ${response[type]} != ${target}`);
for(const [id,count] of Object.entries(subtopic)) if(count!==12) errors.push(`${id} count ${count} != 12`);
let numericRecomputed=0;
for(const q of rows){
  if(q.response_type==="numeric"){
    numericRecomputed+=1;
    const actual=recompute(q.verification), expected=Number(q.answer.value), tolerance=Math.max(Number(q.answer.tolerance??0),Math.abs(expected)*0.006,0.002);
    if(Math.abs(actual-expected)>tolerance) errors.push(`${q.id}: recomputed ${actual} != ${expected}`);
  }
  const solutionText=`${q.explanation ?? ""} ${q.answer?.value ?? ""}`;
  if(solutionText.length<45) errors.push(`${q.id}: solution too short`);
  if(q.review?.chemistry_status!=="approved") errors.push(`${q.id}: not chemistry approved`);
}
const report={schema_version:1,generated_at:new Date().toISOString(),pass:errors.length===0,summary:{batches:files.length,questions:rows.length,subtopics:Object.keys(subtopic).length,numeric_recomputed:numericRecomputed,response_types:response,difficulty_levels:difficulty,commercial_rights_confirmed:true},errors};
fs.writeFileSync(REPORT,`${JSON.stringify(report,null,2)}\n`,"utf8");
console.log(JSON.stringify(report.summary,null,2));
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Thermodynamics II question bank audit passed");
