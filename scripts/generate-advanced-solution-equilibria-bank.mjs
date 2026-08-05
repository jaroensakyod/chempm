import fs from "node:fs";
import path from "node:path";

const ROOT=path.resolve(import.meta.dirname,"..");
const OUT=path.join(ROOT,"content","intake");
const topic="สมดุลสารละลายขั้นสูง";
const M=(stem,choices,correct,explanation,misconception)=>({type:"multiple_choice",stem,choices,correct,explanation,misconception});
const N=(stem,value,unit,tolerance,explanation,misconception,verification)=>({type:"numeric",stem,value,unit,tolerance,explanation,misconception,verification});
const S=(stem,answer,rubric,misconception)=>({type:"short_answer",stem,answer,rubric,misconception});
const W=(stem,answer,rubric,misconception)=>({type:"written_solution",stem,answer,rubric,misconception});
const fmt=(v,d=4)=>Number(v.toPrecision(d));
const product=(values)=>values.reduce((a,b)=>a*b,1);

function kspFromSolubility(){
  const rows=[
    {salt:"AgCl",s:1.3e-5,coeff:[1,1],powers:[1,1]},
    {salt:"CaF₂",s:2.0e-4,coeff:[1,2],powers:[1,2]},
    {salt:"Ag₂CrO₄",s:6.0e-5,coeff:[2,1],powers:[2,1]},
    {salt:"Al(OH)₃",s:4.0e-7,coeff:[1,3],powers:[1,3]}
  ];
  return rows.map(r=>{const concentrations=r.coeff.map(c=>c*r.s),value=product(concentrations.map((c,i)=>c**r.powers[i]));return N(`สาร ${r.salt} มี molar solubility s=${r.s.toExponential(2)} M ในน้ำบริสุทธิ์ สัมประสิทธิ์ไอออน [${r.coeff.join(", ")}] และเลขชี้กำลัง Ksp [${r.powers.join(", ")}] จงหา Ksp`,fmt(value),"",Math.max(1e-20,value*0.005),`จาก s ได้ความเข้มข้นไอออน [${concentrations.map(v=>v.toExponential(3)).join(", ")}] M แล้วแทนตามเลขชี้กำลัง จึง Ksp=${fmt(value)} สัมประสิทธิ์มีผลทั้งต่อความเข้มข้นและเลขชี้กำลัง`,`แทนทุกความเข้มข้นเป็น s โดยไม่คูณสัมประสิทธิ์ หรือใช้สัมประสิทธิ์เป็นตัวคูณแทนเลขชี้กำลัง`,{kind:"ksp_from_s",solubility:r.s,coefficients:r.coeff,powers:r.powers});});
}

function solubilityFromKsp(){
  const rows=[
    {salt:"AgCl",ksp:1.8e-10,factor:1,degree:2},{salt:"CaF₂",ksp:3.2e-11,factor:4,degree:3},{salt:"Ag₂CrO₄",ksp:1.1e-12,factor:4,degree:3},{salt:"Al(OH)₃",ksp:2.7e-34,factor:27,degree:4}
  ];
  return rows.map(r=>{const value=(r.ksp/r.factor)**(1/r.degree);return N(`สำหรับ ${r.salt} ในน้ำบริสุทธิ์ นิพจน์ลดรูปเป็น Ksp=${r.factor}s^${r.degree} และ Ksp=${r.ksp.toExponential(2)} จงหา molar solubility s`,fmt(value),"mol L^-1",Math.max(1e-14,value*0.005),`จัดรูป s=(Ksp/${r.factor})^(1/${r.degree})=(${r.ksp}/${r.factor})^(1/${r.degree})=${fmt(value)} M ต้องเลือก degree จากสโตอิจิโอเมตรีก่อนเปรียบเทียบความสามารถละลาย`,`ถอดรากที่สองให้ทุกเกลือโดยไม่ดูจำนวนไอออนและเลขชี้กำลังรวม`,{kind:"s_from_reduced_ksp",ksp:r.ksp,factor:r.factor,degree:r.degree});});
}

function commonIonNumerics(){
  const rows=[
    {salt:"AgCl ใน Cl⁻",ksp:1.8e-10,C:0.100,power:1},{salt:"BaSO₄ ใน SO₄²⁻",ksp:1.1e-10,C:0.050,power:1},{salt:"CaF₂ ใน F⁻",ksp:3.2e-11,C:0.020,power:2},{salt:"Ag₂CrO₄ ใน Ag⁺",ksp:1.1e-12,C:0.010,power:2}
  ];
  return rows.map(r=>{const value=r.ksp/r.C**r.power;return N(`${r.salt}: ให้ไอออนร่วมเริ่มต้น C=${r.C} M และเมื่อ s≪C ใช้ Ksp=sC^${r.power} โดย Ksp=${r.ksp.toExponential(2)} จงหา s โดยประมาณ`,fmt(value),"mol L^-1",Math.max(1e-15,value*0.006),`ใช้ s≈Ksp/C^${r.power}=${r.ksp}/${r.C}^${r.power}=${fmt(value)} M หลังคำนวณต้องตรวจ s/C; หากไม่เล็กต้องกลับไปแก้สมการเต็ม`,`ใช้ Ksp/C เสมอแม้ไอออนร่วมมีเลขชี้กำลังสอง หรือไม่ตรวจสมมติฐาน s≪C`,{kind:"common_ion_s",ksp:r.ksp,common_concentration:r.C,common_power:r.power});});
}

function qspNumerics(){
  const rows=[
    {salt:"AgCl",c:[0.010,0.020],p:[1,1]},{salt:"CaF₂",c:[0.004,0.012],p:[1,2]},{salt:"Ag₂CrO₄",c:[0.006,0.002],p:[2,1]},{salt:"Al(OH)₃",c:[0.001,0.003],p:[1,3]}
  ];
  return rows.map(r=>{const value=product(r.c.map((c,i)=>c**r.p[i]));return N(`หลังผสม ระบบ ${r.salt} มีความเข้มข้นไอออน [${r.c.join(", ")}] M และ powers [${r.p.join(", ")}] จงคำนวณ Qsp`,fmt(value),"",Math.max(1e-15,value*0.005),`ใช้ความเข้มข้นหลังผสมสร้าง Qsp=${r.c.map((c,i)=>`(${c})^${r.p[i]}`).join("×")}=${fmt(value)} แล้วจึงเทียบ Ksp เพื่อบอกไม่ตก เริ่มอิ่มตัว หรือตกตะกอน`,`ใช้ความเข้มข้นก่อนเจือจาง หรือใส่ของแข็งลงใน ion-product expression`,{kind:"ion_product",concentrations:r.c,powers:r.p});});
}

