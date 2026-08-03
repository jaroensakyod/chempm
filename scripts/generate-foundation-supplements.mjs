import fs from "node:fs";
import path from "node:path";

const ROOT=path.resolve(import.meta.dirname,".."), OUT=path.join(ROOT,"content","intake");
const meta={
  "lab-basics":{topic:"ทักษะพื้นฐานปฏิบัติการเคมี",prefix:"LABS",count:10,title:"ปฏิบัติการเคมีเสริมเป้าหมาย"},
  "atomic-structure":{topic:"โครงสร้างอะตอม",prefix:"ATMS",count:21,title:"โครงสร้างอะตอมเสริมเป้าหมาย"},
  "periodic-table":{topic:"ตารางธาตุและสมบัติของธาตุ",prefix:"PERS",count:60,title:"ตารางธาตุเสริมเป้าหมาย"},
  "chemical-bonding":{topic:"พันธะเคมี",prefix:"BNDS",count:60,title:"พันธะเคมีเสริมเป้าหมาย"},
  "mole-stoichiometry":{topic:"โมลและปริมาณสารสัมพันธ์",prefix:"MOLS",count:55,title:"โมลและปริมาณสัมพันธ์เสริมเป้าหมาย"},
  gases:{topic:"แก๊สและสมบัติของแก๊ส",prefix:"GASS",count:39,title:"แก๊สเสริมเป้าหมาย"},
  solutions:{topic:"สารละลาย",prefix:"SOLS",count:57,title:"สารละลายเสริมเป้าหมาย"},
  "solids-liquids":{topic:"ของแข็งและของเหลว",prefix:"SLDS",count:40,title:"ของแข็ง ของเหลว และวัฏภาคเสริมเป้าหมาย"},
  "organic-chemistry":{topic:"เคมีอินทรีย์",prefix:"ORGS",count:30,title:"เคมีอินทรีย์เสริมเป้าหมาย"}
};
const round=(x,n=3)=>{const factor=10**n;return Math.round((x+Number.EPSILON)*factor)/factor;};
const rotate=(items,index)=>{const shift=index%4;return [...items.slice(shift),...items.slice(0,shift)];};
const mc=(stem,correct,distractors,explanation,misconception,subtopic,difficulty=2)=>({kind:"mc",stem,correct,distractors,explanation,misconception,subtopic,difficulty});
const calc=(stem,value,unit,work,misconception,subtopic,difficulty=3,tolerance)=>({kind:"calc",stem,value,unit,work,misconception,subtopic,difficulty,tolerance:tolerance??Math.max(Math.abs(value)*.006,.002)});

// JavaScript interprets sequences such as \t, \r, \f and \b inside ordinary
// strings before they reach KaTeX. Repair those sequences and restore common
// LaTeX commands inside math spans so generated JSON always contains literal
// backslashes (for example "\\times", not a tab followed by "imes").
function repairMathSegment(segment){
  return segment
    .replace(/\x09imes/g,"\\times")
    .replace(/\x09ext/g,"\\text")
    .replace(/\x09heta/g,"\\theta")
    .replace(/\x09o(?=\s|[A-Za-z0-9])/g,"\\to")
    .replace(/\x0Dho/g,"\\rho")
    .replace(/\x0Crac/g,"\\frac")
    .replace(/\x08eta/g,"\\beta")
    .replace(/(?<!\\)\b(mathrm|mathbf|mathit|text|frac|dfrac|sqrt|sum|Delta|lambda|rho|theta|beta|alpha|mu|nu|cdot|times|approx|left|right|quad|ln|log)(?=\s*[{(_]|\b)/g,"\\$1")
    .replace(/\\mathrm\{([^}]*)\}/g,(_,inner)=>`\\mathrm{${inner.replaceAll(",","\\,")}}`);
}
function repairLatex(value){
  if(typeof value==="string")return value.split("$").map((part,index)=>index%2?repairMathSegment(part):part).join("$");
  if(Array.isArray(value))return value.map(repairLatex);
  if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,repairLatex(item)]));
  return value;
}

function materialize(unit,spec,index){
  const m=meta[unit], base={id:`${m.prefix}-${String(index+1).padStart(3,"0")}`,unit_id:unit,topic:m.topic,blueprint_subtopic_id:spec.subtopic.toLowerCase().replace(/[^a-z0-9ก-๙]+/g,"-").replace(/(^-|-$)/g,""),subtopic:spec.subtopic,tracks:unit==="solids-liquids"?["core","posn_selection"]:unit==="organic-chemistry"?["core","alevel","posn_camp"]:["core","alevel","posn_selection"],difficulty:spec.difficulty,estimated_minutes:2+spec.difficulty,stem:spec.stem,misconception:spec.misconception,ai_review:{status:"passed_first_review",reviewed_by:"Codex chemistry QA",reviewed_at:"2026-08-03",final_owner_approval_required:true},review:{chemistry_status:"pending",reviewer:"",reviewed_at:"",notes:"Codex ตรวจหลักการ สูตร หน่วย และตัวเลือกเบื้องต้นแล้ว; รอเจ้าของอนุมัติ"}};
  if(spec.kind==="mc"){
    const original=[spec.correct,...spec.distractors], choices=rotate(original,index), correct_index=choices.indexOf(spec.correct);
    if(new Set(choices.map((choice)=>String(choice).normalize("NFKC").replace(/\s+/g,""))).size!==choices.length)throw new Error(`${base.id}: duplicate choices`);
    return {...base,response_type:"multiple_choice",choices,correct_index,explanation:spec.explanation};
  }
  const mode=index%10<5?"multiple_choice":index%10<8?"numeric":index%10===8?"short_answer":"written_solution";
  const answerText=`${spec.value} ${spec.unit}`.trim();
  if(mode==="multiple_choice"){
    const abs=Math.abs(spec.value),digits=abs<.01?6:abs<1?4:abs<10?3:2,step=Math.max(abs*.12,10**(-digits)*8),vals=[spec.value,spec.value+step,spec.value-step,spec.value+2*step].map(v=>Number(v.toFixed(digits)));
    const original=vals.map(v=>`${v} ${spec.unit}`.trim()),choices=rotate(original,index);
    return {...base,response_type:"multiple_choice",choices,correct_index:choices.indexOf(original[0]),explanation:`${spec.work}\n\nจึงเลือกคำตอบ ${answerText}`};
  }
  if(mode==="numeric") return {...base,response_type:"numeric",answer:{value:spec.value,unit:spec.unit,tolerance:spec.tolerance},verification:{kind:"literal",value:spec.value},explanation:`${spec.work}\n\nคำตอบ ${answerText}`};
  return {...base,response_type:mode,answer:{value:answerText,unit:""},explanation:mode==="written_solution"?`${answerText}\n\nเกณฑ์ตรวจคำตอบ: ${spec.work}`:spec.work};
}

