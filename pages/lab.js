'use strict';
/* =========================================================
   pages/lab.js — ห้องวิชา (แยกตามวิชา ไม่แยกชั้น)
   แต่ละห้องรวม: แบบจำลองในเว็บ (sims/ ไฟล์ละ 1 ตัว) + ลิงก์ที่ครูเพิ่มในหลังบ้าน + ลิงก์แนะนำ
   เพิ่มลิงก์แนะนำของแต่ละวิชาได้ที่ SUGGEST ด้านล่าง
   ========================================================= */
{
const A=App,esc=A.esc;
A.schema.labs={name:'ลิงก์',cols:[['title','ชื่อ'],['subject','ห้องวิชา'],['grade','ชั้น']],fields:[
  {k:'title',l:'ชื่อสื่อ / แบบจำลอง',req:1,w:1},
  {k:'subject',l:'อยู่ในห้องวิชา',t:'select',o:A.SUBJECTS,req:1},
  {k:'grade',l:'ระดับชั้นที่เหมาะ',t:'select',o:A.GRADES},
  {k:'link',l:'ลิงก์ (https://) เช่น PhET, GeoGebra, Scratch, Tinkercad',t:'url',req:1,w:1},
  {k:'desc',l:'คำอธิบาย / สิ่งที่ให้นักเรียนสังเกต',t:'textarea'},
  {k:'pub',l:'แสดงที่หน้าบ้าน',t:'check',def:true}]};

/* ---------- เครื่องมือสำหรับไฟล์แบบจำลอง ---------- */
A.css=name=>{const p=document.createElement('i');p.style.color=`var(${name})`;p.hidden=true;document.body.appendChild(p);const c=getComputedStyle(p).color;p.remove();return c};
A.canvas=(view,W,H)=>{const c=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);c.width=W*d;c.height=H*d;c.style.aspectRatio=W+'/'+H;
  const g=c.getContext('2d');g.scale(d,d);view.appendChild(c);return {c,g,W,H}};
A.ctl={
  range(box,o,cb){const id='r'+Math.random().toString(36).slice(2,8),fmt=o.fmt||(v=>v+(o.unit||''));
    const d=document.createElement('div');d.className='ctl';
    d.innerHTML=`<label for="${id}">${esc(o.label)}<output>${esc(fmt(o.value))}</output></label><input type="range" id="${id}" min="${o.min}" max="${o.max}" step="${o.step||1}" value="${o.value}">`;
    const i=d.querySelector('input'),out=d.querySelector('output');
    i.addEventListener('input',()=>{const v=+i.value;out.textContent=fmt(v);cb(v)});box.appendChild(d);
    return {set(v){i.value=v;out.textContent=fmt(+i.value)},el:i}},
  seg(box,label,opts,val,cb){const d=document.createElement('div');d.className='ctl';
    d.innerHTML=`<label>${esc(label)}</label><div class="seg">${opts.map(([v,t])=>`<button type="button" data-v="${esc(v)}" class="${v==val?'on':''}">${esc(t)}</button>`).join('')}</div>`;
    d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;d.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));cb(b.dataset.v)});box.appendChild(d);return d},
  button(box,label,cb,cls='btn ghost sm'){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',cb);box.appendChild(b);return b},
  row(box){const d=document.createElement('div');d.style.cssText='display:flex;gap:8px;flex-wrap:wrap';box.appendChild(d);return d},
  readout(box){const d=document.createElement('div');d.className='readout';box.appendChild(d);return d},
  tip(box,t){const d=document.createElement('p');d.className='tip';d.textContent=t;box.appendChild(d);return d}
};