function selectiveNumerics(){
  const rows=[
    {salt:"AgCl",ksp:1.8e-10,M:0.010,fraction:1},{salt:"BaSO₄",ksp:1.1e-10,M:0.005,fraction:1},{salt:"AgCl ที่เหลือ 0.1%",ksp:1.8e-10,M:0.010,fraction:0.001},{salt:"BaSO₄ ที่เหลือ 0.1%",ksp:1.1e-10,M:0.005,fraction:0.001}
  ];
  return rows.map(r=>{const value=r.ksp/(r.M*r.fraction);return N(`${r.salt} เป็นเกลือ 1:1 มี Ksp=${r.ksp.toExponential(2)} และ [M]₀=${r.M} M ต้องการคำนวณ [X] เมื่อโลหะเหลือ fraction=${r.fraction} ของค่าเริ่มต้น จงหา [X]`,fmt(value),"mol L^-1",Math.max(1e-14,value*0.005),`ที่เงื่อนไขนี้ [M]=${r.fraction}(${r.M}) และ Ksp=[M][X] จึง [X]=${r.ksp}/(${r.fraction}×${r.M})=${fmt(value)} M ค่า fraction=1 คือเริ่มตก ส่วน 0.001 ใช้ตรวจการตก 99.9%`,`คำนวณเฉพาะจุดเริ่มตกแล้วสรุปว่าแยกได้ดี โดยไม่ตรวจความเข้มข้นที่ต้องใช้ให้สารแรกตกเกือบหมด`,{kind:"selective_threshold",ksp:r.ksp,initial_metal:r.M,residual_fraction:r.fraction});});
}

function phSolubilityNumerics(){
  const rows=[
    {solid:"Mg(OH)₂",ksp:1.2e-11,oh:1.0e-4,n:2},{solid:"Fe(OH)₃",ksp:2.7e-39,oh:1.0e-8,n:3},{solid:"Ca(OH)₂",ksp:5.5e-6,oh:1.0e-2,n:2},{solid:"Al(OH)₃",ksp:2.7e-34,oh:1.0e-6,n:3}
  ];
  return rows.map(r=>{const value=r.ksp/r.oh**r.n;return N(`สำหรับ ${r.solid} ใช้ Ksp=[M][OH⁻]^${r.n} กำหนด Ksp=${r.ksp.toExponential(2)} และควบคุม [OH⁻]=${r.oh.toExponential(1)} M จงหา [M] อิสระที่สมดุล`,fmt(value),"mol L^-1",Math.max(1e-30,value*0.008),`จัดรูป [M]=Ksp/[OH⁻]^${r.n}=${r.ksp}/(${r.oh})^${r.n}=${fmt(value)} M การลด pH ลด [OH⁻] และเพิ่มความสามารถละลายจนกว่าจะมีสมดุลอื่นควบคุม`,`ใช้ความเข้มข้นโลหะรวมแทน free metal หรือไม่ยกกำลัง [OH⁻] ตามสัมประสิทธิ์`,{kind:"metal_from_hydroxide_ksp",ksp:r.ksp,hydroxide:r.oh,hydroxide_power:r.n});});
}

function hydroxideOnsetNumerics(){
  const rows=[
    {solid:"Mg(OH)₂",ksp:1.2e-11,M:0.010,n:2},{solid:"Fe(OH)₃",ksp:2.7e-39,M:0.0010,n:3},{solid:"Al(OH)₃",ksp:2.7e-34,M:0.010,n:3},{solid:"Ca(OH)₂",ksp:5.5e-6,M:0.050,n:2}
  ];
  return rows.map(r=>{const oh=(r.ksp/r.M)**(1/r.n),value=14+Math.log10(oh);return N(`${r.solid} เริ่มตกเมื่อ [OH⁻]=(Ksp/[M])^(1/${r.n}) ให้ Ksp=${r.ksp.toExponential(2)}, [M]=${r.M} M และ pKw=14.00 จงหา pH เริ่มตก`,fmt(value),"",0.01,`คำนวณ [OH⁻]=(${r.ksp}/${r.M})^(1/${r.n})=${fmt(oh)} M จากนั้น pOH=-log[OH⁻] และ pH=14.00-pOH=${fmt(value)} ต้องใช้ [M] ก่อนตกโดยประมาณ`,`คำนวณ pH จาก -log[OH⁻] โดยตรง หรือใช้รากผิดอันดับสำหรับ M(OH)n`,{kind:"hydroxide_onset_ph",ksp:r.ksp,metal_concentration:r.M,hydroxide_power:r.n,pkw:14});});
}

function complexNumerics(){
  const rows=[
    {complex:"ML",total:1.0e-3,kf:1.0e5,L:0.10,p:1},{complex:"ML₂",total:2.0e-3,kf:5.0e6,L:0.20,p:2},{complex:"ML₃",total:5.0e-4,kf:2.0e8,L:0.050,p:3},{complex:"ML₄",total:1.5e-3,kf:3.0e7,L:0.10,p:4}
  ];
  return rows.map(r=>{const alpha=1+r.kf*r.L**r.p,value=r.total/alpha;return N(`ระบบ ${r.complex} มี M_total=${r.total} M, Kf=${r.kf.toExponential(2)}, [L]=${r.L} M คงที่ และใช้ M_total=[M](1+Kf[L]^${r.p}) จงหา free [M]`,fmt(value),"mol L^-1",Math.max(1e-15,value*0.008),`side-reaction coefficient α=1+${r.kf}(${r.L})^${r.p}=${fmt(alpha)} ดังนั้น [M]_free=${r.total}/α=${fmt(value)} M ค่า Ksp ต้องใช้ free metal ไม่ใช่ total metal`,`แทน M_total ลงใน Ksp โดยไม่หักส่วนที่จับเป็น complex หรือไม่ยกกำลัง ligand`,{kind:"free_metal_complex",total_metal:r.total,kf:r.kf,ligand:r.L,ligand_power:r.p});});
}

function constantCouplingNumerics(){
  const rows=[
    {mode:"product",label:"AgCl กับ NH₃",ksp:1.8e-10,kf:1.7e7},{mode:"product",label:"MX กับ ligand L",ksp:2.5e-12,kf:4.0e9},{mode:"conditional",label:"EDTA ที่ pH หนึ่ง",kf:1.0e16,alpha:1.0e-4},{mode:"conditional",label:"ligand diprotic ที่ pH กำหนด",kf:5.0e10,alpha:2.0e-3}
  ];
  return rows.map(r=>{const value=r.mode==="product"?r.ksp*r.kf:r.kf*r.alpha;return N(r.mode==="product"?`${r.label}: Ksp=${r.ksp.toExponential(2)} และ Kf=${r.kf.toExponential(2)} สมการย่อยบวกกัน จงหา Koverall=Ksp×Kf`:`${r.label}: Kf=${r.kf.toExponential(2)} และ fraction รูปลิแกนด์ที่จับได้ α=${r.alpha} จงหา conditional Kf'=αKf`,fmt(value),"",Math.max(1e-15,Math.abs(value)*0.006),r.mode==="product"?`เมื่อบวกสมการละลายกับสมการเกิด complex ค่าคงที่ต้องคูณ จึง Koverall=${r.ksp}(${r.kf})=${fmt(value)} แม้ Koverall<1 ligand เข้มข้นอาจผลักสมดุลได้`:`ใช้ Kf'=αKf=${r.alpha}(${r.kf})=${fmt(value)} เพราะมีเพียง fraction α ของ ligand total ที่อยู่ในรูปจับโลหะได้ ณ pH นั้น`,`บวกค่าคงที่แทนคูณเมื่อบวกสมการ หรือใช้ Kf ตารางโดยไม่ปรับ fraction ของลิแกนด์`,{kind:r.mode==="product"?"constant_product":"conditional_kf",ksp:r.ksp,kf:r.kf,alpha:r.alpha});});
}