function lab(){return [
 mc("ต้องเตรียมสารละลายมาตรฐานปริมาตร 250.0 mL อุปกรณ์ใดควรใช้กำหนดปริมาตรสุดท้าย", "ขวดวัดปริมาตร 250.0 mL",["บีกเกอร์ 250 mL","กระบอกตวง 250 mL","ขวดรูปชมพู่ 250 mL"],"ขวดวัดปริมาตรถูกสอบเทียบให้มีปริมาตรถึงขีดที่อุณหภูมิกำหนด จึงเหมาะกับการเตรียมสารละลายมาตรฐาน","เลือกอุปกรณ์จากความจุที่พิมพ์เท่ากันโดยไม่ดูความแม่น","volumetric glassware",1),
 mc("เมื่อเจือจางกรดเข้มข้นด้วยน้ำ วิธีใดปลอดภัยกว่า", "เติมกรดลงในน้ำช้า ๆ พร้อมคนและระบายความร้อน",["เติมน้ำลงกรดรวดเดียว","ผสมในภาชนะปิดสนิท","อุ่นกรดก่อนเติมน้ำ"],"การเจือจางคายความร้อน การให้กรดปริมาณน้อยกระจายในน้ำมากช่วยลดการเดือดเฉพาะที่และการกระเด็น","จำคำว่าเติมน้ำก่อนโดยไม่พิจารณาทิศการเติม","laboratory safety",1),
 mc("สารละลายหกรดลงบนโต๊ะ ขั้นแรกควรทำอย่างไร", "แจ้งผู้ควบคุมและกั้นพื้นที่ก่อนใช้ชุดจัดการสารหกที่เหมาะสม",["เช็ดด้วยมือเปล่า","เทลงอ่างทันที","เปิดพัดลมเป่าให้แห้ง"],"ต้องประเมินชนิด ปริมาณ และอันตรายก่อนจัดการตาม SDS และแผนฉุกเฉินของห้องปฏิบัติการ","รีบทำความสะอาดโดยไม่ประเมินความเสี่ยง","spill response",2),
 mc("การอ่านก้น meniscus ของสารละลายใสควรวางตาอย่างไร", "ระดับสายตาเดียวกับก้น meniscus",["มองจากด้านบน","มองจากด้านล่าง","เอียงภาชนะเข้าหาตา"],"วางตาระดับเดียวกับผิวโค้งช่วยลด parallax error และอ่านตำแหน่งก้น meniscus ได้สม่ำเสมอ","ลดความคลาดด้วยการมองใกล้ที่สุดแม้มุมเอียง","volume reading",1),
 calc("ค่าที่ยอมรับคือ 20.00 mL แต่วัดได้ 19.86 mL จงหาร้อยละความคลาดเคลื่อนสัมบูรณ์",0.700,"%","ใช้ $|19.86-20.00|/20.00\times100=0.700\%$","หารด้วยค่าที่วัดแทนค่ารับรอง","measurement error",2,.005),
 calc("ชั่งภาชนะเปล่า 32.418 g และภาชนะพร้อมสาร 35.672 g จงหามวลสาร",3.254,"g","หักมวลภาชนะ $35.672-32.418=3.254\ \mathrm{g}$ และรักษาตำแหน่งทศนิยม","บวกมวลภาชนะแทนการหัก tare","weighing by difference",2,.002),
 calc("ปิเปตมีค่ารับรอง 10.00 mL แต่วัดน้ำได้เฉลี่ย 9.94 mL จงหาค่า bias แบบ measured−accepted",-0.060,"mL","คำนวณ bias $=9.94-10.00=-0.060\ \mathrm{mL}$ เครื่องมือให้ค่าต่ำกว่าค่ารับรอง","ใช้ค่าสัมบูรณ์จนทิศของ bias หายไป","bias and calibration",3,.003),
 calc("การวัดซ้ำ 4 ครั้งได้ 10.02, 10.00, 9.98 และ 10.00 mL จงหาค่าเฉลี่ย",10.000,"mL","รวมค่าได้ 40.00 mL แล้วหาร 4 จึงได้ค่าเฉลี่ย 10.000 mL","เลือกค่ากลางหนึ่งค่ามาแทนค่าเฉลี่ย","replicate statistics",2,.003),
 mc("เหตุใดไม่ควรดูดสารด้วยปาก", "เสี่ยงรับสารเข้าสู่ร่างกายและควบคุมปริมาตรไม่ได้",["ทำให้แก้วเปลี่ยนสี","ทำให้สารมีมวลโมลาร์ลดลง","ทำให้ความดันบรรยากาศเพิ่ม"],"ต้องใช้ pipette aid เพราะช่วยแยกผู้ใช้จากสารและควบคุมการดูด–ปล่อยอย่างปลอดภัย","คิดว่าทำได้ถ้าสารไม่มีสีหรือกลิ่น","pipetting safety",1),
 mc("ของเสียที่มีไอออนโลหะหนักควรจัดการอย่างไร", "แยกลงภาชนะของเสียที่ติดฉลากตามระบบห้องปฏิบัติการ",["เทลงท่อน้ำพร้อมน้ำมาก ๆ","รวมกับขยะทั่วไป","ระเหยให้แห้งกลางโต๊ะ"],"โลหะหนักต้องแยกเก็บเพื่อป้องกันการปนเปื้อนและส่งกำจัดตามข้อกำหนด ไม่ควรเจือจางเพื่อหลีกเลี่ยงการจัดการ","คิดว่าความเข้มข้นต่ำทำให้เททิ้งได้เสมอ","waste segregation",2)
 ];}

function atomic(count){const out=[];for(let i=0;i<count;i++){
  const k=i%5;
  if(k===0){const low=40+(i%7)*2,high=low+2,p=.55+(i%4)*.08,avg=round(low*p+high*(1-p),2);out.push(calc(`ธาตุ X มีไอโซโทปมวล ${low} และ ${high} โดยไอโซโทปมวล ${low} มีสัดส่วน ${(p*100).toFixed(0)}% จงหามวลอะตอมเฉลี่ย`,avg,"u",`ใช้ค่าเฉลี่ยถ่วงน้ำหนัก m_avg=${low}(${p.toFixed(2)})+${high}(${(1-p).toFixed(2)})=${avg} u`,`เฉลี่ยเลขมวลโดยไม่ถ่วงสัดส่วน`,"isotope abundance",2));}
  else if(k===1){const lambda=350+(i*17)%280,e=round(119626/lambda,1);out.push(calc(`โฟตอนมีความยาวคลื่น ${lambda} nm จงหาพลังงานต่อโมล กำหนด $hcN_A=119626\ \mathrm{kJ\,nm\,mol^{-1}}$`,e,"kJ mol^-1",`ใช้ $E=hcN_A/\lambda=119626/${lambda}=${e}\ \mathrm{kJ\,mol^{-1}}$`,`คูณความยาวคลื่นแทนการหาร`,"photon energy",3));}
  else if(k===2){const halves=2+i%4,start=80+(i%3)*40,remain=start/2**halves;out.push(calc(`สารกัมมันตรังสีเริ่มต้น ${start} mg ผ่านไป ${halves} ครึ่งชีวิต จะเหลือกี่ mg`,remain,"mg",`หลัง ${halves} ครึ่งชีวิต ปริมาณเหลือ $${start}(1/2)^{${halves}}=${remain}\ \mathrm{mg}$`,`ลบครึ่งหนึ่งเพียงครั้งเดียว`,"nuclear half-life",2));}
  else if(k===3){const z=12+(i%12),charge=(i%3)+1,e=z-charge;out.push(calc(`อะตอม X มีเลขอะตอม ${z} เกิดไอออน $X^{${charge}+}$ จงหาจำนวนอิเล็กตรอน`,e,"ตัว",`ไอออนบวกสูญเสียอิเล็กตรอน ${charge} ตัว จึงเหลือ $${z}-${charge}=${e}$ ตัว`,`บวกประจุให้จำนวนอิเล็กตรอน`,"ions and particles",1,.01));}
  else {const n1=2+(i%3),n2=n1+1+Math.floor(i/15),delta=round(13.6*(1/n1**2-1/n2**2),3);out.push(calc(`อะตอมไฮโดรเจนเปลี่ยนจาก n=${n2} ลง n=${n1} จงหาพลังงานโฟตอนเป็น eV จาก $13.6(1/n_f^2-1/n_i^2)$`,delta,"eV",`แทนระดับปลาย ${n1} และระดับต้น ${n2} ได้ $13.6(1/${n1}^2-1/${n2}^2)=${delta}\ \mathrm{eV}$`,`สลับระดับจนพลังงานติดลบ`,"bohr transition",4));}
}return out;}

