# ตั้งค่า Firebase และ Google Drive (ทำครั้งเดียว ประมาณ 20 นาที)

ใช้บัญชี Google ของครู (kawintec@gmail.com) ทำทุกขั้นตอน ทุกอย่างใช้แพ็กเกจฟรี (Spark) ไม่ต้องผูกบัตรเครดิต

## ส่วนที่ 1: สร้างโปรเจกต์ Firebase
1. เปิด https://console.firebase.google.com กด **Create a project** (หรือ Add project)
2. ตั้งชื่อ เช่น `krukawin` · ปิด Google Analytics ได้ · กด Create

## ส่วนที่ 2: ฐานข้อมูล Firestore
1. เมนูซ้าย **Build › Firestore Database** › **Create database**
2. Location เลือก **asia-southeast1 (Singapore)** · เลือก **Start in production mode** · Create
3. แท็บ **Rules** › ลบของเดิม › วางข้อความทั้งหมดจากไฟล์ `firestore.rules` › กด **Publish**

## ส่วนที่ 3: การเข้าสู่ระบบด้วย Google
1. เมนูซ้าย **Build › Authentication** › **Get started**
2. แท็บ **Sign-in method** › เลือก **Google** › เปิด Enable › เลือกอีเมลติดต่อ › Save
3. แท็บ **Settings › Authorized domains** › **Add domain** › ใส่ `kawintec-22.github.io`

## ส่วนที่ 4: ลงทะเบียนเว็บ และคัดลอกค่า
1. ไอคอนเฟือง › **Project settings** › แท็บ General › ส่วน Your apps › กดไอคอน **</>** (Web)
2. ตั้งชื่อ `krukawin` · ไม่ต้องติ๊ก Firebase Hosting · Register app
3. คัดลอกค่าในก้อน `firebaseConfig` (apiKey, authDomain, projectId, appId) ส่งให้ Claude หรือใส่ใน `js/firebase-config.js` เอง

## ส่วนที่ 5: เปิดให้อัปโหลดเข้า Google Drive
1. เปิด https://console.cloud.google.com แล้วเลือกโปรเจกต์ `krukawin` ที่มุมบนซ้าย
2. **APIs & Services › Library** › ค้นหา **Google Drive API** › Enable
3. **APIs & Services › OAuth consent screen** (หรือ Google Auth Platform)
   - User type: **External** · ตั้งชื่อแอป `ห้องเรียนครูกวิน` · ใส่อีเมลครู
   - ส่วน Audience / Test users: เพิ่ม `kawintec@gmail.com`
4. **APIs & Services › Credentials** › ใน OAuth 2.0 Client IDs กด **Web client (auto created by Google Service)**
   - Authorized JavaScript origins › **Add URI** › `https://kawintec-22.github.io` › Save
   - คัดลอก **Client ID** (ลงท้ายด้วย `.apps.googleusercontent.com`) ส่งให้ Claude

## หลังตั้งค่าเสร็จ
1. เปิดเว็บ › กด **เข้าสู่ระบบ** ด้วยบัญชีครู › กดรูปกุญแจ › ตั้งรหัสผ่านผู้ดูแล
2. หลังบ้าน › **ตั้งค่า** › กด **นำเข้าข้อมูลเริ่มต้น** (นำข้อมูลจากเว็บเดิมเข้ามา)
3. หลังบ้าน › **ตั้งค่า** › กด **สร้างโฟลเดอร์ใหม่ใน Drive** (ต้องสร้างใหม่ เพราะเว็บนี้แก้ได้เฉพาะไฟล์ที่ตัวเองสร้าง)

ค่าใน firebaseConfig และ Client ID เปิดเผยได้ ไม่ใช่รหัสลับ ความปลอดภัยของข้อมูลอยู่ที่ `firestore.rules`
