# การเรียกชื่อและเขียนสูตรสารอนินทรีย์

บทนี้ทำให้การเรียกชื่อไม่เป็นรายการท่องจำ โดยเริ่มจากจำแนกชนิดสาร ระบุประจุหรือจำนวนอะตอม แล้วเดินระหว่าง "ชื่อ" กับ "สูตร" ได้ทั้งสองทิศ พร้อมตรวจความเป็นกลางทางไฟฟ้าเป็นด่านสุดท้าย

## 1. เริ่มจากจำแนกชนิดสาร

![แผนตัดสินชนิดสารก่อนเรียกชื่อ](/images/ch24/naming-decision-tree.svg)

ก่อนตั้งชื่อให้ถามตามลำดับ:

1. มีโลหะหรือ $\mathrm{NH_4^+}$ หรือไม่ ถ้ามีมักเป็นสารประกอบไอออนิก
2. มีเฉพาะอโลหะและเป็นสารโมเลกุลหรือไม่ ถ้าใช่ใช้คำนำหน้าจำนวน
3. สูตรขึ้นต้นด้วย H และระบุสถานะ aqueous หรือไม่ ถ้าใช่อาจใช้ชื่อกรด
4. มีจุดน้ำผลึก $\cdot n\mathrm{H_2O}$ หรือไม่ ถ้ามีต้องเติมชื่อ hydrate

สูตรเดียวกันอาจเรียกต่างตามบริบท เช่น $\mathrm{HCl(g)}$ คือ hydrogen chloride แต่ $\mathrm{HCl(aq)}$ คือ hydrochloric acid

## 2. สารประกอบไอออนิกที่ประจุคงที่

เรียกชื่อไอออนบวกก่อน ตามด้วยไอออนลบ ไอออนเดี่ยวลบเปลี่ยนคำลงท้ายเป็น -ide ในภาษาอังกฤษ

| สูตร | ชื่ออังกฤษ | ชื่อไทยที่ใช้ทั่วไป |
|---|---|---|
| $\mathrm{NaCl}$ | sodium chloride | โซเดียมคลอไรด์ |
| $\mathrm{MgO}$ | magnesium oxide | แมกนีเซียมออกไซด์ |
| $\mathrm{Al_2S_3}$ | aluminium sulfide | อะลูมิเนียมซัลไฟด์ |
| $\mathrm{Ca_3N_2}$ | calcium nitride | แคลเซียมไนไตรด์ |

ไม่ใช้ mono-, di- กับสารประกอบไอออนิก เพราะอัตราส่วนถูกกำหนดด้วยสมดุลประจุ

## 3. โลหะที่มีหลายเลขออกซิเดชัน

ระบุประจุของโลหะด้วยเลขโรมันในวงเล็บ

$$
\mathrm{FeCl_2}:\quad x+2(-1)=0\Rightarrow x=+2
$$

จึงชื่อ iron(II) chloride ส่วน

$$
\mathrm{FeCl_3}:\quad x+3(-1)=0\Rightarrow x=+3
$$

ชื่อ iron(III) chloride เลขโรมันบอกเลขออกซิเดชันของโลหะหนึ่งอะตอม ไม่ใช่จำนวนอะตอมในสูตร

ตัวอย่างอื่น: $\mathrm{Cu_2O}$ คือ copper(I) oxide และ $\mathrm{CuO}$ คือ copper(II) oxide

## 4. ไอออนหลายอะตอมที่ควรรู้

![ตระกูลไอออนหลายอะตอมและความสัมพันธ์ของออกซิเจน](/images/ch24/polyatomic-ion-families.svg)

| สูตร | ชื่อ | สูตร | ชื่อ |
|---|---|---|---|
| $\mathrm{NH_4^+}$ | ammonium | $\mathrm{OH^-}$ | hydroxide |
| $\mathrm{NO_3^-}$ | nitrate | $\mathrm{NO_2^-}$ | nitrite |
| $\mathrm{SO_4^{2-}}$ | sulfate | $\mathrm{SO_3^{2-}}$ | sulfite |
| $\mathrm{CO_3^{2-}}$ | carbonate | $\mathrm{HCO_3^-}$ | hydrogen carbonate |
| $\mathrm{PO_4^{3-}}$ | phosphate | $\mathrm{CH_3COO^-}$ | acetate |
| $\mathrm{CN^-}$ | cyanide | $\mathrm{MnO_4^-}$ | permanganate |
| $\mathrm{CrO_4^{2-}}$ | chromate | $\mathrm{Cr_2O_7^{2-}}$ | dichromate |