const elements=[
 {symbol:"Li",group:1,period:2,partner:"C",oxide:{stem:"Li2O มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์เบส",explanation:"Li2O เป็นออกไซด์ของโลหะแอลคาไลและทำปฏิกิริยากับน้ำให้ LiOH จึงจัดเป็นออกไซด์เบส"}},
 {symbol:"Be",group:2,period:2,partner:"Mg",oxide:{stem:"BeO มีแนวโน้มกรด–เบสแบบใด",answer:"amphoteric oxide",explanation:"BeO ทำปฏิกิริยาได้ทั้งกับกรดและเบสแก่ภายใต้สภาวะเหมาะสม จึงเป็น amphoteric oxide"}},
 {symbol:"B",group:13,period:2,partner:"N",oxide:{stem:"B2O3 มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์กรด",explanation:"B2O3 เป็นออกไซด์โคเวเลนต์ของกึ่งโลหะและทำปฏิกิริยากับเบสให้ borate จึงจัดเป็นออกไซด์กรด"}},
 {symbol:"C",group:14,period:2,partner:"B",oxide:{stem:"CO2 มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์กรด",explanation:"CO2 ละลายน้ำเกิดกรดคาร์บอนิกและทำปฏิกิริยากับเบสให้ carbonate จึงเป็นออกไซด์กรด"}},
 {symbol:"N",group:15,period:2,partner:"P",oxide:{stem:"N2O5 มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์กรด",explanation:"N2O5 เป็นแอนไฮไดรด์ของกรดไนตริก จึงเป็นออกไซด์กรด"}},
 {symbol:"O",group:16,period:2,partner:"S",oxide:{stem:"ข้อใดอธิบาย OF2 ได้ถูกต้อง",answer:"เป็น oxygen fluoride โดย O มีเลขออกซิเดชัน +2",distractors:["เป็น fluorine oxide โดย F มีเลขออกซิเดชัน +1","เป็นออกไซด์ไอออนิกของ F+ กับ O2−","O และ F มีเลขออกซิเดชันเป็นศูนย์"],explanation:"F มีค่าอิเล็กโทรเนกาติวิตีสูงกว่า O และมีเลขออกซิเดชัน −1 ใน OF2 ทำให้ O เป็น +2 สารนี้จึงเรียก oxygen fluoride ไม่ใช่ออกไซด์ของ F"}},
 {symbol:"F",group:17,period:2,partner:"Be",oxide:{stem:"เหตุใดจึงไม่จัด OF2 เป็นออกไซด์ของฟลูออรีน",answer:"F มีเลขออกซิเดชัน −1 และสารนี้เป็น oxygen fluoride",distractors:["F มีเลขออกซิเดชัน +1 จึงเป็น fluorine oxide","O มีค่าอิเล็กโทรเนกาติวิตีสูงกว่า F","F สร้างออกไซด์เบสได้เหมือนโลหะหมู่ 1"],explanation:"ฟลูออรีนมีค่าอิเล็กโทรเนกาติวิตีสูงสุดและมีเลขออกซิเดชัน −1 ในสารประกอบ จึงไม่เกิด fluorine oxide ที่ F มีเลขออกซิเดชันบวก"}},
 {symbol:"Na",group:1,period:3,partner:"Mg",oxide:{stem:"Na2O มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์เบส",explanation:"Na2O เป็นออกไซด์ไอออนิกของโลหะแอลคาไลและให้ NaOH เมื่อทำปฏิกิริยากับน้ำ"}},
 {symbol:"Mg",group:2,period:3,partner:"P",oxide:{stem:"MgO มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์เบส",explanation:"MgO ทำปฏิกิริยากับกรดให้เกลือและน้ำ จึงจัดเป็นออกไซด์เบส"}},
 {symbol:"Al",group:13,period:3,partner:"Si",oxide:{stem:"Al2O3 มีแนวโน้มกรด–เบสแบบใด",answer:"amphoteric oxide",explanation:"Al2O3 ทำปฏิกิริยาได้ทั้งกับกรดและเบสแก่ภายใต้สภาวะเหมาะสม จึงเป็น amphoteric oxide"}},
 {symbol:"Si",group:14,period:3,partner:"C",oxide:{stem:"SiO2 มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์กรด",explanation:"SiO2 ทำปฏิกิริยากับเบสแก่ให้ silicate จึงจัดเป็นออกไซด์กรด แม้ไม่ละลายน้ำง่าย"}},
 {symbol:"P",group:15,period:3,partner:"Si",oxide:{stem:"P4O10 มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์กรด",explanation:"P4O10 เป็นแอนไฮไดรด์ของกรดฟอสฟอริก จึงเป็นออกไซด์กรด"}},
 {symbol:"S",group:16,period:3,partner:"O",oxide:{stem:"SO3 มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์กรด",explanation:"SO3 เป็นแอนไฮไดรด์ของกรดซัลฟิวริก จึงเป็นออกไซด์กรด"}},
 {symbol:"Cl",group:17,period:3,partner:"F",oxide:{stem:"Cl2O7 มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์กรด",explanation:"Cl2O7 เป็นแอนไฮไดรด์ของกรดเปอร์คลอริก จึงเป็นออกไซด์กรด"}},
 {symbol:"K",group:1,period:4,partner:"Na",oxide:{stem:"K2O มีแนวโน้มกรด–เบสแบบใด",answer:"ออกไซด์เบส",explanation:"K2O เป็นออกไซด์ไอออนิกของโลหะแอลคาไลและให้ KOH เมื่อทำปฏิกิริยากับน้ำ"}},
];
const elementBySymbol=new Map(elements.map((element)=>[element.symbol,element]));
function periodic(count){const out=[];for(let i=0;i<count;i++){
 const a=elements[Math.floor(i/4)],b=elementBySymbol.get(a.partner),mode=i%4;
 if(mode===0){const alternatives=[1,2,13,14,15,16,17].filter((group)=>group!==a.group);out.push(mc(`ธาตุ ${a.symbol} อยู่หมู่และคาบใด`,`หมู่ ${a.group} คาบ ${a.period}`,[`หมู่ ${alternatives[0]} คาบ ${a.period}`,`หมู่ ${a.group} คาบ ${a.period===2?3:2}`,`หมู่ ${alternatives.at(-1)} คาบ ${a.period===4?3:a.period+1}`],`ตำแหน่งของ ${a.symbol} คือหมู่ ${a.group} คาบ ${a.period} ตามจำนวนเวเลนซ์อิเล็กตรอนและระดับพลังงานหลักสูงสุด`,`สลับความหมายของหมู่กับคาบ`,"group period configuration",1));}
 else if(mode===1){const samePeriod=a.period===b.period,correct=samePeriod?(a.group<b.group?a:b):(a.period>b.period?a:b);out.push(mc(`เปรียบเทียบ ${a.symbol} กับ ${b.symbol} ธาตุใดมีรัศมีอะตอมใหญ่กว่าตามแนวโน้มหลัก`,correct.symbol,[correct===a?b.symbol:a.symbol,"เท่ากันเสมอ","สรุปไม่ได้แม้ทราบตำแหน่ง"],samePeriod?`ทั้งคู่อยู่คาบ ${a.period} และรัศมีโดยทั่วไปลดจากซ้ายไปขวา จึงได้ ${correct.symbol} ใหญ่กว่า`:`ทั้งคู่อยู่หมู่ ${a.group} และรัศมีเพิ่มเมื่อลงด้านล่าง จึงได้ ${correct.symbol} ใหญ่กว่า`,`จำทิศของรัศมีกลับกับพลังงานไอออไนเซชัน`,"atomic radius trend",2));}
 else if(mode===2){const samePeriod=a.period===b.period,correct=samePeriod?(a.group>b.group?a:b):(a.period<b.period?a:b);out.push(mc(`เปรียบเทียบ ${a.symbol} กับ ${b.symbol} ธาตุใดมีพลังงานไอออไนเซชันลำดับแรกสูงกว่าโดยแนวโน้มทั่วไป`,correct.symbol,[correct===a?b.symbol:a.symbol,"เท่ากัน","ขึ้นกับมวลอะตอมเท่านั้น"],samePeriod?`ทั้งคู่อยู่คาบ ${a.period} และพลังงานไอออไนเซชันโดยทั่วไปเพิ่มจากซ้ายไปขวา จึงได้ ${correct.symbol} สูงกว่า`:`ทั้งคู่อยู่หมู่ ${a.group} และพลังงานไอออไนเซชันโดยทั่วไปลดเมื่อลงด้านล่าง จึงได้ ${correct.symbol} สูงกว่า`,`ใช้แนวโน้มรัศมีในทิศเดียวกัน`,"ionization energy trend",2));}
 else {const distractors=a.oxide.distractors??["ออกไซด์เบส","ออกไซด์กรด","amphoteric oxide","ออกไซด์เป็นกลาง"].filter((choice)=>choice!==a.oxide.answer).slice(0,3);out.push(mc(a.oxide.stem,a.oxide.answer,distractors,a.oxide.explanation,"เหมารวมชนิดออกไซด์จากตำแหน่งธาตุโดยไม่ตรวจสูตรและเลขออกซิเดชันจริง","oxide acid base",3));}
 }return out;}

