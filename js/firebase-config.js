/* =========================================================
   firebase-config.js — ค่าตั้งของ Firebase และ Google Drive
   วิธีหาค่าเหล่านี้: ดูไฟล์ FIREBASE_SETUP.md
   ค่าในไฟล์นี้เปิดเผยได้ (เป็นค่าสาธารณะของเว็บ) ความปลอดภัยจริงอยู่ที่ firestore.rules
   ========================================================= */

// 1) จาก Firebase Console › Project settings › Your apps › SDK setup and configuration › Config
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCGlUVz6cCPGe7RaeDxORDTIsm-LKpXbb4",
  authDomain: "krukawin22.firebaseapp.com",
  projectId: "krukawin22",
  storageBucket: "krukawin22.firebasestorage.app",
  messagingSenderId: "47877999477",
  appId: "1:47877999477:web:f86e2131dd3b9263b0a13c"
};

// 2) อีเมลบัญชี Google ของผู้ดูแล (ต้องตรงกับใน firestore.rules)
window.ADMIN_EMAILS = ["kawintec@gmail.com"];

// 3) OAuth Client ID สำหรับอัปโหลดเข้า Google Drive
//    Google Cloud Console › APIs & Services › Credentials › OAuth 2.0 Client IDs › Web client
window.GOOGLE_CLIENT_ID = "47877999477-8vk7ebo78c8u7o02ugm2d8ogt2am5apk.apps.googleusercontent.com";
