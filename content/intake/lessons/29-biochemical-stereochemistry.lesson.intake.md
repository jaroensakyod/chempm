# สเตอริโอเคมีของชีวโมเลกุล: Fischer, Haworth และ Anomer

บทนี้สอนแปลง “ภาพสองมิติ” ให้เป็นโครงสร้างสามมิติอย่างมีระบบ จุดสำคัญคือแยก D/L ออกจาก $R/S$ และแยก $\alpha/\beta$ ออกจากทิศบน–ล่างที่จำแบบตายตัว

## 1. ภาษาภาพแทนโครงสร้างสามมิติ

โครงสร้างเส้นแสดง connectivity เป็นหลัก wedge–dash แสดงพันธะพุ่งออกและลึกเข้า Fischer projection เหมาะกับสายโซ่ที่มี stereocenter ต่อเนื่อง และ Haworth projection เหมาะกับวงน้ำตาล

ภาพต่างแบบอาจแทนโมเลกุลเดียวกันได้ ต้องตรวจการเชื่อมต่อและ configuration ไม่ตัดสินจากรูปร่างบนกระดาษเพียงอย่างเดียว

## 2. Chirality, enantiomer และ diastereomer

โมเลกุล chiral ซ้อนทับกับภาพสะท้อนไม่ได้ คู่ภาพสะท้อนเรียก enantiomers ส่วน stereoisomers ที่ไม่ใช่ภาพสะท้อนเรียก diastereomers Epimers คือ diastereomers ที่ต่าง configuration เพียง stereocenter เดียว

จำนวน stereoisomers สูงสุดของโมเลกุลที่มี stereocenter อิสระ $n$ ตำแหน่งคือ $2^n$ แต่ลดลงได้เมื่อมีสมมาตรภายใน เช่น meso compound

## 3. กติกา Fischer projection

![กติกาทิศพันธะและการหมุน Fischer projection](/images/ch29/fischer-convention.svg)

ใน Fischer projection เส้นแนวนอนพุ่งออกมาหาผู้ดู เส้นแนวตั้งชี้ลึกออกไปจากผู้ดู การหมุนภาพทั้งแผ่น $180^\circ$ ให้ configuration เดิม แต่หมุน $90^\circ$ หรือสลับตำแหน่งเพียงหนึ่งคู่ทำให้ configuration กลับ

การสลับสองคู่เทียบเท่ากับ permutation คู่จำนวนคู่ จึงรักษา configuration ได้ แต่ต้องสลับจริงสองคู่ ไม่ใช่หมุนบางส่วนของภาพโดยไม่ติดตามพันธะ

## 4. D/L ของน้ำตาล

สำหรับ monosaccharide แบบ Fischer ให้จัดคาร์บอนิลไว้ด้านบน แล้วดู stereocenter ที่ไกลจากคาร์บอนิลที่สุด: OH อยู่ขวาเป็น D และอยู่ซ้ายเป็น L เมื่อเทียบกับ glyceraldehyde

D/L เป็น relative configuration ไม่ได้บอกเครื่องหมายการหมุนแสง จึงห้ามสรุปว่า D เท่ากับ $(+)$ หรือ L เท่ากับ $(-)$

## 5. Aldose, ketose และจำนวน stereocenter

Aldose มี aldehyde ในรูปสายเปิด ส่วน ketose มี ketone ตัวอย่าง aldohexose ทั่วไปมี stereocenter 4 ตำแหน่งและมี stereoisomers สูงสุด $2^4=16$ แบบ ขณะที่ 2-ketohexose ทั่วไปมี 3 stereocenters และได้สูงสุด 8 แบบ

การนับต้องตรวจว่าคาร์บอนมีหมู่แทนที่ต่างกันสี่กลุ่มจริง คาร์บอนิลแบบ trigonal planar และปลาย $\mathrm{CH_2OH}$ ไม่เป็น stereocenter

## 6. ความสัมพันธ์ของน้ำตาลสำคัญ

![แผนที่ enantiomer epimer และ anomer](/images/ch29/stereochemical-relationships.svg)