/* ---------- ห้องวิชา ---------- */
const ICON={
  'ภาษาไทย':'<path d="M8 10h11a5 5 0 0 1 5 5v19a4 4 0 0 0-4-4H8zM40 10H29a5 5 0 0 0-5 5v19a4 4 0 0 1 4-4h12z"/>',
  'คณิตศาสตร์':'<path d="M10 14h12M16 8v12M28 14h12M10 32l10 10M20 32L10 42M28 34h12M28 40h12"/>',
  'วิทยาศาสตร์และเทคโนโลยี':'<path d="M19 6h10M21 6v12L11 38a3 3 0 0 0 3 4h20a3 3 0 0 0 3-4L27 18V6M15 30h18"/>',
  'สังคมศึกษา':'<circle cx="24" cy="24" r="16"/><path d="M8 24h32M24 8c6 6 6 26 0 32M24 8c-6 6-6 26 0 32"/>',
  'สุขศึกษาและพลศึกษา':'<circle cx="24" cy="24" r="15"/><path d="M12 15c8 4 16 4 24 0M12 33c8-4 16-4 24 0M24 9v30"/>',
  'ศิลปะ':'<path d="M24 8C14 8 7 15 7 24s7 16 15 16c3 0 3-3 1-5-2-2 0-5 3-5h5c5 0 10-3 10-9C41 13 33 8 24 8z"/><circle cx="16" cy="21" r="2"/><circle cx="23" cy="15" r="2"/><circle cx="31" cy="18" r="2"/>',
  'การงานอาชีพ':'<path d="M30 8l10 10-5 5-10-10zM25 13L9 29a4 4 0 0 0 0 6l4 4a4 4 0 0 0 6 0l16-16"/>',
  'ภาษาอังกฤษ':'<path d="M9 36L17 12l8 24M12 28h10M30 12v24h6a6 6 0 0 0 0-12h-6 5a6 6 0 0 0 0-12z"/>',
  'กิจกรรมพัฒนาผู้เรียน':'<path d="M24 7l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z"/>',
  'วิทยาการคำนวณ':'<path d="M17 14L7 24l10 10M31 14l10 10-10 10M27 9l-6 30"/>',
  'หุ่นยนต์':'<rect x="10" y="16" width="28" height="22" rx="5"/><path d="M24 16V9M20 9h8M10 27H6M42 27h-4"/><circle cx="18" cy="26" r="3"/><circle cx="30" cy="26" r="3"/><path d="M19 33h10"/>'};
const icon=(s,c='#fff')=>`<svg viewBox="0 0 48 48" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[s]||ICON['กิจกรรมพัฒนาผู้เรียน']}</svg>`;
const BLURB={'ภาษาไทย':'อ่าน เขียน ฟัง พูด','คณิตศาสตร์':'จำนวน รูปทรง กราฟ','วิทยาศาสตร์และเทคโนโลยี':'ทดลอง สังเกต อธิบาย','สังคมศึกษา':'ชุมชน ประเทศ โลก','สุขศึกษาและพลศึกษา':'ร่างกาย สุขภาพ กีฬา','ศิลปะ':'วาด ระบาย ดนตรี','การงานอาชีพ':'ลงมือทำ ประดิษฐ์','ภาษาอังกฤษ':'English for fun','กิจกรรมพัฒนาผู้เรียน':'ลูกเสือ ชุมนุม แนะแนว','วิทยาการคำนวณ':'คิดเป็นขั้นตอน เขียนโค้ด','หุ่นยนต์':'สั่งงาน ประกอบ แข่งขัน'};
/* ลิงก์แนะนำ (แสดงในห้องวิชาโดยอัตโนมัติ) */
const SUGGEST={
  'วิทยาการคำนวณ':[
    {title:'Scratch',grade:'ป.4–ม.6',link:'https://scratch.mit.edu/projects/editor/',desc:'ต่อบล็อกสร้างเกมและแอนิเมชันของตัวเอง'},
    {title:'Blockly Games',grade:'ป.3–ม.3',link:'https://blockly.games/?lang=th',desc:'เกมฝึกคิดแบบโปรแกรมเมอร์ ภาษาไทย ไล่ระดับง่ายไปยาก'},
    {title:'Code.org',grade:'ป.1–ม.6',link:'https://code.org/learn',desc:'บทเรียนเขียนโค้ดสั้น ๆ ทำจบได้ใน 1 ชั่วโมง'}],
  'หุ่นยนต์':[
    {title:'Tinkercad Circuits',grade:'ม.1–ม.6',link:'https://www.tinkercad.com/circuits',desc:'ต่อวงจรและเขียนโปรแกรมบอร์ด Arduino เสมือนจริง'},
    {title:'Open Roberta Lab',grade:'ป.4–ม.6',link:'https://lab.open-roberta.org/',desc:'เขียนโปรแกรมสั่งหุ่นยนต์จำลองด้วยบล็อก'},
    {title:'mBlock',grade:'ป.4–ม.6',link:'https://ide.mblock.cc/',desc:'เขียนโปรแกรมหุ่นยนต์ mBot และบอร์ดต่าง ๆ'}]};
