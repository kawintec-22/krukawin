'use strict';
/* =========================================================
   visitors.js — นับผู้เข้าชมรายวัน / รายเดือน / ทั้งหมด
   เก็บใน Firestore: stats/d-YYYYMMDD, stats/m-YYYYMM, stats/total
     views    = จำนวนครั้งที่เปิดเว็บ
     visitors = จำนวนผู้เข้าชม (นับ 1 เครื่องต่อวัน / ต่อเดือน)
   ไม่นับตอนผู้ดูแลเข้าสู่ระบบ เพื่อไม่ให้ตัวเลขเกินจริง
   ========================================================= */
{
const A=App,esc=A.esc,$=A.$;
const pad=n=>String(n).padStart(2,'0');
const now=new Date(),DAY=`${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}`,MON=DAY.slice(0,6);
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const fmt=n=>Number(n||0).toLocaleString('th-TH');
const TH_M=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];

/* ---------- นับ ---------- */
async function count(){
  if(!window.FB?.ready||!window.firebase)return;
  await FB.userReady;
  if(FB.isAdmin())return;
  try{if(sessionStorage.getItem('vc')===DAY)return;sessionStorage.setItem('vc',DAY)}catch{}   // 1 ครั้งต่อแท็บต่อวัน
  const inc=firebase.firestore.FieldValue.increment,fs=firebase.firestore();
  const nd=ls.get('vd')!==DAY?1:0,nm=ls.get('vm')!==MON?1:0,nt=ls.get('vt')?0:1;
  const b=fs.batch();
  b.set(fs.doc('stats/d-'+DAY),{views:inc(1),visitors:inc(nd)},{merge:true});
  b.set(fs.doc('stats/m-'+MON),{views:inc(1),visitors:inc(nm)},{merge:true});
  b.set(fs.doc('stats/total'),{views:inc(1),visitors:inc(nt)},{merge:true});
  try{await b.commit();ls.set('vd',DAY);ls.set('vm',MON);ls.set('vt','1')}catch(e){console.warn('นับผู้เข้าชมไม่สำเร็จ (ตรวจ firestore.rules ส่วน stats)',e)}
}

/* ---------- แสดงที่ส่วนท้ายเว็บ ---------- */
function footer(){
  if(!window.FB?.ready||!window.firebase)return;
  const foot=$('#foot .wrap');if(!foot)return;
  const box=document.createElement('div');box.className='vcount';box.setAttribute('aria-label','สถิติผู้เข้าชม');
  box.innerHTML=`<span>วันนี้ <b data-v="d">–</b></span><span>เดือนนี้ <b data-v="m">–</b></span><span>ทั้งหมด <b data-v="t">–</b></span><small>ผู้เข้าชม (คน)</small>`;
  foot.appendChild(box);
  const fs=firebase.firestore();
  [['d','stats/d-'+DAY],['m','stats/m-'+MON],['t','stats/total']].forEach(([k,p])=>
    fs.doc(p).onSnapshot(s=>{box.querySelector(`[data-v="${k}"]`).textContent=fmt(s.exists?s.data().visitors:0)},()=>{}));
}

/* ---------- กราฟในหลังบ้าน ---------- */
const bars=(rows,key,unit)=>{
  const max=Math.max(1,...rows.map(r=>r[key]));
  return `<div class="vbars">${rows.map(r=>`<div class="vb" title="${esc(r.label)}: ${fmt(r[key])} ${unit}"><i style="height:${Math.max(2,r[key]/max*100)}%"></i><span>${esc(r.short)}</span></div>`).join('')}</div>`;
};
A.visitorsPanel=async el=>{
  if(!el)return;
  if(!window.firebase){el.innerHTML='<h3>สถิติผู้เข้าชม</h3><p class="muted">ยังไม่พร้อมใช้งาน</p>';return}
  el.innerHTML='<h3>สถิติผู้เข้าชม</h3><p class="muted">กำลังโหลด…</p>';
  let S={};
  try{const q=await firebase.firestore().collection('stats').get();q.docs.forEach(d=>S[d.id]=d.data())}
  catch(e){el.innerHTML='<h3>สถิติผู้เข้าชม</h3><p class="err">อ่านสถิติไม่ได้ — ตรวจว่าวางกฎส่วน stats ใน firestore.rules แล้ว</p>';return}
  const days=[];for(let i=29;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i),id=`${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}`,v=S['d-'+id]||{};
    days.push({label:d.toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'}),short:i%5===0?String(d.getDate()):'',visitors:v.visitors||0,views:v.views||0})}
  const mons=[];for(let i=11;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1),id=`${d.getFullYear()}${pad(d.getMonth()+1)}`,v=S['m-'+id]||{};
    mons.push({label:`${TH_M[d.getMonth()]} ${d.getFullYear()+543}`,short:TH_M[d.getMonth()],visitors:v.visitors||0,views:v.views||0})}
  const t=S.total||{},td=S['d-'+DAY]||{},tm=S['m-'+MON]||{};
  const sum=(a,k)=>a.reduce((s,r)=>s+r[k],0);
  el.innerHTML=`<h3>สถิติผู้เข้าชม</h3>
    <div class="vk"><div><b>${fmt(td.visitors)}</b><span>วันนี้ (คน)</span></div><div><b>${fmt(tm.visitors)}</b><span>เดือนนี้ (คน)</span></div><div><b>${fmt(sum(days,'visitors'))}</b><span>30 วันล่าสุด (คน·วัน)</span></div><div><b>${fmt(t.visitors)}</b><span>ทั้งหมด (คน)</span></div><div><b>${fmt(t.views)}</b><span>เปิดดูเว็บทั้งหมด (ครั้ง)</span></div></div>
    <h4 class="vh">ผู้เข้าชมรายวัน · 30 วันล่าสุด</h4>${bars(days,'visitors','คน')}
    <h4 class="vh">ผู้เข้าชมรายเดือน · 12 เดือนล่าสุด</h4>${bars(mons,'visitors','คน')}
    <p class="muted" style="margin:10px 0 0">นับ 1 เครื่องต่อวัน (และ 1 เครื่องต่อเดือน) · ไม่นับตอนครูเข้าสู่ระบบเป็นผู้ดูแล · ชี้ที่แท่งเพื่อดูตัวเลข</p>`;
};

count();footer();
}
