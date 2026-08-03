# เคมีอนินทรีย์และสารประกอบเชิงซ้อน

บทนี้ไม่ควรจำเป็นรายสาร แกนกลางคือ “ประจุ–ขนาด–โครงสร้างอิเล็กตรอน–ทิศของลิแกนด์” แล้วใช้หลักฐานจากสมดุล อัตรา สเปกตรัม และแม่เหล็กตรวจคำตอบ เส้นทางทำโจทย์คือ ระบุสปีชีส์ → รักษาประจุ → หา oxidation state และ d count → เลือก geometry/splitting → ทำนายสมบัติ → ตรวจด้วยข้อมูลจริง

## 1. แนวโน้มธาตุและกรด–เบสของออกไซด์

![แนวโน้มสมบัติของออกไซด์ในหนึ่งคาบ](/images/ch17/oxide-trend.svg)

จากซ้ายไปขวาในคาบ ความเป็นโลหะลดลง พันธะกับออกซิเจนมีลักษณะโคเวเลนต์มากขึ้น และออกไซด์มักเปลี่ยนจาก basic ผ่าน amphoteric ไป acidic เช่น Na2O → Al2O3 → SO3 แต่ต้องระวังข้อยกเว้นและเลขออกซิเดชัน

ไอออนบวกที่เล็กและประจุสูงมี charge density สูง จึง polarize แอนไอออนได้มากตามแนวคิดของ Fajans และทำให้พันธะมีลักษณะโคเวเลนต์เพิ่มขึ้น

## 2. พลังงานโครงผลึกและวงจร Born–Haber

![วงจรพลังงานจากธาตุสู่ผลึกไอออนิก](/images/ch17/born-haber-cycle.svg)

วงจร Born–Haber ใช้กฎของ Hess เชื่อมการเกิดผลึกกับการทำอะตอมเป็นแก๊ส การแตกพันธะ ionization energy, electron affinity และ lattice enthalpy ต้องประกาศ convention ของ lattice enthalpy ก่อนใส่เครื่องหมาย

$$
\Delta H_f^circ
=\Delta H_{atom}+IE+	frac12D+EA+\Delta H_{latt,form}
$$

ประจุมากและระยะระหว่างไอออนสั้นมักเพิ่มขนาดแรงยึดเหนี่ยว แต่ polarization และโครงสร้างผลึกทำให้แบบจำลองไฟฟ้าสถิตไม่สมบูรณ์

## 3. เลขออกซิเดชันและบัญชีรีดอกซ์

![บัญชีประจุและอิเล็กตรอนของโลหะแทรนซิชัน](/images/ch17/oxidation-ledger.svg)

หา oxidation state จากผลรวมประจุ ไม่ใช่จากจำนวนลิแกนด์ จากนั้นหา d count โดยใช้เลขหมู่ลบ oxidation state สำหรับโลหะแทรนซิชันทั่วไป

$$
x+sum q_{ligand}=q_{complex}
$$

เมื่อดุลรีดอกซ์ ให้แยกครึ่งปฏิกิริยา รักษาทั้งอะตอมและประจุ แล้วตรวจว่าสภาวะเป็นกรดหรือเบส เลขออกซิเดชันที่พบได้หลายค่ามาจากระดับพลังงาน ns และ (n−1)d ที่ใกล้กัน

## 4. สูตร ชื่อ เลขโคออร์ดิเนชัน และรูปร่าง

![เส้นทางจากสูตรสารเชิงซ้อนไปสู่ชื่อและรูปร่าง](/images/ch17/coordination-language.svg)

วงเล็บเหลี่ยมกำหนด coordination sphere ลิแกนด์เป็นกลาง เช่น NH3 และ H2O มีประจุศูนย์ ส่วน Cl−, CN− และ OH− มีประจุลบ Coordination number นับ donor atoms ที่จับโลหะโดยตรง จึงไม่จำเป็นต้องเท่าจำนวนโมเลกุลลิแกนด์