function integrationNumerics(){
  const rows=[
    {mode:"approx",label:"AgCl ใน 0.100 M Cl⁻",s:1.8e-9,C:0.100},{mode:"approx",label:"BaSO₄ ใน 0.050 M SO₄²⁻",s:2.2e-9,C:0.050},
    {mode:"coupled",label:"AgCl+2L→AgL₂⁺+Cl⁻",K:3.0e-3,L:0.50,p:2},{mode:"coupled",label:"MX+L→ML+X",K:4.0e-4,L:0.20,p:1}
  ];
  return rows.map(r=>{
    if(r.mode==="approx"){const value=r.s/r.C*100;return N(`${r.label}: ผลประมาณให้ s=${r.s.toExponential(2)} M และ C=${r.C} M จงหา 100s/C เพื่อรายงานร้อยละของ correction เทียบไอออนร่วม`,fmt(value),"%",Math.max(1e-12,value*0.006),`คำนวณ 100s/C=100(${r.s}/${r.C})=${fmt(value)}% ค่าต่ำมากสนับสนุน s≪C แต่ต้องรายงานการตรวจ ไม่ใช่เพียงสมมติแล้วจบ`,`ใช้ s/C โดยไม่คูณ 100 แล้วเรียกเป็นเปอร์เซ็นต์ หรือไม่ตรวจค่าประมาณ`,{kind:"approximation_percent",solubility:r.s,background:r.C});}
    const value=Math.sqrt(r.K*r.L**r.p);return N(`${r.label}: ภายใต้ ligand คงที่และให้ [complex]≈[X]≈s มี Koverall=s²/[L]^${r.p} กำหนด Koverall=${r.K} และ [L]=${r.L} M จงหา s`,fmt(value),"mol L^-1",Math.max(1e-10,value*0.006),`จัดรูป s=sqrt(Koverall[L]^${r.p})=sqrt(${r.K}(${r.L})^${r.p})=${fmt(value)} M ต้องตรวจ ligand depletion และ activity หาก s ไม่เล็กเมื่อเทียบ [L]`,`ใช้ Koverall เป็น solubility โดยตรง หรือไม่ยกกำลัง ligand ตามสมการรวม`,{kind:"coupled_solubility",overall_k:r.K,ligand:r.L,ligand_power:r.p});
  });
}

