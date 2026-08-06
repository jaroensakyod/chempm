import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

const palette = new Map([
  ["#1e293b", "#202B33"], ["#475569", "#203B4D"], ["#0d9488", "#203B4D"],
  ["#2563eb", "#203B4D"], ["#7c3aed", "#DDB75F"], ["#65a30d", "#203B4D"],
  ["#dc2626", "#C86543"], ["#ea580c", "#C86543"], ["#f59e0b", "#DDB75F"],
  ["#ca8a04", "#DDB75F"], ["#fde047", "#DDB75F"], ["#fefce8", "#F8F5EE"],
  ["#64748b", "#6D7478"], ["#94a3b8", "#6D7478"],
  ["#5eead4", "#DDB75F"], ["#93c5fd", "#DDB75F"], ["#fca5a5", "#F3E5BD"],
  ["#fde68a", "#F3E5BD"], ["#dbeafe", "#F3E5BD"], ["#cbd5e1", "#F3E5BD"],
  ["#e2e8f0", "#F8F5EE"], ["#eff6ff", "#F8F5EE"], ["#f0fdfa", "#F8F5EE"],
  ["#f1f5f9", "#F8F5EE"], ["#f5f3ff", "#F8F5EE"], ["#f8fafc", "#F8F5EE"],
  ["#fef2f2", "#F3E5BD"], ["#fff7ed", "#F3E5BD"], ["#ffffff", "#FFFEFA"],
]);

