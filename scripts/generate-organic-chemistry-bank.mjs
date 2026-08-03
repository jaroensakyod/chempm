import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "content", "intake");
const tracksAll = ["core", "alevel", "posn_camp"];
const tracksExam = ["alevel", "posn_camp"];

const M = (stem, choices, correct, explanation, misconception) => ({ stem, choices, correct, explanation, misconception });
const N = (stem, verification, unit, tolerance, explanation, misconception) => ({ stem, verification, unit, tolerance, explanation, misconception });
const S = (stem, answer, explanation, misconception) => ({ stem, answer, explanation, misconception });
const W = (stem, answer, explanation, misconception) => ({ stem, answer, explanation, misconception });

function calculate(v) {
  switch (v.kind) {
    case "literal": return v.value;
    case "molar_mass": return Object.entries(v.atoms).reduce((sum, [element, count]) => sum + v.masses[element] * count, 0);
    case "mass_percent": return v.part / v.total * 100;
    case "dbe": return (2 * v.c + 2 + (v.n ?? 0) - v.h - (v.x ?? 0)) / 2;
    case "combustion_c_moles": return v.co2_mass / 44;
    case "combustion_h_moles": return 2 * v.h2o_mass / 18;
    case "hydrogenation_moles": return v.substrate_moles * v.equivalents;
    case "reagent_mass": return v.substrate_moles * v.equivalents * v.molar_mass;
    case "product_mass": return v.substrate_moles * v.stoich * v.molar_mass * v.yield_fraction;
    case "percent_yield": return v.actual / v.theoretical * 100;
    case "solution_moles": return v.volume_l * v.concentration * v.stoich;
    default: throw new Error(`unknown verification kind: ${v.kind}`);
  }
}

function blockMath(value) {
  return String(value).replace(/\$\$([\s\S]*?)\$\$/g, (_, math) => `$$\n${math.trim()}\n$$`);
}

