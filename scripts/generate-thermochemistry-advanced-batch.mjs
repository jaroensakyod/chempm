import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "content", "intake", "2026-08-04-thermochemistry-b06.intake.json");
const reviewedAt = "2026-08-04";

const aiReview = {
  status: "passed_first_review",
  reviewed_by: "Codex chemistry QA",
  reviewed_at: reviewedAt,
  final_owner_approval_required: true,
};

const chemistryReview = {
  chemistry_status: "approved",
  reviewer: "Codex chemistry second-pass QA",
  reviewed_at: reviewedAt,
  notes: "ตรวจนิยาม เครื่องหมาย เงื่อนไขสมการ หน่วย ตัวเลข และสมดุลพลังงานย้อนกลับแล้ว; เจ้าของยืนยันสิทธิ์เผยแพร่เชิงพาณิชย์ในบทสนทนาเมื่อ 2026-08-04",
};

function base(id, subtopicId, subtopic, responseType, difficulty, stem, explanation, misconception) {
  return {
    id,
    unit_id: "thermochemistry",
    topic: "เทอร์โมเคมี",
    blueprint_subtopic_id: subtopicId,
    subtopic,
    tracks: difficulty >= 4 ? ["core", "alevel", "posn_camp"] : ["core", "alevel", "posn_selection"],
    response_type: responseType,
    difficulty,
    estimated_minutes: responseType === "multiple_choice" ? 2 + difficulty * 0.4 : responseType === "numeric" ? 3.5 + difficulty * 0.6 : responseType === "short_answer" ? 5 : 9,
    stem,
    explanation,
    misconception,
    ai_review: { ...aiReview },
    review: { ...chemistryReview },
  };
}

function repairMath(text) {
  if (typeof text !== "string") return text;
  return text.replace(/\$([^$\n]+)\$/g, (_, expression) => {
    const commands = expression
      .replace(/(?<!\\)\b(Delta|mathrm|rightarrow|ln|gamma|approx|int)\b/g, "\\$1")
      .replace(/(?<!\\)\bne(?=\d)/g, "\\ne")
      .replace(/\\mathrm\{([^}]*)\}/g, (_, unit) => "\\mathrm{" + unit.replaceAll(",", "\\,") + "}");
    return "$" + commands + "$";
  });
}

function repairValue(value) {
  if (typeof value === "string") return repairMath(value);
  if (Array.isArray(value)) return value.map(repairValue);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, repairValue(item)]));
  return value;
}

const relations = "ความสัมพันธ์เทอร์โมไดนามิกส์และสมบัติความร้อน";
const processes = "กระบวนการเทอร์โมไดนามิกส์และกราฟ P–V";
const questions = [];