const species=[
 ["CO2","linear","ไม่มีขั้ว",2,0],["BF3","trigonal planar","ไม่มีขั้ว",3,0],["CH4","tetrahedral","ไม่มีขั้ว",4,0],["NH3","trigonal pyramidal","มีขั้ว",3,1],["H2O","bent","มีขั้ว",2,2],["PCl5","trigonal bipyramidal","ไม่มีขั้ว",5,0],["SF6","octahedral","ไม่มีขั้ว",6,0],["SO2","bent","มีขั้ว",2,1],["ClF3","T-shaped","มีขั้ว",3,2],["XeF4","square planar","ไม่มีขั้ว",4,2],["SF4","seesaw","มีขั้ว",4,1],["BeCl2","linear","ไม่มีขั้ว",2,0]
];
function bonding(count){const out=[];for(let i=0;i<count;i++){
 const mode=i%5,s=species[Math.floor(i/5)%species.length],domains=s[3]+s[4],electronGeometry=domains===2?"linear":domains===3?"trigonal planar":domains===4?"tetrahedral":domains===5?"trigonal bipyramidal":"octahedral",hybrid=domains===2?"sp":domains===3?"sp2":domains===4?"sp3":domains===5?"sp3d":"sp3d2";
 if(mode===0)out.push(mc(`${s[0]} มีรูปร่างโมเลกุลใดตาม VSEPR`,s[1],["linear","trigonal planar","bent","tetrahedral","trigonal pyramidal","seesaw","T-shaped","square planar","trigonal bipyramidal","octahedral"].filter(x=>x!==s[1]).slice(0,3),`${s[0]} มีพันธะรอบอะตอมกลาง ${s[3]} บริเวณและ lone pair ${s[4]} คู่ จึงมีรูปร่าง ${s[1]}`,`ใช้ electron-domain geometry แทน molecular geometry เมื่อมี lone pair`,`vsepr geometry`,2));
 else if(mode===1)out.push(mc(`${s[0]} มีขั้วโมเลกุลหรือไม่`,s[2],[s[2]==="มีขั้ว"?"ไม่มีขั้ว":"มีขั้ว","สรุปจากชนิดพันธะไม่ได้เลย","มีขั้วเฉพาะสถานะแก๊ส"],`ต้องรวมเวกเตอร์ dipole ตามรูปร่าง ${s[1]} สำหรับ ${s[0]} ผลรวมทำให้โมเลกุล${s[2]}`,`เห็นพันธะมีขั้วแล้วสรุปโมเลกุลมีขั้วโดยไม่รวมเวกเตอร์`,`molecular polarity`,2));
 else if(mode===2)out.push(calc(`${s[0]} มี electron domains รอบอะตอมกลางทั้งหมดกี่บริเวณ`,domains,"บริเวณ",`นับพันธะหลายเป็นหนึ่งบริเวณต่อทิศและนับ lone pair ด้วย จึงได้ ${s[3]}+${s[4]}=${domains} บริเวณ`,`นับเส้นพันธะแต่ละเส้นแทนบริเวณอิเล็กตรอน`,`electron domains`,2,.01));
 else if(mode===3)out.push(mc(`electron-domain geometry รอบอะตอมกลางของ ${s[0]} คือข้อใด`,electronGeometry,["linear","trigonal planar","tetrahedral","trigonal bipyramidal","octahedral"].filter(x=>x!==electronGeometry).slice(0,3),`จำนวน electron domains เท่ากับ ${domains} จึงจัดเป็น ${electronGeometry} ก่อนหักตำแหน่ง lone pair ออกจากชื่อรูปร่างโมเลกุล`,`ใช้ molecular geometry เป็น electron geometry โดยไม่คืน lone pair`,`electron geometry`,3));
 else out.push(mc(`แบบจำลอง hybridization ที่สอดคล้องกับ ${domains} electron domains ของ ${s[0]} คือข้อใด`,hybrid,["sp","sp2","sp3","sp3d","sp3d2"].filter(x=>x!==hybrid).slice(0,3),`${domains} electron domains สอดคล้องกับแบบจำลอง ${hybrid} ในกรอบ VSEPR/hybridization ระดับมัธยม`,`นับจำนวนพันธะ π เป็น hybrid orbital เพิ่ม`,`hybridization model`,3));
}return out;}

function mole(count){const out=[];for(let i=0;i<count;i++){
 const k=i%4;
 if(k===0){const mass=round(5+i/10,1),molar=40+(i%6)*10,n=round(mass/molar,4);out.push(calc(`สารบริสุทธิ์มวล ${mass.toFixed(1)} g มีมวลโมลาร์ ${molar}.0 g mol−1 จงหาจำนวนโมล`,n,"mol",`ใช้ $n=m/M=${mass}/${molar}=${n}\ \mathrm{mol}$`,`คูณมวลกับมวลโมลาร์`,"mass mole conversion",1));}
 else if(k===1){const n=0.10+(i%7)*.025,ratio=2+(i%3),prod=round(n*ratio,3);out.push(calc(`สาร A ${n.toFixed(3)} mol ทำปฏิกิริยาให้ผลิตภัณฑ์ P ในอัตราส่วน A:P = 1:${ratio} เมื่อ A หมด จงหาโมล P`,prod,"mol",`คูณด้วยอัตราส่วนสัมประสิทธิ์ $${n.toFixed(3)}\times${ratio}=${prod}\ \mathrm{mol}$`,`ใช้อัตราส่วนกลับ`,"stoichiometric ratio",2));}
 else if(k===2){const theo=round(8+i*.2,1),yieldp=72+(Math.floor(i/4)%6)*4,actual=round(theo*yieldp/100,2);out.push(calc(`ผลได้ทฤษฎี ${theo.toFixed(1)} g และ percent yield ${yieldp}% จงหามวลผลิตภัณฑ์จริง`,actual,"g",`มวลจริง $=${yieldp}/100\times${theo}=${actual}\ \mathrm{g}$`,`หารด้วย percent yield แทนคูณ`,"percent yield",2));}
 else {const formulas=[[1,4],[2,6],[3,8],[4,10],[5,12],[6,14],[2,4],[3,4],[4,6],[5,8],[6,10],[7,12],[6,6]],atoms=formulas[Math.floor(i/4)],formula=`C${atoms[0]===1?"":atoms[0]}H${atoms[1]}`,molar=12*atoms[0]+atoms[1],c=100*12*atoms[0]/molar,h=100*atoms[1]/molar,ratio=atoms[1]/atoms[0],ratioC=c/12;out.push(calc(`ไฮโดรคาร์บอนตัวอย่างมี C ${c.toFixed(2)}% และ H ${h.toFixed(2)}% โดยมวล ถ้าคิดตัวอย่าง 100 g จงหาอัตราส่วน mol H ต่อ mol C`,round(ratio,2),"",`mol C $=${c.toFixed(2)}/12=${round(ratioC,4)}$ และ mol H $=${h.toFixed(2)}/1=${h.toFixed(2)}$ ดังนั้น H:C $=${ratio.toFixed(2)}$ ซึ่งสอดคล้องกับอัตราส่วนใน ${formula}`,`ใช้อัตราส่วนร้อยละมวลเป็นอัตราส่วนอะตอมทันที`,"empirical formula",3));}
}return out;}

function gases(count){const out=[];for(let i=0;i<count;i++){
 const k=i%4;
 if(k===0){const n=round(.2+i*.01,2),T=280+i*2,P=1+(i%4)*.5,V=round(n*.082057*T/P,2);out.push(calc(`แก๊สอุดมคติ ${n.toFixed(2)} mol ที่ ${T} K และ ${P.toFixed(2)} atm มีปริมาตรกี่ลิตร กำหนด R=0.082057`,V,"L",`ใช้ $V=nRT/P=(${n.toFixed(2)})(0.082057)(${T})/${P.toFixed(2)}=${V}\ \mathrm{L}$`,`ใช้หน่วยอุณหภูมิผิดหรือย้าย P ผิดข้าง`,"ideal gas law",2));}
 else if(k===1){const V1=round(2+i*.05,2),T1=280+i,T2=T1+40,V2=round(V1*T2/T1,2);out.push(calc(`แก๊สที่ความดันคงที่มีปริมาตร ${V1.toFixed(2)} L ที่ ${T1} K เมื่ออุณหภูมิเป็น ${T2} K จะมีปริมาตรกี่ลิตร`,V2,"L",`ใช้ $V_1/T_1=V_2/T_2$ จึงได้ $V_2=${V1}(${T2})/${T1}=${V2}\ \mathrm{L}$`,`ใช้อุณหภูมิเซลเซียสหรือกลับอัตราส่วน`,"combined gas law",2));}
 else if(k===2){const p1=round(.2+i*.01,2),p2=round(.35+i*.005,3),pt=round(p1+p2,3);out.push(calc(`ส่วนผสมแก๊สมีความดันย่อย ${p1.toFixed(2)} และ ${p2.toFixed(3)} atm จงหาความดันรวม`,pt,"atm",`กฎของดอลตันให้ $P_T=\sum P_i=${p1.toFixed(2)}+${p2.toFixed(3)}=${pt}\ \mathrm{atm}$`,`คูณความดันย่อยเข้าด้วยกัน`,"dalton law",1));}
 else {const M=28+i,T=300+i,P=1+(i%3)*.5,d=round(P*M/(.082057*T),3);out.push(calc(`แก๊สมวลโมลาร์ ${M} g mol−1 ที่ ${P.toFixed(1)} atm และ ${T} K มีความหนาแน่นเท่าใด กำหนด R=0.082057`,d,"g L^-1",`ใช้ $d=PM/RT=(${P.toFixed(1)})(${M})/(0.082057\times${T})=${d}\ \mathrm{g\,L^{-1}}$`,`ใช้มวลโมลาร์เป็นจำนวนโมล`,"gas density",3));}
}return out;}

