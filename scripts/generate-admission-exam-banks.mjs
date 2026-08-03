import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "content", "intake");
const master = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "unified", "master-chemistry-map.json"), "utf8"));
const reviewed = { status: "passed_first_review", reviewed_by: "Codex chemistry QA", reviewed_at: "2026-08-03", final_owner_approval_required: true };
const pending = { chemistry_status: "pending", reviewer: "", reviewed_at: "", notes: "Codex ตรวจรอบแรกแล้ว; รอเจ้าของอนุมัติ" };

function rotate(values, correctIndex, shift) {
  if (new Set(values).size !== values.length) {
    throw new Error(`Duplicate answer choices: ${JSON.stringify(values)}`);
  }
  const amount = shift % values.length;
  const choices = [...values.slice(amount), ...values.slice(0, amount)];
  return { choices, correct_index: (correctIndex - amount + values.length) % values.length };
}

function numberText(value, digits = 3) {
  return Number(value.toPrecision(digits)).toString();
}

function numericOptions(correct, index, scale = 1) {
  const candidates = [correct, correct * 0.5, correct * 2, correct + scale, Math.max(0, correct - scale)]
    .map((value) => numberText(value));
  const unique = [...new Set(candidates)];
  while (unique.length < 5) unique.push(numberText(correct + scale * (unique.length + 1)));
  return rotate(unique.slice(0, 5), 0, index);
}

function baseQuestion({ id, unitId, tracks, examFormats, examSection = "", examCategory = "", subtopic, difficulty, stem, choices, correctIndex, explanation, misconception }) {
  const unit = master.units.find((row) => row.id === unitId);
  return {
    id,
    unit_id: unitId,
    topic: unit.question_topics[0],
    blueprint_subtopic_id: subtopic,
    subtopic,
    tracks,
    exam_formats: examFormats,
    exam_section: examSection,
    exam_category: examCategory,
    response_type: "multiple_choice",
    difficulty,
    estimated_minutes: 1.8 + difficulty * 0.25,
    stem,
    choices,
    correct_index: correctIndex,
    explanation,
    misconception,
    ai_review: reviewed,
    review: pending
  };
}

function numericQuestion({ id, unitId, examSection, subtopic, difficulty, stem, value, unit = "", explanation, misconception }) {
  const unitRow = master.units.find((row) => row.id === unitId);
  return {
    id,
    unit_id: unitId,
    topic: unitRow.question_topics[0],
    blueprint_subtopic_id: subtopic,
    subtopic,
    tracks: ["alevel"],
    exam_formats: ["alevel"],
    exam_section: examSection,
    response_type: "numeric",
    difficulty,
    estimated_minutes: 2.2 + difficulty * 0.3,
    stem,
    answer: { value, unit, tolerance: Math.max(0.001, Math.abs(value) * 0.005) },
    explanation,
    misconception,
    ai_review: reviewed,
    review: pending
  };
}

const sectionByUnit = {
  "atomic-structure": "properties", "periodic-table": "properties", "chemical-bonding": "properties", gases: "properties", "organic-chemistry": "properties", polymers: "properties",
  "mole-stoichiometry": "chemical-change", kinetics: "chemical-change", equilibrium: "chemical-change", "acid-base": "chemical-change", electrochemistry: "chemical-change",
  "lab-basics": "lab-calculation", solutions: "lab-calculation"
};
const categoryByUnit = {
  "atomic-structure": "atom-periodic", "periodic-table": "atom-periodic", "chemical-bonding": "bonding", gases: "states-gases", "organic-chemistry": "organic", polymers: "petroleum",
  "mole-stoichiometry": "stoichiometry", kinetics: "kinetics", equilibrium: "equilibrium", "acid-base": "acid-base", electrochemistry: "electrochemistry", solutions: "stoichiometry"
};

