'use strict';
/* =========================================================
   pages/sheets.js — คลังใบงานนักเรียน
   schema = ช่องกรอกในหลังบ้าน, cols = คอลัมน์ในตารางหลังบ้าน
   ========================================================= */
{
const A=App,esc=A.esc;
A.schema.sheets={name:'ใบงาน',icon:'📄',cols:[['title','ชื่อใบงาน'],['subject','วิชา'],['grade','ชั้น']],fields:[
  {k:'title',l:'ชื่อใบงาน',req:1,w:1},
  {k:'subject',l:'วิชา',t:'select',o:A.SUBJECTS,req:1},
  {k:'grade',l:'ระดับชั้น',t:'select',o:A.GRADES,req:1},
  {k:'unit',l:'หน่วยการเรียนรู้ / เรื่อง',w:1},
  {k:'desc',l:'คำอธิบาย / คำชี้แจง',t:'textarea'},
  {k:'file',l:'ไฟล์ใบงาน (PDF, Word, รูป)',t:'drive',folder:'sheets',accept:'.pdf,.doc,.docx,.ppt,.pptx,image/*'},
  {k:'link',l:'หรือใส่ลิงก์ภายนอก (https://)',t:'url',w:1},
  {k:'pub',l:'แสดงที่หน้าบ้าน',t:'check',def:true}]};

A.page('sheets',A.library({
  label:'ใบงาน',coll:'sheets',color:'#2d4bff',view:'rows',
  title:'คลังใบงานนักเรียน',sub:'เลือกระดับชั้นและวิชา แล้วกด “เปิดใบงาน” เพื่อดูหรือดาวน์โหลดจาก Google Drive',
  ph:'ค้นหาชื่อใบงานหรือเรื่อง…',searchKeys:['title','unit','desc','subject'],
  filters:[
    {k:'grade',label:'ระดับชั้น',all:'ทุกชั้น',opts:()=>A.GRADES.filter(g=>!g.startsWith('อนุบาล')||A.pub('sheets').some(r=>r.grade===g))},
    {k:'subject',label:'วิชา',all:'ทุกวิชา',opts:A.SUBJECTS,color:A.scol}],
  sort:(a,b)=>A.gi(a.grade)-A.gi(b.grade)||A.SUBJECTS.indexOf(a.subject)-A.SUBJECTS.indexOf(b.subject)||String(a.title).localeCompare(String(b.title),'th'),
  empty:'ยังไม่มีใบงานในหมวดนี้',
  item:r=>`<div class="row" style="--c:${A.scol(r.subject)}" data-rv>
    <span class="ico">${esc(A.short(r.subject))}<br>${esc(r.grade)}</span>
    <div><h3>${esc(r.title)}${r.sample?' <span class="tag">ตัวอย่าง</span>':''}</h3>
      <p class="muted">${esc(r.grade)} · ${esc(r.subject)}${r.unit?' · '+esc(r.unit):''}</p>${r.desc?`<p>${esc(r.desc)}</p>`:''}</div>
    ${A.fileBtn(r,'เปิดใบงาน')}</div>`
}));
}
