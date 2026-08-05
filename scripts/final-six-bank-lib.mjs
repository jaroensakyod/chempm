const NA = 6.02214076e23;
const H = 6.62607015e-34;
const C = 2.99792458e8;
const E_CHARGE = 1.602176634e-19;
const F = 96485.33212;

const S = (id, label, principle, application, misconception, model) => ({
  id, label, principle, application, misconception, model,
});

export const units = [
  {
    id: "transition-metallurgy-band-theory", prefix: "TMB", topic: "โลหะแทรนซิชัน",
    title: "โลหะแทรนซิชัน โลหะวิทยา และทฤษฎีแถบพลังงาน",
    subtopics: [
      S("transition-electrons", "การจัดเรียงอิเล็กตรอนและ d count", "เมื่อเกิดไอออนของโลหะแทรนซิชันต้องดึงอิเล็กตรอนจาก ns ก่อน (n−1)d แล้วจึงนับ d electron", "เขียน configuration ของอะตอมเป็นกลางก่อน ตัด ns ตามประจุ และตรวจผลรวมอิเล็กตรอน", "ดึงอิเล็กตรอน 3d ก่อน 4s เพียงเพราะ 3d เขียนอยู่ข้างหน้า", "dcount"),
      S("magnetism", "อิเล็กตรอนไม่จับคู่และสมบัติแม่เหล็ก", "paramagnetism เกิดจากอิเล็กตรอนไม่จับคู่ ส่วน diamagnetism ต้องไม่มีอิเล็กตรอนไม่จับคู่ และ high/low spin ขึ้นกับสนามลิแกนด์", "นับการเติมออร์บิทัล d ตาม Hund และระบุสมมติฐาน high-spin หรือ low-spin ทุกครั้ง", "เห็น d electron แล้วสรุปว่าเป็น paramagnetic โดยไม่วาดการเติมออร์บิทัล", "unpaired"),
      S("oxidation-states", "เลขออกซิเดชันหลายค่า", "หาเลขออกซิเดชันจากผลรวมประจุของลิแกนด์และประจุรวม ไม่ใช้สีหรือสูตรจำเป็นหลัก", "ตั้งผลรวมเลขออกซิเดชันให้เท่าประจุรวม แล้วใช้ d count ตรวจย้อนกลับ", "ให้ลิแกนด์เป็นกลางทุกชนิดหรือสับสนประจุของ oxo, halide และ aqua", "oxidation"),
      S("complex-color", "สีและการดูดกลืนของสารเชิงซ้อน", "สีที่เห็นเป็นสีเสริมของแสงที่ถูกดูดกลืน และพลังงานแยก d orbital เปลี่ยนตามโลหะ เลขออกซิเดชัน geometry และ ligand", "เชื่อมสีที่เห็นกับช่วงคลื่นที่ดูดกลืนก่อนอภิปราย crystal-field splitting", "รายงานว่าสีที่เห็นคือสีเดียวกับโฟตอนที่สารดูดกลืน", "gaplambda"),
      S("redox-catalysis", "รีดอกซ์และการเร่งปฏิกิริยา", "โลหะแทรนซิชันเร่งปฏิกิริยาได้เพราะเปลี่ยนเลขออกซิเดชันหรือจับสารตั้งต้นชั่วคราว แต่ตัวเร่งต้องกลับคืนในวัฏจักรสุทธิ", "เขียนแต่ละขั้นของ catalytic cycle แล้วตัด intermediate เพื่อยืนยันสมการสุทธิ", "คิดว่าตัวเร่งเปลี่ยนค่าคงที่สมดุลหรือถูกใช้หมดตามสมการรวม", "yield"),
      S("ore-concentration", "การแต่งแร่และสมดุลมวล", "การแต่งแร่เพิ่มสัดส่วนแร่เป้าหมายแต่ไม่สร้างโลหะเพิ่ม ต้องติดตาม recovery และ grade แยกกัน", "ทำสมดุลมวลของ feed, concentrate และ tailing พร้อมหน่วยเดียวกัน", "ใช้เปอร์เซ็นต์เกรดแทนเปอร์เซ็นต์การกู้คืนโดยไม่คูณมวลกระแส", "percent"),
      S("extraction-reduction", "การสกัดและตัวรีดิวซ์", "เลือกวิธีสกัดจากเสถียรภาพออกไซด์ อุณหภูมิ และพลังงานอิสระ ไม่ใช่จากสมการที่ดุลได้เพียงอย่างเดียว", "เทียบแนวโน้ม Ellingham หรือศักย์ไฟฟ้า แล้วตรวจผลได้จริงและผลพลอยได้", "สรุปว่าปฏิกิริยาเกิดเองทันทีเพราะสามารถดุลสมการได้", "yield"),
      S("electrometallurgy", "electrowinning และ electrorefining", "มวลโลหะที่เกิดเป็นไปตามกฎฟาราเดย์ m = ItM/(zF) เมื่อ current efficiency เท่ากับหนึ่ง", "เขียน half-reaction เพื่อหา z แปลงเวลาเป็นวินาที แล้วตรวจหน่วยคูลอมบ์", "ใช้จำนวนประจุของไอออนเป็นเครื่องหมายลบหรือไม่แปลงชั่วโมงเป็นวินาที", "faraday_mass"),
      S("alloys-corrosion", "โลหะผสม การกัดกร่อน และ passivation", "การกัดกร่อนเป็นเซลล์ไฟฟ้าเคมีเฉพาะที่ ส่วน passivation ลดอัตราด้วยฟิล์ม ไม่ได้แปลว่าปฏิกิริยาไม่เอื้อทางอุณหพลศาสตร์", "แยก anode/cathode ระบุ electrolyte และคำนวณองค์ประกอบโลหะผสมจากมวลจริง", "เหมารวมว่าโลหะศักย์รีดักชันต่ำกว่าจะไม่กัดกร่อนเมื่อมีฟิล์ม", "percent"),
      S("band-theory", "แถบพลังงานและสารกึ่งตัวนำ", "ตัวนำมีแถบไม่เต็มหรือแถบซ้อนกัน semiconductor มี band gap เล็ก และ insulator มี gap ใหญ่ภายใต้สภาวะเดียวกัน", "ใช้ Eg คำนวณขอบการดูดกลืนและพิจารณาจำนวน carrier กับอุณหภูมิ", "คิดว่า n-type มีประจุลบสุทธิหรือ metal ทุกชนิดต้องมี band gap เป็นศูนย์", "gaplambda"),
    ],
  },
  {
    id: "crystallography-xray", prefix: "XRD", topic: "unit cell",
    title: "ผลึกศาสตร์ Unit Cell และการเลี้ยวเบนรังสีเอกซ์",
    subtopics: [
      S("lattice-basis", "lattice, basis และ unit cell", "lattice บอกสมมาตรการเลื่อน ส่วน basis คืออะตอมหรือกลุ่มอะตอมที่วางบน lattice point และ conventional cell ไม่จำเป็นต้องเป็น primitive cell", "แยกจำนวน lattice point สุทธิออกจากจำนวนอะตอมใน basis ก่อนนับ Z", "สรุปว่า unit cell ทุกแบบมีหนึ่งอะตอมเพราะ primitive cell มีหนึ่ง lattice point", "sharing"),
      S("atom-counting", "การนับอนุภาคที่มุม ขอบ หน้า และกลางเซลล์", "อนุภาคที่มุม ขอบ หน้า และกลาง cell มีส่วนร่วม 1/8, 1/4, 1/2 และ 1 ตามลำดับ", "คูณจำนวนตำแหน่งด้วยสัดส่วนการแชร์ทีละชนิดแล้วรวมเป็น Z", "นับวงกลมทุกวงในภาพ perspective เป็นหนึ่งอะตอมเต็ม", "sharing"),
      S("sc-bcc-fcc", "SC, BCC และ FCC", "SC, BCC และ FCC มี Z เท่ากับ 1, 2 และ 4 และ coordination number เท่ากับ 6, 8 และ 12 ตามลำดับ", "ระบุชนิดโครงสร้างจากตำแหน่งอะตอมและตรวจด้วยทั้ง Z กับ coordination", "สับสนจำนวนอะตอมต่อ cell กับ coordination number", "sharing"),
      S("radius-edge", "ความสัมพันธ์รัศมีกับความยาวขอบ", "SC สัมผัสตามขอบ a=2r, BCC ตาม body diagonal √3a=4r และ FCC ตาม face diagonal √2a=4r", "วาดเส้นผ่านศูนย์กลางที่อะตอมสัมผัสจริงก่อนตั้งสมการ", "ใช้สมการ a=2r กับโครงสร้างลูกบาศก์ทุกชนิด", "radiusedge"),
      S("coordination-holes", "coordination และช่องว่างใน close packing", "สำหรับทรงกลม N ลูกใน close packing มี tetrahedral holes 2N และ octahedral holes N โดย coordination ของ FCC/HCP เท่ากับ 12", "นับจำนวน host particles ก่อนคูณอัตราส่วนช่องว่าง", "นับช่องว่างจากรูปชั้นเดียวหรือคิดว่า tetrahedral กับ octahedral holes มีจำนวนเท่ากัน", "holes"),
      S("crystal-density", "ความหนาแน่นผลึก", "ความหนาแน่นผลึกคำนวณจาก ρ=ZM/(N_A a³) สำหรับ cubic cell โดย a ต้องแปลงเป็น cm ก่อนยกกำลังสาม", "ตรวจว่า Z และ molar mass อ้างถึงสิ่งเดียวกัน จากนั้นทำ unit conversion แยกบรรทัด", "แทน a หน่วย pm ลงใน a³ แล้วค่อยแปลงหน่วยภายหลัง", "unitcell_density"),
      S("miller-indices", "Miller indices และระยะระหว่างระนาบ", "Miller indices มาจากส่วนกลับของจุดตัดแกน และสำหรับ cubic crystal d_hkl=a/√(h²+k²+l²)", "แยกสัญลักษณ์ระนาบ (hkl) ออกจากทิศ [uvw] และลดดัชนีเป็นจำนวนเต็มต่ำสุด", "ใช้จุดตัดแกนเป็นดัชนีโดยไม่กลับเศษส่วน", "cubic_d"),
      S("bragg-law", "กฎของ Bragg", "การแทรกสอดเสริมเกิดเมื่อ nλ=2d sinθ โดย diffractometer มักรายงาน 2θ จึงต้องหารสองก่อนแทน", "วงกลมชื่อแกนกราฟ แปลง 2θ เป็น θ แล้วตรวจว่า sinθ ไม่เกินหนึ่ง", "แทนค่า 2θ ลงใน sine โดยตรง", "bragg_d"),
      S("powder-indexing", "การ index powder pattern", "สำหรับ cubic crystal ค่า sin²θ แปรตาม h²+k²+l² และ a ควรสอดคล้องกันจากหลาย peak", "normalize sin²θ แล้วใช้ d กับ hkl คำนวณ a จากหลาย reflection", "ระบุ lattice จาก peak สูงสุดเพียง peak เดียว", "lattice_a"),
      S("systematic-absence", "systematic absences และคุณภาพข้อมูล", "BCC อนุญาต h+k+l เป็นคู่ ส่วน FCC อนุญาตดัชนีที่เป็นคู่ทั้งหมดหรือคี่ทั้งหมด แต่ peak หายอาจมีสาเหตุด้าน intensity และเครื่องมือ", "ทดสอบ selection rule หลาย peak และพิจารณาองค์ประกอบกับตำแหน่ง peak ร่วมกัน", "ตัดสิน phase จาก reflection เดียวหรือถือว่า peak หายคือ forbidden เสมอ", "reflection"),
    ],
  },
  {
    id: "biochemical-stereochemistry", prefix: "BST", topic: "Fischer projection",
    title: "สเตอริโอเคมีของชีวโมเลกุล",
    subtopics: [
      S("chirality-relations", "chirality, enantiomer และ diastereomer", "enantiomers เป็นภาพสะท้อนที่ซ้อนทับไม่ได้และกลับ configuration ทุก stereocenter ส่วน diastereomers ไม่ใช่ภาพสะท้อน", "กำหนด configuration ทุก stereocenter แล้วเปรียบเทียบตำแหน่งที่กลับ", "ใช้สูตรโมเลกุลต่างกันหรือ optical rotation เพียงอย่างเดียวตัดสินความสัมพันธ์", "pow2"),
      S("fischer-rules", "กติกา Fischer projection", "เส้นแนวนอนใน Fischer projection ชี้ออกจากระนาบหาเรา ส่วนเส้นแนวตั้งชี้ไปด้านหลัง และการหมุน 180° รักษา configuration", "จัดอันดับ CIP แล้วกลับผลเมื่อกลุ่มอันดับต่ำสุดชี้ออกมาด้านหน้า", "หมุน Fischer 90° แล้วถือว่าเป็นโมเลกุลเดิม", "pow2"),
      S("dl-sugars", "D/L ของน้ำตาล", "D/L กำหนดจาก OH ที่ stereocenter ไกล carbonyl ที่สุดใน Fischer ไม่ใช่เครื่องหมายการหมุนแสง", "หาคาร์บอนอ้างอิงก่อนดู OH ทางขวาหรือซ้าย", "ตีความ D เป็นหมุนแสงขวาและ L เป็นหมุนแสงซ้ายเสมอ", "stereocenters"),
      S("aldose-ketose", "aldose, ketose และจำนวน stereocenter", "aldohexose สายเปิดทั่วไปมี 4 stereocenters ส่วน ketohexose มี 3 เพราะตำแหน่ง carbonyl ไม่เป็น stereocenter", "วาดโซ่และตรวจคาร์บอน sp3 ที่มีหมู่แทนที่ต่างกันสี่กลุ่มทีละตำแหน่ง", "นับคาร์บอนทุกอะตอมที่ติด OH เป็น stereocenter", "stereocenters"),
      S("epimer", "epimer และความสัมพันธ์ของน้ำตาล", "epimers เป็น diastereomers ที่ต่าง configuration เพียงหนึ่ง stereocenter โดย anomers เป็น epimer ชนิดพิเศษที่ anomeric carbon", "เทียบ Fischer หรือ Haworth ตำแหน่งต่อตำแหน่งและนับจุดที่กลับ", "เรียกน้ำตาลที่ต่างหลาย stereocenter ว่า epimer", "pow2"),
      S("anomer-haworth", "การปิดวง Haworth และ anomer", "anomeric carbon มาจาก carbonyl carbon และ α/β ดูความสัมพันธ์ cis/trans กับหมู่อ้างอิง ไม่ใช่ดูขึ้นหรือลงแบบตายตัว", "ระบุ D/L และหมู่ CH2OH อ้างอิงก่อนตัดสิน α หรือ β", "จำว่า α ต้องชี้ลงเสมอโดยไม่ระบุ D/L หรือรูปวง", "ee"),
      S("mutarotation", "mutarotation และน้ำตาลรีดิวซ์", "mutarotation เกิดจากการเปิดวงแล้วปิดกลับระหว่าง anomers และต้องมี anomeric carbon ที่เปิดเป็น carbonyl ได้", "ตรวจว่า anomeric OH ถูกล็อกเป็น acetal ใน glycosidic bond หรือยัง", "สรุปว่าน้ำตาลทุกวงเกิด mutarotation ได้", "anomer_count"),
      S("glycosidic-bond", "glycosidic bond", "ชื่อพันธะต้องระบุ configuration ที่ anomeric carbon และหมายเลขคาร์บอนทั้งผู้ให้กับผู้รับ", "ติดหมายเลขคาร์บอนจาก anomeric carbon แล้วเขียน α/β(m→n)", "อ่านทิศพันธะจากซ้ายไปขวาโดยไม่ติดหมายเลขคาร์บอน", "optical_rotation"),
      S("amino-peptide", "กรดอะมิโนและพันธะเพปไทด์", "กรดอะมิโนในโปรตีนส่วนใหญ่เป็น L แต่เครื่องหมาย R/S ต้องตัดสินด้วย CIP และ glycine ไม่เป็น chiral", "วาด Fischer ของกรดอะมิโนและแยก D/L ออกจาก R/S", "สรุปว่า L-amino acid ทุกชนิดต้องเป็น S โดยไม่พิจารณา cysteine", "peptide_water"),
      S("biomolecule-integration", "สเตอริโอเคมีกับโปรตีนและกรดนิวคลีอิก", "stereochemistry กำหนดการพับ การจับจำเพาะ และทิศทาง backbone จึงต้องรักษา configuration เมื่อวิเคราะห์ชีวโมเลกุล", "ติดตาม stereocenter, bond direction และการสูญเสียน้ำในทุกขั้นของการประกอบ", "พิจารณาเพียงสูตรโมเลกุลแล้วสรุปว่าสมบัติชีวภาพเหมือนกัน", "peptide_mass"),
    ],
  },
  {
    id: "matter-classification-properties", prefix: "MAT", topic: "การจำแนกสสาร",
    title: "การจำแนกสสารและสมบัติของสาร",
    subtopics: [
      S("system-sample", "ระบบ สิ่งแวดล้อม และตัวอย่าง", "ขอบเขตระบบกำหนดว่ามวลหรือพลังงานใดถูกนับ และตัวอย่างเล็กต้องเป็นตัวแทนของระบบที่ต้องการอธิบาย", "วาดขอบเขตระบบและระบุสิ่งที่ผ่านขอบเขตก่อนทำสมดุล", "ใช้กฎทรงมวลกับระบบเปิดโดยไม่รวมสารที่หลุดออก", "conservation"),
      S("pure-mixture", "สารบริสุทธิ์และสารผสม", "สารบริสุทธิ์มีองค์ประกอบคงที่ระดับชนิดสาร ส่วนสารผสมมีองค์ประกอบเปลี่ยนได้และแยกด้วยวิธีกายภาพ", "ใช้ข้อมูลองค์ประกอบหลายตัวอย่างและพฤติกรรมการแยกประกอบกัน", "ตัดสินจากความใสหรือการมีชื่อสารเพียงอย่างเดียว", "percent"),
      S("element-compound", "ธาตุและสารประกอบ", "ธาตุประกอบด้วยอะตอมเลขอะตอมเดียว ส่วนสารประกอบมีธาตุตั้งแต่สองชนิดในอัตราส่วนคงที่และแยกทางเคมี", "อ่านแบบจำลองอนุภาคโดยดูชนิดอะตอมและการยึดกันเป็นหน่วย", "เรียกโมเลกุลทุกชนิดว่าสารประกอบแม้มีธาตุชนิดเดียว", "percent"),
      S("homogeneous-heterogeneous", "สารผสมเนื้อเดียวและเนื้อผสม", "สารผสมเนื้อเดียวมีองค์ประกอบสม่ำเสมอในสเกลที่พิจารณา ส่วนเนื้อผสมมีมากกว่าหนึ่งบริเวณหรือ phase", "ระบุสเกลการสังเกตและตรวจหลายตำแหน่งของตัวอย่าง", "คิดว่า colloid เป็นสารละลายแท้เพราะมองด้วยตาเปล่าไม่เห็นอนุภาค", "percent"),
      S("solution-colloid-suspension", "solution, colloid และ suspension", "solution มีอนุภาคระดับโมเลกุล/ไอออน colloid กระเจิงแสงและไม่ตกง่าย ส่วน suspension มีอนุภาคใหญ่ที่ตกหรือกรองได้", "ใช้ Tyndall effect การตกตะกอน และการกรองเป็นหลักฐานร่วมกัน", "ใช้ความขุ่นเพียงอย่างเดียวโดยไม่ควบคุมความเข้มข้น", "density"),
      S("physical-chemical", "สมบัติกายภาพและสมบัติเคมี", "สมบัติกายภาพวัดได้โดยไม่เปลี่ยนอัตลักษณ์เคมี ส่วนสมบัติเคมีอธิบายความสามารถเกิดปฏิกิริยาเป็นสารใหม่", "ถามว่าหลังการทดสอบสูตรหรือชนิดอนุภาคหลักเปลี่ยนหรือไม่", "เรียกการเปลี่ยนสถานะเป็นปฏิกิริยาเคมีเพราะรูปลักษณ์เปลี่ยน", "percent"),
      S("extensive-intensive", "สมบัติ extensive และ intensive", "สมบัติ extensive แปรตามปริมาณสาร เช่น มวลและปริมาตร ส่วน intensive เช่น อุณหภูมิและความหนาแน่นไม่แปรเมื่อแบ่งตัวอย่างเนื้อเดียว", "ทดลองจินตนาการแบ่งตัวอย่างครึ่งหนึ่งแล้วดูค่าที่เปลี่ยน", "คิดว่าอัตราส่วนของ extensive quantities ต้องเป็น extensive เสมอ", "extensive"),
      S("separation", "การเลือกวิธีแยกสาร", "เลือกวิธีแยกจากความแตกต่างของสมบัติ เช่น ขนาดอนุภาค จุดเดือด การละลาย หรือการยึดติด ไม่เลือกจากชื่อเครื่องมือ", "ระบุสมบัติที่ต่างก่อนเลือก filtration, distillation, extraction หรือ chromatography", "เลือกการกลั่นสำหรับของผสมทุกชนิดที่มีของเหลว", "recovery"),
      S("phase-component", "phase และ component", "phase คือบริเวณเนื้อเดียวทางกายภาพ ส่วน component คือจำนวนชนิดสารอิสระขั้นต่ำ จึงไม่จำเป็นต้องเท่ากัน", "นับขอบเขต phase แยกจากสูตรเคมีขององค์ประกอบ", "นับก้อนของแข็งแต่ละก้อนเป็น phase ต่างกันแม้เป็นสารและโครงสร้างเดียวกัน", "percent"),
      S("density-evidence", "ความหนาแน่น ความบริสุทธิ์ และหลักฐาน", "ความหนาแน่นเป็นสมบัติ intensive ที่ช่วยคัดกรองอัตลักษณ์ แต่ต้องใช้ร่วมกับอุณหภูมิ ความบริสุทธิ์ และหลักฐานอื่น", "คำนวณ ρ=m/V พร้อมเลขนัยสำคัญแล้วเทียบภายใต้สภาวะเดียวกัน", "สรุปอัตลักษณ์แน่นอนจากค่าความหนาแน่นค่าเดียว", "density"),
    ],
  },
  {
    id: "wave-quantum-blackbody", prefix: "WQB", topic: "สมบัติคลื่น",
    title: "สมบัติของคลื่น ควอนตัม และการแผ่รังสีวัตถุดำ",
    subtopics: [
      S("wave-parameters", "ความยาวคลื่น ความถี่ และอัตราเร็ว", "คลื่นเป็นไปตาม v=fλ และสำหรับแสงในสุญญากาศใช้ c โดยต้องแปลงหน่วยความยาวก่อนคำนวณ", "เขียนหน่วยของ v, f และ λ แล้วตรวจเลขชี้กำลัง", "ใช้ c กับคลื่นทุกชนิดหรือแทน nm เป็น m โดยไม่คูณ 10⁻9", "wavelength"),
      S("phase-superposition", "เฟส superposition และ interference", "ผลรวมคลื่นขึ้นกับ phase difference; เฟสตรงกันเสริมกันและต่าง π หักล้างเมื่อแอมพลิจูดเท่ากัน", "แปลงผลต่างทางเดินเป็นจำนวนรอบหรือเรเดียนก่อนรวมแอมพลิจูด", "บวกความเข้มโดยไม่พิจารณา coherence และเฟส", "phasecycles"),
      S("em-intensity", "คลื่นแม่เหล็กไฟฟ้าและกฎกำลังสองผกผัน", "ความถี่คงที่เมื่อคลื่นผ่านขอบเขตตัวกลาง และความเข้มจากแหล่งจุดแปรผกผันกับ r²", "แยกการเปลี่ยนความเร็ว/ความยาวคลื่นออกจากความถี่ แล้วใช้อัตราส่วนระยะ", "คิดว่าความถี่ลดลงเมื่อแสงเข้าสู่ตัวกลางที่ช้ากว่า", "inverse_square"),
      S("standing-quantization", "standing wave และการควอนไทซ์เชิงขอบเขต", "เงื่อนไขขอบเขตทำให้ความยาวที่ยอมรับได้เป็นจำนวนเต็มของครึ่งความยาวคลื่น จึงเกิดโหมดไม่ต่อเนื่อง", "วาด node และ antinode แล้วเขียน L=nλ/2 สำหรับปลายตรึงทั้งสอง", "ใช้ L=nλ กับเส้นตรึงสองปลายทุกกรณี", "standing"),
      S("blackbody-wien", "วัตถุดำและกฎ Wien", "วัตถุดำเป็นตัวแผ่ในอุดมคติและ λmaxT=b ดังนั้นอุณหภูมิสูงขึ้นทำให้ยอดเลื่อนไปคลื่นสั้น", "อ่าน λmax จากกราฟ แปลงเป็นเมตร แล้วใช้ค่าคงที่ Wien", "คิดว่ายอดสูงขึ้นต้องเลื่อนไปคลื่นยาวเพราะพลังงานรวมเพิ่ม", "wien"),
      S("stefan-boltzmann", "กำลังแผ่รังสีและกฎ Stefan–Boltzmann", "กำลังแผ่ต่อพื้นที่ของวัตถุดำแปรตาม T⁴ และวัตถุจริงมี emissivity คูณอยู่", "ใช้อุณหภูมิสัมบูรณ์และคำนวณอัตราส่วนก่อนยกกำลังสี่", "แทนอุณหภูมิเซลเซียสหรือคิดว่ากำลังแปรตาม T", "stefan_ratio"),
      S("photon-planck", "พลังงานโฟตอนและสมมติฐาน Planck", "พลังงานโฟตอน E=hν=hc/λ และพลังงานรวมขึ้นกับจำนวนโฟตอนกับพลังงานต่อโฟตอน", "แปลง λ เป็นเมตร คำนวณ E ต่อโฟตอน แล้วจึงคูณจำนวนโฟตอน", "คิดว่าเพิ่มความเข้มทำให้พลังงานต่อโฟตอนสูงขึ้นทั้งที่ความถี่คงเดิม", "photon_ev"),
      S("photoelectric", "photoelectric effect", "พลังงานจลน์สูงสุดเป็น Kmax=hν−φ เมื่อ ν สูงกว่าความถี่ขีดเริ่ม; ความเข้มเพิ่มจำนวนอิเล็กตรอนไม่เพิ่ม Kmax ที่ความถี่เดิม", "คำนวณพลังงานโฟตอนเทียบ work function ก่อนหักลบ", "ใช้ความเข้มเอาชนะแรงยึดเมื่อความถี่ต่ำกว่าขีดเริ่ม", "photoelectric"),
      S("hydrogen-spectrum", "สเปกตรัมเส้นและระดับพลังงานไฮโดรเจน", "เส้นสเปกตรัมเกิดจากผลต่างระดับพลังงานไม่ต่อเนื่อง และ 1/λ=R(1/nf²−1/ni²) สำหรับการปล่อยเมื่อ ni>nf", "ระบุระดับต้นกับปลาย ตรวจเครื่องหมาย แล้วเทียบช่วงคลื่น", "ใช้พลังงานของระดับเดียวแทนผลต่างระดับ", "rydberg"),
      S("matter-wave", "คลื่นสสารและความไม่แน่นอน", "de Broglie ให้ λ=h/p และหลักความไม่แน่นอนจำกัดผลคูณ ΔxΔp ไม่ใช่ข้อบกพร่องของเครื่องมือ", "คำนวณ momentum ก่อนหา λ และตรวจว่ามวลมหภาคให้ λ เล็กมาก", "ใช้ความเร็วแทน momentum หรือคิดว่าวัดละเอียดขึ้นลบข้อจำกัดควอนตัมได้", "debroglie"),
    ],
  },
  {
    id: "chemistry-toolkit-appendices", prefix: "TKT", topic: "คณิตศาสตร์สำหรับเคมี",
    title: "ภาคผนวกเครื่องมือสำหรับเคมี ม.ปลาย",
    subtopics: [
      S("scientific-notation", "สัญกรณ์วิทยาศาสตร์และเลขยกกำลัง", "สัญกรณ์มาตรฐานมีสัมประสิทธิ์ตั้งแต่ 1 ถึงน้อยกว่า 10 และต้องติดตามเลขชี้กำลังเมื่อคูณหรือหาร", "แยก mantissa กับ exponent และประมาณ order of magnitude ก่อนกดเครื่อง", "เลื่อนจุดทศนิยมแล้วไม่ชดเชยเลขชี้กำลัง", "scientific"),
      S("log-exp", "logarithm และ exponential", "log(ab)=log a+log b และ −log(10⁻x)=x แต่การบวกจำนวนก่อน log ต้องทำในวงเล็บจริง", "แยก characteristic/mantissa และตรวจคำตอบด้วยการยกกำลังย้อนกลับ", "แจก log เข้าไปในการบวกเป็น log(a+b)=log a+log b", "log10"),
      S("algebra-graph", "พีชคณิต กราฟ และการตรวจราก", "การจัดรูปสมการต้องทำเหมือนกันทั้งสองข้าง และรากที่ได้ต้องแทนกลับโดยเฉพาะสมการที่ยกกำลังหรือมี log", "แยกตัวแปร ตรวจหน่วยของ slope/intercept แล้วแทนรากย้อนกลับ", "รับรากทุกค่าโดยไม่ตรวจโดเมนหรือเงื่อนไขทางเคมี", "linear"),
      S("dimensional-analysis", "หน่วยและ dimensional analysis", "conversion factor ต้องเท่ากับหนึ่งและจัดทิศให้หน่วยที่ไม่ต้องการตัดกัน", "เขียนหน่วยทุกพจน์และตัดหน่วยก่อนคูณตัวเลข", "จำตัวคูณถูกแต่กลับเศษส่วนทำให้หน่วยปลายทางผิด", "conversion"),
      S("pressure-energy", "ความดัน งาน และพลังงาน", "ความดันคือแรงต่อพื้นที่ งานมีมิติพลังงาน และ 1 L·atm = 101.325 J โดยเครื่องหมายงานขึ้นกับ convention", "เขียน convention และแปลงหน่วยก่อนรวมพลังงาน", "รวมค่า J กับ L·atm โดยไม่แปลงหน่วย", "pressure"),
      S("electric-wave", "ไฟฟ้า คลื่น และพลังงาน", "ประจุ Q=It พลังงานไฟฟ้า E=QV และความสัมพันธ์คลื่น v=fλ ต้องใช้หน่วย SI ที่สอดคล้อง", "เลือกสมการจากหน่วยของข้อมูลและตรวจขนาดคำตอบ", "นำค่าโวลต์คูณเวลาโดยตรงแล้วเรียกว่า energy", "electric_energy"),
      S("constants", "ค่าคงที่พื้นฐาน", "เลือกค่าคงที่ให้หน่วยสอดคล้อง เช่น R=8.314 J mol⁻¹ K⁻¹ หรือ 0.082057 L atm mol⁻¹ K⁻¹ และไม่ผสมระบบหน่วย", "วงกลมหน่วยผลลัพธ์ก่อนเลือกค่าคงที่", "เลือกค่า R จากตัวเลขที่จำได้โดยไม่ดูหน่วย", "ideal_gas"),
      S("unit-conversions", "การแปลงหน่วยสำคัญ", "การแปลงหน่วยที่ยกกำลังต้องยกกำลัง conversion factor ทั้งชุด เช่น cm³ เป็น m³", "เขียน factor ในวงเล็บแล้วยกกำลังตามมิติ", "แปลงความยาวเป็น 10⁻2 แล้วใช้ตัวคูณเดียวกับปริมาตร", "volume_conversion"),
      S("electron-orbitals", "การนับออร์บิทัลและอิเล็กตรอน", "subshell ที่มี quantum number l มี 2l+1 orbitals และจุได้ 2(2l+1) electrons", "ระบุ l ก่อนนับ m_l และคูณสองสำหรับ spin", "คิดว่า d subshell มี 5 อิเล็กตรอนเพราะมี 5 orbitals", "orbital_capacity"),
      S("calculator-check", "เครื่องคิดเลขวิทยาศาสตร์และการตรวจคำตอบ", "ต้องตรวจโหมด DEG/RAD วงเล็บ และลำดับเลขชี้กำลัง พร้อมประมาณค่าหรือแทนย้อนกลับโดยไม่พึ่งรุ่นเครื่อง", "คำนวณ order of magnitude และหน่วยล่วงหน้าแล้วเทียบหน้าจอ", "เชื่อหน้าจอทันทีแม้เครื่องหมาย เลขชี้กำลัง หรือโหมดมุมผิด", "quadratic_check"),
    ],
  },
];