function solutions(count){const out=[];for(let i=0;i<count;i++){
 const k=i%5;
 if(k===0){const C1=.5+(i%5)*.25,V1=10+(i%4)*5,V2=100+(i%3)*50,C2=round(C1*V1/V2,3);out.push(calc(`นำสารละลาย ${C1.toFixed(2)} M ปริมาตร ${V1}.0 mL เจือจางเป็น ${V2}.0 mL จงหาความเข้มข้นใหม่`,C2,"mol L^-1",`ใช้ $C_1V_1=C_2V_2$ ได้ $C_2=${C1.toFixed(2)}(${V1})/${V2}=${C2}\ \mathrm{M}$`,`ใช้ปริมาตรตัวทำละลายแทนปริมาตรสุดท้าย`,"dilution",1));}
 else if(k===1){const c1=.1+(i%4)*.1,v1=.1,c2=.2+(i%3)*.1,v2=.15,c=round((c1*v1+c2*v2)/(v1+v2),3);out.push(calc(`ผสมสารชนิดเดียว ${c1.toFixed(2)} M 100 mL กับ ${c2.toFixed(2)} M 150 mL โดยปริมาตรรวมได้ จงหา M สุดท้าย`,c,"mol L^-1",`รวมโมลแล้วหารปริมาตรรวม: $[(${c1.toFixed(2)})(0.100)+(${c2.toFixed(2)})(0.150)]/0.250=${c}\ \mathrm{M}$`,`เฉลี่ยความเข้มข้นโดยไม่ถ่วงปริมาตร`,"mixing solutions",2));}
 else if(k===2){const m=round(.2+i*.01,2),kf=1.86,dt=round(m*kf,2);out.push(calc(`สารไม่แตกตัวมี molality ${m.toFixed(2)} m ในน้ำ จงหาขนาด ΔTf เมื่อ Kf=1.86 °C m−1`,dt,"°C",`ใช้ ΔTf=iKfm=(1)(1.86)(${m.toFixed(2)})=${dt} °C`,`ลืมแยกขนาดการลดจุดเยือกแข็งจากอุณหภูมิสุดท้าย`,"freezing point depression",2));}
 else if(k===3){const M=round(.05+i*.002,3),T=298,pi=round(M*.082057*T,2);out.push(calc(`สารไม่แตกตัว ${M.toFixed(3)} M ที่ 298 K มี osmotic pressure เท่าใด กำหนด R=0.082057`,pi,"atm",`ใช้ π=iMRT=(1)(${M.toFixed(3)})(0.082057)(298)=${pi} atm`,`ใช้ molality แทน molarity โดยไม่ตรวจนิยาม`,"osmotic pressure",3));}
 else {const kH=round(.0012+i*.00002,5),P=round(1+i*.02,2),c=round(kH*P,5);out.push(calc(`กฎ Henry ให้ C=kHP โดย kH=${kH.toFixed(5)} mol L−1 atm−1 ที่ ${P.toFixed(2)} atm จงหา C`,c,"mol L^-1",`แทนค่า C=(${kH.toFixed(5)})(${P.toFixed(2)})=${c} mol L−1`,`หารด้วยความดันทั้งที่นิยามให้ C=kHP`,"henry law",2));}
}return out;}

function solids(count){const out=[];for(let i=0;i<count;i++){
 const k=i%4;
 if(k===0){const type=[["simple cubic",1],["body-centered cubic",2],["face-centered cubic",4]][Math.floor(i/4)%3],cells=2+Math.floor(i/4),atoms=type[1]*cells;out.push(calc(`ผลึกแบบ ${type[0]} จำนวน ${cells} หน่วยเซลล์ มีอะตอมสุทธิรวมกี่อะตอม`,atoms,"อะตอม",`หนึ่งหน่วยเซลล์แบบ ${type[0]} มีสุทธิ ${type[1]} อะตอม ดังนั้น ${cells} เซลล์มี ${type[1]}×${cells}=${atoms} อะตอม`,`นับอะตอมที่เห็นเต็มทุกตำแหน่งโดยไม่แบ่งร่วม`,"unit cell counting",2,.01));}
 else if(k===1){const n=[1,2,4][i%3],M=40+(i%5)*20,a=300+(i%6)*20,rho=round(n*M/(6.022e23*(a*1e-10)**3),3);out.push(calc(`ผลึกมี ${n} formula units ต่อเซลล์ มวลโมลาร์ ${M} g mol−1 และด้านยาว ${a} pm จงหาความหนาแน่น`,rho,"g cm^-3",`ใช้ $\rho=ZM/(N_Aa^3)$ และแปลง ${a} pm เป็น ${a}×10−10 cm ได้ $\rho=${rho}\ \mathrm{g\,cm^{-3}}$`,`ไม่ยกกำลังสามหรือแปลง pm เป็น cm ผิด`,"crystal density",4));}
 else if(k===2){const lambda=.154,n=1,theta=round(20+i*.5,1),d=round(n*lambda/(2*Math.sin(theta*Math.PI/180)),3);out.push(calc(`รังสี X ความยาวคลื่น ${lambda} nm ให้พีกอันดับหนึ่งที่ θ=${theta.toFixed(1)}° จงหา d จาก nλ=2d sinθ`,d,"nm",`จัดรูป d=λ/(2 sin ${theta.toFixed(1)}°)=${d} nm`,`ใช้มุม 2θ แทน θ โดยไม่ตรวจนิยาม`,"bragg diffraction",4));}
 else {const facts=[
 mc("บนเส้นสมดุลของแผนภาพวัฏภาคหมายถึงอะไร","สองเฟสอยู่ร่วมกันที่สมดุล",["มีเฟสเดียวเท่านั้น","อุณหภูมิเป็นศูนย์","ความดันเปลี่ยนไม่ได้"],"เส้นแบ่งเฟสคือชุดอุณหภูมิและความดันที่สองเฟสมีศักย์เคมีเท่ากันและอยู่ร่วมกันได้","คิดว่าเส้นเป็นพื้นที่ของเฟสใหม่","phase diagram",2),
 mc("จุดวิกฤตหมายถึงอะไร","ปลายเส้นสมดุลของเหลว–ไอที่แยกสองเฟสไม่ได้",["จุดที่ของแข็งละลายหมด","จุดสามสถานะ","จุดเยือกแข็งปกติ"],"เหนือ critical point ของเหลวกับแก๊สต่อเนื่องกันเป็น supercritical fluid ไม่มีเส้นแบ่งเฟสแบบเดิม","สับสน critical point กับ triple point","phase diagram",2),
 mc("จุดสามสถานะบนแผนภาพวัฏภาคคืออะไร","ของแข็ง ของเหลว และไออยู่ร่วมกันที่สมดุล",["มีของเหลวอย่างเดียว","สิ้นสุดเส้นของเหลว–ไอ","จุดเดือดที่ 1 atm เสมอ"],"triple point เป็นอุณหภูมิและความดันเฉพาะที่สามเฟสมีสมดุลพร้อมกัน","คิดว่าเป็นการผสมสารสามชนิด","phase diagram",2),
 mc("ของแข็งผลึกต่างจากของแข็งอสัณฐานอย่างไร","ผลึกมี long-range order ชัดเจน",["ผลึกไม่มีหน่วยซ้ำ","อสัณฐานมีจุดหลอมเหลวคมกว่าเสมอ","ผลึกไม่มีแรงยึดเหนี่ยว"],"ผลึกมีการเรียงตัวเป็นคาบระยะไกล ส่วนอสัณฐานขาด long-range periodic order และมักอ่อนตัวเป็นช่วง","ใช้ความใสเป็นเกณฑ์เดียว","solid structure",2),
 mc("เมื่อแรงยึดเหนี่ยวระหว่างโมเลกุลเพิ่มขึ้น ความดันไอที่อุณหภูมิเดียวกันมักเป็นอย่างไร","ลดลง",["เพิ่มขึ้น","คงที่เสมอ","เป็นศูนย์ทุกกรณี"],"แรงยึดเหนี่ยวมากทำให้โมเลกุลหลุดสู่ไอได้ยากขึ้น จึงมีความดันไอต่ำลงที่อุณหภูมิเดียวกัน","คิดว่าแรงมากผลักโมเลกุลออกจากผิว","liquid vapor pressure",2),
 mc("การเดือดเกิดเมื่อเงื่อนไขใด","ความดันไอเท่ากับความดันภายนอก",["อุณหภูมิถึง 100°C ทุกสาร","แรงยึดเหนี่ยวหายไป","ของเหลวมีมวลเป็นศูนย์"],"ฟองไอคงอยู่ได้เมื่อ vapor pressure สมดุลกับแรงกดภายนอก จุดเดือดจึงเปลี่ยนตามความดัน","จำ 100°C เป็นนิยามของการเดือด","boiling",1),
 mc("เหตุใดน้ำแข็งลอยบนน้ำได้","โครงข่ายไฮโดรเจนบอนด์ของน้ำแข็งทำให้ความหนาแน่นต่ำกว่า",["น้ำแข็งไม่มีมวล","น้ำแข็งเป็นแก๊ส","น้ำของเหลวไม่มีพันธะไฮโดรเจน"],"โครงสร้างผลึกเปิดของน้ำแข็งมีปริมาตรต่อมวลมากกว่าน้ำของเหลว จึงมีความหนาแน่นต่ำกว่า","สรุปจากอุณหภูมิต่ำอย่างเดียว","water anomaly",2),
 mc("surface tension ของของเหลวเกิดจากอะไร","แรงดึงสุทธิของโมเลกุลที่ผิวเข้าสู่ของเหลว",["แรงโน้มถ่วงหายไป","ผิวไม่มีโมเลกุล","ความดันไอเป็นศูนย์"],"โมเลกุลผิวมีเพื่อนบ้านไม่สมมาตรจึงมีพลังงานผิวและแนวโน้มลดพื้นที่ผิว","คิดว่าผิวเป็นเยื่อชนิดใหม่","surface tension",2),
 mc("capillary rise เด่นเมื่อใด","adhesion กับผนังมากพอเมื่อเทียบกับ cohesion",["ไม่มีแรงยึดเหนี่ยวใด","หลอดยิ่งกว้างยิ่งสูงเสมอ","ของเหลวไม่เปียกผิว"],"การเปียกผิวและแรงตึงผิวทำให้ของเหลวโค้งและยกตัว โดยหลอดแคบให้ความสูงเด่นกว่า","อธิบายด้วยแรงดันอากาศอย่างเดียว","capillarity",3),
 mc("การระเหยต่างจากการเดือดอย่างไร","การระเหยเกิดที่ผิวได้ทุกอุณหภูมิ ส่วนการเดือดเกิดทั่วของเหลวเมื่อความดันไอพอ",["การระเหยเกิดเฉพาะ 100°C","การเดือดเกิดที่ผิวเท่านั้น","สองคำไม่มีความต่าง"],"โมเลกุลพลังงานสูงหลุดจากผิวได้ก่อนจุดเดือด แต่ฟองไอทั่วของเหลวต้องเอาชนะแรงกดภายนอก","ใช้ความเร็วเป็นนิยามเดียว","evaporation boiling",2)
 ];out.push(facts[Math.floor(i/4)]);}
}return out;}