function makeAlevelMc(unitId, index) {
  const i = index + 1;
  let stem, correct, wrongs, explanation, misconception, subtopic;
  if (unitId === "lab-basics") {
    const volumes = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
    const v = volumes[index];
    stem = `ต้องเตรียมสารละลายให้มีปริมาตรสุดท้าย ${v}.0 mL และต้องการความแม่นสูง ควรเลือกอุปกรณ์ใดเป็นตัวกำหนดปริมาตรสุดท้าย`;
    correct = `ขวดวัดปริมาตร ${v}.0 mL`;
    wrongs = [`บีกเกอร์ ${v} mL`, `กระบอกตวง ${v} mL`, `ขวดรูปชมพู่ ${v} mL`, `ปิเปตหยดทั่วไป`];
    explanation = "ขวดวัดปริมาตรถูกสอบเทียบให้กำหนดปริมาตรสุดท้ายค่าเดียว จึงเหมาะกับการเตรียมสารละลายมาตรฐาน";
    misconception = "เลือกอุปกรณ์จากความจุที่พิมพ์เท่ากันโดยไม่ดูระดับความแม่น";
    subtopic = "official-volumetric-technique";
  } else if (unitId === "atomic-structure") {
    const light = 10 + (index % 4), heavy = light + 1, heavyPct = 15 + index * 5;
    const avg = light * (1 - heavyPct / 100) + heavy * heavyPct / 100;
    stem = `ธาตุ X มีไอโซโทปมวล ${light} u และ ${heavy} u โดยไอโซโทปหนักมีร้อยละความอุดมสมบูรณ์ ${heavyPct} มวลอะตอมเฉลี่ยของ X เท่ากับเท่าใด`;
    correct = `${numberText(avg, 4)} u`;
    wrongs = [`${numberText(avg * 0.5, 4)} u`, `${numberText(avg * 2, 4)} u`, `${numberText(avg + 1.5, 4)} u`, `${numberText(avg - 1.5, 4)} u`];
    explanation = `ใช้ค่าเฉลี่ยถ่วงน้ำหนัก $${light}(1-${heavyPct}/100)+${heavy}(${heavyPct}/100)=${numberText(avg, 4)}$ u`;
    misconception = "หาค่าเฉลี่ยเลขคณิตโดยไม่ถ่วงด้วยความอุดมสมบูรณ์";
    subtopic = "official-isotope-average";
  } else if (unitId === "periodic-table") {
    const z = 11 + index, charge = index % 2 === 0 ? 1 : -1, electrons = z - charge;
    stem = `อะตอมสมมติมีเลขอะตอม ${z} เมื่อเกิดไอออนประจุ ${charge > 0 ? `${charge}+` : `${Math.abs(charge)}−`} จะมีอิเล็กตรอนกี่ตัว`;
    correct = `${electrons}`;
    wrongs = [`${electrons - 2}`, `${electrons - 1}`, `${electrons + 1}`, `${electrons + 2}`];
    explanation = `จำนวนอิเล็กตรอนของไอออนเท่ากับ $Z-q=${z}-(${charge})=${electrons}$`;
    misconception = "เพิ่มอิเล็กตรอนเมื่อไอออนมีประจุบวก";
    subtopic = "official-electron-count-trend";
  } else if (unitId === "chemical-bonding") {
    const species = [
      ["CO2", "เส้นตรง"], ["BF3", "สามเหลี่ยมแบนราบ"], ["CH4", "ทรงสี่หน้า"], ["NH3", "พีระมิดฐานสามเหลี่ยม"], ["H2O", "งอ"], ["BeCl2", "เส้นตรง"],
      ["SO3", "สามเหลี่ยมแบนราบ"], ["NH4+", "ทรงสี่หน้า"], ["PCl3", "พีระมิดฐานสามเหลี่ยม"], ["SO2", "งอ"], ["CCl4", "ทรงสี่หน้า"], ["NO2-", "งอ"]
    ];
    const [formula, shape] = species[index];
    stem = `รูปร่างโมเลกุลหรือไอออน $\\mathrm{${formula}}$ ตาม VSEPR คือข้อใด`;
    correct = shape;
    wrongs = ["เส้นตรง", "สามเหลี่ยมแบนราบ", "ทรงสี่หน้า", "พีระมิดฐานสามเหลี่ยม", "งอ"].filter((x) => x !== shape).slice(0, 4);
    explanation = `นับโดเมนอิเล็กตรอนรอบอะตอมกลางแล้วหักผลของคู่โดดเดี่ยว จึงได้รูปร่าง${shape}`;
    misconception = "ใช้จำนวนพันธะอย่างเดียวโดยไม่รวมคู่โดดเดี่ยว";
    subtopic = "official-vsepr";
  } else if (unitId === "mole-stoichiometry") {
    const molar = [18, 44, 58.5, 40, 98, 17, 64, 80, 100, 142, 32, 56][index], moles = 0.1 + 0.05 * (index % 6), mass = molar * moles;
    stem = `สาร A มีมวลโมลาร์ ${molar} g mol$^{-1}$ จำนวน ${numberText(moles)} mol มีมวลกี่กรัม`;
    correct = `${numberText(mass)} g`;
    wrongs = [`${numberText(molar / moles)} g`, `${numberText(moles / molar)} g`, `${numberText(mass * 10)} g`, `${numberText(mass / 10)} g`];
    explanation = `ใช้ $m=nM=(${numberText(moles)})(${molar})=${numberText(mass)}$ g`;
    misconception = "หารมวลโมลาร์ด้วยจำนวนโมลแทนการคูณ";
    subtopic = "official-mole-mass";
  } else if (unitId === "gases") {
    const n = 0.1 + index * 0.02, t = 273 + (index % 4) * 25, p = 1 + (index % 3) * 0.5, v = n * 0.082057 * t / p;
    stem = `แก๊สอุดมคติ ${numberText(n)} mol ที่ ${t} K และ ${p} atm มีปริมาตรเท่าใด กำหนด $R=0.082057$ L atm mol$^{-1}$ K$^{-1}$`;
    correct = `${numberText(v)} L`;
    wrongs = [`${numberText(v * 0.5)} L`, `${numberText(v * 2)} L`, `${numberText(v * 10)} L`, `${numberText(v / t)} L`];
    explanation = `จาก $PV=nRT$ ได้ $V=nRT/P=${numberText(v)}$ L`;
    misconception = "คูณด้วยความดันแทนการหาร";
    subtopic = "official-ideal-gas";
  } else if (unitId === "solutions") {
    const m1 = 0.5 + index * 0.1, v1 = 10 + index * 2, v2 = 100 + index * 10, m2 = m1 * v1 / v2;
    stem = `นำสารละลาย ${numberText(m1)} M ปริมาตร ${v1} mL ไปเจือจางจนมีปริมาตร ${v2} mL ความเข้มข้นใหม่เป็นเท่าใด`;
    correct = `${numberText(m2)} M`;
    wrongs = [`${numberText(m2 * 0.5)} M`, `${numberText(m2 * 2)} M`, `${numberText(m2 * 5)} M`, `${numberText(m2 * 10)} M`];
    explanation = `จำนวนโมลตัวถูกละลายคงเดิม $M_1V_1=M_2V_2$ จึงได้ $M_2=${numberText(m2)}$ M`;
    misconception = "กลับอัตราส่วนปริมาตรก่อนและหลัง";
    subtopic = "official-dilution";
  } else if (unitId === "kinetics") {
    const coeffA = 2 + (index % 3), coeffB = 1 + (index % 2), rateB = 0.01 * (index + 1), rateA = rateB * coeffA / coeffB;
    stem = `ปฏิกิริยา $${coeffA}A\\rightarrow${coeffB}B$ ถ้า B เกิดด้วยอัตรา ${numberText(rateB)} M s$^{-1}$ A จะหายไปด้วยอัตราเท่าใด`;
    correct = `${numberText(rateA)} M s$^{-1}$`;
    wrongs = [`${numberText(rateA * 0.5)} M s$^{-1}$`, `${numberText(rateA * 2)} M s$^{-1}$`, `${numberText(rateA * 5)} M s$^{-1}$`, `${numberText(rateA * 10)} M s$^{-1}$`];
    explanation = `อัตราการเปลี่ยนความเข้มข้นแปรตามสัมประสิทธิ์ จึงได้ $-${'{'}d[A]/{'}'}dt=(${coeffA}/${coeffB})d[B]/dt=${numberText(rateA)}$`;
    misconception = "ถือว่าอัตราการหายไปและเกิดเท่ากันโดยไม่ดูสัมประสิทธิ์";
    subtopic = "official-rate-stoichiometry";
  } else if (unitId === "equilibrium") {
    const a = 0.1 + index * 0.02, b = 0.2 + index * 0.015, kc = b / a;
    stem = `สำหรับ $A(g)\\rightleftharpoons B(g)$ ที่สมดุลมี $[A]=${numberText(a)}$ M และ $[B]=${numberText(b)}$ M ค่า $K_c$ เท่ากับเท่าใด`;
    correct = numberText(kc);
    wrongs = [numberText(1 / kc), numberText(a * b), numberText(a + b), numberText(kc * kc)];
    explanation = `สมการมีสัมประสิทธิ์หนึ่งทั้งคู่ ดังนั้น $K_c=[B]/[A]=${numberText(kc)}$`;
    misconception = "คูณความเข้มข้นสารตั้งต้นและผลิตภัณฑ์เข้าด้วยกัน";
    subtopic = "official-kc-expression";
  } else if (unitId === "acid-base") {
    const exponent = 1 + (index % 6), factor = [1, 2, 5][index % 3], h = factor * 10 ** (-exponent), ph = -Math.log10(h);
    const diluted = index >= 6;
    stem = diluted
      ? `นำสารละลายกรดแก่ที่มี $[H^+]=${factor}\\times10^{-${exponent}}$ M มาเจือจางให้มีปริมาตรเป็น 10 เท่าของเดิม สารละลายใหม่มี pH เท่าใด`
      : `สารละลายกรดแก่มี $[H^+]=${factor}\\times10^{-${exponent}}$ M มี pH เท่าใด`;
    const finalPh = ph + (diluted ? 1 : 0);
    correct = numberText(finalPh);
    wrongs = [numberText(finalPh - 0.5), numberText(finalPh + 0.5), numberText(14 - finalPh), numberText(finalPh + 2)];
    explanation = diluted
      ? `เจือจางสิบเท่าทำให้ $[H^+]$ ลดลงสิบเท่า แล้วใช้ $pH=-\\log[H^+]=${numberText(ph + 1)}$`
      : `ใช้ $pH=-\\log[H^+]=${numberText(ph)}$`;
    misconception = "ใช้เลขชี้กำลังเป็น pH โดยไม่คำนึงถึงสัมประสิทธิ์หน้าเลขสิบ";
    subtopic = "official-strong-acid-ph";
  } else if (unitId === "electrochemistry") {
    const cath = 0.34 + index * 0.03, an = -0.76 + index * 0.02, e = cath - an;
    stem = `เซลล์หนึ่งมี $E^\\circ_{cathode}=${numberText(cath)}$ V และ $E^\\circ_{anode}=${numberText(an)}$ V ค่า $E^\\circ_{cell}$ เท่ากับเท่าใด`;
    correct = `${numberText(e)} V`;
    wrongs = [`${numberText(cath + an)} V`, `${numberText(an - cath)} V`, `${numberText(Math.abs(an))} V`, `${numberText(cath)} V`];
    explanation = `ใช้ศักย์รีดักชัน $E^\\circ_{cell}=E^\\circ_{cathode}-E^\\circ_{anode}=${numberText(e)}$ V`;
    misconception = "บวกค่าศักย์รีดักชันทั้งสองโดยไม่กลับทิศแอโนด";
    subtopic = "official-cell-potential";
  } else if (unitId === "organic-chemistry") {
    const records = [
      ["CH3CH2OH", "แอลกอฮอล์"], ["CH3CHO", "แอลดีไฮด์"], ["CH3COCH3", "คีโตน"], ["CH3COOH", "กรดคาร์บอกซิลิก"], ["CH3COOCH3", "เอสเทอร์"], ["CH3OCH3", "อีเทอร์"],
      ["CH3CH2NH2", "เอมีน"], ["CH2=CH2", "แอลคีน"], ["HC≡CH", "แอลไคน์"], ["C6H6", "อะโรมาติก"], ["CH3CH2Cl", "แฮโลแอลเคน"], ["CH3CONH2", "เอไมด์"]
    ];
    const [formula, group] = records[index];
    stem = `สาร $\\mathrm{${formula}}$ จัดอยู่ในหมู่สารอินทรีย์ใด`;
    correct = group;
    const pool = ["แอลกอฮอล์", "แอลดีไฮด์", "คีโตน", "กรดคาร์บอกซิลิก", "เอสเทอร์", "อีเทอร์", "เอมีน", "แอลคีน", "แอลไคน์", "อะโรมาติก", "แฮโลแอลเคน", "เอไมด์"];
    wrongs = pool.filter((x) => x !== group).slice(index % 6, index % 6 + 4);
    if (wrongs.length < 4) wrongs.push(...pool.filter((x) => x !== group && !wrongs.includes(x)).slice(0, 4 - wrongs.length));
    explanation = `พิจารณาหมู่ฟังก์ชันเด่นในสูตร จะจัดสารนี้เป็น${group}`;
    misconception = "จำแนกจากจำนวนคาร์บอนแทนหมู่ฟังก์ชัน";
    subtopic = "official-functional-group";
  } else {
    const repeatMass = 28 + index * 4, chainMass = repeatMass * (50 + index * 10), dp = chainMass / repeatMass;
    stem = `พอลิเมอร์มีมวลโมเลกุลเฉลี่ย ${chainMass} และหน่วยซ้ำมีมวล ${repeatMass} ระดับการเกิดพอลิเมอร์โดยประมาณเท่ากับเท่าใด`;
    correct = numberText(dp);
    wrongs = [numberText(chainMass + repeatMass), numberText(chainMass - repeatMass), numberText(repeatMass / chainMass), numberText(dp * 10)];
    explanation = `ระดับการเกิดพอลิเมอร์ $DP=M_{polymer}/M_{repeat}=${numberText(dp)}$`;
    misconception = "คูณมวลสายกับมวลหน่วยซ้ำแทนการหาร";
    subtopic = "official-degree-polymerization";
  }
  const rotated = rotate([correct, ...wrongs], 0, index);
  const formats = unitId === "lab-basics" ? ["alevel"] : ["alevel", "nine_subject_chem"];
  return baseQuestion({ id: `ADM-${unitId.toUpperCase().replaceAll("-", "").slice(0, 5)}-${String(i).padStart(3, "0")}`, unitId, tracks: formats, examFormats: formats, examSection: sectionByUnit[unitId], examCategory: categoryByUnit[unitId] ?? "", subtopic, difficulty: 1 + (index % 5), stem, choices: rotated.choices, correctIndex: rotated.correct_index, explanation, misconception });
}