let root=null,open=null,room='',cleanup=null;
const deco=`<div class="deco" aria-hidden="true"><span style="width:260px;height:260px;border:2px solid rgba(212,255,58,.5);inset-inline-end:-80px;top:-90px"></span><span style="width:70px;height:70px;background:var(--coral);inset-inline-end:22%;bottom:-24px"></span><span style="width:18px;height:18px;background:var(--lime);inset-inline-end:12%;top:30%"></span></div>`;
const roomItems=s=>({sims:A.sims.filter(x=>x.subject===s),links:A.pub('labs').filter(r=>r.subject===s),sug:SUGGEST[s]||[]});
const linkCard=(r,tag)=>`<article class="card lcard" data-rv>
  <div class="cb"><div class="lhead"><span class="lic" style="--c:${A.scol(room)}">${icon(room)}</span><span class="lbadges">${r.grade?`<span class="gtag">${esc(r.grade)}</span>`:''}${tag?`<span class="tag">${tag}</span>`:''}</span></div>
  <h3>${esc(r.title)}</h3>${r.desc?`<p class="muted">${esc(r.desc)}</p>`:''}
  <div class="act">${A.isHttps(r.link)?`<a class="btn sm" href="${esc(r.link)}" target="_blank" rel="noopener">เปิดสื่อ ↗</a>`:''}</div></div></article>`;
const simCard=(s,i)=>`<button class="card simcard" data-sim="${esc(s.id)}" data-rv data-tilt>
  ${A.cover({label:s.short||s.title,color:s.color,kind:['dots','grid','waves','tri'][i%4],badge:s.grade})}
  <div class="cb"><h3>${esc(s.title)}</h3><p class="muted">${esc(s.desc)}</p><div class="act"><span class="btn sm">เริ่มเล่น</span></div></div></button>`;