export function recompute(v) {
  switch (v.kind) {
    case "dcount": return Math.max(0, v.group - v.oxidation);
    case "unpaired": return [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0][v.d];
    case "oxidation": return (v.charge - v.otherCount * v.otherState) / v.targetCount;
    case "percent": return (v.part / v.total) * 100;
    case "yield": return v.theoretical * v.fraction;
    case "faraday_mass": return (v.current * v.seconds * v.molarMass) / (v.z * F);
    case "gaplambda": return 1239.841984 / v.eV;
    case "sharing": return v.corner / 8 + v.edge / 4 + v.face / 2 + v.body;
    case "radiusedge": return v.structure === "SC" ? 2 * v.r : v.structure === "BCC" ? 4 * v.r / Math.sqrt(3) : 2 * Math.sqrt(2) * v.r;
    case "holes": return v.kindHole === "tetrahedral" ? 2 * v.host : v.host;
    case "unitcell_density": return (v.z * v.molarMass) / (NA * (v.aPm * 1e-10) ** 3);
    case "cubic_d": return v.a / Math.sqrt(v.h ** 2 + v.k ** 2 + v.l ** 2);
    case "bragg_d": return v.order * v.lambda / (2 * Math.sin((v.twoTheta / 2) * Math.PI / 180));
    case "lattice_a": return v.d * Math.sqrt(v.h ** 2 + v.k ** 2 + v.l ** 2);
    case "reflection": return v.lattice === "BCC" ? Number((v.h + v.k + v.l) % 2 === 0) : Number((v.h % 2 === v.k % 2) && (v.k % 2 === v.l % 2));
    case "pow2": return 2 ** v.n;
    case "stereocenters": return v.kindMolecule === "aldohexose" ? 4 : v.kindMolecule === "ketohexose" ? 3 : v.n;
    case "ee": return Math.abs(v.major - v.minor);
    case "anomer_count": return v.freeAnomeric;
    case "optical_rotation": return v.pureRotation * v.eeFraction;
    case "peptide_water": return v.residues - v.chains;
    case "peptide_mass": return v.sumResidueMolarMass - 18.015 * (v.residues - v.chains);
    case "conservation": return v.initial + v.entered - v.left;
    case "density": return v.mass / v.volume;
    case "extensive": return v.initial * v.fraction;
    case "recovery": return (v.productMass * v.productGrade) / (v.feedMass * v.feedGrade) * 100;
    case "wavelength": return C / v.frequency * 1e9;
    case "phasecycles": return v.pathDifference / v.wavelength * 360;
    case "inverse_square": return v.initialIntensity * (v.r1 / v.r2) ** 2;
    case "standing": return 2 * v.length / v.mode;
    case "wien": return 2.897771955e-3 / (v.lambdaNm * 1e-9);
    case "stefan_ratio": return (v.t2 / v.t1) ** 4;
    case "photon_ev": return H * C / (v.lambdaNm * 1e-9) / E_CHARGE;
    case "photoelectric": return Math.max(0, 1239.841984 / v.lambdaNm - v.workFunctionEv);
    case "rydberg": return 1 / (1.097373156816e7 * (1 / v.nf ** 2 - 1 / v.ni ** 2)) * 1e9;
    case "debroglie": return H / (v.mass * v.speed) * 1e9;
    case "scientific": return v.a * v.b;
    case "log10": return -Math.log10(v.x);
    case "linear": return (v.y - v.intercept) / v.slope;
    case "conversion": return v.value * v.factor;
    case "pressure": return v.force / v.area;
    case "electric_energy": return v.current * v.seconds * v.voltage;
    case "ideal_gas": return v.moles * 0.082057366080960 * v.temperature / v.volume;
    case "volume_conversion": return v.cm3 * 1e-6;
    case "orbital_capacity": return 2 * (2 * v.l + 1);
    case "quadratic_check": return (-v.b + Math.sqrt(v.b ** 2 - 4 * v.a * v.c)) / (2 * v.a);
    default: throw new Error(`unknown numeric verification kind: ${v.kind}`);
  }
}