function makeAlevelNumeric(unitId, index) {
  const section = sectionByUnit[unitId];
  const specs = {
    "lab-basics": [
      { subtopic: "official-burette-reading", difficulty: 2, stem: "การไทเทรตอ่านบิวเรตเริ่มต้นได้ 1.25 mL และอ่านครั้งสุดท้ายได้ 24.80 mL จงหาปริมาตรสารละลายที่ใช้ หน่วย mL", value: 23.55, unit: "mL", explanation: "ปริมาตรที่ใช้ = ค่าครั้งสุดท้าย − ค่าเริ่มต้น\n\n$V=24.80-1.25=23.55\\;\\mathrm{mL}$", misconception: "นำค่าที่อ่านได้มาบวกกัน" },
      { subtopic: "official-replicate-mean", difficulty: 3, stem: "ผลไทเทรตที่สอดคล้องกันสามครั้งเท่ากับ 24.10, 24.20 และ 24.15 mL จงหาค่าเฉลี่ย หน่วย mL", value: 24.15, unit: "mL", explanation: "$\\bar V=(24.10+24.20+24.15)/3$\n\n$\\bar V=24.15\\;\\mathrm{mL}$", misconception: "เลือกค่ากลางโดยไม่คำนวณค่าเฉลี่ย" }
    ],
    "atomic-structure": [
      { subtopic: "official-neutron-count", difficulty: 2, stem: "ไอโซโทป $^{56}_{26}Fe$ มีนิวตรอนกี่อนุภาค", value: 30, explanation: "จำนวนนิวตรอน = เลขมวล − เลขอะตอม\n\n$N=56-26=30$", misconception: "ใช้เลขอะตอมเป็นจำนวนนิวตรอน" },
      { subtopic: "official-electron-count", difficulty: 3, stem: "ไอออน $^{32}_{16}S^{2-}$ มีอิเล็กตรอนกี่อนุภาค", value: 18, explanation: "ประจุ $2-$ หมายถึงรับอิเล็กตรอนเพิ่ม 2 อนุภาค\n\n$e^-=16+2=18$", misconception: "ลบอิเล็กตรอนออกเมื่อไอออนมีประจุลบ" }
    ],
    "periodic-table": [
      { subtopic: "official-valence-electrons", difficulty: 2, stem: "ธาตุหมู่ 17 ในคาบที่ 3 มีเวเลนซ์อิเล็กตรอนกี่อิเล็กตรอน", value: 7, explanation: "ธาตุหมู่ 17 มีการจัดเรียงเวเลนซ์ $ns^2np^5$\n\nจึงมีเวเลนซ์อิเล็กตรอน $2+5=7$", misconception: "ใช้เลขคาบเป็นจำนวนเวเลนซ์อิเล็กตรอน" },
      { subtopic: "official-unpaired-electrons", difficulty: 4, stem: "อะตอมไนโตรเจนสถานะพื้นมีอิเล็กตรอนเดี่ยวกี่อิเล็กตรอน", value: 3, explanation: "$N:1s^2 2s^2 2p^3$\n\nตามกฎของฮุนด์ อิเล็กตรอนใน $2p$ แยกอยู่สามออร์บิทัล จึงมีอิเล็กตรอนเดี่ยว 3 อิเล็กตรอน", misconception: "จับคู่อิเล็กตรอนในออร์บิทัล p ก่อนครบทุกออร์บิทัล" }
    ],
    "chemical-bonding": [
      { subtopic: "official-lewis-electrons", difficulty: 3, stem: "ไอออน $CO_3^{2-}$ มีเวเลนซ์อิเล็กตรอนรวมที่ใช้เขียนโครงสร้างลิวอิสกี่อิเล็กตรอน", value: 24, explanation: "$C=4$ และ $3O=3(6)$\n\nประจุ $2-$ เพิ่มอีก 2 อิเล็กตรอน\n\n$4+18+2=24$", misconception: "ลบอิเล็กตรอนตามค่าประจุลบ" },
      { subtopic: "official-formal-charge", difficulty: 4, stem: "ในโครงสร้างลิวอิสของ $NH_4^+$ ที่มีพันธะเดี่ยว N–H สี่พันธะ อะตอม N มีประจุฟอร์มัลเท่าใด", value: 1, explanation: "$FC_N=5-0-\\frac{8}{2}$\n\n$FC_N=+1$", misconception: "แบ่งอิเล็กตรอนพันธะให้ N ทั้งหมด" }
    ],
    "mole-stoichiometry": [
      { subtopic: "official-mole-mass", difficulty: 2, stem: "น้ำ $36.0$ g คิดเป็นกี่โมล กำหนดมวลโมลาร์ $H_2O=18.0$ g mol$^{-1}$", value: 2, unit: "mol", explanation: "$n=m/M$\n\n$n=36.0/18.0=2.00\\;\\mathrm{mol}$", misconception: "คูณมวลด้วยมวลโมลาร์" },
      { subtopic: "official-limiting-reagent", difficulty: 4, stem: "ปฏิกิริยา $N_2+3H_2\\rightarrow2NH_3$ มี $N_2$ 2.0 mol และ $H_2$ 3.0 mol ถ้าปฏิกิริยาสมบูรณ์จะได้ $NH_3$ กี่โมล", value: 2, unit: "mol", explanation: "$H_2$ เป็นสารกำหนดปริมาณ\n\n$3\\;mol\\;H_2 \\rightarrow 2\\;mol\\;NH_3$\n\nจึงได้ $NH_3=2.0\\;mol$", misconception: "ใช้ไนโตรเจนคำนวณโดยไม่ตรวจสารกำหนดปริมาณ" }
    ],
    gases: [
      { subtopic: "official-ideal-gas", difficulty: 3, stem: "แก๊สอุดมคติ 1.00 mol ที่ 300 K และ 1.00 atm มีปริมาตรกี่ลิตร กำหนด $R=0.0820$ L atm mol$^{-1}$ K$^{-1}$", value: 24.6, unit: "L", explanation: "$PV=nRT$\n\n$V=\\dfrac{(1.00)(0.0820)(300)}{1.00}=24.6\\;\\mathrm{L}$", misconception: "แทนอุณหภูมิเป็นองศาเซลเซียส" },
      { subtopic: "official-gas-law", difficulty: 4, stem: "แก๊สมีปริมาตร 2.40 L ที่ 300 K เมื่อความดันคงที่และอุณหภูมิเพิ่มเป็น 450 K ปริมาตรใหม่เป็นกี่ลิตร", value: 3.6, unit: "L", explanation: "$V_1/T_1=V_2/T_2$\n\n$V_2=2.40(450/300)=3.60\\;\\mathrm{L}$", misconception: "ใช้สัดส่วนอุณหภูมิกลับด้าน" }
    ],
    solutions: [
      { subtopic: "official-dilution", difficulty: 3, stem: "ต้องใช้สารละลายตั้งต้น 2.00 mol L$^{-1}$ กี่มิลลิลิตร เพื่อเตรียมสารละลาย 0.200 mol L$^{-1}$ ปริมาตร 250 mL", value: 25, unit: "mL", explanation: "$M_1V_1=M_2V_2$\n\n$V_1=\\dfrac{(0.200)(250)}{2.00}=25.0\\;\\mathrm{mL}$", misconception: "กลับอัตราส่วนความเข้มข้น" },
      { subtopic: "official-solution-molarity", difficulty: 3, stem: "ละลาย $NaOH$ 4.00 g แล้วปรับปริมาตรเป็น 500 mL สารละลายมีความเข้มข้นกี่ mol L$^{-1}$ กำหนดมวลโมลาร์ $NaOH=40.0$ g mol$^{-1}$", value: 0.2, unit: "mol L-1", explanation: "$n=4.00/40.0=0.100\\;mol$\n\n$M=n/V=0.100/0.500=0.200\\;\\mathrm{mol\\,L^{-1}}$", misconception: "ใช้ปริมาตรหน่วย mL แทน L" }
    ],
    kinetics: [
      { subtopic: "official-rate-order", difficulty: 4, stem: "เมื่อเพิ่มความเข้มข้นของ A เป็น 2 เท่า อัตราเร็วเพิ่มเป็น 4 เท่า โดยปัจจัยอื่นคงที่ ปฏิกิริยามีอันดับต่อ A เท่าใด", value: 2, explanation: "$4=2^m$\n\nดังนั้น $m=2$", misconception: "ใช้อัตราส่วนความเข้มข้นเป็นอันดับโดยตรง" },
      { subtopic: "official-first-order-half-life", difficulty: 4, stem: "ปฏิกิริยาอันดับหนึ่งมีค่าคงที่อัตรา $k=0.200$ min$^{-1}$ จงหาครึ่งชีวิตเป็นนาที ใช้ $\\ln2=0.693$", value: 3.465, unit: "min", explanation: "$t_{1/2}=\\dfrac{0.693}{k}$\n\n$t_{1/2}=0.693/0.200=3.465\\;\\mathrm{min}$", misconception: "คูณค่าคงที่อัตราด้วย 0.693" }
    ],
    equilibrium: [
      { subtopic: "official-kc", difficulty: 3, stem: "สำหรับ $H_2+I_2\\rightleftharpoons2HI$ ที่สมดุลมี $[H_2]=0.20$, $[I_2]=0.20$ และ $[HI]=0.80$ mol L$^{-1}$ จงหา $K_c$", value: 16, explanation: "$K_c=\\dfrac{[HI]^2}{[H_2][I_2]}$\n\n$K_c=0.80^2/(0.20)(0.20)=16$", misconception: "ไม่ยกกำลังความเข้มข้น HI ตามสัมประสิทธิ์" },
      { subtopic: "official-kp", difficulty: 4, stem: "ปฏิกิริยา $N_2O_4(g)\\rightleftharpoons2NO_2(g)$ ที่สมดุลมี $P_{NO_2}=0.60$ atm และ $P_{N_2O_4}=0.20$ atm จงหา $K_p$", value: 1.8, explanation: "$K_p=\\dfrac{P_{NO_2}^2}{P_{N_2O_4}}$\n\n$K_p=0.60^2/0.20=1.80$", misconception: "ใช้ความดันของ NO2 โดยไม่ยกกำลังสอง" }
    ],
    "acid-base": [
      { subtopic: "official-strong-acid-ph", difficulty: 3, stem: "สารละลาย $HCl$ $1.0\\times10^{-3}$ mol L$^{-1}$ มี pH เท่าใด", value: 3, explanation: "$[H^+]=1.0\\times10^{-3}$\n\n$pH=-\\log[H^+]=3.00$", misconception: "ใช้เลขชี้กำลังพร้อมเครื่องหมายลบเป็นค่า pH" },
      { subtopic: "official-weak-acid-ph", difficulty: 5, stem: "กรดอ่อน $HA$ 0.100 mol L$^{-1}$ มี $K_a=1.00\\times10^{-5}$ จงประมาณ pH โดยใช้ $[H^+]\\approx\\sqrt{K_aC}$", value: 3, explanation: "$[H^+]\\approx\\sqrt{(1.00\\times10^{-5})(0.100)}$\n\n$[H^+]=1.00\\times10^{-3}\\;\\mathrm{M}$\n\n$pH=3.00$", misconception: "นำ Ka ไปหา pH โดยตรง" }
    ],
    electrochemistry: [
      { subtopic: "official-cell-potential", difficulty: 3, stem: "กำหนด $E^\\circ_{cathode}=+0.34$ V และ $E^\\circ_{anode}=-0.76$ V จงหา $E^\\circ_{cell}$ หน่วย V", value: 1.1, unit: "V", explanation: "$E^\\circ_{cell}=E^\\circ_{cathode}-E^\\circ_{anode}$\n\n$E^\\circ_{cell}=0.34-(-0.76)=1.10\\;\\mathrm{V}$", misconception: "บวกค่าศักย์รีดักชันโดยไม่เปลี่ยนเครื่องหมายแอโนด" },
      { subtopic: "official-faraday-electrolysis", difficulty: 5, stem: "ผ่านประจุ 19300 C ลงในสารละลาย $Cu^{2+}$ จนเกิด Cu กำหนด $F=96500$ C mol$^{-1}$ จงหาจำนวนโมล Cu", value: 0.1, unit: "mol", explanation: "$n(e^-)=Q/F=19300/96500=0.200\\;mol$\n\n$Cu^{2+}+2e^-\\rightarrow Cu$\n\n$n(Cu)=0.200/2=0.100\\;mol$", misconception: "ไม่หารด้วยจำนวนอิเล็กตรอนต่อหนึ่งโมลทองแดง" }
    ],
    "organic-chemistry": [
      { subtopic: "official-dbe", difficulty: 4, stem: "สารอินทรีย์สูตรโมเลกุล $C_6H_{10}$ มีค่าดีกรีความไม่อิ่มตัว (DBE) เท่าใด", value: 2, explanation: "$DBE=\\dfrac{2C+2-H}{2}$\n\n$DBE=\\dfrac{2(6)+2-10}{2}=2$", misconception: "นับจำนวนอะตอมออกซิเจนร่วมในสูตร DBE" },
      { subtopic: "official-combustion-carbon", difficulty: 4, stem: "การเผาไหม้สารไฮโดรคาร์บอนให้ $CO_2$ 0.300 mol สารตั้งต้นมีคาร์บอนรวมกี่โมลอะตอม", value: 0.3, unit: "mol", explanation: "คาร์บอนทุกอะตอมจากไฮโดรคาร์บอนไปอยู่ใน $CO_2$\n\n$n(C)=n(CO_2)=0.300\\;\\mathrm{mol}$", misconception: "คูณจำนวนโมล CO2 ด้วยสองเพราะมีออกซิเจนสองอะตอม" }
    ],
    polymers: [
      { subtopic: "official-degree-polymerization", difficulty: 3, stem: "พอลิเมอร์มีมวลโมเลกุลเฉลี่ย 28000 และหน่วยซ้ำมีมวล 28 จงหาระดับการเกิดพอลิเมอร์โดยประมาณ", value: 1000, explanation: "$DP=M_{polymer}/M_{repeat}$\n\n$DP=28000/28=1000$", misconception: "คูณมวลพอลิเมอร์กับมวลหน่วยซ้ำ" },
      { subtopic: "official-condensation-water", difficulty: 4, stem: "สร้างพอลิเอไมด์สายตรงหนึ่งโมเลกุลจากกรดอะมิโนชนิด AB ซึ่งแต่ละโมเลกุลมีหมู่ $NH_2$ และ $COOH$ อย่างละหนึ่งหมู่ รวม 20 โมเลกุล จะเกิดน้ำกี่โมเลกุล หากไม่มีการเกิดวงแหวน", value: 19, explanation: "การเกิดพันธะเอไมด์แต่ละตำแหน่งระหว่างหมู่ $NH_2$ และ $COOH$ ปล่อยน้ำ 1 โมเลกุล\n\nสายตรงที่เชื่อมมอนอเมอร์ $n$ หน่วยมีพันธะเชื่อม $n-1$ ตำแหน่ง จึงเกิดน้ำ $20-1=19$ โมเลกุล", misconception: "กำหนดจำนวนน้ำเท่ากับจำนวนมอนอเมอร์โดยไม่หักปลายสาย" }
    ]
  };
  const spec = specs[unitId]?.[index];
  if (!spec) throw new Error(`Missing A-Level numeric specification for ${unitId}[${index}]`);
  return numericQuestion({
    id: `ADN-${unitId.replaceAll("-", "").slice(0, 5).toUpperCase()}-${index + 1}`,
    unitId,
    examSection: section,
    ...spec
  });
}

