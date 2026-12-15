# ห้องเรียนครูกวิน จิตศักดิ์

เว็บไซต์ห้องเรียนของครูกวิน จิตศักดิ์ โรงเรียนบ้านโนนรังวิทยาคาร

## โครงสร้างไฟล์
- `index.html` — โครงหน้าเว็บ เมนู และลำดับการโหลดสคริปต์
- `css/base.css` — ธีมสีและส่วนประกอบที่ใช้ร่วมกัน (เปลี่ยนสีหลักที่ `:root`)
- `css/front.css` — หน้าบ้าน · `css/admin.css` — หลังบ้าน
- `js/core.js` — ส่วนกลาง: ฟอร์ม, อัปโหลด Google Drive, ลูกเล่น, ค้นหา Ctrl+K
- `js/library.js` — แม่แบบหน้าคลังไฟล์ · `js/app.js` — เปลี่ยนหน้าและโหลดข้อมูล
- `pages/*.js` — หน้าละไฟล์ (หน้าแรก, ผลงาน, ใบงาน, ข้อมูลนักเรียน, งานวิจัย, ห้องทดลอง, หลังบ้าน)
- `sims/*.js` — แบบจำลองในห้องทดลอง ไฟล์ละตัว

- `js/firebase-config.js` — ค่าตั้ง Firebase, อีเมลผู้ดูแล, Google Client ID
- `js/firebase-adapter.js` — เชื่อมเว็บกับ Firestore, ล็อกอิน Google และ Google Drive API
- `firestore.rules` — กฎความปลอดภัยของฐานข้อมูล (วางใน Firebase Console)
- `data/starter.json` — ข้อมูลเริ่มต้นจากเว็บเดิม (ไม่มีข้อมูลนักเรียน)

## การตั้งค่า
ดูขั้นตอนใน [FIREBASE_SETUP.md](FIREBASE_SETUP.md)

## ระบบที่ใช้
- ฝากเว็บ: GitHub Pages (deploy อัตโนมัติเมื่อ push เข้า `main`)
- ฐานข้อมูลและล็อกอิน: Firebase (Cloud Firestore + Authentication ด้วย Google) แพ็กเกจฟรี
- ไฟล์ใบงาน ผลงาน งานวิจัย: Google Drive ของครู (สิทธิ์ drive.file)
- รูปนักเรียนและรูปครู: ย่อขนาดแล้วเก็บใน Firestore (ไม่ใช้ Firebase Storage)