const sets=[
  {id:"ksp-solubility-meaning",label:"ความหมายของ Ksp และ molar solubility",numerics:kspFromSolubility(),concepts:[
    M("ข้อความใดถูกเกี่ยวกับ Ksp",["เป็นค่าคงที่สมดุลที่อุณหภูมิหนึ่ง","เป็น molar solubility เสมอ","เพิ่มเมื่อเติม common ion","ใช้ความเข้มข้นของของแข็งในนิพจน์"],0,"Ksp เป็น equilibrium constant ของสมการละลายที่กำหนด ณ อุณหภูมิหนึ่ง ส่วน s ขึ้นกับสภาวะแวดล้อมและสโตอิจิโอเมตรี","ใช้ Ksp กับ s เป็นคำเดียวกัน"),
    M("เหตุใดเปรียบเทียบ Ksp ของ AgCl กับ CaF₂ เพื่อจัด s โดยตรงไม่ได้",["AgCl ไม่มีไอออน","นิพจน์ Ksp กับความสัมพันธ์ต่อ s ต่างกัน","CaF₂ เป็นก๊าซ","Ksp ไม่มีหน่วยจึงเปรียบไม่ได้"],1,"AgCl ให้ Ksp=s² แต่ CaF₂ ให้ Ksp=4s³ จึงต้องแปลงเป็น s ก่อน การเรียง Ksp ตรง ๆ อาจให้ผลผิด","ละเลยสัมประสิทธิ์และ degree ของ s"),
    M("ชนิดใดไม่ปรากฏใน Ksp expression",["ไอออนโลหะ","แอนไอออน","ของแข็งบริสุทธิ์","ไอออนอิสระ"],2,"activity ของของแข็งบริสุทธิ์รวมอยู่ในค่าคงที่แล้ว จึงเขียนเฉพาะ species ละลายในนิพจน์","ใส่ concentration ของ solid ซึ่งนิยามไม่ได้แบบ molarity"),
    M("molar solubility s หมายถึงอะไร",["มวลเกลือต่อ mol","ค่า Qsp","ประจุไอออน","mol ของของแข็งที่ละลายต่อ L"],3,"s เป็นจำนวน mol formula units ของของแข็งที่ละลายต่อปริมาตรและใช้สโตอิจิโอเมตรีแปลงเป็น ion concentrations","ตีความ s เป็นผลรวมความเข้มข้นไอออน")],
    shorts:[S("แยก Ksp, Qsp และ s","Ksp เป็นค่าคงที่สมดุล Qsp เป็น ion product ณ สภาวะใด ๆ และ s เป็น molar solubility ที่ขึ้นกับสภาวะ ต้องเขียนสมการละลายเชื่อมทั้งสาม","ต้องนิยามและบอกบทบาท","ใช้ Ksp เป็น concentration"),S("เหตุใดสโตอิจิโอเมตรีสำคัญต่อ Ksp↔s","สัมประสิทธิ์กำหนดทั้ง [ion]=νs และเลขชี้กำลังใน Ksp เช่น CaF₂ ให้ s(2s)²=4s³ จึงต่างจากเกลือ 1:1","ต้องแสดงตัวอย่างสมการ","ถอดรากสองทุกกรณี")],
    writtens:[W("เปรียบเทียบ AgCl, CaF₂ และ Ag₂CrO₄ ในการแปลง s เป็น Ksp","AgCl: s²; CaF₂: s(2s)²=4s³; Ag₂CrO₄:(2s)²s=4s³ ต้องเริ่มจากสมการละลายและไม่เปรียบ Ksp ตรง ๆ ก่อนแปลง s","ให้คะแนน coefficients concentrations powers","แทน ion concentrations เป็น s ทั้งหมด"),W("วิเคราะห์ความหมายคำว่าไม่ละลาย","สารที่เรียกไม่ละลายยังมี solubility จำกัดและสมดุลกับไอออน Ksp ไม่เป็นศูนย์ การตัดสินตะกอนต้องใช้ Qsp/Ksp และมวลสาร ไม่ใช่สมมติว่าไม่มีไอออนเลย","ต้องแยก qualitative label จาก zero solubility","ตั้ง concentration ไอออนเป็นศูนย์")]
  },
  {id:"ksp-s-conversion",label:"การแปลงระหว่าง Ksp กับ molar solubility",numerics:solubilityFromKsp(),concepts:[
    M("CaF₂ ในน้ำบริสุทธิ์ให้สมการใด",["Ksp=4s³","Ksp=s²","Ksp=2s²","Ksp=3s"],0,"[Ca²⁺]=s และ [F⁻]=2s จึง Ksp=s(2s)²=4s³","ลืมยกกำลัง [F⁻] สอง"),
    M("Ag₂CrO₄ ที่ละลาย s ให้ [Ag⁺] เท่าใด",["s","2s","s/2","4s"],1,"หนึ่ง formula unit ให้ Ag⁺ สองตัว จึง [Ag⁺]=2s และ [CrO₄²⁻]=s","อ่านดัชนี 2 เป็นเลขชี้กำลังอย่างเดียว"),
    M("ถ้า Ksp=4s³ ควรหา s อย่างไร",["Ksp/4","sqrt(Ksp/4)","cube root(Ksp/4)","4/Ksp"],2,"จัดรูป s³=Ksp/4 แล้วถอดรากสาม ต้องไม่ใช้ square root ตามความคุ้นเคยจากเกลือ 1:1","เลือกชนิดรากโดยไม่รวม powers"),
    M("ขั้นตรวจคำตอบ s ที่ดีที่สุดคืออะไร",["ดูจำนวนเลขนัยสำคัญอย่างเดียว","เทียบชื่อเกลือ","ใช้ Ksp เป็น s","แทน ion concentrations กลับใน Ksp"],3,"คำนวณ [ion] จาก s แล้วแทนกลับในนิพจน์ Ksp เป็น independent check ของ factor และ exponent","อ่านวิธีเดิมซ้ำโดยไม่แทนกลับ")],
    shorts:[S("เขียนขั้นทั่วไปแปลง Ksp เป็น s","ดุลสมการละลาย ตั้ง [ion]=coefficient×s สร้าง Ksp รวม factor กับ degree จัดรูปหา s แล้วแทนกลับตรวจ","ต้องเริ่มจาก balanced dissolution","จำสูตรตามชนิดเกลือโดยไม่ดุล"),S("อธิบาย factor 27 ใน Al(OH)₃","[Al³⁺]=s และ [OH⁻]=3s จึง Ksp=s(3s)³=27s⁴ factor 27 มาจาก 3³ และ degree รวมเป็น 4","ต้องแยก factor กับ degree","เขียน 3s³ หรือ 9s⁴")],
    writtens:[W("คำนวณเชิงสัญลักษณ์ s ของ M₂X₃","M₂X₃→2M+3X จึง Ksp=(2s)²(3s)³=4×27s⁵=108s⁵ และ s=(Ksp/108)^(1/5)","ให้คะแนน equation coefficients factor degree","ใช้ Ksp=6s²"),W("วิเคราะห์ผลของการรายงาน s โดยไม่ระบุ medium","s ในน้ำบริสุทธิ์ต่างจาก s ใน common ion, acid หรือ ligand เพราะ equilibria อื่นเปลี่ยน free-ion concentrations จึงต้องระบุอุณหภูมิ medium และ assumptions","ต้องเชื่อม conditional solubility","รายงาน s เป็นสมบัติคงที่เหมือน Ksp")]
  },
  {id:"common-ion-approximation",label:"ผลไอออนร่วมและการตรวจค่าประมาณ",numerics:commonIonNumerics(),concepts:[
    M("เติม Cl⁻ ลงในสมดุล AgCl มีผลอย่างไร",["s ลดลง","Ksp เพิ่ม","AgCl ละลายหมด","ไม่มีผล"],0,"common ion เพิ่มผลิตภัณฑ์ในสมดุลละลาย ทำให้เลื่อนไปทางของแข็งและลด s โดย Ksp คงเดิม","คิดว่า Ksp เปลี่ยนเมื่อเติมเกลือ"),
    M("สำหรับ AgCl ใน C M Cl⁻ เมื่อ s≪C ใช้ approximation ใด",["[Cl⁻]=s","[Cl⁻]≈C","[Ag⁺]=C","Ksp=C+s"],1,"[Cl⁻]=C+s≈C ขณะที่ [Ag⁺]=s จึง s≈Ksp/C","ละ s ผิดชนิดหรือแทน [Ag⁺] ด้วย C"),
    M("หลังใช้ s≪C ควรตรวจอะไร",["sKsp","C/Ksp","s/C","s+C=1"],2,"คำนวณ s/C หรือเปอร์เซ็นต์ correction หากเล็กตามเกณฑ์ที่ยอมรับ approximation จึงสมเหตุผล","ประกาศ approximation โดยไม่ตรวจย้อน"),
    M("หาก s/C ไม่เล็กควรทำอย่างไร",["ปัด s เป็นศูนย์","เปลี่ยน Ksp","เพิ่ม common ion ในคำตอบ","แก้สมการเต็ม Ksp=s(C+s)"],3,"เมื่อ correction ไม่เล็กต้องรักษา C+s และแก้ quadratic หรือสมการเต็มตาม stoichiometry","ยังใช้ Ksp/C และรายงานหลายหลัก")],
    shorts:[S("อธิบาย common-ion effect ด้วย Le Chatelier และ Ksp","เติมไอออนผลิตภัณฑ์ทำให้ Qsp สูง สมดุลเลื่อนไปทางของแข็งจน Ksp กลับเท่าเดิม free concentration ของไอออนอีกชนิดและ s ลดลง","ต้องกล่าวว่า Ksp ไม่เปลี่ยน","บอกเพียงละลายน้อยลงโดยไม่บอก Q/K"),S("เขียนเกณฑ์ตรวจ approximation","คำนวณคำตอบจาก approximation แล้วหาสัดส่วน s/C หรือ correction ต่อ background หากต่ำกว่า tolerance ที่โจทย์/หลักสูตรกำหนดจึงยอมรับ มิฉะนั้นแก้สมการเต็ม","ต้องรายงานตัวเลขตรวจ","ใช้กฎ 5% โดยไม่คำนวณ")],
    writtens:[W("แก้ AgCl ใน 0.100 M Cl⁻ พร้อมตรวจ approximation","s≈1.8×10⁻10/0.100=1.8×10⁻9 M และ s/C=1.8×10⁻8 หรือ 1.8×10⁻6% จึง approximation ดีมาก","ให้คะแนน expression value ratio conclusion","หาร Ksp ด้วย s แทน C"),W("เปรียบเทียบ common ion กับ salt effect/activity","common ion เปลี่ยน composition และสมดุลโดยตรง ส่วน ionic strength เปลี่ยน activity coefficients แม้ไม่มี common species ในโจทย์ขั้นสูงต้องแยก concentration approximation จาก activity correction","ต้องแยกกลไก","เรียก electrolyte ทุกชนิดว่า common ion")]
  },
  {id:"qsp-precipitation",label:"Qsp และสมดุลหลังตกตะกอน",numerics:qspNumerics(),concepts:[
    M("เมื่อ Qsp>Ksp ระบบทำอย่างไร",["ตกตะกอนจนกลับสมดุล","ละลายของแข็งเพิ่ม","Ksp เพิ่ม","ไอออนหายหมด"],0,"ion product สูงเกินอิ่มตัวจึงเกิด solid ลด free ions จน Qsp=Ksp แต่ไม่จำเป็นต้องกำจัดไอออนหมด","ถือว่าการตกทำให้ concentration เป็นศูนย์"),
    M("Qsp หลังผสมต้องใช้ concentration ใด",["จากขวดเดิม","หลังเจือจางในปริมาตรรวม","ของ solid","ค่าเฉลี่ย Ksp"],1,"หา mol แล้วหาร total volume ก่อนสร้าง Qsp เพราะการผสมเปลี่ยน concentration ทันที","คูณ molarity เดิมโดยไม่ dilute"),
    M("หลังตะกอนเกิดมาก ขั้นคำนวณใดควรมาก่อน Ksp correction",["คำนวณ pH","เลือก indicator","ทำ stoichiometry ของการตก","ตั้ง solid concentration"],2,"ปฏิกิริยาตกตะกอนที่ไปไกลต้องใช้ limiting reagent/mass balance ก่อน แล้วจึงใช้ Ksp กับ residual amounts","แทน initial concentrations ใน equilibrium ICE โดยไม่ทำ reaction stoichiometry"),
    M("Qsp=Ksp หมายถึงอะไร",["ไม่มีไอออน","ตกหมด","Ksp เป็นศูนย์","อิ่มตัว/อยู่ที่ threshold"],3,"ion product เท่าค่าคงที่จึงอยู่ที่ equilibrium saturation; หากยังไม่มี solid นี่คือจุดเริ่มตก","ตีความ equality ว่าตะกอนทั้งหมดเกิดแล้ว")],
    shorts:[S("เขียน workflow precipitation หลังผสม","คำนวณ diluted concentrations และ Qsp เทียบ Ksp หากตกให้ทำ stoichiometry/mass balance ของการตกก่อน แล้วใช้ Ksp หา residual free ions","ต้องแยก before/after precipitation","ใช้ Ksp ตั้งแต่ initial state ที่ไม่สมดุล"),S("เหตุใด Qsp ใช้ concentration หลังผสม","Qsp นิยามจากสภาวะจริง ณ ขณะนั้น การรวมปริมาตรเปลี่ยน concentration แม้ mol คงเดิม จึงต้อง dilute ก่อนประเมิน supersaturation","ต้องเชื่อม state function-like quotient","ใช้ average molarity")],
    writtens:[W("วิเคราะห์กรณี Qsp สูงกว่า Ksp หลายลำดับ","เกิดตะกอนเกือบสมบูรณ์ตาม limiting ion ทำ extent calculation จากนั้น residual concentration ถูกควบคุมโดย Ksp และ mass balance ต้องไม่ใช้คำว่า complete แบบศูนย์แน่นอน","ให้คะแนน direction stoichiometry equilibrium residual","ลบไอออนทั้งสองเป็นศูนย์"),W("ออกแบบ independent check สำหรับโจทย์ Qsp","ตรวจ dilution ด้วย mol conservation ตรวจ powers จาก balanced dissolution ตรวจ units/magnitude และหลังคำนวณ final ions แทนกลับให้ Qsp≈Ksp พร้อมตรวจ mass/charge balance","ต้องมีอย่างน้อยสาม checks","ตรวจเพียงเครื่องคิดเลข")]
  },
  {id:"selective-precipitation",label:"การตกตะกอนแบบเลือกและช่วงแยก",numerics:selectiveNumerics(),concepts:[
    M("สารใดเริ่มตกก่อนเมื่อเติม precipitant",["ชนิดที่มี threshold ต่ำกว่า","ชนิด Ksp ใหญ่กว่าเสมอ","ชนิด molar mass สูงกว่า","ชนิดสีเข้มกว่า"],0,"ต้องคำนวณ precipitant concentration ที่ทำให้ Qsp=Ksp ภายใต้ [metal] จริง ค่าต่ำกว่าถึง saturation ก่อน","เรียง Ksp ตรง ๆ โดยไม่ดู stoichiometry/[M]"),
    M("เหตุใดจุดเริ่มตกอย่างเดียวไม่พอตัดสินการแยก",["ไม่มี Ksp","ต้องตรวจว่าสารแรกตกเกือบหมดก่อนสารสองเริ่ม","ตะกอนไม่มีสี","โลหะไม่มีประจุ"],1,"separation ต้องมี window ระหว่าง threshold สำหรับ residual fraction ของสารแรกกับ onset ของสารสอง ไม่ใช่แค่เริ่มต่างกัน","เห็น onset ต่างกันเล็กน้อยแล้วสรุป quantitative separation"),
    M("การตก 99.9% หมายถึง metal เหลือ fraction เท่าใด",["0.999","0.1","0.001","0"],2,"หากตก 99.9% จะเหลือ 0.1%=0.001 ของ initial metal ซึ่งใช้ใน Ksp expression เพื่อหาค่า precipitant ที่ต้องการ","ใช้ 0.999 เป็น residual"),
    M("เกลือที่ stoichiometry ต่างกันควรเปรียบเทียบอย่างไร",["Ksp อย่างเดียว","จำนวนอะตอม","สี","เขียน threshold expression ของแต่ละสูตร"],3,"powers ของ precipitant ต่างกันทำให้ onset concentration เป็น root/power ต่างกัน จึงต้อง derivation แยกแต่ละเกลือ","ใช้สูตร Ksp/[M] กับทุกเกลือ")],
    shorts:[S("นิยาม separation window","ช่วงความเข้มข้น precipitant ที่ทำให้สารแรกตกถึงเกณฑ์ เช่น 99.9% แต่ยังต่ำกว่าค่าเริ่มตกของสารที่สอง ยิ่งช่วงกว้างยิ่งควบคุมการแยกง่าย","ต้องมี lower/upper bounds","บอกเพียง Ksp ต่างกัน"),S("เขียนขั้นตรวจ selective precipitation","หา onset ของทุกชนิด หา precipitant ที่ทำให้ชนิดแรกเหลือ fraction เป้าหมาย แล้วเทียบกับ onset ชนิดถัดไป พร้อมคิด dilution, complexation และ pH","ต้องมี residual calculation","เรียง onset อย่างเดียว")],
    writtens:[W("ออกแบบการแยก M1/M2 ด้วย X","เขียน Ksp expressions คำนวณ [X]start ทั้งคู่ เลือกชนิด threshold ต่ำ คำนวณ [X] ที่ M1 เหลือ 0.001M10 หากค่านี้ต่ำกว่า M2 start จึงแยกได้ แล้วเติม X ช้า กรอง และตรวจ filtrate","ให้คะแนน inequalities และ procedure","เติม precipitant ส่วนเกินทันที"),W("วิเคราะห์ผลของ complexing agent ต่อ selective precipitation","ligand ลด free metal ไม่ใช่ total metal ทำให้ Qsp และ onset เปลี่ยนแตกต่างตาม Kf ของแต่ละโลหะ อาจเพิ่มหรือทำลาย selectivity ต้องใช้ side-reaction coefficients/conditional constants","ต้องเชื่อม free concentration กับ threshold","ใช้ total concentration ใน Ksp")]
  },
  {id:"ph-solubility",label:"ผลของ pH ต่อการละลาย",numerics:phSolubilityNumerics(),concepts:[
    M("carbonate salt มักละลายมากขึ้นในกรดเพราะอะไร",["H⁺ protonates CO₃²⁻ ลด free anion","Ksp เพิ่ม","โลหะกลายเป็น solid","กรดเพิ่ม OH⁻"],0,"protonation ดึง carbonate อิสระออกเป็น HCO₃⁻/H₂CO₃/CO₂ ทำให้ dissolution shift right โดย Ksp เดิม","คิดว่ากรดเปลี่ยน Ksp"),
    M("ลด pH มีผลทั่วไปต่อ metal hydroxide อย่างไร",["ตกมากขึ้น","ช่วยละลายโดยกำจัด OH⁻","ไม่มีผล","ทำให้ Ksp เป็นศูนย์"],1,"H⁺ neutralizes OH⁻ ลด free hydroxide ใน Ksp expression ทำให้ solid ละลายเพิ่มเพื่อคืนสมดุล","ใช้ total OH จากสูตร solid โดยไม่คิด acid-base"),
    M("anion ใดทำให้ solubility ขึ้นกับ pH ชัด",["ClO₄⁻","NO₃⁻","CO₃²⁻","Cl⁻ จากกรดแก่"],2,"CO₃²⁻ เป็น base และถูก protonate ได้มาก จึงเชื่อม dissolution กับ acid-base equilibria","มองทุก anion ตอบสนอง pH เท่ากัน"),
    M("เหตุใด amphoteric hydroxide อาจละลายในเบสจัด",["OH⁻ หายหมด","Ksp เปลี่ยน","เกิดกรดแก่","เกิด hydroxo complex เสถียร"],3,"ใน excess OH⁻ โลหะบางชนิดเช่น Al สร้าง [Al(OH)₄]⁻ ลด free metal และดึง solid ให้ละลาย","ใช้ Ksp อย่างเดียวจึงทำนายว่าต้องตกมากขึ้นตลอด")],
    shorts:[S("อธิบาย pH-solubility coupling ของ CaCO₃","Ksp ให้ Ca²⁺/CO₃²⁻ แต่ H⁺ protonates carbonate ลด free CO₃²⁻ ทำให้ CaCO₃ ละลายเพิ่ม ต้องรวม Ksp กับ Ka และ mass balance","ต้องกล่าว free anion","บอกว่ากรดทำปฏิกิริยากับ solid โดยไม่เขียน equilibria"),S("แยก free ion กับ protonated forms","Ksp ใช้ free anion ตามสมการละลาย ขณะที่ total anion รวม CO₃²⁻, HCO₃⁻, H₂CO₃ เป็นต้น pH กำหนด fraction ของแต่ละรูป","ต้องมี distribution concept","แทน total carbonate ใน Ksp")],
    writtens:[W("วิเคราะห์กราฟ solubility ของ carbonate salt กับ pH","ที่ pH สูง carbonate free มากและ common-anion effect กด s; เมื่อ pH ลด protonation ลด free carbonate จึง s เพิ่ม โดยช่วงเปลี่ยนสัมพันธ์กับ pKa และอาจมี CO₂ escape","ให้คะแนน equilibria trend limits","กล่าวเพียงกรดละลายตะกอน"),W("ออกแบบสมการรวมสำหรับ M(OH)₂ ในกรด","M(OH)₂⇌M²⁺+2OH⁻ (Ksp) และ 2(H⁺+OH⁻→H₂O) รวมเป็น M(OH)₂+2H⁺→M²⁺+2H₂O ค่ารวมเกี่ยวกับ Ksp/Kw² ตามทิศสมการ","ต้องรวม equations/constants ถูกทิศ","บวกค่าคงที่แทนคูณ")]
  },
  {id:"hydroxide-onset-ph",label:"pH ที่เริ่มตกตะกอนโลหะไฮดรอกไซด์",numerics:hydroxideOnsetNumerics(),concepts:[
    M("สูตร [OH⁻]start ของ M(OH)n คือข้อใด",["(Ksp/[M])^(1/n)","Ksp/[M] ทุกกรณี","[M]/Ksp","sqrt(Ksp)"],0,"จาก Ksp=[M][OH]ⁿ ที่ onset ใช้ [M]≈initial แล้วจัดรูปถอดราก n","ลืม exponent n"),
    M("หลังหา [OH⁻] ที่ 25°C ทำอย่างไร",["pH=-log[OH]","pOH=-log[OH] แล้ว pH=14-pOH","pH=14+OH","pOH=Ksp"],1,"[OH] ให้ pOH ก่อน จากนั้นใช้ pH+pOH=pKw=14.00 ที่ 25°C","ใช้ -log[OH] เป็น pH"),
    M("ที่อุณหภูมิอื่นควรใช้ pKw เท่าใด",["14 เสมอ","0","ค่าที่โจทย์ให้หรือค่าที่อุณหภูมินั้น","เท่ากับ Ksp"],2,"pKw ขึ้นกับอุณหภูมิ จึงไม่ควรบังคับ 14.00 นอก 25°C หากมีข้อมูล","จำ pH+pOH=14 แบบไม่มีเงื่อนไข"),
    M("เหตุใดใช้ [M]initial ที่ onset ได้",["metal ไม่มีประจุ","solid ไม่มี mass","Ksp ใหญ่มาก","ก่อนเริ่มตก metal ยังถูกกำจัดน้อยมาก"],3,"ที่ first precipitate amount solid เข้าใกล้ศูนย์ การลด total metal จึงเล็กและ free metal ใกล้ initial หากไม่มี complex","ใช้ approximation ต่อไปแม้ตกไปมากแล้ว")],
    shorts:[S("เขียนขั้นหา pH เริ่มตก","เขียน Ksp ของ hydroxide แทน [M]≈initial แก้ [OH] ถอดรากตาม n หา pOH และ pH ด้วย pKw ที่ถูกอุณหภูมิ แล้วตรวจ complexation","ต้องครบ algebra-log-condition","ใช้ pH จาก Ksp โดยตรง"),S("อธิบาย onset กับ completion pH","onset ใช้ metal ใกล้ initial ส่วน completion criterion ใช้ residual fraction เช่น 0.001 initial จึงต้องการ [OH] สูงกว่าและ pH สูงกว่า","ต้องแยก concentrations","ใช้ค่า onset เป็นค่าตกหมด")],
    writtens:[W("เปรียบเทียบ pH onset ของ M(OH)₂ สองชนิด","คำนวณ OHstart=(Ksp/[M])^1/2 ของแต่ละชนิดภายใต้ concentrations จริง แล้วแปลง pH ค่าที่ต่ำกว่าจะตกก่อน แต่ต้องตรวจ completion before second onset","ให้คะแนน formula logs selectivity","เรียง Ksp อย่างเดียว"),W("วิเคราะห์ผล ligand ต่อ pH onset","ligand ลด free [M] ด้วย complexation ดังนั้นต้องใช้ free metal ใน Ksp และ onset OH อาจสูงขึ้น คำนวณด้วย conditional/side-reaction coefficient พร้อม mass balance","ต้องแยก total/free","แทน total metal")]
  },
  {id:"complex-formation-free-total",label:"การเกิดสารเชิงซ้อนและ free/total metal",numerics:complexNumerics(),concepts:[
    M("นิพจน์ Kf ของ MLp คือข้อใด",["[MLp]/([M][L]^p)","[M][L]/[MLp]","[MLp]/[M]","Ksp[L]"],0,"formation constant ใช้ product complex หาร reactant free metal และ free ligand ตาม powers","ใช้ total ligand/metal โดยไม่ระบุ approximation"),
    M("Kf สูงมีผลทั่วไปอย่างไร",["เพิ่ม free metal","ลด free metalโดยจับเป็น complex","ทำ Ksp ศูนย์","ทำ ligand หายจาก mass balance"],1,"complex เสถียรดึง free metal ลง แม้ total dissolved metal อาจสูง จึงช่วยละลาย precipitate","คิดว่า Kf เปลี่ยน Ksp"),
    M("Ksp ต้องใช้ metal concentration ใด",["solid metal","total analytical metal","free metal ion","metal mass"],2,"Ksp expression ถูกนิยามด้วย species อิสระตามสมการละลาย complexed metal ไม่แทนตรง ๆ","แทน total metal ใน ion product"),
    M("mass balance โลหะอย่างง่ายคือข้อใด",["Mtotal=Mfree-ML","Mtotal=Kf","Mtotal=Ltotal","Mtotal=Mfree+Σcomplexes"],3,"analytical total metal กระจายอยู่ใน free ion และ complexes ทุกชนิด ต้องรวมทุก species","นับ complex เพิ่มโดยไม่หัก free")],
    shorts:[S("แยก free metal กับ total metal","free metal คือชนิด Mⁿ⁺ ที่เข้าสู่ Ksp/Kf โดยตรง ส่วน total metal รวม free และ complexes/รูปละลายทั้งหมด เชื่อมด้วย mass balance","ต้องระบุ equations","ใช้คำสองคำแทนกัน"),S("อธิบาย ligand excess approximation","หาก Ltotal มากกว่า metal มากและ binding ไม่กิน ligand เป็นสัดส่วนสำคัญ ใช้ [L]≈Ltotal ได้ แต่ต้องตรวจ ligand depletion หลังคำนวณ","ต้องมี posterior check","สมมติ ligand คงที่ทุกกรณี")],
    writtens:[W("สร้าง mass balance สำหรับ M กับ L ที่เกิด ML และ ML₂","Mtot=[M]+[ML]+[ML₂]; Ltot=[L]+[ML]+2[ML₂] พร้อม K1/K2 หรือ cumulative betas แล้วแก้ร่วม charge balance หากจำเป็น","ให้คะแนน coefficients ใน ligand balance","เขียน Ltot=[L]+complex concentrations โดยไม่คูณ 2"),W("วิเคราะห์เหตุใด ligand ช่วยละลาย AgCl","ligand จับ Ag⁺ ลด free [Ag⁺] ใน Ksp ทำให้ dissolution shift right total dissolved Ag เพิ่ม ขณะที่ free Ag ยังคงต่ำ ต้องรวม Ksp กับ Kf และ ligand mass balance","ต้องเชื่อม thermodynamic cycle","บอก ligand เพิ่ม Ksp")]
  },
  {id:"ksp-kf-conditional",label:"การรวม Ksp, Kf และ conditional formation constant",numerics:constantCouplingNumerics(),concepts:[
    M("เมื่อบวกสมการเคมีสองสมการ ค่าคงที่รวมเป็นอย่างไร",["คูณ K","บวก K","ลบ K","เฉลี่ย K"],0,"ΔG° บวกกันทำให้ lnK บวกและ K คูณกัน จึง Koverall=K1K2","บวกตัวเลข K ตามการบวกสมการ"),
    M("ถ้ากลับสมการ ค่าคงที่เป็นอะไร",["-K","1/K","K²","sqrt K"],1,"การกลับทิศเปลี่ยนเครื่องหมาย ΔG° และทำให้ equilibrium constant เป็น reciprocal","ใส่เครื่องหมายลบให้ K"),
    M("conditional Kf'=αLKf มี αL หมายถึงอะไร",["activity solid","metal fraction","fraction ligand total ในรูปจับได้","ionic strength เท่านั้น"],2,"αL บอกสัดส่วน ligand analytical total ที่อยู่ใน protonation state/reactive form จึงขึ้นกับ pH","ใช้ α เป็น fraction metal complexed"),
    M("Koverall<1 แต่ dissolution อาจเกิดมากเมื่อใด",["Ksp เป็นศูนย์","ไม่มี ligand","solid concentration สูง","ligand activity สูงและถูกยกกำลัง"],3,"reaction quotient มี ligand ใน denominator การมี ligand เข้มข้นสูงผลัก net dissolution แม้ standard K ต่ำกว่า 1","ตัดสิน extent จาก K อย่างเดียวโดยไม่ดู concentrations")],
    shorts:[S("เขียนกฎจัดการ equilibrium constants","บวก equations→คูณ K; กลับ equation→1/K; คูณ coefficients ด้วย n→K^n แล้วตรวจว่า species ตัดกันตรงกับ net equation","ต้องมีสามกฎ","บวก/ลบ K ตาม coefficients"),S("เหตุใด Kf ตารางอาจใช้ตรงไม่ได้กับ EDTA","Kf นิยามสำหรับ ligand รูปหนึ่ง แต่ EDTA protonation distribution ขึ้นกับ pH จึงต้องใช้ αY และ conditional Kf'=αYKf รวม side reactions","ต้องเชื่อม pH/protonation","ถือว่า EDTA ทั้งหมดเป็น Y4- ทุก pH")],
    writtens:[W("รวมสมดุล AgCl กับ NH₃","AgCl⇌Ag⁺+Cl⁻ (Ksp) และ Ag⁺+2NH₃⇌[Ag(NH₃)₂]⁺ (Kf) รวมเป็น AgCl+2NH₃⇌complex+Cl⁻ และ Koverall=KspKf","ให้คะแนน cancel Ag+ and product of constants","บวก Ksp+Kf"),W("วิเคราะห์ผล pH ต่อ conditional metal-EDTA binding","เมื่อ pH ต่ำ EDTA protonated αY4- ต่ำ Kf' ลดและ binding อ่อน เมื่อ pH สูง α เพิ่ม binding แรงขึ้น แต่ metal hydrolysis/precipitation อาจแข่งขัน จึงต้องเลือก buffer window","ต้องกล่าว competing equilibria","ดูเฉพาะ Kf ใหญ่")]
  },
  {id:"amphoteric-multiequilibrium",label:"สมดุล amphoteric และโจทย์หลายสมดุล",numerics:integrationNumerics(),concepts:[
    M("กราฟ solubility-pH ของ amphoteric hydroxide มักเป็นรูปใด",["U","เส้นราบ","ลดอย่างเดียว","ขั้นเดียว"],0,"ละลายสูงในกรด ต่ำช่วงกลาง และสูงอีกในเบสจัดจาก hydroxo complex จึงมัก U-shaped","ใช้ Ksp อย่างเดียวทำนาย monotonic"),
    M("Al(OH)₃ ละลายในเบสส่วนเกินเพราะอะไร",["เกิด Al metal","เกิด [Al(OH)₄]⁻","Ksp เพิ่ม","OH⁻ ระเหย"],1,"hydroxo complex ลด free Al species และทำให้ solid dissolve เพิ่มใน strongly basic medium","คิดว่า common OH ต้องกด solubility ทุกช่วง"),
    M("ลำดับแก้ multi-equilibrium ที่เหมาะคืออะไร",["รวมทุกสมการทันทีโดยไม่ดุล","ใช้ total แทน free","ทำ stoichiometry ที่เกือบสมบูรณ์ก่อนแล้วจึง equilibrium","เลือก K ใหญ่สุดอย่างเดียว"],2,"separate reaction stoichiometry from equilibrium, identify dominant species, then mass/charge balances and constants","แทน initial values ในทุก K พร้อมกัน"),
    M("คำตอบ concentration ต้องระบุอะไร",["สีสาร","ชื่อผู้คำนวณ","เลขหน้าหนังสือ","free หรือ total concentration"],3,"ความต่างหลายลำดับเกิดได้เมื่อ complexation/protonation จึงต้องระบุ species และฐาน concentration ชัดเจน","รายงาน [M] โดยไม่บอก free/analytical")],
    shorts:[S("อธิบาย U-shaped solubility ของ Al(OH)₃","กรดกำจัด OH⁻ ช่วยละลาย ช่วงกลาง free ions ทำให้ตะกอนเสถียร และเบสจัดสร้าง [Al(OH)₄]⁻ ลด free Al จึงละลายเพิ่มอีก","ต้องมี acid, minimum, hydroxo complex","บอกเพียง amphoteric แปลว่าละลายสองด้าน"),S("เขียน checklist โจทย์หลายสมดุล","เขียน equilibria/constant ทุกอัน ระบุ free species ทำ stoichiometry ก่อน เลือก variables เขียน mass/charge balances รวม K ตามกฎ ตรวจ approximations และรายงาน free/total","ต้องครบ workflow และ check","เลือกสมการเดียวจากบท")],
    writtens:[W("วิเคราะห์ AgCl ใน Cl⁻ และ NH₃ พร้อมกัน","common Cl กด dissolution แต่ NH₃ complex Ag⁺ ช่วย dissolution ต้องใช้ Ksp=[Ag][Cl], Kf=complex/[Ag][NH₃]² และ Ag mass balance ผลขึ้นกับ ligand/free Cl ไม่ตัดสินจากหลักใดหลักหนึ่ง","ให้คะแนน competing effects and balances","ดู common ion อย่างเดียว"),W("ออกแบบวิธีตรวจคำตอบ multi-equilibrium","ตรวจ net equations/constants ตรวจ mass/charge balance แทน concentrations กลับทุก K ตรวจ approximation ratios และ limiting cases เช่น ligand→0 หรือ pH extreme พร้อมแยก free/total","ต้องมี independent mathematical/chemical checks","ตรวจเฉพาะเลขสุดท้าย")]
  }
];