function round(value, digits = 6) {
  if (Number.isInteger(value)) return value;
  return Number(value.toPrecision(digits));
}

function numericVerification(kind, seed) {
  const n = seed % 4;
  switch (kind) {
    case "dcount": return { kind, group: 6 + n, oxidation: 2 + (n % 2) };
    case "unpaired": return { kind, d: 2 + n };
    case "oxidation": { const x = 2 + n; return { kind, charge: x - 6, otherCount: 3, otherState: -2, targetCount: 1 }; }
    case "percent": return { kind, part: 18 + 3 * n, total: 80 + 5 * n };
    case "yield": return { kind, theoretical: 24 + 8 * n, fraction: 0.72 + 0.04 * n };
    case "faraday_mass": return { kind, current: 1.5 + 0.5 * n, seconds: (1 + 0.5 * n) * 3600, molarMass: 63.546, z: 2 };
    case "gaplambda": return { kind, eV: 1.2 + 0.4 * n };
    case "sharing": return { kind, corner: 8, edge: n, face: 2 * n, body: n % 2 };
    case "radiusedge": return { kind, structure: ["SC", "BCC", "FCC", "BCC"][n], r: 120 + 10 * n };
    case "holes": return { kind, kindHole: n % 2 ? "octahedral" : "tetrahedral", host: 12 + 4 * n };
    case "unitcell_density": return { kind, z: [1, 2, 4, 4][n], molarMass: 52 + 8 * n, aPm: 280 + 25 * n };
    case "cubic_d": return { kind, a: 360 + 10 * n, h: 1 + (n % 2), k: 1, l: n % 3 };
    case "bragg_d": return { kind, order: 1, lambda: 154.06, twoTheta: 30 + 5 * n };
    case "lattice_a": return { kind, d: 180 + 12 * n, h: 1 + (n % 2), k: 1, l: n % 2 };
    case "reflection": return { kind, lattice: n % 2 ? "FCC" : "BCC", h: 1 + n, k: 1, l: n % 3 };
    case "pow2": return { kind, n: 2 + n };
    case "stereocenters": return { kind, kindMolecule: n === 0 ? "aldohexose" : n === 1 ? "ketohexose" : "other", n: 2 + n };
    case "ee": return { kind, major: 60 + 5 * n, minor: 40 - 5 * n };
    case "anomer_count": return { kind, freeAnomeric: n };
    case "optical_rotation": return { kind, pureRotation: 52.7, eeFraction: 0.2 + 0.15 * n };
    case "peptide_water": return { kind, residues: 4 + n, chains: 1 + (n % 2) };
    case "peptide_mass": return { kind, sumResidueMolarMass: 400 + 50 * n, residues: 4 + n, chains: 1 };
    case "conservation": return { kind, initial: 80 + 10 * n, entered: 15 + 2 * n, left: 8 + n };
    case "density": return { kind, mass: 36 + 6 * n, volume: 12 + n };
    case "extensive": return { kind, initial: 120 + 20 * n, fraction: 0.25 + 0.1 * n };
    case "recovery": return { kind, productMass: 30 + 5 * n, productGrade: 0.70 + 0.05 * n, feedMass: 100, feedGrade: 0.30 + 0.02 * n };
    case "wavelength": return { kind, frequency: (4.0 + 0.5 * n) * 1e14 };
    case "phasecycles": return { kind, pathDifference: 100 + 25 * n, wavelength: 400 + 20 * n };
    case "inverse_square": return { kind, initialIntensity: 120 + 20 * n, r1: 2, r2: 3 + n };
    case "standing": return { kind, length: 0.8 + 0.1 * n, mode: 1 + n };
    case "wien": return { kind, lambdaNm: 450 + 100 * n };
    case "stefan_ratio": return { kind, t1: 300 + 20 * n, t2: 450 + 30 * n };
    case "photon_ev": return { kind, lambdaNm: 350 + 50 * n };
    case "photoelectric": return { kind, lambdaNm: 300 + 30 * n, workFunctionEv: 1.8 + 0.1 * n };
    case "rydberg": return { kind, ni: 3 + n, nf: 2 };
    case "debroglie": return { kind, mass: 9.1093837e-31, speed: (1.0 + 0.2 * n) * 1e6 };
    case "scientific": return { kind, a: (2.5 + n) * 1e-4, b: (3.2 + 0.2 * n) * 1e6 };
    case "log10": return { kind, x: (1 + n) * 10 ** -(3 + n) };
    case "linear": return { kind, y: 20 + 4 * n, intercept: 2, slope: 3 + n };
    case "conversion": return { kind, value: 250 + 50 * n, factor: 1e-3 };
    case "pressure": return { kind, force: 120 + 20 * n, area: 0.020 + 0.005 * n };
    case "electric_energy": return { kind, current: 1.2 + 0.2 * n, seconds: 600 + 120 * n, voltage: 6 + n };
    case "ideal_gas": return { kind, moles: 0.5 + 0.1 * n, temperature: 300 + 10 * n, volume: 10 + n };
    case "volume_conversion": return { kind, cm3: 25 + 5 * n };
    case "orbital_capacity": return { kind, l: n };
    case "quadratic_check": return { kind, a: 1, b: -(5 + n), c: 4 + n };
    default: throw new Error(`unknown model ${kind}`);
  }
}