const sets = [
  {
    id: "bonding-functional-groups", label: "พันธะ สูตรโครงสร้าง และหมู่ฟังก์ชัน",
    mc: [
      M("คาร์บอนในหมู่คาร์บอนิลมีไฮบริไดเซชันใด", ["$sp$", "$sp^2$", "$sp^3$", "$dsp^2$"], 1, "คาร์บอนิลมีสามบริเวณอิเล็กตรอนและมีรูปร่างสามเหลี่ยมแบนราบ จึงเป็น $sp^2$", "นับพันธะคู่เป็นสองทิศแล้วตอบ $sp^3$"),
      M("ข้อใดเป็นหมู่ฟังก์ชันของเอสเทอร์", ["$\\mathrm{-COOH}$", "$\\mathrm{-COO-}$ ระหว่างคาร์บอนสองด้าน", "$\\mathrm{-CHO}$", "$\\mathrm{-CONH_2}$"], 1, "เอสเทอร์มีโครงหลัก $\\mathrm{RCOOR'}$ โดย O ต่อกับหมู่คาร์บอนอีกด้าน", "สับสนเอสเทอร์กับกรดคาร์บอกซิลิก"),
      M("พันธะสาม C≡C ประกอบด้วยพันธะชนิดใด", ["$3\\sigma$", "$2\\sigma+1\\pi$", "$1\\sigma+2\\pi$", "$3\\pi$"], 2, "พันธะระหว่างอะตอมคู่หนึ่งมีแกน $\\sigma$ ได้หนึ่งพันธะ ที่เหลือเป็น $\\pi$ สองพันธะ", "นับเส้นทุกเส้นเป็นพันธะ sigma"),
      M("ในสูตรเส้นพันธะ ตำแหน่งใดแทนอะตอมคาร์บอนโดยปริยาย", ["เฉพาะตัวอักษร C", "ปลายเส้นและมุมหัก", "เฉพาะจุดที่มี H", "เฉพาะพันธะคู่"], 1, "ปลายเส้นและมุมหักทุกจุดเป็น C และเติม H ให้ครบวาเลนซ์สี่", "คิดว่าต้องเขียน C ทุกอะตอม"),
      M("สารใดมีหมู่คาร์บอนิลแต่ไม่ใช่ aldehyde หรือ ketone", ["ethanol", "ethyl ethanoate", "ethene", "ethylamine"], 1, "ethyl ethanoate เป็นเอสเทอร์และมีหมู่ $\\mathrm{C=O}$", "จำว่าคาร์บอนิลมีเฉพาะ aldehyde และ ketone")
    ],
    numeric: [
      N("ใน ethane $\\mathrm{C_2H_6}$ มีพันธะ $\\sigma$ รวมกี่พันธะ", { kind: "literal", value: 7 }, "พันธะ", 0, "มี C–C หนึ่งพันธะและ C–H หกพันธะ รวมเป็น $7\\sigma$", "นับเฉพาะพันธะระหว่างคาร์บอน"),
      N("ใน acetonitrile $\\mathrm{CH_3C\\equiv N}$ มีพันธะ $\\pi$ กี่พันธะ", { kind: "literal", value: 2 }, "พันธะ", 0, "พันธะสามหนึ่งตำแหน่งประกอบด้วย $1\\sigma+2\\pi$", "ตอบสามจากจำนวนเส้นพันธะ"),
      N("จงหามวลโมลาร์ของ ethanol $\\mathrm{C_2H_6O}$ กำหนด C=12, H=1, O=16", { kind: "molar_mass", atoms: { C: 2, H: 6, O: 1 }, masses: { C: 12, H: 1, O: 16 } }, "g/mol", 0.01, "$M=2(12)+6(1)+16=46$ g/mol", "ลืมนับ H ในหมู่ OH")
    ],
    short: [S("เหตุใดพันธะ $\\pi$ จึงเป็นตำแหน่งเกิดปฏิกิริยาเติมได้ง่ายกว่าพันธะ $\\sigma$", "อิเล็กตรอน $\\pi$ อยู่เหนือและใต้แกนพันธะ ยึดเหนี่ยวน้อยกว่าและเข้าถึงสารเข้าทำปฏิกิริยาได้ง่ายกว่า", "ตำแหน่งและความแข็งแรงของพันธะอธิบายความว่องไวได้", "ตอบเพียงว่าพันธะคู่ไม่เสถียรโดยไม่กล่าวถึงอิเล็กตรอน" )],
    written: [W("แปลงสูตรย่อ $\\mathrm{CH_3CH(OH)CH_2CHO}$ เป็นคำอธิบายโครงสร้าง ระบุหมู่ฟังก์ชันและไฮบริไดเซชันของ C ทุกตำแหน่ง", "โซ่มี 4 C: C1 ของ CHO เป็น $sp^2$ และเป็น aldehyde; C2 ของ CH2 เป็น $sp^3$; C3 ของ CH(OH) เป็น $sp^3$ และมี alcohol; C4 ของ CH3 เป็น $sp^3$", "เริ่มนับจาก aldehyde ซึ่งเป็นหมู่หลัก แล้วพิจารณาเรขาคณิตรอบ C ทีละตำแหน่ง", "นับ C ของ CHO แยกออกจากโซ่หรือเรียก OH เป็นหมู่หลัก")]
  },
  {
    id: "nomenclature", label: "การเรียกชื่อสารอินทรีย์",
    mc: [
      M("ชื่อที่ถูกต้องของ $\\mathrm{CH_3CH_2CH(CH_3)CH_2OH}$ คือข้อใด", ["2-methylpentan-1-ol", "2-methylbutan-1-ol", "3-methylbutan-1-ol", "2-ethylpropan-1-ol"], 1, "โซ่หลักที่มี OH ยาว 4 C และนับจาก OH ได้หมู่ methyl ที่ C2", "เลือกโซ่ยาวเกินจริงหรือเริ่มนับผิดด้าน"),
      M("ชื่อของ $\\mathrm{CH_3COOCH_2CH_3}$ คือข้อใด", ["methyl propanoate", "ethyl ethanoate", "ethyl propanoate", "ethanoic ether"], 1, "หมู่ฝั่ง O คือ ethyl และส่วนกรดคือ ethanoate", "สลับชื่อสองฝั่งของเอสเทอร์"),
      M("เมื่อตั้งชื่อสารที่มีทั้ง C=C และ OH ควรให้เลขตำแหน่งต่ำแก่สิ่งใดก่อน", ["หมู่ alkyl", "OH ซึ่งเป็นหมู่หลัก", "พันธะคู่เสมอ", "เรียงตามตัวอักษร"], 1, "หมู่ alcohol เป็น suffix หลักจึงมีลำดับความสำคัญเหนือพันธะคู่ในการกำหนดเลข", "ใช้กฎเลขต่ำสุดกับพันธะคู่โดยไม่ดูหมู่หลัก"),
      M("ชื่อใดสอดคล้องกับ ketone โซ่ 5 C ที่คาร์บอนิลตำแหน่ง 2", ["pentan-2-one", "pentan-2-al", "2-pentanol", "pentanoic acid"], 0, "ketone ใช้คำลงท้าย -one และระบุตำแหน่งคาร์บอนิลเป็น 2", "สับสนคำลงท้ายของหมู่ฟังก์ชัน"),
      M("ข้อใดเป็นชื่อที่ไม่ถูกต้องตามหลักเลือกโซ่", ["3-methylbutane", "2-methylbutane", "butan-2-ol", "propanoic acid"], 0, "3-methylbutane ต้องกลับเลขเป็น 2-methylbutane เพื่อให้ตำแหน่งต่ำกว่า", "ไม่ตรวจว่ากลับทิศการนับแล้วได้เลขต่ำกว่า")
    ],
    numeric: [
      N("โซ่หลักในชื่อ 3-ethyl-2-methylhexane มีคาร์บอนกี่อะตอม", { kind: "literal", value: 6 }, "อะตอม C", 0, "คำว่า hexane ระบุสายโซ่หลัก 6 คาร์บอน", "รวมคาร์บอนของหมู่แทนที่เข้ากับความยาวโซ่หลัก"),
      N("สาร 3,3-dimethylpentane มีคาร์บอนทั้งหมดกี่อะตอม", { kind: "literal", value: 7 }, "อะตอม C", 0, "โซ่ pentane มี 5 C และ methyl สองหมู่เพิ่มอีก 2 C", "อ่าน di- เป็นจำนวนตำแหน่งแต่ไม่เพิ่มจำนวนคาร์บอน"),
      N("จงหามวลโมลาร์ของ propanoic acid $\\mathrm{C_3H_6O_2}$", { kind: "molar_mass", atoms: { C: 3, H: 6, O: 2 }, masses: { C: 12, H: 1, O: 16 } }, "g/mol", 0.01, "$M=3(12)+6+2(16)=74$ g/mol", "เขียนสูตรกรดอิ่มตัวผิดเป็น C3H8O2")
    ],
    short: [S("เหตุใดจึงต้องเลือกโซ่ที่มีหมู่ฟังก์ชันหลัก แม้อีกโซ่หนึ่งอาจมีคาร์บอนมากกว่า", "ชื่อระบบต้องรักษาหมู่หลักไว้ในโซ่แม่เพื่อกำหนด suffix และตำแหน่งที่ถูกต้อง", "หมู่หลักควบคุมโครงชื่อมากกว่าความยาวเพียงอย่างเดียว", "ใช้กฎโซ่ยาวที่สุดโดยไม่มีเงื่อนไข")],
    written: [W("ตั้งชื่อ $\\mathrm{CH_3CH=C(CH_3)CH_2COOH}$ พร้อมอธิบายการเลือกโซ่และทิศนับ", "ชื่อคือ 3-methylpent-3-enoic acid โดยโซ่หลักมี 5 C และนับ C ของ COOH เป็น C1", "เริ่มจาก C ของ COOH แล้วเลือกโซ่ที่ผ่านพันธะคู่และยาวที่สุด จากนั้นระบุ methyl ที่ C3 และ C=C ที่ C3", "ไม่นับคาร์บอนของ COOH เป็นส่วนของโซ่หลัก")]
  },
  {
    id: "isomerism", label: "ไอโซเมอร์และสเตอริโอเคมี",
    mc: [
      M("ethanol กับ dimethyl ether เป็นไอโซเมอร์ชนิดใด", ["ไอโซเมอร์โซ่", "ไอโซเมอร์ตำแหน่ง", "ไอโซเมอร์หมู่ฟังก์ชัน", "เอนานทิโอเมอร์"], 2, "ทั้งคู่มีสูตร $\\mathrm{C_2H_6O}$ แต่เป็น alcohol กับ ether", "เห็นสูตรเหมือนกันแล้วเรียกไอโซเมอร์โซ่ทุกกรณี"),
      M("สารใดเกิด E/Z isomerism ได้", ["propene", "2-methylpropene", "but-2-ene", "ethene"], 2, "คาร์บอนแต่ละตัวของ C=C ใน but-2-ene ต่อกับหมู่ต่างกันสองชนิด", "ตรวจเพียงว่ามีพันธะคู่"),
      M("คาร์บอนไครัลทั่วไปต้องมีลักษณะใด", ["เป็น $sp^2$ ต่อสามหมู่", "เป็น $sp^3$ ต่อสี่หมู่ต่างกัน", "อยู่ในวงเบนซีน", "ต่อกับ O เสมอ"], 1, "ศูนย์ไครัลเตตระฮีดรัลต้องมีหมู่แทนที่สี่ชนิดต่างกัน", "นับหมู่เหมือนกันที่เขียนคนละทิศว่าแตกต่าง"),
      M("สูตร $\\mathrm{C_5H_{10}}$ อาจแทนสารกลุ่มใดได้ทั้งคู่", ["alkane และ alcohol", "alkene และ cycloalkane", "alkyne และ aldehyde", "benzene และ alkane"], 1, "ทั้ง alkene สายเปิดหนึ่งพันธะคู่และ cycloalkane วงเดียวมีสูตร $\\mathrm{C_nH_{2n}}$", "ใช้สูตรทั่วไปชี้หมู่เดียวโดยไม่ดู DBE"),
      M("ข้อใดอธิบาย enantiomers ถูกต้อง", ["มีการเชื่อมต่ออะตอมต่างกัน", "เป็นภาพสะท้อนที่ซ้อนทับกันไม่ได้", "มีสูตรโมเลกุลต่างกัน", "เกิดจากการหมุนพันธะเดี่ยวเท่านั้น"], 1, "enantiomers เป็นภาพสะท้อนกันและไม่สามารถซ้อนทับได้", "สับสนกับ conformers ที่หมุนพันธะเดี่ยว")
    ],
    numeric: [
      N("จงหา DBE ของ $\\mathrm{C_6H_{10}}$", { kind: "dbe", c: 6, h: 10, n: 0, x: 0 }, "", 0, "$\\mathrm{DBE}=[2(6)+2-10]/2=2$", "ลืมหารด้วยสอง"),
      N("โมเลกุลที่มีศูนย์ไครัลอิสระ 2 ตำแหน่งและไม่มีสมมาตรภายใน มีสเตอริโอไอโซเมอร์ได้มากที่สุดกี่แบบ", { kind: "literal", value: 4 }, "แบบ", 0, "จำนวนมากที่สุดคือ $2^n=2^2=4$", "ตอบสองเพราะนับเฉพาะคู่ enantiomer เดียว"),
      N("แอลเคนสูตร $\\mathrm{C_5H_{12}}$ มีไอโซเมอร์โครงสร้างกี่แบบ", { kind: "literal", value: 3 }, "แบบ", 0, "มี pentane, 2-methylbutane และ 2,2-dimethylpropane", "นับโครงสร้างที่กลับด้านเป็นสารใหม่")
    ],
    short: [S("เหตุใด propene จึงไม่มี E/Z isomerism", "คาร์บอนปลายของพันธะคู่เป็น $\\mathrm{CH_2}$ จึงต่อกับ H เหมือนกันสองหมู่", "ต้องตรวจหมู่สองด้านของคาร์บอนแต่ละอะตอมใน C=C", "คิดว่าสารทุกตัวที่มี C=C มี E/Z")],
    written: [W("แจกแจงไอโซเมอร์โครงสร้างของ $\\mathrm{C_4H_{10}O}$ เฉพาะกลุ่ม alcohol และจัดเป็นปฐมภูมิ ทุติยภูมิ หรือตติยภูมิ", "มี butan-1-ol และ 2-methylpropan-1-ol เป็นปฐมภูมิ; butan-2-ol เป็นทุติยภูมิ; 2-methylpropan-2-ol เป็นตติยภูมิ", "เปลี่ยนทั้งโครงคาร์บอนและตำแหน่ง OH แล้วตั้งชื่อเพื่อตัดโครงสร้างซ้ำ", "รวม ether เข้ามาทั้งที่โจทย์จำกัดเฉพาะ alcohol")]
  },
  {
    id: "alkanes-cycloalkanes", label: "แอลเคนและไซโคลแอลเคน",
    mc: [
      M("เมื่อจำนวนคาร์บอนเท่ากัน การแตกแขนงมากขึ้นมักทำให้จุดเดือดของแอลเคนเปลี่ยนอย่างไร", ["สูงขึ้นมาก", "ต่ำลง", "ไม่เปลี่ยน", "เป็นศูนย์"], 1, "การแตกแขนงลดพื้นที่ผิวสัมผัสและแรงลอนดอนโดยรวม", "คิดว่ามวลเท่ากันจึงจุดเดือดเท่ากัน"),
      M("ขั้น initiation ของ chlorination ของ methane ทำหน้าที่ใด", ["สร้างอนุมูล Cl จาก $\\mathrm{Cl_2}$", "สร้าง methanol", "หยุดปฏิกิริยา", "สร้างพันธะ C=C"], 0, "แสงทำให้ $\\mathrm{Cl_2}$ แตกแบบ homolysis เป็นอนุมูลคลอรีน", "สับสน initiation กับ propagation"),
      M("ผลิตภัณฑ์การเผาไหม้สมบูรณ์ของ hydrocarbon คืออะไร", ["CO และ H2", "C และ H2O", "CO2 และ H2O", "CO2 เท่านั้น"], 2, "คาร์บอนถูกออกซิไดส์เป็น CO2 และไฮโดรเจนเป็น H2O เมื่อ O2 เพียงพอ", "ละเลยน้ำในสมการเผาไหม้"),
      M("cyclohexane กับ hex-1-ene มีความสัมพันธ์ใด", ["เป็นสารเดียวกัน", "มีสูตรโมเลกุลเดียวกันแต่ต่างโครงสร้าง", "มีมวลโมลาร์ต่างกัน 2", "เป็น enantiomers"], 1, "ทั้งคู่มีสูตร $\\mathrm{C_6H_{12}}$ แต่หนึ่งเป็นวงและอีกหนึ่งมี C=C", "ใช้สูตรทั่วไปสรุปว่าเป็นสารเดียวกัน"),
      M("ข้อใดเพิ่มความเสถียรของ radical โดยทั่วไป", ["หมู่ alkyl ช่วย hyperconjugation", "ลดจำนวนหมู่ alkyl เสมอ", "เปลี่ยน C เป็น O ทุกกรณี", "ตัดพันธะ sigma ทั้งหมด"], 0, "radical ที่แทนที่มากมักเสถียรขึ้นจาก hyperconjugation และการให้อิเล็กตรอน", "เรียงเสถียรภาพ radical ตรงข้ามกับ carbocation")
    ],
    numeric: [
      N("เผาไหม้ propane 0.250 mol สมบูรณ์ จะได้ $\\mathrm{CO_2}$ กี่ mol", { kind: "literal", value: 0.75 }, "mol", 0.001, "สมการให้ propane 1 mol ต่อ CO2 3 mol จึงได้ $0.250(3)=0.750$ mol", "ใช้สัมประสิทธิ์น้ำแทน CO2"),
      N("ในสมการเผาไหม้ $\\mathrm{C_4H_{10}}$ ที่ใช้สัมประสิทธิ์จำนวนเต็มต่ำสุด สัมประสิทธิ์ของ $\\mathrm{O_2}$ เท่ากับเท่าใด", { kind: "literal", value: 13 }, "", 0, "$\\mathrm{2C_4H_{10}+13O_2\\rightarrow8CO_2+10H_2O}$", "ตอบ 6.5 ทั้งที่โจทย์ขอจำนวนเต็มต่ำสุด"),
      N("จงหาร้อยละโดยมวลของ C ใน hexane $\\mathrm{C_6H_{14}}$", { kind: "mass_percent", part: 72, total: 86 }, "%", 0.05, "มวล C เท่ากับ 72 จากมวลโมลาร์ 86 จึงได้ประมาณ 83.72%", "หารด้วยจำนวนอะตอมแทนมวลโมลาร์")
    ],
    short: [S("เหตุใด cyclopropane จึงว่องไวกว่า cyclohexane", "cyclopropane มี angle strain สูงเพราะมุมพันธะถูกบีบห่างจากมุมเตตระฮีดรัลมาก", "ความเครียดวงแหวนทำให้พันธะมีพลังงานสูงและเปิดวงได้ง่าย", "อธิบายจากจำนวนคาร์บอนเพียงอย่างเดียว")],
    written: [W("เขียนกลไกลูกโซ่ของ monochlorination ของ methane โดยแยก initiation, propagation และ termination อย่างละอย่างน้อยหนึ่งสมการ", "Initiation: $\\mathrm{Cl_2\\xrightarrow{h\\nu}2Cl\\cdot}$; propagation: $\\mathrm{Cl\\cdot+CH_4\\rightarrow HCl+CH_3\\cdot}$ และ $\\mathrm{CH_3\\cdot+Cl_2\\rightarrow CH_3Cl+Cl\\cdot}$; termination เช่น $\\mathrm{Cl\\cdot+CH_3\\cdot\\rightarrow CH_3Cl}$", "ตรวจว่าอนุมูลถูกสร้าง ใช้ซ้ำใน propagation และถูกกำจัดใน termination", "เขียนสมการรวมอย่างเดียวโดยไม่แสดงการคงอยู่ของลูกโซ่")]
  },
  {
    id: "alkenes-alkynes", label: "แอลคีนและแอลไคน์",
    mc: [
      M("ผลิตภัณฑ์หลักของ propene กับ HBr ภายใต้เงื่อนไขไอออนิกทั่วไปคืออะไร", ["1-bromopropane", "2-bromopropane", "1,2-dibromopropane", "propan-1-ol"], 1, "การเติมแบบ Markovnikov ให้ carbocation ทุติยภูมิแล้วได้ 2-bromopropane", "ใส่ Br ที่คาร์บอนปลายโดยไม่วิเคราะห์ตัวกลาง"),
      M("สารใดทำให้ bromine solution จางสีได้โดยปฏิกิริยาเติมรวดเร็ว", ["ethane", "ethene", "benzene โดยไม่มีตัวเร่ง", "methane ในที่มืด"], 1, "พันธะ $\\pi$ ของ ethene เติม Br2 ได้ง่าย", "คิดว่าสารไม่อิ่มตัวและอะโรมาติกตอบสนองเหมือนกัน"),
      M("การเติมน้ำให้ ethene ภายใต้กรดได้ผลิตภัณฑ์ใด", ["ethanol", "ethanal", "ethanoic acid", "ethyl ethanoate"], 0, "H และ OH เติมข้ามพันธะคู่ให้ ethanol", "สับสน hydration กับ oxidation"),
      M("alkyne หนึ่งพันธะสามเติม H2 ได้สูงสุดกี่โมลต่อสาร 1 mol", ["0.5", "1", "2", "3"], 2, "พันธะสามมีพันธะ pi สองพันธะ จึงเติม H2 ได้สองขั้น", "นับพันธะสามเป็นหนึ่งตำแหน่งแล้วตอบหนึ่ง"),
      M("oxidative cleavage ของ alkene มีประโยชน์หลักใด", ["เพิ่มจำนวน C", "ช่วยระบุตำแหน่ง C=C จากชิ้นส่วน carbonyl", "เปลี่ยน alkene เป็น alkane เท่านั้น", "สร้าง amine"], 1, "ผลิตภัณฑ์ที่เกิดจากการตัด C=C บอกหมู่ที่เคยต่อกับคาร์บอนทั้งสอง", "ดูผลิตภัณฑ์แต่ไม่ประกอบกลับเป็นพันธะคู่")
    ],
    numeric: [
      N("alkene ที่มีพันธะคู่หนึ่งตำแหน่งจำนวน 0.400 mol ใช้ $\\mathrm{H_2}$ กี่ mol เมื่อ hydrogenation สมบูรณ์", { kind: "hydrogenation_moles", substrate_moles: 0.4, equivalents: 1 }, "mol", 0.001, "หนึ่ง C=C ใช้ H2 หนึ่งโมลต่อ alkene หนึ่งโมล จึงใช้ 0.400 mol", "คูณสองเพราะเห็นคาร์บอนสองอะตอม"),
      N("ethyne 0.100 mol เติม $\\mathrm{Br_2}$ จนเป็นผลิตภัณฑ์อิ่มตัว ต้องใช้ Br2 กี่กรัม กำหนด $M(Br_2)=159.8$", { kind: "reagent_mass", substrate_moles: 0.1, equivalents: 2, molar_mass: 159.8 }, "g", 0.05, "พันธะสามใช้ Br2 สองโมลต่อ ethyne หนึ่งโมล จึงใช้ 0.200 mol หรือ 31.96 g", "ใช้ Br2 เพียงหนึ่งสมมูล"),
      N("ethene 0.500 mol เปลี่ยนเป็น ethanol โดยผลได้ 80% จะได้ ethanol กี่กรัม กำหนด $M=46$", { kind: "product_mass", substrate_moles: 0.5, stoich: 1, molar_mass: 46, yield_fraction: 0.8 }, "g", 0.05, "ผลได้ทฤษฎี 0.500 mol แล้วคูณ 0.80 ได้ 0.400 mol หรือ 18.4 g", "นำ 80 ไปคูณโดยไม่หาร 100")
    ],
    short: [S("เงื่อนไขใดทำให้ HBr เติม propene แบบ anti-Markovnikov และเพราะเหตุใด", "มี peroxide และเงื่อนไขอนุมูลอิสระ ทำให้ลำดับการเติมที่สร้าง radical เสถียรกว่านำไปสู่ 1-bromopropane", "ต้องระบุทั้งเงื่อนไขและชนิดกลไก", "ใช้กฎ anti-Markovnikov กับ HCl และ HI โดยอัตโนมัติ")],
    written: [W("alkene ไม่ทราบชนิดให้ methanal และ propanone หลัง cleavage จงสร้างโครงสร้าง alkene เดิม", "นำคาร์บอน carbonyl ของผลิตภัณฑ์มาต่อกันเป็น C=C: ด้าน methanal ให้ $\\mathrm{CH_2=}$ และด้าน propanone ให้ $\\mathrm{=C(CH_3)_2}$ จึงเป็น 2-methylpropene", "ลบ O ของ carbonyl แต่ละชิ้นแล้วเชื่อมคาร์บอนทั้งสองด้วยพันธะคู่", "เชื่อมผ่านอะตอม O หรือทำจำนวนคาร์บอนไม่ครบ")]
  },
  {
    id: "aromatic", label: "สารอะโรมาติก",
    mc: [
      M("เหตุใด benzene จึงมักเกิด substitution มากกว่า addition", ["ไม่มีอิเล็กตรอน pi", "substitution รักษาระบบ aromatic ไว้", "benzene เป็น ionic", "พันธะ C–H แตกไม่ได้"], 1, "การแทนที่คืนระบบ pi แบบ aromatic ส่วน addition ทำลายเสถียรภาพจาก delocalization", "คิดว่า benzene ไม่มีพันธะ pi"),
      M("รีเอเจนต์สำหรับ nitration ของ benzene คือคู่ใด", ["$\\mathrm{HNO_3/H_2SO_4}$", "$\\mathrm{NaOH/H_2O}$", "$\\mathrm{H_2/Ni}$ เท่านั้น", "$\\mathrm{Br_2}$ ในน้ำ"], 0, "กรดผสมสร้าง electrophile ที่ใช้แทนที่ H บนวง", "ใช้ nitric acid เจือจางโดยไม่สร้าง electrophile"),
      M("หมู่ $\\mathrm{-NO_2}$ บน benzene โดยทั่วไปชี้นำการแทนที่ครั้งต่อไปตำแหน่งใด", ["ortho", "meta", "para เท่านั้น", "ตำแหน่งสุ่ม"], 1, "หมู่ nitro ดึงอิเล็กตรอนแรงและชี้นำ meta", "จำว่าหมู่ทุกชนิดชี้นำ ortho/para"),
      M("ข้อใดเป็นลักษณะพิเศษของ halogen บนวง benzene", ["กระตุ้นวงและชี้ meta", "ลดความว่องไวแต่ชี้ ortho/para", "ไม่มีผลต่อวง", "ทำให้วงไม่ aromatic"], 1, "halogen ดึงผ่าน inductive effect แต่ให้ resonance จึง deactivating และ ortho/para-directing", "ใช้ผลต่ออัตราทำนายตำแหน่งโดยตรง"),
      M("ethylbenzene ถูกออกซิไดส์แรงที่โซ่ข้างเมื่อมี benzylic H จะให้ผลิตภัณฑ์หลักใด", ["phenol", "benzoic acid", "benzaldehyde เท่านั้น", "cyclohexane"], 1, "โซ่ข้างที่มี benzylic H ถูกออกซิไดส์จนเป็น COOH ติดวง", "รักษาความยาวโซ่ข้างไว้ทั้งหมด")
    ],
    numeric: [
      N("benzene มีอิเล็กตรอน $\\pi$ ในวงรวมกี่อิเล็กตรอน", { kind: "literal", value: 6 }, "อิเล็กตรอน", 0, "พันธะคู่สามตำแหน่งให้อิเล็กตรอน pi รวม 6 ซึ่งสอดคล้องกับกฎ $4n+2$ เมื่อ n=1", "นับพันธะ pi เป็นจำนวนอิเล็กตรอนหนึ่งต่อพันธะ"),
      N("benzene 0.200 mol ทำ nitration ให้ nitrobenzene แบบ 1:1 ที่ผลได้ 75% จะได้ nitrobenzene กี่กรัม กำหนด $M=123$", { kind: "product_mass", substrate_moles: 0.2, stoich: 1, molar_mass: 123, yield_fraction: 0.75 }, "g", 0.05, "ได้จริง $0.200(0.75)=0.150$ mol หรือ 18.45 g", "คูณมวล benzene ด้วยร้อยละผลได้โดยตรง"),
      N("benzene 0.100 mol ต้องใช้ $\\mathrm{H_2}$ กี่ mol เพื่อ hydrogenation เป็น cyclohexane สมบูรณ์", { kind: "hydrogenation_moles", substrate_moles: 0.1, equivalents: 3 }, "mol", 0.001, "$\\mathrm{C_6H_6+3H_2\\rightarrow C_6H_{12}}$ จึงใช้ 0.300 mol", "ใช้หนึ่งโมลเพราะนับวงเป็นหนึ่ง DBE")
    ],
    short: [S("เหตุใด bromine ไม่ทำปฏิกิริยากับ benzene ได้รวดเร็วเหมือน alkene หากไม่มีตัวเร่ง", "วง aromatic เสถียรและต้องสร้าง electrophile ที่แรงพอด้วย Lewis acid เช่น FeBr3 เพื่อเกิด substitution", "เปรียบเทียบเสถียรภาพ aromatic กับพันธะคู่เฉพาะที่", "สรุปว่า benzene ไม่มีอิเล็กตรอน pi")],
    written: [W("ทำนายผลิตภัณฑ์หลักของ nitration ของ methyl benzoate และอธิบายทิศนำของหมู่ทั้งสอง", "หมู่ $\\mathrm{-COOCH_3}$ ที่ต่อผ่าน carbonyl เป็นหมู่ดึงอิเล็กตรอนและชี้นำ meta จึงได้ methyl 3-nitrobenzoate เป็นหลัก", "วิเคราะห์ resonance ของวงที่มีหมู่ carbonyl แล้วเลือกตำแหน่งที่หลีกเลี่ยงตัวกลางไม่เสถียร", "มองหมู่ O ใน ester แล้วสรุปว่าเป็น ortho/para-director โดยไม่ดูอะตอมที่ต่อวง")]
  },
  {
    id: "haloalkanes", label: "แฮโลแอลเคนและการแข่งขันแทนที่–กำจัด",
    mc: [
      M("สารตั้งต้นใดเหมาะกับ $S_N2$ มากที่สุด", ["tert-butyl bromide", "methyl bromide", "2-bromo-2-methylpropane", "aryl chloride"], 1, "methyl bromide กีดขวางต่ำที่สุด จึงเปิดให้ nucleophile โจมตีด้านหลังได้ง่าย", "เลือกสารที่ให้ carbocation เสถียรซึ่งเป็นเกณฑ์ SN1"),
      M("อัตรา $S_N1$ ขึ้นกับความเข้มข้นของสิ่งใดในขั้นกำหนดอัตรา", ["substrate เท่านั้น", "nucleophile เท่านั้น", "ทั้งสองคูณกัน", "ผลิตภัณฑ์"], 0, "ขั้นช้าคือการแตก C–X ให้ carbocation จึงขึ้นกับ substrate", "ใช้สมการอัตราของ SN2 กับทุกปฏิกิริยา"),
      M("เบสแรงและอุณหภูมิสูงมักส่งเสริมเส้นทางใด", ["addition", "elimination", "esterification", "reduction"], 1, "การดึง beta-H และคาย leaving group ให้ alkene ได้เปรียบขึ้น", "เห็น OH− แล้วสรุป substitution เสมอ"),
      M("ผล stereochemistry เด่นของ $S_N2$ ที่ศูนย์ไครัลคืออะไร", ["retention", "inversion", "racemization สมบูรณ์", "ไม่มีการเปลี่ยน"], 1, "การโจมตีด้านหลังทำให้โครงสร้างกลับด้าน", "ใช้ภาพ carbocation แบนราบของ SN1"),
      M("leaving group ใดโดยทั่วไปออกได้ดีที่สุดในชุด F−, Cl−, Br−, I−", ["F−", "Cl−", "Br−", "I−"], 3, "พันธะ C–I อ่อนและ I− มีเสถียรภาพสูง จึงเป็น leaving group ดี", "เรียงตาม electronegativity เพียงอย่างเดียว")
    ],
    numeric: [
      N("1-bromopropane 0.250 mol ทำปฏิกิริยากับ OH− แบบแทนที่ ผลได้ propan-1-ol 70% จะได้แอลกอฮอล์กี่กรัม กำหนด $M=60$", { kind: "product_mass", substrate_moles: 0.25, stoich: 1, molar_mass: 60, yield_fraction: 0.7 }, "g", 0.05, "ได้ alcohol จริง 0.175 mol หรือ 10.5 g", "ใช้มวลโมลาร์ของ haloalkane แทนผลิตภัณฑ์"),
      N("การกำจัด HBr จาก dibromoalkane ที่มี Br สองตำแหน่งจนเกิด alkyne ต้องใช้เบสอย่างน้อยกี่สมมูลต่อสาร 1 mol", { kind: "literal", value: 2 }, "mol เบส/mol สาร", 0, "ต้องกำจัด HBr สองครั้งเพื่อสร้างพันธะ pi สองพันธะของ alkyne", "คิดว่าพันธะสามเกิดจาก elimination ครั้งเดียว")
    ],
    short: [
      S("เหตุใด tertiary haloalkane จึงไม่เหมาะกับ $S_N2$", "หมู่ alkyl สามด้านกีดขวางการโจมตีด้านหลังของ nucleophile อย่างรุนแรง", "SN2 ต้องเข้าถึงด้านตรงข้าม leaving group ในขั้นเดียว", "อธิบายจากความไม่เสถียรของ carbocationซึ่งไม่ใช่ตัวกลาง SN2"),
      S("บอกข้อมูลอย่างน้อยสองอย่างที่ต้องทราบก่อนตัดสิน substitution กับ elimination", "โครงสร้าง substrate ความแรงและขนาดของ nucleophile/base ตัวทำละลาย และอุณหภูมิ", "หลายปัจจัยร่วมกันกำหนดการแข่งขันของกลไก", "ตัดสินจากชนิด leaving group เพียงอย่างเดียว")
    ],
    written: [W("เปรียบเทียบปฏิกิริยาของ 2-bromobutane กับ aqueous KOH และ alcoholic KOH ร้อน พร้อมผลิตภัณฑ์หลัก", "aqueous KOH ส่งเสริม substitution ให้ butan-2-ol; alcoholic KOH ร้อนส่งเสริม elimination และให้ but-2-ene เป็นผลิตภัณฑ์หลัก โดยอาจมี but-1-ene", "แยกบทบาท solvent และอุณหภูมิ แล้วตรวจ beta-H ที่กำจัดได้", "เขียนผลิตภัณฑ์เหมือนกันทั้งสองเงื่อนไข")]
  },
  {
    id: "alcohols-ethers", label: "แอลกอฮอล์และอีเทอร์",
    mc: [
      M("สารใดออกซิไดส์เป็น ketone ได้", ["propan-1-ol", "propan-2-ol", "2-methylpropan-2-ol", "methanol เท่านั้น"], 1, "secondary alcohol เช่น propan-2-ol สูญเสีย H ให้ ketone", "คิดว่า alcohol ทุกชนิดให้ aldehyde ก่อน"),
      M("เหตุใด ethanol มีจุดเดือดสูงกว่า dimethyl ether ทั้งที่สูตรโมเลกุลเหมือนกัน", ["ethanol มีพันธะไอออนิก", "ethanol สร้าง hydrogen bond ระหว่างโมเลกุล", "ether ไม่มีอิเล็กตรอน", "ethanol มีมวลมากกว่า"], 1, "ethanol มี O–H จึงเป็นทั้ง donor และ acceptor ของ hydrogen bond", "ใช้มวลโมลาร์อธิบายทั้งที่เท่ากัน"),
      M("tertiary alcohol ไม่ถูกออกซิไดส์แบบธรรมดาเพราะเหตุใด", ["ไม่มี O", "ไม่มี H บนคาร์บอนที่จับ OH", "ละลายน้ำมากเกินไป", "เป็นกรดแรง"], 1, "การสร้าง carbonyl ต้องนำ H ออกจากคาร์บอนที่จับ OH ซึ่ง tertiary alcohol ไม่มี", "คิดว่าเพราะมีหมู่ alkyl มากจึงไม่มีปฏิกิริยาใดเลย"),
      M("การคายน้ำของ alcohol ให้ผลิตภัณฑ์หมู่ใด", ["alkene", "amine", "carboxylate", "haloalkane โดยตรง"], 0, "กำจัด H และ OH จากคาร์บอนติดกันเพื่อสร้าง C=C", "สับสน dehydration กับ oxidation"),
      M("แนวโน้มการละลายน้ำของ alcohol เมื่อโซ่ C ยาวขึ้นเป็นอย่างไร", ["เพิ่มขึ้นเสมอ", "ลดลง", "คงเดิม", "เป็นศูนย์ทันทีเมื่อเกิน 2 C"], 1, "ส่วน hydrocarbon ไม่ขั้วมีสัดส่วนมากขึ้นจึงลดความสามารถละลายน้ำ", "พิจารณาเฉพาะหมู่ OH และละเลยขนาดโซ่")
    ],
    numeric: [
      N("ethanol 0.300 mol คายน้ำเป็น ethene แบบ 1:1 ที่ผลได้ 60% จะได้ ethene กี่กรัม กำหนด $M=28$", { kind: "product_mass", substrate_moles: 0.3, stoich: 1, molar_mass: 28, yield_fraction: 0.6 }, "g", 0.05, "ได้จริง 0.180 mol ethene หรือ 5.04 g", "ลบมวลน้ำจากมวล ethanol โดยไม่ใช้โมลและผลได้"),
      N("ออกซิไดส์ propan-2-ol 12.0 g ได้ propanone ทฤษฎี 11.6 g แต่ได้จริง 8.70 g จงหาร้อยละผลได้", { kind: "percent_yield", actual: 8.7, theoretical: 11.6 }, "%", 0.05, "$\%yield=8.70/11.6\\times100=75.0\%$", "สลับมวลจริงกับมวลทฤษฎี")
    ],
    short: [
      S("จะแยก primary กับ secondary alcohol ด้วยผล oxidation อย่างไร", "primary alcohol ให้ aldehyde แล้วอาจเป็น acid ส่วน secondary alcohol ให้ ketone; ตรวจผลิตภัณฑ์ carbonyl/acid ร่วมกับเงื่อนไข", "ชนิดผลิตภัณฑ์หลัง oxidation บอกชนิดคาร์บอนที่จับ OH", "ใช้เพียงอัตราการละลายน้ำแยก"),
      S("เหตุใด ether รับ hydrogen bond จากน้ำได้แต่ให้ hydrogen bond เองไม่ได้", "O ของ ether มี lone pair จึงเป็น acceptor แต่ไม่มีพันธะ O–H จึงไม่มี H ที่เป็น donor", "แยก donor กับ acceptor จากพันธะที่มีจริง", "คิดว่ามี O แล้วต้องเป็น donor เสมอ")
    ],
    written: [W("เสนอเส้นทางสองขั้นจาก propene ไป propanone พร้อมชื่อชนิดปฏิกิริยา", "เติมน้ำแบบกรดให้ propan-2-ol ตาม Markovnikov แล้วออกซิไดส์ secondary alcohol เป็น propanone", "สร้าง alcohol ที่ตำแหน่งถูกต้องก่อน แล้วเลือก oxidation ที่ไม่เปลี่ยนโครง C", "เติมน้ำให้ propan-1-ol แล้วอ้างว่า oxidation ให้ propanone")]
  },
  {
    id: "aldehydes-ketones", label: "แอลดีไฮด์และคีโตน",
    mc: [
      M("สารใดให้ผลบวกกับ Tollens reagent โดยทั่วไป", ["propanone", "propanal", "propan-2-ol", "propane"], 1, "aldehyde ถูกออกซิไดส์ได้ง่ายและรีดิวซ์ Ag(I) เป็น Ag", "คิดว่าสารที่มี carbonyl ทุกชนิดให้ผลบวก"),
      M("2,4-DNP ใช้ตรวจหมู่ใด", ["alkene เท่านั้น", "aldehyde และ ketone", "amine", "carboxylate เท่านั้น"], 1, "2,4-DNP ให้ตะกอนอนุพันธ์กับสาร carbonyl ประเภท aldehyde และ ketone", "ใช้ผลนี้แยก aldehyde ออกจาก ketone โดยลำพัง"),
      M("การรีดิวซ์ propanone ให้ผลิตภัณฑ์ใด", ["propan-1-ol", "propan-2-ol", "propanoic acid", "propene เท่านั้น"], 1, "ketone ถูกรีดิวซ์เป็น secondary alcohol ที่คาร์บอนเดิม", "ย้ายตำแหน่ง OH ไปคาร์บอนปลาย"),
      M("เหตุใด aldehyde มักว่องไวต่อ nucleophilic addition มากกว่า ketone", ["กีดขวางน้อยและมีหมู่ alkyl ให้อิเล็กตรอนน้อยกว่า", "ไม่มี carbonyl", "เป็น aromatic เสมอ", "มีประจุลบเต็มบน C"], 0, "คาร์บอนylของ aldehyde เข้าถึงง่ายและ electrophilic กว่าโดยทั่วไป", "อธิบายจากมวลโมเลกุลเท่านั้น"),
      M("สารใดเป็น carbonyl compound แต่ไม่มี H ติด carbonyl carbon", ["ethanal", "methanal", "propanone", "benzaldehyde"], 2, "ketone มีหมู่คาร์บอนสองด้านของ carbonyl carbon จึงไม่มี aldehydic H", "ดูจำนวน H ทั้งโมเลกุลแทนตำแหน่งเฉพาะ")
    ],
    numeric: [
      N("ethanal 0.200 mol ถูกรีดิวซ์เป็น ethanol แบบ 1:1 ที่ผลได้ 90% จะได้ ethanol กี่กรัม", { kind: "product_mass", substrate_moles: 0.2, stoich: 1, molar_mass: 46, yield_fraction: 0.9 }, "g", 0.05, "ได้ ethanol 0.180 mol หรือ 8.28 g", "ใช้มวลโมลาร์ ethanal แทน ethanol"),
      N("propanone 0.150 mol ต้องใช้ $\\mathrm{H_2}$ กี่ mol เมื่อรีดิวซ์เป็น propan-2-ol แบบสมบูรณ์", { kind: "hydrogenation_moles", substrate_moles: 0.15, equivalents: 1 }, "mol", 0.001, "carbonyl หนึ่งตำแหน่งใช้ H2 หนึ่งสมมูล จึงใช้ 0.150 mol", "นับ O หนึ่งอะตอมแล้วใช้ H2 สองโมล")
    ],
    short: [S("ผล 2,4-DNP เป็นบวกแต่ Tollens เป็นลบ บอกหมู่ฟังก์ชันใดได้มากที่สุด", "สอดคล้องกับ ketone ทั่วไป เพราะมี carbonyl แต่ไม่ถูกออกซิไดส์แบบ aldehyde ใน Tollens test", "ใช้ผลทดสอบสองชนิดร่วมกันเพื่อจำแนก", "สรุปว่าเป็น aldehyde จาก 2,4-DNP เพียงผลเดียว")],
    written: [
      W("สาร A สูตร $\\mathrm{C_3H_6O}$ ให้ 2,4-DNP บวกและ Tollens ลบ จงเสนอ A และผลิตภัณฑ์เมื่อรีดิวซ์", "A คือ propanone และเมื่อรีดิวซ์ให้ propan-2-ol", "DBE หนึ่งและผลทดสอบชี้ ketone จากนั้นรักษาโครงคาร์บอนในการ reduction", "เลือก propanal แม้ Tollens ลบ"),
      W("อธิบายกลไกทั่วไปของ nucleophilic addition ต่อ carbonyl โดยไม่ระบุรีเอเจนต์เฉพาะ", "nucleophile โจมตี carbonyl carbon ทำให้พันธะ pi เปิดไปยัง O เกิด alkoxide แล้ว protonation ให้ผลิตภัณฑ์เติม", "ติดตามคู่อิเล็กตรอนจาก nucleophile ไป C และจาก C=O ไป O", "ให้ nucleophile โจมตี O ซึ่งมีอิเล็กตรอนหนาแน่นอยู่แล้ว")
    ]
  },
  {
    id: "carboxylic-derivatives", label: "กรดคาร์บอกซิลิกและอนุพันธ์",
    mc: [
      M("เหตุใด carboxylic acid เป็นกรดกว่า alcohol", ["carboxylate มี resonance ทำให้เบสคู่สัมพันธุ์เสถียร", "มี H มากกว่าเสมอ", "alcohol ไม่มี O", "carboxylic acid เป็น ionic ก่อนแตกตัว"], 0, "ประจุลบของ carboxylate กระจายบน O สองอะตอมผ่าน resonance", "เปรียบเทียบจำนวน O โดยไม่กล่าวถึงเสถียรภาพเบสคู่"),
      M("ปฏิกิริยาระหว่าง carboxylic acid กับ alcohol ภายใต้กรดให้ผลิตภัณฑ์ใด", ["ester และน้ำ", "amide และ H2", "alkene และ CO2", "ether เท่านั้น"], 0, "Fischer esterification ให้ ester และน้ำและเป็นสมดุล", "สับสน esterification กับ neutralization"),
      M("base hydrolysis ของ ester ให้ผลิตภัณฑ์สำคัญใด", ["aldehyde", "carboxylate และ alcohol", "alkane", "amine เท่านั้น"], 1, "ในเบสผลิตภัณฑ์กรดอยู่เป็น carboxylate ทำให้ปฏิกิริยาไปข้างหน้า", "เขียน carboxylic acid โดยไม่พิจารณา pH"),
      M("amide เป็นเบสอ่อนกว่า amine เพราะเหตุใด", ["lone pair บน N กระจายกับ carbonyl", "amide ไม่มี N", "amide เป็นกรดแรงเสมอ", "N ของ amide เป็น $sp$ เสมอ"], 0, "resonance ทำให้ lone pair บน N พร้อมรับโปรตอนน้อยลง", "พิจารณาเฉพาะหมู่ alkyl บน N"),
      M("ชื่อของ ester ที่เกิดจาก ethanoic acid และ propan-1-ol คืออะไร", ["ethyl propanoate", "propyl ethanoate", "propyl propanoate", "ethanoyl propane"], 1, "หมู่จาก alcohol คือ propyl และส่วน acid คือ ethanoate", "สลับฝั่ง alcohol กับ acid")
    ],
    numeric: [
      N("ethanoic acid 0.250 mol ทำ esterification ได้ ethyl ethanoate ผลได้ 64% จงหามวล ester กำหนด $M=88$", { kind: "product_mass", substrate_moles: 0.25, stoich: 1, molar_mass: 88, yield_fraction: 0.64 }, "g", 0.05, "ได้ ester 0.160 mol หรือ 14.08 g", "ใช้ผลได้ 64 เป็นตัวคูณแทน 0.64"),
      N("สารละลาย NaOH 0.500 M ปริมาตร 40.0 mL ใช้ hydrolyze ester หนึ่งหมู่แบบ 1:1 ได้ ester สูงสุดกี่ mol", { kind: "solution_moles", volume_l: 0.04, concentration: 0.5, stoich: 1 }, "mol", 0.0001, "$n=CV=0.500(0.0400)=0.0200$ mol จึง hydrolyze ester ได้ 0.0200 mol", "ใช้ปริมาตรเป็น mL โดยไม่แปลง")
    ],
    short: [S("เหตุใด saponification จึงมักถือว่าไปข้างหน้ามากกว่า acid hydrolysis", "ผลิตภัณฑ์ carboxylic acid ถูกเบสดึงโปรตอนเป็น carboxylate ซึ่งไม่กลับไปสร้าง ester ได้ง่ายในเงื่อนไขนั้น", "สมดุลถูกดึงด้วยขั้นกรด–เบสหลัง hydrolysis", "ตอบเพียงว่า NaOH เป็นตัวเร่ง")],
    written: [
      W("เขียนเส้นทางจาก ethene ไป ethyl ethanoate โดยระบุรีเอเจนต์หลัก", "hydrate ethene ให้ ethanol; oxidation ethanol ผ่าน ethanal ไป ethanoic acid; ทำ esterification ระหว่าง ethanoic acid กับ ethanol ภายใต้กรดและความร้อน", "วางแหล่งของส่วน ethyl และ ethanoate แล้วรักษาจำนวน C ในแต่ละขั้น", "ออกซิไดส์ ethanol ทั้งหมดแล้วไม่มี ethanol เหลือทำ ester"),
      W("เปรียบเทียบ acid hydrolysis กับ base hydrolysis ของ ethyl ethanoate ทั้งผลิตภัณฑ์และการผันกลับ", "ในกรดได้ ethanoic acid กับ ethanol และผันกลับได้; ในเบสได้ ethanoate กับ ethanol และไปข้างหน้ามากเพราะ carboxylate เสถียร", "ติดตามสถานะ protonation ของส่วน carboxyl ภายใต้ pH ต่างกัน", "เขียนผลิตภัณฑ์เหมือนกันทุกสภาวะ")
    ]
  },
  {
    id: "amines", label: "เอมีนและสมบัติกรด–เบส",
    mc: [
      M("เหตุใด amine จึงเป็นเบสได้", ["N มี lone pair รับโปรตอน", "N ให้ OH− โดยตรงเสมอ", "มี carbonyl ทุกชนิด", "พันธะ C–N เป็น ionic"], 0, "lone pair บน N สามารถสร้างพันธะกับ H+ ได้", "คิดว่าเบสต้องมี OH ในสูตรเท่านั้น"),
      M("สารใดเป็นเบสอ่อนที่สุดโดยทั่วไป", ["ethylamine", "methylamine", "aniline", "acetamide"], 3, "lone pair ของ amide กระจายกับ carbonyl มาก จึงพร้อมรับโปรตอนน้อยมาก", "เรียงจากจำนวนคาร์บอนเพียงอย่างเดียว"),
      M("aniline เป็นเบสอ่อนกว่า cyclohexylamine เพราะเหตุใด", ["lone pair กระจายเข้าสู่วง aromatic", "aniline ไม่มี N", "วง benzene ให้โปรตอน", "cyclohexylamine เป็น acid"], 0, "resonance ลดความพร้อมของ lone pair บน N ของ aniline", "คิดว่าวง aromatic เพิ่มเบสจากจำนวนอิเล็กตรอน pi"),
      M("เมื่อ amine ทำปฏิกิริยากับ HCl ผลิตภัณฑ์เป็นอะไร", ["alkene", "ammonium salt", "ester", "aldehyde"], 1, "amine รับ H+ เป็น substituted ammonium ion จับคู่กับ Cl−", "เขียนพันธะ C–N แตกแทน protonation"),
      M("หลักการใดใช้สกัด amine ออกจากสารอินทรีย์เป็นกลาง", ["ทำ amine เป็นเกลือละลายน้ำด้วยกรด", "เติม Br2 ให้ทุกสารตกตะกอน", "เผาไหม้", "ลดความดันอย่างเดียว"], 0, "protonation เปลี่ยน amine เป็น ionic ammonium salt ที่ย้ายไปชั้นน้ำ", "คิดว่า amine เป็น ionic อยู่แล้วทุก pH")
    ],
    numeric: [
      N("จงหามวลโมลาร์ของ ethylamine $\\mathrm{C_2H_7N}$", { kind: "molar_mass", atoms: { C: 2, H: 7, N: 1 }, masses: { C: 12, H: 1, N: 14 } }, "g/mol", 0.01, "$M=24+7+14=45$ g/mol", "ลืม H บน N"),
      N("ethylamine 0.120 mol ทำปฏิกิริยากับ HCl สมบูรณ์แบบ 1:1 ต้องใช้ HCl กี่ mol", { kind: "literal", value: 0.12 }, "mol", 0.001, "amine หนึ่งหมู่รับโปรตอนหนึ่งตัว จึงใช้ HCl 0.120 mol", "ใช้จำนวน H เดิมในสูตรกำหนดสัมประสิทธิ์")
    ],
    short: [
      S("เหตุใดการเปลี่ยน amine เป็น ammonium salt จึงช่วยการแยกด้วยตัวทำละลาย", "เกลือ ammonium มีประจุและมักละลายในน้ำมากกว่า free amine ที่เป็นกลาง จึงย้ายชั้นได้", "การควบคุม protonation เปลี่ยนการกระจายตัวระหว่างชั้น", "อธิบายจากความหนาแน่นเพียงอย่างเดียว"),
      S("เปรียบเทียบ lone pair ของ amine กับ amide ในแง่ความเป็นเบส", "lone pair ของ amine อยู่เฉพาะที่และรับ H+ ได้ง่ายกว่า ส่วนของ amide กระจายกับ C=O จึงเป็นเบสอ่อนกว่า", "resonance เป็นตัวแยกสำคัญ", "คิดว่า amide เบสกว่าเพราะมี O เพิ่ม")
    ],
    written: [W("ออกแบบการแยกส่วนผสม benzoic acid, aniline และ naphthalene ด้วย acid–base extraction", "สกัดด้วยกรดเพื่อย้าย aniline เป็น anilinium ไปชั้นน้ำ แล้วทำเบสให้คืน aniline; จากชั้นอินทรีย์สกัดด้วยเบสเพื่อย้าย benzoic acid เป็น benzoate แล้วทำกรดให้ตกกลับ; naphthalene คงในชั้นอินทรีย์", "เปลี่ยนทีละหมู่เป็นเกลือที่ละลายน้ำและกู้คืนด้วยการปรับ pH", "เติมกรดและเบสพร้อมกันจนสารทุกชนิดอยู่ชั้นเดียว")]
  },
  {
    id: "analysis-synthesis", label: "การวิเคราะห์ข้อมูลและวางเส้นทางสังเคราะห์",
    mc: [
      M("ข้อมูลใดควรใช้เป็นขั้นแรกเมื่อหาสูตรโครงสร้างจากสูตรโมเลกุล", ["DBE", "สีของกระดาษ", "ชื่อผู้ทดลอง", "มวลภาชนะเปล่าเท่านั้น"], 0, "DBE จำกัดจำนวนวงและพันธะ pi ที่โครงสร้างต้องมี", "เริ่มเดาโครงสร้างโดยไม่ใช้ข้อจำกัดสูตร"),
      M("แถบ IR กว้างของ O–H ร่วมกับ C=O และสมบัติเป็นกรดชี้หมู่ใด", ["ether", "carboxylic acid", "alkene", "amine ตติยภูมิ"], 1, "การมี O–H แบบกรดและ carbonyl พร้อมกันสอดคล้องกับ COOH", "ใช้แถบ C=O เพียงอย่างเดียวตอบ ketone"),
      M("การเผาไหม้สารที่มี C,H,O เหตุใดจึงหามวล O จาก CO2 โดยตรงไม่ได้", ["O ใน CO2 มาจากทั้งสารและ O2", "CO2 ไม่มี O", "C ไม่อนุรักษ์", "น้ำไม่มี H"], 0, "ออกซิเจนผลิตภัณฑ์ส่วนหนึ่งมาจากตัวออกซิไดส์ จึงต้องหามวล O ในสารด้วยผลต่าง", "ถือว่า O ทุกอะตอมในผลิตภัณฑ์มาจากสารตัวอย่าง"),
      M("ลำดับวาง synthesis ที่ลดข้อผิดพลาดที่สุดคืออะไร", ["เดาสารตั้งต้นสุ่ม", "ทำ retrosynthesis จากพันธะและหมู่ในผลิตภัณฑ์", "เริ่มจากรีเอเจนต์ที่จำได้", "เปลี่ยนโครง C ทุกขั้น"], 1, "การย้อนจากผลิตภัณฑ์ทำให้ระบุ transformation ที่ต้องการก่อนเลือกรีเอเจนต์", "รวบรวมรายชื่อรีเอเจนต์โดยไม่ติดตามโครงสร้าง"),
      M("โครงสร้างที่เสนอควรผ่านเงื่อนไขใด", ["อธิบายข้อมูลเด่นเพียงหนึ่งข้อ", "อธิบายสูตร DBE ผลทดสอบ และสเปกตรัมทั้งหมด", "มีชื่อยาวที่สุด", "มีหมู่ฟังก์ชันมากที่สุด"], 1, "โครงสร้างที่ถูกต้องต้องไม่ขัดกับข้อมูลใด ๆ ที่เชื่อถือได้", "หยุดเมื่อพบโครงสร้างที่เข้ากับข้อมูลบางส่วน")
    ],
    numeric: [
      N("เผาไหม้สารได้ $\\mathrm{CO_2}$ 8.80 g จงหาโมลของ C ในสารตัวอย่าง", { kind: "combustion_c_moles", co2_mass: 8.8 }, "mol C", 0.001, "$n(C)=n(CO_2)=8.80/44.0=0.200$ mol", "ใช้มวล C เท่ากับมวล CO2"),
      N("เผาไหม้สารได้ $\\mathrm{H_2O}$ 5.40 g จงหาโมลอะตอม H ในสารตัวอย่าง", { kind: "combustion_h_moles", h2o_mass: 5.4 }, "mol H", 0.001, "$n(H_2O)=0.300$ mol จึงมี H 0.600 mol อะตอม", "ลืมคูณสองจาก H2O")
    ],
    short: [S("เหตุใดผลทดสอบ bromine จางสีเพียงอย่างเดียวจึงยังระบุโครงสร้างแน่นอนไม่ได้", "สารหลายชนิดและกลไกหลายแบบอาจทำให้ bromine ถูกใช้ จึงต้องใช้สูตร DBE เงื่อนไข และผลทดสอบอื่นร่วมกัน", "ผลบวกหนึ่งรายการมักบอกกลุ่มความเป็นไปได้ ไม่ใช่โครงสร้างเดียว", "สรุปว่าเป็น alkene ชนิดใดชนิดหนึ่งทันที")],
    written: [
      W("สาร A สูตร $\\mathrm{C_3H_6O}$ ให้ Tollens บวก เมื่อรีดิวซ์ได้ primary alcohol จงระบุ A และอธิบายข้อมูลทุกชิ้น", "A คือ propanal: สูตรมี DBE 1 จาก carbonyl, Tollens บวกชี้ aldehyde และ reduction ของ aldehyde ให้ propan-1-ol ซึ่งเป็น primary alcohol", "ผูกสูตร ผลทดสอบ และผลิตภัณฑ์เข้ากับโครงสร้างเดียว", "เลือก propanone เพราะมีสูตรตรงแต่ละเลย Tollens"),
      W("วางเส้นทางจาก 1-bromopropane ไป propanoic acid โดยไม่เปลี่ยนจำนวนคาร์บอน", "แทน Br ด้วย OH− ในน้ำให้ propan-1-ol แล้วออกซิไดส์ primary alcohol ผ่าน propanal ไป propanoic acid", "เลือก substitution เพื่อรักษาโครง C แล้วใช้ oxidation ตามลำดับหมู่ฟังก์ชัน", "ใช้ KCN ซึ่งเพิ่มคาร์บอนหนึ่งอะตอมทั้งที่โจทย์ห้าม")
    ]
  }
];