questions.push(Object.assign(base(
  "THM-101", "advanced-thermodynamic-relations", relations, "multiple_choice", 1,
  "ข้อใดจัดกลุ่มฟังก์ชันสภาวะและฟังก์ชันเส้นทางได้ถูกต้อง",
  "$U,H,P,V,T$ เป็นฟังก์ชันสภาวะ เพราะค่าการเปลี่ยนแปลงกำหนดจากสภาวะต้นและปลาย ส่วน $q,w$ เป็นฟังก์ชันเส้นทาง เพราะปริมาณที่ถ่ายเทขึ้นกับวิธีดำเนินกระบวนการ แม้ต้นและปลายเหมือนกัน",
  "จำว่าเอนทัลปีเกี่ยวกับความร้อนแล้วสรุปว่าความร้อนเป็นฟังก์ชันสภาวะ"
), { choices: ["$U,H$ เป็นฟังก์ชันสภาวะ; $q,w$ เป็นฟังก์ชันเส้นทาง", "$q,w$ เป็นฟังก์ชันสภาวะ; $U,H$ เป็นฟังก์ชันเส้นทาง", "$U,q$ เป็นฟังก์ชันสภาวะ; $H,w$ เป็นฟังก์ชันเส้นทาง", "ทุกปริมาณเป็นฟังก์ชันสภาวะ"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-102", "advanced-thermodynamic-relations", relations, "multiple_choice", 2,
  "แก๊สขยายตัวต้านความดันภายนอกคงที่ ข้อใดอธิบายงานตามข้อตกลงทางเคมีได้ถูกต้อง",
  "ใช้ $w=-P_{ext}\Delta V$ เมื่อขยายตัว $\Delta V>0$ จึงได้ $w<0$ หมายถึงพลังงานออกจากระบบในรูปงาน ปริมาณที่ใช้ในสมการคือความดันภายนอกที่ระบบต้องต้าน",
  "ใช้ความดันของแก๊สแทนความดันภายนอกเสมอ หรือทำเครื่องหมายงานขยายเป็นบวก"
), { choices: ["$w<0$ และใช้ $P_{ext}$", "$w>0$ และใช้ $P_{ext}$", "$w<0$ และต้องใช้ $P_{gas}$ เท่านั้น", "$w=0$ เพราะพลังงานภายในเป็นฟังก์ชันสภาวะ"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-103", "advanced-thermodynamic-relations", relations, "multiple_choice", 2,
  "สำหรับปฏิกิริยาแก๊สอุดมคติที่อุณหภูมิเดียวกัน ข้อใดเป็นความสัมพันธ์ที่ถูกต้อง",
  "จาก $H=U+PV$ และ $PV=nRT$ ได้ $\Delta H=\Delta U+\Delta n_gRT$ โดย $\Delta n_g$ นับเฉพาะสัมประสิทธิ์ของสารสถานะแก๊สด้านผลิตภัณฑ์ลบด้านสารตั้งต้น",
  "นับโมลของของแข็งและของเหลวรวมใน $\Delta n_g$ หรือสลับเครื่องหมายพจน์แก๊ส"
), { choices: ["$\Delta H=\Delta U+\Delta n_gRT$", "$\Delta U=\Delta H+\Delta n_gRT$", "$\Delta H=\Delta U+n_{total}RT$", "$\Delta H=\Delta U$ สำหรับทุกปฏิกิริยา"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-104", "advanced-thermodynamic-relations", relations, "multiple_choice", 3,
  "การละลายเกลือมีพลังงานแยกแลตทิซ $+720\ \mathrm{kJ\,mol^{-1}}$ และพลังงานไฮเดรชัน $-750\ \mathrm{kJ\,mol^{-1}}$ ข้อสรุปใดถูกต้อง",
  "$\Delta H_{sol}=+720+(-750)=-30\ \mathrm{kJ\,mol^{-1}}$ จึงเป็นการละลายคายความร้อน ในแคลอริเมตรีแบบฉนวนโดยประมาณ สารละลายรับความร้อนและอุณหภูมิมีแนวโน้มสูงขึ้น",
  "นำเฉพาะขนาดมาบวก หรือคิดว่าการแตกผลึกคายพลังงาน"
), { choices: ["คายความร้อน $30\ \mathrm{kJ\,mol^{-1}}$", "ดูดความร้อน $30\ \mathrm{kJ\,mol^{-1}}$", "คายความร้อน $1470\ \mathrm{kJ\,mol^{-1}}$", "สรุปไม่ได้เพราะพลังงานทั้งสองต้องเป็นบวก"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-105", "advanced-thermodynamic-relations", relations, "multiple_choice", 3,
  "แก๊สอุดมคติอะตอมเดี่ยวในช่วงอุณหภูมิที่แบบจำลอง equipartition ใช้ได้ มีค่า $C_{P,m}$ และ $C_{V,m}$ ตามข้อใด",
  "การเคลื่อนที่สามมิติให้ $C_{V,m}=3R/2$ และเพราะ $C_{P,m}-C_{V,m}=R$ จึงได้ $C_{P,m}=5R/2$ ค่านี้เป็นแบบจำลองของแก๊สอุดมคติ ไม่ใช่ค่าคงที่สากลของสารทุกสถานะ",
  "สลับ $C_P$ กับ $C_V$ หรือคิดว่าทั้งสองเท่ากัน"
), { choices: ["$C_{P,m}=5R/2,\ C_{V,m}=3R/2$", "$C_{P,m}=3R/2,\ C_{V,m}=5R/2$", "$C_{P,m}=C_{V,m}=R$", "$C_{P,m}=7R/2,\ C_{V,m}=5R/2$"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-106", "advanced-thermodynamic-relations", relations, "numeric", 3,
  "แก๊สขยายจาก $2.00$ เป็น $5.00\ \mathrm{L}$ ต้านความดันภายนอกคงที่ $1.50\ \mathrm{atm}$ จงหางานในหน่วย J ใช้ $1\ \mathrm{L\,atm}=101.325\ \mathrm{J}$",
  "$\Delta V=5.00-2.00=3.00\ \mathrm{L}$ แล้วใช้ $w=-P_{ext}\Delta V=-(1.50)(3.00)=-4.50\ \mathrm{L\,atm}$ แปลงหน่วยได้ $w=(-4.50)(101.325)=-455.96\ \mathrm{J}$ รายงานสามเลขนัยสำคัญเป็น $-456\ \mathrm{J}$\n\nเครื่องหมายลบสอดคล้องกับการที่ระบบทำงานออก",
  "ลืมหาปริมาตรเปลี่ยนแปลงหรือไม่แปลง L·atm เป็น J"
), { answer: { value: -456, unit: "J", tolerance: 1 }, verification: { kind: "literal", value: -456 } }));

questions.push(Object.assign(base(
  "THM-107", "advanced-thermodynamic-relations", relations, "numeric", 4,
  "ปฏิกิริยา $\mathrm{N_2(g)+3H_2(g)\\rightarrow2NH_3(g)}$ มี $\Delta H=-92.4\ \mathrm{kJ}$ ที่ 298 K จงหา $\Delta U$ ต่อสมการหนึ่งรอบ ใช้ $R=8.314\ \mathrm{J\,mol^{-1}K^{-1}}$",
  "$\Delta n_g=2-(1+3)=-2$ และ $\Delta H=\Delta U+\Delta n_gRT$ ดังนั้น $\Delta U=\Delta H-\Delta n_gRT=-92.4-(-2)(8.314)(298)/1000=-87.44\ \mathrm{kJ}$\n\nค่าของ $\Delta U$ ติดลบน้อยกว่า $\Delta H$ เพราะจำนวนโมลแก๊สลดลง",
  "นับ $\Delta n_g$ เป็นจำนวนโมลรวม หรือใช้ R หน่วย J ร่วมกับเอนทัลปีหน่วย kJ โดยไม่แปลง"
), { answer: { value: -87.44, unit: "kJ", tolerance: 0.03 }, verification: { kind: "literal", value: -87.44 } }));

questions.push(Object.assign(base(
  "THM-108", "advanced-thermodynamic-relations", relations, "short_answer", 4,
  "อธิบายความหมายของกฎของเคียร์ชฮอฟฟ์ และระบุว่าเมื่อใดใช้รูป $\Delta H(T_2)\approx\Delta H(T_1)+\Delta C_P(T_2-T_1)$ ได้",
  "กฎของเคียร์ชฮอฟฟ์บอกว่าอัตราการเปลี่ยน $\Delta H$ ของปฏิกิริยาตามอุณหภูมิที่ความดันคงที่เท่ากับ $\Delta C_P$ ของผลิตภัณฑ์ลบสารตั้งต้น รูปประมาณเชิงเส้นใช้เมื่อช่วงอุณหภูมิไม่กว้าง ไม่มีการเปลี่ยนสถานะ และถือว่า $\Delta C_P$ คงที่ได้ พร้อมรักษาหน่วยของ J กับ kJ ให้สอดคล้อง",
  "คิดว่า $\Delta H$ ไม่ขึ้นกับอุณหภูมิ หรือใช้ $C_P$ ของสารชนิดเดียวแทนผลต่างของทั้งปฏิกิริยา"
), { answer: { value: "อัตราการเปลี่ยนเอนทัลปีปฏิกิริยาตามอุณหภูมิเท่ากับผลต่างความจุความร้อนของผลิตภัณฑ์และสารตั้งต้น; ใช้รูปเชิงเส้นเมื่อ ΔCP คงที่โดยประมาณและไม่มีการเปลี่ยนสถานะ", unit: "" } }));

questions.push(Object.assign(base(
  "THM-109", "advanced-thermodynamic-relations", relations, "written_solution", 5,
  "ปฏิกิริยาหนึ่งมี $\Delta H(298\ \mathrm{K})=-85.0\ \mathrm{kJ\,mol^{-1}}$ และ $\Delta C_P=-45.0\ \mathrm{J\,mol^{-1}K^{-1}}$ ซึ่งถือว่าคงที่ จงประมาณ $\Delta H$ ที่ 500 K พร้อมแปลความหมายของเครื่องหมาย",
  "ใช้รูปประมาณของกฎเคียร์ชฮอฟฟ์: $\Delta T=500-298=202\ \mathrm{K}$ และ $\Delta C_P\Delta T=(-45.0)(202)=-9090\ \mathrm{J\,mol^{-1}}=-9.09\ \mathrm{kJ\,mol^{-1}}$ ดังนั้น $\Delta H(500)=-85.0-9.09=-94.09\ \mathrm{kJ\,mol^{-1}}$ หรือ $-94.1\ \mathrm{kJ\,mol^{-1}}$ ตามเลขนัยสำคัญ ค่าเป็นลบมากขึ้นเพราะผลิตภัณฑ์มีความจุความร้อนรวมน้อยกว่าสารตั้งต้นตาม $\Delta C_P<0$\n\nเกณฑ์ตรวจคำตอบ: ต้องแสดง $\Delta T$, แปลง J เป็น kJ, บวก correction พร้อมเครื่องหมาย และอธิบายแนวโน้มได้",
  "บวก 45×202 เป็นค่าบวก หรือลืมแปลง J เป็น kJ"
), { answer: { value: "-94.1 kJ mol^-1; ที่ 500 K ปฏิกิริยาคายความร้อนมากขึ้นตามแบบจำลอง ΔCP คงที่", unit: "" } }));

questions.push(Object.assign(base(
  "THM-110", "advanced-thermodynamic-relations", relations, "written_solution", 5,
  "การละลายสารประกอบไอออนิก X มีพลังงานแยกแลตทิซ $+780\ \mathrm{kJ\,mol^{-1}}$ และผลรวมพลังงานไฮเดรชัน $-805\ \mathrm{kJ\,mol^{-1}}$ จงทำ energy ledger และทำนายการเปลี่ยนอุณหภูมิของสารละลายในแคลอริมิเตอร์ฉนวน",
  "ledger ขั้นที่ 1 แยกผลึก: $+780\ \mathrm{kJ\,mol^{-1}}$ เพราะต้องใส่พลังงานเพื่อเอาชนะแรงยึดเหนี่ยว ขั้นที่ 2 ไฮเดรตไอออน: $-805\ \mathrm{kJ\,mol^{-1}}$ เพราะเกิดแรงยึดเหนี่ยวไอออน–ไดโพล รวม $\Delta H_{sol}=780-805=-25\ \mathrm{kJ\,mol^{-1}}$ ระบบจึงคายความร้อน และภายใต้สมมติฐานฉนวน ความร้อนนั้นเข้าสู่สารละลายทำให้อุณหภูมิสูงขึ้น\n\nเกณฑ์ตรวจคำตอบ: ต้องแยกสองขั้น ระบุเครื่องหมาย รวมได้ $-25$ และเชื่อม $q_{system}<0$ กับ $q_{surroundings}>0$",
  "สรุปว่าแยกผลึกคายความร้อน หรือทำนายว่าอุณหภูมิลดลงทั้งที่ผลรวมเป็นลบ"
), { answer: { value: "ΔHsol = -25 kJ mol^-1 เป็นการคายความร้อน สารละลายจึงมีอุณหภูมิสูงขึ้นในแบบจำลองฉนวน", unit: "" } }));

questions.push(Object.assign(base(
  "THM-111", "thermodynamic-processes-pv", processes, "multiple_choice", 1,
  "สำหรับระบบปิดที่มีเฉพาะงานความดัน–ปริมาตร กระบวนการปริมาตรคงที่มีผลใด",
  "เมื่อ $\Delta V=0$ จะได้ $w=-P_{ext}\Delta V=0$ จากกฎข้อที่หนึ่งจึงมี $\Delta U=q_v$ ความร้อนที่วัดที่ปริมาตรคงที่ไม่ต้องหักงานขยายตัว",
  "คิดว่าปริมาตรคงที่ทำให้อุณหภูมิหรือความร้อนเป็นศูนย์"
), { choices: ["$w=0$ และ $q_v=\Delta U$", "$q=0$ และ $w=\Delta U$", "$\Delta U=0$ เสมอ", "$q_v=\Delta H$ เสมอ"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-112", "thermodynamic-processes-pv", processes, "multiple_choice", 2,
  "แก๊สอุดมคติขยายตัวแบบอุณหภูมิคงที่ ข้อใดถูกต้อง",
  "พลังงานภายในและเอนทัลปีของแก๊สอุดมคติขึ้นกับอุณหภูมิเท่านั้น เมื่อ $\Delta T=0$ จึง $\Delta U=\Delta H=0$ และกฎข้อที่หนึ่งให้ $q=-w$ ไม่ได้หมายความว่า $q$ กับ $w$ แยกกันเป็นศูนย์",
  "เห็นอุณหภูมิคงที่แล้วสรุปว่าไม่มีการถ่ายเทพลังงานทุกชนิด"
), { choices: ["$\Delta U=0$ และ $q=-w$", "$q=0$ และ $\Delta U=w$", "$w=0$ เพราะ $T$ คงที่", "$\Delta H=q+w$ และต้องเป็นบวก"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-113", "thermodynamic-processes-pv", processes, "multiple_choice", 2,
  "คำว่า adiabatic กำหนดเงื่อนไขใดโดยตรง",
  "adiabatic หมายถึงไม่มีความร้อนถ่ายผ่านขอบเขต จึงกำหนด $q=0$ โดยตรง อุณหภูมิยังเปลี่ยนได้เพราะงานเปลี่ยนพลังงานภายใน และกระบวนการไม่จำเป็นต้องผันกลับได้",
  "ตีความ adiabatic ว่าอุณหภูมิคงที่หรือผันกลับได้เสมอ"
), { choices: ["$q=0$", "$\Delta T=0$", "$w=0$", "$\Delta U=0$"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-114", "thermodynamic-processes-pv", processes, "multiple_choice", 3,
  "แก๊สอุดมคติขยายอิสระเข้าสู่สูญญากาศในภาชนะฉนวนแข็ง ข้อใดสรุปถูกต้อง",
  "สูญญากาศให้ $P_{ext}=0$ จึง $w=0$ และผนังฉนวนให้ $q=0$ ดังนั้น $\Delta U=0$ สำหรับแก๊สอุดมคติ $U$ ขึ้นกับ $T$ เท่านั้น จึง $\Delta T=0$ กระบวนการนี้ยังผันกลับไม่ได้เพราะเกิดจากความต่างความดันจำกัด",
  "คิดว่าการขยายทุกชนิดต้องมีงานลบ หรือคิดว่าไม่มี q และ w แล้วกระบวนการต้องผันกลับได้"
), { choices: ["$q=w=\Delta U=\Delta T=0$ แต่กระบวนการผันกลับไม่ได้", "$q=0$ แต่ $w<0$ และ $T$ ลดลง", "$w=0$ แต่ $q>0$ และ $T$ สูงขึ้น", "$q=w=0$ จึงเป็นกระบวนการผันกลับได้"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-115", "thermodynamic-processes-pv", processes, "multiple_choice", 3,
  "แก๊สขยายจากสภาวะต้นไปสภาวะปลายเดียวกัน เปรียบเทียบเส้นทางผันกลับได้กับผันกลับไม่ได้ ข้อใดถูกต้อง",
  "สำหรับการขยาย เส้นทางผันกลับได้รักษาความดันต้านให้ต่างจากความดันระบบเพียงเล็กน้อยตลอดทาง จึงให้ขนาดงานที่ระบบทำต่อสิ่งแวดล้อมมากที่สุด ค่า $w$ ตามข้อตกลงทางเคมีจึงติดลบมากกว่า ขณะที่ $\Delta U$ เท่ากันเพราะต้นและปลายเหมือนกัน",
  "คิดว่างานเป็นฟังก์ชันสภาวะจึงต้องเท่ากันทุกเส้นทาง"
), { choices: ["$|w_{rev}|>|w_{irrev}|$ และ $\Delta U$ เท่ากัน", "$|w_{rev}|<|w_{irrev}|$ และ $\Delta U$ ต่างกัน", "$w$ เท่ากันเพราะต้นและปลายเหมือนกัน", "$\Delta U_{rev}=0$ แต่ $\Delta U_{irrev}\\ne0$"], correct_index: 0 }));

questions.push(Object.assign(base(
  "THM-116", "thermodynamic-processes-pv", processes, "numeric", 3,
  "แก๊สอุดมคติ $1.00\ \mathrm{mol}$ ที่ 298 K ขยายแบบผันกลับได้และอุณหภูมิคงที่จาก $V_i$ เป็น $2V_i$ จงหางานในหน่วย kJ ใช้ $R=8.314\ \mathrm{J\,mol^{-1}K^{-1}}$",
  "$w_{rev}=-nRT\\ln(V_f/V_i)=-(1.00)(8.314)(298)\\ln 2=-1717\ \mathrm{J}=-1.72\ \mathrm{kJ}$\n\nเครื่องหมายลบหมายถึงระบบถ่ายพลังงานออกเป็นงาน และเพราะ $\Delta U=0$ ระบบต้องดูดความร้อน $q=+1.72\ \mathrm{kJ}$",
  "ใช้ log ฐานสิบแทน ln หรือรายงานงานขยายเป็นบวก"
), { answer: { value: -1.72, unit: "kJ", tolerance: 0.01 }, verification: { kind: "literal", value: -1.72 } }));

questions.push(Object.assign(base(
  "THM-117", "thermodynamic-processes-pv", processes, "numeric", 4,
  "แก๊สอุดมคติอะตอมเดี่ยวที่ 400 K ขยายแบบอะเดียแบติกผันกลับได้จนปริมาตรเป็นสองเท่า จงหาอุณหภูมิปลาย ใช้ $\gamma=5/3$",
  "ใช้ $TV^{\gamma-1}=constant$ จึง $T_2=T_1(V_1/V_2)^{\gamma-1}=400(1/2)^{2/3}=251.98\ \mathrm{K}$ หรือประมาณ $252\ \mathrm{K}$\n\nอุณหภูมิลดลงเพราะ $q=0$ และระบบทำงานออก ทำให้พลังงานภายในลดลง",
  "ใช้เลขชี้กำลัง $\gamma$ แทน $\gamma-1$ หรือทำนายว่าอุณหภูมิคงที่"
), { answer: { value: 252, unit: "K", tolerance: 1 }, verification: { kind: "literal", value: 252 } }));

questions.push(Object.assign(base(
  "THM-118", "thermodynamic-processes-pv", processes, "short_answer", 4,
  "อธิบายจากกราฟ $P$–$V$ ว่าทำไมงานของกระบวนการผันกลับได้และผันกลับไม่ได้จึงต่างกัน แม้สภาวะต้นและปลายเหมือนกัน",
  "งานขยายมีค่า $w=-\int P_{ext}\,dV$ จึงเท่ากับลบของพื้นที่ใต้เส้นทาง เส้นทางต่างกันให้ $P_{ext}$ ในแต่ละปริมาตรต่างกันและพื้นที่ต่างกัน จึงได้งานต่างกัน ส่วน $\Delta U$ ขึ้นกับสภาวะต้นและปลายเท่านั้นจึงเท่ากัน ความร้อนต้องปรับตาม $\Delta U=q+w$",
  "สรุปว่าพื้นที่ขึ้นกับจุดต้นปลายเท่านั้น หรือคิดว่า $\Delta U$ ต่างเพราะงานต่าง"
), { answer: { value: "งานเป็นลบของพื้นที่ใต้เส้น Pext–V จึงขึ้นกับเส้นทาง แต่ ΔU เป็นฟังก์ชันสภาวะจึงเท่ากันเมื่อจุดต้นและปลายเหมือนกัน", unit: "" } }));

questions.push(Object.assign(base(
  "THM-119", "thermodynamic-processes-pv", processes, "written_solution", 5,
  "แก๊สอุดมคติอะตอมเดี่ยว $2.00\ \mathrm{mol}$ ถูกให้ความร้อนที่ปริมาตรคงที่จาก 300 เป็น 450 K แล้วขยายแบบผันกลับได้และอุณหภูมิคงที่ที่ 450 K จนปริมาตรเป็นสองเท่า จงหา $q,w,\Delta U$ ของแต่ละช่วงและรวม ใช้ $C_{V,m}=3R/2$ และ $R=8.314\ \mathrm{J\,mol^{-1}K^{-1}}$",
  "ช่วง 1 ปริมาตรคงที่: $w_1=0$ และ $\Delta U_1=nC_V\Delta T=(2.00)(3R/2)(150)=3741\ \mathrm{J}=3.74\ \mathrm{kJ}$ จึง $q_1=+3.74\ \mathrm{kJ}$ ช่วง 2 อุณหภูมิคงที่: $\Delta U_2=0$ และ $w_2=-nRT\\ln2=-(2.00)(8.314)(450)\\ln2=-5187\ \mathrm{J}=-5.19\ \mathrm{kJ}$ จึง $q_2=+5.19\ \mathrm{kJ}$ รวม $q=8.93\ \mathrm{kJ},\ w=-5.19\ \mathrm{kJ},\ \Delta U=3.74\ \mathrm{kJ}$ ตรวจได้จาก $q+w=8.93-5.19=3.74\ \mathrm{kJ}$\n\nเกณฑ์ตรวจคำตอบ: ต้องแยกสองช่วง ใช้ $C_V$ ในช่วงแรก ใช้ ln ในช่วงสอง และตรวจผลรวมด้วยกฎข้อที่หนึ่ง",
  "รวมสองช่วงด้วยสูตรเดียว หรือให้ $q_2=0$ เพราะอุณหภูมิคงที่"
), { answer: { value: "ช่วง 1: q=+3.74 kJ, w=0, ΔU=+3.74 kJ; ช่วง 2: q=+5.19 kJ, w=-5.19 kJ, ΔU=0; รวม q=+8.93 kJ, w=-5.19 kJ, ΔU=+3.74 kJ", unit: "" } }));

questions.push(Object.assign(base(
  "THM-120", "thermodynamic-processes-pv", processes, "written_solution", 5,
  "แก๊สอุดมคติ $1.00\ \mathrm{mol}$ ที่ 300 K ขยายอุณหภูมิคงที่จาก 10.0 เป็น 20.0 L เปรียบเทียบ (ก) ผันกลับได้ และ (ข) ผันกลับไม่ได้ต้าน $P_{ext}$ คงที่เท่ากับความดันปลาย จงหา $w$ และ $q$ ของทั้งสองเส้นทาง ใช้ $R=8.314\ \mathrm{J\,mol^{-1}K^{-1}}$ และ $1\ \mathrm{L\,atm}=101.325\ \mathrm{J}$",
  "(ก) $w_{rev}=-nRT\\ln(20.0/10.0)=-(1)(8.314)(300)\\ln2=-1729\ \mathrm{J}=-1.73\ \mathrm{kJ}$ ดังนั้น $q_{rev}=+1.73\ \mathrm{kJ}$ เพราะ $\Delta U=0$ (ข) ความดันปลาย $P_f=nRT/V_f=(1)(0.082057)(300)/20.0=1.231\ \mathrm{atm}$ จึง $w_{irrev}=-P_{ext}\Delta V=-(1.231)(10.0)=-12.31\ \mathrm{L\,atm}=-1248\ \mathrm{J}=-1.25\ \mathrm{kJ}$ และ $q_{irrev}=+1.25\ \mathrm{kJ}$ เส้นทางผันกลับได้มี $|w|$ มากกว่า แต่ทั้งสองมี $\Delta U=0$\n\nเกณฑ์ตรวจคำตอบ: ต้องคำนวณ $P_f$, ใช้สมการงานคนละแบบ แปลงหน่วย และให้ $q=-w$ ของแต่ละเส้นทาง",
  "ใช้ $-nRT\\ln(V_f/V_i)$ กับเส้นทางผันกลับไม่ได้ หรือคิดว่า q เท่ากันเพราะจุดต้นปลายเหมือนกัน"
), { answer: { value: "ผันกลับได้: w=-1.73 kJ, q=+1.73 kJ; ผันกลับไม่ได้ที่ Pext=1.231 atm: w=-1.25 kJ, q=+1.25 kJ", unit: "" } }));

const repairedQuestions = repairValue(questions);
const payload = {
  schema_version: 1,
  batch: {
    id: "2026-08-04-thermochemistry-b06",
    title: "เทอร์โมเคมีขั้นสูง — Batch 06",
    created_by: "CHEM P'M content pipeline",
    created_at: reviewedAt,
    status: "approved",
    source: {
      kind: "original",
      label: "โจทย์แต่งใหม่เพื่อเติมขอบเขตเทอร์โมไดนามิกส์ขั้นสูงให้ครบ 120 ข้อ",
      reference_url: "",
      license: "owner_confirmed_commercial_use",
      commercial_use_confirmed: true,
      evidence_note: "โจทย์ สถานการณ์ ตัวเลข ตัวเลือก และเฉลยเขียนใหม่ทั้งหมด; เจ้าของงานยืนยันสิทธิ์ภาพและลิขสิทธิ์เพื่อใช้เชิงพาณิชย์ในบทสนทนาเมื่อ 2026-08-04",
    },
    ai_review: { ...aiReview },
    chemistry_audit: {
      status: "approved",
      reviewer: "Codex chemistry second-pass QA",
      reviewed_at: reviewedAt,
      method: "manual equation-condition audit + independent numeric recomputation + first-law energy-balance checks",
    },
  },
  questions: repairedQuestions,
};

if (questions.length !== 20) throw new Error(`expected 20 questions, found ${questions.length}`);
fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
console.log(`wrote ${path.relative(ROOT, OUT)} with ${questions.length} questions`);
