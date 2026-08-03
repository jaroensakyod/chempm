# เคมีวิเคราะห์เชิงปริมาณ

เคมีวิเคราะห์ไม่ได้เริ่มที่เครื่องมือ แต่เริ่มที่คำถามว่า “ตัวอย่างนี้แทนสิ่งที่ต้องการรู้หรือไม่” เส้นทางหลักคือ กำหนดปัญหา → สุ่มและเตรียมตัวอย่าง → สอบเทียบ → วัด → คำนวณ → ตรวจคุณภาพ → ตัดสินใจโดยไม่อ้างเกินหลักฐาน

## 1. คุณภาพการวัด เลขนัยสำคัญ และสถิติ

ค่าที่รายงานควรตอบทั้ง “อยู่ตรงไหน” และ “กระจายเพียงใด” ค่าเฉลี่ยและส่วนเบี่ยงเบนมาตรฐานของการวัดซ้ำเขียนเป็น

$$
\bar{x}=\frac{\sum x_i}{n}
\qquad
s=\sqrt{\frac{\sum(x_i-\bar{x})^2}{n-1}}
$$

ความเที่ยงสูงหมายถึงค่าซ้ำกระจายน้อย ส่วนความแม่นสูงหมายถึงผลใกล้ค่ารับรอง วิธีหนึ่งอาจเที่ยงแต่มี systematic bias ได้

$$
\%\mathrm{error}
=\frac{|x_{\mathrm{measured}}-x_{\mathrm{accepted}}|}
{x_{\mathrm{accepted}}}\times100
$$

กฎเลขนัยสำคัญใช้ตอนรายงานครั้งสุดท้าย ระหว่างคำนวณควรเก็บ guard digits และไม่ตัด outlier เพียงเพราะทำให้ค่าเฉลี่ยไม่สวย

## 2. Sampling การเตรียมตัวอย่าง และการเจือจาง

![เส้นทางจากประชากรสู่ผลวิเคราะห์และตำแหน่งที่ sampling error เกิดได้](/images/ch16/sampling-chain.svg)

ความคลาดจาก sampling มักใหญ่กว่าความละเอียดของเครื่องมือ ตัวอย่างต้องเป็นตัวแทนทั้งตำแหน่ง เวลา และความไม่เป็นเนื้อเดียวของวัสดุ

การเตรียมสารละลายจาก stock ใช้การอนุรักษ์จำนวนโมล

$$
C_1V_1=C_2V_2
$$

ตัวอย่างของแข็งควรสุ่มหลายส่วน ลดขนาดอนุภาคโดยไม่สูญเสียหรือปนเปื้อน ผสม แล้วแบ่งตัวอย่างด้วยวิธีไม่ลำเอียง ก่อนดูด aliquot จากสารละลายต้องผสมให้เป็นเนื้อเดียวกัน

**ระวัง:** เติมตัวทำละลายเกินขีดขวดวัดปริมาตรแล้วดูดส่วนเกินออก ไม่ได้คืนความเข้มข้นเดิม เพราะส่วนที่ดูดออกมีตัวถูกละลายออกไปด้วย

## 3. Gravimetric analysis

![ลำดับตกตะกอน ย่อย กรอง ล้าง อบ และชั่งจนมวลคงที่](/images/ch16/gravimetric-workflow.svg)

สารวิเคราะห์ถูกเปลี่ยนเป็นสารรูปที่ชั่งได้ มีองค์ประกอบแน่นอน ละลายน้อย กรองง่าย และเสถียรหลังอบ

$$
m_{\mathrm{analyte}}
=m_{\mathrm{weighed\ form}}\times
\frac{\nu_aM_a}{\nu_wM_w}
$$

เศษส่วนด้านขวาคือ gravimetric factor การตกตะกอนช้าในสารละลายเจือจางและการ digestion ช่วยให้ผลึกใหญ่และลดสิ่งเจือปนบนผิว การล้างไม่พอทำให้ผลสูง แต่ล้างแรงจนตะกอนละลายทำให้ผลต่ำ

## 4. ไทเทรตกรด–เบส

![กราฟไทเทรตกรดอ่อนด้วยเบสแก่ แยกสี่บริเวณคำนวณ](/images/ch16/acid-base-titration-regions.svg)

ทุกจุดเริ่มจากปริมาณสัมพันธ์ก่อนสมดุล จุดสมมูลหมายถึงโมลทำปฏิกิริยาพอดีตามสมการ ไม่จำเป็นต้องมี pH 7

