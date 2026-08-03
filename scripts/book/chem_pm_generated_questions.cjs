const RATE_IMAGE = "assets/chem-pm-book/rate-concentration-graph.svg";
const ENERGY_IMAGE = "assets/chem-pm-book/activation-energy.svg";
const COLLISION_IMAGE = "assets/chem-pm-book/collision-model.svg";
const EQUILIBRIUM_IMAGE = "assets/chem-pm-book/equilibrium-concentration.svg";
const ICE_IMAGE = "assets/chem-pm-book/ice-table.svg";
const HABER_IMAGE = "assets/chem-pm-book/haber-process.svg";

function question(topic, subtopic, stem, choices, correctIndex, explanation, difficulty = 3, image = "") {
  return {
    topic,
    subtopic,
    stem,
    choices,
    correct_index: correctIndex,
    explanation,
    difficulty,
    image,
    original_for_chem_pm: true,
  };
}

function formatNumber(value, digits = 4) {
  if (Math.abs(value) >= 1000 || (Math.abs(value) > 0 && Math.abs(value) < 0.001)) {
    return value.toExponential(2).replace("e+", "\\times10^{").replace("e-", "\\times10^{-") + "}";
  }
  return Number(value.toPrecision(digits)).toString();
}

function numericQuestion({
  topic,
  subtopic,
  stem,
  value,
  unit,
  distractors,
  slot,
  explanation,
  difficulty = 3,
  image = "",
}) {
  const answer = `$${formatNumber(value)}\\ \\mathrm{${unit}}$`;
  const candidateValues = [...distractors, value * 0.25, value * 0.75, value * 1.25, value * 1.5, value * 2.5, value * 10];
  const seen = new Set([formatNumber(value)]);
  const wrong = [];
  for (const candidate of candidateValues) {
    const formatted = formatNumber(candidate);
    if (seen.has(formatted)) continue;
    seen.add(formatted);
    wrong.push(`$${formatted}\\ \\mathrm{${unit}}$`);
    if (wrong.length === 3) break;
  }
  if (wrong.length !== 3) throw new Error(`Could not build three unique distractors for ${stem}`);
  const choices = [...wrong];
  choices.splice(slot, 0, answer);
  return question(topic, subtopic, stem, choices, slot, `${explanation}\n\n**ตอบ:** ${answer}`, difficulty, image);
}

