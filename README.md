# CHEM P'M Unified

โปรเจกต์รวมสำหรับเว็บเรียนเคมี คลังโจทย์ต้นฉบับ การวิเคราะห์แนวข้อสอบย้อนหลัง และระบบผลิตหนังสือ/ชีท CHEM P'M ฉบับนักเรียนและติวเตอร์

## สิ่งที่รวมแล้ว

- เว็บ Next.js, Supabase, บทเรียน Markdown, ข้อสอบ JSON และ worksheet pipeline จาก `newpons`
- taxonomy/บทเรียนเดิมจาก `posn` ใน `reference/` เพื่อทยอยตรวจและย้ายเข้าคลังกลาง
- การวิเคราะห์ข้อสอบย้อนหลังแบบ aggregate เท่านั้น ไม่คัดโจทย์ ตัวเลือก ภาพสแกน หรือหน้า PDF เข้ามาในสินค้า
- ตัวสร้างหนังสือ CHEM P'M, โจทย์แต่งใหม่ และไดอะแกรมจากงานหนังสือเดิม
- design system, CSS พิมพ์ A4 และ validator สำหรับฉบับนักเรียน/ติวเตอร์

## เริ่มใช้งาน

```powershell
npm install
npm run import:posn-blueprint -- --source "C:\Users\ASUS\Desktop\posn"
npm run build:catalog
npm run validate:unified
npm run dev
```

เปิด `http://localhost:3000` แล้วเข้าเมนู:

- `/topics` เรียนและทำโจทย์ สอวน.
- `/general-chemistry` ชีทเคมีทั่วไป
- `/exam-analysis` วิเคราะห์สัดส่วนหัวข้อจากข้อสอบย้อนหลัง
- `/studio` ศูนย์ผลิตชีทและหนังสือ

## สร้างหนังสือ

```powershell
npm run build:chem-pm-book:html
npm run build:chem-pm-book
python scripts/validate-book.py "output/pdf/<ชื่อไฟล์>.pdf" --render-dir output/renders
```

ตัวสร้างหนังสือใช้ source เดียวสร้างฉบับนักเรียนและติวเตอร์ โดยรักษา geometry และเลขหน้าให้ตรงกัน

## สร้างของแจกตรวจคุณภาพ

```powershell
npm run build:freebie
```

ผลลัพธ์อยู่ใน `output/pdf/` เป็นชุด 4 หน้า ฉบับทำโจทย์และฉบับเฉลยสำหรับผู้สอน โดยใช้โจทย์แต่งใหม่จาก `content/freebies/quality-check-01.json`

## กติกาการเผยแพร่

เผยแพร่ได้เมื่อผ่านครบสาม gate:

1. `rights_cleared`
2. `chemistry_reviewed`
3. `render_qa_passed`

ข้อสอบย้อนหลังใช้วิเคราะห์ทักษะและระดับความยากภายในเท่านั้น ห้ามคัดโจทย์จริงหรือภาพสแกนเข้าชีทขาย