if (sets.length !== 12) throw new Error("organic chemistry requires 12 subtopics");
for (const [index, set] of sets.entries()) {
  const expectedNumeric = index < 6 ? 3 : 2;
  const expectedConstructed = index < 6 ? 2 : 3;
  if (set.mc.length !== 5 || set.numeric.length !== expectedNumeric || set.short.length + set.written.length !== expectedConstructed) {
    throw new Error(`quota mismatch in ${set.id}: mc=${set.mc.length} numeric=${set.numeric.length} short=${set.short.length} written=${set.written.length}`);
  }
}

function spread(values, step) {
  return Array.from({ length: values.length }, (_, index) => values[(index * step) % values.length]);
}
const difficultyPools = {
  multiple_choice: spread([...[...Array(12)].map(() => 1), ...[...Array(18)].map(() => 2), ...[...Array(18)].map(() => 3), ...[...Array(9)].map(() => 4), ...[...Array(3)].map(() => 5)], 17),
  numeric: spread([...[...Array(6)].map(() => 2), ...[...Array(12)].map(() => 3), ...[...Array(9)].map(() => 4), ...[...Array(3)].map(() => 5)], 7),
  short_answer: spread([...[...Array(6)].map(() => 3), ...[...Array(6)].map(() => 4), ...[...Array(3)].map(() => 5)], 4),
  written_solution: spread([...[...Array(6)].map(() => 4), ...[...Array(9)].map(() => 5)], 4),
};