function buildKineticsQuestions() {
  const topic = "อัตราการเกิดปฏิกิริยาเคมี";
  const list = [
    question(
      topic,
      "ความหมายของอัตราปฏิกิริยา",
      "ในการติดตามปฏิกิริยา $\\mathrm{Mg(s)+2HCl(aq)\\rightarrow MgCl_2(aq)+H_2(g)}$ วิธีใดบอกอัตราปฏิกิริยาได้โดยตรงที่สุด",
      [
        "วัดสีของโลหะแมกนีเซียมก่อนทดลอง",
        "วัดปริมาตรแก๊สไฮโดรเจนที่เกิดขึ้นตามเวลา",
        "ชั่งมวลกรดไฮโดรคลอริกก่อนผสมเพียงครั้งเดียว",
        "วัดอุณหภูมิห้องหลังปฏิกิริยาจบแล้ว",
      ],
      1,
      "**หลักคิด:** อัตราต้องวัดการเปลี่ยนแปลงของสารต่อเวลา ปริมาตร $\\mathrm{H_2}$ จึงเป็นสัญญาณที่ติดตามต่อเนื่องได้ ส่วนค่าที่วัดเพียงก่อนหรือหลังครั้งเดียวไม่ให้ความชันตามเวลา",
      1,
      RATE_IMAGE,
    ),
    question(
      topic,
      "อัตราเฉลี่ยและอัตราขณะหนึ่ง",
      "กราฟความเข้มข้นของสารตั้งต้นกับเวลามีลักษณะโค้งลง การหาอัตราการหายไปของสารตั้งต้น ณ เวลา 40 s ต้องทำอย่างไร",
      [
        "หาความชันของเส้นตรงที่เชื่อมจุดเริ่มต้นกับจุดสุดท้าย",
        "หาพื้นที่ใต้กราฟตั้งแต่ 0 ถึง 40 s",
        "ลากเส้นสัมผัสกราฟที่ 40 s แล้วหาค่าลบของความชัน",
        "หารความเข้มข้นที่ 40 s ด้วย 40 s",
      ],
      2,
      "**หลักคิด:** อัตราขณะหนึ่งคือความชันของเส้นสัมผัส ณ จุดนั้น และสำหรับสารตั้งต้นต้องใส่เครื่องหมายลบเพื่อรายงานอัตราเป็นค่าบวก",
      2,
      RATE_IMAGE,
    ),
    question(
      topic,
      "ทฤษฎีการชน",
      "เหตุใดการชนกันของอนุภาคทุกครั้งจึงไม่ทำให้เกิดผลิตภัณฑ์",
      [
        "อนุภาคทุกชนิดต้องมีประจุไฟฟ้าก่อน",
        "การชนต้องมีพลังงานมากพอและมีแนววางตัวเหมาะสม",
        "ผลิตภัณฑ์เกิดได้เฉพาะเมื่อมีตัวเร่งปฏิกิริยา",
        "อนุภาคต้องชนกันที่อุณหภูมิ 0°C เท่านั้น",
      ],
      1,
      "**หลักคิด:** การชนที่มีผลต้องผ่านทั้งเงื่อนไขพลังงานอย่างน้อยเท่ากับพลังงานก่อกัมมันต์และทิศทางการชนที่นำไปสู่การจัดเรียงพันธะใหม่",
      1,
      COLLISION_IMAGE,
    ),
    question(
      topic,
      "พลังงานก่อกัมมันต์และตัวเร่ง",
      "ข้อความใดอธิบายผลของตัวเร่งปฏิกิริยาได้ถูกต้อง",
      [
        "ทำให้พลังงานของสารตั้งต้นสูงขึ้นถาวร",
        "ทำให้ $\\Delta H$ ของปฏิกิริยาเปลี่ยนเครื่องหมาย",
        "ให้เส้นทางปฏิกิริยาใหม่ที่มีพลังงานก่อกัมมันต์ต่ำลง",
        "เพิ่มค่าคงที่สมดุลโดยไม่ขึ้นกับอุณหภูมิ",
      ],
      2,
      "**หลักคิด:** ตัวเร่งเปลี่ยนเส้นทางกลไกและลด $E_a$ ทั้งทิศไปและกลับ แต่ไม่เปลี่ยนระดับพลังงานต้น–ปลาย จึงไม่เปลี่ยน $\\Delta H$ หรือ $K$",
      2,
      ENERGY_IMAGE,
    ),
    question(
      topic,
      "ปัจจัยที่มีผลต่ออัตรา",
      "นำหินปูนมวลเท่ากันทำปฏิกิริยากับกรดชนิดและความเข้มข้นเท่ากัน การทดลองใดควรเกิดแก๊สเร็วที่สุด",
      [
        "ก้อนใหญ่ที่ 20°C",
        "ผงละเอียดที่ 20°C",
        "ก้อนใหญ่ที่ 40°C",
        "ผงละเอียดที่ 40°C",
      ],
      3,
      "**หลักคิด:** ผงละเอียดให้พื้นที่ผิวมากกว่าและอุณหภูมิสูงทำให้สัดส่วนอนุภาคที่มีพลังงานเกิน $E_a$ มากขึ้น เมื่อสองปัจจัยร่วมกันอัตราจึงสูงที่สุด",
      2,
      COLLISION_IMAGE,
    ),
    question(
      topic,
      "การออกแบบการทดลอง",
      "ต้องการศึกษาผลของความเข้มข้น HCl ต่ออัตราปฏิกิริยากับ Mg ตัวแปรใดต้องควบคุมให้เหมือนกัน",
      [
        "ความเข้มข้น HCl และเวลาที่ใช้",
        "มวลและพื้นที่ผิวของ Mg รวมทั้งอุณหภูมิ",
        "ปริมาตรแก๊สสุดท้ายและความเข้มข้น HCl",
        "อัตราปฏิกิริยาและมวล Mg",
      ],
      1,
      "**หลักคิด:** เปลี่ยนเฉพาะความเข้มข้นซึ่งเป็นตัวแปรต้น ส่วนปริมาณ/พื้นที่ผิว Mg และอุณหภูมิต้องคงที่ อัตราปฏิกิริยาเป็นตัวแปรตาม",
      2,
      COLLISION_IMAGE,
    ),
    question(
      topic,
      "การอ่านกราฟอัตรา",
      "ในการทดลองเก็บแก๊ส กราฟปริมาตรแก๊สกับเวลาของชุด A ชันกว่าชุด B ในช่วงต้น แต่ทั้งสองราบที่ปริมาตรสุดท้ายเท่ากัน ข้อสรุปใดถูกต้อง",
      [
        "ชุด A มีอัตราเริ่มต้นสูงกว่า แต่ได้ผลิตภัณฑ์รวมเท่ากัน",
        "ชุด B มีอัตราเริ่มต้นสูงกว่าและได้ผลิตภัณฑ์มากกว่า",
        "ชุด A มีสารกำหนดปริมาณมากกว่าชุด B",
        "ทั้งสองชุดมีอัตราเท่ากันเพราะปริมาตรสุดท้ายเท่ากัน",
      ],
      0,
      "**หลักคิด:** ความชันช่วงต้นแทนอัตราเริ่มต้น ส่วนระดับราบสุดท้ายแทนปริมาณผลิตภัณฑ์รวม จึงแยกคำว่าเร็วออกจากคำว่าได้มาก",
      2,
      RATE_IMAGE,
    ),
    question(
      topic,
      "อุณหภูมิกับอัตรา",
      "เมื่อเพิ่มอุณหภูมิของระบบ เหตุผลสำคัญที่สุดที่อัตราปฏิกิริยาเพิ่มขึ้นคือข้อใด",
      [
        "จำนวนอนุภาคทั้งหมดเพิ่มขึ้นเอง",
        "พลังงานก่อกัมมันต์ของปฏิกิริยาลดลงเสมอ",
        "สัดส่วนอนุภาคที่มีพลังงานมากกว่าหรือเท่ากับ $E_a$ เพิ่มขึ้น",
        "ค่าคงที่แก๊ส $R$ มีค่ามากขึ้น",
      ],
      2,
      "**หลักคิด:** อุณหภูมิสูงทำให้การกระจายพลังงานเลื่อนไปทางพลังงานสูง จึงมีการชนที่ผ่านเกณฑ์ $E_a$ มากขึ้น ไม่ได้ทำให้ $E_a$ ลดลงโดยตัวมันเอง",
      2,
      ENERGY_IMAGE,
    ),
    question(
      topic,
      "ตัวเร่งกับสมดุล",
      "เติมตัวเร่งลงในระบบผันกลับที่ยังไม่ถึงสมดุล ผลใดเกิดขึ้น",
      [
        "เร่งเฉพาะปฏิกิริยาไปข้างหน้า",
        "เร่งทั้งปฏิกิริยาไปและกลับ ทำให้ถึงสมดุลเร็วขึ้น",
        "ทำให้ผลิตภัณฑ์ที่สมดุลเพิ่มขึ้นเสมอ",
        "ทำให้ปฏิกิริยาย้อนกลับหยุดลง",
      ],
      1,
      "**หลักคิด:** ตัวเร่งลดพลังงานก่อกัมมันต์ของทั้งสองทิศ จึงลดเวลาที่ใช้เข้าสู่สมดุล แต่ไม่ย้ายตำแหน่งสมดุล",
      2,
      ENERGY_IMAGE,
    ),
    question(
      topic,
      "หลักฐานเชิงทดลอง",
      "ปฏิกิริยาระหว่างสารละลายโซเดียมไทโอซัลเฟตกับกรดทำให้เกิดกำมะถันขุ่น วิธีเปรียบเทียบอัตราที่เหมาะสมคือข้อใด",
      [
        "จับเวลาจนเครื่องหมายกากบาทใต้ภาชนะมองไม่เห็น",
        "ชั่งมวลบีกเกอร์ก่อนเริ่มเพียงครั้งเดียว",
        "วัดความสูงของโต๊ะทดลอง",
        "นับจำนวนครั้งที่คนสารโดยไม่กำหนดเวลา",
      ],
      0,
      "**หลักคิด:** การหายไปของภาพกากบาทเป็นเกณฑ์ปลายทางที่สอดคล้องกับความขุ่นเดียวกัน จึงใช้ $1/t$ เปรียบเทียบอัตราภายใต้เงื่อนไขที่ควบคุมได้",
      1,
      RATE_IMAGE,
    ),
  ];

  const averageRateCases = [
    { species: "\\mathrm{N_2O_5}", from: 0.90, to: 0.54, time: 120, unit: "mol\\,L^{-1}\\,s^{-1}", ask: "อัตราการหายไปเฉลี่ยของ $\\mathrm{N_2O_5}$", difficulty: 2 },
    { species: "\\mathrm{H_2O_2}", from: 0.64, to: 0.40, time: 80, unit: "mol\\,L^{-1}\\,s^{-1}", ask: "อัตราการสลายเฉลี่ยของ $\\mathrm{H_2O_2}$", difficulty: 2 },
    { species: "\\mathrm{Br_2}", from: 0.50, to: 0.32, time: 45, unit: "mol\\,L^{-1}\\,s^{-1}", ask: "อัตราการใช้ $\\mathrm{Br_2}$ เฉลี่ย", difficulty: 2 },
    { species: "\\mathrm{NO_2}", from: 0.72, to: 0.48, time: 60, unit: "mol\\,L^{-1}\\,s^{-1}", ask: "อัตราการลดลงเฉลี่ยของ $\\mathrm{NO_2}$", difficulty: 2 },
    { species: "\\mathrm{I^-}", from: 0.30, to: 0.18, time: 100, unit: "mol\\,L^{-1}\\,s^{-1}", ask: "อัตราการใช้ไอโอไดด์เฉลี่ย", difficulty: 3 },
    { species: "\\mathrm{S_2O_8^{2-}}", from: 0.25, to: 0.19, time: 150, unit: "mol\\,L^{-1}\\,s^{-1}", ask: "อัตราการหายไปเฉลี่ยของเพอร์ออกซิไดซัลเฟต", difficulty: 3 },
    { species: "\\mathrm{NH_3}", from: 0.42, to: 0.30, time: 75, unit: "mol\\,L^{-1}\\,s^{-1}", ask: "อัตราการใช้แอมโมเนียเฉลี่ย", difficulty: 2 },
    { species: "\\mathrm{SO_2}", from: 0.36, to: 0.21, time: 50, unit: "mol\\,L^{-1}\\,s^{-1}", ask: "อัตราการลดลงเฉลี่ยของซัลเฟอร์ไดออกไซด์", difficulty: 3 },
  ];
  averageRateCases.forEach((item, index) => {
    const value = (item.from - item.to) / item.time;
    list.push(numericQuestion({
      topic,
      subtopic: "อัตราเฉลี่ยจากข้อมูลความเข้มข้น",
      stem: `ระหว่างปฏิกิริยา ความเข้มข้นของ $${item.species}$ ลดจาก $${item.from}$ เป็น $${item.to}\\ \\mathrm{mol\\,L^{-1}}$ ในเวลา $${item.time}\\ \\mathrm{s}$ ${item.ask}มีค่าเท่าใด`,
      value,
      unit: item.unit,
      distractors: [value * 2, value / 2, (item.from + item.to) / item.time],
      slot: index % 4,
      explanation: `ใช้ $-\\Delta[${item.species}]/\\Delta t = -(${item.to}-${item.from})/${item.time}$ จึงได้อัตราเป็นค่าบวก`,
      difficulty: item.difficulty,
      image: RATE_IMAGE,
    }));
  });

  const stoichRateCases = [
    { equation: "2\\mathrm{N_2O_5}\\rightarrow4\\mathrm{NO_2}+\\mathrm{O_2}", given: "N_2O_5", target: "NO_2", rate: 0.006, factor: 2, difficulty: 3 },
    { equation: "2\\mathrm{SO_2}+\\mathrm{O_2}\\rightarrow2\\mathrm{SO_3}", given: "O_2", target: "SO_3", rate: 0.004, factor: 2, difficulty: 3 },
    { equation: "\\mathrm{N_2}+3\\mathrm{H_2}\\rightarrow2\\mathrm{NH_3}", given: "N_2", target: "NH_3", rate: 0.003, factor: 2, difficulty: 3 },
    { equation: "2\\mathrm{H_2}+\\mathrm{O_2}\\rightarrow2\\mathrm{H_2O}", given: "O_2", target: "H_2O", rate: 0.005, factor: 2, difficulty: 3 },
    { equation: "4\\mathrm{NH_3}+5\\mathrm{O_2}\\rightarrow4\\mathrm{NO}+6\\mathrm{H_2O}", given: "NH_3", target: "H_2O", rate: 0.008, factor: 1.5, difficulty: 4 },
    { equation: "2\\mathrm{KClO_3}\\rightarrow2\\mathrm{KCl}+3\\mathrm{O_2}", given: "KClO_3", target: "O_2", rate: 0.004, factor: 1.5, difficulty: 3 },
    { equation: "\\mathrm{C_3H_8}+5\\mathrm{O_2}\\rightarrow3\\mathrm{CO_2}+4\\mathrm{H_2O}", given: "C_3H_8", target: "CO_2", rate: 0.002, factor: 3, difficulty: 3 },
    { equation: "2\\mathrm{NO}+\\mathrm{O_2}\\rightarrow2\\mathrm{NO_2}", given: "NO", target: "O_2", rate: 0.010, factor: 0.5, difficulty: 3 },
  ];
  stoichRateCases.forEach((item, index) => {
    const value = item.rate * item.factor;
    list.push(numericQuestion({
      topic,
      subtopic: "ความสัมพันธ์ของอัตรากับสัมประสิทธิ์",
      stem: `สำหรับสมการ $${item.equation}$ ถ้า $\\mathrm{${item.given}}$ เปลี่ยนแปลงด้วยอัตรา $${item.rate}\\ \\mathrm{mol\\,L^{-1}\\,s^{-1}}$ อัตราการเปลี่ยนแปลงของ $\\mathrm{${item.target}}$ เท่ากับเท่าใด`,
      value,
      unit: "mol\\,L^{-1}\\,s^{-1}",
      distractors: [value * 2, value / 2, item.rate],
      slot: (index + 1) % 4,
      explanation: `เทียบอัตราด้วยอัตราส่วนสัมประสิทธิ์ในสมการดุล ดังนั้นอัตราของ $\\mathrm{${item.target}}$ เท่ากับ $${item.factor}$ เท่าของอัตราที่กำหนด`,
      difficulty: item.difficulty,
      image: RATE_IMAGE,
    }));
  });

  const experimentCases = [
    {
      stem: "บดเม็ดฟู่ให้เป็นผงก่อนใส่น้ำ โดยใช้มวลและอุณหภูมิเท่าเดิม สิ่งใดเปลี่ยนโดยตรง",
      choices: ["ค่าคงที่สมดุล", "พื้นที่ผิวสัมผัส", "พลังงานของผลิตภัณฑ์", "ปริมาณผลิตภัณฑ์ตามทฤษฎี"],
      correct: 1,
      explanation: "การบดเพิ่มพื้นที่ผิว ทำให้จำนวนตำแหน่งชนต่อเวลาเพิ่มขึ้น จึงเพิ่มอัตรา แต่ไม่เปลี่ยนปริมาณสารตั้งต้นหรือค่าคงที่สมดุล",
    },
    {
      stem: "เติมน้ำปริมาตรเท่ากันลงใน HCl สองหลอด หลอดใดทำปฏิกิริยากับ Mg ช้าลงมากกว่า",
      choices: ["หลอดที่ HCl เดิมเจือจางกว่า", "หลอดที่ HCl เดิมเข้มข้นกว่าเสมอ", "ทั้งสองไม่เปลี่ยน", "สรุปไม่ได้แม้ทราบความเข้มข้นเริ่มต้น"],
      correct: 0,
      explanation: "การเติมน้ำลดความเข้มข้นและความถี่การชน หากเริ่มเจือจางอยู่แล้ว การเจือจางเพิ่มอาจทำให้อัตราต่ำลงเด่นชัดเมื่อเทียบภายใต้เงื่อนไขอื่นคงที่",
    },
    {
      stem: "กราฟพลังงานของปฏิกิริยามีจุดสูงสุดลดลงหลังเติม Pt แต่ระดับพลังงานต้นและปลายเท่าเดิม ข้อใดสอดคล้อง",
      choices: ["$E_a$ ลดลง แต่ $\\Delta H$ คงเดิม", "$E_a$ และ $\\Delta H$ ลดลง", "$E_a$ คงเดิม แต่ $\\Delta H$ เพิ่ม", "ทั้งสองเพิ่มขึ้น"],
      correct: 0,
      explanation: "ตัวเร่งลดเฉพาะกำแพงพลังงานของเส้นทางปฏิกิริยา ระดับพลังงานสารตั้งต้นและผลิตภัณฑ์ไม่เปลี่ยน จึงคง $\\Delta H$",
    },
    {
      stem: "เมื่อเพิ่มความดันของแก๊สตั้งต้นในภาชนะที่อุณหภูมิคงที่ เหตุใดอัตราเริ่มต้นมักเพิ่ม",
      choices: ["แก๊สมีมวลโมลลดลง", "อนุภาคอยู่ชิดกันและชนถี่ขึ้น", "$E_a$ เป็นศูนย์", "จำนวนชนทุกครั้งเกิดผล"],
      correct: 1,
      explanation: "ความดันสูงที่อุณหภูมิคงที่หมายถึงจำนวนอนุภาคต่อปริมาตรมากขึ้น จึงเพิ่มความถี่การชน แม้ไม่ใช่ทุกการชนจะเกิดผล",
    },
    {
      stem: "ชุดทดลองหนึ่งเพิ่มอุณหภูมิจาก 25°C เป็น 35°C แล้วเวลาที่ใช้เกิดแก๊ส 20 mL ลดลงครึ่งหนึ่ง ข้อสรุปใดปลอดภัยที่สุด",
      choices: ["อัตราเฉลี่ยในช่วงนี้เพิ่มประมาณสองเท่า", "พลังงานก่อกัมมันต์ลดลงครึ่งหนึ่ง", "ผลิตภัณฑ์สุดท้ายเพิ่มสองเท่า", "ค่าคงที่แก๊สเพิ่มสองเท่า"],
      correct: 0,
      explanation: "เมื่อใช้ปริมาณผลิตภัณฑ์เป้าหมายเท่ากัน อัตราเชิงเปรียบเทียบแปรผกผันกับเวลา เวลาครึ่งหนึ่งจึงหมายถึงอัตราเฉลี่ยราวสองเท่า",
    },
    {
      stem: "ต้องการเปรียบเทียบตัวเร่ง A และ B ควรออกแบบอย่างไร",
      choices: ["เปลี่ยนทั้งอุณหภูมิและมวลตัวเร่ง", "ใช้สารตั้งต้นชุดเดียวกันและเปลี่ยนเฉพาะชนิดตัวเร่ง", "ใช้ผลิตภัณฑ์คนละชนิด", "วัดเฉพาะสีตัวเร่งก่อนทดลอง"],
      correct: 1,
      explanation: "การทดลองยุติธรรมต้องเปลี่ยนตัวแปรต้นเพียงอย่างเดียว คือชนิดตัวเร่ง และคุมความเข้มข้น ปริมาตร อุณหภูมิ และมวลตัวเร่งให้เทียบกันได้",
    },
    {
      stem: "เหตุใดอาหารจึงเก็บในตู้เย็นได้นานขึ้น",
      choices: ["อุณหภูมิต่ำทำให้จุลินทรีย์ไม่มีมวล", "อุณหภูมิต่ำลดสัดส่วนการชนที่ผ่าน $E_a$", "ตู้เย็นทำให้ $\\Delta H=0$", "ออกซิเจนกลายเป็นตัวเร่ง"],
      correct: 1,
      explanation: "อุณหภูมิต่ำลดพลังงานจลน์และสัดส่วนอนุภาคที่มีพลังงานพอ ปฏิกิริยาเคมีและชีวเคมีที่ทำให้อาหารเสื่อมจึงช้าลง",
    },
    {
      stem: "ใช้เอนไซม์ย่อยแป้งที่อุณหภูมิสูงมากแล้วอัตราลดลง ทั้งที่อุณหภูมิสูงควรเพิ่มอัตรา เหตุผลใดเหมาะสม",
      choices: ["เอนไซม์อาจเสียสภาพจนตำแหน่งออกฤทธิ์เปลี่ยน", "แป้งมีพลังงานเป็นศูนย์", "ค่าคงที่แก๊สลดลง", "เกิดสมดุลทันทีทุกครั้ง"],
      correct: 0,
      explanation: "เอนไซม์เป็นโปรตีน อุณหภูมิสูงเกินช่วงเหมาะสมทำให้โครงสร้างเสียสภาพและจับสารตั้งต้นได้ลดลง ผลนี้ครอบทับผลการชนที่เร็วขึ้น",
    },
  ];
  experimentCases.forEach((item, index) => list.push(question(
    topic,
    "วิเคราะห์ปัจจัยและการทดลอง",
    item.stem,
    item.choices,
    item.correct,
    `**หลักคิด:** ${item.explanation}`,
    2 + (index % 3),
    index % 2 ? COLLISION_IMAGE : ENERGY_IMAGE,
  )));

  const graphCases = [
    { stem: "กราฟ [A]–เวลาเป็นเส้นตรงจาก 0.80 M ที่ 0 s ถึง 0.20 M ที่ 60 s ความชันของกราฟเท่าใด", value: -0.01, unit: "mol\\,L^{-1}\\,s^{-1}", difficulty: 2 },
    { stem: "กราฟ [P]–เวลาเพิ่มจาก 0.00 M เป็น 0.45 M ใน 90 s อัตราการเกิด P เฉลี่ยเท่าใด", value: 0.005, unit: "mol\\,L^{-1}\\,s^{-1}", difficulty: 2 },
    { stem: "เกิดแก๊ส 72 mL ใน 24 s ถ้าช่วงนี้กราฟเกือบเส้นตรง อัตราการเกิดแก๊สเฉลี่ยเท่าใด", value: 3, unit: "mL\\,s^{-1}", difficulty: 1 },
    { stem: "มวลภาชนะลดจาก 85.60 g เป็น 84.80 g ใน 40 s เพราะแก๊สหลุดออก อัตราการสูญเสียมวลเฉลี่ยเท่าใด", value: 0.02, unit: "g\\,s^{-1}", difficulty: 2 },
    { stem: "ผลิตภัณฑ์เกิด 0.18 mol ในภาชนะ 2.0 L ภายใน 30 s อัตราการเพิ่มความเข้มข้นเฉลี่ยเท่าใด", value: 0.003, unit: "mol\\,L^{-1}\\,s^{-1}", difficulty: 3 },
    { stem: "สารตั้งต้น 0.50 mol ถูกใช้ไป 0.12 mol ใน 2.0 min อัตราการใช้เป็น mol/min เท่าใด", value: 0.06, unit: "mol\\,min^{-1}", difficulty: 2 },
    { stem: "เวลาเกิดตะกอนถึงเกณฑ์เดียวกันของชุด X เท่ากับ 25 s ค่าอัตราเชิงเปรียบเทียบ $1/t$ เท่าใด", value: 0.04, unit: "s^{-1}", difficulty: 2 },
    { stem: "ปริมาตร O₂ เพิ่ม 15.0 mL ใน 12.0 s ตามหลักเลขนัยสำคัญ อัตราเฉลี่ยเท่าใด", value: 1.25, unit: "mL\\,s^{-1}", difficulty: 2 },
  ];
  graphCases.forEach((item, index) => list.push(numericQuestion({
    topic,
    subtopic: "การอ่านข้อมูลและกราฟ",
    stem: item.stem,
    value: item.value,
    unit: item.unit,
    distractors: [Math.abs(item.value) * 2, Math.abs(item.value) / 2, Math.abs(item.value) * 10],
    slot: (index + 2) % 4,
    explanation: "อ่านการเปลี่ยนแปลงของตัวแปรจากปลายช่วงแล้วหารด้วยช่วงเวลา พร้อมรักษาเครื่องหมายเมื่อโจทย์ถามความชัน และรายงานอัตราการเกิด/การหายไปเป็นบวกเมื่อระบุเช่นนั้น",
    difficulty: item.difficulty,
    image: RATE_IMAGE,
  })));

  return list;
}

