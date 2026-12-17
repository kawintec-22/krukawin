'use strict';
/* =========================================================
   pages/points.js — แต้มความดี / จิตอาสา (เกมสะสมแต้มทั้งเทอม)
   ข้อมูล:
     site/points        ตั้งค่า: ชื่อเทอม เป้าหมาย รายการรางวัล (ทุกคนอ่านได้)
     points/<รหัสนักเรียน> ชื่อเล่น + แต้มคงเหลือ + แต้มสะสมทั้งเทอม (ทุกคนอ่านได้ ไม่มีชื่อจริง)
     pointlog/<id>      ประวัติการให้แต้ม/แลกรางวัล (เฉพาะผู้ดูแล)
   points = แต้มคงเหลือ (ลดเมื่อแลกรางวัล) · earned = แต้มที่ทำได้ทั้งเทอม (ใช้จัดอันดับ ไม่ลดเมื่อแลก)
   ========================================================= */
{
const A=App,esc=A.esc;
const REASONS=['จิตอาสา','ทำความดี','ช่วยเหลือเพื่อน','ช่วยงานครู','รักษาความสะอาด','อื่น ๆ'];
const COLORS=['#ff6b4a','#2d4bff','#00b3a4','#7b4dff','#ffb020','#e0457b','#0a8fc2','#5f8a00','#ff8a00','#b5427a','#3b82f6','#14b8a6'];
const LEVELS=[[0,'มือใหม่'],[5,'ฮีโร่น้อย'],[10,'ฮีโร่'],[20,'ซูเปอร์ฮีโร่'],[30,'ตำนานความดี']];
const level=e=>{let i=0;LEVELS.forEach(([n],k)=>{if((e||0)>=n)i=k});return {n:i+1,name:LEVELS[i][1],next:LEVELS[i+1]?.[0]}};
const cfg=()=>{const c=A.S.pointsCfg||{};return {term:c.term||'',rewards:Array.isArray(c.rewards)?c.rewards.filter(r=>r&&r.name&&+r.cost>0):[]}};
const ini=s=>String(s||'?').trim().charAt(0)||'?';
const ago=t=>{if(!t)return'';const m=Math.round((Date.now()-t)/6e4);return m<1?'เมื่อสักครู่':m<60?`${m} นาทีที่แล้ว`:m<1440?`${Math.round(m/60)} ชม.ที่แล้ว`:`${Math.round(m/1440)} วันที่แล้ว`};
const avatar=(p,size='')=>`<span class="pav ${size}" style="--c:${COLORS[(p.color||0)%COLORS.length]}">${esc(ini(p.nick))}</span>`;
const ranked=()=>[...A.S.points].sort((a,b)=>(b.earned||0)-(a.earned||0)||(b.points||0)-(a.points||0)||String(a.nick).localeCompare(String(b.nick),'th'));
const SVG={
  trophy:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 8h24v16a12 12 0 0 1-24 0z" fill="#ffd84d"/><path d="M20 12H10a10 10 0 0 0 11 14M44 12h10a10 10 0 0 1-11 14" fill="none" stroke="#ffd84d" stroke-width="4"/><path d="M28 36h8v8h-8z" fill="#ffb020"/><rect x="20" y="44" width="24" height="8" rx="3" fill="#ffb020"/><path d="M32 13l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" fill="#fff"/></svg>',
  crown:'<svg class="crown" viewBox="0 0 40 24" aria-hidden="true"><path d="M2 22L5 4l10 9 5-11 5 11 10-9 3 18z" fill="#ffd84d" stroke="#b8860b" stroke-width="1.5"/></svg>',
  gift:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="12" width="24" height="16" rx="3" fill="#ff6b4a"/><rect x="3" y="8" width="26" height="6" rx="2" fill="#ff8a6e"/><path d="M14 8h4v20h-4z" fill="#ffd84d"/><path d="M16 8c-3-6-9-4-7-1 1 2 7 1 7 1zm0 0c3-6 9-4 7-1-1 2-7 1-7 1z" fill="#ffd84d"/></svg>'
};

/* ---------- สนามสะสมแต้ม (หน้าแรก และเมนู แต้มความดี) ---------- */
let findQ='';
A.pointsWidget=box=>{
  if(!box)return;
  box.hidden=false;
  if(!box.dataset.ready){box.dataset.ready=1;
    box.innerHTML=`<div class="wrap"><div data-pwb></div>
      <div class="pfind"><label for="pf-${box.id||'x'}">หาแต้มของฉัน</label><input id="pf-${box.id||'x'}" type="search" data-pfind placeholder="พิมพ์ชื่อเล่น เช่น มิว" autocomplete="off"><span data-pfout></span></div>
      <div data-pwl></div></div>`;
    box.querySelector('[data-pfind]').addEventListener('input',e=>{findQ=e.target.value.trim();mark(box,true)});
  }
  const P=ranked(),C=cfg();
  const head=box.querySelector('[data-pwb]'),body=box.querySelector('[data-pwl]');
  if(!P.length){
    head.innerHTML=`<div class="arh"><div class="tro">${SVG.trophy}</div><div><span class="pill"><i></i>${esc(C.term||'ภาคเรียนนี้')}</span><h2>สนามสะสมแต้มความดี</h2><p>ทำความดีหรือจิตอาสา 1 ครั้ง = 1 แต้ม สะสมให้ถึงเป้า แลกรางวัลได้!</p></div></div>`;
    body.innerHTML='<div class="pempty">ยังไม่มีรายชื่อผู้เข้าร่วม ครูกำลังเตรียมรายชื่อ เร็ว ๆ นี้!</div>';box.querySelector('.pfind').hidden=true;return}
  box.querySelector('.pfind').hidden=false;
  const costs=C.rewards.map(r=>+r.cost);
  const max=Math.max(10,...costs,...P.map(p=>p.points||0));
  const top=P.slice(0,3),order=[top[1],top[0],top[2]].filter(Boolean);
  const last=[...P].filter(p=>p.lastAt&&p.lastDelta>0).sort((a,b)=>b.lastAt-a.lastAt).slice(0,4);
  head.innerHTML=`
    <div class="arh"><div class="tro">${SVG.trophy}</div><div><span class="pill"><i></i>${esc(C.term||'ภาคเรียนนี้')}</span><h2>สนามสะสมแต้มความดี</h2><p>ทำความดีหรือจิตอาสา 1 ครั้ง = 1 แต้ม สะสมให้ถึงเป้า แลกรางวัลได้!</p></div></div>
    ${last.length?`<div class="cheer">${last.map(p=>`<span>${avatar(p,'xs')}<b>${esc(p.nick)}</b> +${p.lastDelta} ${esc(p.lastReason||'')} <small>${ago(p.lastAt)}</small></span>`).join('')}</div>`:''}
    <div class="podium">${order.map(p=>{const r=P.indexOf(p)+1;return `<div class="pod r${r}" data-rv>${r===1?SVG.crown:''}${avatar(p,'lg')}<b>${esc(p.nick)}</b><span>${p.earned||0} แต้ม</span><div class="step"><em>${r}</em></div></div>`}).join('')}</div>`;
  body.innerHTML=`
    <div class="lanes">${P.map((p,i)=>{const lv=level(p.earned),pts=p.points||0,can=costs.some(c=>pts>=c);
      return `<div class="lane" data-rv data-nick="${esc(p.nick)}" data-rank="${i+1}" data-pts="${pts}" style="--w:${Math.min(100,pts/max*100)}%;--c:${COLORS[(p.color||0)%COLORS.length]}">
        <span class="rk ${i<3?'m'+(i+1):''}">${i+1}</span>${avatar(p)}
        <div class="who"><b>${esc(p.nick)}</b><small>Lv.${lv.n} ${lv.name}${lv.next?` · อีก ${lv.next-(p.earned||0)} แต้มเลื่อนขั้น`:''}</small></div>
        <div class="track"><div class="fill"><i></i></div>${costs.map(c=>`<span class="mk" style="left:${c/max*100}%" title="รางวัล ${c} แต้ม"></span>`).join('')}</div>
        <div class="score"><b>${pts}</b><small>แต้ม</small>${can?'<span class="ready">แลกได้!</span>':''}</div></div>`}).join('')}</div>
    ${C.rewards.length?`<h3 class="rwh">ของรางวัล</h3><div class="rewards">${C.rewards.map(r=>`<div class="rw" data-rv>${SVG.gift}<b>${esc(r.name)}</b><span>ใช้ ${+r.cost} แต้ม</span></div>`).join('')}</div>`:''}
    <p class="arnote">อันดับเรียงตามแต้มที่ทำได้ทั้งเทอม · หลอดแสดงแต้มคงเหลือที่ใช้แลกรางวัล · ขีดบนหลอด = จุดแลกรางวัล</p>`;
  mark(box,false);
};
function mark(box,scroll){
  const q=findQ.toLowerCase(),L=[...box.querySelectorAll('.lane')],out=box.querySelector('[data-pfout]');
  let hit=null;L.forEach(l=>{const on=!!q&&l.dataset.nick.toLowerCase().includes(q);l.classList.toggle('me',on);if(on&&!hit)hit=l});
  if(out)out.textContent=!q?'':hit?`อยู่อันดับที่ ${hit.dataset.rank} · มี ${hit.dataset.pts} แต้ม`:'ไม่พบชื่อนี้';
  if(hit&&scroll)hit.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
A.page('points',{label:'แต้มความดี',nav:true,
  mount(sec){sec.innerHTML='<section class="arena page-arena" id="pointsboard-page" data-points></section>'},
  update(){A.pointsWidget(document.querySelector('#pointsboard-page'))}
});

/* ---------- หลังบ้าน ---------- */
let el=null,reason=REASONS[0],sel=new Set(),synced=false;
async function sync(prune){        // สร้าง/อัปเดตรายชื่อจากข้อมูลพื้นฐานนักเรียน (ใช้ชื่อเล่น)
  if(!A.db)return;const S=A.S.students,P=A.S.points,used=new Set(P.map(p=>p.color));let n=0;
  for(const s of S){const nick=(s.nick||s.first||'').trim();if(!nick)continue;const p=P.find(x=>x.id===s.id);
    if(!p){let c=0;while(used.has(c)&&c<COLORS.length)c++;used.add(c);
      await A.db.collection('points').doc(s.id).set({nick,points:0,earned:0,color:c,at:Date.now()});n++}
    else if(p.nick!==nick){await A.db.collection('points').doc(s.id).update({nick});n++}}
  if(prune&&A.S.studentsLoaded&&S.length)for(const p of P)if(!S.some(s=>s.id===p.id)){await A.db.collection('points').doc(p.id).delete();n++}
  return n;
}
async function give(ids,delta,why,extra={}){
  const fs=firebase.firestore(),inc=firebase.firestore.FieldValue.increment,b=fs.batch(),now=Date.now();
  for(const id of ids){const p=A.S.points.find(x=>x.id===id);if(!p)continue;
    if(delta<0&&(p.points||0)+delta<0&&!extra.reward)continue;
    const up={points:inc(delta)};
    if(!extra.reward){up.earned=inc(delta);up.lastDelta=delta;up.lastReason=why;up.lastAt=now}
    b.update(fs.doc('points/'+id),up);
    b.set(fs.collection('pointlog').doc(),{sid:id,nick:p.nick,delta,reason:why,type:extra.reward?'redeem':delta>0?'add':'undo',reward:extra.reward||'',at:now});
  }
  await b.commit();
}
function redeem(id){
  const p=A.S.points.find(x=>x.id===id),C=cfg();if(!p)return;
  if(!C.rewards.length){A.toast('ยังไม่ได้ตั้งรายการรางวัล — ตั้งได้ในกล่อง “ตั้งค่าเกม” ด้านบน');return}
  A.modal(`<h3>แลกรางวัลให้ ${esc(p.nick)}</h3><p>มีแต้มคงเหลือ <b>${p.points||0}</b> แต้ม</p>
    <div class="rpick">${C.rewards.map((r,i)=>`<button class="btn ${(p.points||0)>=r.cost?'':'ghost'}" data-rr="${i}" ${(p.points||0)>=r.cost?'':'disabled'}>${esc(r.name)} · ${+r.cost} แต้ม</button>`).join('')}</div>
    <div class="dacts"><button class="btn ghost" data-close>ยกเลิก</button></div>`);
  A.$('#dlg').querySelectorAll('[data-rr]').forEach(b=>b.onclick=async()=>{const r=C.rewards[+b.dataset.rr];b.disabled=true;
    try{await give([id],-(+r.cost),'แลก '+r.name,{reward:r.name});A.closeModal();A.fx.confetti();A.toast(`${p.nick} แลก “${r.name}” แล้ว (−${r.cost} แต้ม)`)}catch(e){A.toast(A.errText(e));b.disabled=false}});
}
function newTerm(){
  A.modal(`<h3>เริ่มเทอมใหม่</h3><p>แต้มคงเหลือและแต้มสะสมของนักเรียนทุกคนจะกลับเป็น 0 (ประวัติเดิมยังเก็บไว้)</p>
    <label class="fld"><span>ชื่อเทอมใหม่</span><input id="ntTerm" placeholder="เช่น ภาคเรียนที่ 1/2570"></label>
    <div class="dacts"><button class="btn ghost" data-close>ยกเลิก</button><button class="btn danger" id="ntGo">ล้างแต้มและเริ่มเทอมใหม่</button></div>`);
  A.$('#ntGo').onclick=async()=>{const t=A.$('#ntTerm').value.trim(),fs=firebase.firestore(),b=fs.batch();
    A.S.points.forEach(p=>b.update(fs.doc('points/'+p.id),{points:0,earned:0,lastDelta:0,lastReason:'',lastAt:0}));
    b.set(fs.collection('pointlog').doc(),{type:'reset',reason:'เริ่มเทอมใหม่ '+t,delta:0,at:Date.now()});
    if(t)b.set(fs.doc('site/points'),{...cfg(),term:t},{merge:true});
    try{await b.commit();A.closeModal();A.toast('เริ่มเทอมใหม่แล้ว')}catch(e){A.toast(A.errText(e))}};
}
function draw(){
  if(!el)return;const P=[...A.S.points].sort((a,b)=>String(a.nick).localeCompare(String(b.nick),'th')),C=cfg();
  const st=A.S.students,name=id=>{const s=st.find(x=>x.id===id);return s?`${s.first||''} ${s.last||''}`.trim():''};
  el.querySelector('[data-cnt]').textContent=`${P.length} คน · แต้มรวมทั้งห้อง ${P.reduce((s,p)=>s+(p.earned||0),0)} แต้ม`;
  el.querySelector('[data-rows]').innerHTML=P.map(p=>`<tr><td><input type="checkbox" data-sel="${esc(p.id)}" ${sel.has(p.id)?'checked':''} aria-label="เลือก ${esc(p.nick)}"></td>
    <td><div class="who2">${avatar(p)}<div><b>${esc(p.nick)}</b><br><small class="muted">${esc(name(p.id))}</small></div></div></td>
    <td><b style="font-size:20px;font-family:Prompt">${p.points||0}</b></td><td>${p.earned||0}</td>
    <td><div class="ract"><button class="plus" data-add1="${esc(p.id)}">+1</button><button data-sub1="${esc(p.id)}" title="ยกเลิกแต้มล่าสุด">−1</button><button data-rd="${esc(p.id)}">แลกรางวัล</button></div></td></tr>`).join('')||
    `<tr><td colspan="5" class="muted">ยังไม่มีรายชื่อ — เพิ่มนักเรียน (พร้อมชื่อเล่น) ที่แท็บ “นักเรียน” ก่อน แล้วกด “ดึงรายชื่อนักเรียน”</td></tr>`;
  const L=(A.S.pointlog||[]).slice().sort((a,b)=>b.at-a.at).slice(0,15);
  el.querySelector('[data-log]').innerHTML=L.map(l=>`<li><span class="lgk ${l.type}">${l.type==='redeem'?'แลก':l.type==='reset'?'รีเซ็ต':(l.delta>0?'+':'')+l.delta}</span><b>${esc(l.nick||'')}</b> ${esc(l.reason||'')}<small class="muted">${new Date(l.at).toLocaleString('th-TH',{dateStyle:'short',timeStyle:'short'})}</small></li>`).join('')||'<li class="muted">ยังไม่มีประวัติ</li>';
  const f=el.querySelector('[data-cfg]');
  if(!f.dataset.dirty){f.term.value=C.term;f.rewards.value=C.rewards.map(r=>`${r.name} | ${r.cost}`).join('\n')}
}
A.pointsSync=()=>{if(!synced&&A.canEdit&&A.S.studentsLoaded){synced=true;sync(false).catch(e=>console.warn(e))}};
A.adminTab('points',{label:'แต้มความดี',count:()=>A.S.points.length,
  async mount(box){el=box;sel=new Set();
    box.innerHTML=`<div class="phd"><div><h2>แต้มความดี / จิตอาสา</h2><p class="muted" data-cnt></p></div>
      <div class="ptools"><button class="btn ghost" data-sync>ดึงรายชื่อนักเรียน</button><button class="btn ghost" data-new>เริ่มเทอมใหม่</button><a class="btn ghost" href="#home">ดูบนหน้าแรก</a></div></div>
      <div class="panel"><div class="ptools" style="justify-content:space-between">
        <div class="ptools"><label class="muted" for="why">เหตุผลของแต้ม</label><select id="why">${REASONS.map(r=>`<option${r===reason?' selected':''}>${r}</option>`).join('')}</select></div>
        <div class="ptools"><label class="muted"><input type="checkbox" data-all> เลือกทุกคน</label><button class="btn coral" data-bulk>+1 ให้คนที่เลือก</button></div></div>
        <div class="scroll" style="margin-top:12px"><table class="stack"><thead><tr><th></th><th>นักเรียน (ชื่อเล่น)</th><th>แต้มคงเหลือ</th><th>สะสมทั้งเทอม</th><th></th></tr></thead><tbody data-rows></tbody></table></div></div>
      <div class="two" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px">
        <form class="panel" data-cfg><h3>ตั้งค่าเกม</h3>
          <label class="fld"><span>ชื่อเทอม</span><input name="term" placeholder="เช่น ภาคเรียนที่ 2/2569"></label>
          <label class="fld" style="margin-top:10px"><span>ของรางวัล (บรรทัดละ 1 รายการ: ชื่อรางวัล | จำนวนแต้ม)</span><textarea name="rewards" rows="5" placeholder="ดินสอสี | 5&#10;สมุดลายการ์ตูน | 10&#10;เงินรางวัล 50 บาท | 20"></textarea></label>
          <p class="err"></p><button class="btn" type="submit">บันทึกการตั้งค่า</button></form>
        <div class="panel"><h3>ประวัติล่าสุด</h3><ul class="plog" data-log></ul></div></div>`;
    box.querySelector('#why').onchange=e=>reason=e.target.value;
    const f=box.querySelector('[data-cfg]');f.addEventListener('input',()=>f.dataset.dirty=1);
    f.addEventListener('submit',async e=>{e.preventDefault();const er=f.querySelector('.err');er.textContent='';
      const rewards=f.rewards.value.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const m=l.match(/^(.*?)\s*[|,:]\s*(\d+)\s*(แต้ม)?$/);return m?{name:m[1].trim(),cost:+m[2]}:null});
      if(rewards.some(r=>!r||!r.name||!r.cost)){er.textContent='รูปแบบรางวัลไม่ถูกต้อง — ใช้ “ชื่อรางวัล | จำนวนแต้ม” บรรทัดละ 1 รายการ';return}
      try{await A.db.doc('site/points').set({term:f.term.value.trim(),rewards:rewards.sort((a,b)=>a.cost-b.cost),upd:Date.now()});delete f.dataset.dirty;A.toast('บันทึกการตั้งค่าแล้ว')}catch(err){er.textContent=A.errText(err)}});
    box.addEventListener('click',async e=>{const t=e.target.closest('button,input[type=checkbox]');if(!t)return;const d=t.dataset;
      try{
        if(d.sel!==undefined){t.checked?sel.add(d.sel):sel.delete(d.sel);return}
        if(d.all!==undefined){sel=t.checked?new Set(A.S.points.map(p=>p.id)):new Set();draw();return}
        if(d.add1){t.disabled=true;await give([d.add1],1,reason);const p=A.S.points.find(x=>x.id===d.add1);A.toast(`+1 ให้ ${p?.nick||''} (${reason})`);t.disabled=false}
        else if(d.sub1){t.disabled=true;await give([d.sub1],-1,'ยกเลิกแต้ม');t.disabled=false}
        else if(d.rd)redeem(d.rd);
        else if(d.bulk!==undefined){if(!sel.size){A.toast('เลือกนักเรียนก่อน');return}t.disabled=true;await give([...sel],1,reason);A.fx.confetti();A.toast(`+1 ให้ ${sel.size} คน (${reason})`);sel=new Set();t.disabled=false;draw()}
        else if(d.sync!==undefined){t.disabled=true;const n=await sync(true);A.toast(n?`อัปเดตรายชื่อแล้ว ${n} รายการ`:'รายชื่อเป็นปัจจุบันแล้ว');t.disabled=false}
        else if(d.new!==undefined)newTerm();
      }catch(err){A.toast(A.errText(err));t.disabled=false}});
    draw();
    if(!synced&&A.S.studentsLoaded){synced=true;try{await sync(false)}catch(e){console.warn(e)}}
  },
  update:draw,unmount(){el=null}
});
}