function common(id, set, responseType, item, difficulty) {
  return {
    id, unit_id: "organic-chemistry", topic: "เคมีอินทรีย์", blueprint_subtopic_id: set.id,
    subtopic: set.label, tracks: difficulty >= 4 ? tracksExam : tracksAll,
    difficulty,
    estimated_minutes: responseType === "multiple_choice" ? 1.5 + difficulty * 0.4 : responseType === "numeric" ? 2 + difficulty * 0.7 : responseType === "short_answer" ? 2.5 + difficulty * 0.6 : 4 + difficulty,
    stem: item.stem, explanation: blockMath(item.explanation), misconception: item.misconception,
    ai_review: { status: "passed_first_review", reviewed_by: "Codex chemistry QA", reviewed_at: "2026-08-02", final_owner_approval_required: true },
    review: { chemistry_status: "pending", reviewer: "", reviewed_at: "", notes: "Codex ตรวจรอบแรกแล้ว; รอเจ้าของอนุมัติ" },
  };
}

const typed = {
  multiple_choice: sets.flatMap((set) => set.mc.map((item) => ({ set, item }))),
  numeric: sets.flatMap((set) => set.numeric.map((item) => ({ set, item }))),
  short_answer: sets.flatMap((set) => set.short.map((item) => ({ set, item }))),
  written_solution: sets.flatMap((set) => set.written.map((item) => ({ set, item }))),
};
const starts = { multiple_choice: 1, numeric: 61, short_answer: 91, written_solution: 106 };
const prefixes = { multiple_choice: "ORM", numeric: "ORN", short_answer: "ORS", written_solution: "ORW" };
const questions = [];
for (const [responseType, rows] of Object.entries(typed)) {
  rows.forEach(({ set, item }, index) => {
    const number = starts[responseType] + index;
    const id = `${prefixes[responseType]}-${String(number).padStart(3, "0")}`;
    const base = common(id, set, responseType, item, difficultyPools[responseType][index]);
    if (responseType === "multiple_choice") questions.push({ ...base, response_type: responseType, choices: item.choices, correct_index: item.correct });
    if (responseType === "numeric") questions.push({ ...base, response_type: responseType, answer: { value: Number(calculate(item.verification).toPrecision(8)), unit: item.unit, tolerance: item.tolerance }, verification: item.verification });
    if (responseType === "short_answer") questions.push({ ...base, response_type: responseType, answer: { value: item.answer, unit: "" } });
    if (responseType === "written_solution") questions.push({ ...base, response_type: responseType, answer: { value: item.answer, unit: "" } });
  });
}