เมื่อใส่ไอออนหลายอะตอมมากกว่าหนึ่งหน่วยต้องใช้วงเล็บ เช่น $\mathrm{Ca(NO_3)_2}$

## 5. การเขียนสูตรสารประกอบไอออนิกจากชื่อ

ใช้ขั้นตอน ประจุ $\rightarrow$ อัตราส่วนอย่างต่ำ $\rightarrow$ วงเล็บเมื่อจำเป็น

ตัวอย่าง aluminium sulfate:

$$
\mathrm{Al^{3+}},\ \mathrm{SO_4^{2-}}
$$

คูณให้ประจุรวมมีขนาด 6 จึงได้

$$
\mathrm{Al_2(SO_4)_3}
$$

ตัวอย่าง ammonium phosphate ใช้ $\mathrm{NH_4^+}$ สามหน่วยต่อ $\mathrm{PO_4^{3-}}$ หนึ่งหน่วย ได้ $\mathrm{(NH_4)_3PO_4}$

ห้ามเขียนประจุไว้ในสูตรสารประกอบเป็นกลาง และต้องลดอัตราส่วนให้ต่ำที่สุด

## 6. สารประกอบโมเลกุลของอโลหะ

ใช้คำนำหน้าจำนวนอะตอม:

| จำนวน | prefix | จำนวน | prefix |
|---:|---|---:|---|
| 1 | mono | 6 | hexa |
| 2 | di | 7 | hepta |
| 3 | tri | 8 | octa |
| 4 | tetra | 9 | nona |
| 5 | penta | 10 | deca |

ธาตุตัวแรกมักไม่ใช้ mono ส่วนธาตุตัวที่สองใช้ prefix และลงท้าย -ide

- $\mathrm{CO}$: carbon monoxide
- $\mathrm{CO_2}$: carbon dioxide
- $\mathrm{N_2O_5}$: dinitrogen pentoxide
- $\mathrm{SF_6}$: sulfur hexafluoride

การตัดสระบางกรณีทำเพื่อให้ออกเสียงง่าย เช่น mono + oxide เป็น monoxide

## 7. กรดไบนารี

กรดไบนารีประกอบด้วย H กับอโลหะและอยู่ในสารละลายน้ำ ใช้รูป hydro + รากชื่ออโลหะ + ic acid

| สูตรในน้ำ | ชื่อกรด |
|---|---|
| $\mathrm{HCl(aq)}$ | hydrochloric acid |
| $\mathrm{HBr(aq)}$ | hydrobromic acid |
| $\mathrm{HI(aq)}$ | hydroiodic acid |
| $\mathrm{H_2S(aq)}$ | hydrosulfuric acid |

ถ้าไม่มีสถานะ aqueous ต้องระวังว่าอาจเรียกเป็นสารประกอบไฮโดรเจน เช่น hydrogen chloride

## 8. กรดออกซีและตระกูลชื่อ

แปลงชื่อออกซีแอนไอออนเป็นชื่อกรด:

- -ate $\rightarrow$ -ic acid
- -ite $\rightarrow$ -ous acid

| แอนไอออน | กรด |
|---|---|
| nitrate $\mathrm{NO_3^-}$ | nitric acid $\mathrm{HNO_3}$ |
| nitrite $\mathrm{NO_2^-}$ | nitrous acid $\mathrm{HNO_2}$ |
| sulfate $\mathrm{SO_4^{2-}}$ | sulfuric acid $\mathrm{H_2SO_4}$ |
| sulfite $\mathrm{SO_3^{2-}}$ | sulfurous acid $\mathrm{H_2SO_3}$ |
| phosphate $\mathrm{PO_4^{3-}}$ | phosphoric acid $\mathrm{H_3PO_4}$ |

prefix per- และ hypo- คงอยู่ เช่น perchlorate $\rightarrow$ perchloric acid และ hypochlorite $\rightarrow$ hypochlorous acid

## 9. เบส ไฮดรอกไซด์ และไฮเดรต

สารประกอบไฮดรอกไซด์เรียกตามกฎไอออนิก เช่น $\mathrm{NaOH}$ sodium hydroxide และ $\mathrm{Fe(OH)_3}$ iron(III) hydroxide

สารที่มีน้ำผลึกใช้ชื่อเกลือตามด้วย prefix + hydrate

- $\mathrm{CuSO_4\cdot5H_2O}$: copper(II) sulfate pentahydrate
- $\mathrm{BaCl_2\cdot2H_2O}$: barium chloride dihydrate

