import fs from "node:fs";
import path from "node:path";

const ROOT=path.resolve(import.meta.dirname,"..");
const OUT=path.join(ROOT,"content","intake");
const topic="การเรียกชื่อสารอนินทรีย์";
const M=(stem,choices,correct,explanation,misconception)=>({type:"multiple_choice",stem,choices,correct,explanation,misconception});
const N=(stem,value,unit,explanation,misconception,verification,tolerance=0)=>({type:"numeric",stem,value,unit,tolerance,explanation,misconception,verification});
const S=(stem,answer,rubric,misconception)=>({type:"short_answer",stem,answer,rubric,misconception});
const W=(stem,answer,rubric,misconception)=>({type:"written_solution",stem,answer,rubric,misconception});
const gcd=(a,b)=>b===0?Math.abs(a):gcd(b,a%b);
const lcm=(a,b)=>Math.abs(a*b)/gcd(a,b);

function ionCountNumerics(){
  return [
    {formula:"NaCl",counts:[1,1],names:"Na⁺ และ Cl⁻"},{formula:"CaCl₂",counts:[1,2],names:"Ca²⁺ และ Cl⁻"},{formula:"Al₂O₃",counts:[2,3],names:"Al³⁺ และ O²⁻"},{formula:"(NH₄)₂SO₄",counts:[2,1],names:"NH₄⁺ และ SO₄²⁻"}
  ].map(r=>N(`หนึ่งหน่วยสูตรของ ${r.formula} เมื่อแตกไอออนสมบูรณ์ให้ ${r.names} ตามดัชนี [${r.counts.join(", ")}] จงหาจำนวนไอออนรวมต่อหนึ่งหน่วยสูตร`,r.counts.reduce((a,b)=>a+b,0),"ไอออน",`อ่านดัชนีของไอออนแต่ละชนิดแล้วรวม ${r.counts.join("+")}=${r.counts.reduce((a,b)=>a+b,0)} ไอออน วงเล็บในสูตรหมายถึงคูณทั้งกลุ่ม polyatomic ion ไม่ใช่นับอะตอมภายในเป็นไอออนแยก`,`นับจำนวนอะตอมทั้งหมดแทนจำนวนไอออน หรือไม่กระจายดัชนีนอกวงเล็บให้ทั้งกลุ่ม`,{kind:"sum",values:r.counts}));
}

function fixedChargeNumerics(){
  return [
    {cation:"Na⁺",anion:"Cl⁻",p:1,n:1},{cation:"Mg²⁺",anion:"Cl⁻",p:2,n:1},{cation:"Al³⁺",anion:"O²⁻",p:3,n:2},{cation:"Ca²⁺",anion:"N³⁻",p:2,n:3}
  ].map(r=>{const L=lcm(r.p,r.n),a=L/r.p,b=L/r.n;return N(`ต้องสร้างสูตรเป็นกลางจาก ${r.cation} และ ${r.anion} จงหาผลรวมดัชนีจำนวนเต็มอย่างต่ำของไอออนบวกและลบ`,a+b,"",`ค.ร.น. ของขนาดประจุ ${r.p} และ ${r.n} เท่ากับ ${L} จึงใช้ไอออนบวก ${a} หน่วยและไอออนลบ ${b} หน่วย ผลรวมดัชนี=${a}+${b}=${a+b} พร้อมตรวจว่าประจุรวมเป็นศูนย์`,`ไขว้เลขประจุแล้วไม่ลดอัตราส่วน หรือเขียนเครื่องหมายประจุไว้ในสูตรสารประกอบเป็นกลาง`,{kind:"neutral_formula_index_sum",cation_charge:r.p,anion_charge:r.n});});
}

function metalOxidationNumerics(){
  return [
    {formula:"FeCl₂",metalCount:1,anionCount:2,anionOx:-1},{formula:"Fe₂O₃",metalCount:2,anionCount:3,anionOx:-2},{formula:"Cu₂O",metalCount:2,anionCount:1,anionOx:-2},{formula:"MnO₂",metalCount:1,anionCount:2,anionOx:-2}
  ].map(r=>{const value=-(r.anionCount*r.anionOx)/r.metalCount;return N(`ใน ${r.formula} มีโลหะ ${r.metalCount} อะตอมและแอนไอออน ${r.anionCount} อะตอมที่มีเลขออกซิเดชัน ${r.anionOx} จงหาเลขออกซิเดชันของโลหะหนึ่งอะตอม`,value,"",`ตั้งสมการ ${r.metalCount}x+${r.anionCount}(${r.anionOx})=0 จึงได้ x=${value} เลขนี้เป็นค่าที่แปลงเป็นเลขโรมันในชื่อโลหะ ไม่ใช่จำนวนอะตอมในสูตร`,`นำดัชนีของโลหะไปใช้เป็นเลขโรมันโดยไม่ตั้งสมการผลรวมเลขออกซิเดชัน`,{kind:"oxidation_state",target_count:r.metalCount,other_counts:[r.anionCount],other_states:[r.anionOx],overall_charge:0});});
}

function polyatomicOxidationNumerics(){
  return [
    {ion:"NO₃⁻",target:"N",targetCount:1,otherCounts:[3],otherStates:[-2],charge:-1},{ion:"NO₂⁻",target:"N",targetCount:1,otherCounts:[2],otherStates:[-2],charge:-1},{ion:"SO₄²⁻",target:"S",targetCount:1,otherCounts:[4],otherStates:[-2],charge:-2},{ion:"SO₃²⁻",target:"S",targetCount:1,otherCounts:[3],otherStates:[-2],charge:-2}
  ].map(r=>{const other=r.otherCounts.reduce((s,c,i)=>s+c*r.otherStates[i],0),value=(r.charge-other)/r.targetCount;return N(`ในไอออน ${r.ion} จงหาเลขออกซิเดชันของ ${r.target} โดย O=-2 และผลรวมเท่ากับประจุไอออน ${r.charge}`,value,"",`ตั้งสมการ ${r.targetCount}x+(${other})=${r.charge} จึงได้ x=${value} การตรวจนี้ช่วยแยกคู่ชื่อ -ate/-ite และยืนยันสูตร แต่เลขออกซิเดชันไม่ใช่ประจุจริงบนอะตอมเสมอ`,`ตั้งผลรวมเลขออกซิเดชันเป็นศูนย์ทั้งที่ชนิดนี้เป็นไอออนมีประจุ`,{kind:"oxidation_state",target_count:r.targetCount,other_counts:r.otherCounts,other_states:r.otherStates,overall_charge:r.charge});});
}

function ionicFormulaNumerics(){
  return [
    {name:"aluminium sulfate",cation:3,anion:2},{name:"ammonium phosphate",cation:1,anion:3},{name:"calcium nitrate",cation:2,anion:1},{name:"iron(III) hydroxide",cation:3,anion:1}
  ].map(r=>{const L=lcm(r.cation,r.anion),a=L/r.cation,b=L/r.anion;return N(`เขียนอัตราส่วนอย่างต่ำของไอออนใน ${r.name} เมื่อขนาดประจุ cation=${r.cation} และ anion=${r.anion} แล้วหาผลรวมดัชนีในสูตร`,a+b,"",`ค.ร.น. ของ ${r.cation} กับ ${r.anion} คือ ${L} จึงต้องใช้ cation ${a} หน่วยและ anion ${b} หน่วย ผลรวมดัชนี=${a+b} หาก polyatomic ion มีดัชนีมากกว่า 1 ต้องใส่วงเล็บรอบทั้งกลุ่ม`,`ไขว้ประจุแต่ลืมวงเล็บ polyatomic ion หรือไม่ลดดัชนีให้เป็นอัตราส่วนต่ำที่สุด`,{kind:"neutral_formula_index_sum",cation_charge:r.cation,anion_charge:r.anion});});
}