const plans = {
  "03-periodic-table": {
    1: [["element-identification-grid.svg", "แผนผังอ่านตำแหน่งธาตุจากการจัดเรียงอิเล็กตรอนและบล็อกของตารางธาตุ"]],
    2: [["group-ia-iia-hydrogen.svg", "แผนภาพเปรียบเทียบตำแหน่งพิเศษของไฮโดรเจนกับธาตุหมู่หนึ่งและหมู่สิบเจ็ด"]],
    3: [["atomic-ionic-radius.svg", "แผนภาพเปรียบเทียบรัศมีอะตอม แคตไอออน และแอนไอออนจากจำนวนชั้นอิเล็กตรอน"]],
    4: [["periodic-trends-arrows.svg", "แผนที่ทิศทางแนวโน้มรัศมีอะตอม พลังงานไอออไนเซชัน และอิเล็กโทรเนกาติวิตี"]],
    7: [["oxide-acid-base-trend.svg", "แผนภาพแนวโน้มความเป็นโลหะและสมบัติกรดเบสของออกไซด์ตามคาบ"]],
    8: [["period3-melting-point-trend.svg", "กราฟแนวโน้มจุดหลอมเหลวของธาตุคาบสามพร้อมเหตุผลด้านโครงสร้างและแรงยึดเหนี่ยว"]],
    9: [["diagonal-relationship.svg", "แผนภาพความสัมพันธ์เชิงแนวทแยงของคู่ธาตุและสมบัติที่คล้ายกัน"]],
    11: [["halogen-group-properties.svg", "แผนภาพเปรียบเทียบสี สถานะ และแนวโน้มปฏิกิริยาของธาตุหมู่แฮโลเจน"]],
    13: [["transition-metal-complex.svg", "แผนภาพสารเชิงซ้อนของโลหะแทรนซิชัน เลขโคออร์ดิเนชัน และลิแกนด์"]],
  },
  "04-chemical-bonding": {
    1: [["bond-type-spectrum-den.svg", "สเปกตรัมชนิดพันธะจากผลต่างอิเล็กโทรเนกาติวิตีและลักษณะการกระจายอิเล็กตรอน"]],
    2: [["lattice-energy-coulomb-comparison.svg", "แผนภาพเปรียบเทียบพลังงานแลตทิซจากขนาดไอออนและผลคูณประจุตามกฎคูลอมบ์"]],
    3: [["lewis-structure-steps.svg", "ลำดับขั้นเขียนโครงสร้างลิวอิสตั้งแต่นับเวเลนซ์อิเล็กตรอนจนตรวจออกเตต"]],
    4: [["coordinate-bond-lewis-acidbase.svg", "แผนภาพการเกิดพันธะโคออร์ดิเนตและบทบาทผู้ให้คู่กับผู้รับคู่อิเล็กตรอน"]],
    5: [["formal-charge-resonance.svg", "แผนภาพเลือกโครงสร้างเรโซแนนซ์ด้วยประจุฟอร์มัลและการกระจายประจุ"]],
    6: [["bond-energy-deltaH-diagram.svg", "แผนภาพพลังงานพันธะสำหรับคำนวณเอนทัลปีจากพันธะที่แตกและพันธะที่เกิด"]],
    7: [["vsepr-shapes-reference-chart.svg", "ตารางอ้างอิงรูปร่างโมเลกุลตาม VSEPR จำนวนกลุ่มอิเล็กตรอน และจำนวนคู่โดดเดี่ยว"]],
    8: [["dipole-vector-cancellation.svg", "แผนภาพรวมเวกเตอร์ขั้วพันธะเพื่อทำนายสภาพขั้วของโมเลกุล"]],
    9: [["imf-hierarchy-comparison.svg", "แผนภาพเปรียบเทียบแรงลอนดอน แรงขั้ว และพันธะไฮโดรเจนกับสมบัติทางกายภาพ"]],
    10: [["metallic-bonding-electron-sea.svg", "แบบจำลองพันธะโลหะด้วยไอออนบวกในทะเลอิเล็กตรอนและการนำไฟฟ้า"]],
    11: [["crystal-types-comparison-chart.svg", "ตารางภาพเปรียบเทียบผลึกไอออนิก โมเลกุล โครงผลึกร่างตาข่าย และโลหะ"]],
  },
  "05-mole-stoichiometry": {
    1: [["mole-conversion-square.svg", "แผนภาพใช้โมลเป็นสะพานเชื่อมมวล จำนวนอนุภาค และปริมาตรแก๊ส"]],
    5: [["empirical-formula-steps.svg", "ลำดับขั้นเปลี่ยนร้อยละองค์ประกอบเป็นสูตรเอมพิริคัลและสูตรโมเลกุล"]],
    6: [["hydrate-heating-diagram.svg", "แผนภาพการให้ความร้อนสารไฮเดรตและหาจำนวนโมลของน้ำผลึก"]],
    7: [["molarity-dilution-diagram.svg", "แผนภาพเชื่อมโมลาริตี จำนวนโมล ปริมาตร และการเจือจางสารละลาย"]],
    8: [["equation-balancing-steps.svg", "ลำดับขั้นดุลสมการเคมีโดยรักษาจำนวนอะตอมของทุกธาตุ"]],
    9: [["gas-volume-ratio-diagram.svg", "แผนภาพใช้อัตราส่วนสัมประสิทธิ์เชื่อมจำนวนโมลและปริมาตรแก๊สในปฏิกิริยา"]],
    10: [["multistep-reaction-chain.svg", "แผนภาพสายโซ่ปฏิกิริยาหลายขั้นและการคูณอัตราส่วนโมลต่อเนื่อง"]],
    11: [["reverse-atomic-mass-diagram.svg", "แผนภาพย้อนข้อมูลปฏิกิริยาเพื่อหามวลอะตอมหรือมวลโมเลกุลที่ไม่ทราบค่า"]],
    12: [["limiting-reagent-percent-yield.svg", "แผนภาพตัดสินสารกำหนดปริมาณ สารเหลือ และผลได้ร้อยละ"]],
    14: [["titration-mole-bridge-diagram.svg", "แผนภาพสะพานโมลของการไทเทรตจากความเข้มข้นและปริมาตรสู่สัดส่วนสมการ"]],
  },
  "06-gases": {
    1: [["pressure-unit-conversion-chart.svg", "แผนภาพแปลงหน่วยความดันระหว่าง atm mmHg kPa และ psi ผ่านค่ากลางเดียวกัน"]],
    2: [["barometer-open-manometer-principle.svg", "แผนภาพหลักการอ่านบารอมิเตอร์และแมนอมิเตอร์ปลายเปิดจากระดับของเหลว"]],
    3: [["closed-end-manometer-reading.svg", "แผนภาพอ่านแมนอมิเตอร์ปลายปิดและเชื่อมส่วนต่างระดับกับความดันแก๊ส"]],
    4: [["boyle-law-pv-graph.svg", "กราฟกฎของบอยล์แสดงความสัมพันธ์ผกผันระหว่างความดันและปริมาตรที่อุณหภูมิคงที่"]],
    5: [["charles-gaylussac-law-comparison.svg", "กราฟเปรียบเทียบกฎของชาร์ลและเกย์ลูสแซกเมื่อใช้อุณหภูมิหน่วยเคลวิน"]],
    7: [["combined-gas-law-flowchart.svg", "ผังเลือกตัวแปรและตั้งอัตราส่วนสำหรับกฎรวมแก๊สโดยตัดค่าคงที่อย่างมีเหตุผล"]],
    8: [["ideal-gas-law-molar-mass-density.svg", "แผนภาพแตกสูตรแก๊สอุดมคติไปสู่จำนวนโมล มวลโมลาร์ และความหนาแน่น"]],
    9: [["dalton-partial-pressure.svg", "แผนภาพความดันย่อยของแก๊สผสมและความสัมพันธ์ระหว่างเศษส่วนโมลกับความดันรวม"]],
    10: [["graham-law-effusion.svg", "แผนภาพกฎของแกรห์มเปรียบเทียบอัตราการแพร่กับรากที่สองของมวลโมลาร์"]],
    11: [["maxwell-boltzmann-speed-distribution.svg", "กราฟการกระจายอัตราเร็วแบบแมกซ์เวลล์โบลทซ์มันน์เมื่ออุณหภูมิและมวลเปลี่ยน"]],
    12: [["gas-stoichiometry-volume-ratio.svg", "แผนภาพสโตอิจิโอเมตรีแก๊สเชื่อมสมการเคมีกับอัตราส่วนปริมาตรที่สภาวะเดียวกัน"]],
  },
};

