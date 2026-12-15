'use strict';
/* =========================================================
   pages/lab.js — ห้องทดลองแบบจำลอง
   แบบจำลองในเว็บอยู่ในโฟลเดอร์ sims/ (ไฟล์ละ 1 แบบจำลอง)
   ส่วนแบบจำลองจากเว็บอื่น (PhET, GeoGebra) เพิ่มได้ที่หลังบ้าน
   ========================================================= */
{
const A=App,esc=A.esc;
A.schema.labs={name:'แบบจำลองภายนอก',cols:[['title','ชื่อ'],['subject','วิชา'],['grade','ชั้น']],fields:[
  {k:'title',l:'ชื่อแบบจำลอง',req:1,w:1},
  {k:'subject',l:'วิชา',t:'select',o:A.SUBJECTS},
  {k:'grade',l:'ระดับชั้น',t:'select',o:A.GRADES},
  {k:'link',l:'ลิงก์ (https://) เช่น PhET, GeoGebra, Scratch',t:'url',req:1,w:1},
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

/* ---------- หน้า ---------- */
let root=null,open=null,cleanup=null,fsub='';
const KIND=['dots','grid','waves','tri'];
const deco=`<div class="deco" aria-hidden="true"><span style="width:260px;height:260px;border:2px solid rgba(212,255,58,.5);inset-inline-end:-80px;top:-90px"></span><span style="width:70px;height:70px;background:var(--coral);inset-inline-end:22%;bottom:-24px"></span><span style="width:18px;height:18px;background:var(--lime);inset-inline-end:12%;top:30%"></span></div>`;
function render(){
  try{cleanup?.()}catch{}cleanup=null;
  const sim=A.sims.find(s=>s.id===open);
  if(sim){
    root.innerHTML=`<div class="wrap sec" style="padding-top:28px"><div class="player">
      <div class="ph"><button class="btn ghost sm" data-back>← ห้องทดลอง</button><h2>${esc(sim.title)}</h2><span class="tag s" style="--c:${sim.color}">${esc(sim.subject)} · ${esc(sim.grade)}</span></div>
      <div class="simbody"><div class="simview"></div><div class="simctl"></div></div></div>
      ${sim.goal?`<p class="muted" style="margin-top:14px">เป้าหมาย: ${esc(sim.goal)}</p>`:''}</div>`;
    try{cleanup=sim.mount(root.querySelector('.simview'),root.querySelector('.simctl'),A)||null}catch(e){console.error(e);root.querySelector('.simview').textContent='แบบจำลองนี้เปิดไม่ได้'}
    scrollTo(0,0);return;
  }
  root.innerHTML=`<div class="band" style="--bc:#0f1222">${deco}<div class="wrap"><h1>ห้องทดลองแบบจำลอง</h1><p>เลือกแบบจำลอง แล้วลองเลื่อนค่าต่าง ๆ ดูว่าเกิดอะไรขึ้น เรียนรู้ด้วยการลงมือทำ</p></div></div>
    <div class="wrap sec" style="padding-top:28px"><div class="chips" data-subj></div>
    <h2 style="margin:30px 0 16px;font-size:26px">แบบจำลองในเว็บนี้</h2><div class="grid" data-sims></div>
    <div data-ext></div></div>`;
  fill();
}
function fill(){
  if(!root||open)return;
  const ext=A.pub('labs');
  const subs=[...new Set([...A.sims.map(s=>s.subject),...ext.map(r=>r.subject).filter(Boolean)])];
  root.querySelector('[data-subj]').innerHTML=['',...subs].map(s=>`<button class="chip${fsub===s?' on':''}" data-fs="${esc(s)}"${s?` style="--c:${A.scol(s)}"`:''}>${esc(s||'ทุกวิชา')}</button>`).join('');
  root.querySelector('[data-sims]').innerHTML=A.sims.filter(s=>!fsub||s.subject===fsub).map((s,i)=>`<button class="card simcard" data-sim="${esc(s.id)}" data-rv data-tilt>
    ${A.cover({label:s.short||s.title,color:s.color,kind:KIND[i%4],badge:s.grade})}
    <div class="cb"><span class="tag s" style="--c:${s.color}">${esc(s.subject)}</span><h3>${esc(s.title)}</h3><p class="muted">${esc(s.desc)}</p>
    <div class="act"><span class="btn sm">เริ่มทดลอง</span></div></div></button>`).join('')||'<div class="empty">ไม่มีแบบจำลองในวิชานี้</div>';
  const E=ext.filter(r=>!fsub||r.subject===fsub);
  root.querySelector('[data-ext]').innerHTML=E.length?`<h2 style="margin:40px 0 16px;font-size:26px">แบบจำลองจากเว็บอื่นที่ครูแนะนำ</h2><div class="grid">${E.map((r,i)=>`<article class="card" data-rv data-tilt>
      ${A.cover({label:r.title,color:A.scol(r.subject),kind:KIND[(i+2)%4],badge:r.grade||''})}
      <div class="cb">${r.subject?`<span class="tag s" style="--c:${A.scol(r.subject)}">${esc(r.subject)}</span>`:''}<h3>${esc(r.title)}</h3>${r.desc?`<p class="muted">${esc(r.desc)}</p>`:''}
      <div class="act">${A.isHttps(r.link)?`<a class="btn sm" href="${esc(r.link)}" target="_blank" rel="noopener">เปิดแบบจำลอง</a>`:''}</div></div></article>`).join('')}</div>`:'';
  A.fx.all(root);
}
A.page('lab',{label:'ห้องทดลอง',nav:true,
  mount(sec){root=sec;open=A.pendingSim||null;A.pendingSim=null;render();
    sec.addEventListener('click',e=>{const t=e.target.closest('[data-sim],[data-back],[data-fs]');if(!t)return;
      if(t.dataset.sim){open=t.dataset.sim;render()}else if(t.dataset.back!==undefined){open=null;render()}else{fsub=t.dataset.fs;fill()}})},
  update(){if(A.pendingSim){open=A.pendingSim;A.pendingSim=null;render()}else fill()},
  unmount(){try{cleanup?.()}catch{}cleanup=null;root=null;open=null}
});
}