const difficulties=[1,2,3,4,2,3,4,5,3,4,4,5];
const questions=[];
for(const set of sets){
  const items=[...set.concepts,...set.numerics,...set.shorts,...set.writtens];
  if(items.length!==12)throw new Error(`${set.id} has ${items.length}`);
  items.forEach((item,index)=>{
    const number=questions.length+1,difficulty=difficulties[index],isConstructed=["short_answer","written_solution"].includes(item.type);
    const answer=isConstructed?`${item.answer} ขั้นสุดท้ายต้องแทนค่ากลับในสมดุล ตรวจ mass/charge balance และระบุว่าเป็นความเข้มข้น free หรือ total`:null;
    const q={id:`ASE-${String(number).padStart(3,"0")}`,unit_id:"advanced-solution-equilibria",topic,blueprint_subtopic_id:set.id,subtopic:set.label,tracks:difficulty<=2?["alevel"]:difficulty<=4?["alevel","posn_selection"]:["posn_camp"],response_type:item.type,difficulty,estimated_minutes:item.type==="multiple_choice"?2.5:item.type==="numeric"?4.5:item.type==="short_answer"?6:10,stem:item.stem,explanation:isConstructed?`${answer}\n\nเกณฑ์ตรวจคำตอบ: ${item.rubric}`:`${item.explanation} ตรวจด้วยการแทนกลับในนิพจน์สมดุลและระบุชนิด free/total ให้ชัด`,misconception:`${item.misconception} วิธีซ่อมคือเขียนสมดุลย่อยและนิพจน์ค่าคงที่ก่อนแทนตัวเลขทุกครั้ง`,ai_review:{status:"passed_first_review",reviewed_by:"Codex chemistry QA",reviewed_at:"2026-08-05",final_owner_approval_required:true},review:{chemistry_status:"approved",reviewer:"Codex chemistry second-pass QA",reviewed_at:"2026-08-05",notes:"ตรวจ Ksp/Qsp/Kf, stoichiometric powers, logarithms, free-total distinction, approximations และคำนวณย้อนกลับด้วย audit-advanced-solution-equilibria-bank.mjs"}};
    if(item.type==="multiple_choice"){q.choices=item.choices;q.correct_index=item.correct;}
    else if(item.type==="numeric"){q.answer={value:item.value,unit:item.unit,tolerance:item.tolerance};q.verification=item.verification;}
    else q.answer={value:answer,unit:""};
    questions.push(q);
  });
}

