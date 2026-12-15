'use strict';
/* =========================================================
   pages/admin-students.js — ข้อมูลพื้นฐานนักเรียน (หลังบ้านเท่านั้น)
   รูปนักเรียนย่อขนาดแล้วเก็บในเว็บ ไม่ส่งเข้า Google Drive ที่เปิดแชร์
   พิกัดบ้าน: วางลิงก์ Google Maps หรือตัวเลขพิกัด แล้วระบบคำนวณระยะจากโรงเรียน
   ========================================================= */
{
const A=App,esc=A.esc;
A.schema.students={name:'นักเรียน',fields:[
  {k:'photo',l:'รูปนักเรียน',t:'image',size:480},
  {k:'sid',l:'เลขประจำตัวนักเรียน'},{k:'prefix',l:'คำนำหน้า',t:'select',o:['เด็กชาย','เด็กหญิง','นาย','นางสาว']},
  {k:'first',l:'ชื่อ',req:1},{k:'last',l:'นามสกุล',req:1},
  {k:'nick',l:'ชื่อเล่น'},{k:'birth',l:'วันเกิด',t:'date'},
  {k:'grade',l:'ระดับชั้น',t:'select',o:A.GRADES,req:1},{k:'room',l:'ห้อง'},
  {k:'no',l:'เลขที่',t:'number'},{k:'blood',l:'กรุ๊ปเลือด',t:'select',o:['A','B','O','AB']},
  {k:'cid',l:'เลขประจำตัวประชาชน (ไม่บังคับ)'},{k:'religion',l:'ศาสนา'},
  {k:'parent',l:'ชื่อผู้ปกครอง'},{k:'relation',l:'เกี่ยวข้องเป็น',t:'select',o:['บิดา','มารดา','ปู่/ย่า','ตา/ยาย','ญาติ','อื่น ๆ']},
  {k:'phone',l:'เบอร์โทรผู้ปกครอง',t:'tel'},{k:'travel',l:'การเดินทางมาโรงเรียน',t:'select',o:['เดิน','จักรยาน','รถจักรยานยนต์','รถยนต์','รถรับส่ง','รถโดยสาร']},
  {k:'address',l:'ที่อยู่',t:'textarea',rows:2},
  {k:'home',l:'พิกัดบ้าน (ปักหมุด)',t:'loc',hint:'ใน Google Maps กดค้างที่บ้านนักเรียน แล้วคัดลอกตัวเลขพิกัด หรือคัดลอกลิงก์จากแถบที่อยู่มาวาง'},
  {k:'health',l:'โรคประจำตัว / ข้อควรระวัง',t:'textarea',rows:2},
  {k:'note',l:'หมายเหตุ',t:'textarea',rows:2}]};

const name=s=>`${s.prefix||''}${s.first||''} ${s.last||''}`.trim();
const ini=s=>(s.first||'?').charAt(0);
const pic=(s,cls='av')=>s.photoId?`<img class="${cls}" src="${esc(A.blob(s.photoId))}" alt="">`:`<span class="${cls}">${esc(ini(s))}</span>`;
const school=()=>{const c=A.S.config;return isFinite(c.lat)&&c.lat!==null&&isFinite(c.lng)&&c.lng!==null?{lat:+c.lat,lng:+c.lng}:null};
const hasLoc=s=>s.lat!=null&&s.lng!=null&&isFinite(s.lat)&&isFinite(s.lng);
const GCOL=g=>['#ff6b4a','#2d4bff','#00a88f','#7b4dff','#ffb020','#e0457b','#0a8fc2'][Math.max(0,A.gi(g))%7];

let el=null,st={q:'',g:'',view:'table'};
const list=()=>A.S.students.filter(s=>(!st.g||s.grade===st.g)&&A.match(s,st.q,['sid','first','last','nick','parent','phone','cid','room']))
  .sort((a,b)=>A.gi(a.grade)-A.gi(b.grade)||String(a.room||'').localeCompare(String(b.room||''),'th',{numeric:true})||(+a.no||999)-(+b.no||999));

function openStudent(id){const old=id?A.S.students.find(s=>s.id===id):null;
  A.openForm('f-students',{coll:'students',id,old:old||{},fields:A.schema.students.fields},id?'แก้ไขข้อมูลนักเรียน':'เพิ่มนักเรียน','บันทึก')}
function detail(id,rec,acts){
  const s=rec||A.S.students.find(x=>x.id===id);if(!s)return;const sc=school();
  const row=(k,v)=>v?`<dt>${k}</dt><dd>${esc(v)}</dd>`:'';
  const dist=sc&&hasLoc(s)?A.distKm(sc,s):null;
  A.modal(`<div class="sdetail"><div class="pic">${s.photoId?`<img src="${esc(A.blob(s.photoId))}" alt="">`:esc(ini(s))}</div>
    <div><span class="tag s" style="--c:${GCOL(s.grade)}">${esc(s.grade)}${s.room?'/'+esc(s.room):''}${s.no?' · เลขที่ '+esc(s.no):''}</span>
    <h3 style="margin:8px 0 0">${esc(name(s))}${s.nick?` <span class="muted">(${esc(s.nick)})</span>`:''}</h3>
    <dl>${row('เลขประจำตัว',s.sid)}${row('วันเกิด',s.birth?A.fmtDate(s.birth):'')}${row('กรุ๊ปเลือด',s.blood)}${row('ศาสนา',s.religion)}${row('ผู้ปกครอง',[s.parent,s.relation&&`(${s.relation})`].filter(Boolean).join(' '))}${row('เบอร์โทร',s.phone)}${row('การเดินทาง',s.travel)}${row('ที่อยู่',s.address)}${row('ข้อควรระวัง',s.health)}${row('หมายเหตุ',s.note)}
    ${hasLoc(s)?`<dt>บ้าน</dt><dd><a class="flink" href="${esc(A.mapLink(s.lat,s.lng))}" target="_blank" rel="noopener">เปิดใน Google Maps ↗</a>${sc?` · <a class="flink" href="https://www.google.com/maps/dir/?api=1&amp;origin=${sc.lat},${sc.lng}&amp;destination=${+s.lat},${+s.lng}" target="_blank" rel="noopener">นำทางจากโรงเรียน ↗</a>`:''}${dist!=null?` · ห่างโรงเรียน ${dist.toFixed(1)} กม. (เส้นตรง)`:''}</dd>`:''}</dl></div></div>
    <div class="dacts">${acts??`<button class="btn ghost" data-close>ปิด</button><button class="btn" data-edit-st="${esc(s.id)}">แก้ไข</button>`}</div>`);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-edit-st]');if(b){const id=b.dataset.editSt;A.closeModal();openStudent(id)}});

function table(L){return `<div class="panel"><div class="scroll"><table class="stack"><thead><tr><th>นักเรียน</th><th>เลขประจำตัว</th><th>ชั้น/ห้อง</th><th>เลขที่</th><th>ผู้ปกครอง</th><th>เบอร์โทร</th><th>บ้าน</th><th></th></tr></thead><tbody>${
  L.map(s=>`<tr><td><div class="who2">${pic(s)}<a href="#admin" data-view="${esc(s.id)}" style="font-weight:600">${esc(name(s))}</a></div></td><td>${esc(s.sid)}</td><td>${esc(s.grade)}${s.room?'/'+esc(s.room):''}</td><td>${esc(s.no)}</td><td>${esc(s.parent)}</td><td>${esc(s.phone)}</td>
   <td>${hasLoc(s)?`<a class="flink" href="${esc(A.mapLink(s.lat,s.lng))}" target="_blank" rel="noopener">แผนที่ ↗</a>`:'<span class="muted">—</span>'}</td>
   <td><div class="ract"><button data-ed="${esc(s.id)}">แก้ไข</button><button class="del" data-del="${esc(s.id)}">ลบ</button></div></td></tr>`).join('')||'<tr><td colspan="8" class="muted">ยังไม่มีข้อมูลนักเรียน กด “เพิ่มนักเรียน” เพื่อเริ่ม</td></tr>'}</tbody></table></div></div>`}
function cards(L){return `<div class="scards">${L.map(s=>`<button class="scard" data-view="${esc(s.id)}" data-rv><div class="pic">${s.photoId?`<img src="${esc(A.blob(s.photoId))}" alt="" loading="lazy">`:esc(ini(s))}</div><div class="in"><h4>${esc(name(s))}</h4><p class="muted" style="margin:2px 0 0">${esc(s.grade)}${s.room?'/'+esc(s.room):''}${s.no?' · เลขที่ '+esc(s.no):''}${s.nick?' · '+esc(s.nick):''}</p></div></button>`).join('')||'<div class="empty">ยังไม่มีข้อมูลนักเรียน</div>'}</div>`}
function mapView(L){
  const P=L.filter(hasLoc);let c=school(),note='';
  if(!c&&P.length){c={lat:P.reduce((t,s)=>t+s.lat,0)/P.length,lng:P.reduce((t,s)=>t+s.lng,0)/P.length};note='ยังไม่ได้ตั้งพิกัดโรงเรียน (แท็บ ตั้งค่า) จุดกลางแผนภาพจึงเป็นค่าเฉลี่ยของบ้านทุกหลัง'}
  if(!P.length)return `<div class="panel"><div class="empty">ยังไม่มีนักเรียนที่ปักหมุดบ้าน — กด “แก้ไข” แล้ววางพิกัดในช่อง “พิกัดบ้าน”</div></div>`;
  const pts=P.map(s=>{const dx=(s.lng-c.lng)*111.32*Math.cos(c.lat*Math.PI/180),dy=(s.lat-c.lat)*110.57;return {s,dx,dy,d:Math.hypot(dx,dy)}}).sort((a,b)=>a.d-b.d);
  const max=Math.max(.5,...pts.map(p=>p.d)),steps=[.5,1,2,5,10,20,50,100],ring=steps.find(v=>max/v<=4)||Math.ceil(max/4),R=Math.ceil(max/ring)*ring,K=250/R;
  let g=`<svg class="radar" viewBox="0 0 600 600" role="img" aria-label="แผนภาพตำแหน่งบ้านนักเรียนรอบโรงเรียน">`;
  for(let r=ring;r<=R+1e-9;r+=ring)g+=`<circle cx="300" cy="300" r="${r*K}" fill="none" stroke="currentColor" opacity=".15"/><text x="${304+r*K*.7071}" y="${296-r*K*.7071}" font-size="13" fill="currentColor" opacity=".55">${+r.toFixed(1)} กม.</text>`;
  g+=`<line x1="300" y1="40" x2="300" y2="560" stroke="currentColor" opacity=".1"/><line x1="40" y1="300" x2="560" y2="300" stroke="currentColor" opacity=".1"/><text x="300" y="30" text-anchor="middle" font-family="Prompt" font-size="15" fill="currentColor" opacity=".7">เหนือ</text>`;
  g+=`<rect x="286" y="286" width="28" height="28" rx="8" fill="#0f1222"/><path d="M292 304l8-10 8 10" stroke="#d4ff3a" stroke-width="2.5" fill="none"/>`;
  pts.forEach(p=>{const x=300+p.dx*K,y=300-p.dy*K;g+=`<line x1="300" y1="300" x2="${x}" y2="${y}" stroke="${GCOL(p.s.grade)}" opacity=".25"/><circle class="pt" data-view="${esc(p.s.id)}" cx="${x}" cy="${y}" r="8" fill="${GCOL(p.s.grade)}" stroke="#fff" stroke-width="2"><title>${esc(name(p.s))} · ${p.d.toFixed(1)} กม.</title></circle>`});
  g+='</svg>';
  return `${note?`<p class="warn" style="margin:0 0 10px">${esc(note)}</p>`:''}<div class="mapwrap"><div>${g}<p class="muted">แผนภาพแสดงทิศและระยะจากโรงเรียน (สี่เหลี่ยมกลาง) กดจุดเพื่อดูข้อมูลนักเรียน · ปักหมุดแล้ว ${P.length} จาก ${L.length} คน</p></div>
    <ul class="dlist">${pts.map(p=>`<li>${pic(p.s)}<div><a href="#admin" data-view="${esc(p.s.id)}" style="font-weight:600">${esc(name(p.s))}</a><br><a class="flink" style="font-size:14px" href="${esc(A.mapLink(p.s.lat,p.s.lng))}" target="_blank" rel="noopener">เปิดใน Google Maps ↗</a></div><span class="d">${p.d.toFixed(1)} กม.</span></li>`).join('')}</ul></div>`;
}
function draw(){
  if(!el)return;const L=list();
  el.querySelector('[data-c]').textContent=`ทั้งหมด ${A.S.students.length} คน · แสดง ${L.length} คน`;
  el.querySelectorAll('[data-vw]').forEach(b=>b.classList.toggle('on',b.dataset.vw===st.view));
  queue();
  const body=el.querySelector('[data-body]');
  body.innerHTML=st.view==='cards'?cards(L):st.view==='map'?mapView(L):table(L);
  A.fx.reveal(body);
}
async function backup(btn){
  if(!A.mcp){A.toast('หน้านี้ยังใช้ Google Drive ไม่ได้');return}
  btn.disabled=true;const t=btn.textContent;btn.textContent='กำลังส่งไป Drive…';
  try{const d=new Date(),day=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const input={title:'สำรองข้อมูลนักเรียน '+day,textContent:A.toCSV(A.S.students,A.schema.students.fields),contentMimeType:'text/csv'};
    if(A.S.config.folders?.root)input.parentId=A.S.config.folders.root;
    const r=await A.mcp.callTool('Google Drive','create_file',input),u=r?.payload?.viewUrl;
    A.modal(`<h3>สำรองข้อมูลแล้ว</h3><p>สร้างเป็น Google Sheets ใน Drive ของครู ไฟล์นี้ไม่ได้แชร์ให้ใคร</p>${A.isHttps(u)?`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">เปิดไฟล์สำรอง ↗</a>`:''}<div class="dacts"><button class="btn ghost" data-close>ปิด</button></div>`);
  }catch(e){A.toast(A.errText(e))}finally{btn.disabled=false;btn.textContent=t}
}
function queue(){
  const q=el.querySelector('[data-q]');if(!q)return;
  const P=A.S.intake.filter(r=>r.status!=='approved').sort((a,b)=>(b.upd||0)-(a.upd||0));
  q.innerHTML=P.length?`<div class="panel" style="border:2px solid var(--coral)"><h3>นักเรียนส่งข้อมูลมา รอครูตรวจ (${P.length})</h3><ul class="dlist" style="max-height:none">${P.map(r=>`<li>${pic(r)}<div><b>${esc(name(r))}</b><br><small class="muted">${esc(r.grade||'')}${r.room?'/'+esc(r.room):''} · ${r.upd?esc(new Date(r.upd).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'})):''}${r.studentId?' · แก้ไขข้อมูลเดิม':''}${hasLoc(r)?' · ปักหมุดแล้ว':''}</small></div>
    <div class="ract" style="margin-inline-start:auto"><button data-iv="${esc(r.id)}">ดู</button><button data-ia="${esc(r.id)}" style="background:#00a88f;border-color:#00a88f;color:#fff">รับเข้าระบบ</button><button class="del" data-idel="${esc(r.id)}">ลบ</button></div></li>`).join('')}</ul></div>`:'';
}
const KEYS=()=>A.schema.students.fields.map(f=>f.k).concat(['lat','lng','photoId']);
async function approve(id,btn){
  const r=A.S.intake.find(x=>x.id===id);if(!r)return;btn&&(btn.disabled=true);
  try{const sid=r.studentId||r.id,ex=A.S.students.find(s=>s.id===sid)||{},d={};
    KEYS().forEach(k=>{if(r[k]!==undefined&&r[k]!=='')d[k]=r[k]});
    const base=Object.fromEntries(Object.entries(ex).filter(([k])=>k!=='id'));
    await A.db.collection('students').doc(sid).set({...base,...d,src:'student',at:ex.at||Date.now(),upd:Date.now()});
    await A.db.collection('intake').doc(r.id).update({status:'approved',studentId:sid});
    A.closeModal();A.toast('รับข้อมูลเข้าทะเบียนนักเรียนแล้ว');
  }catch(e){A.toast(A.errText(e));btn&&(btn.disabled=false)}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ia-modal]');if(b)approve(b.dataset.iaModal,b)});
A.adminTab('students',{label:'นักเรียน',count:()=>A.S.students.length+A.S.intake.filter(r=>r.status!=='approved').length,
  mount(box){el=box;
    box.innerHTML=`<div class="phd"><div><h2>ข้อมูลพื้นฐานนักเรียน</h2><p class="muted" data-c></p></div>
      <div class="ptools"><input class="search" type="search" placeholder="ค้นหาชื่อ เลขประจำตัว ผู้ปกครอง…" data-s value="${esc(st.q)}">
      <select data-g><option value="">ทุกระดับชั้น</option>${A.GRADES.map(g=>`<option${st.g===g?' selected':''}>${g}</option>`).join('')}</select>
      <button class="btn" data-add>+ เพิ่มนักเรียน</button></div></div>
      <div class="ptools" style="justify-content:space-between;margin-bottom:16px"><div class="seg">${[['table','ตาราง'],['cards','การ์ดรูป'],['map','แผนที่บ้าน']].map(([v,t])=>`<button data-vw="${v}">${t}</button>`).join('')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" data-csv>คัดลอกเป็น CSV</button><button class="btn sm ghost" data-bk>สำรองเข้า Google Drive</button></div></div>
      <p class="muted" style="margin:-6px 0 14px">ข้อมูลนักเรียนเห็นได้เฉพาะผู้ดูแลเว็บ ไม่แสดงที่หน้าบ้าน · นักเรียนกรอกเองได้ที่เมนู “ข้อมูลนักเรียน” แล้วครูกดรับเข้าระบบที่นี่</p>
      <div data-q></div><div data-body></div>`;
    box.querySelector('[data-s]').addEventListener('input',e=>{st.q=e.target.value;draw()});
    box.querySelector('[data-g]').addEventListener('change',e=>{st.g=e.target.value;draw()});
    box.addEventListener('click',async e=>{const t=e.target.closest('button,a,circle');if(!t)return;
      if(t.dataset.view){e.preventDefault();detail(t.dataset.view)}
      else if(t.dataset.iv){const r=A.S.intake.find(x=>x.id===t.dataset.iv);detail(null,r,`<button class="btn ghost" data-close>ปิด</button><button class="btn" data-ia-modal="${esc(r.id)}">รับเข้าระบบ</button>`)}
      else if(t.dataset.ia)approve(t.dataset.ia,t);
      else if(t.dataset.idel){
        if(!t.classList.contains('arm')){t.classList.add('arm');t.textContent='ยืนยันลบ?';setTimeout(()=>{t.classList.remove('arm');t.textContent='ลบ'},3500);return}
        t.disabled=true;try{await A.db.collection('intake').doc(t.dataset.idel).delete();A.toast('ลบคำขอแล้ว')}catch(err){A.toast(A.errText(err));t.disabled=false}}
      else if(t.dataset.vw){st.view=t.dataset.vw;draw()}
      else if(t.dataset.add!==undefined)openStudent(null);
      else if(t.dataset.ed)openStudent(t.dataset.ed);
      else if(t.dataset.csv!==undefined)A.copyCSV('students');
      else if(t.dataset.bk!==undefined)backup(t);
      else if(t.dataset.del){
        if(!t.classList.contains('arm')){t.classList.add('arm');t.textContent='ยืนยันลบ?';setTimeout(()=>{t.classList.remove('arm');t.textContent='ลบ'},3500);return}
        t.disabled=true;const old=A.S.students.find(x=>x.id===t.dataset.del);try{await A.db.collection('students').doc(t.dataset.del).delete();if(old?.photoId)A.assets?.delete(old.photoId).catch(()=>{});A.toast('ลบแล้ว')}catch(err){A.toast(A.errText(err));t.disabled=false}}
    });
    draw()},
  update:draw,
  unmount(){el=null}
});
}