const alevelUnits = ["lab-basics", "atomic-structure", "periodic-table", "chemical-bonding", "mole-stoichiometry", "gases", "solutions", "kinetics", "equilibrium", "acid-base", "electrochemistry", "organic-chemistry", "polymers"];
const alevelQuestions = alevelUnits.flatMap((unitId) => Array.from({ length: 12 }, (_, index) => makeAlevelMc(unitId, index)));
for (const unitId of alevelUnits) alevelQuestions.push(makeAlevelNumeric(unitId, 0), makeAlevelNumeric(unitId, 1));

function specialQuestion(unitId, prefix, category, subtopic, index, stem, correct, wrongs, explanation, misconception) {
  const rotated = rotate([correct, ...wrongs], 0, index);
  return baseQuestion({ id: `${prefix}-${String(index + 1).padStart(3, "0")}`, unitId, tracks: ["nine_subject_chem"], examFormats: ["nine_subject_chem"], examCategory: category, subtopic, difficulty: 1 + (index % 5), stem, choices: rotated.choices, correctIndex: rotated.correct_index, explanation, misconception });
}

function makeIndustrial(index) {
  const group = Math.floor(index / 10), k = index % 10 + 1;
  if (group === 0) {
    const n2 = 1 + k * 0.2, h2 = 3 * n2, nh3 = 2 * n2;
    return specialQuestion("industrial-chemistry", "IND", "industrial", "haber-process", index, `ป้อน $N_2$ ${numberText(n2)} mol และ $H_2$ ${numberText(h2)} mol เข้าระบบฮาเบอร์ ถ้าเกิดปฏิกิริยาสมบูรณ์จะได้ $NH_3$ กี่โมล`, `${numberText(nh3)} mol`, [`${numberText(n2)} mol`, `${numberText(h2)} mol`, `${numberText(nh3 * 1.25)} mol`, `${numberText(nh3 * 2)} mol`], `จากอัตราส่วน $N_2:NH_3=1:2$ จึงได้ ${numberText(nh3)} mol`, "ใช้อัตราส่วน 1:1");
  }
  if (group === 1) {
    const so2 = 1 + k * 0.1, conversion = 70 + k, so3 = so2 * conversion / 100;
    return specialQuestion("industrial-chemistry", "IND", "industrial", "contact-process", index, `ในขั้น $2SO_2+O_2\\rightarrow2SO_3$ ป้อน $SO_2$ ${numberText(so2)} mol และมี conversion ${conversion}% จะเกิด $SO_3$ กี่โมล`, `${numberText(so3)} mol`, [`${numberText(so2)} mol`, `${numberText(so2 * 2)} mol`, `${numberText(so3 / 2)} mol`, `${numberText(so2 - so3)} mol`], "สัมประสิทธิ์ SO2 และ SO3 เท่ากัน จึงคูณจำนวนตั้งต้นด้วย conversion", "คูณสัมประสิทธิ์สองซ้ำอีกครั้ง");
  }
  if (group === 2) {
    const nahco3 = 2 + k * 0.2, soda = nahco3 / 2;
    return specialQuestion("industrial-chemistry", "IND", "industrial", "solvay-process", index, `เผา $NaHCO_3$ ${numberText(nahco3)} mol ตาม $2NaHCO_3\\rightarrow Na_2CO_3+CO_2+H_2O$ จะได้ $Na_2CO_3$ กี่โมล`, `${numberText(soda)} mol`, [`${numberText(nahco3)} mol`, `${numberText(nahco3 * 2)} mol`, `${numberText(soda / 2)} mol`, `${numberText(nahco3 + 1)} mol`], "ใช้สัดส่วน 2 mol NaHCO3 ต่อ 1 mol Na2CO3", "ไม่หารด้วยสัมประสิทธิ์สอง");
  }
  if (group === 3) {
    const ore = 1 + k * 0.15, fe = 2 * ore;
    return specialQuestion("industrial-chemistry", "IND", "element-compounds", "metallurgy", index, `$Fe_2O_3$ ${numberText(ore)} mol ถูกรีดิวซ์สมบูรณ์ตาม $Fe_2O_3+3CO\\rightarrow2Fe+3CO_2$ จะได้ Fe กี่โมล`, `${numberText(fe)} mol`, [`${numberText(ore)} mol`, `${numberText(3 * ore)} mol`, `${numberText(fe / 3)} mol`, `${numberText(ore / 2)} mol`], "Fe2O3 หนึ่งโมลให้ Fe สองโมล", "ใช้อัตราส่วนกับ CO แทน Fe");
  }
  if (group === 4) {
    const mass = 20 + k * 5, nitrogen = mass * 28 / 60;
    return specialQuestion("industrial-chemistry", "IND", "industrial", "fertilizer-npk", index, `ปุ๋ยยูเรีย $CO(NH_2)_2$ บริสุทธิ์มวล ${mass} g มีไนโตรเจนกี่กรัม กำหนดมวลโมลาร์ยูเรีย 60 g mol$^{-1}$ และ N รวม 28 g mol$^{-1}$`, `${numberText(nitrogen)} g`, [`${numberText(mass * 14 / 60)} g`, `${numberText(mass * 32 / 60)} g`, `${numberText(nitrogen * 0.75)} g`, `${numberText(nitrogen * 2)} g`], "สัดส่วนมวล N ในยูเรียเท่ากับ 28/60", "นับไนโตรเจนเพียงหนึ่งอะตอม");
  }
  if (group === 5) {
    const records = [["แก้วโซดาไลม์", "SiO2, Na2O และ CaO"], ["ปูนซีเมนต์ปอร์ตแลนด์", "clinker บดร่วมกับยิปซัม"], ["เซรามิก", "ขึ้นรูปแล้วเผาให้เกิดโครงสร้างแข็ง"], ["แก้วบอโรซิลิเกต", "เติม B2O3 เพื่อทนการเปลี่ยนอุณหภูมิ"], ["คอนกรีต", "ซีเมนต์ น้ำ ทราย และมวลรวมหยาบ"]];
    const [material, fact] = records[(k - 1) % records.length];
    return k <= 5
      ? specialQuestion("industrial-chemistry", "IND", "element-compounds", "industrial-materials", index, `ข้อความใดสัมพันธ์กับ ${material} มากที่สุด`, fact, ["ผลิตจาก NaCl บริสุทธิ์เพียงชนิดเดียว", "ต้องอิเล็กโทรลิซิสสารหลอมเหลวเสมอ", "เป็นพอลิเมอร์อินทรีย์สายยาว", "ละลายน้ำได้สมบูรณ์ที่อุณหภูมิห้อง"], `ลักษณะสำคัญของ${material}คือ ${fact}`, "จำวัสดุจากชื่อโดยไม่ดูองค์ประกอบและกระบวนการ")
      : specialQuestion("industrial-chemistry", "IND", "element-compounds", "industrial-materials", index, `วัสดุอุตสาหกรรมชนิดใดมีลักษณะสำคัญคือ “${fact}”`, material, records.map((row) => row[0]).filter((name) => name !== material), `${fact} เป็นลักษณะจำแนกของ${material}`, "จำองค์ประกอบและกระบวนการผลิตสลับวัสดุ");
  }
  if (group === 6) {
    const salt = 2 + k * 0.4, chlorine = salt / 2;
    return specialQuestion("industrial-chemistry", "IND", "industrial", "chlor-alkali", index, `อิเล็กโทรลิซิส brine ตาม $2NaCl+2H_2O\\rightarrow Cl_2+H_2+2NaOH$ ใช้ NaCl ${numberText(salt)} mol จะได้ $Cl_2$ สูงสุดกี่โมล`, `${numberText(chlorine)} mol`, [`${numberText(salt)} mol`, `${numberText(salt * 2)} mol`, `${numberText(chlorine / 2)} mol`, `${numberText(chlorine * 3)} mol`], "NaCl สองโมลให้ Cl2 หนึ่งโมล", "ถือว่า NaCl หนึ่งโมลให้ Cl2 หนึ่งโมล");
  }
  const desired = 50 + k * 5, total = desired + 20 + k, atomEconomy = desired / total * 100;
  return specialQuestion("industrial-chemistry", "IND", "industrial", "green-chemistry", index, `ปฏิกิริยาหนึ่งให้ผลิตภัณฑ์เป้าหมายมวลโมลาร์รวม ${desired} และผลิตภัณฑ์ทั้งหมดรวม ${total} g mol$^{-1}$ มี atom economy กี่เปอร์เซ็นต์`, `${numberText(atomEconomy)}%`, [`${numberText(100 - atomEconomy)}%`, `${numberText(desired / 100)}%`, `${numberText(total / desired * 100)}%`, `${numberText(atomEconomy / 2)}%`], "atom economy = มวลโมลาร์ผลิตภัณฑ์เป้าหมาย / มวลโมลาร์ผลิตภัณฑ์ทั้งหมด ×100", "ใช้ percent yield แทน atom economy");
}

