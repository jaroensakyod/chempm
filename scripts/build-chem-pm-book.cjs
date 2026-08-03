const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { createRequire } = require("node:module");

const ROOT = path.resolve(__dirname, "..");
const requireFromNewpons = createRequire(path.join(ROOT, "package.json"));
const puppeteer = requireFromNewpons("puppeteer");
const { marked } = requireFromNewpons("marked");
const katex = requireFromNewpons("katex");

const {
  buildKineticsQuestions,
  buildEquilibriumQuestions,
  buildExtraStoichiometryQuestions,
} = require("./book/chem_pm_generated_questions.cjs");
const { writeDiagramAssets } = require("./book/chem_pm_diagrams.cjs");

const NEWPONS = ROOT;
const CONTENT = path.join(NEWPONS, "content");
const COMMON_MD = path.join(ROOT, "tmp", "pdfs", "chem-pm-common.md");
const HTML_DIR = path.join(ROOT, "output", "html");
const PDF_DIR = path.join(ROOT, "output", "pdf");
fs.mkdirSync(HTML_DIR, { recursive: true });
fs.mkdirSync(PDF_DIR, { recursive: true });
writeDiagramAssets(ROOT);

const CHAPTERS = [
  {
    number: 1,
    title: "ความปลอดภัยและทักษะในปฏิบัติการเคมี",
    short: "LAB SKILLS",
    subtitle: "อ่านฉลาก เลือกอุปกรณ์ รายงานผล และตัดสินใจอย่างปลอดภัย",
    pages: 16,
    questions: 18,
    worked: 1,
    concepts: 4,
    qPages: 4,
    solutionPages: 3,
    pool: "lab",
    lessonFiles: ["01-lab-basics.md"],
    sectionFilter: /วิธีการทางวิทยาศาสตร์|เลขนัยสำคัญ|คำอุปสรรค|ความแม่น|อุปกรณ์วัด|ความคลาดเคลื่อน|ความปลอดภัย/,
    images: [
      "ch01/ghs-hazard-symbols.svg",
      "ch01/volumetric-glassware.svg",
      "ch01/meniscus-reading.svg",
      "ch01/accuracy-precision-target.svg",
      "ch01/sigfig-rules-card.svg",
      "ch01/acid-dilution-pour.svg",
    ],
    formulas: [
      ["ความหนาแน่น", "$d=\\dfrac{m}{V}$", "หน่วยต้องสอดคล้องก่อนแทนค่า"],
      ["ร้อยละความคลาดเคลื่อน", "$\\%\\,error=\\dfrac{|x_{exp}-x_{true}|}{x_{true}}\\times100$", "ใช้ค่าสัมบูรณ์"],
      ["คูณ–หาร", "ปัดตามจำนวนเลขนัยสำคัญที่น้อยที่สุด", "เก็บเลขระหว่างทางก่อนปัดท้าย"],
      ["บวก–ลบ", "ปัดตามตำแหน่งทศนิยมที่หยาบที่สุด", "คนละกฎกับคูณ–หาร"],
    ],
    traps: ["อ่านบิวเรตกลับทิศ", "ใช้อุปกรณ์แม่นยำผิดงาน", "ปัดเลขทุกบรรทัด", "เติมน้ำลงกรดเข้มข้น"],
    tutor: ["ให้ผู้เรียนอธิบายเหตุผลก่อนเลือกอุปกรณ์", "ใช้รหัส L-SIG / L-UNIT / L-SAFE ใน Error Log"],
  },
  {
    number: 2,
    title: "อะตอมและสมบัติของธาตุ",
    short: "ATOM & PERIODICITY",
    subtitle: "เชื่อมแบบจำลอง อิเล็กตรอน ตารางธาตุ แทรนซิชัน และนิวเคลียร์",
    pages: 26,
    questions: 32,
    worked: 3,
    concepts: 8,
    qPages: 6,
    solutionPages: 5,
    pool: "atom",
    lessonFiles: ["02-atomic-structure.md", "03-periodic-table.md"],
    sectionFilter: /แบบจำลอง|อนุภาค|ไอโซโทป|สเปกตรัม|โฟโต|เดอบรอยล์|ควอนตัม|อิเล็กตรอน|ออร์บิทัล|กัมมัน|หมู่|คาบ|ขนาดอะตอม|ไอออไนเซชัน|สัมพรรคภาพ|อิเล็กโทร|แทรนซิชัน/,
    images: [
      "ch02/atomic-models.svg",
      "ch02/nuclear-symbol-notation.svg",
      "ch02/bohr-levels.svg",
      "ch02/orbital-shapes.svg",
      "ch03/periodic-trends-arrows.svg",
      "ch03/atomic-ionic-radius.svg",
      "ch03/transition-metal-complex.svg",
      "ch02/half-life-decay-curve.svg",
    ],
    formulas: [
      ["อนุภาค", "$A=Z+N$", "ไอออนเปลี่ยนอิเล็กตรอน ไม่เปลี่ยน Z"],
      ["พลังงานโฟตอน", "$E=h\\nu=\\dfrac{hc}{\\lambda}$", "แปลง nm เป็น m"],
      ["เดอบรอยล์", "$\\lambda=\\dfrac{h}{mv}$", "มวลและความเร็วต้องเป็น SI"],
      ["ครึ่งชีวิต", "$N=N_0\\left(\\dfrac12\\right)^{t/t_{1/2}}$", "แยกคำว่าเหลือกับสลายไป"],
    ],
    traps: ["สับสน A กับ Z", "ใส่อิเล็กตรอน 4s ก่อน 3d เสมอแม้เป็นไอออน", "จำแนวโน้มโดยไม่ดูข้อยกเว้น", "นับจำนวนครึ่งชีวิตผิดหนึ่งช่วง"],
    tutor: ["ใช้แผนภาพออร์บิทัลให้ผู้เรียนวาดเอง", "ถามเหตุผลของแนวโน้มด้วยแรงดึงดูดสุทธิ ไม่รับคำตอบว่า ‘จำมา’"],
  },
  {
    number: 3,
    title: "พันธะเคมี",
    short: "CHEMICAL BONDING",
    subtitle: "จากอิเล็กตรอนเวเลนซ์สู่รูปร่าง ขั้ว แรงยึดเหนี่ยว และสมบัติ",
    pages: 28,
    questions: 34,
    worked: 3,
    concepts: 8,
    qPages: 7,
    solutionPages: 6,
    pool: "bond",
    lessonFiles: ["04-chemical-bonding.md"],
    sectionFilter: /ภาพรวม|ไอออนิก|ลิวอิส|ออกเตต|โคออร์ดิเนต|เรโซแนนซ์|ฟอร์มัล|ความยาวพันธะ|VSEPR|ไฮบริด|ขั้ว|แรงยึดเหนี่ยว|โลหะ|สมบัติ/,
    images: [
      "ch04/bond-type-spectrum-den.svg",
      "ch04/lewis-structure-steps.svg",
      "ch04/formal-charge-resonance.svg",
      "ch04/vsepr-shapes-reference-chart.svg",
      "ch04/dipole-vector-cancellation.svg",
      "ch04/imf-hierarchy-comparison.svg",
      "ch04/ionic-formula-crisscross.svg",
      "ch04/lattice-energy-coulomb-comparison.svg",
      "ch04/crystal-types-comparison-chart.svg",
    ],
    formulas: [
      ["ประจุฟอร์มัล", "$FC=V-N-\\dfrac{B}{2}$", "ผลรวม FC ต้องเท่าประจุรวม"],
      ["แรงคูลอมบ์", "$F\\propto\\dfrac{|q_1q_2|}{r^2}$", "ประจุมากและระยะสั้นให้แรงมาก"],
      ["พลังงานพันธะ", "$\\Delta H\\approx\\sum D_{broken}-\\sum D_{formed}$", "แตกพันธะใช้พลังงาน"],
      ["VSEPR", "นับกลุ่มอิเล็กตรอนรอบอะตอมกลาง", "พันธะหลายเท่านับเป็นหนึ่งกลุ่ม"],
    ],
    traps: ["เห็นพันธะมีขั้วแล้วสรุปว่าโมเลกุลมีขั้ว", "ลืมคู่อิเล็กตรอนโดดเดี่ยว", "วาดลิวอิสแล้วไม่ตรวจประจุรวม", "เรียงแรง IMF จากมวลเพียงอย่างเดียว"],
    tutor: ["ให้ผู้เรียนวาดเวกเตอร์ไดโพลก่อนสรุปขั้ว", "แยกคำถาม ‘พันธะอะไร’ ออกจาก ‘อนุภาคยึดกันด้วยแรงอะไร’"],
  },
  {
    number: 4,
    title: "โมลและสูตรเคมี",
    short: "MOLE & FORMULA",
    subtitle: "ใช้ mol เป็นจุดกลางของมวล อนุภาค องค์ประกอบ และสูตรสาร",
    pages: 20,
    questions: 22,
    worked: 2,
    concepts: 6,
    qPages: 4,
    solutionPages: 4,
    pool: "mole",
    lessonFiles: ["05-mole-stoichiometry.md"],
    sectionFilter: /โมลและเลข|มวลอะตอม|มวลโมเลกุล|ร้อยละโดยมวล|สูตรเอมพิริคัล|สูตรไฮเดรต/,
    images: [
      "ch05/mole-conversion-square.svg",
      "ch02/isotope-abundance-average.svg",
      "ch05/empirical-formula-steps.svg",
      "ch05/hydrate-heating-diagram.svg",
      "ch05/reverse-atomic-mass-diagram.svg",
      "ch05/mole-conversion-square.svg",
    ],
    formulas: [
      ["มวล–โมล", "$n=\\dfrac{m}{M}$", "กรัมต้องหารด้วย g/mol"],
      ["อนุภาค", "$N=nN_A$", "$N_A=6.02\\times10^{23}\\ \\mathrm{mol^{-1}}$"],
      ["มวลอะตอมเฉลี่ย", "$\\bar m=\\sum m_i f_i$", "สัดส่วนต้องรวมเป็น 1"],
      ["สูตรโมเลกุล", "$k=\\dfrac{M_{molecule}}{M_{empirical}}$", "k ต้องเป็นจำนวนเต็ม"],
    ],
    traps: ["เทียบกรัมข้ามสมการ", "ใช้ร้อยละเป็น 69.2 แทน 0.692", "ปัดอัตราส่วนเอมพิริคัลเร็วเกินไป", "ตอบสูตรโดยไม่ตรวจมวลโมล"],
    tutor: ["บังคับเขียนหน่วยในเส้นทาง factor-label", "ถามทุกครั้งว่า ‘ข้อมูลนี้เข้า mol ทางไหน’"],
  },
  {
    number: 5,
    title: "สารละลาย",
    short: "SOLUTIONS",
    subtitle: "หน่วยความเข้มข้น การเตรียม การเจือจาง การผสม และสมบัติคอลลิเกทีฟ",
    pages: 18,
    questions: 20,
    worked: 2,
    concepts: 5,
    qPages: 4,
    solutionPages: 3,
    pool: "solution",
    lessonFiles: ["07-solutions.md"],
    sectionFilter: /สารละลายคือ|กระบวนการละลาย|ปัจจัย|หน่วยความเข้มข้น|แปลงข้ามหน่วย|เตรียมสารละลาย|เจือจาง|คอลลิเกทีฟ|ออสโมติก/,
    images: [
      "ch05/molarity-from-mass-diagram.svg",
      "ch05/molarity-dilution-diagram.svg",
      "ch01/volumetric-glassware.svg",
      "ch04/ion-dipole-hydration.svg",
      "ch05/titration-mole-bridge-diagram.svg",
    ],
    formulas: [
      ["โมลาริตี", "$M=\\dfrac{n_{solute}}{V_{solution}(L)}$", "ปริมาตรเป็นสารละลาย ไม่ใช่น้ำ"],
      ["เจือจาง", "$M_1V_1=M_2V_2$", "ใช้เมื่อจำนวนโมลตัวถูกละลายคงเดิม"],
      ["โมแลลิตี", "$m=\\dfrac{n_{solute}}{kg_{solvent}}$", "ตัวส่วนเป็นมวลตัวทำละลาย"],
      ["ออสโมติก", "$\\pi=iMRT$", "ตรวจหน่วยอุณหภูมิเป็น K"],
    ],
    traps: ["ใช้ mL ใน M โดยไม่แปลง", "สับสนตัวทำละลายกับสารละลาย", "ใช้สูตรเจือจางในปฏิกิริยา", "ลืม van't Hoff factor"],
    tutor: ["ให้ผู้เรียนพูดขั้นตอนเตรียมสารละลายก่อนคำนวณ", "ใช้รหัส S-UNIT / S-DILUTE / S-PARTICLE"],
  },
  {
    number: 6,
    title: "ปริมาณสัมพันธ์",
    short: "STOICHIOMETRY",
    subtitle: "ดุลสมการ เข้า mol เทียบอัตราส่วน แล้วค่อยออกเป็นหน่วยคำตอบ",
    pages: 28,
    questions: 30,
    worked: 5,
    concepts: 9,
    qPages: 5,
    solutionPages: 5,
    pool: "stoich",
    lessonFiles: ["05-mole-stoichiometry.md"],
    sectionFilter: /ดุลสมการ|คำนวณจากสมการ|หลายขั้น|ย้อนกลับ|สารกำหนด|ผลได้ร้อยละ|ไทเทรต|ตกตะกอน/,
    images: [
      "ch05/equation-balancing-steps.svg",
      "ch05/titration-mole-bridge-diagram.svg",
      "ch05/limiting-reagent-percent-yield.svg",
      "ch05/multistep-reaction-chain.svg",
      "ch05/combustion-analysis-diagram.svg",
      "ch05/back-titration-diagram.svg",
      "ch05/alloy-simultaneous-equations.svg",
      "ch05/gas-volume-ratio-diagram.svg",
      "ch05/titration-mole-bridge-diagram.svg",
      "ch05/limiting-reagent-percent-yield.svg",
    ],
    formulas: [
      ["เส้นทางกลาง", "ข้อมูล $\\rightarrow$ mol $\\rightarrow$ อัตราส่วน $\\rightarrow$ คำตอบ", "สัมประสิทธิ์เทียบได้ในหน่วย mol"],
      ["สารกำหนดปริมาณ", "เทียบ $\\dfrac{n}{\\nu}$ ของสารตั้งต้น", "ค่าน้อยสุดหมดก่อน"],
      ["ผลได้ร้อยละ", "$\\%yield=\\dfrac{actual}{theoretical}\\times100$", "หน่วยบน–ล่างต้องตรงกัน"],
      ["ไทเทรต", "$\\dfrac{n_A}{\\nu_A}=\\dfrac{n_B}{\\nu_B}$", "เริ่มจากสมการดุล"],
    ],
    traps: ["สมการยังไม่ดุล", "เทียบมวลแทน mol", "เลือกสารกำหนดจากมวลน้อย", "ใช้ผลได้จริงย้อนเป็นสารตั้งต้นโดยไม่หารเปอร์เซ็นต์"],
    tutor: ["ไม่ให้ข้ามบรรทัด mol bridge", "แยกข้อผิดเป็น ST-EQ / ST-MOL / ST-RATIO / ST-OUT"],
  },
  {
    number: 7,
    title: "แก๊สและสมบัติของแก๊ส",
    short: "GASES",
    subtitle: "อ่าน P–V–T–n ให้ครบ เลือกกฎ และควบคุมหน่วยก่อนแทนค่า",
    pages: 22,
    questions: 25,
    worked: 3,
    concepts: 6,
    qPages: 5,
    solutionPages: 4,
    pool: "gas",
    lessonFiles: ["06-gases.md"],
    sectionFilter: /ตัวแปร|บารอมิเตอร์|แมนอมิเตอร์|หน่วยความดัน|บอยล์|ชาร์ล|เกย์|กฎรวม|อุดมคติ|ดอลตัน|เหนือน้ำ|แกรห์ม|จลน์|สโตอิจิโอเมตรี/,
    images: [
      "ch06/pressure-unit-conversion-chart.svg",
      "ch06/closed-end-manometer-reading.svg",
      "ch06/boyle-law-pv-graph.svg",
      "ch06/combined-gas-law-flowchart.svg",
      "ch06/ideal-gas-law-molar-mass-density.svg",
      "ch06/gas-collected-over-water.svg",
    ],
    formulas: [
      ["แก๊สอุดมคติ", "$PV=nRT$", "จับคู่หน่วย P กับค่า R"],
      ["กฎรวม", "$\\dfrac{P_1V_1}{T_1}=\\dfrac{P_2V_2}{T_2}$", "T ต้องเป็น kelvin"],
      ["ความดันย่อย", "$P_{total}=\\sum P_i$", "แก๊สเหนือน้ำต้องหัก $P_{H_2O}$"],
      ["การรั่วผ่าน", "$\\dfrac{r_1}{r_2}=\\sqrt{\\dfrac{M_2}{M_1}}$", "เบากว่าเร็วกว่า"],
    ],
    traps: ["ใช้ °C ตรง ๆ", "เลือก R ผิดหน่วย", "อ่านแมนอมิเตอร์ผิดด้าน", "ลืมหักไอน้ำ"],
    tutor: ["ให้ผู้เรียนวง P V T n ที่โจทย์ให้ก่อนเลือกสูตร", "ตรวจ sense check: บีบลงแล้ว P ต้องสูงขึ้นเมื่อ T คงที่"],
  },
  {
    number: 8,
    title: "อัตราการเกิดปฏิกิริยาเคมี",
    short: "CHEMICAL KINETICS",
    subtitle: "อ่านความชัน เชื่อมสัมประสิทธิ์ และอธิบายปัจจัยด้วยการชน",
    pages: 18,
    questions: 22,
    worked: 1,
    concepts: 4,
    qPages: 5,
    solutionPages: 4,
    pool: "kinetics",
    lessonFiles: [],
    sectionFilter: /.*/,
    images: [
      "assets/chem-pm-book/rate-concentration-graph.svg",
      "assets/chem-pm-book/collision-model.svg",
      "assets/chem-pm-book/activation-energy.svg",
      "assets/chem-pm-book/rate-concentration-graph.svg",
    ],
    formulas: [
      ["อัตราเฉลี่ย", "$rate=-\\dfrac{1}{\\nu_R}\\dfrac{\\Delta[R]}{\\Delta t}=\\dfrac{1}{\\nu_P}\\dfrac{\\Delta[P]}{\\Delta t}$", "สารตั้งต้นใส่เครื่องหมายลบ"],
      ["อัตราขณะหนึ่ง", "ความชันของเส้นสัมผัสกราฟ ณ เวลานั้น", "แยกจากความชันเส้นเชื่อมสองจุด"],
      ["การชนที่เกิดผล", "$E_{collision}\\ge E_a$ และแนวชนเหมาะสม", "การชนมากไม่เท่ากับเกิดผลทุกครั้ง"],
      ["ตัวเร่ง", "ให้เส้นทางใหม่ที่ $E_a$ ต่ำลง", "ไม่เปลี่ยน $\\Delta H$ และ $K$"],
    ],
    traps: ["ลืมเครื่องหมาย/สัมประสิทธิ์", "สับสนอัตราเฉลี่ยกับขณะหนึ่ง", "คิดว่าอุณหภูมิลด Ea", "คิดว่าตัวเร่งเพิ่มผลได้สมดุล"],
    tutor: ["ถามให้แยก ‘เร็วขึ้น’ กับ ‘ได้ผลิตภัณฑ์มากขึ้น’", "ให้ผู้เรียนอธิบายทุกปัจจัยด้วยความถี่และสัดส่วนการชนที่เกิดผล"],
  },
  {
    number: 9,
    title: "สมดุลเคมี",
    short: "CHEMICAL EQUILIBRIUM",
    subtitle: "เขียน K เทียบ Q ตั้ง ICE และทำนายการรบกวนอย่างมีเหตุผล",
    pages: 24,
    questions: 25,
    worked: 4,
    concepts: 7,
    qPages: 5,
    solutionPages: 4,
    pool: "equilibrium",
    lessonFiles: [],
    sectionFilter: /.*/,
    images: [
      "assets/chem-pm-book/equilibrium-concentration.svg",
      "assets/chem-pm-book/q-k-decision.svg",
      "assets/chem-pm-book/ice-table.svg",
      "assets/chem-pm-book/haber-process.svg",
      "assets/chem-pm-book/equilibrium-concentration.svg",
      "assets/chem-pm-book/q-k-decision.svg",
      "assets/chem-pm-book/ice-table.svg",
      "assets/chem-pm-book/haber-process.svg",
    ],
    formulas: [
      ["ค่าคงที่", "$K_c=\\dfrac{\\prod[P]^{\\nu}}{\\prod[R]^{\\nu}}$", "ไม่ใส่ของแข็งและของเหลวบริสุทธิ์"],
      ["ทิศทาง", "$Q<K$: ขวา · $Q>K$: ซ้าย · $Q=K$: สมดุล", "Q ใช้องค์ประกอบขณะนั้น"],
      ["แปลงสมการ", "กลับสมการ: $1/K$ · คูณ n: $K^n$", "บวกสมการ: คูณค่า K"],
      ["ICE", "Initial · Change · Equilibrium", "การเปลี่ยนแปลงต้องตามสัมประสิทธิ์"],
    ],
    traps: ["คิดว่าความเข้มข้นทุกตัวเท่ากันที่สมดุล", "ใส่ของแข็งใน K", "ใช้เลอชาเตอลิเยร์แทนการเทียบ Q แบบกำกวม", "คิดว่าตัวเร่งเปลี่ยน K"],
    tutor: ["ให้ผู้เรียนเขียนนิพจน์ก่อนแทนตัวเลข", "แยกผลต่อองค์ประกอบสมดุลออกจากผลต่ออัตราเข้าสู่สมดุล"],
  },
];