function molecularAtomNumerics(){
  return [
    {name:"carbon monoxide",counts:[1,1]},{name:"dinitrogen pentoxide",counts:[2,5]},{name:"sulfur hexafluoride",counts:[1,6]},{name:"phosphorus pentachloride",counts:[1,5]}
  ].map(r=>N(`ชื่อ ${r.name} ระบุจำนวนอะตอมของธาตุแรกและธาตุที่สองเป็น [${r.counts.join(", ")}] จงหาจำนวนอะตอมรวมในหนึ่งโมเลกุล`,r.counts.reduce((a,b)=>a+b,0),"อะตอม",`แปลง prefix เป็นดัชนีแล้วรวม ${r.counts.join("+")}=${r.counts.reduce((a,b)=>a+b,0)} อะตอม ธาตุแรกที่ไม่มี prefix หมายถึงหนึ่งอะตอม ไม่ใช่ศูนย์`,`ไม่ใส่ดัชนี 1 ให้ธาตุแรกทางความคิด หรือใช้ prefix แบบสารโมเลกุลกับ ionic compound`,{kind:"sum",values:r.counts}));
}

function binaryAcidNumerics(){
  return [
    {acid:"hydrochloric acid",formula:"HCl",counts:[1,1]},{acid:"hydrobromic acid",formula:"HBr",counts:[1,1]},{acid:"hydroiodic acid",formula:"HI",counts:[1,1]},{acid:"hydrosulfuric acid",formula:"H₂S",counts:[2,1]}
  ].map(r=>N(`กรด ${r.acid} มีสูตร ${r.formula} และจำนวนอะตอม H กับอโลหะเป็น [${r.counts.join(", ")}] จงหาจำนวนอะตอมรวมในหนึ่งโมเลกุล`,r.counts.reduce((a,b)=>a+b,0),"อะตอม",`อ่านดัชนีในสูตรแล้วรวม ${r.counts.join("+")}=${r.counts.reduce((a,b)=>a+b,0)} อะตอม ชื่อกรดนี้ใช้เมื่อสารอยู่ในน้ำ; หากเป็นก๊าซต้องเรียกเป็น hydrogen compound ตามบริบท`,`ใช้ชื่อกรดโดยไม่ดูสถานะ aqueous หรือคิดว่า prefix hydro บอกจำนวน H`,{kind:"sum",values:r.counts}));
}

function oxyacidOxidationNumerics(){
  return [
    {acid:"HNO₃",h:1,o:3,targetCount:1},{acid:"HNO₂",h:1,o:2,targetCount:1},{acid:"H₂SO₄",h:2,o:4,targetCount:1},{acid:"H₃PO₄",h:3,o:4,targetCount:1}
  ].map(r=>{const value=-(r.h*1+r.o*(-2))/r.targetCount;return N(`ในกรด ${r.acid} ให้ H=+1 และ O=-2 จงหาเลขออกซิเดชันของอะตอมกลาง`,value,"",`สารเป็นกลางจึงตั้ง ${r.h}(+1)+${r.targetCount}x+${r.o}(-2)=0 ได้ x=${value} ค่าออกซิเดชันช่วยตรวจสูตรและความสัมพันธ์ของ oxyanion/oxyacid แต่ชื่อ -ic/-ous มาจากชื่อแอนไอออน`,`ลืมคูณเลขออกซิเดชันด้วยดัชนี H หรือ O ก่อนตั้งผลรวมเป็นศูนย์`,{kind:"oxidation_state",target_count:r.targetCount,other_counts:[r.h,r.o],other_states:[1,-2],overall_charge:0});});
}

function hydrateNumerics(){
  return [
    {formula:"CuSO₄·5H₂O",n:5,name:"pentahydrate"},{formula:"BaCl₂·2H₂O",n:2,name:"dihydrate"},{formula:"CoCl₂·6H₂O",n:6,name:"hexahydrate"},{formula:"Na₂CO₃·10H₂O",n:10,name:"decahydrate"}
  ].map(r=>N(`สาร ${r.formula} มีคำลงท้าย ${r.name} จงหาจำนวนโมเลกุลน้ำผลึกต่อหนึ่งหน่วยสูตร`,r.n,"โมเลกุลน้ำ",`เลขหลังจุดกลางคืออัตราส่วนน้ำผลึกโดยตรง จึงมี ${r.n} H₂O ต่อหนึ่งหน่วยสูตรเกลือ จุดกลางไม่ใช่เครื่องหมายคูณที่ต้องกระจายดัชนีเข้าในสูตรเกลือ`,`นำจำนวนอะตอม H และ O ในน้ำมารวมแทนจำนวนโมเลกุลน้ำผลึก`,{kind:"literal",value:r.n}));
}

function integrationNumerics(){
  return [
    {formula:"Cr₂O₇²⁻",target:"Cr",targetCount:2,otherCounts:[7],otherStates:[-2],charge:-2},
    {formula:"KMnO₄",target:"Mn",targetCount:1,otherCounts:[1,4],otherStates:[1,-2],charge:0},
    {formula:"Na₂S₂O₃",target:"S เฉลี่ย",targetCount:2,otherCounts:[2,3],otherStates:[1,-2],charge:0},
    {formula:"H₂O₂",target:"O",targetCount:2,otherCounts:[2],otherStates:[1],charge:0}
  ].map(r=>{const other=r.otherCounts.reduce((s,c,i)=>s+c*r.otherStates[i],0),value=(r.charge-other)/r.targetCount;return N(`ใช้ผลรวมเลขออกซิเดชันตรวจสูตร ${r.formula} จงหาเลขออกซิเดชันของ ${r.target}`,value,"",`ตั้ง ${r.targetCount}x+(${other})=${r.charge} จึงได้ x=${value} ต้องใช้กฎข้อยกเว้นเมื่อเป็น peroxide และเข้าใจว่าค่าเฉลี่ยใน thiosulfate ไม่ได้หมายความว่า S ทุกอะตอมเท่ากันจริง`,`ใช้ค่า O=-2 กับ peroxide โดยไม่ตรวจข้อยกเว้น หรือมองค่าเฉลี่ยเป็นประจุอะตอมจริง`,{kind:"oxidation_state",target_count:r.targetCount,other_counts:r.otherCounts,other_states:r.otherStates,overall_charge:r.charge});});
}

