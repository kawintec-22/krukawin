'use strict';
/* =========================================================
   pages/activities.js — ภาพกิจกรรม (อัลบั้มรูป)
   รูปเก็บใน Google Drive ของครู (โฟลเดอร์ "ภาพกิจกรรม") แบบทุกคนที่มีลิงก์ดูได้
   ในฐานข้อมูลเก็บรหัสรูป + ภาพย่อเล็ก ๆ สำหรับแสดงในตาราง
   ========================================================= */
{
const A=App,esc=A.esc;
A.schema.activities={name:'อัลบั้ม',cols:[['title','ชื่อกิจกรรม'],['date','วันที่',r=>A.fmtDate(r.date)],['photos','รูป',r=>(r.photos||[]).length+' รูป']],fields:[
  {k:'title',l:'ชื่อกิจกรรม',req:1,w:1},
  {k:'date',l:'วันที่จัดกิจกรรม',t:'date'},
  {k:'place',l:'สถานที่'},
  {k:'desc',l:'รายละเอียด',t:'textarea'},
  {k:'photos',l:'รูปกิจกรรม',t:'photos',folder:'activities',max:40,req:1},
  {k:'pub',l:'แสดงที่หน้าบ้าน',t:'check',def:true}]};

const year=r=>r.date?String(+String(r.date).slice(0,4)+543):'';
A.page('activities',A.library({
  label:'ภาพกิจกรรม',coll:'activities',color:'#e0457b',view:'cards',
  title:'ภาพกิจกรรม',sub:'บรรยากาศการเรียนรู้และกิจกรรมของนักเรียน กดที่อัลบั้มเพื่อดูภาพทั้งหมด',
  ph:'ค้นหาชื่อกิจกรรมหรือสถานที่…',searchKeys:['title','place','desc'],
  filters:[{k:'_y',label:'ปี พ.ศ.',all:'ทุกปี',opts:()=>[...new Set(A.pub('activities').map(year).filter(Boolean))].sort().reverse()}],
  sort:(a,b)=>String(b.date||'').localeCompare(String(a.date||''))||(b.at||0)-(a.at||0),
  empty:'ยังไม่มีอัลบั้มภาพกิจกรรม',
  item:r=>{const n=(r.photos||[]).length;return `<article class="card album" data-album="${esc(r.id)}" data-rv data-tilt tabindex="0" role="button" aria-label="ดูภาพ ${esc(r.title)}">
    <div class="cover stackc">${r.cover?`<img src="${esc(r.cover)}" alt="" loading="lazy">`:''}<span class="badge">${n} รูป</span></div>
    <div class="cb"><h3>${esc(r.title)}</h3><p class="muted">${[A.fmtDate(r.date),esc(r.place)].filter(Boolean).join(' · ')}</p>${r.desc?`<p>${esc(r.desc)}</p>`:''}
    <div class="act"><span class="btn sm">ดูภาพทั้งหมด</span></div></div></article>`}
}));
/* ตัวกรองปีใช้ค่าที่คำนวณ: ใส่ _y ให้ทุกอัลบั้มก่อนกรอง */
const _pub=A.pub;A.pub=c=>{const L=_pub(c);return c==='activities'?L.map(r=>({...r,_y:year(r)})):L};

/* ---------- แกลเลอรี ---------- */
let gal=null,cur=null,idx=-1,tx=0;
function openAlbum(id){
  cur=A.S.activities.find(r=>r.id===id);if(!cur)return;idx=-1;
  if(!gal){gal=document.createElement('div');gal.className='gal';gal.setAttribute('role','dialog');gal.setAttribute('aria-modal','true');document.body.appendChild(gal);
    gal.addEventListener('click',e=>{const t=e.target.closest('[data-g]');if(!t){if(e.target===gal)close();return}
      const a=t.dataset.g;if(a==='x')idx>=0?show(-1):close();else if(a==='p')show(idx-1);else if(a==='n')show(idx+1);else if(a==='back')show(-1);else show(+a)});
    gal.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
    gal.addEventListener('touchend',e=>{if(idx<0)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)show(idx+(d<0?1:-1))});
  }
  gal.hidden=false;document.body.style.overflow='hidden';show(-1);
}
function close(){if(gal){gal.hidden=true;gal.innerHTML=''}document.body.style.overflow='';cur=null}
function show(i){
  const P=cur.photos||[];
  if(i<0||!P.length){idx=-1;
    gal.innerHTML=`<div class="gbar"><div><h3>${esc(cur.title)}</h3><small>${[A.fmtDate(cur.date),esc(cur.place),P.length+' รูป'].filter(Boolean).join(' · ')}</small></div><button class="gx" data-g="x" aria-label="ปิด">✕</button></div>
      <div class="gthumbs">${P.map((p,k)=>`<button data-g="${k}" aria-label="รูปที่ ${k+1}"><img src="${esc(A.photoUrl(p,400))}" alt="" loading="lazy" onerror="this.src='${esc(p.thumb||'')}'"></button>`).join('')||'<p>ยังไม่มีรูป</p>'}</div>`;
    return;}
  idx=(i+P.length)%P.length;const p=P[idx];
  gal.innerHTML=`<div class="gbar"><div><h3>${esc(cur.title)}</h3><small>รูปที่ ${idx+1} จาก ${P.length}</small></div><div style="display:flex;gap:8px"><button class="gx" data-g="back" aria-label="กลับไปหน้ารวมรูป">▦</button><button class="gx" data-g="x" aria-label="ปิด">✕</button></div></div>
    <div class="gview"><button class="gnav" data-g="p" aria-label="รูปก่อนหน้า">‹</button>
      <img src="${esc(A.photoUrl(p,1600))}" alt="${esc(cur.title)} รูปที่ ${idx+1}" onerror="this.onerror=null;this.src='${esc(p.thumb||'')}'">
      <button class="gnav" data-g="n" aria-label="รูปถัดไป">›</button></div>
    <div class="gfoot">${A.isHttps(p.link)?`<a href="${esc(p.link)}" target="_blank" rel="noopener">เปิดใน Google Drive ↗</a>`:''}</div>`;
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-album]');if(a)openAlbum(a.dataset.album)});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches?.('[data-album]'))openAlbum(e.target.dataset.album);
  if(!gal||gal.hidden)return;
  if(e.key==='Escape')idx>=0?show(-1):close();else if(e.key==='ArrowRight'&&idx>=0)show(idx+1);else if(e.key==='ArrowLeft'&&idx>=0)show(idx-1);
});
addEventListener('hashchange',close);
}