function makePetroleum(index) {
  const group = Math.floor(index / 10), k = index % 10 + 1;
  if (group === 0) {
    const records = [[2, "แก๊สโรงกลั่น"], [3, "แก๊สโรงกลั่น"], [4, "แก๊สโรงกลั่น"], [6, "น้ำมันเบนซิน"], [7, "น้ำมันเบนซิน"], [8, "น้ำมันเบนซิน"], [12, "เคโรซีน"], [13, "เคโรซีน"], [18, "ดีเซล/แก๊สออยล์"], [25, "น้ำมันหนัก"]];
    const [carbons, fraction] = records[index];
    return specialQuestion("petroleum-fuels", "PET", "petroleum", "fractional-distillation", index, `ไฮโดรคาร์บอนมี ${carbons} อะตอมคาร์บอน มีแนวโน้มพบในส่วนใดของการกลั่นมากที่สุด`, fraction, ["แก๊สโรงกลั่น", "น้ำมันเบนซิน", "เคโรซีน", "ดีเซล/แก๊สออยล์", "น้ำมันหนัก"].filter((x) => x !== fraction).slice(0, 4), "จำนวนคาร์บอนมากขึ้นทำให้แรงลอนดอนและจุดเดือดสูงขึ้น โดยค่าที่กำหนดเลือกให้อยู่ห่างจากรอยต่อของช่วงส่วนกลั่น", "เรียงส่วนกลั่นกลับทิศกับจุดเดือด");
  }
  if (group === 1) {
    const x = 8 + k, a = 2 + (k % 4), b = x - a;
    return specialQuestion("petroleum-fuels", "PET", "petroleum", "cracking-balance", index, `cracking ของ $C_${x}H_${2 * x + 2}$ ให้ $C_${a}H_${2 * a + 2}$ และผลิตภัณฑ์อีกชนิดหนึ่ง หากรักษาบัญชีอะตอม ผลิตภัณฑ์อีกชนิดควรมีคาร์บอนกี่อะตอม`, `${b}`, [`${b - 2}`, `${b - 1}`, `${b + 1}`, `${b + 2}`], `คาร์บอนรวมต้องคงเดิม จึงเหลือ ${x}-${a}=${b} อะตอม`, "นับไฮโดรเจนก่อนตรวจคาร์บอน");
  }
  if (group === 2) {
    const x = 2 + (k % 6), y = 2 * x + 2, oxygen = x + y / 4;
    return k <= 6
      ? specialQuestion("petroleum-fuels", "PET", "petroleum", "combustion-stoichiometry", index, `การเผาไหม้สมบูรณ์ของ $C_${x}H_${y}$ หนึ่งโมลต้องใช้ $O_2$ กี่โมล`, `${numberText(oxygen)} mol`, [`${numberText(x)} mol`, `${numberText(y / 2)} mol`, `${numberText(x + y / 2)} mol`, `${numberText(oxygen / 2)} mol`], `ดุล C และ H ก่อน จะได้ $O_2=x+y/4=${numberText(oxygen)}$ mol`, "ใช้ y/2 แทน y/4")
      : specialQuestion("petroleum-fuels", "PET", "petroleum", "combustion-stoichiometry", index, `แอลเคนหนึ่งโมลใช้ $O_2$ ${numberText(oxygen)} mol ในการเผาไหม้สมบูรณ์ แอลเคนนี้มีคาร์บอนกี่อะตอมต่อโมเลกุล`, `${x}`, [`${x + 1}`, `${Math.max(1, x - 1)}`, `${numberText(oxygen)}`, `${y}`], `สำหรับแอลเคน $C_xH_{2x+2}$ ต้องใช้ $O_2=(3x+1)/2$ จึงแก้ได้ $x=${x}$`, "ใช้จำนวนโมลออกซิเจนเป็นจำนวนคาร์บอนโดยตรง");
  }
  if (group === 3) {
    const mass = 1 + k * 0.5, hv = 40 + k, efficiency = 0.6 + k * 0.02, energy = mass * hv * efficiency;
    return specialQuestion("petroleum-fuels", "PET", "petroleum", "heating-value", index, `ใช้เชื้อเพลิง ${numberText(mass)} kg ค่าความร้อน ${hv} MJ kg$^{-1}$ ในระบบประสิทธิภาพ ${numberText(efficiency * 100)}% จะได้พลังงานใช้ประโยชน์กี่ MJ`, `${numberText(energy)} MJ`, [`${numberText(mass * hv)} MJ`, `${numberText(hv / mass)} MJ`, `${numberText(energy / 100)} MJ`, `${numberText(mass * hv / efficiency)} MJ`], "พลังงานใช้ประโยชน์ = มวล × ค่าความร้อน × ประสิทธิภาพ", "ลืมแปลงเปอร์เซ็นต์ประสิทธิภาพเป็นเศษส่วน");
  }
  if (group === 4) {
    return specialQuestion("petroleum-fuels", "PET", "petroleum", "octane-quality", index, `ข้อใดอธิบายเลขออกเทนของน้ำมันเบนซินได้ถูกต้องที่สุดในชุดทดสอบที่ ${k}`, "ความสามารถต้านการน็อกของเชื้อเพลิง", ["พลังงานความร้อนต่อกิโลกรัม", "จำนวนคาร์บอนเฉลี่ยเท่านั้น", "อุณหภูมิเดือดสูงสุด", "ปริมาณออกซิเจนในเชื้อเพลิง"], "เลขออกเทนเป็นดัชนีต้านการน็อก ไม่ใช่ค่าความร้อน", "ตีความเลขออกเทนเป็นพลังงานเชื้อเพลิง");
  }
  if (group === 5) {
    const records = [["ethene", "polyethylene"], ["propene", "polypropylene"], ["vinyl chloride", "PVC"], ["styrene", "polystyrene"], ["tetrafluoroethene", "PTFE"]];
    const [feed, product] = records[(k - 1) % records.length];
    return k <= 5
      ? specialQuestion("petroleum-fuels", "PET", "petroleum", "petrochemical-products", index, `${feed} เป็นวัตถุดิบโดยตรงของพอลิเมอร์ใด`, product, records.map((r) => r[1]).filter((x) => x !== product).slice(0, 4), `${feed} เกิด addition polymerization ให้ ${product}`, "จับคู่จากชื่อย่อโดยไม่ดูมอนอเมอร์")
      : specialQuestion("petroleum-fuels", "PET", "petroleum", "petrochemical-products", index, `มอนอเมอร์ใดเกิด addition polymerization แล้วให้ ${product}`, feed, records.map((r) => r[0]).filter((x) => x !== feed).slice(0, 4), `${product} เกิดจากมอนอเมอร์ ${feed}`, "อ่านชื่อพอลิเมอร์โดยไม่ย้อนหามอนอเมอร์");
  }
  if (group === 6) {
    const ethanol = 1 + k * 0.25, oxygen = 3 * ethanol;
    return specialQuestion("petroleum-fuels", "PET", "petroleum", "alternative-fuels", index, `เอทานอลเผาไหม้ตาม $C_2H_5OH+3O_2\\rightarrow2CO_2+3H_2O$ ถ้ามีเอทานอล ${numberText(ethanol)} mol ต้องใช้ $O_2$ กี่โมล`, `${numberText(oxygen)} mol`, [`${numberText(ethanol)} mol`, `${numberText(2 * ethanol)} mol`, `${numberText(oxygen / 2)} mol`, `${numberText(4 * ethanol)} mol`], "ใช้สัดส่วน 1:3 ระหว่างเอทานอลกับออกซิเจน", "ใช้สัมประสิทธิ์ CO2 แทน O2");
  }
  const records = [["CO", "จับฮีโมโกลบินและลดการขนส่งออกซิเจน"], ["SO2", "เป็นสารตั้งต้นของฝนกรด"], ["NOx", "สร้างโอโซนระดับพื้นดินและฝุ่นทุติยภูมิ"], ["เขม่า", "เพิ่มฝุ่นละเอียดและการดูดกลืนรังสี"], ["CO2", "เพิ่ม greenhouse forcing"]];
  const [pollutant, effect] = records[(k - 1) % records.length];
  return k <= 5
    ? specialQuestion("petroleum-fuels", "PET", "petroleum", "fuel-pollution", index, `ผลกระทบใดสัมพันธ์กับ ${pollutant} โดยตรงที่สุด`, effect, records.map((r) => r[1]).filter((x) => x !== effect).slice(0, 4), `${pollutant} มีผลเด่นคือ ${effect}`, "รวมมลพิษทุกชนิดเป็นผลกระทบเดียวกัน")
    : specialQuestion("petroleum-fuels", "PET", "petroleum", "fuel-pollution", index, `มลพิษชนิดใดมีผลเด่นคือ “${effect}”`, pollutant, records.map((r) => r[0]).filter((x) => x !== pollutant).slice(0, 4), `ผลดังกล่าวสัมพันธ์โดยตรงกับ ${pollutant}`, "จับคู่ชนิดมลพิษกับผลกระทบสลับกัน");
}

