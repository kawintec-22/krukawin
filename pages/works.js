'use strict';
/* =========================================================
   pages/works.js — ผลงานครูและเกียรติบัตร
   ========================================================= */
{
const A=App,esc=A.esc;
const CATS=['เกียรติบัตร','รางวัล / ผลงานดีเด่น','ไฟล์งาน / เอกสาร','สื่อการสอน','ภาพกิจกรรม'];
const CCOL=['#7b4dff','#ffb020','#2d4bff','#00a88f','#e0457b'];
const ccol=c=>CCOL[Math.max(0,CATS.indexOf(c))];
A.WORK_CATS=CATS;
A.schema.works={name:'ผลงาน',cols:[['title','ชื่อผลงาน'],['cat','ประเภท'],['date','วันที่',r=>A.fmtDate(r.date)]],fields:[
  {k:'title',l:'ชื่อผลงาน / เกียรติบัตร',req:1,w:1},
  {k:'cat',l:'ประเภท',t:'select',o:CATS,req:1},
  {k:'date',l:'วันที่ได้รับ',t:'date'},
  {k:'issuer',l:'หน่วยงานที่มอบ / จัด',w:1},
  {k:'desc',l:'รายละเอียด',t:'textarea'},
  {k:'file',l:'ไฟล์แนบ (รูปเกียรติบัตร, PDF)',t:'drive',folder:'works',accept:'image/*,.pdf,.doc,.docx,.ppt,.pptx'},
  {k:'link',l:'หรือใส่ลิงก์ภายนอก (https://)',t:'url',w:1},
  {k:'pub',l:'แสดงที่หน้าบ้าน',t:'check',def:true}]};

A.workCard=r=>`<article class="card" data-rv data-tilt>
  ${A.cover({label:r.cat||'ผลงาน',color:ccol(r.cat),kind:['dots','waves','grid','tri','dots'][Math.max(0,CATS.indexOf(r.cat))],img:A.thumb(r),badge:r.date?A.fmtDate(r.date):''})}
  <div class="cb"><span class="tag s" style="--c:${ccol(r.cat)}">${esc(r.cat||'ผลงาน')}</span>
    <h3>${esc(r.title)}${r.sample?' <span class="tag">ตัวอย่าง</span>':''}</h3>
    ${r.issuer?`<p class="muted">${esc(r.issuer)}</p>`:''}${r.desc?`<p>${esc(r.desc)}</p>`:''}
    <div class="act">${A.fileBtn(r,'ดูไฟล์')}</div></div></article>`;

A.page('works',A.library({
  label:'ผลงานครู',coll:'works',color:'#7b4dff',view:'cards',
  title:'ผลงานและเกียรติบัตร',sub:'เกียรติบัตร รางวัล ไฟล์งาน สื่อการสอน และภาพกิจกรรมของครู',
  ph:'ค้นหาผลงาน…',searchKeys:['title','issuer','desc'],
  filters:[{k:'cat',label:'ประเภท',opts:CATS,color:ccol}],
  sort:(a,b)=>String(b.date||'').localeCompare(String(a.date||''))||(b.at||0)-(a.at||0),
  empty:'ยังไม่มีผลงานในหมวดนี้',item:A.workCard
}));
}
