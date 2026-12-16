'use strict';
/* =========================================================
   pages/notices.js — ข่าวประกาศ / การบ้าน / กิจกรรม (แสดงบนหน้าแรก ไม่มีเมนูแยก)
   - ตั้ง "ลบอัตโนมัติหลังวันที่" ได้: เลยวันนั้นแล้วจะหายจากหน้าเว็บทันที
     และถูกลบออกจากฐานข้อมูลเมื่อครูเปิดหลังบ้านครั้งถัดไป
   - ปฏิทินรายเดือนแสดงวันที่มีกิจกรรม/กำหนดส่งการบ้าน
   ========================================================= */
{
const A=App,esc=A.esc;
const TYPES=['ข่าวประกาศ','การบ้าน','กิจกรรม'];
const TCOL={'ข่าวประกาศ':'#2d4bff','การบ้าน':'#ff6b4a','กิจกรรม':'#00a88f'};
A.NOTICE_TYPES=TYPES;
A.schema.notices={name:'ประกาศ',cols:[['title','หัวข้อ'],['type','ประเภท'],['date','วันที่',r=>A.fmtDate(r.date)],['expire','ลบอัตโนมัติ',r=>r.expire?A.fmtDate(r.expire):'<span class="muted">ไม่ลบ</span>']],fields:[
  {k:'type',l:'ประเภท',t:'select',o:TYPES,req:1},
  {k:'title',l:'หัวข้อ',req:1},
  {k:'body',l:'รายละเอียด',t:'textarea',rows:4},
  {k:'date',l:'วันที่ (วันกิจกรรม / วันกำหนดส่งการบ้าน)',t:'date'},
  {k:'time',l:'เวลา',ph:'เช่น 08:30–12:00 น.'},
  {k:'grade',l:'ระดับชั้น (ถ้ามี)',t:'select',o:A.GRADES},
  {k:'subject',l:'วิชา (ถ้ามี)',t:'select',o:A.SUBJECTS},
  {k:'link',l:'ลิงก์เพิ่มเติม (https://)',t:'url',w:1},
  {k:'expire',l:'ลบอัตโนมัติหลังวันที่',t:'date',hint:'เลยวันนี้แล้วประกาศจะหายจากหน้าเว็บเอง · เว้นว่าง = แสดงตลอดจนกว่าจะลบเอง'},
  {k:'pin',l:'ปักหมุดไว้บนสุด',t:'check'},
  {k:'pub',l:'แสดงที่หน้าบ้าน',t:'check',def:true}]};

const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
A.todayStr=()=>ymd(new Date());
A.isExpired=r=>!!r.expire&&String(r.expire)<A.todayStr();
const live=()=>A.pub('notices').filter(r=>!A.isExpired(r));

/* ลบรายการที่หมดอายุ (เรียกเมื่อผู้ดูแลเปิดเว็บ) */
let cleaned=false;
A.cleanNotices=async()=>{
  if(cleaned||!A.canEdit||!A.db)return;cleaned=true;
  const old=A.S.notices.filter(A.isExpired);
  for(const r of old){try{await A.db.collection('notices').doc(r.id).delete()}catch(e){console.warn(e)}}
  if(old.length)A.toast(`ลบประกาศที่หมดเวลาแล้ว ${old.length} รายการ`);
};

/* ---------- ส่วนบนหน้าแรก ---------- */
const TH_M=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
const st={type:'',day:'',ym:null};
const order=(a,b)=>(b.pin?1:0)-(a.pin?1:0)||
  ((a.type==='ข่าวประกาศ')-(b.type==='ข่าวประกาศ'))||
  (a.type==='ข่าวประกาศ'?(b.at||0)-(a.at||0):String(a.date||'9').localeCompare(String(b.date||'9')));
function due(r){
  if(!r.date||r.type==='ข่าวประกาศ')return '';
  const t=A.todayStr(),diff=Math.round((new Date(r.date)-new Date(t))/864e5);
  const word=r.type==='การบ้าน'?'ส่ง':'';
  return diff<0?'<span class="due past">ผ่านไปแล้ว</span>':diff===0?`<span class="due now">${word}วันนี้</span>`:diff===1?`<span class="due soon">${word}พรุ่งนี้</span>`:diff<=7?`<span class="due soon">อีก ${diff} วัน</span>`:'';
}
function card(r){
  return `<li class="ntc" style="--c:${TCOL[r.type]||'#2d4bff'}">
    <div class="nd">${r.date?`<b>${+r.date.slice(8,10)}</b><span>${TH_M[+r.date.slice(5,7)-1].slice(0,3)}.</span>`:'<b>•</b>'}</div>
    <div><div class="nmeta"><span class="tag s">${esc(r.type)}</span>${r.pin?'<span class="tag">ปักหมุด</span>':''}${r.grade?`<span class="tag">${esc(r.grade)}</span>`:''}${r.subject?`<span class="tag">${esc(A.short(r.subject))}</span>`:''}${due(r)}</div>
      <h3>${esc(r.title)}</h3>${r.body?`<p>${esc(r.body)}</p>`:''}
      <p class="muted">${[r.date?A.fmtDate(r.date):'',esc(r.time)].filter(Boolean).join(' · ')}${A.isHttps(r.link)?` · <a class="flink" href="${esc(r.link)}" target="_blank" rel="noopener">รายละเอียด ↗</a>`:''}</p></div></li>`;
}
function cal(L){
  const now=new Date();if(!st.ym)st.ym=[now.getFullYear(),now.getMonth()];
  const [y,m]=st.ym,first=new Date(y,m,1),days=new Date(y,m+1,0).getDate(),lead=first.getDay(),today=A.todayStr();
  const by={};L.filter(r=>r.date&&r.type!=='ข่าวประกาศ').forEach(r=>(by[r.date]=by[r.date]||[]).push(r));
  let cells='';for(let i=0;i<lead;i++)cells+='<span></span>';
  for(let d=1;d<=days;d++){const k=`${y}-${pad(m+1)}-${pad(d)}`,ev=by[k]||[];
    cells+=`<button class="${k===today?'today ':''}${ev.length?'has ':''}${st.day===k?'on':''}" data-day="${k}" aria-label="${d} ${TH_M[m]}${ev.length?` มี ${ev.length} รายการ`:''}">${d}${ev.length?`<i>${ev.map(r=>`<em style="background:${TCOL[r.type]}"></em>`).slice(0,3).join('')}</i>`:''}</button>`}
  return `<div class="cal"><div class="calh"><button data-cm="-1" aria-label="เดือนก่อน">‹</button><b>${TH_M[m]} ${y+543}</b><button data-cm="1" aria-label="เดือนถัดไป">›</button></div>
    <div class="calg">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x=>`<small>${x}</small>`).join('')}${cells}</div>
    <div class="calk">${TYPES.slice(1).map(t=>`<span><em style="background:${TCOL[t]}"></em>${t}</span>`).join('')}</div></div>`;
}
A.noticesWidget=box=>{
  if(!box)return;
  const L=live().sort(order);
  const F=L.filter(r=>(!st.type||r.type===st.type)&&(!st.day||r.date===st.day));
  box.innerHTML=`<div class="hd"><div><h2>ประกาศ · การบ้าน · กิจกรรม</h2><p>${st.day?`เฉพาะวันที่ ${A.fmtDate(st.day)} · <button class="linkbtn" data-day="">ดูทั้งหมด</button>`:'ข่าวล่าสุดจากครู และงานที่ต้องส่ง'}</p></div></div>
    <div class="nwrap"><div><div class="chips" style="margin-bottom:14px">${['',...TYPES].map(t=>{const n=L.filter(r=>!t||r.type===t).length;return `<button class="chip${st.type===t?' on':''}" data-nt="${esc(t)}"${t?` style="--c:${TCOL[t]}"`:''}>${esc(t||'ทั้งหมด')} <span style="opacity:.7">${n}</span></button>`}).join('')}</div>
      <ul class="nlist">${F.map(card).join('')||'<li class="empty">ยังไม่มีรายการ</li>'}</ul></div>${cal(L)}</div>`;
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-nt],[data-day],[data-cm]');if(!b||!b.closest('[data-notices]'))return;
  if(b.dataset.nt!==undefined)st.type=b.dataset.nt;
  else if(b.dataset.day!==undefined)st.day=st.day===b.dataset.day?'':b.dataset.day;
  else{const [y,m]=st.ym;const d=new Date(y,m+(+b.dataset.cm),1);st.ym=[d.getFullYear(),d.getMonth()]}
  A.noticesWidget(b.closest('[data-notices]'));
});
}