const responseExpected = { multiple_choice: 60, numeric: 30, short_answer: 15, written_solution: 15 };
const difficultyExpected = { 1: 12, 2: 24, 3: 36, 4: 30, 5: 18 };
for (const [type, target] of Object.entries(responseExpected)) if (questions.filter((q) => q.response_type === type).length !== target) throw new Error(`response quota ${type}`);
for (const [level, target] of Object.entries(difficultyExpected)) if (questions.filter((q) => q.difficulty === Number(level)).length !== target) throw new Error(`difficulty quota ${level}`);
for (const set of sets) if (questions.filter((q) => q.blueprint_subtopic_id === set.id).length !== 10) throw new Error(`subtopic quota ${set.id}`);
if (questions.length !== 120 || new Set(questions.map((q) => q.id)).size !== 120) throw new Error("count or id mismatch");

for (let batch = 1; batch <= 6; batch += 1) {
  const start = (batch - 1) * 20 + 1;
  const end = batch * 20;
  const rows = questions.filter((q) => {
    const number = Number(q.id.match(/(\d+)$/)?.[1]);
    return number >= start && number <= end;
  });
  const filename = `2026-08-02-organic-chemistry-b${String(batch).padStart(2, "0")}.intake.json`;
  const payload = {
    schema_version: 1,
    batch: {
      id: filename.replace(/\.intake\.json$/, ""),
      title: `เคมีอินทรีย์ — Batch ${String(batch).padStart(2, "0")} ข้อ ${String(start).padStart(3, "0")}–${String(end).padStart(3, "0")}`,
      created_by: "CHEM P'M content pipeline", created_at: "2026-08-02", status: "ai_reviewed_pending_owner",
      source: { kind: "original", label: "โจทย์แต่งใหม่ตาม Blueprint เคมีอินทรีย์ 120 ข้อ", reference_url: "", license: "owner_copyright_pending_confirmation", commercial_use_confirmed: false, evidence_note: "โครงสร้าง สถานการณ์ ตัวเลข ตัวเลือก คำถาม และเฉลยเขียนใหม่ ใช้หลักเคมีมาตรฐานเป็นแผนทักษะ" },
      ai_review: { status: "passed_first_review", reviewed_by: "Codex chemistry QA", reviewed_at: "2026-08-02", final_owner_approval_required: true },
    },
    questions: rows,
  };
  fs.writeFileSync(path.join(OUT, filename), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(filename, rows.length);
}