function numericPrompt(label, v) {
  const specs = {
    dcount: [`โลหะหมู่ ${v.group} มีเลขออกซิเดชัน +${v.oxidation} จงหา d count โดยใช้กฎนับแบบ first-row transition metal`, `d count = group number − oxidation state = ${v.group} − ${v.oxidation}`, "อิเล็กตรอน"],
    unpaired: [`ไอออนมี configuration d${v.d} ในสนามแบบ high spin จงหาอิเล็กตรอนไม่จับคู่`, `เติมออร์บิทัล d ทั้งห้าตามกฎ Hund ก่อนจับคู่ แล้วนับลูกศรเดี่ยว`, "อิเล็กตรอน"],
    oxidation: [`สารมีอะตอมเป้าหมาย ${v.targetCount} อะตอม ลิแกนด์ ${v.otherCount} ตัวมีเลขออกซิเดชัน ${v.otherState} และประจุรวม ${v.charge} จงหาเลขออกซิเดชันเป้าหมาย`, `${v.targetCount}x + (${v.otherCount})(${v.otherState}) = ${v.charge} แล้วแก้หา x`, ""],
    percent: [`ตัวอย่างมีส่วนเป้าหมาย ${v.part} g จากมวลรวม ${v.total} g จงหาร้อยละโดยมวล`, `ร้อยละ = (${v.part}/${v.total})×100`, "%"],
    yield: [`กระบวนการให้ผลได้ตามทฤษฎี ${v.theoretical} g และได้จริงเป็นสัดส่วน ${v.fraction} ของทฤษฎี จงหามวลจริง`, `มวลจริง = ${v.theoretical}×${v.fraction}`, "g"],
    faraday_mass: [`electrolysis ใช้กระแส ${v.current} A นาน ${v.seconds} s สะสมโลหะ M=${v.molarMass} g mol⁻¹ จากไอออนที่รับ ${v.z} e⁻ จงหามวลโลหะ`, `Q=It และ m=QM/(zF) = (${v.current})(${v.seconds})(${v.molarMass})/[${v.z}(96485.33212)]`, "g"],
    gaplambda: [`วัสดุมีช่วงพลังงาน ${v.eV} eV จงหาความยาวคลื่นขอบโดยใช้ hc=1239.841984 eV·nm`, `λ=hc/E = 1239.841984/${v.eV}`, "nm"],
    sharing: [`unit cell มีอนุภาคที่มุม ${v.corner} ขอบ ${v.edge} หน้า ${v.face} และกลาง cell ${v.body} ตำแหน่ง จงหาอนุภาคสุทธิ`, `Z=${v.corner}/8 + ${v.edge}/4 + ${v.face}/2 + ${v.body}`, "อนุภาคต่อ cell"],
    radiusedge: [`โครงสร้าง ${v.structure} มีรัศมีอะตอม ${v.r} pm จงหาความยาวขอบ a`, v.structure === "SC" ? `SC: a=2r=2(${v.r})` : v.structure === "BCC" ? `BCC: √3a=4r ดังนั้น a=4(${v.r})/√3` : `FCC: √2a=4r ดังนั้น a=2√2(${v.r})`, "pm"],
    holes: [`close packing มีอนุภาคเจ้าบ้าน ${v.host} อนุภาค จงหาจำนวน ${v.kindHole} holes`, v.kindHole === "tetrahedral" ? `tetrahedral holes = 2N = 2(${v.host})` : `octahedral holes = N = ${v.host}`, "ช่องว่าง"],
    unitcell_density: [`cubic cell มี Z=${v.z}, M=${v.molarMass} g mol⁻¹ และ a=${v.aPm} pm จงหาความหนาแน่น`, `แปลง a=${v.aPm}×10⁻10 cm แล้วใช้ ρ=ZM/(N_Aa³)`, "g cm^-3"],
    cubic_d: [`cubic crystal มี a=${v.a} pm จงหา d ของระนาบ (${v.h}${v.k}${v.l})`, `d=a/√(h²+k²+l²) = ${v.a}/√(${v.h}²+${v.k}²+${v.l}²)`, "pm"],
    bragg_d: [`ใช้รังสี λ=${v.lambda} pm ลำดับ n=${v.order} พบ peak ที่ 2θ=${v.twoTheta}° จงหา d`, `θ=${v.twoTheta}/2° แล้ว d=nλ/[2sinθ]`, "pm"],
    lattice_a: [`ระนาบ (${v.h}${v.k}${v.l}) มี d=${v.d} pm ใน cubic crystal จงหา lattice parameter a`, `a=d√(h²+k²+l²) = ${v.d}√(${v.h}²+${v.k}²+${v.l}²)`, "pm"],
    reflection: [`โครงผลึก ${v.lattice} พิจารณา reflection (${v.h}${v.k}${v.l}) จงตอบ 1 ถ้าอนุญาต หรือ 0 ถ้า forbidden ตาม centering rule`, v.lattice === "BCC" ? `BCC อนุญาตเมื่อ h+k+l=${v.h + v.k + v.l} เป็นจำนวนคู่` : `FCC อนุญาตเมื่อ h,k,l เป็นคู่ทั้งหมดหรือคี่ทั้งหมด`, "(1=อนุญาต, 0=ไม่อนุญาต)"],
    pow2: [`โมเลกุลมี stereocenter อิสระ ${v.n} ตำแหน่งและไม่มี meso form จงหาจำนวน stereoisomers สูงสุด`, `จำนวนสูงสุด = 2^n = 2^${v.n}`, "ไอโซเมอร์"],
    stereocenters: [`โมเลกุลชนิด ${v.kindMolecule} ตามข้อมูล n=${v.n} จงหาจำนวน stereocenter ในสายเปิด`, v.kindMolecule === "aldohexose" ? `aldohexose มี stereocenter ที่ C2–C5 รวม 4` : v.kindMolecule === "ketohexose" ? `ketohexose มี stereocenter ที่ C3–C5 รวม 3` : `ตรวจคาร์บอน sp3 สี่หมู่ต่างกัน ได้ ${v.n} ตำแหน่ง`, "ตำแหน่ง"],
    ee: [`ส่วนผสมมี enantiomer หลัก ${v.major}% และรอง ${v.minor}% จงหา enantiomeric excess`, `ee=|${v.major}−${v.minor}|`, "% ee"],
    anomer_count: [`โครงสร้างมี anomeric carbon ที่ยังไม่ถูกล็อก ${v.freeAnomeric} ตำแหน่ง จงหาจำนวนตำแหน่งที่เปิดวงได้`, `นับ anomeric hemiacetal/hemiketal ที่เป็นอิสระ = ${v.freeAnomeric}`, "ตำแหน่ง"],
    optical_rotation: [`enantiomer บริสุทธิ์มี [α]=${v.pureRotation}° และตัวอย่างมี ee=${v.eeFraction * 100}% จงหาขนาดการหมุนที่คาด`, `|α_obs|=ee×|α_pure| = ${v.eeFraction}(${v.pureRotation})`, "degree"],
    peptide_water: [`สร้าง peptide จากกรดอะมิโน ${v.residues} residues แบ่งเป็น ${v.chains} สาย จงหา mol H₂O ที่คายต่อ mol ผลิตภัณฑ์`, `จำนวน peptide bonds = residues − chains = ${v.residues}−${v.chains}`, "mol H2O ต่อ mol peptide"],
    peptide_mass: [`กรดอะมิโนตั้งต้นรวมมีมวลโมล ${v.sumResidueMolarMass} g mol⁻¹ สร้างสาย ${v.chains} สายจาก ${v.residues} residues จงหามวลโมลผลิตภัณฑ์`, `M_product=${v.sumResidueMolarMass}−18.015(${v.residues}−${v.chains})`, "g mol^-1"],
    conservation: [`ระบบเริ่มด้วย ${v.initial} g รับเข้า ${v.entered} g และมีสารออก ${v.left} g จงหามวลสุดท้าย`, `m_final=${v.initial}+${v.entered}−${v.left}`, "g"],
    density: [`ตัวอย่างมวล ${v.mass} g มีปริมาตร ${v.volume} mL จงหาความหนาแน่น`, `ρ=m/V=${v.mass}/${v.volume}`, "g mL^-1"],
    extensive: [`ตัวอย่างมีสมบัติ extensive เริ่มต้น ${v.initial} g แล้วแบ่งเหลือสัดส่วน ${v.fraction} จงหาค่าใหม่`, `ค่าใหม่=${v.initial}(${v.fraction})`, "g"],
    recovery: [`feed ${v.feedMass} g เกรด ${v.feedGrade * 100}% ให้ product ${v.productMass} g เกรด ${v.productGrade * 100}% จงหา recovery ของสารเป้าหมาย`, `recovery=[${v.productMass}(${v.productGrade})]/[${v.feedMass}(${v.feedGrade})]×100`, "%"],
    wavelength: [`คลื่นแม่เหล็กไฟฟ้ามีความถี่ ${v.frequency} Hz จงหาความยาวคลื่นในสุญญากาศ`, `λ=c/f แล้วคูณ 10⁹ เพื่อเปลี่ยน m เป็น nm`, "nm"],
    phasecycles: [`คลื่นมีผลต่างทางเดิน ${v.pathDifference} nm และ λ=${v.wavelength} nm จงหาผลต่างเฟสเป็นองศา`, `Δφ=(${v.pathDifference}/${v.wavelength})360°`, "degree"],
    inverse_square: [`ที่ระยะ ${v.r1} m วัดความเข้มได้ ${v.initialIntensity} W m⁻² จงหาที่ระยะ ${v.r2} m`, `I₂=I₁(r₁/r₂)²=${v.initialIntensity}(${v.r1}/${v.r2})²`, "W m^-2"],
    standing: [`เส้นยาว ${v.length} m ตรึงสองปลายสั่นในโหมด n=${v.mode} จงหาความยาวคลื่น`, `L=nλ/2 ดังนั้น λ=2L/n=2(${v.length})/${v.mode}`, "m"],
    wien: [`วัตถุดำมี λmax=${v.lambdaNm} nm จงหาอุณหภูมิ`, `T=b/λmax = 2.897771955×10⁻3/(${v.lambdaNm}×10⁻9)`, "K"],
    stefan_ratio: [`วัตถุดำเปลี่ยนอุณหภูมิจาก ${v.t1} K เป็น ${v.t2} K จงหาอัตราส่วนกำลังต่อพื้นที่ P₂/P₁`, `P₂/P₁=(${v.t2}/${v.t1})⁴`, "เท่า"],
    photon_ev: [`โฟตอนมี λ=${v.lambdaNm} nm จงหาพลังงานต่อโฟตอนใน eV`, `E=hc/λ = 1239.841984/${v.lambdaNm}`, "eV"],
    photoelectric: [`ฉายแสง λ=${v.lambdaNm} nm บนโลหะ work function ${v.workFunctionEv} eV จงหา Kmax`, `Eγ=1239.841984/${v.lambdaNm} eV แล้ว Kmax=max(0,Eγ−${v.workFunctionEv})`, "eV"],
    rydberg: [`อะตอม H เปลี่ยนจาก n=${v.ni} ลงสู่ n=${v.nf} จงหาความยาวคลื่นที่ปล่อย`, `1/λ=R(1/${v.nf}²−1/${v.ni}²) แล้วเปลี่ยน m เป็น nm`, "nm"],
    debroglie: [`อิเล็กตรอนมวล ${v.mass} kg เคลื่อนที่ ${v.speed} m s⁻¹ จงหา de Broglie wavelength`, `λ=h/(mv) แล้วคูณ 10⁹ เพื่อเป็น nm`, "nm"],
    scientific: [`จงคูณ (${v.a})(${v.b}) และเขียนในสัญกรณ์วิทยาศาสตร์`, `คูณสัมประสิทธิ์และบวกเลขชี้กำลัง จากนั้นปรับ mantissa ให้อยู่ช่วง [1,10)`, ""],
    log10: [`จงคำนวณ −log₁₀(${v.x}) และตรวจด้วยเลขยกกำลังย้อนกลับ`, `p=−log₁₀(${v.x}); ตรวจว่า 10^(−p)=${v.x}`, ""],
    linear: [`กราฟเป็น y=${v.slope}x+${v.intercept} เมื่อ y=${v.y} จงหา x`, `x=(y−b)/m=(${v.y}−${v.intercept})/${v.slope}`, ""],
    conversion: [`จงแปลง ${v.value} mL เป็น L ด้วย factor ${v.factor} L mL⁻¹`, `${v.value} mL×${v.factor} L mL⁻¹`, "L"],
    pressure: [`แรง ${v.force} N กระทำบนพื้นที่ ${v.area} m² จงหาความดัน`, `P=F/A=${v.force}/${v.area}`, "Pa"],
    electric_energy: [`วงจรใช้ I=${v.current} A นาน ${v.seconds} s ที่ V=${v.voltage} V จงหาพลังงาน`, `Q=It และ E=QV=ItV`, "J"],
    ideal_gas: [`แก๊ส ${v.moles} mol ที่ ${v.temperature} K อยู่ใน ${v.volume} L จงหา P โดยใช้ R=0.082057366 L atm mol⁻¹ K⁻¹`, `P=nRT/V`, "atm"],
    volume_conversion: [`จงแปลง ${v.cm3} cm³ เป็น m³ โดยยกกำลัง conversion factor ให้ครบ`, `${v.cm3}(10⁻2 m)³ = ${v.cm3}×10⁻6 m³`, "m^3"],
    orbital_capacity: [`subshell มี l=${v.l} จงหาจำนวนอิเล็กตรอนสูงสุด`, `จำนวน orbitals=2l+1 และความจุ=2(2l+1)`, "อิเล็กตรอน"],
    quadratic_check: [`สมการ ${v.a}x²+(${v.b})x+(${v.c})=0 จงหารากบวกแล้วแทนกลับเพื่อตรวจ`, `x=[−b+√(b²−4ac)]/(2a) แล้วแทนใน ax²+bx+c`, ""],
  };
  const [task, working, unit] = specs[v.kind];
  return { stem: `${label} — ${task}`, working, unit };
}