function makeBiomolecule(index) {
  const group = Math.floor(index / 10), k = index % 10 + 1;
  if (group === 0) {
    const units = 2 + k, water = units - 1;
    return specialQuestion("biomolecules", "BIO", "biomolecules", "carbohydrate-condensation", index, `สร้าง oligosaccharide สายตรงจาก monosaccharide ${units} หน่วย จะเกิดน้ำกี่โมเลกุล`, `${water}`, [`${water - 1}`, `${water + 1}`, `${water + 2}`, `${2 * water + 1}`], "สายตรง n หน่วยมีจุดเชื่อม n−1 จุด จึงปล่อยน้ำ n−1 โมเลกุล", "นับน้ำเท่าจำนวนหน่วยน้ำตาล");
  }
  if (group === 1) {
    const records = [["กลูโคส", "ให้ผลบวกกับ Benedict เมื่อให้ความร้อน"], ["แป้ง", "ให้สีน้ำเงินดำกับไอโอดีน"], ["ซูโครส", "ไม่เป็น reducing sugar ก่อน hydrolysis"], ["เซลลูโลส", "ประกอบด้วยกลูโคสเชื่อมแบบเบตา"], ["ไกลโคเจน", "แตกกิ่งมากกว่าอะไมโลเพกทิน"]];
    const [name, fact] = records[(k - 1) % records.length];
    return k <= 5
      ? specialQuestion("biomolecules", "BIO", "biomolecules", "carbohydrate-tests", index, `ข้อความใดถูกต้องเกี่ยวกับ${name}`, fact, records.map((r) => r[1]).filter((x) => x !== fact).slice(0, 4), `${name}: ${fact}`, "จำชื่อการทดสอบสลับกัน")
      : specialQuestion("biomolecules", "BIO", "biomolecules", "carbohydrate-tests", index, `คาร์โบไฮเดรตชนิดใดมีสมบัติ “${fact}”`, name, records.map((r) => r[0]).filter((x) => x !== name).slice(0, 4), `สมบัตินี้ใช้จำแนก${name}`, "จับคู่โครงสร้างและผลทดสอบสลับชนิด");
  }
  if (group === 2) {
    const residues = 3 + k, bonds = residues - 1;
    return specialQuestion("biomolecules", "BIO", "biomolecules", "peptide-bond-count", index, `เพปไทด์สายตรงประกอบด้วยกรดอะมิโน ${residues} หน่วย มีพันธะเพปไทด์กี่พันธะ`, `${bonds}`, [`${residues}`, `${residues + 1}`, `${2 * bonds}`, `${Math.max(1, bonds - 1)}`], "สายตรง n residues มี peptide bonds n−1", "นับพันธะเท่าจำนวนกรดอะมิโน");
  }
  if (group === 3) {
    const records = [["primary", "ลำดับกรดอะมิโน"], ["secondary", "alpha helix และ beta sheet"], ["tertiary", "การพับสามมิติของหนึ่งสาย"], ["quaternary", "การรวมหลายสายย่อย"], ["denaturation", "รบกวนโครงสร้างระดับสูงโดยไม่จำเป็นต้องตัดทุก peptide bond"]];
    const [level, fact] = records[(k - 1) % records.length];
    return k <= 5
      ? specialQuestion("biomolecules", "BIO", "biomolecules", "protein-structure", index, `${level} structure ของโปรตีนหมายถึงข้อใด`, fact, records.map((r) => r[1]).filter((x) => x !== fact).slice(0, 4), `${level} หมายถึง ${fact}`, "สลับระดับโครงสร้างโปรตีน")
      : specialQuestion("biomolecules", "BIO", "biomolecules", "protein-structure", index, `คำอธิบาย “${fact}” ตรงกับระดับโครงสร้างหรือกระบวนการใดของโปรตีน`, level, records.map((r) => r[0]).filter((x) => x !== level).slice(0, 4), `คำอธิบายนี้ตรงกับ ${level}`, "จำลำดับระดับโครงสร้างสลับกัน");
  }
  if (group === 4) {
    const triglyceride = 1 + k * 0.2, base = 3 * triglyceride;
    return specialQuestion("biomolecules", "BIO", "biomolecules", "lipid-saponification", index, `สะพอนิฟิเคชันไตรกลีเซอไรด์ ${numberText(triglyceride)} mol ต้องใช้ $OH^-$ ตามสัดส่วนอย่างน้อยกี่โมล`, `${numberText(base)} mol`, [`${numberText(triglyceride)} mol`, `${numberText(2 * triglyceride)} mol`, `${numberText(base / 2)} mol`, `${numberText(4 * triglyceride)} mol`], "ไตรกลีเซอไรด์มีพันธะเอสเทอร์สามตำแหน่ง จึงใช้เบสสามโมลต่อหนึ่งโมล", "นับเอสเทอร์เพียงหนึ่งตำแหน่ง");
  }
  if (group === 5) {
    const at = 4 + k, gc = 3 + (k % 5), bonds = 2 * at + 3 * gc;
    return specialQuestion("biomolecules", "BIO", "biomolecules", "nucleic-acid-hbond", index, `DNA ช่วงหนึ่งมีคู่เบส A–T ${at} คู่ และ G–C ${gc} คู่ มีพันธะไฮโดรเจนรวมกี่พันธะ`, `${bonds}`, [`${at + gc}`, `${2 * (at + gc)}`, `${3 * (at + gc)}`, `${bonds - 1}`], `A–T มี 2 และ G–C มี 3 จึงได้ $2(${at})+3(${gc})=${bonds}$`, "ใช้จำนวนพันธะเท่ากันสำหรับทุกคู่เบส");
  }
  if (group === 6) {
    return specialQuestion("biomolecules", "BIO", "biomolecules", "enzyme-principles", index, `ข้อความใดถูกต้องเกี่ยวกับเอนไซม์ในการทดลองชุดที่ ${k}`, "ลดพลังงานก่อกัมมันต์แต่ไม่เปลี่ยนค่าคงที่สมดุล", ["เพิ่มพลังงานอิสระของผลิตภัณฑ์", "เปลี่ยนตำแหน่งสมดุลให้ผลิตภัณฑ์มากขึ้น", "ถูกใช้หมดตามปริมาณสารตั้งต้น", "ทำงานเร็วขึ้นเสมอเมื่อเพิ่มอุณหภูมิ"], "เอนไซม์เปลี่ยนเส้นทางและอัตรา แต่ไม่เปลี่ยน thermodynamic equilibrium", "สับสนอัตราเร็วกับตำแหน่งสมดุล");
  }
  const records = [["Benedict", "reducing sugar"], ["iodine", "starch"], ["Biuret", "โปรตีนหรือพอลิเพปไทด์ที่มีพันธะเพปไทด์หลายตำแหน่ง"], ["Sudan/emulsion", "lipid"], ["ninhydrin", "amino acids"]];
  const [test, target] = records[(k - 1) % records.length];
  return k <= 5
    ? specialQuestion("biomolecules", "BIO", "biomolecules", "biomolecule-tests", index, `การทดสอบ ${test} ใช้เป็นหลักฐานของสารกลุ่มใด`, target, records.map((r) => r[1]).filter((x) => x !== target).slice(0, 4), `${test} ใช้ตรวจ ${target}`, "จับคู่รีเอเจนต์กับสารเป้าหมายสลับกัน")
    : specialQuestion("biomolecules", "BIO", "biomolecules", "biomolecule-tests", index, `ควรเลือกการทดสอบใดเพื่อตรวจหา ${target}`, test, records.map((r) => r[0]).filter((x) => x !== test).slice(0, 4), `ใช้ ${test} เพื่อตรวจ ${target}`, "เลือกรีเอเจนต์จากสีที่จำได้โดยไม่ดูสารเป้าหมาย");
}