const FRONT_PAGES = 19;
const MIXED_PAGES = 12;
const MOCK_PAGES = 31;
const APPENDIX_PAGES = 8;
for (const chapter of CHAPTERS) {
  const practiceCount = chapter.questions - chapter.worked;
  chapter.qPages = Math.max(chapter.concepts, Math.ceil(practiceCount / 4));
  chapter.solutionPages = Math.ceil(practiceCount / 4);
  chapter.pages = 4 + chapter.concepts + chapter.worked + chapter.qPages + chapter.solutionPages;
}
const TOTAL_PAGES = FRONT_PAGES
  + CHAPTERS.reduce((sum, chapter) => sum + chapter.pages, 0)
  + MIXED_PAGES
  + (MOCK_PAGES * 2)
  + APPENDIX_PAGES;

function bookRanges() {
  let cursor = FRONT_PAGES + 1;
  const chapters = CHAPTERS.map((chapter) => {
    const range = { start: cursor, end: cursor + chapter.pages - 1 };
    cursor = range.end + 1;
    return [chapter.number, range];
  });
  const mixed = { start: cursor, end: cursor + MIXED_PAGES - 1 };
  cursor = mixed.end + 1;
  const mock1 = { start: cursor, end: cursor + MOCK_PAGES - 1 };
  cursor = mock1.end + 1;
  const mock2 = { start: cursor, end: cursor + MOCK_PAGES - 1 };
  cursor = mock2.end + 1;
  const appendix = { start: cursor, end: cursor + APPENDIX_PAGES - 1 };
  return { chapters: Object.fromEntries(chapters), mixed, mock1, mock2, appendix };
}

function readUtf8(file) {
  return fs.readFileSync(file, "utf8");
}

function sourceImage(relative) {
  if (!relative) return "";
  if (/^[A-Za-z]:[\\/]/.test(relative)) return pathToFileURL(relative).href;
  if (relative.startsWith("assets/")) return pathToFileURL(path.join(ROOT, relative)).href;
  return pathToFileURL(path.join(NEWPONS, "public", "images", relative)).href;
}

function extractImageFromQuestion(item) {
  if (item.image) return sourceImage(item.image);
  const match = String(item.explanation || "").match(/!\[[^\]]*\]\((\/images\/[^)]+)\)/);
  if (!match) return "";
  return sourceImage(match[1].replace(/^\/images\//, ""));
}

function mathProtect(text) {
  const replacements = [];
  let source = String(text || "");
  source = source.replace(/\$\$([\s\S]*?)\$\$/g, (_, expression) => {
    const html = katex.renderToString(expression.trim(), {
      throwOnError: false,
      displayMode: true,
      strict: false,
      trust: true,
    });
    const token = `@@KATEX${replacements.length}@@`;
    replacements.push(html);
    return token;
  });
  source = source.replace(/\$([^$\n]+?)\$/g, (_, expression) => {
    const html = katex.renderToString(expression.trim(), {
      throwOnError: false,
      displayMode: false,
      strict: false,
      trust: true,
    });
    const token = `@@KATEX${replacements.length}@@`;
    replacements.push(html);
    return token;
  });
  return { source, replacements };
}

function renderMarkdown(text) {
  const withoutRemoteImages = String(text || "")
    .replace(/!\[([^\]]*)\]\((\/images\/[^)]+)\)/g, (_, alt, imgPath) => {
      const src = sourceImage(imgPath.replace(/^\/images\//, ""));
      return `<img class="md-image" src="${src}" alt="${alt.replace(/"/g, "&quot;")}">`;
    });
  const protectedMath = mathProtect(withoutRemoteImages);
  let html = marked.parse(protectedMath.source, { gfm: true, breaks: false });
  protectedMath.replacements.forEach((replacement, index) => {
    html = html.replaceAll(`@@KATEX${index}@@`, replacement);
  });
  return html;
}

function renderInline(text) {
  const protectedMath = mathProtect(String(text || ""));
  let html = marked.parseInline(protectedMath.source, { gfm: true });
  protectedMath.replacements.forEach((replacement, index) => {
    html = html.replaceAll(`@@KATEX${index}@@`, replacement);
  });
  return html;
}

function stripImages(markdown) {
  return String(markdown || "").replace(/!\[[^\]]*\]\([^)]+\)\s*/g, "");
}

function formatSolutionMarkdown(source) {
  let value = String(source || "")
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, math) => `$$\n${math.trim()}\n$$`)
    .replace(/[ \t]+(?=\*\*(?:หลักคิด|วิธีคิด|ขั้นที่\s*\d+|คำนวณ|ตรวจสอบ|ข้อควรระวัง|ระวัง|ตัวลวง|ตอบ))/g, "\n\n")
    .replace(/\s*;\s*/g, "\n\n");
  if (String(source || "").length >= 140) {
    value = value
      .replace(/[ \t]+(?=(?:หลัง(?:ผสม|อัด|ปฏิกิริยา)|ที่สมดุล|จากนั้น|จึง(?:ได้|มี)|ดังนั้น|เพราะ|ตั้ง(?=\s*\$)|รากที่|ตรวจแล้ว|ความเข้มข้นที่(?:ตก|เหลือ)|คูณ\s|ตัวลวง(?=\s|:)))/g, "\n\n")
      .replace(/[ \t]+(?=ดังนั้น[^\n]{0,45}(?:=|\$))/g, "\n\n");
  }
  return value.replace(/\n{3,}/g, "\n\n").trim();
}