function recolorSvg(file) {
  let source = fs.readFileSync(file, "utf8");
  for (const [from, to] of palette) source = source.replaceAll(new RegExp(from, "gi"), to);
  source = source
    .replaceAll('font-family="system-ui, sans-serif"', 'font-family="Leelawadee UI, Tahoma, sans-serif"')
    .replaceAll("font-family: system-ui, sans-serif", "font-family: Leelawadee UI, Tahoma, sans-serif");
  fs.writeFileSync(file, source, "utf8");
}

function linkLesson(file, lessonId) {
  let markdown = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const lines = markdown.split("\n");
  const output = [];
  for (const line of lines) {
    output.push(line);
    const match = line.match(/^##\s+(\d+)\./);
    if (!match) continue;
    const figures = plans[lessonId][Number(match[1])];
    if (!figures) continue;
    for (const [asset, alt] of figures) {
      const source = `/images/ch${lessonId.slice(0, 2)}/${asset}`;
      if (markdown.includes(`](${source})`)) continue;
      output.push("", `![${alt}](${source})`);
    }
  }
  fs.writeFileSync(file, `${output.join("\n").replace(/\n+$/, "")}\n`, "utf8");
}

for (const lessonId of Object.keys(plans)) {
  const chapter = lessonId.slice(0, 2);
  for (const file of fs.readdirSync(path.join(ROOT, "public", "images", `ch${chapter}`)).filter((name) => name.endsWith(".svg"))) {
    recolorSvg(path.join(ROOT, "public", "images", `ch${chapter}`, file));
  }
  linkLesson(path.join(ROOT, "content", "intake", "lessons", `${lessonId}.lesson.intake.md`), lessonId);
  linkLesson(path.join(ROOT, "content", "lessons", `${lessonId}.md`), lessonId);
}

console.log(`upgraded ${Object.keys(plans).length} foundation lessons with curated CHEM P'M visuals`);