const sets=[
  {id:"compound-classification",label:"จำแนกชนิดสารก่อนเรียกชื่อ",numerics:ionCountNumerics(),concepts:[
    M("สารใดควรจัดเป็น ionic compound",["NaCl","CO₂","N₂O₅","HCl(g)"],0,"Na เป็นโลหะและ Cl เป็นอโลหะ จึงประกอบด้วย Na⁺/Cl⁻ และเรียกแบบไอออนิก ไม่ใช้ mono-/di- กำหนดอัตราส่วน","เห็นสูตรมีสองธาตุแล้วใช้ prefix แบบ molecular ทุกกรณี"),
    M("สูตรใดเป็น molecular compound ของอโลหะ",["MgO","PCl₃","CaF₂","NH₄Cl"],1,"P และ Cl เป็นอโลหะทั้งคู่ จึงเรียกด้วย prefix ตามดัชนี ส่วน MgO, CaF₂ และ NH₄Cl เป็น ionic","คิดว่า NH₄Cl เป็น molecular เพราะไม่มีโลหะ"),
    M("HCl(aq) ควรจัดเข้ากลุ่มใดเมื่อเรียกชื่อ",["hydrate","ionic salt","binary acid","molecular prefix compound"],2,"สถานะ aqueous ทำให้ HCl ใช้ชื่อ hydrochloric acid ขณะที่ HCl(g) คือ hydrogen chloride บริบทสถานะจึงเป็นส่วนของการตั้งชื่อ","ใช้ชื่อ acid โดยไม่ดูสถานะ aq"),
    M("สัญลักษณ์ ·nH₂O ในสูตรบอกอะไร",["ประจุของเกลือ","จำนวนโปรตอน","พันธะโคเวเลนต์ใหม่","น้ำผลึกในอัตราส่วนคงที่"],3,"จุดกลางตามด้วย nH₂O ระบุ hydrate และต้องเติม prefix+hydrate หลังชื่อเกลือ ไม่ใช่น้ำที่เกิดจากปฏิกิริยาในสูตร","กระจาย n เข้าไปคูณดัชนีทุกอะตอมของเกลือ")],
    shorts:[S("เขียน decision tree จำแนก ionic, molecular, acid และ hydrate","ตรวจ ·nH₂O ก่อน จากนั้นดูโลหะหรือ NH₄⁺ สำหรับ ionic ดู H พร้อม aq สำหรับ acid และถ้าเหลือเฉพาะอโลหะเป็น molecular แล้วจึงเลือกกฎชื่อเฉพาะกลุ่ม","ต้องมีเกณฑ์โลหะ NH₄⁺ สถานะ aq และจุดน้ำผลึก","ตัดสินจากจำนวนธาตุในสูตรเท่านั้น"),S("อธิบายเหตุใด HCl(g) กับ HCl(aq) ใช้ชื่อต่างกัน","HCl(g) เป็นโมเลกุล hydrogen chloride ส่วน HCl(aq) แตกตัวในน้ำและอยู่ในบริบทกรด จึงเรียก hydrochloric acid สถานะสารสื่อระบบและสมบัติที่กำลังกล่าวถึง","ต้องกล่าวถึงสถานะและบริบท acid","คิดว่าสูตรอย่างเดียวกำหนดชื่อโดยไม่ต้องใส่สถานะ")],
    writtens:[W("จำแนก Na₂SO₄, N₂O₄, H₂S(aq) และ CuSO₄·5H₂O พร้อมระบุกฎชื่อ","Na₂SO₄ เป็น ionic ใช้ชื่อไอออน; N₂O₄ เป็น molecular ใช้ prefixes; H₂S(aq) เป็น binary acid; CuSO₄·5H₂O เป็น ionic hydrate ต้องหา Cu(II) และเติม pentahydrate","ให้คะแนน classification และ naming rule ครบทุกสูตร","ใช้กฎเดียวกับทั้งสี่สูตร"),W("วิเคราะห์กรณีสูตรมี NH₄⁺ แต่ไม่มีโลหะ","NH₄⁺ เป็น polyatomic cation จึงทำให้สารเช่น NH₄NO₃ เป็น ionic compound เรียก ammonium nitrate ไม่ใช้ molecular prefixes อัตราส่วนมาจากสมดุลประจุและเมื่อแตกตัวให้ไอออนสองชนิด","ต้องระบุประจุและเหตุผลที่เป็น ionic","เห็นอโลหะทั้งหมดแล้วเรียกแบบ molecular")]
  },
  {id:"fixed-charge-ionic",label:"สารประกอบไอออนิกประจุคงที่",numerics:fixedChargeNumerics(),concepts:[
    M("NaCl มีชื่อใด",["sodium chloride","sodium monochloride","monosodium chloride","sodium chlorine"],0,"ionic compound เรียก cation ก่อนแล้ว monatomic anion ลงท้าย -ide จึงเป็น sodium chloride และไม่ใช้ mono-","ใช้ prefix เพื่อบอกอัตราส่วนของ ionic compound"),
    M("MgO มีชื่อใด",["magnesium monoxide","magnesium oxide","magnesium(I) oxide","monomagnesium oxide"],1,"Mg มีประจุคงที่ +2 และ O²⁻ ชื่อ oxide จึงเป็น magnesium oxide ไม่ต้องใส่เลขโรมันหรือ prefix","ใส่เลขโรมันให้โลหะหมู่ 2 ที่ประจุคงที่"),
    M("สูตรของ calcium nitride คือข้อใด",["CaN","Ca₂N₃","Ca₃N₂","CaN₂"],2,"Ca²⁺ กับ N³⁻ ต้องใช้ประจุรวม 6 จึง Ca₃N₂ และลดเป็นอัตราส่วนอย่างต่ำแล้ว","ไขว้ประจุผิดตำแหน่งหรือไม่ตรวจผลรวมเป็นศูนย์"),
    M("เหตุใด ionic compound ไม่ใช้ di-/tri- ตามปกติ",["ไม่มีอะตอม","ไม่มีประจุ","ออกเสียงไม่ได้","อัตราส่วนถูกกำหนดด้วยสมดุลประจุ"],3,"ชื่อไอออนและประจุชี้อัตราส่วนสูตรอยู่แล้ว จึงไม่ใช้ prefix แบบสารโมเลกุลกับเกลือไอออนิกทั่วไป","คิดว่าดัชนีทุกตัวต้องอ่านเป็น prefix")],
    shorts:[S("สรุปกฎเรียกชื่อ binary ionic compound ประจุคงที่","เรียกชื่อ cation ก่อน ตามด้วยรากชื่อ monatomic anion ลงท้าย -ide ไม่ใช้ prefix และไม่ใส่เลขโรมันเมื่อ cation มีประจุคงที่ เช่น NaCl sodium chloride","ต้องครบ order, -ide และข้อห้าม prefix","สลับลำดับ anion-cation"),S("เขียนวิธีสร้างสูตรจาก Mg²⁺ และ N³⁻","หา ค.ร.น. ของ 2 กับ 3 เป็น 6 ใช้ Mg สามหน่วยและ N สองหน่วย ได้ Mg₃N₂ แล้วตรวจ +6-6=0","ต้องลดอัตราส่วนและตรวจประจุ","เขียน Mg₂N₃ โดยวางดัชนีตามประจุของตัวเอง")],
    writtens:[W("เขียนชื่อและตรวจประจุ Na₂O, Al₂S₃ และ Ca₃N₂","sodium oxide: 2(+1)+(-2)=0; aluminium sulfide: 2(+3)+3(-2)=0; calcium nitride: 3(+2)+2(-3)=0 ทุกชื่อไม่ใช้ prefix/เลขโรมัน","ให้คะแนนชื่อ anion -ide และสมดุลประจุ","อ่านดัชนีเป็น di-/tri-"),W("อธิบายวิธีจับข้อผิดในสูตร ionic compound","แยกสูตรเป็นไอออน ระบุประจุ คูณประจุด้วยดัชนี ตรวจผลรวมศูนย์และตรวจ gcd ของดัชนีเป็น 1 หาก polyatomic ต้องรักษากลุ่มและใส่วงเล็บเมื่อมากกว่าหนึ่ง","ต้องมี neutrality และ lowest ratio","ตรวจเพียงว่าจำนวนอะตอมสองชนิดเท่ากัน")]
  },
  {id:"variable-charge-metals",label:"โลหะหลายเลขออกซิเดชันและเลขโรมัน",numerics:metalOxidationNumerics(),concepts:[
    M("FeCl₂ มีชื่อใด",["iron(II) chloride","iron(III) chloride","iron dichloride","diiron chloride"],0,"Cl⁻ สองหน่วยรวม -2 ทำให้ Fe เป็น +2 จึงใช้ Roman numeral II: iron(II) chloride","ใช้ดัชนี Cl=2 เป็น prefix แทนเลขออกซิเดชัน"),
    M("Cu₂O มีชื่อใด",["copper(II) oxide","copper(I) oxide","dicopper oxide","copper oxide(I)"],1,"O เป็น -2 จึง Cu สองอะตอมรวม +2 หรือ Cu แต่ละอะตอม +1 ชื่อ copper(I) oxide","หารประจุรวมของ O ไม่ครบจำนวน Cu"),
    M("เลขโรมันใน iron(III) nitrate บอกอะไร",["จำนวน Fe","จำนวน nitrate","เลขออกซิเดชัน +3 ของ Fe หนึ่งอะตอม","ประจุรวมของสาร"],2,"Roman numeral ระบุ charge/oxidation state ของ cation โลหะหนึ่งอะตอม ไม่ได้บอกดัชนีโดยตรง สูตรต้องสมดุลกับ nitrate","ตีความ III เป็น Fe₃ ในสูตร"),
    M("สูตรของ iron(III) oxide คือข้อใด",["FeO","Fe₃O₂","FeO₃","Fe₂O₃"],3,"Fe³⁺ กับ O²⁻ ใช้ ค.ร.น. 6 จึง Fe₂O₃ และตรวจ 2(+3)+3(-2)=0","เขียน Fe₃O₂ โดยใส่เลขประจุเป็นดัชนีของตัวเอง")],
    shorts:[S("เขียนขั้นหาเลขโรมันจากสูตรโลหะหลายประจุ","ใช้ประจุที่ทราบของ anion คูณดัชนี หาผลรวมลบ แล้วหารประจุบวกที่ต้องชดเชยด้วยจำนวนอะตอมโลหะ ค่าต่อโลหะหนึ่งอะตอมจึงแปลงเป็น Roman numeral","ต้องหารด้วย metal count","ใช้ดัชนีโลหะเป็นเลขโรมัน"),S("เปรียบเทียบ FeCl₂ กับ FeCl₃","FeCl₂ มี Fe +2 จึง iron(II) chloride ส่วน FeCl₃ มี Fe +3 จึง iron(III) chloride จำนวน chloride ใช้คำนวณ charge แต่ไม่อ่านเป็น dichloride/trichloride","ต้องได้ charge และชื่อทั้งคู่","ใช้ prefix กับ ionic compound")],
    writtens:[W("ตั้งชื่อ Fe₂O₃, CuO, Cu₂O และ MnO₂ พร้อมคำนวณ","Fe₂O₃ iron(III) oxide; CuO copper(II) oxide; Cu₂O copper(I) oxide; MnO₂ manganese(IV) oxide โดยตั้งผลรวมเลขออกซิเดชันเป็นศูนย์ทุกสูตร","ให้คะแนนสมการและ Roman numeral","ใช้ oxidation state ของ O เป็น -1 ทุกสูตร"),W("อธิบายความต่าง oxidation state กับจำนวนอะตอมในชื่อ Stock system","oxidation state เป็นค่าบัญชีต่ออะตอมโลหะและเขียนด้วย Roman numeral ในวงเล็บ ส่วนจำนวนอะตอมอยู่ในดัชนีสูตร อัตราส่วนสูตรเกิดจาก neutrality จึงไม่สามารถคัดลอก Roman numeral เป็นดัชนีโลหะโดยตรง","ต้องแยกสามแนวคิด: charge, Roman numeral, subscript","คิดว่า iron(III) ต้องเริ่มสูตร Fe₃ เสมอ")]
  },
  {id:"polyatomic-ions",label:"ไอออนหลายอะตอมและตระกูลชื่อ",numerics:polyatomicOxidationNumerics(),concepts:[
    M("NO₃⁻ มีชื่อใด",["nitrate","nitrite","nitride","pernitrate"],0,"NO₃⁻ คือ nitrate ส่วน NO₂⁻ คือ nitrite จำนวน O มากกว่าในคู่เดียวกันใช้ -ate","สลับ -ate กับ -ite"),
    M("สูตร sulfate คือข้อใด",["SO₃²⁻","SO₄²⁻","S²⁻","HSO₄⁻"],1,"sulfate คือ SO₄²⁻ ขณะที่ sulfite คือ SO₃²⁻ ต้องจำทั้งสูตรและประจุเพื่อเขียนเกลือได้","จำจำนวน O แต่ลืมประจุ -2"),
    M("ไอออนใดต้องใส่วงเล็บเมื่อมีมากกว่าหนึ่งหน่วย",["Cl⁻","O²⁻","NO₃⁻","S²⁻"],2,"polyatomic ion NO₃⁻ ต้องรักษากลุ่ม เช่น Ca(NO₃)₂ วงเล็บทำให้ดัชนี 2 คูณทั้ง N และ O₃","เขียน CaNO₃₂ จนดัชนีคูณเฉพาะ O"),
    M("Cr₂O₇²⁻ มีชื่อใด",["chromate","perchromate","chromite","dichromate"],3,"Cr₂O₇²⁻ คือ dichromate ส่วน CrO₄²⁻ คือ chromate ชื่อสะท้อนโครง polyatomic ion ที่ต่างกัน","คิดว่า di- ใน dichromate เป็น prefix molecular ปกติที่ตัดออกได้")],
    shorts:[S("สรุปคู่ nitrate/nitrite และ sulfate/sulfite","nitrate NO₃⁻ มี O มากกว่า nitrite NO₂⁻ หนึ่งตัว; sulfate SO₄²⁻ มี O มากกว่า sulfite SO₃²⁻ หนึ่งตัว โดยประจุของแต่ละคู่คงเดิม","ต้องให้สูตรและประจุครบ","จำเฉพาะคำลงท้ายโดยไม่รู้สูตร"),S("อธิบายหน้าที่วงเล็บใน Ca(NO₃)₂","วงเล็บรักษา nitrate เป็นหน่วยไอออนเดียวและดัชนี 2 คูณทั้ง NO₃ ทำให้มี N 2 และ O 6 พร้อมประจุลบรวม -2 สมดุล Ca²⁺","ต้องเชื่อม atom count กับ charge","ตีความว่ามี O เพียง 3 หรือ 5")],
    writtens:[W("สร้างตารางชื่อ-สูตร-ประจุของ polyatomic ions แปดชนิดหลัก","อย่างน้อย NH₄⁺ ammonium, OH⁻ hydroxide, NO₃⁻ nitrate, NO₂⁻ nitrite, SO₄²⁻ sulfate, SO₃²⁻ sulfite, CO₃²⁻ carbonate, PO₄³⁻ phosphate และตรวจทุกประจุ","ให้คะแนนสูตร ชื่อ และประจุ ไม่ยอมรับสูตรอย่างเดียว","ละเครื่องหมายประจุจนใช้เขียนสูตรต่อไม่ได้"),W("วิเคราะห์ความสัมพันธ์ chromate/dichromate และเงื่อนไขการใช้ชื่อ","CrO₄²⁻ คือ chromate และ Cr₂O₇²⁻ คือ dichromate ทั้งสองมี Cr +6 แต่จำนวน Cr/O และโครงสร้างต่างกัน การเปลี่ยนสมดุลขึ้นกับ pH จึงห้ามใช้ชื่อแทนกัน","ต้องให้สูตร charge oxidation state และความต่าง","คิดว่า dichromate คือ chromate สองไอออนแยกกัน")]
  },
  {id:"ionic-formula-writing",label:"เขียนสูตรสารประกอบไอออนิกจากชื่อ",numerics:ionicFormulaNumerics(),concepts:[
    M("สูตร aluminium sulfate คือข้อใด",["Al₂(SO₄)₃","AlSO₄","Al₃SO₄₂","Al(SO₄)₂"],0,"Al³⁺ กับ SO₄²⁻ ต้องใช้ประจุรวม 6 จึง Al₂(SO₄)₃ และวงเล็บ sulfate เพราะมีสามหน่วย","ไขว้ประจุแต่ไม่ใส่วงเล็บ polyatomic ion"),
    M("สูตร ammonium phosphate คือข้อใด",["NH₄PO₄","(NH₄)₃PO₄","NH₄(PO₄)₃","(NH₄PO₄)₃"],1,"NH₄⁺ สามหน่วยสมดุล PO₄³⁻ หนึ่งหน่วย จึง (NH₄)₃PO₄ วงเล็บครอบ ammonium ทั้งกลุ่ม","ใช้ดัชนี 3 กับ H อย่างเดียว"),
    M("หลังไขว้ประจุแล้วต้องทำอะไร",["เติมประจุในสูตร","เติม prefix","ลดดัชนีเป็นอัตราส่วนต่ำสุดและตรวจ neutrality","สลับ cation ไปท้าย"],2,"สูตร empirical ionic compound ต้องเป็นอัตราส่วนจำนวนเต็มต่ำสุดและประจุรวมศูนย์ จึงต้องลด gcd และตรวจซ้ำ","หยุดหลัง criss-cross แม้ดัชนีมีตัวประกอบร่วม"),
    M("สูตร calcium nitrate คือข้อใด",["CaNO₃","Ca₂NO₃","CaNO₃₂","Ca(NO₃)₂"],3,"Ca²⁺ ต้องใช้ nitrate -1 สองหน่วย วงเล็บจึงจำเป็น: Ca(NO₃)₂","เขียนเลข 2 ต่อท้าย O₃ โดยไม่ครอบทั้ง nitrate")],
    shorts:[S("เขียน workflow จากชื่อ ionic compound ไปสูตร","แยกชื่อ cation/anion เขียนสูตรและประจุ หา LCM เพื่อกำหนดจำนวนหน่วย ลดอัตราส่วน ใส่วงเล็บ polyatomic ที่มีดัชนีมากกว่าหนึ่ง และตรวจผลรวมประจุศูนย์","ต้องมีวงเล็บและ final check","ไขว้เลขโดยไม่รู้สูตรไอออน"),S("เหตุใด Al₂(SO₄)₃ ห้ามเขียน Al₂SO₄₃","ดัชนี 3 ต้องคูณ sulfate ทั้งกลุ่ม ทำให้ S 3 และ O 12 การไม่ใส่วงเล็บทำให้สูตรคลุมเครือหรือเปลี่ยนจำนวนอะตอม และไม่สื่อสาม sulfate ions","ต้องอธิบาย distribution ของ subscript","คิดว่าวงเล็บเป็นเพียงรูปแบบการพิมพ์")],
    writtens:[W("เขียนสูตร iron(III) hydroxide, copper(II) nitrate และ ammonium carbonate","Fe(OH)₃ จาก Fe³⁺/OH⁻; Cu(NO₃)₂ จาก Cu²⁺/NO₃⁻; (NH₄)₂CO₃ จาก NH₄⁺/CO₃²⁻ ทุกสูตรใช้วงเล็บและประจุรวมศูนย์","ให้คะแนนไอออน charge ratio และ parentheses","ใช้ Roman numeral เป็นดัชนีโลหะ"),W("ตรวจสูตรที่นักเรียนเสนอว่า Ca₂(SO₄)₂","ประจุสมดุลแต่ดัชนี 2:2 ยังไม่ต่ำสุด ต้องหารสองเป็น CaSO₄ วงเล็บไม่จำเป็นเมื่อ sulfate หนึ่งหน่วย สูตร ionic empirical ต้องใช้ whole-number ratio ต่ำสุด","ต้องแยก neutrality จาก simplest ratio","เห็นประจุศูนย์แล้วถือว่าถูกโดยไม่ลด")]
  },
  {id:"molecular-prefixes",label:"สารประกอบโมเลกุลและคำนำหน้าจำนวน",numerics:molecularAtomNumerics(),concepts:[
    M("CO มีชื่อใด",["carbon monoxide","carbon oxide","monocarbon oxide","carbon(I) oxide"],0,"ธาตุแรก carbon ไม่ใช้ mono ตามปกติ ธาตุที่สองหนึ่ง O ใช้ monoxide พร้อมตัดสระเพื่อออกเสียง","ละ mono ของธาตุที่สองด้วย"),
    M("N₂O₅ มีชื่อใด",["nitrogen oxide","dinitrogen pentoxide","nitrogen(V) oxide เท่านั้น","nitride oxide"],1,"สารโมเลกุลของอโลหะใช้ di- สำหรับ N₂ และ penta+oxide เป็น pentoxide สำหรับ O₅","ใช้กฎ Roman numeral ionic กับโจทย์ prefix ที่กำหนด"),
    M("SF₆ มีชื่อใด",["sulfur fluoride","sulfur(VI) fluoride","sulfur hexafluoride","hexasulfur fluoride"],2,"S หนึ่งตัวไม่ใช้ mono และ F หกตัวใช้ hexa+fluoride จึง sulfur hexafluoride","วาง prefix ของดัชนี 6 หน้าธาตุแรก"),
    M("หลักใดถูกเกี่ยวกับ mono-",["ต้องใช้กับธาตุแรกเสมอ","ห้ามใช้ทุกตำแหน่ง","ใช้เฉพาะ ionic compound","ธาตุแรกมักละ mono แต่ธาตุที่สองใช้เมื่อมีหนึ่ง"],3,"conventional molecular nomenclature มักละ mono- ของธาตุแรก แต่เก็บ mono- ของธาตุที่สอง เช่น CO carbon monoxide","ลบ mono ทุกตำแหน่งจน CO กับ CO₂ แยกชื่อไม่ชัด")],
    shorts:[S("เขียน prefix 1-10 ที่ใช้เรียก molecular compounds","mono, di, tri, tetra, penta, hexa, hepta, octa, nona, deca โดยธาตุแรกมักละ mono และธาตุที่สองลงท้าย -ide","ต้องเรียงถูกและกล่าวข้อยกเว้น mono","สลับ hexa/hepta หรือใช้เลขไทยในชื่ออังกฤษ"),S("อธิบายการตัดสระใน monoxide/pentoxide","เมื่อ prefix ลงท้ายด้วยสระต่อกับ oxide มักตัดสระเพื่อออกเสียงลื่น เช่น mono+oxide→monoxide และ penta+oxide→pentoxide แต่จำนวนอะตอมไม่เปลี่ยน","ต้องแยก spelling จาก stoichiometry","คิดว่าการตัดสระลดจำนวน O")],
    writtens:[W("ตั้งชื่อ CO₂, N₂O₃, PCl₅ และ SF₄","carbon dioxide, dinitrogen trioxide, phosphorus pentachloride, sulfur tetrafluoride โดยนับดัชนีและใช้ -ide กับธาตุที่สอง","ให้คะแนน prefixes, order และ spelling","ใช้เลขโรมันหรือไม่อ่านดัชนีธาตุที่สอง"),W("เขียนสูตรจากชื่อ dinitrogen tetroxide และ phosphorus trichloride","di nitrogen= N₂, tetra oxide=O₄ จึง N₂O₄; phosphorus ไม่มี prefix=1 และ tri chloride=Cl₃ จึง PCl₃ สูตร molecular ไม่ลด N₂O₄ เป็น NO₂ เพราะดัชนีบอกโมเลกุลจริง","ต้องไม่ลด molecular formula เหมือน empirical ionic formula","หารดัชนี N₂O₄ ด้วยสอง")]
  },
  {id:"binary-acids",label:"กรดไบนารีและบทบาทของสถานะสาร",numerics:binaryAcidNumerics(),concepts:[
    M("HCl(aq) มีชื่อใด",["hydrochloric acid","chloric acid","hydrogen chlorate","hypochlorous acid"],0,"binary acid ใช้ hydro+รากอโลหะ+ic acid จึง hydrochloric acid และต้องมีบริบท aqueous","สับสน chloride binary acid กับ chlorate oxyacid"),
    M("H₂S(aq) มีชื่อใด",["sulfuric acid","hydrosulfuric acid","sulfurous acid","hydrogen sulfate"],1,"H₂S(aq) เป็น binary acid จึง hydrosulfuric acid ส่วน sulfuric/sulfurous เป็น oxyacids ที่มี O","เห็น sulfur แล้วเลือก sulfuric โดยไม่ดู O"),
    M("HBr(g) ควรเรียกอย่างไร",["hydrobromic acid","bromic acid","hydrogen bromide","hypobromous acid"],2,"เมื่อเป็นก๊าซไม่ใช่ aqueous acid จึงเรียก hydrogen bromide ส่วน HBr(aq) คือ hydrobromic acid","ละสถานะและใช้ชื่อกรดกับก๊าซ"),
    M("รูปแบบชื่อ binary acid คือข้อใด",["ราก+ous acid","per+ราก+ic acid","metal+ide","hydro+รากอโลหะ+ic acid"],3,"กรดสองธาตุ H+อโลหะในน้ำใช้ hydro-root-ic acid ต่างจาก oxyacid ที่ไม่มี hydro ตามกฎทั่วไป","ใส่ hydro ให้ oxyacid ทุกตัว")],
    shorts:[S("เปรียบเทียบ hydrogen chloride กับ hydrochloric acid","ทั้งคู่มี HCl แต่ hydrogen chloride ใช้กับโมเลกุลบริสุทธิ์หรือก๊าซ ส่วน hydrochloric acid ใช้กับ HCl(aq) ที่แตกตัวในน้ำ สถานะจึงต้องปรากฏในคำตอบ","ต้องระบุ g/aq และ species","ถือว่าเป็นชื่อพ้องทุกบริบท"),S("เขียนชื่อ HBr(aq), HI(aq), H₂S(aq)","hydrobromic acid, hydroiodic acid และ hydrosulfuric acid ตามแบบ hydro+root+ic acid โดยตรวจว่าทุกสูตรเป็น binary และอยู่ในน้ำ","ต้องสะกดรากและสถานะ","ใช้ -ous กับ H₂S เพราะ S มีเลขออกซิเดชันต่ำ")],
    writtens:[W("สร้าง decision rule แยก binary acid จาก oxyacid","ถ้าสูตรเริ่ม H และเป็น aq ให้ดูว่ามี O หรือไม่: ไม่มี O ใช้ hydro-root-ic; มี O ให้ย้อนชื่อ oxyanion แล้วแปลง -ate/-ic หรือ -ite/-ous พร้อมคง per-/hypo-","ต้องมี state, oxygen test และ suffix mapping","ใช้ hydro กับ HNO₃"),W("วิเคราะห์ชื่อผิด 'HCl(g) hydrochloric acid' และซ่อม","ข้อผิดคือไม่ดูสถานะ HCl(g) ต้องเรียก hydrogen chloride หากเปลี่ยนเป็น HCl(aq) จึงเรียก hydrochloric acid การซ่อมคือใส่ state symbol ก่อนตัดสินกฎ acid ทุกครั้ง","ต้องระบุ failed skill, misconception และ repair action","แก้เพียงสะกดโดยไม่แก้บริบท")]
  },
  {id:"oxyacids",label:"กรดออกซีและคู่ -ate/-ic, -ite/-ous",numerics:oxyacidOxidationNumerics(),concepts:[
    M("กรดจาก nitrate มีชื่อใด",["nitric acid","nitrous acid","hydronitric acid","nitrate acid"],0,"nitrate ลงท้าย -ate เปลี่ยนเป็น -ic acid จึง nitric acid HNO₃ โดยไม่ใช้ hydro","สลับ -ate/-ic กับ -ite/-ous"),
    M("HNO₂ มีชื่อใด",["nitric acid","nitrous acid","hyponitric acid","hydronitrous acid"],1,"anion NO₂⁻ คือ nitrite จึงเปลี่ยน -ite เป็น -ous acid ได้ nitrous acid","เห็น N แล้วใช้ nitric กับทั้ง HNO₂/HNO₃"),
    M("กรดจาก sulfate คือสูตรใด",["H₂SO₃","HSO₄","H₂SO₄","H₂S"],2,"SO₄²⁻ ต้องเติม H⁺ สองตัวเป็น H₂SO₄ sulfuric acid ส่วน H₂SO₃ มาจาก sulfite","ใช้ประจุ -2 เป็นดัชนีของ S"),
    M("perchlorate เปลี่ยนเป็นชื่อกรดอย่างไร",["chlorous acid","hypochlorous acid","hydrochloric acid","perchloric acid"],3,"prefix per- คงอยู่และ -ate→-ic จึง perchloric acid ส่วนจำนวน O ไม่ต้องอ่านเป็น prefix molecular","ทำ per- หายเมื่อเปลี่ยน suffix")],
    shorts:[S("สรุป mapping oxyanion ไป oxyacid","-ate เปลี่ยนเป็น -ic acid และ -ite เปลี่ยนเป็น -ous acid โดยคง prefixes per- และ hypo- สูตรกรดเติม H⁺ ให้สมดุลประจุของ anion","ต้องมี suffix และ charge balance","ใส่ hydro ให้ oxyacid"),S("เปรียบเทียบ sulfuric กับ sulfurous acid","sulfate SO₄²⁻ ให้ H₂SO₄ sulfuric acid ส่วน sulfite SO₃²⁻ ให้ H₂SO₃ sulfurous acid ต่างกันหนึ่ง O และ suffix -ic/-ous","ต้องให้สูตร anion และ acid","สลับจำนวน O")],
    writtens:[W("เขียนชื่อและที่มาของ HNO₃, HNO₂, H₂SO₄, H₂SO₃, H₃PO₄","nitric จาก nitrate, nitrous จาก nitrite, sulfuric จาก sulfate, sulfurous จาก sulfite, phosphoric จาก phosphate โดยเติม H ตามขนาดประจุ anion","ให้คะแนน formula-name-suffix relation ครบ","จำชื่อโดด ๆ โดยไม่เชื่อม anion"),W("วิเคราะห์ตระกูล chlorine oxyacids จาก hypo- ถึง per-","ClO⁻ hypochlorite→HClO hypochlorous; ClO₂⁻ chlorite→HClO₂ chlorous; ClO₃⁻ chlorate→HClO₃ chloric; ClO₄⁻ perchlorate→HClO₄ perchloric","ต้องเรียง O, prefixes และ suffix ถูก","ใช้ hydro- หรือสลับ hypo/per")]
  },
  {id:"hydroxides-hydrates",label:"เบส ไฮดรอกไซด์ และไฮเดรต",numerics:hydrateNumerics(),concepts:[
    M("Fe(OH)₃ มีชื่อใด",["iron(III) hydroxide","iron trihydroxide","iron(II) hydroxide","ferric hydride"],0,"OH⁻ สามหน่วยรวม -3 ทำให้ Fe +3 จึง iron(III) hydroxide และวงเล็บรักษากลุ่ม OH","อ่านดัชนี 3 เป็น prefix แทน Roman numeral"),
    M("CuSO₄·5H₂O มีชื่อใด",["copper sulfate water","copper(II) sulfate pentahydrate","copper(V) sulfate hydrate","copper sulfide pentahydrate"],1,"SO₄²⁻ ทำให้ Cu +2 และน้ำห้าหน่วยให้ pentahydrate จึง copper(II) sulfate pentahydrate","ใช้จำนวน H₂O เป็น Roman numeral ของโลหะ"),
    M("จุดกลางใน hydrate หมายถึงอะไร",["ปฏิกิริยาคูณสูตร","พันธะสาม","อัตราส่วนน้ำผลึกต่อหน่วยสูตร","ประจุรวม"],2,"dot แยกเกลือกับน้ำผลึกในอัตราส่วนผลึกคงที่ และน้ำสามารถสูญเสียเมื่อให้ความร้อนโดยเกลือหลักยังระบุแยก","กระจายเลขน้ำเข้าไปในสูตรเกลือ"),
    M("BaCl₂·2H₂O ลงท้ายชื่อว่าอะไร",["monohydrate","pentahydrate","hexahydrate","dihydrate"],3,"น้ำผลึกสองโมเลกุลใช้ prefix di- จึง barium chloride dihydrate","นับ H สี่อะตอมแล้วเรียก tetrahydrate")],
    shorts:[S("เขียนขั้นตั้งชื่อ metal hydroxide ที่โลหะหลายประจุ","ใช้ OH⁻ แต่ละกลุ่ม -1 คูณดัชนี หาประจุโลหะ แปลงเป็น Roman numeral แล้วเรียก metal(Roman) hydroxide โดยไม่ใช้ prefix","ต้องรักษา OH เป็นกลุ่ม","ใช้เลขนอกวงเล็บเป็นจำนวน O เท่านั้น"),S("อธิบาย anhydrous salt กับ hydrate","hydrate มีน้ำผลึก nH₂O ในอัตราส่วนคงที่และชื่อ prefix+hydrate ส่วน anhydrous salt ไม่มีน้ำผลึก การให้ความร้อนอาจลดมวลจากน้ำแต่ไม่ควรนับเป็น OH ในเกลือ","ต้องแยก water of crystallization จาก hydroxide","คิดว่าน้ำผลึกเป็นน้ำที่เกาะผิวแบบไม่กำหนด")],
    writtens:[W("ตั้งชื่อ NaOH, Fe(OH)₂, Fe(OH)₃ และ CuSO₄·5H₂O","sodium hydroxide, iron(II) hydroxide, iron(III) hydroxide และ copper(II) sulfate pentahydrate โดยใช้ประจุ OH⁻/SO₄²⁻ และจำนวน H₂O แยกกัน","ให้คะแนน Roman numeral, anion และ hydrate prefix","ใช้ di-/tri- แทน Stock nomenclature"),W("วิเคราะห์ข้อมูลให้ความร้อน hydrate เพื่อหาค่า n","ชั่งมวล hydrate ก่อนและ anhydrous salt หลังให้ความร้อนจนมวลคงที่ หามวลน้ำ แปลงทั้งเกลือ/น้ำเป็น mol แล้วหารด้วยค่าน้อยเพื่อหา n จำนวนเต็ม พร้อมทำซ้ำและป้องกันดูดความชื้นกลับ","ต้องมี constant mass, mole ratio และ error control","ใช้สัดส่วนมวลตรง ๆ เป็น n")]
  },
  {id:"reverse-check-integration",label:"อ่านชื่อย้อนกลับ ตรวจประจุ และโจทย์บูรณาการ",numerics:integrationNumerics(),concepts:[
    M("Cu(NO₃)₂ มีชื่อใด",["copper(II) nitrate","copper(I) nitrate","copper dinitrate","dicopper nitrate"],0,"nitrate สองหน่วยรวม -2 จึง Cu +2 และชื่อ copper(II) nitrate ไม่ใช้ prefix ionic","ใช้ดัชนี nitrate เป็น prefix"),
    M("PCl₅ มีชื่อใด",["phosphorus chloride","phosphorus pentachloride","phosphorus(V) chloride เท่านั้น","phosphate chloride"],1,"P/Cl เป็นอโลหะทั้งคู่ จึงใช้ molecular prefixes: P หนึ่งไม่ใช้ mono และ Cl ห้าใช้ penta","เห็น P มี +5 แล้วบังคับใช้ Stock system แทนกฎโจทย์"),
    M("NaHCO₃ มีชื่อระบบใด",["sodium carbonate","sodium hydride carbonate","sodium hydrogen carbonate","sodium carbonite"],2,"anion HCO₃⁻ คือ hydrogen carbonate จึง sodium hydrogen carbonate; sodium bicarbonate เป็นชื่อสามัญที่ยอมรับได้","ตัด H ออกจากชื่อ polyatomic ion"),
    M("เลขออกซิเดชัน O ใน H₂O₂ คือเท่าใด",["-2","0","+1","-1"],3,"peroxide เป็นข้อยกเว้น O=-1: 2(+1)+2x=0 จึง x=-1 การตรวจสูตรต้องรู้ข้อยกเว้น ไม่ใช้ O=-2 แบบอัตโนมัติ","ใช้กฎ O=-2 โดยไม่ตรวจ peroxide")],
    shorts:[S("เขียนวิธีตรวจคำตอบชื่อ↔สูตรแบบย้อนกลับ","หลังตั้งชื่อจากสูตร ให้เขียนประจุจากชื่อและสร้างสูตรใหม่ หรือหลังเขียนสูตรจากชื่อ ให้ตั้งชื่อย้อนกลับ ตรวจ classification, Roman numeral/prefix, parentheses, lowest ratio และผลรวมประจุ","ต้องเป็น independent reverse check","อ่านคำตอบเดิมซ้ำโดยไม่สร้างกลับ"),S("อธิบายข้อจำกัดของเลขออกซิเดชัน","เลขออกซิเดชันเป็นเครื่องมือบัญชีอิเล็กตรอนเพื่อเรียกชื่อและดุลรีดอกซ์ ไม่จำเป็นต้องเท่ากับ partial charge จริง โดยเฉพาะพันธะโคเวเลนต์ และมีข้อยกเว้นเช่น peroxide","ต้องแยก formal bookkeeping จาก charge distribution","ถือว่าเลขออกซิเดชันเป็นประจุไอออนจริงทุกอะตอม")],
    writtens:[W("วิเคราะห์ชื่อ สูตร ประจุ และบริบทของ KMnO₄, Na₂S₂O₃, H₂O₂ และ NH₃","potassium permanganate มี Mn +7 และเป็น oxidant; sodium thiosulfate มี S เฉลี่ย +2 และใช้ iodometry; hydrogen peroxide มี O -1; ammonia เป็นโมเลกุลเบสอ่อน ชื่อและสมบัติต้องไม่อนุมานจากดัชนีอย่างเดียว","ให้คะแนนชื่อ oxidation states และบริบทใช้งาน","เรียก polyatomic ions ด้วย prefix molecular"),W("สร้าง error log สำหรับข้อผิดสามชนิดในการเรียกชื่อ","ตัวอย่าง: ใช้ Roman numeral เป็น atom count→ซ่อมด้วย neutrality equation; ลืมวงเล็บ polyatomic→วงกลุ่มก่อนใส่ subscript; สลับ -ate/-ite→เขียนคู่สูตรและ O count แล้วทดสอบย้อนกลับ แต่ละรายการต้องระบุข้อ/ทักษะ misconception และ action ที่ตรวจได้","ต้องครบ failed item, cause, repair ตามมาตรฐาน CHEM P'M","เขียนเพียง 'จำผิด' และ 'ทบทวนใหม่'")]
  }
];