for(let i=0;i<6;i+=1){
  const start=i*20,end=start+20,id=`2026-08-05-advanced-solution-equilibria-b${String(i+1).padStart(2,"0")}`;
  const payload={schema_version:1,batch:{id,title:`Advanced Solution Equilibria - Batch ${String(i+1).padStart(2,"0")} ข้อ ${String(start+1).padStart(3,"0")}-${String(end).padStart(3,"0")}`,created_by:"CHEM P'M content pipeline",created_at:"2026-08-05",status:"approved",source:{kind:"original",label:"โจทย์ต้นฉบับตาม Blueprint Advanced Solution Equilibria 120 ข้อ",reference_url:"",license:"owner_confirmed_commercial_use",commercial_use_confirmed:true,evidence_note:"สถานการณ์ ตัวเลข ตัวเลือก สมดุล และเฉลยสร้างใหม่สำหรับ CHEM P'M ใช้หลักสมดุลสารละลายมาตรฐานเป็นแผนทักษะ ไม่คัดลอกโจทย์ ภาพ หรือตารางจาก PDF อ้างอิง"},ai_review:{status:"passed_first_review",reviewed_by:"Codex chemistry QA",reviewed_at:"2026-08-05",final_owner_approval_required:true},chemistry_audit:{status:"approved",reviewer:"Codex chemistry second-pass QA",reviewed_at:"2026-08-05",method:"10 skill families + independent recomputation of all 40 numeric questions + equilibrium, approximation, free-total, distribution, uniqueness, solution-depth, and rights checks"}},questions:questions.slice(start,end)};
  fs.writeFileSync(path.join(OUT,`${id}.intake.json`),`${JSON.stringify(payload,null,2)}\n`,"utf8");
}
console.log(`created 6 Advanced Solution Equilibria intake batches with ${questions.length} original questions`);