| บริเวณ | สารเด่น | เครื่องมือคำนวณ |
|---|---|---|
| เริ่มต้น | กรดอ่อน | $K_a$ |
| ก่อนสมมูล | $HA/A^-$ | Henderson–Hasselbalch |
| จุดสมมูล | $A^-$ | $K_b=K_w/K_a$ |
| หลังสมมูล | $OH^-$ ส่วนเกิน | โมลส่วนเกิน/ปริมาตรรวม |

ที่ครึ่งจุดสมมูล $[HA]=[A^-]$ จึงได้ $pH=pK_a$ อินดิเคเตอร์ควรมีช่วงเปลี่ยนสีอยู่ในช่วงกราฟชัน ไม่ใช่เลือกจากสีที่ชอบ

## 5. ไทเทรตรีดอกซ์

![บัญชีอิเล็กตรอนจากครึ่งปฏิกิริยาสู่สัดส่วนไทเทรต](/images/ch16/redox-electron-ledger.svg)

ต้องดุลครึ่งปฏิกิริยาในสภาวะที่กำหนดก่อนใช้ปริมาตรไทแทรนต์ เพราะจำนวนอิเล็กตรอนต่อโมลอาจเปลี่ยนตาม pH และผลิตภัณฑ์

ตัวอย่างในกรด:

$$
\mathrm{MnO_4^-+5Fe^{2+}+8H^+
\rightarrow Mn^{2+}+5Fe^{3+}+4H_2O}
$$

ดังนั้น 1 mol permanganate เทียบกับ 5 mol $\mathrm{Fe^{2+}}$ สารที่ไวต่ออากาศต้องควบคุมเวลา การสัมผัสออกซิเจน และทำ blank หรือ spike ตามความเสี่ยง

## 6. Complexometric titration ด้วย EDTA

![สมดุล EDTA กับโลหะ อินดิเคเตอร์ และผลของ pH](/images/ch16/edta-endpoint.svg)

EDTA จับไอออนโลหะโดยทั่วไปในอัตราส่วน 1:1 แต่ความสมบูรณ์ขึ้นกับรูปโปรตอนของ EDTA

$$
K_f'= \alpha_{Y^{4-}}K_f
$$

$K_f'$ คือ conditional formation constant ที่รวมผล pH บัฟเฟอร์รักษา pH ให้เชิงซ้อนและอินดิเคเตอร์ทำงานเหมาะสม ส่วน masking agent ใช้จับไอออนรบกวน

ที่จุดยุติ EDTA ดึงโลหะออกจากเชิงซ้อนโลหะ–อินดิเคเตอร์ ทำให้อินดิเคเตอร์กลับเป็นสีของรูปอิสระ

## 7. Precipitation titration

ไทแทรนต์ทำปฏิกิริยากับสารวิเคราะห์เกิดตะกอนที่ละลายน้อย เช่น

$$
\mathrm{Ag^++Cl^-\rightarrow AgCl(s)}
$$

วิธี Mohr ใช้ chromate บอก Ag+ ส่วนเกินและต้องควบคุม pH วิธี Volhard มักเติม Ag+ เกินพอแล้วไทเทรตส่วนเกินด้วย thiocyanate

$$
n_{\mathrm{halide}}
=n_{\mathrm{Ag^+,added}}-n_{\mathrm{Ag^+,remaining}}
$$

ต้องตรวจ blank และไอออนอื่นที่ตกตะกอนกับ Ag+ เพราะทำให้ผลสูงเกินจริง

## 8. Calibration และ standard addition

![กราฟสอบเทียบ residual และแนวคิด standard addition](/images/ch16/calibration-residuals.svg)

เส้นสอบเทียบทั่วไปคือ

$$
y=mx+b
\qquad
x=\frac{y-b}{m}
$$

มาตรฐานต้องครอบคลุมตัวอย่าง หลีกเลี่ยง extrapolation และตรวจ residual ไม่ใช่ดู $R^2$ เพียงค่าเดียว Reagent blank ประเมิน background จากรีเอเจนต์และกระบวนการ

Standard addition เติมมาตรฐานลงใน aliquot ของตัวอย่าง ช่วยชดเชย matrix effect ต่อ sensitivity แต่ไม่ได้กำจัด spectral interference หรือปฏิกิริยารบกวนทุกชนิด