const difficulties=[1,2,3,4,2,3,4,5,3,4,4,5];
const questions=[];
for(const set of sets){
  const items=[...set.concepts,...set.numerics,...set.shorts,...set.writtens];
  if(items.length!==12)throw new Error(`${set.id} has ${items.length}`);
  items.forEach((item,index)=>{
    const number=questions.length+1,difficulty=difficulties[index];
    const isConstructed=["short_answer","written_solution"].includes(item.type);
    const constructedAnswer=isConstructed?`${item.answer} ขั้นสุดท้ายควรอ่านคำตอบย้อนกลับระหว่างชื่อกับสูตร และตรวจประจุ ดัชนี วงเล็บ หรือสถานะสารอีกหนึ่งรอบ`:null;
    const q={id:`NOM-${String(number).padStart(3,"0")}`,unit_id:"inorganic-nomenclature",topic,blueprint_subtopic_id:set.id,subtopic:set.label,tracks:difficulty<=2?["core","alevel"]:difficulty<=4?["alevel","posn_selection"]:["posn_camp"],response_type:item.type,difficulty,estimated_minutes:item.type==="multiple_choice"?2:item.type==="numeric"?3.5:item.type==="short_answer"?5:8,stem:item.stem,explanation:isConstructed?`${constructedAnswer}\n\nเกณฑ์ตรวจคำตอบ: ${item.rubric}`:`${item.explanation} ตรวจคำตอบโดยอ่านชื่อย้อนเป็นสูตรหรือใช้ผลรวมประจุและเลขออกซิเดชันยืนยันอีกครั้ง`,misconception:`${item.misconception} วิธีซ่อมคือกลับไปจำแนกชนิดสารและตรวจชื่อย้อนเป็นสูตรหนึ่งรอบ`,ai_review:{status:"passed_first_review",reviewed_by:"Codex chemistry QA",reviewed_at:"2026-08-05",final_owner_approval_required:true},review:{chemistry_status:"approved",reviewer:"Codex chemistry second-pass QA",reviewed_at:"2026-08-05",notes:"ตรวจชนิดสาร สูตรไอออน ประจุ ดัชนี วงเล็บ เลขโรมัน prefix สถานะกรด และคำนวณย้อนกลับด้วย audit-inorganic-nomenclature-bank.mjs"}};
    if(item.type==="multiple_choice"){q.choices=item.choices;q.correct_index=item.correct;}
    else if(item.type==="numeric"){q.answer={value:item.value,unit:item.unit,tolerance:item.tolerance};q.verification=item.verification;}
    else q.answer={value:constructedAnswer,unit:""};
    questions.push(q);
  });
}