D-glucose กับ L-glucose เป็น enantiomers D-glucose กับ D-mannose เป็น C-2 epimers และ D-glucose กับ D-galactose เป็น C-4 epimers ส่วน $\alpha$-D-glucopyranose กับ $\beta$-D-glucopyranose เป็น anomers เพราะต่างกันเฉพาะ anomeric carbon

Anomer เป็น epimer ชนิดพิเศษที่เกิดหลัง cyclization จึงไม่ใช้คำนี้กับ stereocenter ทั่วไปในสายเปิด

## 7. การปิดวงและ anomeric carbon

หมู่คาร์บอนิลทำปฏิกิริยาภายในโมเลกุลกับ OH เกิด hemiacetal ใน aldose หรือ hemiketal ใน ketose คาร์บอนคาร์บอนิลเดิมกลายเป็น anomeric carbon และเป็น stereocenter ใหม่ในหลายกรณี

วงหกสมาชิกเรียก pyranose และวงห้าสมาชิกเรียก furanose ชื่อวงบอกขนาดวง ไม่ได้บอกว่าเป็น aldose หรือ ketose โดยตรง

## 8. แปลง Fischer เป็น Haworth

![ขั้นแปลง Fischer projection เป็น Haworth projection](/images/ch29/fischer-to-haworth.svg)

สำหรับ D-sugar ที่วาด Haworth แบบมาตรฐาน ให้ $\mathrm{CH_2OH}$ หลักชี้ขึ้น หมู่ที่อยู่ขวาใน Fischer มักชี้ลงใน Haworth และหมู่ที่อยู่ซ้ายมักชี้ขึ้น จากนั้นกำหนด OH ที่ anomeric carbon แยกเป็น $\alpha$ หรือ $\beta$

กฎ right-down/left-up ใช้กับการวางแนวมาตรฐานที่กำหนด หากหมุนวงหรือวาดคนละ orientation ให้ตัดสินจาก configuration และความสัมพันธ์ cis/trans แทน

## 9. นิยาม $\alpha$ และ $\beta$

$\alpha$ anomer มีหมู่ OH ที่ anomeric carbon อยู่ trans กับหมู่ $\mathrm{CH_2OH}$ อ้างอิง ส่วน $\beta$ อยู่ cis กัน สำหรับ D-sugar ใน Haworth มาตรฐาน $\mathrm{CH_2OH}$ อยู่บน จึงมักเห็น $\alpha$-OH ลงและ $\beta$-OH ขึ้น

สำหรับ L-sugar ทิศบน–ล่างกลับได้ แต่กฎ trans/cis ยังคงใช้ได้ จึงปลอดภัยกว่าการจำว่า $\alpha$ ต้องลงเสมอ

## 10. Mutarotation และน้ำตาลรีดิวซ์

ในสารละลาย hemiacetal สามารถเปิดวงเป็นคาร์บอนิลแล้วปิดกลับเป็น $\alpha$ หรือ $\beta$ ทำให้ optical rotation เปลี่ยนเข้าสู่ค่าสมดุล เรียก mutarotation

น้ำตาลรีดิวซ์ต้องมี anomeric carbon ที่ยังเป็น hemiacetal/hemiketal และเปิดวงได้ หาก anomeric OH ถูกเปลี่ยนเป็น acetal ใน glycosidic bond โดยไม่มี anomeric carbon อิสระ สมบัติรีดิวซ์หายไป

## 11. การอ่าน glycosidic bond

![การอ่าน anomeric configuration และตำแหน่งพันธะ glycosidic](/images/ch29/glycosidic-anomer-map.svg)

สัญลักษณ์ $\alpha(1\rightarrow4)$ บอกว่า anomeric carbon C1 ของหน่วยแรกมี configuration $\alpha$ และเชื่อมกับ O ที่ C4 ของหน่วยถัดไป ต้องแยก “ชนิด anomer” จาก “เลขตำแหน่งคาร์บอน”

Maltose มี $\alpha(1\rightarrow4)$ และยังมี anomeric carbon อิสระหนึ่งตำแหน่งจึงเป็น reducing sugar ส่วน sucrose เชื่อม anomeric carbon ของ glucose และ fructose ทั้งคู่จึงไม่เป็น reducing sugar ก่อน hydrolysis