function stripMarkdown(markdown) {
  return stripImages(markdown)
    .replace(/\$\$?([\s\S]*?)\$\$?/g, "$1")
    .replace(/[*_`>#~-]/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateByParagraph(markdown, maxChars) {
  const blocks = String(markdown || "").split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const selected = [];
  let count = 0;
  for (const block of blocks) {
    const plain = stripMarkdown(block);
    if (!plain) continue;
    if (count > 0 && count + plain.length > maxChars) break;
    selected.push(block);
    count += plain.length;
  }
  return selected.join("\n\n");
}

function compactExplanation(item, maxChars = 430) {
  const source = formatSolutionMarkdown(stripImages(item.explanation || ""));
  const paragraphs = source.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const selected = [];
  let count = 0;
  for (const paragraph of paragraphs) {
    if (/ที่มาของตัวลวง|ระวัง:|ตัวลวง/.test(paragraph) && selected.length) continue;
    const plain = stripMarkdown(paragraph);
    if (!plain) continue;
    if (count > 0 && count + plain.length > maxChars) break;
    selected.push(paragraph);
    count += plain.length;
  }
  const correct = item.choices[item.correct_index];
  const hasAnswer = selected.some((paragraph) => /ตอบ/.test(paragraph));
  if (!hasAnswer) selected.push(`**ตอบ:** ${answerLetter(item.correct_index)}. ${correct}`);
  return selected.join("\n\n");
}

function misconceptionFrom(item) {
  const plain = stripMarkdown(item.explanation || "");
  const marker = plain.search(/ที่มาของตัวลวง|ระวัง|ผิดเพราะ|มักเกิด/);
  if (marker >= 0) {
    const excerpt = plain.slice(marker).split(/ตอบ:/)[0].trim();
    return excerpt.length > 210 ? `${excerpt.slice(0, 207)}…` : excerpt;
  }
  const wrong = item.choices.find((_, index) => index !== item.correct_index);
  return `ฟังเหตุผลของผู้เรียนที่เลือก “${stripMarkdown(wrong)}” แล้วระบุว่าพลาดที่หลักการ หน่วย หรือการอ่านโจทย์`;
}

function splitSections(markdown, level = 2) {
  const marker = level === 2 ? /^##\s+/ : /^###\s+/;
  const lines = String(markdown || "").split(/\r?\n/);
  const sections = [];
  let current = null;
  for (const line of lines) {
    if (marker.test(line)) {
      if (current) sections.push(current);
      current = { title: line.replace(marker, "").trim(), lines: [line] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) sections.push(current);
  return sections.map((section) => ({ title: section.title, markdown: section.lines.join("\n").trim() }));
}

function chapterCommon(number) {
  const source = readUtf8(COMMON_MD);
  const startPattern = new RegExp(`^# บทที่ ${number}\\s`, "m");
  const start = source.search(startPattern);
  if (start < 0) throw new Error(`Missing common chapter ${number}`);
  const rest = source.slice(start);
  const next = rest.slice(1).search(/^# บทที่ \d+\s/m);
  return next < 0 ? rest : rest.slice(0, next + 1);
}

function lessonSections(chapter) {
  const sections = [];
  for (const filename of chapter.lessonFiles) {
    const file = path.join(CONTENT, "lessons", filename);
    for (const section of splitSections(readUtf8(file), 2)) {
      if (chapter.sectionFilter.test(section.title)) sections.push(section);
    }
  }
  return sections;
}

function buildConceptUnits(chapter) {
  const common = splitSections(chapterCommon(chapter.number), 2)
    .filter((section) => !/ข้อควรระวัง/.test(section.title));
  const deep = lessonSections(chapter);
  const units = [];
  for (let index = 0; index < chapter.concepts; index += 1) {
    const base = common[index % Math.max(1, common.length)];
    const extra = deep.length ? deep[index % deep.length] : null;
    const baseText = base ? truncateByParagraph(base.markdown, 600) : "";
    const extraText = extra ? truncateByParagraph(extra.markdown, 700) : "";
    units.push({
      title: extra?.title || base?.title || chapter.title,
      kicker: base?.title && base.title !== extra?.title ? base.title : `แกนที่ ${index + 1}`,
      markdown: [baseText, extraText].filter(Boolean).join("\n\n"),
      image: sourceImage(chapter.images[index % chapter.images.length]),
    });
  }
  return units;
}

function loadQuestionFiles() {
  const dir = path.join(CONTENT, "questions");
  const result = [];
  for (const name of fs.readdirSync(dir).filter((entry) => entry.endsWith(".json")).sort()) {
    const items = JSON.parse(readUtf8(path.join(dir, name)));
    for (const item of items) {
      result.push({ ...item, source_file: name, image: extractImageFromQuestion(item) });
    }
  }
  return result;
}

function buildPools() {
  const all = loadQuestionFiles();
  const pools = {
    lab: [],
    atom: [],
    bond: [],
    mole: [],
    solution: [],
    stoich: [],
    gas: [],
    kinetics: buildKineticsQuestions().map((item) => ({ ...item, source_file: "generated-kinetics" })),
    equilibrium: buildEquilibriumQuestions().map((item) => ({ ...item, source_file: "generated-equilibrium" })),
  };
  const molePattern = /โมล อนุภาค|สูตรเอมพิริคัล|สูตรโมเลกุล|ไฮเดรต|มวลอะตอม|มวลโมเลกุล/;
  const reactionPattern = /ตกตะกอน|ไทเทรต|สมการไอออนิก|ปริมาณสัมพันธ์|สารกำหนด|ผลได้|ดุลสมการ|หลายขั้น|ย้อนกลับ/;
  for (const item of all) {
    const prefix = item.source_file.slice(0, 2);
    if (prefix === "01") pools.lab.push(item);
    else if (prefix === "02" || prefix === "03") pools.atom.push(item);
    else if (prefix === "04") pools.bond.push(item);
    else if (prefix === "05" && molePattern.test(item.subtopic || "")) pools.mole.push(item);
    else if (prefix === "05") pools.stoich.push(item);
    else if (prefix === "06") pools.gas.push(item);
    else if (prefix === "07" && reactionPattern.test(item.subtopic || "")) pools.stoich.push(item);
    else if (prefix === "07") pools.solution.push(item);
  }
  pools.stoich.push(...buildExtraStoichiometryQuestions().map((item) => ({ ...item, source_file: "generated-stoichiometry" })));
  for (const pool of Object.values(pools)) {
    pool.forEach((item, index) => {
      item.uid = `${item.source_file}:${index}:${item.stem}`;
      item.difficulty = Number(item.difficulty || 3);
      item.image = item.image ? (item.image.startsWith("file:") ? item.image : sourceImage(item.image)) : extractImageFromQuestion(item);
    });
  }
  return pools;
}

function balancedTake(pool, count, used, label) {
  const buckets = new Map([1, 2, 3, 4, 5].map((difficulty) => [
    difficulty,
    pool.filter((item) => item.difficulty === difficulty && !used.has(item.uid)),
  ]));
  const pattern = [2, 3, 1, 4, 3, 2, 5, 3, 4, 2];
  const selected = [];
  let cursor = 0;
  while (selected.length < count) {
    const target = pattern[cursor % pattern.length];
    cursor += 1;
    let item = buckets.get(target)?.shift();
    if (!item) {
      for (const distance of [1, 2, 3, 4]) {
        item = buckets.get(target - distance)?.shift() || buckets.get(target + distance)?.shift();
        if (item) break;
      }
    }
    if (!item) break;
    used.add(item.uid);
    selected.push(item);
  }
  if (selected.length !== count) {
    throw new Error(`Pool ${label} had ${selected.length}/${count} unused questions`);
  }
  return selected;
}

function allocateQuestions() {
  const pools = buildPools();
  const used = new Set();
  const chapterQuestions = {};
  for (const chapter of CHAPTERS) {
    chapterQuestions[chapter.number] = balancedTake(pools[chapter.pool], chapter.questions, used, `chapter-${chapter.number}`);
  }
  const diagnosticPlan = { lab: 2, atom: 3, bond: 2, mole: 2, solution: 2, stoich: 2, gas: 2, kinetics: 2, equilibrium: 3 };
  const mixedPlan = { lab: 1, atom: 2, bond: 2, mole: 1, solution: 2, stoich: 2, gas: 2, kinetics: 2, equilibrium: 2 };
  const mockPlan = { lab: 4, atom: 11, bond: 8, mole: 2, solution: 4, stoich: 7, gas: 7, kinetics: 8, equilibrium: 9 };
  const takePlan = (plan, name) => Object.entries(plan)
    .flatMap(([poolName, count]) => balancedTake(pools[poolName], count, used, `${name}-${poolName}`));
  const diagnostic = takePlan(diagnosticPlan, "diagnostic");
  const mixed = takePlan(mixedPlan, "mixed");
  const mock1 = takePlan(mockPlan, "mock1");
  const mock2 = takePlan(mockPlan, "mock2");
  const allAllocated = [
    ...Object.values(chapterQuestions).flat(),
    ...diagnostic,
    ...mixed,
    ...mock1,
    ...mock2,
  ];
  const uniqueStems = new Set(allAllocated.map((item) => item.stem));
  if (allAllocated.length !== 384 || uniqueStems.size !== 384) {
    throw new Error(`Question audit failed: total=${allAllocated.length}, unique=${uniqueStems.size}`);
  }
  const answerLetters = ["ก", "ข", "ค", "ง"];
  const validationIssues = [];
  for (const item of allAllocated) {
    if (!Array.isArray(item.choices) || item.choices.length !== 4) validationIssues.push(`${item.uid}: choices`);
    if (!Number.isInteger(item.correct_index) || item.correct_index < 0 || item.correct_index > 3) validationIssues.push(`${item.uid}: correct_index`);
    if (!String(item.explanation || "").trim()) validationIssues.push(`${item.uid}: explanation`);
    if (new Set((item.choices || []).map((choice) => stripMarkdown(choice))).size !== 4) validationIssues.push(`${item.uid}: duplicate choices`);
    const explicit = String(item.explanation || "").match(/\*{0,2}ตอบ\*{0,2}\s*:\s*(?:ข้อ\s*)?([กขคง])/);
    if (explicit && explicit[1] !== answerLetters[item.correct_index]) {
      validationIssues.push(`${item.uid}: explicit answer ${explicit[1]} != ${answerLetters[item.correct_index]}`);
    }
  }
  if (validationIssues.length) {
    throw new Error(`Question validation failed:\n${validationIssues.slice(0, 20).join("\n")}`);
  }
  return { chapterQuestions, diagnostic, mixed, mock1, mock2, allAllocated };
}

function chunks(items, size) {
  const result = [];
  for (let index = 0; index < items.length; index += size) result.push(items.slice(index, index + size));
  return result;
}

function distribute(items, pageCount) {
  const groups = Array.from({ length: pageCount }, () => []);
  items.forEach((item, index) => groups[index % pageCount].push(item));
  return groups;
}

function balancedGroups(items, pageCount) {
  const groups = [];
  let cursor = 0;
  for (let index = 0; index < pageCount; index += 1) {
    const remaining = items.length - cursor;
    const slots = pageCount - index;
    const take = Math.ceil(remaining / slots);
    groups.push(items.slice(cursor, cursor + take));
    cursor += take;
  }
  return groups;
}

function topicSortedPractice(items) {
  return [...items].sort((a, b) => {
    const aTopic = stripMarkdown(a.item.subtopic || a.item.topic || "ทบทวนทั้งบท");
    const bTopic = stripMarkdown(b.item.subtopic || b.item.topic || "ทบทวนทั้งบท");
    return aTopic.localeCompare(bTopic, "th") || a.number - b.number;
  });
}

function topicLabels(group) {
  return [...new Set(group.map(({ item }) => stripMarkdown(item.subtopic || item.topic || "ทบทวนทั้งบท")))];
}

function answerLetter(index) {
  return ["ก", "ข", "ค", "ง"][index] || "?";
}

const CSS = `
@font-face{font-family:ThaiBody;src:url("file:///C:/Windows/Fonts/tahoma.ttf") format("truetype");font-weight:400}
@font-face{font-family:ThaiBody;src:url("file:///C:/Windows/Fonts/tahomabd.ttf") format("truetype");font-weight:700}
@font-face{font-family:ThaiHead;src:url("file:///C:/Windows/Fonts/LeelawUI.ttf") format("truetype");font-weight:400}
@font-face{font-family:ThaiHead;src:url("file:///C:/Windows/Fonts/leelawdb.ttf") format("truetype");font-weight:700}
@page{size:A4;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#e2e5e6;color:#202B33;font-family:ThaiBody,Tahoma,sans-serif}
body{font-size:13.2px;line-height:1.52}
.sheet{position:relative;width:210mm;height:297mm;margin:0 auto 20px;padding:14mm 16mm 18mm;background:#FFFEFA;overflow:hidden;page-break-after:always}
.sheet:last-child{page-break-after:auto}
.running{height:11mm;display:flex;align-items:flex-end;justify-content:space-between;padding-bottom:3mm;border-bottom:2px solid #202B33}
.running b,.running span,.running small{display:block}.running b{font-family:ThaiHead;font-size:10px}.running small{color:#747B7F;font-size:6.5px;letter-spacing:.35px}.running>div:last-child{text-align:right}.running span{color:#C86543;font-family:Georgia,serif;font-size:12px;font-weight:700;letter-spacing:.5px}
.folio{position:absolute;left:16mm;right:16mm;bottom:6mm;display:flex;justify-content:space-between;align-items:center;padding-top:2mm;border-top:1px solid #C8CCCE;color:#747B7F;font-size:6.8px;letter-spacing:.2px}
.folio b{color:#202B33;font-family:Georgia,serif;font-size:9px}.page-body{height:240mm;padding-top:7mm;overflow:hidden}.page-body.with-rail{height:220mm}
.tutor-rail{position:absolute;left:16mm;right:16mm;bottom:17mm;height:17mm;padding:2.2mm 0 0;border-top:1.5px solid #C86543;color:#7A3D2A;font-size:9.2px;line-height:1.4}
.tutor-rail b{margin-right:2mm;color:#C86543;font-size:8.6px;letter-spacing:.6px}
body.student .tutor-copy{display:none}body.tutor .student-copy{display:none}
.student-copy{color:#A0A5A8}.tutor-copy{color:#5D443B}
h1,h2,h3,p{margin-top:0}h1,h2,h3{font-family:ThaiHead;line-height:1.16}h1{font-size:25px;margin-bottom:4mm}h2{font-size:17px;margin-bottom:3mm}h3{font-size:12.5px;margin-bottom:2mm}
p{margin-bottom:2.4mm}ul,ol{margin:2mm 0 3mm;padding-left:5mm}li{margin:1mm 0}
.kicker{margin:0 0 1.5mm;color:#C86543;font-size:9px;font-weight:700;letter-spacing:1px}.lead{font-size:14.8px;line-height:1.62;color:#3F4B52}.muted{color:#747B7F}.small{font-size:10.5px}.chem,.katex{font-family:"Cambria Math","Times New Roman",serif}.katex-display{margin:2.5mm 0}.katex{font-size:1.02em}
.rule-title{display:grid;grid-template-columns:26mm 1fr;gap:6mm;align-items:end;margin-bottom:7mm}.rule-title>strong{color:#C86543;font-family:Georgia,serif;font-size:35px;line-height:.9}.rule-title>div{padding-left:6mm;border-left:1px solid #202B33}.rule-title small{display:block;margin-bottom:1mm;color:#747B7F;font-size:7px;letter-spacing:.8px}.rule-title h1{margin:0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:9mm}.two.wide-left{grid-template-columns:1.15fr .85fr}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}
.editorial-list{margin:0;padding:0;list-style:none}.editorial-list li{display:grid;grid-template-columns:9mm 1fr;gap:2mm;padding:2.2mm 0;border-bottom:1px solid #D8DADD}.editorial-list b{color:#C86543;font-family:Georgia,serif;font-size:11px}
.science-figure{margin:3mm 0 4mm;padding:3mm 0;border-top:1px solid #202B33;border-bottom:1px solid #C8CCCE;text-align:center}.science-figure img{display:block;max-width:100%;max-height:92mm;margin:0 auto}.science-figure.compact img{max-height:65mm}.science-figure figcaption{margin-top:2mm;color:#747B7F;font-size:9px;text-align:left}
.note-column{padding-left:6mm;border-left:1px solid #C8CCCE}.note-column h3{color:#C86543}.note-column p,.note-column li{font-size:11.3px}
.formula-ledger{border-top:2px solid #202B33}.formula-row{display:grid;grid-template-columns:36mm 64mm 1fr;gap:4mm;align-items:start;padding:4mm 0;border-bottom:1px solid #C8CCCE}.formula-row b{color:#C86543}.formula-row .math{font-family:"Cambria Math","Times New Roman",serif;font-size:14px}.formula-row span:last-child{color:#626B70;font-size:10.2px}
.trap-list{display:grid;grid-template-columns:1fr 1fr;gap:0 8mm;margin-top:5mm;border-top:1px solid #202B33}.trap-list div{padding:3mm 0;border-bottom:1px solid #D6D8DA}.trap-list b{color:#C86543;margin-right:2mm}
.question{break-inside:avoid;padding:2.7mm 0 2.3mm;border-bottom:1px solid #C8CCCE}.question:last-child{border-bottom:0}.question-head{display:flex;align-items:baseline;justify-content:space-between;gap:3mm;margin-bottom:1mm}.question-head b{color:#C86543;font-family:Georgia,serif;font-size:12px}.question-head span{color:#8B9093;font-size:8.5px;letter-spacing:.4px}.question p{margin:0 0 1.8mm;font-size:12.4px;line-height:1.52}.choices{display:grid;grid-template-columns:1fr 1fr;gap:1mm 7mm;font-size:11.3px}.choice{display:grid;grid-template-columns:5mm 1fr;gap:1mm;padding-bottom:.7mm;border-bottom:1px dotted #C6C9CB}.choice i{font-style:normal;color:#C86543}
.practice-page .page-body{padding-top:5mm}.practice-page h1{font-size:22px;margin-bottom:1mm}.practice-page .deck{margin-bottom:2mm;color:#747B7F;font-size:10.5px}.practice-page .question{padding:3mm 0}.practice-page .question p{font-size:12.2px;line-height:1.5}.practice-page .choices{font-size:11.2px}.practice-space{margin-top:4mm;padding-top:2mm;border-top:1px solid #D8DADD;color:#8D9498;font-size:9.5px;letter-spacing:.3px}
.worked-layout{display:grid;grid-template-columns:38mm 1fr;gap:8mm}.worked-side{padding-right:6mm;border-right:1px solid #202B33}.worked-side b{display:block;margin-bottom:2mm;color:#C86543;font-size:9px}.worked-side dl{margin:0}.worked-side dt{margin-top:3mm;color:#747B7F;font-size:8.5px;font-weight:700}.worked-side dd{margin:0;padding-bottom:2mm;border-bottom:1px solid #D1D4D5;font-size:10px}.worked-main .question{padding-top:0;border:0}.worked-main .question p{font-size:13px}.worked-main .choices{display:none}.worked-main .solution-text{padding-top:3mm;border-top:1px solid #202B33;font-size:10.2px}.worked-main .solution-text p{margin-bottom:1.8mm}.worked-main .solution-text .md-image{display:none}.worked-main .science-figure img{max-height:60mm}.worked-extension{margin-top:6mm;padding-top:4mm;border-top:2px solid #202B33}.worked-extension h3{color:#C86543}.worked-extension ol{display:grid;grid-template-columns:1fr 1fr;gap:2mm 8mm;margin:2mm 0 4mm;padding:0;list-style:none;counter-reset:wx}.worked-extension li{counter-increment:wx;display:grid;grid-template-columns:7mm 1fr;gap:2mm;padding:2mm 0;border-bottom:1px solid #D2D5D6}.worked-extension li:before{content:counter(wx,decimal-leading-zero);color:#C86543;font-family:Georgia,serif;font-weight:700}.worked-extension p{font-size:9.5px;color:#5E676C}
.solution-page h1{font-size:22px;margin-bottom:1mm}.solution-grid{display:grid;grid-template-columns:1fr 1fr;column-gap:9mm;row-gap:0}.solution-item{min-height:86mm;padding:3mm 0 2.5mm;border-bottom:1px solid #C8CCCE;overflow:hidden}.solution-item h3{display:flex;justify-content:space-between;margin-bottom:1.5mm;font-size:11.5px}.solution-item h3 b{color:#C86543;font-family:Georgia,serif}.solution-item h3 span{color:#202B33}.solution-item .solution-text{font-size:10px;line-height:1.44}.solution-item .solution-text p{margin-bottom:1.2mm}.solution-item .solution-text .katex-display{margin:1.2mm 0}.solution-item .solution-text .katex{font-size:.98em}.dense-solutions .solution-item{min-height:57mm}.dense-solutions .solution-item .solution-text{font-size:9.2px}
.chapter-opener .page-body{padding-top:11mm}.chapter-opener .chapter-no{color:#C86543;font-family:Georgia,serif;font-size:82px;font-weight:700;line-height:.76}.chapter-opener h1{max-width:150mm;margin:6mm 0 3mm;font-size:31px}.chapter-opener .lead{max-width:145mm}.chapter-opener .opener-grid{display:grid;grid-template-columns:1fr 80mm;gap:10mm;margin-top:9mm}.chapter-opener .science-figure{margin:0}.chapter-opener .science-figure img{max-height:85mm}
.concept-map{display:grid;grid-template-columns:45mm 1fr;gap:9mm}.concept-map aside{padding-right:7mm;border-right:1px solid #202B33}.concept-map aside b{color:#C86543;font-family:Georgia,serif;font-size:29px}.concept-map aside p{color:#747B7F;font-size:10px}.concept-map ol{margin:0;padding:0;list-style:none;counter-reset:map}.concept-map li{counter-increment:map;display:grid;grid-template-columns:9mm 1fr;padding:2.6mm 0;border-bottom:1px solid #D1D4D5}.concept-map li:before{content:counter(map,decimal-leading-zero);color:#C86543;font-family:Georgia,serif;font-weight:700}
.concept-page .page-body{padding-top:5mm}.concept-page h1{font-size:23px;margin-bottom:1mm}.concept-grid{display:grid;grid-template-columns:1.12fr .88fr;gap:8mm}.concept-copy{font-size:12.2px;line-height:1.57}.concept-copy h2{margin:3mm 0 1.5mm;padding-top:2mm;border-top:1px solid #202B33;font-size:14.5px}.concept-copy h3{font-size:12.5px}.concept-copy p{margin-bottom:2mm}.concept-copy table{width:100%;border-collapse:collapse;font-size:10px}.concept-copy th,.concept-copy td{padding:1.7mm;border-bottom:1px solid #D3D5D7;text-align:left}.concept-copy blockquote{margin:2mm 0;padding-left:3mm;border-left:1.5mm solid #C86543;color:#5E6569}.concept-copy .md-image{display:none}
.error-log{width:100%;border-collapse:collapse;border-top:2px solid #202B33;font-size:9.5px}.error-log th,.error-log td{padding:2.4mm 2mm;border-bottom:1px solid #C8CCCE;text-align:left;vertical-align:top}.error-log th{color:#C86543}.error-log tr.example td{background:#F4F1E8}.repair-cycle{display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;margin:6mm 0}.repair-cycle div{padding-top:3mm;border-top:2px solid #202B33}.repair-cycle b{display:block;color:#C86543;font-family:Georgia,serif;font-size:16px}.repair-cycle span{font-size:10px}
.cover{padding:0;background:#FFFEFA}.cover .cover-bar{position:absolute;left:0;top:0;bottom:0;width:17mm;background:#202B33}.cover-main{position:absolute;left:34mm;right:24mm;top:29mm}.cover-brand{padding-bottom:4mm;border-bottom:2px solid #202B33;font-family:ThaiHead;font-size:12px}.cover-brand span{float:right;color:#C86543;font-family:Georgia,serif;font-size:13px}.cover h1{margin:23mm 0 5mm;font-size:25px}.cover h1 strong{display:block;margin-top:3mm;font-size:44px;line-height:1.03}.cover .sub{max-width:125mm;font-size:14px;line-height:1.55;color:#555E63}.cover .science-figure{position:absolute;left:34mm;right:24mm;bottom:55mm;height:72mm;margin:0}.cover .science-figure img{height:66mm;opacity:.92}.cover-bottom{position:absolute;left:34mm;right:24mm;bottom:18mm;display:flex;justify-content:space-between;padding-top:4mm;border-top:1px solid #202B33;color:#747B7F;font-size:8px}
.toc-list{margin:0;padding:0;list-style:none}.toc-list li{display:grid;grid-template-columns:13mm 1fr 18mm;gap:3mm;align-items:baseline;padding:3mm 0;border-bottom:1px solid #C8CCCE}.toc-list b{color:#C86543;font-family:Georgia,serif;font-size:16px}.toc-list strong{font-family:ThaiHead;font-size:13px}.toc-list small{display:block;color:#747B7F;font-size:9px}.toc-list span{text-align:right;font-family:Georgia,serif}
.plan-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:5mm}.plan-week{padding-top:3mm;border-top:2px solid #202B33}.plan-week b{display:block;color:#C86543;font-family:Georgia,serif;font-size:18px}.plan-week h3{font-size:12px}.plan-week li{font-size:10px}
.score-line{display:grid;grid-template-columns:28mm 1fr;gap:4mm;padding:3mm 0;border-bottom:1px solid #C8CCCE}.score-line b{color:#C86543}.score-line span{font-size:10px}
.mock-title{display:grid;grid-template-columns:28mm 1fr;gap:7mm;align-items:end;margin:6mm 0}.mock-title b{color:#C86543;font-family:Georgia,serif;font-size:35px}.mock-title h1{margin:0}.answer-sheet{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm 8mm;margin-top:5mm}.answer-cell{display:grid;grid-template-columns:9mm repeat(4,1fr);gap:1mm;align-items:center;padding:1mm 0;border-bottom:1px solid #D6D8DA}.answer-cell b{color:#C86543}.bubble{width:4mm;height:4mm;border:1px solid #747B7F;border-radius:50%;display:inline-block}
@media screen{body{padding:24px 0 50px}.sheet{box-shadow:0 14px 38px #203b4d22}}@media print{body{background:#fff}.sheet{margin:0;box-shadow:none}}
`;

function pageShell(mode, pageNo, context, body, className = "", rail = "") {
  const edition = mode === "tutor" ? "ฉบับติวเตอร์" : "ฉบับนักเรียน";
  return `<section class="sheet ${className}">
    <header class="running">
      <div><b>CHEM P'M</b><small>เคมี สอวน. ค่าย 1 · ปีการศึกษา 2569</small></div>
      <div><small>${context}</small><span>${edition}</span></div>
    </header>
    <main class="page-body ${rail ? "with-rail" : ""}">${body}</main>
    ${rail ? `<aside class="tutor-rail"><div class="student-copy"><b>NOTE</b>เขียนสิ่งที่ต้องจำหรือเหตุผลที่ยังไม่แน่ใจ 1 ประโยค</div><div class="tutor-copy"><b>TEACH</b>${rail}</div></aside>` : ""}
    <footer class="folio"><span>CHEM P'M · ORIGINAL PRACTICE · PRINT-FIRST EDITION</span><b>${pageNo}</b></footer>
  </section>`;
}

function coverPage(mode) {
  return `<section class="sheet cover">
    <div class="cover-bar"></div>
    <div class="cover-main">
      <div class="cover-brand">CHEM P'M <span>2569</span></div>
      <h1>หนังสือเตรียมสอบคัดเลือก<strong>สอวน. เคมี ค่าย 1</strong></h1>
      <p class="sub">สรุปเข้มแบบอ่านเป็นระบบ · โจทย์แต่งใหม่ 384 ข้อ · แบบวินิจฉัย ชุดผสม และข้อสอบจำลอง 2 ชุด พร้อมเฉลยตรวจทางคิด</p>
    </div>
    <figure class="science-figure"><img src="${sourceImage("ch04/vsepr-shapes-reference-chart.svg")}" alt="แผนภาพรูปร่างโมเลกุล VSEPR"></figure>
    <div class="cover-bottom"><span>ยึดขอบเขตการสอบปีการศึกษา 2569</span><span>${mode === "tutor" ? "ฉบับติวเตอร์" : "ฉบับนักเรียน"}</span></div>
  </section>`;
}

function questionBlock(item, number, compact = false) {
  return `<article class="question">
    <div class="question-head"><b>${number}</b><span>ระดับ ${"●".repeat(Math.min(5, item.difficulty))}</span></div>
    <p>${renderInline(item.stem)}</p>
    <div class="choices">${item.choices.map((choice, index) => `<div class="choice"><i>${answerLetter(index)}.</i><span>${renderInline(choice)}</span></div>`).join("")}</div>
  </article>`;
}

function figure(image, caption, compact = false) {
  if (!image) return "";
  return `<figure class="science-figure ${compact ? "compact" : ""}"><img src="${image}" alt="${caption.replace(/"/g, "&quot;")}"><figcaption>${caption}</figcaption></figure>`;
}

function renderFrontMatter(mode, allocation, pushPage) {
  const before = pushPage.count();
  const ranges = bookRanges();
  pushPage(coverPage(mode), true);

  pushPage(pageShell(mode, 2, "ข้อมูลหนังสือ", `
    <div class="rule-title"><strong>00</strong><div><small>BOOK NOTE</small><h1>หนังสือเล่มนี้สร้างมาเพื่อ “เรียนแล้วแก้ข้อผิดได้”</h1></div></div>
    <div class="two wide-left">
      <section>
        <p class="lead">เนื้อหาจัดตามขอบเขตการสอบคัดเลือกค่าย 1 ปีการศึกษา 2569 และใช้ข้อสอบย้อนหลังเพียงเพื่อวิเคราะห์ทักษะกับระดับความยาก</p>
        <h2>สิ่งที่อยู่ในเล่ม</h2>
        <ul class="editorial-list">
          <li><b>01</b><span>สรุปแกนคิด 9 บท พร้อมภาพที่ใช้อธิบายหลักการ</span></li>
          <li><b>02</b><span>โจทย์แต่งใหม่ 384 ข้อ ไม่คัดหน้าโจทย์เก่ามาพิมพ์ซ้ำ</span></li>
          <li><b>03</b><span>เฉลยท้ายบทที่ตรวจสูตร หน่วย ประจุ และความสมเหตุสมผล</span></li>
          <li><b>04</b><span>Error Log แบบระบุสาเหตุ หลักฐาน วิธีซ่อม และวันสอบซ้ำ</span></li>
        </ul>
      </section>
      <aside class="note-column">
        <h3>ลิขสิทธิ์และการใช้งาน</h3>
        <p>ต้นฉบับสรุป โจทย์ และภาพที่วาดใหม่จัดทำสำหรับ CHEM P'M ส่วนภาพเวกเตอร์จากคลังงานภายใน <b>newpons</b> ใช้เป็นส่วนหนึ่งของโครงการเดียวกัน</p>
        <p>ไม่รวมไฟล์ข้อสอบย้อนหลังฉบับเต็ม และไม่พิมพ์ “แนวข้อสอบ” จาก PDF ขอบเขตมาเป็นเนื้อหาแทนบทเรียน</p>
        <h3>รุ่นเอกสาร</h3>
        <p>Production draft · ${TOTAL_PAGES} หน้า · Student/Tutor pagination matched</p>
      </aside>
    </div>
  `, "front-page"));

  const toc1 = CHAPTERS.slice(0, 5).map((chapter) => {
    const { start, end } = ranges.chapters[chapter.number];
    return `<li><b>${String(chapter.number).padStart(2, "0")}</b><div><strong>${chapter.title}</strong><small>${chapter.subtitle}</small></div><span>${start}–${end}</span></li>`;
  }).join("");
  pushPage(pageShell(mode, 3, "สารบัญ", `
    <div class="rule-title"><strong>01</strong><div><small>CONTENTS</small><h1>สารบัญ · ส่วนที่หนึ่ง</h1></div></div>
    <ol class="toc-list">${toc1}</ol>
    ${figure(sourceImage("ch05/mole-conversion-square.svg"), "ภาพแกนกลางของหนังสือ: ข้อมูลทุกชนิดต้องเชื่อมผ่าน mol อย่างมีหน่วย", true)}
  `, "front-page"));

  const toc2 = CHAPTERS.slice(5).map((chapter) => {
    const { start, end } = ranges.chapters[chapter.number];
    return `<li><b>${String(chapter.number).padStart(2, "0")}</b><div><strong>${chapter.title}</strong><small>${chapter.subtitle}</small></div><span>${start}–${end}</span></li>`;
  }).join("");
  pushPage(pageShell(mode, 4, "สารบัญ", `
    <div class="rule-title"><strong>02</strong><div><small>CONTENTS</small><h1>สารบัญ · ส่วนที่สอง</h1></div></div>
    <ol class="toc-list">${toc2}</ol>
    <ol class="toc-list" style="margin-top:7mm">
      <li><b>M</b><div><strong>ชุดฝึกผสมทักษะ</strong><small>16 ข้อ · ถอดรหัสก่อนเลือกสูตร</small></div><span>${ranges.mixed.start}–${ranges.mixed.end}</span></li>
      <li><b>01</b><div><strong>ข้อสอบจำลองชุดที่ 1</strong><small>60 ข้อ พร้อมเฉลยย่อ</small></div><span>${ranges.mock1.start}–${ranges.mock1.end}</span></li>
      <li><b>02</b><div><strong>ข้อสอบจำลองชุดที่ 2</strong><small>60 ข้อ พร้อมเฉลยย่อ</small></div><span>${ranges.mock2.start}–${ranges.mock2.end}</span></li>
      <li><b>A</b><div><strong>ภาคผนวก</strong><small>สูตร หน่วย ตารางช่วยจำ และกระดาษคำตอบ</small></div><span>${ranges.appendix.start}–${ranges.appendix.end}</span></li>
    </ol>
  `, "front-page"));

  pushPage(pageShell(mode, 5, "วิธีใช้หนังสือ", `
    <div class="rule-title"><strong>03</strong><div><small>HOW TO USE</small><h1>ใช้เล่มนี้ 3 รอบ แล้วข้อผิดต้องลดลง</h1></div></div>
    <div class="three">
      <section><p class="kicker">ROUND 1</p><h2>รู้โครง</h2><p>อ่านหน้าเปิดบท แผนที่แนวคิด และสูตรกลาง อย่าเพิ่งจำข้อย่อยทั้งหมด</p><ul><li>วงคำที่ไม่เข้าใจ</li><li>สรุปหนึ่งประโยคต่อหน้า</li><li>ดูภาพแล้วอธิบายด้วยคำตนเอง</li></ul></section>
      <section><p class="kicker">ROUND 2</p><h2>ทำเป็นระบบ</h2><p>ปิดเฉลย ทำโจทย์ท้ายบท และเขียนเหตุผลของคำตอบก่อนตรวจ</p><ul><li>ระบุข้อมูลและหน่วย</li><li>เลือกหลักการก่อนแทนค่า</li><li>ตรวจคำตอบกับ sense check</li></ul></section>
      <section><p class="kicker">ROUND 3</p><h2>จับเวลาและซ่อม</h2><p>ทำชุดผสมกับ mock แล้วใช้ Error Log บอก “แผลหลัก” ที่ทำให้เสียคะแนน</p><ul><li>ซ่อมด้วยโจทย์ใกล้เคียง 2 ข้อ</li><li>สอบซ้ำหลัง 2–3 วัน</li><li>ปิดแผลเมื่ออธิบายได้โดยไม่ดู</li></ul></section>
    </div>
    <div class="repair-cycle">
      <div><b>01</b><span>ระบุข้อที่ผิด</span></div><div><b>02</b><span>ชี้สาเหตุจากหลักฐาน</span></div><div><b>03</b><span>เลือกงานซ่อมจุดเดียว</span></div><div><b>04</b><span>สอบซ้ำและบันทึกผล</span></div>
    </div>
    <p class="lead">ห้ามเขียนเพียง “ไม่รอบคอบ” เพราะไม่บอกว่าต้องฝึกอะไร ให้เขียนเป็นรหัส เช่น <b>ST-RATIO</b> เทียบสัมประสิทธิ์ผิด หรือ <b>G-KELVIN</b> ใช้ °C ในกฎแก๊ส</p>
  `, "front-page", "เริ่มคาบด้วยแบบวินิจฉัย แล้วจัดกลุ่มตามรหัสข้อผิด ไม่จัดกลุ่มจากคะแนนรวมเพียงอย่างเดียว"));

  pushPage(pageShell(mode, 6, "แผน 30 วัน", `
    <div class="rule-title"><strong>04</strong><div><small>30-DAY PLAN</small><h1>แผนระยะสั้นก่อนสอบ 30 สิงหาคม</h1></div></div>
    <div class="plan-grid">
      <section class="plan-week"><b>W1</b><h3>โครงสร้างสาร</h3><ul><li>แล็บและเลขนัยสำคัญ</li><li>อะตอม–ตารางธาตุ</li><li>พันธะและรูปร่าง</li><li>ปลายสัปดาห์ทำชุด 25 ข้อ</li></ul></section>
      <section class="plan-week"><b>W2</b><h3>แกนคำนวณ</h3><ul><li>โมลและสูตรสาร</li><li>สารละลาย</li><li>ปริมาณสัมพันธ์</li><li>บันทึกแผลเรื่องหน่วยทุกวัน</li></ul></section>
      <section class="plan-week"><b>W3</b><h3>ระบบพลวัต</h3><ul><li>แก๊ส</li><li>อัตราปฏิกิริยา</li><li>สมดุล</li><li>ชุดผสม 2 รอบแบบจับเวลา</li></ul></section>
      <section class="plan-week"><b>W4</b><h3>สอบจำลอง</h3><ul><li>Mock 1 แล้วซ่อม 48 ชั่วโมง</li><li>Mock 2 เสมือนวันจริง</li><li>ทวนสูตรจากข้อผิด</li><li>พักและจัดอุปกรณ์ก่อนสอบ</li></ul></section>
    </div>
    <h2 style="margin-top:9mm">จังหวะรายวัน 90 นาที</h2>
    <div class="formula-ledger">
      <div class="formula-row"><b>20 นาที</b><span class="math">RECALL</span><span>ทวนจากความจำ ไม่เปิดหนังสือก่อน</span></div>
      <div class="formula-row"><b>30 นาที</b><span class="math">CONCEPT</span><span>อ่านสรุปและอธิบายรูป</span></div>
      <div class="formula-row"><b>30 นาที</b><span class="math">PRACTICE</span><span>ทำโจทย์ 6–10 ข้อแบบมีหลักฐาน</span></div>
      <div class="formula-row"><b>10 นาที</b><span class="math">REPAIR</span><span>บันทึก Error Log และกำหนดวันสอบซ้ำ</span></div>
    </div>
  `, "front-page", "ปรับจำนวนข้อ แต่คงวงจร recall–concept–practice–repair ให้ครบทุกครั้ง"));

  pushPage(pageShell(mode, 7, "แผนที่ทักษะ", `
    <div class="rule-title"><strong>05</strong><div><small>SKILL MAP</small><h1>ก่อนเลือกสูตร ให้รู้ว่าข้อนี้ถามทักษะอะไร</h1></div></div>
    <div class="two">
      <ol class="editorial-list">${CHAPTERS.slice(0, 5).map((chapter) => `<li><b>${String(chapter.number).padStart(2, "0")}</b><span><strong>${chapter.title}</strong><br><small>${chapter.traps.slice(0, 2).join(" · ")}</small></span></li>`).join("")}</ol>
      <ol class="editorial-list">${CHAPTERS.slice(5).map((chapter) => `<li><b>${String(chapter.number).padStart(2, "0")}</b><span><strong>${chapter.title}</strong><br><small>${chapter.traps.slice(0, 2).join(" · ")}</small></span></li>`).join("")}</ol>
    </div>
    ${figure(sourceImage("ch03/periodic-trends-arrows.svg"), "ตัวอย่างภาพสรุปที่ต้องอ่านเป็นเหตุผล ไม่ใช่จำทิศลูกศรโดยไม่เข้าใจแรงดึงดูด", true)}
  `, "front-page"));

  pushPage(pageShell(mode, 8, "แบบวินิจฉัย", `
    <div class="rule-title"><strong>D</strong><div><small>DIAGNOSTIC · 20 QUESTIONS</small><h1>ทำก่อนอ่าน เพื่อรู้ว่าควรเริ่มซ่อมตรงไหน</h1></div></div>
    <div class="two wide-left">
      <section><p class="lead">เวลา 30 นาที ไม่เปิดสูตร และเขียนเครื่องหมาย ? ไว้หน้าข้อที่ตอบจากการเดา แม้ตอบถูกก็ยังนับเป็นจุดที่ต้องทวน</p>
      <h2>กติกา</h2><ol><li>ทำต่อเนื่อง 20 ข้อ</li><li>วงหน่วยและคำสั่งสำคัญ</li><li>ตรวจจากเฉลยหน้า 14–18</li><li>รวมคะแนนแยกตามบท ไม่ดูคะแนนรวมอย่างเดียว</li></ol></section>
      <aside class="note-column"><h3>ช่องบันทึก</h3><p>เริ่มเวลา ______</p><p>จบเวลา ______</p><p>ข้อที่เดา __________________</p><p>ข้อที่ใช้เวลานาน ___________</p><h3>เป้าหมาย</h3><p>เลือกเพียง 2 บทแรกที่จะซ่อมใน 7 วันแรก</p></aside>
    </div>
    ${figure(sourceImage("ch01/experiment-variables.svg"), "การวินิจฉัยที่ดีแยกตัวแปร: ความรู้ วิธีคิด การคำนวณ และการอ่านโจทย์", true)}
  `, "front-page", "ระหว่างตรวจ ให้ถามเหตุผลของข้อที่ตอบถูกแบบเดา เพราะยังเป็นความเสี่ยง"));

  chunks(allocation.diagnostic, 4).forEach((group, index) => {
    const start = index * 4 + 1;
    pushPage(pageShell(mode, 9 + index, "แบบวินิจฉัย", `
      <h1>แบบวินิจฉัย · ข้อ ${start}–${start + group.length - 1}</h1>
      <p class="deck">เลือกคำตอบที่ดีที่สุดเพียงข้อเดียว · ทำเครื่องหมาย ? ถ้าไม่มั่นใจ</p>
      ${group.map((item, offset) => questionBlock(item, start + offset)).join("")}
    `, "practice-page"));
  });

  const diagnosticSolutions = chunks(allocation.diagnostic.map((item, index) => ({ item, number: index + 1 })), 4);
  diagnosticSolutions.forEach((group, index) => {
    pushPage(pageShell(mode, 13 + index, "เฉลยแบบวินิจฉัย", `
      <h1>เฉลยแบบวินิจฉัย · ชุด ${index + 1}</h1>
      <div class="solution-grid">${group.map(({ item, number }) => `<article class="solution-item"><h3><b>${number}</b><span>${answerLetter(item.correct_index)}. ${renderInline(item.choices[item.correct_index])}</span></h3><div class="solution-text">${renderMarkdown(compactExplanation(item, 360))}</div></article>`).join("")}</div>
    `, "solution-page", `ข้อที่ผู้เรียนตอบผิดซ้ำให้ผูกกับบท ${group.map(({ item }) => item.topic).filter((value, idx, arr) => arr.indexOf(value) === idx).join(" / ")}`));
  });

  pushPage(pageShell(mode, 16, "วิเคราะห์ผลวินิจฉัย", `
    <div class="rule-title"><strong>06</strong><div><small>DIAGNOSTIC REVIEW</small><h1>คะแนนรวมบอกน้อยกว่ารูปแบบข้อผิด</h1></div></div>
    ${CHAPTERS.map((chapter) => `<div class="score-line"><b>บท ${chapter.number}</b><span>ถูก ____ / ทำแบบเดา ____ / รหัสข้อผิดหลัก __________________ / วันสอบซ้ำ __________</span></div>`).join("")}
    <div class="two" style="margin-top:7mm">
      <section><h2>เริ่มซ่อมก่อน</h2><p>บท ______ เพราะ ____________________________________________</p><p>บท ______ เพราะ ____________________________________________</p></section>
      <section class="note-column"><h3>เกณฑ์ผ่านรอบซ่อม</h3><p>ทำโจทย์ใหม่ 5 ข้อ ถูกอย่างน้อย 4 ข้อ และอธิบายเหตุผลได้โดยไม่เปิดเฉลย</p></section>
    </div>
  `, "front-page", "ใช้คะแนนแยกบท + รหัสข้อผิด + ความมั่นใจ เพื่อแบ่งกลุ่มสอน"));
  if (pushPage.count() - before !== FRONT_PAGES) throw new Error("Front matter page count mismatch");
}

function workedExtension(chapter, item) {
  if (stripMarkdown(item.explanation || "").length >= 700) return "";
  const guides = {
    1: ["อ่านสัญลักษณ์หรือชนิดอุปกรณ์", "จับคู่ความเสี่ยงกับการปฏิบัติ", "ตัดตัวเลือกที่เพิ่มความเสี่ยง", "ตรวจว่าคำตอบใช้ได้จริงในห้องแล็บ"],
    2: ["ระบุ A, Z, ประจุ หรือระดับพลังงาน", "เขียนความสัมพันธ์ก่อนแทนค่า", "ตรวจการจัดเรียงอิเล็กตรอน/แนวโน้ม", "เทียบคำตอบกับตำแหน่งในตารางธาตุ"],
    3: ["นับอิเล็กตรอนเวเลนซ์", "วาดลิวอิสและตรวจประจุรวม", "ใช้ VSEPR/เวกเตอร์ไดโพล", "เชื่อมโครงสร้างกับสมบัติ"],
    4: ["แปลงข้อมูลเข้า mol", "รักษาหน่วยใน factor-label", "หาอัตราส่วนจำนวนเต็มเมื่อเป็นสูตร", "คำนวณย้อนตรวจมวลโมล"],
    5: ["ระบุหน่วยความเข้มข้น", "แปลงปริมาตรหรือมวลให้ถูกตัวส่วน", "เลือกสูตรเตรียม/เจือจาง/ผสม", "ตรวจว่าโมลตัวถูกละลายเปลี่ยนหรือไม่"],
    6: ["ดุลสมการ", "แปลงสารที่ให้เป็น mol", "เทียบสัมประสิทธิ์หรือหาสารกำหนด", "แปลง mol ออกเป็นหน่วยที่ถาม"],
    7: ["ลิสต์ P, V, T, n ที่รู้", "แปลง T เป็น K และเลือก R", "เลือกกฎจากตัวแปรคงที่", "ตรวจทิศทางการเปลี่ยนของ P–V–T"],
    8: ["แยกอัตราเฉลี่ยกับอัตราขณะหนึ่ง", "หาความชัน $\\Delta C/\\Delta t$ หรือเส้นสัมผัส", "หารด้วยสัมประสิทธิ์เมื่อเทียบคนละสาร", "ตรวจเครื่องหมายและหน่วยต่อเวลา"],
    9: ["เขียนสมการและนิพจน์ K/Q", "ไม่ใส่ของแข็งหรือของเหลวบริสุทธิ์", "เทียบ Q กับ K หรือตั้ง ICE", "ตรวจทิศทางและองค์ประกอบสมดุล"],
  };
  return `<section class="worked-extension">
    <h3>ตรวจทางคิดทีละขั้น</h3>
    <ol>${guides[chapter.number].map((guide) => `<li>${renderInline(guide)}</li>`).join("")}</ol>
    <p><b>จุดที่ต้องพูดออกมา:</b> ${chapter.traps.slice(0, 2).join(" · ")} — ถ้าอธิบายไม่ได้ ให้กลับไปหน้าสูตรและกฎตัดสินใจก่อนทำข้อถัดไป</p>
  </section>`;
}

function renderChapter(mode, chapter, questions, pushPage) {
  const startPage = bookRanges().chapters[chapter.number].start;
  const before = pushPage.count();
  const concepts = buildConceptUnits(chapter);
  const rankedForWorked = [...questions].sort((a, b) => {
    const score = (item) => stripMarkdown(item.explanation || "").length
      + (/\d/.test(item.stem) ? 420 : 0)
      + (/เท่าใด|คำนวณ|ค่า\s*\$?K|อัตรา/.test(item.stem) ? 320 : 0);
    return score(b) - score(a);
  });
  const worked = rankedForWorked.slice(0, chapter.worked);
  const workedIds = new Set(worked.map((item) => item.uid));
  const practice = questions.filter((item) => !workedIds.has(item.uid)).map((item, index) => ({ item, number: chapter.worked + index + 1 }));
  const orderedPractice = topicSortedPractice(practice);
  const drillGroups = balancedGroups(orderedPractice, chapter.qPages);
  const drillsByConcept = balancedGroups(drillGroups, concepts.length);
  const workedByConcept = Array.from({ length: concepts.length }, () => []);
  worked.forEach((item, index) => workedByConcept[index % concepts.length].push({ item, number: index + 1 }));
  const firstImage = sourceImage(chapter.images[0]);

  pushPage(pageShell(mode, startPage, `บท ${chapter.number} · ${chapter.short}`, `
    <div class="chapter-no">${String(chapter.number).padStart(2, "0")}</div>
    <h1>${chapter.title}</h1>
    <p class="lead">${chapter.subtitle}</p>
    <div class="opener-grid">
      <section>
        <p class="kicker">เมื่อจบบทนี้</p>
        <ul class="editorial-list">
          ${chapter.formulas.slice(0, 3).map((item, index) => `<li><b>${String(index + 1).padStart(2, "0")}</b><span>${item[0]} — ${item[2]}</span></li>`).join("")}
        </ul>
        <p class="small muted" style="margin-top:5mm">บทนี้มีโจทย์ ${chapter.questions} ข้อ · ตัวอย่างทำให้ดู ${chapter.worked} ข้อ · เฉลยท้ายบท</p>
      </section>
      ${figure(firstImage, `ภาพนำบท: ${chapter.title}`, true)}
    </div>
  `, "chapter-opener", `เริ่มด้วยคำถามสั้นจากภาพ แล้วให้ผู้เรียนบอกสิ่งที่รู้กับสิ่งที่ต้องหา`));

  pushPage(pageShell(mode, startPage + 1, `บท ${chapter.number} · แผนที่แนวคิด`, `
    <div class="rule-title"><strong>${String(chapter.number).padStart(2, "0")}</strong><div><small>CONCEPT MAP</small><h1>เห็นทางทั้งบทก่อนลงรายละเอียด</h1></div></div>
    <div class="concept-map">
      <aside><b>${chapter.short}</b><p>${chapter.subtitle}</p><p>จุดพลาดหลัก: ${chapter.traps.join(" · ")}</p></aside>
      <ol>${concepts.map((unit) => `<li><span><strong>${unit.title}</strong><br><small>${unit.kicker}</small></span></li>`).join("")}</ol>
    </div>
  `, "concept-map-page", `${chapter.tutor[0]} · ${chapter.tutor[1]}`));

  concepts.forEach((unit, index) => {
    pushPage(pageShell(mode, 0, `บท ${chapter.number} · แกน ${index + 1}`, `
      <p class="kicker">${unit.kicker}</p>
      <h1>${unit.title}</h1>
      <div class="concept-grid">
        <section class="concept-copy">${renderMarkdown(unit.markdown)}</section>
        <aside>${figure(unit.image, `ภาพอธิบายแกน ${index + 1}: ${unit.title}`, false)}
          <div class="note-column"><h3>เช็กตัวเอง</h3><p>ปิดข้อความด้านซ้าย แล้วอธิบายภาพนี้ให้ครบหลักการ เงื่อนไข และสิ่งที่มักสับสน</p></div>
        </aside>
      </div>
    `, "concept-page", `${chapter.tutor[index % chapter.tutor.length]} · หยุดถาม: “ถ้าเปลี่ยนเงื่อนไขหนึ่งอย่าง ผลควรเปลี่ยนทิศใด เพราะอะไร”`));
    workedByConcept[index].forEach(({ item, number }) => {
      const image = item.image || extractImageFromQuestion(item) || sourceImage(chapter.images[(number + 1) % chapter.images.length]);
      pushPage(pageShell(mode, 0, `บท ${chapter.number} · ตัวอย่างตามหัวข้อ`, `
        <p class="kicker">WORKED EXAMPLE ${number} · หลังแกน ${index + 1}</p>
        <h1>${stripMarkdown(item.subtopic || chapter.title)}</h1>
        <div class="worked-layout">
          <aside class="worked-side">
            <b>ทางตรวจคำตอบ</b>
            <dl>
              <dt>ข้อมูลสำคัญ</dt><dd>วงตัวเลข หน่วย สถานะสาร และคำสั่งที่ถาม</dd>
              <dt>หลักการ</dt><dd>${stripMarkdown(item.topic)}</dd>
              <dt>ตรวจท้าย</dt><dd>หน่วย · เครื่องหมาย · ขนาดคำตอบ · เงื่อนไขสูตร</dd>
            </dl>
            ${figure(image, `ภาพช่วยคิด: ${stripMarkdown(item.subtopic || chapter.title)}`, true)}
          </aside>
          <section class="worked-main">
            ${questionBlock(item, number)}
            <div class="solution-text">${renderMarkdown(formatSolutionMarkdown(stripImages(item.explanation)))}</div>
            ${workedExtension(chapter, item)}
          </section>
        </div>
      `, "worked-page", `ก่อนเปิดเฉลยแต่ละช่วง ถามผู้เรียนว่าจะทำอะไรต่อและเพราะเหตุใด · ตัวลวง: ${misconceptionFrom(item)}`));
    });

    drillsByConcept[index].forEach((group) => {
      const labels = topicLabels(group);
      const numbers = group.map(({ number }) => number);
      pushPage(pageShell(mode, 0, `บท ${chapter.number} · โจทย์ตามเนื้อหา`, `
        <p class="kicker">TOPIC DRILL · หลังแกน ${index + 1}</p>
        <h1>${labels.join(" / ")}</h1>
        <p class="deck">โจทย์ข้อ ${numbers.join(", ")} จัดกลุ่มตามเนื้อหา · เขียนหลักการหรือเส้นทางคำนวณก่อนเลือกคำตอบ</p>
        ${group.map(({ item, number }) => questionBlock(item, number, true)).join("")}
        <p class="practice-space">พื้นที่ทำโจทย์ / บันทึกจุดที่ยังไม่แน่ใจ</p>
      `, "practice-page", `คำตอบ: ${group.map(({ item, number }) => `${number}${answerLetter(item.correct_index)}`).join(" · ")} · ถามเหตุผลก่อนเปิดเฉลย`));
    });
  });

  pushPage(pageShell(mode, 0, `บท ${chapter.number} · สูตรและกฎตัดสินใจ`, `
    <div class="rule-title"><strong>F</strong><div><small>FORMULA LEDGER</small><h1>สรุปหลังเรียนครบทุกแกน: สูตรต้องมากับเงื่อนไข</h1></div></div>
    <div class="formula-ledger">${chapter.formulas.map((item) => `<div class="formula-row"><b>${item[0]}</b><span class="math">${renderInline(item[1])}</span><span>${item[2]}</span></div>`).join("")}</div>
    <h2 style="margin-top:8mm">ข้อควรระวังของบท</h2>
    <div class="trap-list">${chapter.traps.map((trap, index) => `<div><b>${String(index + 1).padStart(2, "0")}</b>${trap}</div>`).join("")}</div>
  `, "formula-page", "ให้ผู้เรียนบอกเงื่อนไขใช้สูตรทุกครั้ง ถ้าพูดไม่ได้ยังถือว่ายังไม่ผ่าน"));

  const solutionGroups = balancedGroups(orderedPractice, chapter.solutionPages);
  solutionGroups.forEach((group, index) => {
    const labels = topicLabels(group);
    pushPage(pageShell(mode, 0, `บท ${chapter.number} · เฉลยท้ายบท`, `
      <p class="kicker">TOPIC SOLUTION ${index + 1}</p>
      <h1>เฉลย · ${labels.join(" / ")}</h1>
      <p class="deck">ตรวจคำตอบ หลักการ หน่วย และเหตุผลที่ตัวเลือกอื่นผิด</p>
      <div class="solution-grid">${group.map(({ item, number }) => `<article class="solution-item">
        <h3><b>${number}</b><span>${answerLetter(item.correct_index)}. ${renderInline(item.choices[item.correct_index])}</span></h3>
        <div class="solution-text">${renderMarkdown(compactExplanation(item, 410))}</div>
      </article>`).join("")}</div>
    `, "solution-page", group.map(({ item, number }) => `${number}: ${misconceptionFrom(item)}`).join(" · ")));
  });

  pushPage(pageShell(mode, 0, `บท ${chapter.number} · Exit Ticket`, `
    <div class="rule-title"><strong>E</strong><div><small>EXIT TICKET & ERROR LOG</small><h1>จบบทเมื่อรู้ว่าพลาดอะไรและจะซ่อมอย่างไร</h1></div></div>
    <div class="repair-cycle">
      <div><b>01</b><span>ระบุข้อและคำตอบเดิม</span></div>
      <div><b>02</b><span>ชี้หลักฐานว่าพลาดตรงไหน</span></div>
      <div><b>03</b><span>เขียนกฎหรือขั้นตอนซ่อม</span></div>
      <div><b>04</b><span>ทำข้อใหม่และนัดสอบซ้ำ</span></div>
    </div>
    <table class="error-log">
      <thead><tr><th>วันที่</th><th>ข้อ/รหัส</th><th>หลักฐานว่าพลาดอะไร</th><th>กฎที่ต้องจำ</th><th>งานซ่อม</th><th>สอบซ้ำ</th></tr></thead>
      <tbody>
        <tr class="example"><td>ตัวอย่าง</td><td>${chapter.number}-___</td><td>${chapter.traps[0]}</td><td>${stripMarkdown(chapter.formulas[0][1])}</td><td>ทำข้อคู่เทียบ 2 ข้อและอธิบายออกเสียง</td><td>___/___</td></tr>
        <tr><td>____</td><td>________</td><td>________________________</td><td>____________________</td><td>____________________</td><td>_______</td></tr>
        <tr><td>____</td><td>________</td><td>________________________</td><td>____________________</td><td>____________________</td><td>_______</td></tr>
      </tbody>
    </table>
    <div class="two" style="margin-top:7mm"><section><h2>อธิบายให้ได้</h2><p>แนวคิดสำคัญที่สุดของบทนี้คือ ________________________________________________</p></section><section class="note-column"><h3>เกณฑ์ปิดบท</h3><p>ทำโจทย์ใหม่ 5 ข้อ ถูกอย่างน้อย 4 และไม่ทำข้อผิดเดิมซ้ำ</p></section></div>
  `, "exit-page", `เลือกแผลหลักไม่เกิน 2 รหัสต่อครั้ง แล้วนัดสอบซ้ำให้มีวันที่ชัดเจน`));

  const produced = pushPage.count() - before;
  if (produced !== chapter.pages) {
    throw new Error(`Chapter ${chapter.number} page mismatch: ${produced}/${chapter.pages}`);
  }
}

function renderMixedSet(mode, questions, pushPage) {
  const before = pushPage.count();
  pushPage(pageShell(mode, 0, "ชุดฝึกผสมทักษะ", `
    <div class="rule-title"><strong>M</strong><div><small>MIXED SKILLS · 16 QUESTIONS</small><h1>โจทย์ผสมวัดการเลือกทาง ไม่ใช่การจำชื่อบท</h1></div></div>
    <div class="two wide-left">
      <section><p class="lead">ก่อนคำนวณทุกข้อ ให้เขียนรหัสบทหรือหลักการที่คิดว่าจะใช้ หากเปลี่ยนสูตรกลางทางให้บันทึกเหตุผล</p>
      <h2>เวลาแนะนำ 28 นาที</h2><ul><li>อ่านและระบุทักษะ 4 นาที</li><li>ทำโจทย์ 20 นาที</li><li>ตรวจหน่วยและข้อเดา 4 นาที</li></ul></section>
      <aside class="note-column"><h3>หลังทำ</h3><p>ข้อที่เลือกบทผิด __________</p><p>ข้อที่เลือกบทถูกแต่คำนวณผิด __________</p><p>ข้อที่คำตอบไม่สมเหตุสมผล __________</p></aside>
    </div>
    ${figure(sourceImage("ch05/titration-mole-bridge-diagram.svg"), "เมื่อโจทย์ผสมหลายข้อมูล ให้สร้างสะพานไป mol ก่อนเชื่อมบทอื่น", true)}
  `, "mixed-intro", "ให้ผู้เรียนพูดชื่อทักษะก่อนสูตร ถ้าเลือกบทผิดให้แก้ที่การอ่านโจทย์"));

  chunks(questions, 4).forEach((group, index) => {
    const start = index * 4 + 1;
    pushPage(pageShell(mode, 0, "ชุดฝึกผสมทักษะ", `
      <h1>ชุดผสม · ข้อ ${start}–${start + 3}</h1>
      <p class="deck">เขียนรหัสทักษะหน้าข้อ: LAB / ATOM / BOND / MOLE / SOL / STOICH / GAS / RATE / EQ</p>
      ${group.map((item, offset) => questionBlock(item, start + offset)).join("")}
    `, "practice-page", `คำตอบ: ${group.map((item, offset) => `${start + offset}${answerLetter(item.correct_index)}`).join(" · ")} · ถามเหตุผลการเลือกบทก่อนเหตุผลการเลือกตัวเลือก`));
  });

  chunks(questions.map((item, index) => ({ item, number: index + 1 })), 4).forEach((group, index) => {
    pushPage(pageShell(mode, 0, "เฉลยชุดฝึกผสม", `
      <h1>เฉลยชุดผสม · ชุด ${index + 1}</h1>
      <div class="solution-grid">${group.map(({ item, number }) => `<article class="solution-item"><h3><b>${number}</b><span>${answerLetter(item.correct_index)}. ${renderInline(item.choices[item.correct_index])}</span></h3><div class="solution-text">${renderMarkdown(compactExplanation(item, 520))}</div></article>`).join("")}</div>
    `, "solution-page", group.map(({ item, number }) => `${number}: ${misconceptionFrom(item)}`).join(" · ")));
  });

  pushPage(pageShell(mode, 0, "ทบทวนชุดฝึกผสม", `
    <div class="rule-title"><strong>R1</strong><div><small>ROUTE REVIEW</small><h1>แยก “เลือกทางผิด” ออกจาก “เดินทางผิด”</h1></div></div>
    <table class="error-log"><thead><tr><th>ข้อ</th><th>บทที่เลือกตอนแรก</th><th>บทที่ควรใช้</th><th>หลักฐานจากโจทย์</th><th>ขั้นที่พลาด</th></tr></thead>
      <tbody>${Array.from({ length: 8 }, (_, index) => `<tr><td>${index + 1}</td><td>________</td><td>________</td><td>______________________</td><td>________________</td></tr>`).join("")}</tbody></table>
    <p class="lead" style="margin-top:7mm">ถ้าเลือกบทผิด ให้ฝึกโจทย์จำแนกทักษะก่อนคำนวณ 10 ข้อ ถ้าเลือกบทถูกแต่เดินผิด ให้ซ่อมขั้นตอนเฉพาะจุด</p>
  `, "review-page", "แยกเด็กที่อ่านโจทย์ไม่ออกจากเด็กที่คำนวณไม่แม่น เพราะงานซ่อมคนละแบบ"));

  pushPage(pageShell(mode, 0, "ทบทวนชุดฝึกผสม", `
    <div class="rule-title"><strong>R2</strong><div><small>CONFIDENCE REVIEW</small><h1>ข้อถูกแบบเดายังไม่ถือว่าปิดแผล</h1></div></div>
    <div class="two">
      <section><h2>มั่นใจและถูก</h2><p>ข้อ __________________________</p><p class="small muted">เก็บเป็นหลักฐานว่าทักษะนี้พร้อมใช้งาน</p><h2>ไม่มั่นใจแต่ถูก</h2><p>ข้อ __________________________</p><p class="small muted">อธิบายเหตุผลใหม่โดยไม่ดูตัวเลือก</p></section>
      <section class="note-column"><h3>มั่นใจแต่ผิด</h3><p>ข้อ __________________________</p><p>กลุ่มนี้สำคัญที่สุด เพราะมีความเข้าใจคลาดเคลื่อนที่ผู้เรียนยังไม่รู้ตัว</p><h3>ไม่มั่นใจและผิด</h3><p>ข้อ __________________________</p><p>กลับไป concept page ที่ตรงรหัสแล้วทำคู่เทียบ</p></section>
    </div>
    ${figure(sourceImage("ch01/accuracy-precision-target.svg"), "ความมั่นใจกับความถูกต้องเป็นคนละแกน เหมือนความเที่ยงกับความแม่น", true)}
  `, "review-page", "ให้ผู้เรียนอธิบายข้อ ‘มั่นใจแต่ผิด’ ต่อหน้า เพราะเป็น misconception ที่ต้องแก้ก่อน"));

  pushPage(pageShell(mode, 0, "Error Log ชุดผสม", `
    <div class="rule-title"><strong>E</strong><div><small>ACTIONABLE ERROR LOG</small><h1>บันทึกเฉพาะข้อมูลที่ใช้กำหนดงานซ่อมได้</h1></div></div>
    <table class="error-log"><thead><tr><th>วันที่</th><th>ข้อ</th><th>รหัสแผล</th><th>หลักฐาน</th><th>งานซ่อม 48 ชม.</th><th>ผลสอบซ้ำ</th></tr></thead>
      <tbody><tr class="example"><td>ตัวอย่าง</td><td>M-07</td><td>ROUTE</td><td>เห็นปริมาตรแล้วใช้กฎแก๊สทันที ทั้งที่เป็นสารละลายไทเทรต</td><td>จำแนก 10 stems + ทำข้อคู่เทียบ 2 ข้อ</td><td>____/2</td></tr>
      ${Array.from({ length: 5 }, () => `<tr><td>____</td><td>____</td><td>________</td><td>____________________</td><td>____________________</td><td>______</td></tr>`).join("")}</tbody></table>
  `, "exit-page", "ยืนยันทุกแผลด้วยคำพูดหรือบรรทัดคำนวณของผู้เรียน ไม่วินิจฉัยจากการคาดเดาของผู้สอน"));

  if (pushPage.count() - before !== 12) throw new Error("Mixed set page count mismatch");
}

function renderMock(mode, questions, mockNumber, pushPage) {
  const before = pushPage.count();
  pushPage(pageShell(mode, 0, `ข้อสอบจำลองชุด ${mockNumber}`, `
    <div class="mock-title"><b>${String(mockNumber).padStart(2, "0")}</b><div><p class="kicker">FULL-LENGTH MOCK · 60 QUESTIONS</p><h1>ข้อสอบจำลองชุดที่ ${mockNumber}</h1></div></div>
    <div class="two wide-left">
      <section><p class="lead">โจทย์แต่งใหม่ครอบคลุม 9 บท จัดลำดับคละเพื่อฝึกการสลับทักษะเหมือนวันสอบ</p>
      <h2>ข้อกำหนด</h2><ul><li>เวลา 120 นาที</li><li>เลือกคำตอบที่ดีที่สุดเพียงข้อเดียว</li><li>ทำเครื่องหมาย ? สำหรับข้อที่เดา</li><li>เหลือ 10 นาทีให้ตรวจหน่วยและกระดาษคำตอบ</li></ul></section>
      <aside class="note-column"><h3>บันทึกเวลา</h3><p>เริ่ม ______</p><p>ข้อ 20 เวลา ______</p><p>ข้อ 40 เวลา ______</p><p>จบ ______</p><h3>เป้าหมาย</h3><p>คะแนน ____ / 60</p></aside>
    </div>
    ${figure(mockNumber === 1 ? sourceImage("ch06/combined-gas-law-flowchart.svg") : sourceImage("assets/chem-pm-book/q-k-decision.svg"), "ภาพเตือนก่อนเริ่ม: อ่านเงื่อนไขและเลือกเส้นทางก่อนแทนค่า", true)}
  `, "mock-intro", "จับเวลาและสังเกตพฤติกรรม แต่ไม่ช่วยบอกสูตรระหว่างทำ"));

  chunks(questions, 4).forEach((group, index) => {
    const start = index * 4 + 1;
    pushPage(pageShell(mode, 0, `ข้อสอบจำลองชุด ${mockNumber}`, `
      <h1>Mock ${mockNumber} · ข้อ ${start}–${start + 3}</h1>
      ${group.map((item, offset) => questionBlock(item, start + offset)).join("")}
    `, "practice-page", `คำตอบ: ${group.map((item, offset) => `${start + offset}${answerLetter(item.correct_index)}`).join(" · ")}`));
  });

  chunks(questions.map((item, index) => ({ item, number: index + 1 })), 4).forEach((group, index) => {
    pushPage(pageShell(mode, 0, `เฉลยข้อสอบจำลองชุด ${mockNumber}`, `
      <h1>เฉลย Mock ${mockNumber} · ชุด ${index + 1}</h1>
      <div class="solution-grid">${group.map(({ item, number }) => `<article class="solution-item"><h3><b>${number}</b><span>${answerLetter(item.correct_index)}. ${renderInline(item.choices[item.correct_index])}</span></h3><div class="solution-text">${renderMarkdown(compactExplanation(item, 450))}</div></article>`).join("")}</div>
    `, "solution-page", group.map(({ item, number }) => `${number}: ${misconceptionFrom(item)}`).join(" · ")));
  });
  if (pushPage.count() - before !== MOCK_PAGES) throw new Error(`Mock ${mockNumber} page count mismatch`);
}

function renderAppendix(mode, pushPage) {
  const before = pushPage.count();
  pushPage(pageShell(mode, 0, "ภาคผนวก", `
    <div class="rule-title"><strong>A1</strong><div><small>FORMULA INDEX</small><h1>สูตรรวม · อะตอม โมล สารละลาย</h1></div></div>
    <div class="formula-ledger">${CHAPTERS.slice(0, 5).flatMap((chapter) => chapter.formulas.slice(0, 2)).map((item) => `<div class="formula-row"><b>${item[0]}</b><span class="math">${renderInline(item[1])}</span><span>${item[2]}</span></div>`).join("")}</div>
  `, "appendix-page"));
  pushPage(pageShell(mode, 0, "ภาคผนวก", `
    <div class="rule-title"><strong>A2</strong><div><small>FORMULA INDEX</small><h1>สูตรรวม · ปริมาณสัมพันธ์ แก๊ส อัตรา สมดุล</h1></div></div>
    <div class="formula-ledger">${CHAPTERS.slice(5).flatMap((chapter) => chapter.formulas.slice(0, 2)).map((item) => `<div class="formula-row"><b>${item[0]}</b><span class="math">${renderInline(item[1])}</span><span>${item[2]}</span></div>`).join("")}</div>
  `, "appendix-page"));
  pushPage(pageShell(mode, 0, "ภาคผนวก", `
    <div class="rule-title"><strong>A3</strong><div><small>PERIODIC TRENDS</small><h1>แนวโน้มตารางธาตุที่ต้องอธิบายได้</h1></div></div>
    ${figure(sourceImage("ch03/periodic-trends-arrows.svg"), "รัศมี พลังงานไอออไนเซชัน อิเล็กโทรเนกาติวิตี และความเป็นโลหะ", false)}
    <div class="two"><section><h2>เหตุผลหลัก</h2><p>แรงดึงดูดสุทธิของนิวเคลียส ระยะห่าง และการกำบังอิเล็กตรอน</p></section><section class="note-column"><h3>อย่าจำลูกศรอย่างเดียว</h3><p>เมื่อพบข้อยกเว้น ให้กลับไปดูการจัดเรียงอิเล็กตรอนและความเสถียรของ subshell</p></section></div>
  `, "appendix-page"));
  pushPage(pageShell(mode, 0, "ภาคผนวก", `
    <div class="rule-title"><strong>A4</strong><div><small>LAB REFERENCE</small><h1>สัญลักษณ์อันตรายและการตอบสนองเบื้องต้น</h1></div></div>
    ${figure(sourceImage("ch01/ghs-hazard-symbols.svg"), "อ่านสัญลักษณ์ GHS ให้เชื่อมกับการเก็บ การใช้ และการกำจัด", false)}
    ${figure(sourceImage("ch01/lab-safety-practices.svg"), "แนวปฏิบัติที่ปลอดภัยในห้องปฏิบัติการ", true)}
  `, "appendix-page"));
  pushPage(pageShell(mode, 0, "ภาคผนวก", `
    <div class="rule-title"><strong>A5</strong><div><small>UNITS & CONSTANTS</small><h1>หน่วยและค่าคงที่ที่ใช้บ่อย</h1></div></div>
    <div class="formula-ledger">
      <div class="formula-row"><b>อาโวกาโดร</b><span class="math">$6.02\\times10^{23}\\ \\mathrm{mol^{-1}}$</span><span>อนุภาคต่อโมล</span></div>
      <div class="formula-row"><b>ความดัน</b><span class="math">$1\\,atm=760\\,mmHg=101325\\,Pa$</span><span>เลือกให้ตรงกับ R</span></div>
      <div class="formula-row"><b>อุณหภูมิ</b><span class="math">$T(K)=t(^\\circ C)+273.15$</span><span>กฎแก๊สใช้ kelvin</span></div>
      <div class="formula-row"><b>ปริมาตร</b><span class="math">$1\\,L=10^3\\,mL=10^{-3}\\,m^3$</span><span>เขียน factor-label</span></div>
      <div class="formula-row"><b>พลังงาน</b><span class="math">$1\\,kJ=10^3\\,J$</span><span>ตรวจต่อ mol หรือทั้งระบบ</span></div>
    </div>
    ${figure(sourceImage("ch01/unit-conversion-ladder.svg"), "การแปลงหน่วยต้องเห็นหน่วยเดิมถูกตัดออก", true)}
  `, "appendix-page"));
  pushPage(pageShell(mode, 0, "ภาคผนวก", `
    <div class="rule-title"><strong>A6</strong><div><small>ANSWER SHEET</small><h1>กระดาษคำตอบ 60 ข้อ</h1></div></div>
    <div class="answer-sheet">${Array.from({ length: 60 }, (_, index) => `<div class="answer-cell"><b>${index + 1}</b>${["ก", "ข", "ค", "ง"].map((letter) => `<span><i class="bubble"></i>${letter}</span>`).join("")}</div>`).join("")}</div>
  `, "appendix-page"));
  pushPage(pageShell(mode, 0, "ภาคผนวก", `
    <div class="rule-title"><strong>A7</strong><div><small>COPYRIGHT-SAFE METHOD</small><h1>ข้อสอบย้อนหลังใช้เป็นแผนที่ ไม่ใช่วัตถุดิบพิมพ์ซ้ำ</h1></div></div>
    <div class="two wide-left"><section><h2>สิ่งที่วิเคราะห์</h2><ul><li>ทักษะที่ถาม</li><li>ระดับความซับซ้อน</li><li>รูปแบบตัวลวง</li><li>เวลาโดยประมาณ</li><li>จุดที่ต้องดูรูป ตาราง หรือสูตรต้นฉบับ</li></ul></section>
    <aside class="note-column"><h3>สิ่งที่ไม่ทำ</h3><ul><li>ไม่แนบ PDF ข้อสอบเต็มเล่ม</li><li>ไม่คัดโจทย์เก่ามาเปลี่ยนตัวเลข</li><li>ไม่ใช้ภาพที่ไม่มีสิทธิ์โดยไม่ตรวจแหล่ง</li><li>ไม่อ้างว่าโจทย์แต่งใหม่เป็นข้อสอบจริง</li></ul></aside></div>
    <p class="lead" style="margin-top:9mm">โจทย์ในหนังสือเล่มนี้คัดจากคลังเนื้อหาภายในโครงการและชุดที่แต่งเพิ่มเฉพาะบท โดยตรวจไม่ให้ stem ซ้ำกันทั้ง 384 ข้อ</p>
  `, "appendix-page"));
  pushPage(pageShell(mode, 0, "ภาคผนวก", `
    <div class="rule-title"><strong>A8</strong><div><small>FINAL CHECK</small><h1>เช็กลิสต์ก่อนส่งคำตอบ</h1></div></div>
    <div class="two">
      <ol class="editorial-list">
        <li><b>01</b><span>อ่านคำว่า “ถูก/ผิด/ยกเว้น” ครบ</span></li><li><b>02</b><span>สมการดุลและประจุรวมถูก</span></li><li><b>03</b><span>หน่วยก่อนแทนค่าสอดคล้อง</span></li><li><b>04</b><span>อุณหภูมิแก๊สเป็น kelvin</span></li><li><b>05</b><span>เทียบสัมประสิทธิ์ในหน่วย mol</span></li>
      </ol>
      <ol class="editorial-list">
        <li><b>06</b><span>ปัดเลขนัยสำคัญตอนท้าย</span></li><li><b>07</b><span>คำตอบมีเครื่องหมายและทิศทางถูก</span></li><li><b>08</b><span>ขนาดคำตอบสมเหตุสมผล</span></li><li><b>09</b><span>ข้อเดาถูกทำเครื่องหมายกลับมาตรวจ</span></li><li><b>10</b><span>กระดาษคำตอบไม่เลื่อนข้อ</span></li>
      </ol>
    </div>
    <p class="lead" style="margin-top:12mm">ขอให้ทุกข้อผิดกลายเป็นข้อมูล ไม่ใช่คำตัดสินว่าเรา “ไม่เก่งเคมี” — CHEM P'M</p>
  `, "appendix-page"));
  if (pushPage.count() - before !== APPENDIX_PAGES) throw new Error("Appendix page count mismatch");
}

function buildBookHtml(mode, allocation) {
  const pages = [];
  function pushPage(html) {
    const pageNo = pages.length + 1;
    const numbered = html.replace(/(<footer class="folio">[\s\S]*?<b>)\d+(<\/b><\/footer>)/, `$1${pageNo}$2`);
    pages.push(numbered);
  }
  pushPage.count = () => pages.length;

  renderFrontMatter(mode, allocation, pushPage);
  for (const chapter of CHAPTERS) {
    renderChapter(mode, chapter, allocation.chapterQuestions[chapter.number], pushPage);
  }
  renderMixedSet(mode, allocation.mixed, pushPage);
  renderMock(mode, allocation.mock1, 1, pushPage);
  renderMock(mode, allocation.mock2, 2, pushPage);
  renderAppendix(mode, pushPage);
  if (pages.length !== TOTAL_PAGES) throw new Error(`Book page count mismatch: ${pages.length}/${TOTAL_PAGES}`);

  const katexCss = pathToFileURL(path.join(NEWPONS, "node_modules", "katex", "dist", "katex.min.css")).href;
  const edition = mode === "tutor" ? "ฉบับติวเตอร์" : "ฉบับนักเรียน";
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>CHEM P'M · สอวน. เคมี ค่าย 1 · ${edition}</title>
    <link rel="stylesheet" href="${katexCss}">
    <style>${CSS}</style>
  </head><body class="${mode}">${pages.join("")}</body></html>`;
}

async function inspectAndPrint(browser, htmlFile, pdfFile, htmlOnly) {
  const page = await browser.newPage();
  page.setDefaultTimeout(180000);
  await page.goto(pathToFileURL(htmlFile).href, { waitUntil: "networkidle0", timeout: 180000 });
  await page.evaluate(() => Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 15000)),
  ]));
  await page.waitForFunction(() => [...document.images].every((img) => img.complete), { timeout: 60000 }).catch(() => {});
  const audit = await page.evaluate(() => {
    const sheets = [...document.querySelectorAll(".sheet")];
    const overflows = [];
    sheets.forEach((sheet, index) => {
      const body = sheet.querySelector(".page-body");
      if (body && body.scrollHeight > body.clientHeight + 2) {
        overflows.push({ page: index + 1, kind: "page-body", pageClass: sheet.className, title: sheet.querySelector("h1")?.textContent || "", scroll: body.scrollHeight, client: body.clientHeight });
      }
      sheet.querySelectorAll(".solution-item,.question,.concept-copy,.worked-main").forEach((element) => {
        if (element.scrollHeight > element.clientHeight + 3 && getComputedStyle(element).overflow === "hidden") {
          overflows.push({ page: index + 1, kind: element.className, scroll: element.scrollHeight, client: element.clientHeight });
        }
      });
    });
    return {
      pageCount: sheets.length,
      overflowCount: overflows.length,
      overflows: overflows.slice(0, 100),
      brokenImages: [...document.images].filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src),
      tiltedElements: [...document.querySelectorAll("*")].filter((element) => {
        const transform = getComputedStyle(element).transform;
        return transform && transform !== "none";
      }).length,
    };
  });
  if (audit.pageCount !== TOTAL_PAGES) throw new Error(`DOM page count ${audit.pageCount}/${TOTAL_PAGES}`);
  if (audit.brokenImages.length) throw new Error(`Broken images: ${audit.brokenImages.slice(0, 8).join(", ")}`);
  if (audit.tiltedElements) throw new Error(`Unexpected transformed/tilted elements: ${audit.tiltedElements}`);
  if (audit.overflowCount) {
    fs.writeFileSync(`${htmlFile}.overflow.json`, JSON.stringify(audit, null, 2), "utf8");
    throw new Error(`Layout overflow in ${audit.overflowCount} elements; see ${htmlFile}.overflow.json`);
  }
  if (!htmlOnly) {
    await page.emulateMediaType("print");
    await page.pdf({
      path: pdfFile,
      format: "A4",
      printBackground: true,
      displayHeaderFooter: false,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      timeout: 180000,
    });
  }
  await page.close();
  return audit;
}

async function main() {
  const htmlOnly = process.argv.includes("--html-only");
  const allocation = allocateQuestions();
  const outputs = [
    {
      mode: "student",
      html: path.join(HTML_DIR, "CHEM-PM-สอวน-เคมี-ค่าย1-2569-ฉบับนักเรียน.html"),
      pdf: path.join(PDF_DIR, "CHEM-PM-สอวน-เคมี-ค่าย1-2569-ฉบับนักเรียน.pdf"),
    },
    {
      mode: "tutor",
      html: path.join(HTML_DIR, "CHEM-PM-สอวน-เคมี-ค่าย1-2569-ฉบับติวเตอร์.html"),
      pdf: path.join(PDF_DIR, "CHEM-PM-สอวน-เคมี-ค่าย1-2569-ฉบับติวเตอร์.pdf"),
    },
  ];

  for (const output of outputs) {
    fs.writeFileSync(output.html, buildBookHtml(output.mode, allocation), "utf8");
  }
  const reportDir = path.join(ROOT, "output", "reports");
  fs.mkdirSync(reportDir, { recursive: true });
  const auditReport = {
    generated_at: new Date().toISOString(),
    expected_pages_per_edition: TOTAL_PAGES,
    total_original_questions: allocation.allAllocated.length,
    unique_question_stems: new Set(allocation.allAllocated.map((item) => item.stem)).size,
    chapter_question_counts: Object.fromEntries(CHAPTERS.map((chapter) => [chapter.number, allocation.chapterQuestions[chapter.number].length])),
    diagnostic: allocation.diagnostic.length,
    mixed: allocation.mixed.length,
    mock1: allocation.mock1.length,
    mock2: allocation.mock2.length,
    sources: allocation.allAllocated.reduce((acc, item) => {
      acc[item.source_file] = (acc[item.source_file] || 0) + 1;
      return acc;
    }, {}),
  };
  fs.writeFileSync(path.join(reportDir, "chem-pm-full-book-content-audit.json"), JSON.stringify(auditReport, null, 2), "utf8");

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--allow-file-access-from-files"],
    timeout: 180000,
  });
  try {
    for (const output of outputs) {
      const audit = await inspectAndPrint(browser, output.html, output.pdf, htmlOnly);
      console.log(`${output.mode}: pages=${audit.pageCount} overflow=${audit.overflowCount}`);
      console.log(`HTML: ${output.html}`);
      if (!htmlOnly) console.log(`PDF:  ${output.pdf}`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