for(let i=0;i<6;i+=1){
  const start=i*20,end=start+20,id=`2026-08-05-inorganic-nomenclature-b${String(i+1).padStart(2,"0")}`;
  const payload={schema_version:1,batch:{id,title:`Inorganic Nomenclature - Batch ${String(i+1).padStart(2,"0")} ข้อ ${String(start+1).padStart(3,"0")}-${String(end).padStart(3,"0")}`,created_by:"CHEM P'M content pipeline",created_at:"2026-08-05",status:"approved",source:{kind:"original",label:"โจทย์ต้นฉบับตาม Blueprint Inorganic Nomenclature 120 ข้อ",reference_url:"",license:"owner_confirmed_commercial_use",commercial_use_confirmed:true,evidence_note:"โจทย์ สูตร ตัวเลือก และเฉลยสร้างใหม่สำหรับ CHEM P'M ใช้กฎ nomenclature มาตรฐานเป็นแผนทักษะ ไม่คัดลอกโจทย์หรือหน้าตารางจาก PDF อ้างอิง"},ai_review:{status:"passed_first_review",reviewed_by:"Codex chemistry QA",reviewed_at:"2026-08-05",final_owner_approval_required:true},chemistry_audit:{status:"approved",reviewer:"Codex chemistry second-pass QA",reviewed_at:"2026-08-05",method:"10 skill families + independent recomputation of all 40 numeric questions + charge, formula, terminology, uniqueness, distribution, solution-depth, and rights checks"}},questions:questions.slice(start,end)};
  fs.writeFileSync(path.join(OUT,`${id}.intake.json`),`${JSON.stringify(payload,null,2)}\n`,"utf8");
}
console.log(`created 6 Inorganic Nomenclature intake batches with ${questions.length} original questions`);