const orgFacts=[
 ["การเติม HBr กับ propene โดยไม่มี peroxide ให้ผลิตภัณฑ์หลักใด","2-bromopropane",["1-bromopropane","propanol","propane"],"การเติมแบบ electrophilic ตาม Markovnikov ผ่านคาร์โบแคตไอออนที่เสถียรกว่า จึงให้ 2-bromopropane","ใช้ anti-Markovnikov โดยไม่เห็นเงื่อนไข radical","alkene addition"],
 ["oxidation ของ primary alcohol แบบควบคุมอาจให้สารใดก่อน","aldehyde",["ketone เท่านั้น","alkane","amide"],"primary alcohol สูญเสียไฮโดรเจนให้ aldehyde และอาจถูกออกซิไดซ์ต่อเป็น carboxylic acid","คิดว่า alcohol ทุกชนิดให้ ketone","alcohol oxidation"],
 ["หมู่ฟังก์ชันใดโดยทั่วไปให้ผลบวกกับ Tollens reagent","aldehyde",["alkane","ether","tertiary alcohol"],"aldehyde ถูกออกซิไดซ์ได้ง่ายและรีดิวซ์ silver complex เป็นโลหะเงินภายใต้สภาวะทดสอบ","ใช้สีของสารแทนหมู่ฟังก์ชัน","carbonyl tests"],
 ["ปฏิกิริยาระหว่าง carboxylic acid กับ alcohol ภายใต้กรดให้ผลิตภัณฑ์หลักใด","ester และน้ำ",["amide และ H2","alkene เท่านั้น","alkane และ CO2"],"Fischer esterification เป็นสมดุล nucleophilic acyl substitution ให้ ester กับน้ำ","ลืมว่าปฏิกิริยาเป็นสมดุลและต้องกำจัดน้ำเพื่อดันผลได้","esterification"],
 ["benzene ทำปฏิกิริยา electrophilic substitution มากกว่าการเติมเพราะเหตุใด","รักษา aromatic stabilization",["ไม่มีอิเล็กตรอน π","คาร์บอนเป็น sp3 ทั้งหมด","benzene ไม่มีพันธะ"],"การแทนที่คืน aromaticity หลังเสียชั่วคราว ส่วนการเติมทำลายระบบ π aromatic ที่มีเสถียรภาพ","คิดว่า benzene เฉื่อยเพราะไม่มี electron density","aromatic substitution"],
 ["SN2 reaction เร็วขึ้นโดยทั่วไปเมื่อใช้ substrate แบบใด","methyl หรือ primary ที่กีดขวางต่ำ",["tertiary ที่กีดขวางสูง","aryl carbon ทุกชนิด","quaternary carbon"],"SN2 เป็น backside attack ขั้นเดียว จึงไวต่อ steric hindrance และเหมาะกับศูนย์ปฏิกิริยาที่เข้าถึงง่าย","เลือก tertiary เพราะ carbocation เสถียรซึ่งเป็นเหตุผลของ SN1","substitution mechanism"],
 ["E2 elimination ต้องการลักษณะสำคัญใด","เบสดึง β-H พร้อม leaving group หลุดในขั้นเดียว",["เกิด carbocation ก่อนเสมอ","ไม่ต้องมี β-H","ต้องใช้น้ำเป็นผลิตภัณฑ์"],"E2 เป็น concerted process และต้องมี geometry ของ β-H กับ leaving group ที่เหมาะสม","สับสนลำดับขั้นกับ E1","elimination mechanism"],
 ["amide มีความไวต่อ nucleophilic acyl substitution ต่ำกว่า acid chloride เพราะเหตุใด","resonance donation ของ N และ leaving group แย่กว่า",["amide ไม่มี carbonyl","acid chloride ไม่มี Cl","amide เป็นไฮโดรคาร์บอน"],"lone pair บน N เพิ่ม resonance stabilization และ amide anion เป็น leaving group ที่ไม่ดี จึงลด reactivity","เรียงอนุพันธ์กรดจากมวลโมลาร์","acid derivatives"],
 ["สัญญาณ IR แรงบริเวณประมาณ 1700 cm−1 มักชี้หมู่ใด","carbonyl C=O",["alkane C–C","O–H stretch เท่านั้น","C–H bend เท่านั้น"],"พันธะ C=O มีการเปลี่ยน dipole เด่นและมักดูดกลืนแรงแถว 1650–1750 cm−1 ตามชนิดสาร","ใช้ peak เดียวสรุปสูตรทั้งหมด","organic spectroscopy"],
 ["สารสูตร C4H8 มี degree of unsaturation เท่าใด",1,["0","2","4"],"DBE=(2C+2−H)/2=(8+2−8)/2=1 จึงมีวงหรือพันธะคู่รวมหนึ่งหน่วย","นับอะตอมออกซิเจนในสูตร DBE ทั้งที่ไม่มีผล","degree of unsaturation"],
 ["2-butene มี geometric isomerism แบบใด","cis/trans",["fac/mer","linkage","ไม่มีไอโซเมอร์"],"คาร์บอนแต่ละตัวของพันธะคู่มีหมู่แทนที่ต่างกัน จึงจัดกลุ่มเหมือนด้านเดียวกันหรือคนละด้านได้","คิดว่าการหมุนพันธะคู่ได้อิสระ","alkene stereochemistry"],
 ["hydration ของ ethene ภายใต้กรดให้ผลิตภัณฑ์หลักใด","ethanol",["ethanal","ethanoic acid","ethyne"],"น้ำเติมข้ามพันธะคู่ของ ethene ภายใต้กรด ให้แอลกอฮอล์ที่มีคาร์บอนสองอะตอมคือ ethanol","เพิ่มออกซิเจนแล้วสรุปเป็น oxidation เสมอ","alkene hydration"],
 ["hydrogenation ของ cyclohexene ด้วย H2/Ni ให้สารใด","cyclohexane",["benzene","cyclohexanol","hexane"],"ไฮโดรเจนเติมข้ามพันธะคู่ C=C โดยโครงวงยังคงอยู่ จึงได้ cyclohexane","คิดว่าตัวเร่งเปิดวงคาร์บอน","alkene reduction"],
 ["secondary alcohol เมื่อ oxidation ตามปกติให้หมู่ฟังก์ชันใด","ketone",["aldehyde","carboxylic acid โดยตรงทุกกรณี","amine"],"คาร์บอนที่จับ OH ใน secondary alcohol สูญเสีย H และสร้าง C=O โดยยังจับคาร์บอนสองด้าน จึงเป็น ketone","ใช้กฎของ primary alcohol กับทุกชนิด","alcohol oxidation"],
 ["tertiary alcohol ต้าน oxidation อ่อนเพราะเหตุใด","ไม่มี H บนคาร์บอนที่จับ OH",["ไม่มีออกซิเจน","ไม่มีพันธะ C–C","เป็นกรดแก่"],"การสร้าง carbonyl แบบปกติต้องดึง H จาก carbinol carbon แต่ tertiary alcohol ไม่มี H ตำแหน่งนั้น","คิดว่าจำนวนหมู่ alkyl มากทำให้ไม่มี lone pair","alcohol oxidation"],
 ["สารใดทำปฏิกิริยากับ NaHCO3 แล้วให้ CO2 ชัดเจน","carboxylic acid",["alcohol ทั่วไป","ketone","ether"],"carboxylic acid เป็นกรดพอถ่ายโปรตอนให้ bicarbonate เกิด carbonic acid ซึ่งสลายเป็น CO2 และน้ำ","ใช้การเกิดฟองระบุสารโดยไม่ทำ blank","functional group tests"],
 ["iodoform test ให้ผลบวกเด่นกับโครงสร้างใด","methyl ketone",["ether","alkane","carboxylate ทุกชนิด"],"หมู่ CH3CO− หรือ alcohol ที่ออกซิไดซ์เป็น methyl ketone ให้ตะกอน CHI3 ภายใต้ I2/OH−","คิดว่าสารที่มี iodine อยู่เดิมเท่านั้นให้ผลบวก","carbonyl tests"],
 ["aniline เป็นเบสน้อยกว่า alkylamine โดยทั่วไปเพราะเหตุใด","lone pair บน N กระจายเข้าสู่วง benzene",["aniline ไม่มี lone pair","benzene เป็นกรดแก่","N มีประจุบวกถาวร"],"resonance delocalization ทำให้ lone pair พร้อมรับโปรตอนน้อยลงเมื่อเทียบกับ alkylamine ที่ไม่มีการกระจายแบบเดียวกัน","ตัดสิน basicity จากมวลโมลาร์","amine basicity"],
 ["phenol เป็นกรดกว่า cyclohexanol เพราะเหตุใด","phenoxide conjugate base เสถียรด้วย resonance",["phenol ไม่มี O–H","cyclohexanol เป็นกรดแก่กว่า","วง benzene ให้โปรตอนเพิ่ม"],"ประจุลบบน phenoxide กระจายร่วมกับวง aromatic ทำให้ conjugate base เสถียรกว่า alkoxide ทั่วไป","อธิบาย acidity จากจำนวนคาร์บอนอย่างเดียว","organic acidity"],
 ["ในการสกัด acid–base จะย้าย carboxylic acid ไปชั้นน้ำได้อย่างไร","เติมเบสให้เกิด carboxylate salt",["เติมกรดแก่ให้เป็นกลาง","เติม alkane","ทำให้เกิด ester ก่อน"],"carboxylate มีประจุและละลายในน้ำมากกว่ารูปกรดเป็นกลาง จึงใช้สลับชั้นแล้วทำกรดคืนได้","คิดว่าสารมีขั้วทุกชนิดอยู่ชั้นน้ำเสมอ","acid base extraction"],
 ["hydrolysis ของ ester ภายใต้เบสเรียกว่าอะไรและให้ผลิตภัณฑ์ใด","saponification ให้ carboxylate กับ alcohol",["hydration ให้ alkene","nitration ให้ nitro ester","reduction ให้ amide"],"OH− โจมตี acyl carbon และผลิตภัณฑ์กรดถูกเปลี่ยนเป็น carboxylate ทำให้ปฏิกิริยาเดินหน้า","เขียน carboxylic acid เป็นผลิตภัณฑ์สุดท้ายในเบสแรงโดยไม่ใส่สมดุล","ester hydrolysis"],
 ["acid chloride มี reactivity สูงใน nucleophilic acyl substitution เพราะเหตุใด","Cl− เป็น leaving group ดีกว่า alkoxide และ amide",["ไม่มี carbonyl","ไม่มีขั้ว","Cl บริจาค resonance แรงกว่า N"],"carbonyl มี electrophilicity สูงและ chloride หลุดได้ดีกว่า leaving groups ของอนุพันธ์กรดที่เสถียรกว่า","เรียงจากจำนวนอะตอม halogen เท่านั้น","acid derivatives"],
 ["การ nitration ของ benzene ใช้ electrophile สำคัญชนิดใด","NO2+",["NO3−","NH2−","N2"],"กรดผสมสร้าง nitronium ion NO2+ ซึ่งโจมตีวงและหลังเสียโปรตอนได้ aromaticity คืน","ใช้ nitrate ion เป็น electrophile โดยตรง","aromatic substitution"],
 ["หมู่ −OH บน benzene ชี้นำ electrophilic substitution ไปตำแหน่งใดโดยทั่วไป","ortho และ para",["meta เท่านั้น","ตำแหน่ง benzylic เท่านั้น","ไม่ชี้นำ"],"lone pair ของ O บริจาคด้วย resonance ทำให้ sigma complex ที่ ortho/para เสถียรกว่า แม้ O มีผลดึงแบบเหนี่ยวนำ","ใช้ electronegativity อย่างเดียวแล้วทำนาย meta","directing effects"],
 ["หมู่ −NO2 บน benzene มีผลชี้นำแบบใด","meta-directing และ deactivating",["ortho/para activating","ไม่ส่งผลต่อวง","ทำให้เกิด addition เท่านั้น"],"NO2 ดึง electron density ด้วย resonance และ inductive effect ทำให้วงไวลดลงและ meta intermediate เสียเปรียบน้อยกว่า","จำหมู่มี N ว่าเป็น electron donor ทุกชนิด","directing effects"],
 ["SN1 reaction มีขั้นกำหนดอัตราที่เกี่ยวข้องกับอะไร","การแตกพันธะให้ carbocation",["การชนพร้อม nucleophile เสมอ","การดึง β-H ขั้นเดียว","การเกิด radical chain"],"rate law ของ SN1 มักขึ้นกับ substrate เพราะ ionization สร้าง carbocation เป็นขั้นช้า","ใช้ความแรง nucleophile เป็นตัวกำหนดอัตราเพียงอย่างเดียว","substitution mechanism"],
 ["polar protic solvent มักช่วย SN1 อย่างไร","solvate ions และช่วยเสถียร transition state ของ ionization",["ทำลาย carbocation ทันทีทุกกรณี","บังคับ backside attack","ทำให้ leaving group เป็นเบสแรง"],"การล้อมประจุช่วยลดพลังงานของ carbocation และ leaving group ที่แยกออก จึงเอื้อต่อ ionization","คิดว่าตัวทำละลายไม่มีผลต่อกลไก","solvent effects"],
 ["strong bulky base มักเพิ่มผลิตภัณฑ์ใดในการ elimination","Hofmann product ที่แทนที่น้อยกว่า",["Markovnikov alcohol","amide","aldehyde"],"เบสกีดขวางเข้าถึง β-H ที่โล่งกว่า จึงอาจให้ alkene แทนที่น้อยกว่าเมื่อเทียบกับเบสเล็ก","ใช้ Zaitsev rule โดยไม่ดู steric effect","elimination selectivity"],
 ["ozonolysis ของ alkene ใช้ประโยชน์หลักเพื่ออะไร","ตัด C=C เป็น carbonyl fragments เพื่ออนุมานตำแหน่งพันธะคู่",["เติม halogen โดยไม่ตัด","สร้าง amide","ลด carbonyl เป็น alcohol"],"ชนิดของ aldehyde/ketone fragments บอกหมู่ที่เคยอยู่บนคาร์บอนของพันธะคู่ จึงใช้วิเคราะห์โครงสร้างได้","รวมคาร์บอนผลิตภัณฑ์ผิดหลังตัดพันธะ","alkene cleavage"],
 ["สารสูตร C6H6 มี degree of unsaturation เท่าใด",4,["1","2","6"],"DBE=(2×6+2−6)/2=4 สอดคล้องกับวงหนึ่งและพันธะคู่สามหน่วยของ benzene","นับพันธะเดี่ยวในวงเป็น DBE","degree of unsaturation"],
 ["สารสูตร C5H10O มี degree of unsaturation เท่าใด",1,["0","2","5"],"ออกซิเจนไม่เข้าในสูตร DBE จึงได้ (2×5+2−10)/2=1","หักออกซิเจนออกจากจำนวนไฮโดรเจน","degree of unsaturation"],
 ["สัญญาณ 1H NMR singlet 9H มักสอดคล้องกับหมู่ใด","tert-butyl ที่โปรตอนเก้าอะตอมสมมูล",["ethyl สองชุด","vinyl proton หนึ่งตัว","aldehyde proton"],"โปรตอน methyl สามกลุ่มที่สมมูลและไม่มีโปรตอนบนคาร์บอนข้างเคียงให้ singlet รวม integration 9H","อ่าน integration เป็นจำนวนพีก","nmr interpretation"],
 ["broad IR band 3200–3600 cm−1 มักสนับสนุนหมู่ใด","O–H",["C=O","C≡N","C–Cl เท่านั้น"],"hydrogen bonding ทำให้ O–H stretch กว้างใน alcohol/phenol ขณะที่ตำแหน่งและรูปร่างต้องใช้ร่วมกับพีกอื่น","ใช้ความกว้างพีกเดียวแยก alcohol กับ phenol แน่นอน","organic spectroscopy"],
 ["mass spectrum molecular ion ช่วยบอกข้อมูลใดโดยตรงที่สุด","มวลโมเลกุลโดยประมาณของโมเลกุลที่ยังไม่แตก",["ตำแหน่ง proton ทุกตัว","สีของสาร","จุดเดือดแน่นอน"],"ค่า m/z ของ molecular ion เมื่อประจุ +1 ให้ nominal molecular mass และ fragmentation ช่วยต่อโครงสร้าง","เลือก base peak เป็น molecular ion เสมอ","mass spectrometry"],
 ["คู่ใดเป็น constitutional isomers","ethanol กับ dimethyl ether",["cis-2-butene กับ trans-2-butene","โครงสร้างกับภาพหมุนเดียวกัน","สารชนิดเดียวต่างสถานะ"],"ทั้งคู่มีสูตร C2H6O แต่การเชื่อมต่ออะตอมต่างกัน เป็น alcohol กับ ether","สับสน constitutional กับ stereoisomer","isomerism"],
 ["คู่ enantiomers มีสมบัติใดเหมือนกันในสภาพแวดล้อม achiral โดยทั่วไป","สมบัติฟิสิกส์ส่วนใหญ่แต่หมุนแสงคนละทิศ",["สูตรโมเลกุลต่างกัน","จุดเดือดต่างมากเสมอ","ไม่มี chirality"],"enantiomers เป็นภาพสะท้อนซ้อนทับไม่ได้ จึงต่างการหมุนแสงและปฏิสัมพันธ์กับสภาพแวดล้อม chiral","คิดว่าภาพสะท้อนทุกคู่เป็นสารเดียวกัน","stereochemistry"],
 ["การลด aldehyde ด้วย NaBH4 ให้ผลิตภัณฑ์หลักใด","primary alcohol",["secondary alcohol","carboxylic acid","alkene"],"hydride เติมที่ carbonyl carbon แล้ว protonation ให้ alcohol โดย aldehyde ให้ primary alcohol","สับสน reduction กับ oxidation","carbonyl reduction"],
 ["Grignard reagent ต้องหลีกเลี่ยงน้ำเพราะเหตุใด","ถูก protonate และสูญเสีย nucleophilicity",["น้ำเป็น leaving group ที่ดีเกินไป","น้ำทำให้ Mg มีมวลเพิ่ม","น้ำสร้าง benzene ทุกกรณี"],"พันธะ C–Mg มีลักษณะคาร์บาเนียนและรับโปรตอนจากน้ำอย่างรวดเร็ว จึงต้องใช้สภาวะแห้ง","คิดว่าน้ำเพียงเจือจางโดยไม่ทำปฏิกิริยา","carbon carbon bond formation"],
 ["การเกิด nylon จาก diamine กับ diacid derivative เป็น polymerization แบบใด","step-growth condensation",["radical chain addition","ionic addition ของ alkene","ไม่มีโมเลกุลเล็กเกี่ยวข้อง"],"หมู่ฟังก์ชันสองปลายทำปฏิกิริยาทีละขั้นสร้าง amide links และอาจปล่อยโมเลกุลเล็กตามอนุพันธ์ที่ใช้","จำ polymer ทุกชนิดเป็น addition","polymer connection"]
];
function organic(count){const out=[];for(let i=0;i<count;i++){const f=orgFacts[i];if(typeof f[1]==="number")out.push(calc(f[0],f[1],"",f[3],f[4],f[5],2,.01));else out.push(mc(f[0],f[1],f[2],f[3],f[4],f[5],2+(i%3)));}return out;}