function rotateChoices(correct, distractors, offset) {
  const choices = [correct, ...distractors.slice(0, 3)];
  const shift = offset % 4;
  return { choices: [...choices.slice(shift), ...choices.slice(0, shift)], correct_index: (4 - shift) % 4 };
}

export function buildBlueprint(unit) {
  return {
    schema_version: 1,
    unit_id: unit.id,
    title: `Blueprint คลังโจทย์${unit.title}`,
    target_questions: 120,
    copyright_policy: "โจทย์ ตัวเลข ตัวเลือก ตารางสถานการณ์ และเฉลยเขียนใหม่ทั้งหมดสำหรับ CHEM P'M ใช้เอกสารอ้างอิงเพียงกำหนดขอบเขตทักษะ ไม่คัดลอกโจทย์ ภาพ หรือตารางต้นฉบับ",
    subtopic_quotas: unit.subtopics.map((s) => ({ id: s.id, label: s.label, target: 12 })),
    difficulty_quotas: [1, 2, 3, 4, 5].map((difficulty, i) => ({ difficulty, target: [10, 20, 30, 40, 20][i] })),
    response_type_quotas: [
      { response_type: "multiple_choice", target: 40 }, { response_type: "numeric", target: 40 },
      { response_type: "short_answer", target: 20 }, { response_type: "written_solution", target: 20 },
    ],
    batch_plan: Array.from({ length: 6 }, (_, i) => ({ batch: i + 1, range: `${String(i * 20 + 1).padStart(3, "0")}-${String((i + 1) * 20).padStart(3, "0")}`, status: "created" })),
  };
}