## 9. Spectrophotometry และ Beer–Lambert

![ทางเดินแสงผ่าน cuvette และความสัมพันธ์ Beer–Lambert](/images/ch16/beer-lambert.svg)

$$
A=-\log T=\varepsilon bc
$$

วัดที่ $\lambda_{\max}$ มักให้ sensitivity สูงและลดผลจาก wavelength error ใกล้ยอด แต่ไม่ได้รับประกัน selectivity ต้องใช้ blank ที่มีองค์ประกอบเหมือนตัวอย่างทุกอย่างยกเว้น analyte

ถ้า absorbance สูงเกินช่วงเชิงเส้น ให้เจือจางอย่างทราบปัจจัยแล้ววัดใหม่ ไม่ต่อเส้น calibration ออกไปโดยไม่มีหลักฐาน

## 10. Chromatography

![พีกโครมาโทกราฟี แสดง retention time ความกว้าง และ resolution](/images/ch16/chromatography-resolution.svg)

Retention time ช่วยระบุสารภายใต้เงื่อนไขเดียวกัน ส่วนพื้นที่พีกใช้หาปริมาณเมื่อมี calibration หรือ response factor

$$
R_s=\frac{2(t_{R,2}-t_{R,1})}{w_1+w_2}
$$

Internal standard ลดความแปรปรวนของการฉีดและการเตรียมบางส่วนเมื่อเติมปริมาณคงที่และมีพฤติกรรมคล้าย analyte แต่พีกต้องแยกชัด

พีก tailing หรือซ้อนกันต้องแก้ selectivity, overload, dead volume, สภาพคอลัมน์ และ integration ก่อนอ้างผลเชิงปริมาณ

## 11. Potentiometry และ ion-selective electrode

![วงจรโพเทนชิโอเมตรีระหว่าง indicator และ reference electrode](/images/ch16/potentiometry-cell.svg)

โพเทนชิโอเมตรีวัดความต่างศักย์ที่กระแสแทบเป็นศูนย์

$$
E=E^\circ-\frac{RT}{nF}\ln Q
$$

ISE ตอบสนองต่อ activity ไม่ใช่ concentration โดยตรง จึงใช้ ionic strength adjuster ทำให้ matrix ของมาตรฐานกับตัวอย่างใกล้กัน ต้องตรวจ slope, drift, เวลาเข้าสมดุล และ reference junction ก่อนวัดชุดตัวอย่าง

## 12. Method validation และ routine QC

![แผนที่จาก validation สู่ routine quality control](/images/ch16/validation-qc-map.svg)

Validation พิสูจน์ว่าวิธีเหมาะกับ intended use โดยกำหนด acceptance criteria ล่วงหน้า:

- selectivity และ matrix effect
- linearity, range และ residual
- accuracy/recovery
- repeatability และ intermediate precision
- LOD/LOQ ที่ยืนยันด้วย performance
- robustness และ measurement uncertainty

Routine QC ใช้ blank, calibration check, control sample, duplicate และ spike เฝ้าระวังวิธี หาก QC เกิด trend แม้ยังไม่เกิน control limit ต้องตรวจ drift ก่อนระบบหลุดการควบคุม

$$
\%\mathrm{recovery}
=\frac{C_{\mathrm{spiked}}-C_{\mathrm{original}}}
{C_{\mathrm{added}}}\times100
$$

## 13. Error log และแผนซ่อม

| อาการ | จุดที่ควรตรวจ | วิธีซ่อม |
|---|---|---|
| ค่าซ้ำดีแต่เยื้อง | calibration, blank, recovery | ตรวจมาตรฐานอิสระและ CRM |
| ผลแปรปรวนสูง | sampling หรือขั้นเตรียม | แยก replicate แต่ละขั้น |
| เส้นสวยแต่ QC ไม่ผ่าน | matrix, drift, nonlinearity | หยุดปล่อยผลและสืบสวน |
| endpoint ไม่ชัด | pH, indicator, kinetics | ปรับสภาวะหรือใช้วิธีเครื่องมือ |
| ผลสูงเกินจริง | contamination, blank, interference | ทำ blank และ spike |
| สูตรถูกแต่หน่วยผิด | dilution และฐานรายงาน | เขียนหน่วยทุกบรรทัด |

พื้นที่บันทึก:

....................................................................................................

....................................................................................................