function buildEquilibriumQuestions() {
  const topic = "สมดุลเคมี";
  const list = [
    question(
      topic,
      "สมดุลพลวัต",
      "เมื่อระบบปิดเข้าสู่สมดุลเคมี ข้อใดถูกต้อง",
      [
        "ปฏิกิริยาไปและกลับหยุดพร้อมกัน",
        "ความเข้มข้นของทุกชนิดต้องเท่ากัน",
        "อัตราปฏิกิริยาไปเท่ากับอัตราปฏิกิริยากลับ",
        "สารตั้งต้นถูกใช้หมดเสมอ",
      ],
      2,
      "**หลักคิด:** สมดุลเป็นพลวัต ทั้งสองทิศยังเกิดอยู่ แต่อัตราเท่ากันจึงทำให้ความเข้มข้นคงที่ ไม่จำเป็นต้องมีค่าเท่ากัน",
      1,
      EQUILIBRIUM_IMAGE,
    ),
    question(
      topic,
      "สมดุลพลวัต",
      "เหตุใดระบบสมดุลจึงต้องพิจารณาในภาชนะปิด",
      [
        "เพื่อให้สารไม่รั่วออกจนองค์ประกอบระบบเปลี่ยน",
        "เพื่อให้อุณหภูมิเป็นศูนย์",
        "เพื่อหยุดปฏิกิริยาย้อนกลับ",
        "เพื่อทำให้ค่าคงที่สมดุลเป็นหนึ่ง",
      ],
      0,
      "**หลักคิด:** ถ้าสารโดยเฉพาะแก๊สหลุดออก ระบบจะสูญเสียองค์ประกอบและอาจไม่รักษาสภาวะสมดุลเดิม ภาชนะปิดทำให้ติดตามสมดุลของระบบเดิมได้",
      1,
      EQUILIBRIUM_IMAGE,
    ),
    question(
      topic,
      "ค่าคงที่สมดุล",
      "ค่าคงที่สมดุล $K_c$ ของปฏิกิริยาหนึ่งขึ้นกับปัจจัยใดเป็นหลัก",
      ["ความเข้มข้นเริ่มต้น", "อุณหภูมิ", "ปริมาตรภาชนะทุกกรณี", "ชนิดตัวเร่ง"],
      1,
      "**หลักคิด:** สำหรับสมการที่กำหนด ค่า $K$ เปลี่ยนเมื่ออุณหภูมิเปลี่ยน การเปลี่ยนความเข้มข้นหรือปริมาตรทำให้ระบบเลื่อนไปยังสมดุลใหม่แต่ที่อุณหภูมิเดิมค่า $K$ เดิม ส่วนตัวเร่งไม่เปลี่ยน $K$",
      2,
      EQUILIBRIUM_IMAGE,
    ),
    question(
      topic,
      "ค่าคงที่สมดุล",
      "ถ้า $K_c\\gg1$ สำหรับปฏิกิริยาที่เขียนไว้ ข้อสรุปใดเหมาะสมที่สุด",
      [
        "ที่สมดุลมักมีผลิตภัณฑ์เด่นกว่าสารตั้งต้น",
        "ปฏิกิริยาเกิดเร็วมากเสมอ",
        "ไม่มีสารตั้งต้นเหลือเลย",
        "ตัวเร่งทำงานมีประสิทธิภาพสูง",
      ],
      0,
      "**หลักคิด:** ขนาดของ $K$ บอกองค์ประกอบที่สมดุล ไม่บอกความเร็ว และแม้ $K$ ใหญ่มากก็ไม่ควรสรุปว่าสารตั้งต้นเป็นศูนย์โดยไม่มีข้อมูลเพิ่ม",
      2,
      EQUILIBRIUM_IMAGE,
    ),
    question(
      topic,
      "การแปลงสมการและค่า K",
      "ถ้าปฏิกิริยา $\\mathrm{A\\rightleftharpoons B}$ มี $K=5.0$ ปฏิกิริยา $\\mathrm{B\\rightleftharpoons A}$ มีค่า $K$ เท่าใด",
      ["0.20", "2.5", "5.0", "25"],
      0,
      "**หลักคิด:** กลับสมการต้องกลับเศษส่วนของนิพจน์สมดุล จึงได้ $K_{reverse}=1/K=1/5.0=0.20$",
      2,
      EQUILIBRIUM_IMAGE,
    ),
    question(
      topic,
      "การแปลงสมการและค่า K",
      "ถ้า $\\mathrm{A\\rightleftharpoons B}$ มี $K=3.0$ เมื่อคูณสมการทั้งหมดด้วย 2 ค่า $K$ ใหม่เป็นเท่าใด",
      ["1.5", "3.0", "6.0", "9.0"],
      3,
      "**หลักคิด:** เมื่อคูณสัมประสิทธิ์ทั้งสมการด้วย $n$ ต้องยกกำลังค่าคงที่เดิมเป็น $K^n$ จึงได้ $3.0^2=9.0$",
      2,
      EQUILIBRIUM_IMAGE,
    ),
    question(
      topic,
      "Reaction quotient",
      "ถ้าคำนวณได้ $Q_c<K_c$ ระบบจะเปลี่ยนอย่างไรเพื่อเข้าสู่สมดุล",
      [
        "เกิดปฏิกิริยาไปข้างหน้าเพิ่มผลิตภัณฑ์",
        "เกิดปฏิกิริยาย้อนกลับเพิ่มสารตั้งต้น",
        "ระบบอยู่ที่สมดุลแล้ว",
        "ต้องเติมตัวเร่งจึงตัดสินได้",
      ],
      0,
      "**หลักคิด:** $Q<K$ แปลว่าสัดส่วนผลิตภัณฑ์ยังต่ำกว่าที่สมดุล ระบบจึงดำเนินไปข้างหน้าเพื่อเพิ่มตัวเศษของนิพจน์ $Q$",
      2,
      EQUILIBRIUM_IMAGE,
    ),
    question(
      topic,
      "หลักเลอชาเตอลิเยร์",
      "สำหรับ $\\mathrm{N_2(g)+3H_2(g)\\rightleftharpoons2NH_3(g)}$ การลดปริมาตรที่อุณหภูมิคงที่ทำให้สมดุลเลื่อนไปทางใด",
      ["ซ้าย เพราะมีแก๊สน้อยกว่า", "ขวา เพราะมีจำนวนโมลแก๊สน้อยกว่า", "ไม่เลื่อนเพราะสัมประสิทธิ์รวมเท่ากัน", "สรุปไม่ได้หากไม่มีตัวเร่ง"],
      1,
      "**หลักคิด:** ลดปริมาตรเพิ่มความดัน ระบบลดผลกระทบโดยเลื่อนไปด้านที่มีโมลแก๊สน้อยกว่า คือด้านผลิตภัณฑ์ 2 mol เทียบกับด้านสารตั้งต้น 4 mol",
      2,
      HABER_IMAGE,
    ),
    question(
      topic,
      "หลักเลอชาเตอลิเยร์",
      "สำหรับปฏิกิริยาไปข้างหน้าแบบคายความร้อน การเพิ่มอุณหภูมิทำให้สมดุลเปลี่ยนอย่างไร",
      [
        "เลื่อนไปทางผลิตภัณฑ์และ $K$ เพิ่ม",
        "เลื่อนไปทางสารตั้งต้นและ $K$ ลด",
        "ไม่เลื่อนแต่ $K$ เพิ่ม",
        "เลื่อนไปทางผลิตภัณฑ์แต่ $K$ คงเดิม",
      ],
      1,
      "**หลักคิด:** มองความร้อนเป็นผลิตภัณฑ์ การเพิ่มอุณหภูมิคือเติมผลิตภัณฑ์ ระบบจึงเลื่อนไปซ้าย และสำหรับปฏิกิริยาคายความร้อน $K$ ลดเมื่ออุณหภูมิสูงขึ้น",
      3,
      HABER_IMAGE,
    ),
    question(
      topic,
      "ตัวเร่งกับสมดุล",
      "เติมตัวเร่งในระบบที่อยู่สมดุลแล้ว ข้อใดถูกต้อง",
      [
        "องค์ประกอบสมดุลเปลี่ยนไปทางผลิตภัณฑ์",
        "องค์ประกอบสมดุลเปลี่ยนไปทางสารตั้งต้น",
        "อัตราไปและกลับเพิ่มเท่ากัน แต่องค์ประกอบสมดุลไม่เปลี่ยน",
        "ค่าคงที่สมดุลเพิ่มขึ้น",
      ],
      2,
      "**หลักคิด:** ตัวเร่งลด $E_a$ ของทั้งสองทิศ จึงเพิ่มอัตราทั้งคู่เท่ากันที่สมดุล ไม่เปลี่ยน $K$ หรือองค์ประกอบสมดุล",
      2,
      HABER_IMAGE,
    ),
  ];

  const kExpressions = [
    {
      reaction: "\\mathrm{H_2(g)+I_2(g)\\rightleftharpoons2HI(g)}",
      correct: "\\dfrac{[HI]^2}{[H_2][I_2]}",
      wrong: ["\\dfrac{[H_2][I_2]}{[HI]^2}", "\\dfrac{2[HI]}{[H_2]+[I_2]}", "\\dfrac{[HI]}{[H_2][I_2]}"],
    },
    {
      reaction: "\\mathrm{2SO_2(g)+O_2(g)\\rightleftharpoons2SO_3(g)}",
      correct: "\\dfrac{[SO_3]^2}{[SO_2]^2[O_2]}",
      wrong: ["\\dfrac{[SO_3]}{[SO_2][O_2]}", "\\dfrac{[SO_2]^2[O_2]}{[SO_3]^2}", "\\dfrac{2[SO_3]}{2[SO_2]+[O_2]}"],
    },
    {
      reaction: "\\mathrm{N_2O_4(g)\\rightleftharpoons2NO_2(g)}",
      correct: "\\dfrac{[NO_2]^2}{[N_2O_4]}",
      wrong: ["\\dfrac{[NO_2]}{[N_2O_4]^2}", "\\dfrac{[N_2O_4]}{[NO_2]^2}", "\\dfrac{2[NO_2]}{[N_2O_4]}"],
    },
    {
      reaction: "\\mathrm{CaCO_3(s)\\rightleftharpoons CaO(s)+CO_2(g)}",
      correct: "[CO_2]",
      wrong: ["\\dfrac{[CaO][CO_2]}{[CaCO_3]}", "\\dfrac{[CaCO_3]}{[CaO][CO_2]}", "[CaO][CO_2]"],
    },
    {
      reaction: "\\mathrm{NH_4HS(s)\\rightleftharpoons NH_3(g)+H_2S(g)}",
      correct: "[NH_3][H_2S]",
      wrong: ["\\dfrac{[NH_3][H_2S]}{[NH_4HS]}", "\\dfrac{[NH_4HS]}{[NH_3][H_2S]}", "[NH_3+H_2S]"],
    },
    {
      reaction: "\\mathrm{CO(g)+H_2O(g)\\rightleftharpoons CO_2(g)+H_2(g)}",
      correct: "\\dfrac{[CO_2][H_2]}{[CO][H_2O]}",
      wrong: ["\\dfrac{[CO][H_2O]}{[CO_2][H_2]}", "\\dfrac{[CO_2]+[H_2]}{[CO]+[H_2O]}", "\\dfrac{[CO_2][H_2]^2}{[CO][H_2O]}"],
    },
    {
      reaction: "\\mathrm{2NOCl(g)\\rightleftharpoons2NO(g)+Cl_2(g)}",
      correct: "\\dfrac{[NO]^2[Cl_2]}{[NOCl]^2}",
      wrong: ["\\dfrac{[NO][Cl_2]}{[NOCl]}", "\\dfrac{[NOCl]^2}{[NO]^2[Cl_2]}", "\\dfrac{2[NO]+[Cl_2]}{2[NOCl]}"],
    },
    {
      reaction: "\\mathrm{AgCl(s)\\rightleftharpoons Ag^+(aq)+Cl^-(aq)}",
      correct: "[Ag^+][Cl^-]",
      wrong: ["\\dfrac{[Ag^+][Cl^-]}{[AgCl]}", "\\dfrac{[AgCl]}{[Ag^+][Cl^-]}", "[AgCl]"],
    },
  ];
  kExpressions.forEach((item, index) => {
    const choices = item.wrong.map((entry) => `$${entry}$`);
    const slot = index % 4;
    choices.splice(slot, 0, `$${item.correct}$`);
    list.push(question(
      topic,
      "การเขียนนิพจน์ค่าคงที่สมดุล",
      `นิพจน์ $K_c$ ที่ถูกต้องสำหรับ $${item.reaction}$ คือข้อใด`,
      choices,
      slot,
      `**หลักคิด:** ยกกำลังความเข้มข้นตามสัมประสิทธิ์ ใส่ชนิดแก๊สและสารละลาย แต่ไม่ใส่ของแข็งบริสุทธิ์ จึงได้ $K_c=${item.correct}$`,
      2 + (index % 2),
      EQUILIBRIUM_IMAGE,
    ));
  });

  const qCases = [
    { reaction: "\\mathrm{A\\rightleftharpoons B}", expression: "[B]/[A]", values: { A: 0.50, B: 0.20 }, q: 0.4, k: 2.0, direction: "ขวา" },
    { reaction: "\\mathrm{A\\rightleftharpoons B}", expression: "[B]/[A]", values: { A: 0.20, B: 0.60 }, q: 3.0, k: 1.5, direction: "ซ้าย" },
    { reaction: "\\mathrm{H_2+I_2\\rightleftharpoons2HI}", expression: "[HI]^2/([H_2][I_2])", values: { H2: 0.50, I2: 0.50, HI: 0.50 }, q: 1.0, k: 4.0, direction: "ขวา" },
    { reaction: "\\mathrm{N_2O_4\\rightleftharpoons2NO_2}", expression: "[NO_2]^2/[N_2O_4]", values: { N2O4: 0.20, NO2: 0.40 }, q: 0.8, k: 0.8, direction: "สมดุล" },
    { reaction: "\\mathrm{CO+H_2O\\rightleftharpoons CO_2+H_2}", expression: "[CO_2][H_2]/([CO][H_2O])", values: { CO: 0.20, H2O: 0.20, CO2: 0.40, H2: 0.40 }, q: 4.0, k: 1.0, direction: "ซ้าย" },
    { reaction: "\\mathrm{2SO_2+O_2\\rightleftharpoons2SO_3}", expression: "[SO_3]^2/([SO_2]^2[O_2])", values: { SO2: 0.50, O2: 0.50, SO3: 0.25 }, q: 0.5, k: 2.0, direction: "ขวา" },
    { reaction: "\\mathrm{2NOCl\\rightleftharpoons2NO+Cl_2}", expression: "[NO]^2[Cl_2]/[NOCl]^2", values: { NOCl: 0.40, NO: 0.20, Cl2: 0.20 }, q: 0.05, k: 0.05, direction: "สมดุล" },
    { reaction: "\\mathrm{NH_3+HCl\\rightleftharpoons NH_4Cl}", expression: "[NH_4Cl]/([NH_3][HCl])", values: { NH3: 0.50, HCl: 0.20, NH4Cl: 0.10 }, q: 1.0, k: 0.25, direction: "ซ้าย" },
  ];
  qCases.forEach((item, index) => {
    const valueText = Object.entries(item.values).map(([name, value]) => `$[\\mathrm{${name}}]=${value}\\ \\mathrm{M}$`).join(", ");
    const choices = [
      `ไปทางขวา เพราะ $Q<K$`,
      `ไปทางซ้าย เพราะ $Q>K$`,
      `อยู่ที่สมดุล เพราะ $Q=K$`,
      `ตัดสินไม่ได้จาก $Q$ และ $K$`,
    ];
    const correct = item.direction === "ขวา" ? 0 : item.direction === "ซ้าย" ? 1 : 2;
    list.push(question(
      topic,
      "Reaction quotient",
      `สำหรับ $${item.reaction}$ มี $K_c=${item.k}$ ขณะหนึ่งวัดได้ ${valueText} ระบบจะเปลี่ยนทิศทางใด`,
      choices,
      correct,
      `คำนวณ $Q_c=${item.expression}=${item.q}$ แล้วเทียบกับ $K_c=${item.k}$ จึงได้ว่า ${item.direction === "สมดุล" ? "ระบบอยู่ที่สมดุล" : `ระบบเลื่อนไปทาง${item.direction}`}`,
      3 + (index % 2),
      EQUILIBRIUM_IMAGE,
    ));
  });

  const iceCases = [
    { stem: "$\\mathrm{A\\rightleftharpoons B}$ เริ่ม [A] = 1.00 M, [B] = 0 และที่สมดุล [A] = 0.40 M", value: 1.5, calc: "[B]=0.60,\\ K_c=0.60/0.40=1.50" },
    { stem: "$\\mathrm{A\\rightleftharpoons B}$ เริ่ม [A] = 0.80 M, [B] = 0.20 M และที่สมดุล [A] = 0.50 M", value: 1.0, calc: "[B]=0.20+0.30=0.50,\\ K_c=0.50/0.50=1.00" },
    { stem: "$\\mathrm{2A\\rightleftharpoons B}$ เริ่ม [A] = 1.00 M, [B] = 0 และที่สมดุล [B] = 0.20 M", value: 0.5556, calc: "[A]=1.00-2(0.20)=0.60,\\ K_c=0.20/0.60^2=0.556" },
    { stem: "$\\mathrm{A+B\\rightleftharpoons C}$ เริ่ม [A] = [B] = 1.00 M, [C] = 0 และที่สมดุล [C] = 0.40 M", value: 1.111, calc: "[A]=[B]=0.60,\\ K_c=0.40/(0.60)^2=1.11" },
    { stem: "$\\mathrm{A+B\\rightleftharpoons2C}$ เริ่ม [A] = [B] = 0.50 M, [C] = 0 และที่สมดุล [A] = 0.30 M", value: 1.7778, calc: "[B]=0.30,[C]=0.40,\\ K_c=0.40^2/(0.30)^2=1.78" },
    { stem: "$\\mathrm{N_2O_4\\rightleftharpoons2NO_2}$ เริ่ม [N₂O₄] = 0.50 M และที่สมดุลสลายไป 0.10 M", value: 0.10, calc: "[N_2O_4]=0.40,[NO_2]=0.20,\\ K_c=0.20^2/0.40=0.10" },
    { stem: "$\\mathrm{H_2+I_2\\rightleftharpoons2HI}$ เริ่ม [H₂] = [I₂] = 1.00 M และที่สมดุล [HI] = 1.20 M", value: 9.0, calc: "x=0.60,[H_2]=[I_2]=0.40,\\ K_c=1.20^2/(0.40)^2=9.00" },
    { stem: "$\\mathrm{PCl_5\\rightleftharpoons PCl_3+Cl_2}$ เริ่ม [PCl₅] = 0.80 M และที่สมดุล [Cl₂] = 0.20 M", value: 0.06667, calc: "[PCl_5]=0.60,[PCl_3]=0.20,\\ K_c=0.20^2/0.60=0.0667" },
    { stem: "$\\mathrm{2SO_3\\rightleftharpoons2SO_2+O_2}$ เริ่ม [SO₃] = 1.00 M และที่สมดุล [O₂] = 0.10 M", value: 0.00625, calc: "[SO_3]=0.80,[SO_2]=0.20,\\ K_c=0.20^2(0.10)/0.80^2=0.00625" },
    { stem: "$\\mathrm{A\\rightleftharpoons2B}$ เริ่ม [A] = 0.60 M และที่สมดุล [A] = 0.45 M", value: 0.20, calc: "x=0.15,[B]=0.30,\\ K_c=0.30^2/0.45=0.20" },
  ];
  iceCases.forEach((item, index) => list.push(numericQuestion({
    topic,
    subtopic: "ตาราง ICE",
    stem: `${item.stem} ค่า $K_c$ เท่ากับเท่าใด`,
    value: item.value,
    unit: "",
    distractors: [item.value * 2, item.value / 2, 1 / item.value],
    slot: (index + 1) % 4,
    explanation: `ตั้งตาราง ICE ตามสัมประสิทธิ์ ได้ $${item.calc}$`,
    difficulty: 3 + (index % 2),
    image: ICE_IMAGE,
  })));

  const leChatelierCases = [
    {
      stem: "ระบบ $\\mathrm{2NO_2(g)\\rightleftharpoons N_2O_4(g)}$ มีสีน้ำตาลจาก NO₂ เมื่อเพิ่มความดันที่อุณหภูมิคงที่ สีควรเปลี่ยนอย่างไร",
      choices: ["น้ำตาลเข้มขึ้น", "น้ำตาลจางลง", "ไม่เปลี่ยน", "กลายเป็นสีเขียว"],
      correct: 1,
      explanation: "ด้าน N₂O₄ มีโมลแก๊สน้อยกว่า ระบบจึงเลื่อนไปขวาเมื่อเพิ่มความดัน ทำให้ NO₂ สีน้ำตาลลดลง",
    },
    {
      stem: "สมดุล $\\mathrm{Fe^{3+}+SCN^-\\rightleftharpoons FeSCN^{2+}}$ มีผลิตภัณฑ์สีแดง การเติม SCN⁻ ทำให้เกิดอะไร",
      choices: ["สีแดงเข้มขึ้น", "สีแดงจางลง", "ไม่มีผล", "$K_c$ ลดลง"],
      correct: 0,
      explanation: "เติมสารตั้งต้นทำให้ระบบใช้ SCN⁻ โดยเลื่อนไปขวา ผลิตภัณฑ์สีแดงจึงเพิ่ม แต่ $K$ คงเดิมที่อุณหภูมิเดิม",
    },
    {
      stem: "สมดุล $\\mathrm{CaCO_3(s)\\rightleftharpoons CaO(s)+CO_2(g)}$ ในภาชนะปิดที่มีของแข็งทั้งสองชนิด การเติม CaCO₃(s) เล็กน้อยมีผลอย่างไร",
      choices: ["เพิ่มความดันสมดุลของ CO₂", "ลดความดันสมดุลของ CO₂", "ไม่เปลี่ยนความดันสมดุลของ CO₂", "ทำให้ K เป็นศูนย์"],
      correct: 2,
      explanation: "กิจกรรมของของแข็งบริสุทธิ์ไม่อยู่ในนิพจน์ K เมื่อยังมีทั้งสองเฟสของแข็ง ปริมาณของแข็งเพิ่มไม่เปลี่ยนความดัน CO₂ ที่สมดุล",
    },
    {
      stem: "ปฏิกิริยา $\\mathrm{A(g)+B(g)\\rightleftharpoons C(g)+D(g)}$ มีโมลแก๊สรวมสองด้านเท่ากัน การลดปริมาตรที่อุณหภูมิคงที่มีผลอย่างไร",
      choices: ["เลื่อนไปขวา", "เลื่อนไปซ้าย", "ไม่ทำให้เลื่อนจากผลความดันเพียงอย่างเดียว", "ทำให้ K เพิ่ม"],
      correct: 2,
      explanation: "เมื่อจำนวนโมลแก๊สรวมเท่ากัน การเปลี่ยนปริมาตรคูณความดันย่อยทุกชนิดในสัดส่วนเดียวกันและไม่ให้แรงขับสุทธิไปด้านใด",
    },
    {
      stem: "เติมแก๊สเฉื่อยลงในระบบแก๊สที่สมดุล โดยปริมาตรและอุณหภูมิคงที่ ผลต่อความดันย่อยของสารที่ทำปฏิกิริยาเป็นอย่างไร",
      choices: ["เพิ่มทุกชนิด", "ลดทุกชนิด", "คงเดิม", "เป็นศูนย์"],
      correct: 2,
      explanation: "ที่ V และ T คงที่ ความดันย่อย $P_i=n_iRT/V$ ของสารเดิมไม่เปลี่ยน แม้ความดันรวมเพิ่ม ระบบจึงไม่เลื่อนจากการเติมแก๊สเฉื่อยกรณีนี้",
    },
    {
      stem: "ในกระบวนการฮาเบอร์ เหตุใดอุตสาหกรรมไม่ใช้อุณหภูมิต่ำมากที่สุดทั้งที่สมดุลคายความร้อนให้ผลผลิต NH₃ สูง",
      choices: ["เพราะ N₂ จะหายไป", "เพราะอัตราปฏิกิริยาช้าเกินคุ้ม", "เพราะ K เป็นศูนย์", "เพราะตัวเร่งหยุดสมดุล"],
      correct: 1,
      explanation: "อุณหภูมิต่ำเอื้อผลได้สมดุลของปฏิกิริยาคายความร้อน แต่ทำให้อัตราช้า อุตสาหกรรมจึงเลือกอุณหภูมิประนีประนอมร่วมกับความดันสูงและตัวเร่ง",
    },
  ];
  leChatelierCases.forEach((item, index) => list.push(question(
    topic,
    "หลักเลอชาเตอลิเยร์และการประยุกต์",
    item.stem,
    item.choices,
    item.correct,
    `**หลักคิด:** ${item.explanation}`,
    2 + (index % 3),
    index === 5 ? HABER_IMAGE : EQUILIBRIUM_IMAGE,
  )));

  const applicationCases = [
    {
      stem: "ผู้ป่วยหายใจเร็วทำให้ CO₂ ในเลือดลดลง สำหรับ $\\mathrm{CO_2+H_2O\\rightleftharpoons H_2CO_3\\rightleftharpoons H^++HCO_3^-}$ ค่า pH เลือดมีแนวโน้มอย่างไร",
      choices: ["ลดลงเพราะ H⁺ เพิ่ม", "สูงขึ้นเพราะสมดุลเลื่อนไปซ้ายและ H⁺ ลด", "ไม่เปลี่ยน", "เป็นกลางเท่ากับ 7 เสมอ"],
      correct: 1,
      explanation: "CO₂ ลดคือดึงสารตั้งต้นออก ระบบเลื่อนไปซ้ายและใช้ H⁺ ทำให้ pH สูงขึ้น เกิดแนวโน้ม respiratory alkalosis",
    },
    {
      stem: "น้ำฝนมี CO₂ มากขึ้น สมดุล $\\mathrm{CaCO_3(s)+CO_2+H_2O\\rightleftharpoons Ca^{2+}+2HCO_3^-}$ เปลี่ยนอย่างไร",
      choices: ["เลื่อนไปขวา หินปูนละลายมากขึ้น", "เลื่อนไปซ้าย หินปูนเกิดเร็วขึ้นเสมอ", "ไม่เปลี่ยนเพราะ CaCO₃ เป็นของแข็ง", "K กลายเป็นศูนย์"],
      correct: 0,
      explanation: "CO₂ เป็นสารตั้งต้นในสมดุลรวม การเพิ่ม CO₂ ผลักสมดุลไปขวา จึงช่วยละลายหินปูนและเกี่ยวข้องกับการเกิดถ้ำ",
    },
    {
      stem: "เปิดฝาขวดน้ำอัดลมแล้วเกิดฟอง เพราะเหตุใด",
      choices: ["ความดันเหนือของเหลวลด สมดุลการละลาย CO₂ เลื่อนไปเป็นแก๊ส", "อุณหภูมิเป็นศูนย์ทันที", "CO₂ เปลี่ยนเป็น O₂", "ตัวเร่งในฝาขวดเริ่มทำงาน"],
      correct: 0,
      explanation: "การเปิดฝาลดความดันย่อย CO₂ เหนือสารละลาย ความสามารถละลายลดลงและ CO₂ จึงออกจากของเหลวเป็นฟอง",
    },
    {
      stem: "ในกระบวนการสัมผัส $\\mathrm{2SO_2+O_2\\rightleftharpoons2SO_3}$ ซึ่งคายความร้อน การเพิ่มความดันมีผลต่อผลได้ SO₃ อย่างไร",
      choices: ["เพิ่ม เพราะด้านผลิตภัณฑ์มีโมลแก๊สน้อยกว่า", "ลด เพราะด้านผลิตภัณฑ์มีโมลแก๊สมากกว่า", "ไม่เปลี่ยนเพราะเป็นปฏิกิริยาคายความร้อน", "ทำให้ K ลดโดยตรง"],
      correct: 0,
      explanation: "ซ้ายมี 3 mol gas ขวามี 2 mol gas ความดันสูงจึงเอื้อด้าน SO₃ ส่วน K จะเปลี่ยนจากอุณหภูมิ ไม่ใช่ความดันโดยตรง",
    },
    {
      stem: "การเอาผลิตภัณฑ์ NH₃ ออกจากระบบฮาเบอร์อย่างต่อเนื่องช่วยอย่างไร",
      choices: ["สมดุลเลื่อนไปขวาเพื่อสร้าง NH₃ เพิ่ม", "สมดุลเลื่อนไปซ้าย", "ทำให้ตัวเร่งหมดสภาพ", "ทำให้ K เป็นอนันต์"],
      correct: 0,
      explanation: "การดึงผลิตภัณฑ์ออกทำให้ Q ลดต่ำกว่า K ระบบจึงเกิดปฏิกิริยาไปข้างหน้าเพื่อสร้าง NH₃ ชดเชย",
    },
    {
      stem: "ถ้าเพิ่มอุณหภูมิแล้วค่า $K$ ของปฏิกิริยาหนึ่งเพิ่มขึ้น ปฏิกิริยาไปข้างหน้าน่าจะเป็นแบบใด",
      choices: ["ดูดความร้อน", "คายความร้อน", "ไม่มีการเปลี่ยนพลังงาน", "สรุปไม่ได้แม้ทราบแนวโน้ม K"],
      correct: 0,
      explanation: "ความร้อนเอื้อทิศดูดความร้อน หากเพิ่ม T แล้ว K เพิ่ม แปลว่าสมดุลเอียงไปผลิตภัณฑ์มากขึ้น จึงชี้ว่าทิศไปข้างหน้าเป็นดูดความร้อน",
    },
  ];
  applicationCases.forEach((item, index) => list.push(question(
    topic,
    "สมดุลในชีวิตและอุตสาหกรรม",
    item.stem,
    item.choices,
    item.correct,
    `**หลักคิด:** ${item.explanation}`,
    3 + (index % 2),
    index === 3 || index === 4 ? HABER_IMAGE : EQUILIBRIUM_IMAGE,
  )));

  return list;
}