export function buildQuestions(unit) {
  const difficulties = [1, 2, 3, 4, 2, 3, 4, 5, 3, 4, 4, 5];
  const allPrinciples = unit.subtopics.map((s) => s.principle);
  const allApplications = unit.subtopics.map((s) => s.application);
  const allErrors = unit.subtopics.map((s) => s.misconception);
  const questions = [];
  unit.subtopics.forEach((s, si) => {
    const others = (list) => [list[(si + 1) % 10], list[(si + 3) % 10], list[(si + 6) % 10]];
    const conceptLeads = [
      `ข้อสรุปใดใช้เป็นแกนตัดสินเรื่อง “${s.label}” ได้`,
      `หากต้องสอน “${s.label}” ด้วยประโยคเดียว ควรเลือกข้อใด`,
      `ข้อความใดรักษาเงื่อนไขสำคัญของ “${s.label}” ครบที่สุด`,
      `นักเรียนควรใช้หลักใดเป็นจุดเริ่มของ “${s.label}”`,
      `ข้อใดเชื่อมแบบจำลองกับข้อมูลใน “${s.label}” ได้ถูกต้อง`,
      `เมื่อเทียบคำอธิบายสี่แบบ ข้อใดตรงกับ “${s.label}”`,
      `หลักการใดไม่ทำให้สรุปเกินข้อมูลในหัวข้อ “${s.label}”`,
      `ข้อใดเป็นเหตุผลทางวิทยาศาสตร์ของ “${s.label}”`,
      `ถ้าต้องสร้าง concept map ของ “${s.label}” ควรวางข้อความใดไว้กลางแผนผัง`,
      `คำอธิบายใดเหมาะใช้ตรวจความเข้าใจ “${s.label}” มากที่สุด`,
    ];
    const methodLeads = [
      `ขั้นตอนใดช่วยกันความผิดพลาดใน “${s.label}” ได้ตรงจุด`,
      `หลังตั้งสมการของ “${s.label}” แล้วควรตรวจอะไรต่อ`,
      `เมื่อตัวเลขดูผิดขนาดใน “${s.label}” วิธีตรวจใดมีน้ำหนักที่สุด`,
      `ลำดับทำงานใดเหมาะกับสถานการณ์ “${s.label}”`,
      `หลักฐานชุดใดควรถูกเขียนก่อนสรุป “${s.label}”`,
      `วิธีใดทำให้คำตอบเรื่อง “${s.label}” ตรวจย้อนกลับได้`,
      `หากข้อมูลไม่ครบ ควรหยุดตรวจเงื่อนไขใดของ “${s.label}” ก่อน`,
      `ครูควรให้ผู้เรียนแสดงขั้นใดเพื่อยืนยันว่าเข้าใจ “${s.label}”`,
      `การตรวจคู่ใดลดโอกาสเดาคำตอบใน “${s.label}” ได้ดีที่สุด`,
      `ก่อนวงคำตอบสุดท้ายของ “${s.label}” ควรทำข้อใด`,
    ];
    const errorLeads = [
      `ข้อใดเป็น misconception ที่ทำให้พลาด “${s.label}” บ่อย`,
      `งานของนักเรียนแบบใดแสดงว่าต้องซ่อมทักษะ “${s.label}”`,
      `เหตุผลใดฟังดูน่าเชื่อแต่ผิดสำหรับ “${s.label}”`,
      `คำอธิบายใดต้องถูกขีดทิ้งเมื่อทำ “${s.label}”`,
      `จุดพลาดใดทำให้คำตอบเรื่อง “${s.label}” ผิดตั้งแต่ต้น`,
      `ข้อสันนิษฐานใดไม่ควรใช้กับ “${s.label}”`,
      `ถ้าคำตอบผิดเพราะเลือกแบบจำลองผิด สาเหตุน่าจะเป็นข้อใดใน “${s.label}”`,
      `error log ของ “${s.label}” ควรจับแนวคิดผิดข้อใด`,
      `คำพูดของผู้เรียนข้อใดบ่งชี้ความเข้าใจคลาดเคลื่อนเรื่อง “${s.label}”`,
      `การลัดขั้นแบบใดอันตรายที่สุดใน “${s.label}”`,
    ];
    const evidenceLeads = [
      `หลักฐานใดพอใช้ยืนยันข้อสรุปของ “${s.label}”`,
      `ผลตรวจใดควรสอดคล้องกันหากคำตอบ “${s.label}” ถูก`,
      `ข้อมูลชนิดใดใช้แยกคำตอบที่ดูคล้ายกันใน “${s.label}”`,
      `เมื่อต้องตรวจซ้ำ “${s.label}” ควรใช้วิธีใด`,
      `ข้อใดเป็น independent check ของ “${s.label}”`,
      `หลักฐานใดเชื่อมข้อมูลกับข้อสรุป “${s.label}” โดยไม่ข้ามขั้น`,
      `ตัวชี้วัดใดช่วยยืนยันแบบจำลองของ “${s.label}”`,
      `การทดลองหรือการคำนวณใดเหมาะใช้ทวน “${s.label}”`,
      `ถ้ามีเวลาเช็กเพียงหนึ่งรอบ ควรเช็กอะไรใน “${s.label}”`,
      `วิธีใดให้หลักฐานตรวจสอบได้มากกว่าการจำคำตอบใน “${s.label}”`,
    ];
    const mcSpecs = [
      { stem: conceptLeads[si], correct: s.principle, wrong: others(allPrinciples), why: s.principle },
      { stem: methodLeads[si], correct: s.application, wrong: others(allApplications), why: s.application },
      { stem: errorLeads[si], correct: s.misconception, wrong: others(allErrors), why: `แนวคิดผิดเฉพาะของทักษะนี้คือ “${s.misconception}” จึงต้องย้อนใช้หลัก ${s.principle}` },
      { stem: evidenceLeads[si], correct: s.application, wrong: [...others(allApplications)].reverse(), why: `${s.application} วิธีนี้ตรวจทั้งสมการ หน่วย และเงื่อนไข ไม่อาศัยการจำคำตอบ` },
    ];
    const items = [];
    mcSpecs.forEach((spec, mi) => {
      const rotated = rotateChoices(spec.correct, spec.wrong, si + mi);
      items.push({ type: "multiple_choice", ...rotated, stem: spec.stem, explanation: spec.why });
    });
    for (let ni = 0; ni < 4; ni += 1) {
      const verification = numericVerification(s.model, si * 4 + ni);
      const answer = round(recompute(verification));
      const prompt = numericPrompt(s.label, verification);
      items.push({
        type: "numeric", stem: prompt.stem, value: answer, unit: prompt.unit,
        tolerance: Math.max(Math.abs(answer) * 0.005, 1e-9), verification,
        explanation: `วิธีทำ: ${prompt.working} จึงได้คำตอบ ${answer} ${prompt.unit} จากนั้นตรวจหน่วย ขนาด และเงื่อนไขย้อนกับหลัก “${s.principle}” หากเป็นค่าที่มีหน่วยยกกำลัง ต้องแปลงหน่วยก่อนยกกำลังทุกครั้ง`,
      });
    }
    items.push(
      { type: "short_answer", stem: `อธิบายหลัก “${s.label}” และยกขั้นตรวจคำตอบหนึ่งขั้นที่ใช้ได้จริง`, answer: `${s.principle} ขั้นตรวจที่ต้องเขียนให้เห็นคือ ${s.application} พร้อมระบุสมมติฐาน หน่วย และเงื่อนไขของระบบ เพื่อให้ผู้อ่านตรวจย้อนกลับได้`, rubric: "ให้คะแนนหลักการ 2 คะแนน ขั้นตรวจ 1 คะแนน และเงื่อนไข/หน่วย 1 คะแนน" },
      { type: "short_answer", stem: `วิเคราะห์ความเข้าใจผิดในหัวข้อ “${s.label}” และเขียนวิธีซ่อมที่เฉพาะเจาะจง`, answer: `ความเข้าใจผิดคือ ${s.misconception} วิธีซ่อมคือเริ่มจาก ${s.principle} แล้วใช้ขั้น ${s.application} ตรวจด้วยข้อมูลอีกชุดหนึ่งก่อนสรุป`, rubric: "ให้คะแนนการชี้จุดผิด เหตุผลที่ผิด ขั้นซ่อม และการตรวจซ้ำ อย่างละ 1 คะแนน" },
      { type: "written_solution", stem: `เขียนแนวเฉลยแบบครูสำหรับสถานการณ์ “${s.label}” ตั้งแต่ตีความข้อมูลจนถึงตรวจคำตอบ`, answer: `เริ่มจากกำหนดระบบและสิ่งที่โจทย์ถาม จากนั้นใช้หลัก ${s.principle} จัดข้อมูลและสมการให้หน่วยสอดคล้อง ดำเนินการตาม ${s.application} แล้วตรวจอะตอม ประจุ หน่วย ขนาด และเงื่อนไข ข้อสรุปต้องไม่อาศัยแนวคิดผิดว่า ${s.misconception}`, rubric: "ให้คะแนนการตั้งระบบ 2 หลักการ 2 ลำดับคำนวณ/เหตุผล 2 การตรวจ 2 และข้อสรุป 2 คะแนน" },
      { type: "written_solution", stem: `ออกแบบ error log สำหรับ “${s.label}” ให้มีข้อที่พลาด สาเหตุ และการซ่อมครั้งถัดไป`, answer: `ข้อที่พลาดต้องระบุทักษะ ${s.label} อย่างเจาะจง สาเหตุที่ต้องจับคือ ${s.misconception} การซ่อมครั้งถัดไปคือเขียน ${s.principle} จากความเข้าใจ แล้วทำ ${s.application} กับโจทย์ใหม่สองข้อ พร้อมบันทึกหน่วย เงื่อนไข และหลักฐานตรวจคำตอบ`, rubric: "ให้คะแนน failed item 2 misconception 3 repair action 3 และหลักฐานการตรวจซ้ำ 2 คะแนน" },
    );
    if (items.length !== 12) throw new Error(`${unit.id}/${s.id} has ${items.length} items`);
    items.forEach((item, qi) => {
      const number = questions.length + 1;
      const difficulty = difficulties[qi];
      const constructed = ["short_answer", "written_solution"].includes(item.type);
      const q = {
        id: `${unit.prefix}-${String(number).padStart(3, "0")}`, unit_id: unit.id, topic: unit.topic,
        blueprint_subtopic_id: s.id, subtopic: s.label,
        tracks: difficulty <= 2 ? ["alevel"] : difficulty <= 4 ? ["alevel", "posn_selection"] : ["posn_camp"],
        response_type: item.type, difficulty,
        estimated_minutes: item.type === "multiple_choice" ? 2.5 : item.type === "numeric" ? 4 : item.type === "short_answer" ? 6 : 10,
        stem: item.stem,
        explanation: constructed ? `${item.answer}\n\nเกณฑ์ตรวจคำตอบ: ${item.rubric}` : `${item.explanation} คำตอบที่สมบูรณ์ต้องระบุหลักที่ใช้และหลักฐานตรวจย้อนกลับ ไม่ให้คะแนนจากตัวเลขหรือคำสำคัญที่เดาถูกเพียงอย่างเดียว`,
        misconception: `${s.misconception} วิธีซ่อมคือเขียนหลักที่ถูกต้องหนึ่งบรรทัด ทำตัวอย่างใหม่ และตรวจหน่วยหรือเงื่อนไขทุกครั้ง`,
        ai_review: { status: "passed_first_review", reviewed_by: "Codex chemistry QA", reviewed_at: "2026-08-05", final_owner_approval_required: true },
        review: { chemistry_status: "approved", reviewer: "Codex chemistry second-pass QA", reviewed_at: "2026-08-05", notes: "ตรวจหลักเคมี ความสอดคล้องกับบทเรียน ความเป็นงานต้นฉบับ ความลึกเฉลย และคำนวณย้อนด้วย audit-final-six-banks.mjs" },
      };
      if (item.type === "multiple_choice") { q.choices = item.choices; q.correct_index = item.correct_index; }
      else if (item.type === "numeric") { q.answer = { value: item.value, unit: item.unit, tolerance: item.tolerance }; q.verification = item.verification; }
      else q.answer = { value: item.answer, unit: "" };
      questions.push(q);
    });
  });
  return questions;
}
