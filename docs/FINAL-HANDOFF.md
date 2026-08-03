# CHEM P'M — Final handoff

วันที่ตรวจส่งมอบ: 3 สิงหาคม 2569  
โปรเจกต์หลัก: `C:\Users\ASUS\Desktop\chem-pm-unified`

## ผลลัพธ์

ระบบแกนกลางจากงานเดิมทั้งสองโปรเจกต์ถูกสร้างเป็นโปรเจกต์เดียวแล้ว ครอบคลุมคลังความรู้ การผลิตชีท/ข้อสอบ การตรวจคุณภาพ การสร้างแพ็ก PDF และเส้นทางเรียนรู้รายบุคคล

- แผนที่เนื้อหาเคมี 17 บท
- 17/17 บทมีเนื้อหาและโจทย์
- คลังโจทย์ในสายการผลิต 1,940 ข้อ
  - คลังหลัก 533 ข้อ
  - intake 1,407 ข้อ
- บทเรียนใหม่ 9 บท มีข้อกำหนดภาพและผ่านตัวตรวจภาพครบ
- รูปแบบสินค้า 9 แบบ ผ่านเมทริกซ์ QA 9/9
- เว็บ production build สำเร็จ
- PDF Student/Tutor แยกกันและรองรับพื้นที่เขียน
- ระบบยังล็อกการขายและการเผยแพร่ตามสิทธิ์และการตรวจเคมีของเจ้าของ

## สิ่งที่ใช้งานได้

### คลังและงานบรรณาธิการ

- `/content-builder` ตรวจและรวมเนื้อหาทั้งบท
- `/coverage` ดูความครบของ 17 บท
- `/blueprints` ดูเป้าหมายและการกระจายโจทย์
- `/quality-gate` ดูด่านคุณภาพ
- `/review-queue` คิวสำหรับครูตรวจเคมี

### การเรียนและวิเคราะห์จุดอ่อน

- `/diagnostic` วัดระดับ 34 ข้อ บทละ 2 ข้อ
- `/learning-path` แผนเรียนตาม prerequisite และผลตอบ
- `/practice/[unitId]` ฝึกบทละ 20 ข้อและบันทึกผลไว้ในเครื่อง
- เกณฑ์ mastery เริ่มต้น 75% และอย่างน้อย 5 ครั้งตอบ

### การผลิตสินค้า

- `/sheet-builder` สร้างชีท
- `/product-builder` สร้างแพ็กสินค้าในคลิกเดียว
- `/package-library` เปิด Student/Tutor/Sample/ZIP ที่สร้างแล้ว
- `/plans` แสดง Free/Pro โดย Pro ยังไม่รับเงินจนกว่าจะผ่านด่าน
- รองรับ daily free, lead magnet, diagnostic, summary sheet, mini course, topic workbook, POSN mock, A-Level shape และ full chapter book

## ชุดแจกฟรีตัวจริง

โฟลเดอร์:

`C:\Users\ASUS\Desktop\chem-pm-unified\output\packages\posn_selection-lead-magnet-seed-4-2026-08-03T08-43-54-121Z`

ZIP:

`C:\Users\ASUS\Desktop\chem-pm-unified\output\packages\posn_selection-lead-magnet-seed-4-2026-08-03T08-43-54-121Z.zip`

รายละเอียด:

- 5 ข้อปรนัยจาก 5 บท
- Student 5 หน้า
- Tutor 5 หน้า
- Sample 5 หน้า
- PDF QA ไม่พบ error
- มี manifest, SHA-256 และรายงาน QA
- visual QA แล้วทั้งปก หน้าทำโจทย์ และหน้าเฉลย

## QA รอบส่งมอบ

คำสั่ง `npm run qa:project` ผ่านครบ โดยครอบคลุม:

- intake questions และ lesson drafts
- ภาพประกอบบังคับ
- duplicate และ numeric checks
- LaTeX/KaTeX ของ foundation supplements
- coverage 17/17 บท
- product matrix 9/9
- unified validation
- TypeScript และ Next.js production build
- เส้นทางเว็บหลักตอบ HTTP 200
- API ดาวน์โหลดไฟล์ถูกต้องตอบ 200
- path traversal attempt ถูกปฏิเสธด้วย HTTP 400

แก้ข้อผิดพลาด LaTeX ที่เคยทำให้ `\times` กลายเป็น “imes” แล้ว และเพิ่มตัวตรวจป้องกันการเกิดซ้ำ

## สถานะสิทธิ์และการเผยแพร่

ระบบตั้ง `publication_ready: false` โดยตั้งใจ เนื่องจาก:

- `rights_ready_for_commercial_use: false`
- owner chemistry approvals: 0
- ทุกข้อที่ AI ตรวจรอบแรกแล้ว ยังต้องให้เจ้าของตรวจเคมีก่อนเผยแพร่/ขาย
- เนื้อหาที่อ้างอิงใช้เพื่อวิเคราะห์โครงสร้างและช่องว่าง ไม่ควรคัดลอกข้อความหรือโจทย์ต้นฉบับไปขายโดยไม่ได้รับสิทธิ์

นี่ไม่ใช่ข้อผิดพลาดของระบบ แต่เป็นด่านความปลอดภัยที่ต้องให้เจ้าของเป็นผู้ปลดล็อก

## ไฟล์ต้นฉบับ

ไม่มีการแก้ไขหรือลบไฟล์ใน:

- `C:\Users\ASUS\Desktop\newpons`
- `C:\Users\ASUS\Desktop\posn`

การตรวจรอบส่งมอบ:

- newpons: 26,007 ไฟล์; ไฟล์ที่แก้ล่าสุด 21 กรกฎาคม 2569
- posn: 24,958 ไฟล์; ไฟล์ที่แก้ล่าสุด 1 สิงหาคม 2569

วันที่เหล่านี้อยู่ก่อนการทำงานรอบปัจจุบัน

## เปิดใช้งาน

เว็บตัวอย่าง production build ล่าสุด:

`http://127.0.0.1:3102/package-library`

เริ่มใหม่ภายหลัง:

```powershell
cd C:\Users\ASUS\Desktop\chem-pm-unified
$env:CHEM_PM_ENABLE_LOCAL_BUILDER='1'
npm start -- -p 3102
```

รัน QA ทั้งหมด:

```powershell
npm run qa:project
```

สร้างชุดแจกฟรีใหม่:

```powershell
npm run build:product-pack -- --preset lead-magnet --track posn_selection --seed 4
```

## งานที่ต้องใช้เจ้าของเท่านั้น

1. เปิด `/review-queue` และตรวจความถูกต้องทางเคมี
2. บันทึกแหล่งที่มา/สิทธิ์ในทะเบียนสิทธิ์
3. เมื่อสองด่านผ่าน จึงปลดล็อกการเผยแพร่และรับเงิน
4. หลังเปิดใช้จริง ค่อยเชื่อมบัญชีผู้เรียน ฐานข้อมูล การชำระเงิน และสำรองข้อมูลบนเซิร์ฟเวอร์

