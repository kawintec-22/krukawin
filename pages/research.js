'use strict';
/* =========================================================
   pages/research.js — งานวิจัยในชั้นเรียน
   ========================================================= */
{
const A=App,esc=A.esc;
const STATUS=['วางแผน','กำลังดำเนินการ','เก็บข้อมูล','วิเคราะห์ผล','เสร็จสมบูรณ์'];
A.schema.research={name:'งานวิจัย',cols:[['title','ชื่องานวิจัย'],['year','ปีการศึกษา'],['status','สถานะ']],fields:[
  {k:'title',l:'ชื่องานวิจัย',req:1,w:1},
  {k:'year',l:'ปีการศึกษา',t:'number',ph:'2569',req:1},
  {k:'term',l:'ภาคเรียน',t:'select',o:['1','2','ฤดูร้อน']},
  {k:'subject',l:'วิชา',t:'select',o:A.SUBJECTS},
  {k:'grade',l:'ระดับชั้น',t:'select',o:A.GRADES},
  {k:'status',l:'สถานะ',t:'select',o:STATUS,req:1},
  {k:'target',l:'กลุ่มเป้าหมาย',ph:'เช่น นักเรียนชั้น ป.4/2 จำนวน 32 คน'},
  {k:'problem',l:'ปัญหาและความเป็นมา',t:'textarea'},
  {k:'objective',l:'วัตถุประสงค์',t:'textarea'},
  {k:'tool',l:'นวัตกรรม / เครื่องมือที่ใช้',t:'textarea',rows:2},
  {k:'method',l:'วิธีดำเนินการ',t:'textarea'},
  {k:'result',l:'ผลการวิจัย / ข้อค้นพบ',t:'textarea'},
  {k:'file',l:'ไฟล์รายงานวิจัย (PDF, Word)',t:'drive',folder:'research',accept:'.pdf,.doc,.docx'},
  {k:'link',l:'หรือใส่ลิงก์ภายนอก (https://)',t:'url',w:1},
  {k:'pub',l:'แสดงที่หน้าบ้าน',t:'check',def:true}]};
A.RES_STATUS=STATUS;

const block=(t,v)=>v?`<dt>${t}</dt><dd>${esc(v)}</dd>`:'';
A.page('research',A.library({
  label:'งานวิจัย',nav:false,coll:'research',color:'#00a88f',view:'rows',
  title:'งานวิจัยในชั้นเรียน',sub:'บันทึกปัญหา วิธีแก้ และผลที่เกิดกับผู้เรียน เพื่อพัฒนาการสอนอย่างต่อเนื่อง',
  ph:'ค้นหาชื่องานวิจัย นวัตกรรม หรือกลุ่มเป้าหมาย…',searchKeys:['title','tool','target','problem','result'],
  filters:[
    {k:'year',label:'ปีการศึกษา',all:'ทุกปี',opts:()=>[...new Set(A.pub('research').map(r=>String(r.year||'')).filter(Boolean))].sort().reverse()},
    {k:'status',label:'สถานะ',opts:STATUS}],
  sort:(a,b)=>(+b.year||0)-(+a.year||0)||(b.at||0)-(a.at||0),
  empty:'ยังไม่มีงานวิจัย',
  item:r=>{const si=STATUS.indexOf(r.status);return `<article class="res" style="--c:${A.scol(r.subject)}" data-rv>
    <div class="meta"><span class="tag s" style="--c:var(--teal)">ปีการศึกษา ${esc(r.year)}${r.term?' / '+esc(r.term):''}</span>${r.subject?`<span class="tag s" style="--c:${A.scol(r.subject)}">${esc(r.subject)}</span>`:''}${r.grade?`<span class="tag">${esc(r.grade)}</span>`:''}${r.sample===true?'<span class="tag">ตัวอย่าง</span>':''}</div>
    <h3>${esc(r.title)}</h3>
    ${r.tool?`<p class="muted">นวัตกรรม: ${esc(r.tool)}</p>`:''}
    <div><small class="muted">สถานะ: <b style="color:var(--ink)">${esc(r.status||'-')}</b></small><div class="steps">${STATUS.map((_,i)=>`<i class="${i<=si?'on':''}"></i>`).join('')}</div></div>
    <details><summary>อ่านรายละเอียด</summary><dl>${block('กลุ่มเป้าหมาย',r.target)}${block('ปัญหาและความเป็นมา',r.problem)}${block('วัตถุประสงค์',r.objective)}${block('วิธีดำเนินการ',r.method)}${block('ผลการวิจัย',r.result)}</dl></details>
    <div>${A.fileBtn(r,'เปิดรายงานวิจัย')}</div></article>`}
}));
A.pages.research.adminOnly=true;              // เห็นได้เฉพาะผู้ดูแล (เมนูอยู่ในหลังบ้าน)
}
