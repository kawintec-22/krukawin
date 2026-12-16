'use strict';
/* =========================================================
   pages/videos.js — คลังวิดีโอสอน (ลิงก์ YouTube) แยกตามวิชาและระดับชั้น
   กดการ์ดเพื่อเปิดดูในหน้าเว็บ · จำว่าเครื่องนี้ดูคลิปไหนไปแล้ว
   ========================================================= */
{
const A=App,esc=A.esc;
/* ดึงรหัสคลิปจากลิงก์ YouTube ทุกแบบ: watch?v=, youtu.be/, shorts/, embed/, live/ */
A.ytId=u=>{const m=String(u||'').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);return m?m[1]:''};
const ytStart=u=>{const m=String(u||'').match(/[?&#]t=(?:(\d+)h)?(?:(\d+)m)?(\d+)s?/);return m?(+(m[1]||0))*3600+(+(m[2]||0))*60+(+m[3]):0};
A.schema.videos={name:'วิดีโอ',cols:[['title','ชื่อคลิป'],['subject','วิชา'],['grade','ชั้น'],['url','ลิงก์',r=>A.ytId(r.url)?'<span class="muted">YouTube ✓</span>':'<span class="warn">ลิงก์ไม่ถูกต้อง</span>']],fields:[
  {k:'url',l:'ลิงก์ YouTube',t:'url',req:1,w:1,ph:'https://www.youtube.com/watch?v=… หรือ https://youtu.be/…',check:v=>A.ytId(v)?'':'อ่านลิงก์ YouTube ไม่ได้ — คัดลอกลิงก์จากปุ่ม “แชร์” ใต้คลิป'},
  {k:'title',l:'ชื่อคลิป',req:1,w:1},
  {k:'subject',l:'วิชา',t:'select',o:A.SUBJECTS,req:1},
  {k:'grade',l:'ระดับชั้น',t:'select',o:A.GRADES,req:1},
  {k:'unit',l:'หน่วยการเรียนรู้ / เรื่อง',w:1},
  {k:'desc',l:'คำอธิบาย / สิ่งที่ให้นักเรียนสังเกต',t:'textarea'},
  {k:'pub',l:'แสดงที่หน้าบ้าน',t:'check',def:true}]};

const W={get(){try{return JSON.parse(localStorage.getItem('watched')||'[]')}catch{return[]}},add(id){try{const s=new Set(this.get());s.add(id);localStorage.setItem('watched',JSON.stringify([...s]))}catch{}}};
const play='<svg class="play" viewBox="0 0 68 48" aria-hidden="true"><path d="M66.5 7.7c-.8-2.9-2.5-5.4-5.4-6.2C55.8.1 34 0 34 0S12.2.1 6.9 1.6c-3 .7-4.6 3.2-5.4 6.1C.1 13 0 24 0 24s.1 11 1.5 16.3c.8 2.9 2.5 5.4 5.4 6.2C12.2 47.9 34 48 34 48s21.8-.1 27.1-1.6c2.9-.7 4.6-3.2 5.4-6.1C67.9 35 68 24 68 24s-.1-11-1.5-16.3z" fill="#ff0033"/><path d="M45 24L27 14v20" fill="#fff"/></svg>';
A.page('videos',A.library({
  label:'วิดีโอสอน',coll:'videos',color:'#ff0033',view:'cards',
  title:'คลังวิดีโอสอน',sub:'เลือกวิชาและระดับชั้น แล้วกดคลิปเพื่อดูซ้ำได้ทุกเมื่อ',
  ph:'ค้นหาชื่อคลิปหรือเรื่อง…',searchKeys:['title','unit','desc','subject'],
  filters:[
    {k:'grade',label:'ระดับชั้น',all:'ทุกชั้น',opts:()=>A.GRADES.filter(g=>A.pub('videos').some(r=>r.grade===g))},
    {k:'subject',label:'วิชา',all:'ทุกวิชา',opts:()=>A.SUBJECTS.filter(s=>A.pub('videos').some(r=>r.subject===s)),color:A.scol}],
  sort:(a,b)=>A.gi(a.grade)-A.gi(b.grade)||A.SUBJECTS.indexOf(a.subject)-A.SUBJECTS.indexOf(b.subject)||(a.at||0)-(b.at||0),
  empty:'ยังไม่มีวิดีโอในหมวดนี้',
  item:r=>{const id=A.ytId(r.url),seen=W.get().includes(r.id);return `<article class="card vcard" data-video="${esc(r.id)}" data-rv data-tilt tabindex="0" role="button" aria-label="เล่นคลิป ${esc(r.title)}">
    <div class="cover">${id?`<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">`:''}${play}<span class="badge">${esc(r.grade)}</span>${seen?'<span class="seen">ดูแล้ว</span>':''}</div>
    <div class="cb"><span class="tag s" style="--c:${A.scol(r.subject)}">${esc(r.subject)}</span><h3>${esc(r.title)}</h3>${r.unit?`<p class="muted">${esc(r.unit)}</p>`:''}${r.desc?`<p>${esc(r.desc)}</p>`:''}</div></article>`}
}));
function openVideo(id){
  const r=A.S.videos.find(v=>v.id===id),yid=r&&A.ytId(r.url);if(!yid)return;
  W.add(r.id);
  const st=ytStart(r.url);
  A.modal(`<div class="vplayer"><iframe src="https://www.youtube-nocookie.com/embed/${yid}?rel=0&modestbranding=1${st?'&start='+st:''}&autoplay=1" title="${esc(r.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <h3 style="margin:14px 0 4px">${esc(r.title)}</h3><p class="muted" style="margin:0">${[esc(r.subject),esc(r.grade),esc(r.unit)].filter(Boolean).join(' · ')}</p>${r.desc?`<p>${esc(r.desc)}</p>`:''}
    <div class="dacts"><a class="btn ghost" href="https://www.youtube.com/watch?v=${yid}" target="_blank" rel="noopener">เปิดใน YouTube ↗</a><button class="btn" data-close>ปิด</button></div>`,()=>A.refresh());
  A.$('#dlg').classList.add('wide');
}
document.addEventListener('click',e=>{const c=e.target.closest('[data-video]');if(c)openVideo(c.dataset.video)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches?.('[data-video]'))openVideo(e.target.dataset.video)});
}