function batch(id, title, questions) {
  return {
    schema_version: 1,
    batch: {
      id,
      title,
      created_by: "CHEM P'M admission exam pipeline",
      created_at: "2026-08-03",
      status: "ai_reviewed_pending_owner",
      source: { kind: "original", label: "โจทย์แต่งใหม่ตามโครงสร้างข้อสอบทางการ", reference_url: "", license: "owner_copyright_pending_confirmation", commercial_use_confirmed: false, evidence_note: "ใช้เอกสารทางการเฉพาะจำนวนข้อ รูปแบบ เวลา และขอบเขตทักษะ; สถานการณ์ ตัวเลข ตัวเลือก และเฉลยเขียนใหม่ทั้งหมด" },
      ai_review: reviewed
    },
    questions
  };
}

const outputs = [
  ["2026-08-03-alevel-official-bank.intake.json", batch("2026-08-03-alevel-official-bank", "A-Level เคมี — คลัง 5 ตัวเลือกและระบายตัวเลข", alevelQuestions)],
  ["2026-08-03-nine-industrial.intake.json", batch("2026-08-03-nine-industrial", "9 วิชาสามัญ — เคมีอุตสาหกรรม", Array.from({ length: 80 }, (_, index) => makeIndustrial(index)))],
  ["2026-08-03-nine-petroleum.intake.json", batch("2026-08-03-nine-petroleum", "9 วิชาสามัญ — เชื้อเพลิงและปิโตรเคมี", Array.from({ length: 80 }, (_, index) => makePetroleum(index)))],
  ["2026-08-03-nine-biomolecules.intake.json", batch("2026-08-03-nine-biomolecules", "9 วิชาสามัญ — สารชีวโมเลกุล", Array.from({ length: 80 }, (_, index) => makeBiomolecule(index)))],
];

for (const [file, payload] of outputs) fs.writeFileSync(path.join(OUT, file), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ files: outputs.map(([file, payload]) => ({ file, questions: payload.questions.length })), total: outputs.reduce((sum, [, payload]) => sum + payload.questions.length, 0) }, null, 2));
