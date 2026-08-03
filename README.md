# CHEM P'M

> ระบบเรียนเคมี วิเคราะห์แนวข้อสอบ สร้างคลังโจทย์ และผลิตสื่อการสอนจากแหล่งข้อมูลเดียว

CHEM P'M รวมบทเรียน โจทย์แต่งใหม่ ระบบตรวจคุณภาพ เครื่องมือผลิตชีท และแดชบอร์ดวางแผนธุรกิจไว้ในเว็บเดียว ตัวโปรเจกต์ออกแบบให้ทุกชิ้นผ่านการตรวจเนื้อหาและสิทธิ์ใช้งานก่อนเผยแพร่จริง

## ภาพรวม

| ส่วน | ใช้ทำอะไร |
| --- | --- |
| Learning | เรียนเนื้อหา ทำโจทย์ และดูเฉลยแบบแยกตามหัวข้อ |
| Exam Intelligence | วิเคราะห์สัดส่วนข้อสอบย้อนหลัง และดูรูปแบบ A-Level / 9 วิชาสามัญ |
| Content Studio | สร้างชีท แบบฝึก หนังสือ และไฟล์สำหรับผู้เรียนหรือผู้สอน |
| Quality Gate | ตรวจโครงสร้าง ข้อซ้ำ สถานะการตรวจเคมี และสิทธิ์เผยแพร่ |
| Marketing Dashboard | วางกลยุทธ์ 90 วัน ติดตาม funnel, KPI, content mix และงบประมาณ |

## สถานะคลังข้อสอบ

- ข้อสอบใน intake `1,829` ข้อ ผ่านการตรวจเคมีครบ `1,829/1,829`
- ชุดที่ตรวจล่าสุด `1,407` ข้อ ครอบคลุม 17 หมวดและคำตอบ 4 รูปแบบ
- มีตัวตรวจเฉพาะทาง 10 ชุด พร้อมตรวจการคำนวณซ้ำในหมวดหลัก
- การอนุมัติด้านเคมีไม่เท่ากับการอนุมัติสิทธิ์เชิงพาณิชย์ รายการที่สิทธิ์ยังไม่ชัดเจนจะยังไม่ผ่าน publication gate

## เทคโนโลยี

- Next.js 16, React 19 และ TypeScript
- Tailwind CSS 4
- Supabase สำหรับ authentication และข้อมูลแอป
- KaTeX + Markdown สำหรับบทเรียนและสูตรเคมี
- Node.js, Python และ Puppeteer สำหรับ pipeline สร้างและตรวจเอกสาร

## เริ่มต้นใช้งาน

ต้องมี Node.js และ npm จากนั้นรัน:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

ตัวแปร Supabase ใน `.env.local` จำเป็นสำหรับฟังก์ชันที่เชื่อมต่อฐานข้อมูล ส่วนหน้า dashboard และรายงานที่อ่านไฟล์ภายในโปรเจกต์สามารถเปิดดูใน local development ได้ทันที

## หน้าหลัก

| Route | รายละเอียด |
| --- | --- |
| `/topics` | เลือกบทเรียนและคลังโจทย์ตามหมวด |
| `/general-chemistry` | ชีทเคมีทั่วไปสำหรับเรียนและสอน |
| `/exam-analysis` | แผนที่แนวข้อสอบย้อนหลังแบบ aggregate |
| `/exam-formats` | Blueprint ของ A-Level และ 9 วิชาสามัญ |
| `/review-queue` | คิวตรวจเนื้อหาก่อนเผยแพร่ |
| `/quality-gate` | สถานะ QA และเงื่อนไข publication readiness |
| `/studio` | ศูนย์ผลิตชีท หนังสือ และสินค้าดิจิทัล |
| `/marketing` | แผนการตลาดและ dashboard ควบคุมการเติบโต 90 วัน |

## คำสั่งสำคัญ

### ตรวจคุณภาพ

```powershell
npm run validate:intake
npm run validate:admission-exams
npm run review:pending-chemistry
npm run qa:content
npm run validate:unified
npm run qa:product-matrix
```

รันด่านหลักและ build ทั้งโปรเจกต์:

```powershell
npm run qa:project
```

### สร้างรายงาน

```powershell
npm run build:reports
```

รายงานที่สร้างแล้วอยู่ใน `content/unified/` เช่น coverage, blueprint, product readiness และ chemistry review report

### สร้างหนังสือและของแจก

```powershell
npm run build:chem-pm-book:html
npm run build:chem-pm-book
npm run build:freebie
npm run build:product-pack
```

ไฟล์ส่งออกอยู่ใน `output/` และควรผ่าน render QA ก่อนนำไปใช้จริง

## โครงสร้างโปรเจกต์

```text
chempm/
├─ content/
│  ├─ intake/          # ข้อสอบและบทเรียนที่เข้ากระบวนการตรวจ
│  └─ unified/         # catalog, blueprint และรายงาน QA
├─ scripts/            # generator, validator และ document pipeline
├─ src/app/            # Next.js routes
├─ src/components/     # UI และระบบทำข้อสอบ
├─ supabase/           # schema และ integration ฝั่งฐานข้อมูล
├─ assets/             # ภาพและทรัพยากรต้นฉบับ
└─ output/             # PDF, HTML และไฟล์ส่งออก
```

## Publication gate

เนื้อหาจะถือว่าพร้อมเผยแพร่เมื่อผ่านครบทุกเงื่อนไข:

1. `chemistry_reviewed` — หลักเคมี คำตอบ และคำอธิบายผ่านการตรวจ
2. `rights_cleared` — มีหลักฐานสิทธิ์ใช้และสิทธิ์เชิงพาณิชย์
3. `render_qa_passed` — ไฟล์ปลายทางอ่านได้ สูตรไม่แตก และหน้ากระดาษสมบูรณ์

ข้อสอบย้อนหลังใช้สำหรับวิเคราะห์สัดส่วนหัวข้อและทักษะแบบ aggregate เท่านั้น ไม่ควรคัดลอกข้อความโจทย์ ตัวเลือก ภาพสแกน หรือหน้า PDF เข้าไปในสินค้าที่เผยแพร่

## แนวทางการพัฒนา

- เขียนโจทย์ สถานการณ์ ตัวเลข ตัวเลือก และเฉลยขึ้นใหม่
- เก็บการตัดสินใจตรวจไว้ใน report เพื่อให้ย้อนสอบได้
- รัน validator ที่เกี่ยวข้องทุกครั้งเมื่อแก้ generator หรือ content schema
- ไม่เปลี่ยนสถานะสิทธิ์จากการอนุมาน ต้องมีหลักฐานก่อนเสมอ

---

Built for a chemistry learning workflow where content quality is measurable, reviewable, and reproducible.
