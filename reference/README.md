# Reference content from the former POSN project

ไฟล์ในโฟลเดอร์นี้เก็บไว้เพื่อเทียบหัวข้อและย้ายความรู้เข้าสู่ schema กลางเท่านั้น

- `posn-lessons/`: บทเรียนเดิมที่ยังต้องตรวจความถูกต้องและรวมกับ `content/lessons`
- `posn-topics.ts`: taxonomy เดิมสำหรับเทียบชื่อหัวข้อ
- `posn-practice-questions.ts`: แบบฝึกเดิมที่ต้องตรวจ provenance และเคมีก่อนนำเข้าคลังหลัก

ห้าม import โฟลเดอร์นี้เข้าสู่เว็บ production โดยตรง ให้ย้ายเฉพาะรายการที่ผ่าน `rights_cleared` และ `chemistry_reviewed` ไปยัง `content/` ก่อน