const raw={"lab-basics":lab(),"atomic-structure":atomic(21),"periodic-table":periodic(60),"chemical-bonding":bonding(60),"mole-stoichiometry":mole(55),gases:gases(39),solutions:solutions(57),"solids-liquids":solids(40),"organic-chemistry":organic(30)};
let total=0;
for(const [unit,specs] of Object.entries(raw)){
 const m=meta[unit]; if(specs.length!==m.count)throw new Error(`${unit}: expected ${m.count}, got ${specs.length}`);
 const questions=specs.map((spec,index)=>repairLatex(materialize(unit,spec,index)));
 const stems=new Set(),duplicates=[];for(const q of questions){if(stems.has(q.stem))duplicates.push(q.stem);stems.add(q.stem);}if(duplicates.length)throw new Error(`${unit}: duplicate stems: ${duplicates.join(" | ")}`);
 const payload={schema_version:1,batch:{id:`2026-08-03-${unit}-foundation-supplement`,title:m.title,created_by:"CHEM P'M content pipeline",created_at:"2026-08-03",status:"ai_reviewed_pending_owner",source:{kind:"original",label:"โจทย์เสริมแต่งใหม่เพื่อปิด target รายบท",reference_url:"",license:"owner_copyright_pending_confirmation",commercial_use_confirmed:false,evidence_note:"สถานการณ์ ตัวเลข ตัวเลือก และเฉลยสร้างใหม่จากหลักวิชามาตรฐาน ไม่คัดลอกข้อสอบหรือชีทภายนอก"},ai_review:{status:"passed_first_review",reviewed_by:"Codex chemistry QA",reviewed_at:"2026-08-03",final_owner_approval_required:true}},questions};
 fs.writeFileSync(path.join(OUT,`${payload.batch.id}.intake.json`),JSON.stringify(payload,null,2)+"\n","utf8");total+=questions.length;
 console.log(`${unit}: ${questions.length}`);
}
console.log(`created ${total} foundation supplement questions`);