function buildExtraStoichiometryQuestions() {
  const topic = "ปริมาณสัมพันธ์";
  const cases = [
    { stem: "เผา Mg 4.80 g กับ O₂ มากเกินพอ ตาม $\\mathrm{2Mg+O_2\\rightarrow2MgO}$ จะได้ MgO กี่กรัม (Mg=24, O=16)", value: 8.0, unit: "g", calc: "n(Mg)=4.80/24=0.200 mol; อัตราส่วน 1:1 จึงได้ MgO 0.200 mol หรือ 8.00 g" },
    { stem: "สลาย $\\mathrm{CaCO_3}$ 25.0 g สมบูรณ์ ตาม $\\mathrm{CaCO_3\\rightarrow CaO+CO_2}$ จะได้ CO₂ กี่โมล (CaCO₃=100 g/mol)", value: 0.25, unit: "mol", calc: "n(CaCO₃)=25.0/100=0.250 mol และอัตราส่วน CaCO₃:CO₂ = 1:1" },
    { stem: "ทำปฏิกิริยา H₂ 6.0 mol กับ O₂ 2.0 mol ตาม $\\mathrm{2H_2+O_2\\rightarrow2H_2O}$ จะเกิด H₂O กี่โมล", value: 4.0, unit: "mol", calc: "O₂ เป็นสารกำหนดปริมาณ 2.0 mol ให้ H₂O 4.0 mol และใช้ H₂ 4.0 mol" },
    { stem: "ผลได้ตามทฤษฎีของผลิตภัณฑ์เท่ากับ 12.0 g แต่ได้จริง 9.0 g ผลได้ร้อยละเท่าใด", value: 75, unit: "\\%", calc: "\\%yield=(9.0/12.0)100=75\\%" },
    { stem: "NaOH 0.200 M ปริมาตร 25.0 mL ทำปฏิกิริยาพอดีกับ HCl ปริมาตร 20.0 mL ความเข้มข้น HCl เท่าใด", value: 0.25, unit: "mol\\,L^{-1}", calc: "สมการ 1:1; M_HCl=(0.200\\times25.0)/20.0=0.250 M" },
    { stem: "ต้องใช้ O₂ กี่โมลเพื่อเผา CH₄ 1.50 mol สมบูรณ์ ตาม $\\mathrm{CH_4+2O_2\\rightarrow CO_2+2H_2O}$", value: 3.0, unit: "mol", calc: "อัตราส่วน CH₄:O₂ = 1:2 จึงใช้ O₂ = 1.50(2)=3.00 mol" },
    { stem: "ตะกอน AgCl 14.35 g คิดเป็น AgCl กี่โมล (AgCl=143.5 g/mol)", value: 0.10, unit: "mol", calc: "n=14.35/143.5=0.1000 mol" },
    { stem: "สาร A 2 mol ให้ B 3 mol และ B 1 mol ให้ C 2 mol ถ้าเริ่ม A 4 mol จะได้ C สูงสุดกี่โมล", value: 12, unit: "mol", calc: "4 mol A ให้ 6 mol B และให้ C = 6(2)=12 mol" },
    { stem: "แก๊ส N₂ 5.6 L ที่ STP ทำปฏิกิริยากับ H₂ มากเกินพอ ตาม $\\mathrm{N_2+3H_2\\rightarrow2NH_3}$ จะได้ NH₃ กี่โมล (22.4 L/mol)", value: 0.50, unit: "mol", calc: "n(N₂)=5.6/22.4=0.25 mol; ได้ NH₃=0.25(2)=0.50 mol" },
    { stem: "สารละลาย Na₂CO₃ 0.100 M ปริมาตร 50.0 mL มี Na₂CO₃ กี่โมล", value: 0.005, unit: "mol", calc: "n=MV=0.100\\times0.0500=0.00500 mol" },
    { stem: "เผาสารไฮเดรต 5.00 g เหลือเกลือแอนไฮดรัส 3.20 g มวลน้ำที่สูญเสียเท่าใด", value: 1.80, unit: "g", calc: "มวลน้ำ = มวลก่อนเผา - มวลหลังเผา = 5.00-3.20=1.80 g" },
    { stem: "สมการดุล $\\mathrm{Al+O_2\\rightarrow Al_2O_3}$ มีผลรวมสัมประสิทธิ์จำนวนเต็มต่ำสุดเท่าใด", value: 9, unit: "", calc: "ดุลได้ 4Al+3O₂→2Al₂O₃ ผลรวม = 4+3+2=9" },
  ];
  return cases.map((item, index) => numericQuestion({
    topic,
    subtopic: index % 3 === 2 ? "สารกำหนดปริมาณและหลายขั้น" : "คำนวณจากสมการเคมี",
    stem: item.stem,
    value: item.value,
    unit: item.unit,
    distractors: [item.value * 2, item.value / 2, item.value * 1.5],
    slot: index % 4,
    explanation: `แปลงข้อมูลเข้าสู่โมล เทียบสัมประสิทธิ์ แล้วแปลงเป็นหน่วยที่ถาม: $${item.calc}$`,
    difficulty: 2 + (index % 3),
    image: "file:///C:/Users/ASUS/Desktop/newpons/public/images/ch05/titration-mole-bridge-diagram.svg",
  }));
}

module.exports = {
  buildKineticsQuestions,
  buildEquilibriumQuestions,
  buildExtraStoichiometryQuestions,
};