/* จัดกลุ่มแบบจำลองตามบทเรียน (s.unit) — ไม่มีบทจะอยู่กลุ่ม "แบบจำลองให้ลองเล่น" */
const groups=L=>{const m=new Map();L.forEach(s=>{const k=s.unit||'';if(!m.has(k))m.set(k,[]);m.get(k).push(s)});return [...m.entries()].sort((a,b)=>(a[0]?0:1)-(b[0]?0:1)||a[0].localeCompare(b[0],'th'))};
function render(){
  try{cleanup?.()}catch{}cleanup=null;if(!root)return;
  const sim=A.sims.find(s=>s.id===open);
  if(sim){
    root.innerHTML=`<div class="wrap sec" style="padding-top:28px"><div class="player">
      <div class="ph"><button class="btn ghost sm" data-back>← ห้อง${esc(A.short(sim.subject)||sim.subject)}</button><h2>${esc(sim.title)}</h2><span class="tag s" style="--c:${sim.color}">${esc(sim.subject)}</span></div>
      <div class="simbody"><div class="simview"></div><div class="simctl"></div></div></div>
      ${sim.goal?`<p class="muted" style="margin-top:14px">เป้าหมาย: ${esc(sim.goal)}</p>`:''}</div>`;
    try{cleanup=sim.mount(root.querySelector('.simview'),root.querySelector('.simctl'),A)||null}catch(e){console.error(e);root.querySelector('.simview').textContent='แบบจำลองนี้เปิดไม่ได้'}
    scrollTo(0,0);return;
  }
  if(room){
    const {sims,links,sug}=roomItems(room),c=A.scol(room);
    root.innerHTML=`<div class="band roomband" style="--bc:${c}">${deco}<div class="wrap"><button class="btn sm roomback" data-home>← ห้องวิชาทั้งหมด</button>
      <div class="roomt"><span class="bigic">${icon(room)}</span><div><h1>ห้อง${esc(room)}</h1><p>${esc(BLURB[room]||'')} · ${sims.length+links.length+sug.length} สื่อ</p></div></div></div></div>
      <div class="wrap sec" style="padding-top:28px">
      ${groups(sims).map(([u,L])=>`<h2 class="rh">${u?`<span class="unitk">${esc(u)}</span>`:'แบบจำลองให้ลองเล่น'}</h2>${u?`<p class="muted" style="margin:-8px 0 14px">${L.length} แบบจำลอง · ${esc(L[0].grade||'')}</p>`:''}<div class="grid">${L.map((s,i)=>simCard(s,i)).join('')}</div>`).join('')}
      ${links.length?`<h2 class="rh">สื่อที่ครูเลือกให้</h2><div class="grid">${links.map(r=>linkCard(r,'')).join('')}</div>`:''}
      ${sug.length?`<h2 class="rh">ลิงก์แนะนำ</h2><div class="grid">${sug.map(r=>linkCard(r,'แนะนำ')).join('')}</div>`:''}
      ${!sims.length&&!links.length&&!sug.length?'<div class="empty">ห้องนี้ยังไม่มีสื่อ ครูกำลังเตรียมให้</div>':''}</div>`;
    A.fx.all(root);scrollTo(0,0);return;
  }
  root.innerHTML=`<div class="band" style="--bc:#0f1222">${deco}<div class="wrap"><h1>ห้องวิชา</h1><p>เลือกห้องวิชาที่อยากเรียน ในห้องมีแบบจำลองให้กดเล่นและลิงก์สื่อการเรียนรู้ที่ครูเตรียมไว้</p></div></div>
    <div class="wrap sec" style="padding-top:30px"><div class="rooms" data-rooms></div></div>`;
  fill();
}
function fill(){
  if(!root||open||room)return;const box=root.querySelector('[data-rooms]');if(!box)return;
  box.innerHTML=A.SUBJECTS.map(s=>{const {sims,links,sug}=roomItems(s),n=sims.length+links.length+sug.length,isNew=s==='วิทยาการคำนวณ'||s==='หุ่นยนต์';
    return `<button class="roomcard${n?'':' quiet'}" data-room="${esc(s)}" style="--c:${A.scol(s)}" data-rv data-tilt>
      <span class="rdoor" aria-hidden="true"></span><span class="ric">${icon(s)}</span>${isNew?'<span class="rnew">ใหม่</span>':''}
      <b>${esc(s)}</b><small>${esc(BLURB[s]||'')}</small><span class="rcount">${n?`${n} สื่อ`:'ยังไม่มีสื่อ'}${sims.length?` · ${sims.length} แบบจำลอง`:''}</span></button>`}).join('');
  A.fx.all(root);
}
A.page('lab',{label:'ห้องวิชา',nav:true,
  mount(sec){root=sec;open=A.pendingSim||null;if(open){room=A.sims.find(s=>s.id===open)?.subject||''}A.pendingSim=null;render();
    sec.addEventListener('click',e=>{const t=e.target.closest('[data-sim],[data-back],[data-room],[data-home]');if(!t)return;
      if(t.dataset.sim){open=t.dataset.sim;render()}
      else if(t.dataset.back!==undefined){open=null;render()}
      else if(t.dataset.room){room=t.dataset.room;render()}
      else{room='';open=null;render()}})},
  update(){if(A.pendingSim){open=A.pendingSim;room=A.sims.find(s=>s.id===open)?.subject||room;A.pendingSim=null;render()}else if(!open&&!room)fill()},
  unmount(){try{cleanup?.()}catch{}cleanup=null;root=null;open=null;room=''}
});
}