## 12. Fischer projection ของกรดอะมิโน

เมื่อวาดกรดอะมิโนแบบ Fischer มาตรฐานให้ $\mathrm{CO_2H}$ อยู่บนและ side chain อยู่ล่าง หมู่ $\mathrm{NH_2}$ อยู่ซ้ายเป็น L และอยู่ขวาเป็น D กรดอะมิโนในโปรตีนส่วนใหญ่เป็น L แต่ L ไม่ได้แปลว่า $S$ ทุกกรณี; cysteine เป็นข้อยกเว้นสำคัญจากลำดับ priority ของ sulfur และ glycine ไม่ chiral

สถานะประจุที่ pH ต่างกันไม่เปลี่ยน D/L หากไม่มีการตัดและสร้างพันธะที่ stereocenter

## 13. สเตอริโอเคมีกับโครงสร้างโปรตีน

พันธะเพปไทด์มีเรโซแนนซ์และค่อนข้างแบน การหมุนหลักของ backbone เกิดรอบพันธะที่กำหนดมุม $\phi$ และ $\psi$ configuration ของกรดอะมิโนทำให้พื้นที่มุมที่ยอมรับได้ไม่สมมาตร

Protein folding จึงขึ้นกับ sequence, stereochemistry, hydrogen bonding, hydrophobic effect และสภาวะแวดล้อม การเปลี่ยน L เป็น D ที่หนึ่งตำแหน่งอาจเปลี่ยนการพับหรือความไวต่อ enzyme แม้สูตรโมเลกุลเหมือนเดิม

## 14. สเตอริโอเคมีของกรดนิวคลีอิก

น้ำตาลใน DNA/RNA เป็น D-furanose และมี stereocenters หลายตำแหน่ง พันธะ N-glycosidic เชื่อม anomeric carbon กับ N ของเบส ส่วน phosphodiester เชื่อม 3′ กับ 5′ ทำให้สายมีทิศทาง

การวาดวงน้ำตาลผิด configuration เปลี่ยน geometry ของ backbone และการจับคู่เบส จึงควรรักษาเลขคาร์บอนที่มีเครื่องหมาย prime แยกจากเลขตำแหน่งบนเบส

## 15. แผนแก้โจทย์ stereochemistry

1. ระบุชนิดภาพ: wedge–dash, Fischer หรือ Haworth
2. หา stereocenter และ connectivity ก่อนกำหนดชื่อ
3. ถ้าเป็น Fischer ให้จำแนวนอนออก–แนวตั้งเข้า
4. ถ้าเป็นน้ำตาล หา D/L จาก stereocenter ไกลคาร์บอนิลที่สุด
5. เมื่อปิดวง ระบุ anomeric carbon และวางหมู่ด้วย right-down/left-up ตาม orientation มาตรฐาน
6. ตัดสิน $\alpha/\beta$ ด้วย trans/cis ต่อหมู่ $\mathrm{CH_2OH}$ อ้างอิง
7. ตรวจว่า anomeric carbon ยังเปิดวงได้หรือถูกล็อกใน glycosidic acetal

## 16. Error log

| ทักษะหรือข้อที่พลาด | แนวคิดที่ทำให้ผิด | การซ่อมครั้งถัดไป |
|---|---|---|
| Fischer | คิดว่าเส้นแนวนอนชี้เข้า | เขียน “นอนออก–ตั้งเข้า” ก่อนหา configuration |
| D/L | ใช้ตำแหน่ง OH ทุกตำแหน่ง | ดูเฉพาะ stereocenter ไกลคาร์บอนิลที่สุด |
| $\alpha/\beta$ | จำว่า $\alpha$ ลงเสมอ | เทียบ cis/trans กับ $\mathrm{CH_2OH}$ อ้างอิง |
| epimer/anomer | เรียกต่างหนึ่งตำแหน่งว่า anomer ทั้งหมด | ใช้ anomer เฉพาะ anomeric carbon |
| reducing sugar | นับจำนวน OH | ตรวจว่า anomeric carbon เปิดวงได้หรือไม่ |
| กรดอะมิโน | สรุป L = S | จัด CIP แยก โดยจำ cysteine เป็นข้อยกเว้น |