| CN | รูปร่างที่พบบ่อย | จุดที่ต้องตรวจเพิ่ม |
|---:|---|---|
| 2 | linear | d count และ steric effect |
| 4 | tetrahedral / square planar | โลหะ d8 และ field strength |
| 6 | octahedral | distortion และ chelation |

## 5. Isomerism ของสารเชิงซ้อน

![แผนที่ geometric optical linkage และ ionization isomerism](/images/ch17/isomerism-map.svg)

Geometric isomers ได้แก่ cis/trans และ fac/mer ส่วน optical isomers เป็นภาพสะท้อนที่ซ้อนทับกันไม่ได้ Linkage isomers เปลี่ยน donor atom ของ ambidentate ligand ขณะที่ ionization isomers สลับชนิดใน sphere กับ counterion

การนับต้องรวมภาพที่หมุนซ้อนกันได้เป็นแบบเดียว แล้วจึงตรวจภาพสะท้อน มิฉะนั้นจะนับซ้ำจากมุมวาด

## 6. Crystal field splitting

![การแยกระดับออร์บิทัล d แบบ octahedral และ tetrahedral](/images/ch17/cft-splitting.svg)

ใน octahedral field ชุด t2g ต่ำลง 0.4Δo ต่ออิเล็กตรอน และ eg สูงขึ้น 0.6Δo ใน tetrahedral field ชุด e ต่ำลง 0.6Δt และ t2 สูงขึ้น 0.4Δt โดยทั่วไป Δt≈4Δo/9

$$
CFSE_{oct}=(-0.4n_{t_{2g}}+0.6n_{e_g})\Delta_o
$$

ค่ากลางพลังงานหรือ barycenter ต้องคงเดิม การวาดระดับถูกแต่ใส่สัมประสิทธิ์ผิดจะทำให้ CFSE ผิดทั้งชุด

## 7. High spin, low spin และ pairing

![การแข่งขันระหว่าง splitting energy กับ pairing energy](/images/ch17/spin-choice.svg)

เมื่อ Δo<P อิเล็กตรอนขึ้น eg ก่อนจับคู่ ให้ high spin; เมื่อ Δo>P จะจับคู่ใน t2g ก่อน ให้ low spin การตัดสินนี้สำคัญกับ octahedral d4–d7 ส่วน tetrahedral ส่วนใหญ่มัก high spin เพราะ Δt เล็ก

ต้องระบุว่า CFSE “รวม P” หรือ “ไม่รวม P” และใช้สถานะอ้างอิงเดียวกันตลอด ห้ามบวก pairing energy ตามจำนวนอิเล็กตรอนทั้งหมด

## 8. สมบัติแม่เหล็ก

![จาก d count และ spin state ไปสู่จำนวนอิเล็กตรอนไม่จับคู่](/images/ch17/magnetism-workflow.svg)

สารที่มีอิเล็กตรอนไม่จับคู่เป็น paramagnetic ส่วนสารที่จับคู่ทั้งหมดเป็น diamagnetic ค่า spin-only magnetic moment คือ

$$
\mu=\sqrt{n(n+2)}\ \mathrm{BM}
$$

โดย n คือจำนวนอิเล็กตรอนไม่จับคู่ ค่าทดลองอาจต่างจากสูตรเพราะ orbital contribution และ spin–orbit coupling จึงควรใช้ร่วมกับ geometry และสเปกตรัม

## 9. สีและ spectrochemical series

![ความแรงสนาม การดูดกลืน และสีเติมเต็ม](/images/ch17/color-field-map.svg)

ลิแกนด์สนามแรงทำให้ Δ ใหญ่ขึ้น การเปลี่ยนระดับ d–d จึงดูดกลืนพลังงานสูงขึ้นหรือความยาวคลื่นสั้นลงตาม $E=hc/\lambda$ สีที่เห็นมักเป็นสีเติมเต็มของแสงที่ดูดกลืน