จุดกลางหมายถึงน้ำผลึกในอัตราส่วนคงที่ ไม่ใช่เครื่องหมายคูณที่ให้กระจายเข้าไปในสูตรเกลือ

## 10. อ่านชื่อจากสูตรแบบย้อนกลับ

![ขั้นเดินระหว่างชื่อสารและสูตรเคมี](/images/ch24/name-formula-workflow.svg)

ตัวอย่าง $\mathrm{Cu(NO_3)_2}$:

1. nitrate แต่ละหน่วยมีประจุ $-1$ รวมสองหน่วยเป็น $-2$
2. Cu จึงเป็น $+2$
3. ชื่อ copper(II) nitrate

ตัวอย่าง $\mathrm{PCl_5}$ มีเฉพาะอโลหะ จึงใช้ prefix ได้ phosphorus pentachloride

ตัวอย่าง $\mathrm{NaHCO_3}$ เป็นสารประกอบไอออนิก ชื่อ sodium hydrogen carbonate หรือชื่อสามัญ sodium bicarbonate

## 11. ตรวจสูตรด้วยเลขออกซิเดชันและประจุรวม

สูตรสารประกอบเป็นกลางต้องมีผลรวมเลขออกซิเดชันเป็นศูนย์ ส่วนไอออนหลายอะตอมต้องเท่ากับประจุของไอออน

สำหรับ dichromate $\mathrm{Cr_2O_7^{2-}}$

$$
2x+7(-2)=-2\Rightarrow x=+6
$$

การตรวจนี้ช่วยจับข้อผิดจากการใส่วงเล็บหรือดัชนีไม่ครบ แต่เลขออกซิเดชันเป็นเครื่องมือบัญชี ไม่จำเป็นต้องเท่ากับประจุจริงบนอะตอมในพันธะโคเวเลนต์

## 12. สารประกอบสำคัญที่ควรเชื่อมกับการใช้งาน

| สูตร | ชื่อ | บริบทที่พบบ่อย |
|---|---|---|
| $\mathrm{NaHCO_3}$ | sodium hydrogen carbonate | เบกกิงโซดา บัฟเฟอร์ |
| $\mathrm{CaCO_3}$ | calcium carbonate | หินปูน ตะกอน |
| $\mathrm{H_2O_2}$ | hydrogen peroxide | สารออกซิไดซ์ |
| $\mathrm{NH_3}$ | ammonia | เบสอ่อน วัตถุดิบปุ๋ย |
| $\mathrm{KMnO_4}$ | potassium permanganate | สารออกซิไดซ์และไทเทรตรีดอกซ์ |
| $\mathrm{Na_2S_2O_3}$ | sodium thiosulfate | ไอโอโดเมตรี |

ควรจำชื่อพร้อมชนิดปฏิกิริยาและสมบัติเด่น แทนการจำชื่อโดด ๆ

## 13. แผนแก้โจทย์และการตรวจคำตอบ

1. จำแนก ionic, molecular, acid หรือ hydrate
2. ถ้า ionic ให้เขียนประจุของไอออนก่อน
3. ถ้าโลหะมีหลายประจุ ให้หาประจุจากแอนไอออนแล้วใส่เลขโรมัน
4. ถ้า molecular ให้นับดัชนีและเลือก prefix
5. ถ้า acid ให้ดู binary หรือ oxyacid และสถานะ aqueous
6. ตรวจวงเล็บ ดัชนี และผลรวมประจุ
7. อ่านชื่อย้อนกลับเป็นสูตรอีกครั้งเพื่อยืนยัน

## 14. Error log

| ทักษะหรือข้อที่พลาด | แนวคิดที่ทำให้ผิด | การซ่อมครั้งถัดไป |
|---|---|---|
| เลขโรมัน | ใช้บอกจำนวนอะตอมแทนประจุโลหะ | ตั้งสมการผลรวมประจุเป็นศูนย์ก่อนเขียนชื่อ |
| วงเล็บ | ใส่ดัชนีหลังไอออนหลายอะตอมโดยไม่ใส่วงเล็บ | วงสูตรไอออนทั้งกลุ่มก่อนคูณจำนวน |
| prefix | ใช้ di-, tri- กับสารประกอบไอออนิก | จำแนกชนิดสารจากโลหะหรือ $\mathrm{NH_4^+}$ ก่อน |
| ชื่อกรด | ใช้ -ic กับแอนไอออน -ite | เขียนคู่ -ate/-ic และ -ite/-ous ไว้ข้างสูตร |
| สูตรจากชื่อ | ไม่ลดอัตราส่วนประจุ | หารดัชนีด้วยตัวประกอบร่วมก่อนตอบ |