แนวโน้มย่อ:

$$
I^-<Br^-<Cl^-<F^-<H_2O<NH_3<en<CN^-
$$

d0 และ d10 มักไม่มีสีจาก d–d transition แต่ยังมีสีจาก charge transfer ได้ จึงห้ามสรุปจาก d count เพียงอย่างเดียว

## 10. Formation constant และ chelate effect

![ค่าคงที่ทีละขั้น ค่าคงที่รวม และผลของ pH](/images/ch17/formation-chelate.svg)

สำหรับ $M+nL\rightleftharpoons ML_n$

$$
\beta_n=K_1K_2\cdots K_n
=\frac{[ML_n]}{[M][L]^n}
$$

Chelating ligand มักให้เสถียรภาพสูงขึ้นจากการยึดหลายจุดและผลเอนโทรปี แต่ในสารละลายจริงต้องใช้ conditional constant ที่รวม protonation, hydrolysis และ side reactions เช่น $K_f'=\alpha_LK_f$

## 11. การแทนที่ลิแกนด์และ organometallic

![แกน kinetics ของ substitution และการนับอิเล็กตรอน](/images/ch17/substitution-organometallic.svg)

Stable/labile เป็นคนละเรื่อง: stable–unstable บอกอุณหพลศาสตร์ ส่วน inert–labile บอกอัตรา กลไก associative มักขึ้นกับ entering ligand และมี coordination number สูงขึ้นชั่วคราว ส่วน dissociative เริ่มจากลิแกนด์เดิมหลุด

Organometallic compound มีพันธะ M–C โดยตรง CO เป็น L-type 2e donor และรับ π back-donation ได้ กฎ 18e เป็นแนวโน้มที่มีข้อยกเว้น จึงต้องรักษาวิธีนับ ionic หรือ neutral ให้คงที่

## 12. Qualitative analysis และการสังเคราะห์

![แผนแยกไอออน สังเคราะห์ และตรวจหลักฐาน](/images/ch17/qualitative-synthesis.svg)

การวิเคราะห์เชิงคุณภาพต้องใช้ลำดับการตกตะกอน การเกิด complex และ confirmatory test ที่คนละหลักการ พร้อม blank และ controls การเห็นสีหรือตะกอนครั้งเดียวไม่พอระบุชนิด

การสังเคราะห์ต้องคำนวณสารจำกัดและผลได้ แล้วตรวจสูตรด้วยหลักฐานหลายชนิด ได้แก่ elemental composition, IR/UV–Vis, conductivity และ magnetic data ผลได้เกิน 100% เป็นสัญญาณให้ตรวจความชื้น สิ่งเจือปน และวิธีชั่ง

## 13. Error log และแผนซ่อม

| อาการ | จุดที่ควรตรวจ | วิธีซ่อม |
|---|---|---|
| ประจุไม่ลงตัว | sphere, ligand charge, counterion | เขียน ledger ก่อนเรียกชื่อ |
| d count ผิด | group − oxidation state | หา oxidation state แยกบรรทัด |
| CN ถูกแต่ geometry ผิด | d count, ligand field, steric | เทียบ candidate มากกว่าหนึ่งแบบ |
| CFSE กลับเครื่องหมาย | ตำแหน่งชุดต่ำ–สูง | ตรวจ barycenter |
| spin กับแม่เหล็กไม่ตรง | Δ/P และจำนวน unpaired | วาดลูกศรทุกช่อง |
| สีทำนายกลับด้าน | absorbed/observed color | ใช้สีเติมเต็มและ $E=hc/\lambda$ |
| stable เท่ากับ inert | equilibrium/rate | แยก Kf ออกจาก activation barrier |
| ผลได้เกิน 100% | ความชื้น/สิ่งเจือปน | ทำให้มวลคงที่และตรวจ purity |

พื้นที่บันทึก:

....................................................................................................

....................................................................................................
