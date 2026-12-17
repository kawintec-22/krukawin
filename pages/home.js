'use strict';
/* =========================================================
   pages/home.js — หน้าแรก
   ========================================================= */
{
const A=App,esc=A.esc;
const I={
  sheets:'<svg class="ti" viewBox="0 0 44 44" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6h14l8 8v24H12z"/><path d="M26 6v8h8M17 22h12M17 28h12M17 34h7"/></svg>',
  student:'<svg class="ti" viewBox="0 0 44 44" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="14" r="6"/><path d="M7 36c0-7 5-11 11-11s11 4 11 11"/><path d="M33 16c-3 0-5 2-5 5 0 4 5 9 5 9s5-5 5-9c0-3-2-5-5-5z"/><circle cx="33" cy="21" r="1.6" fill="#fff"/></svg>',
  lab:'<svg class="ti" viewBox="0 0 44 44" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 6h10M19 6v11L9 35a3 3 0 0 0 3 4h20a3 3 0 0 0 3-4L25 17V6"/><path d="M13 28h18"/><circle cx="20" cy="33" r="1.5" fill="#fff"/></svg>',
  videos:'<svg class="ti" viewBox="0 0 44 44" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="9" width="34" height="26" rx="7"/><path d="M19 16l9 6-9 6z" fill="#fff"/></svg>',
  activities:'<svg class="ti" viewBox="0 0 44 44" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="32" height="26" rx="5"/><circle cx="16" cy="19" r="3.5"/><path d="M6 31l10-8 8 6 5-4 9 7"/></svg>',
  research:'<svg class="ti" viewBox="0 0 44 44" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="19" cy="19" r="10"/><path d="M27 27l10 10M14 21l3-4 3 3 4-6"/></svg>',
  works:'<svg class="ti" viewBox="0 0 44 44" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="17" r="10"/><path d="M16 25l-3 14 9-5 9 5-3-14M22 12l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z"/></svg>'};
const AREAS=[
  {id:'sheets',t:'ใบงานนักเรียน',d:'แยกตามวิชาและระดับชั้น',c:'#2d4bff',n:()=>A.pub('sheets').length},
  {id:'lab',t:'ห้องทดลอง',d:'แบบจำลองให้กดเล่นเรียนรู้',c:'#0f1222',n:()=>A.sims.length+A.pub('labs').length},
  {id:'videos',t:'วิดีโอสอน',d:'ดูซ้ำได้ทุกเมื่อ',c:'#ff0033',n:()=>A.pub('videos').length},
  {id:'activities',t:'ภาพกิจกรรม',d:'บรรยากาศการเรียนรู้',c:'#e0457b',n:()=>A.pub('activities').length},
  {id:'works',t:'ผลงานครู',d:'เกียรติบัตรและรางวัล',c:'#7b4dff',n:()=>A.pub('works').length}];
const arrow='<span class="go"><svg width="18" height="18" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M4 9h10M10 5l4 4-4 4"/></svg></span>';
let root=null,hero=null,move=null;

A.page('home',{label:'หน้าแรก',nav:true,
mount(sec){
  root=sec;
  const subj=A.SUBJECTS.map(s=>`<span>${esc(s)}</span>`).join('');
  sec.innerHTML=`
  <div class="hero">
    <div class="wrap">
      <div>
        <span class="pill"><i></i><span data-h="school">ยินดีต้อนรับสู่ห้องเรียน</span></span>
        <h1 data-h="name">ห้องเรียนออนไลน์</h1>
        <p class="tw">พื้นที่เรียนรู้สำหรับ <span data-tw></span></p>
        <p class="bio" data-h="bio">รวมใบงาน ผลงาน ภาพกิจกรรม และแบบจำลองให้ลองเล่น เรียนได้ทุกที่ทุกเวลา</p>
        <div class="acts"><a class="btn lime" href="#sheets">เลือกใบงาน</a><a class="btn ghost" href="#lab">เข้าห้องทดลอง</a></div>
        <p class="samp" data-h="sample" hidden>ข้อมูลที่เห็นตอนนี้เป็นตัวอย่าง แก้ไขได้ที่หลังบ้าน</p>
      </div>
      <div class="stage" aria-hidden="true">
        <svg class="sh" data-d="10" style="inset:0;width:100%;height:100%" viewBox="0 0 100 92"><defs><pattern id="hd" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="rgba(255,255,255,.35)"/></pattern></defs><rect x="4" y="6" width="92" height="80" rx="8" fill="url(#hd)"/></svg>
        <div class="sh" data-d="24" style="inset-inline-start:18%;top:14%;width:56%;aspect-ratio:1"><div data-photo style="width:100%;height:100%;border-radius:50%;background:var(--lime)"></div></div>
        <svg class="sh" data-d="-34" style="inset-inline-end:4%;top:4%;width:20%" viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="8" fill="#ff6b4a" transform="rotate(14 20 20)"/></svg>
        <svg class="sh" data-d="40" style="inset-inline-start:2%;bottom:10%;width:34%" viewBox="0 0 120 40"><rect x="2" y="8" width="116" height="24" rx="4" fill="#fff"/><path d="M14 8v9M26 8v6M38 8v9M50 8v6M62 8v9M74 8v6M86 8v9M98 8v6M110 8v9" stroke="#2d4bff" stroke-width="2"/></svg>
        <svg class="sh" data-d="-18" style="inset-inline-end:14%;bottom:4%;width:16%" viewBox="0 0 40 40"><path d="M20 3l17 32H3z" fill="none" stroke="#d4ff3a" stroke-width="4" stroke-linejoin="round"/></svg>
        <div class="sh" data-d="-26" style="inset-inline-end:-2%;top:30%"><div class="glass float"><b data-count="0" data-n="sheets">0</b><span>ใบงาน</span></div></div>
        <div class="sh" data-d="30" style="inset-inline-start:-2%;top:6%"><div class="glass float" style="animation-delay:-2s"><b data-count="0" data-n="lab">0</b><span>แบบจำลอง</span></div></div>
        <div class="sh" data-d="-14" style="inset-inline-end:22%;bottom:22%"><div class="glass float" style="animation-delay:-4s"><b data-count="0" data-n="activities">0</b><span>อัลบั้มภาพ</span></div></div>
      </div>
    </div>
  </div>
  <div class="ticker" aria-hidden="true"><div>${subj}${subj}</div></div>

  <section class="showcase" id="showcase" data-showcase></section>

  <div class="sec" id="notices"><div class="wrap" data-notices></div></div>

  <div class="sec"><div class="wrap">
    <div class="hd" data-rv><div><h2>สำรวจห้องเรียน</h2><p>เลือกสิ่งที่อยากเรียนหรืออยากหา</p></div></div>
    <div class="tiles">${AREAS.map(a=>`<a class="tile" href="#${a.id}" style="--c:${a.c}" data-rv data-tilt>${I[a.id]}<div>${a.n?`<b data-count="0" data-n="${a.id}">0</b>`:'<b>&nbsp;</b>'}<h3>${a.t}</h3><p>${a.d}</p></div>${arrow}</a>`).join('')}</div>
  </div></div>

  <div class="sec alt"><div class="wrap">
    <div class="hd" data-rv><div><h2>ใบงานตามระดับชั้น</h2><p>กดชั้นเรียนเพื่อดูใบงานทั้งหมดของชั้นนั้น</p></div><a class="btn ghost" href="#sheets">ดูทั้งหมด</a></div>
    <div class="grades" data-grades></div>
  </div></div>

  <div class="sec"><div class="wrap two">
    <div><div class="hd" data-rv><h2 style="font-size:28px">เพิ่มเข้ามาล่าสุด</h2></div><div class="rows" data-latest></div></div>
    <div><div class="hd" data-rv><h2 style="font-size:28px">ผลงานครู</h2><a class="btn ghost sm" href="#works">ทั้งหมด</a></div><div class="grid" data-works style="grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr))"></div></div>
  </div></div>

  <section class="arena" id="pointsboard" data-points></section>

  <div class="sec alt"><div class="wrap prof" data-rv>
    <div class="ph" data-pphoto><span>ครู</span></div>
    <div><span class="tag s" style="--c:var(--coral)">เกี่ยวกับครู</span><h2 style="margin:10px 0 6px" data-h="name2">ครูประจำห้องเรียน</h2><p class="muted" data-h="role"></p><p data-h="bio2" style="max-width:62ch"></p><p class="muted" data-h="contact"></p></div>
  </div></div>`;
  hero=sec.querySelector('.hero');
  A.fx.type(sec.querySelector('[data-tw]'),['ใบงานทุกวิชา','แบบจำลองให้ลองเล่น','ภาพกิจกรรม','นักเรียนทุกคน']);
  const shapes=[...sec.querySelectorAll('.stage .sh')];
  move=e=>{const b=hero.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    hero.style.setProperty('--mx',x*100+'%');hero.style.setProperty('--my',y*100+'%');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)shapes.forEach(s=>{const d=+s.dataset.d;s.style.transform=`translate(${(x-.5)*d}px,${(y-.5)*d}px)`})};
  hero.addEventListener('pointermove',move);
  sec.addEventListener('click',e=>{const g=e.target.closest('[data-grade]');if(g&&A.pages.sheets.state){A.pages.sheets.state.grade=g.dataset.grade;A.pages.sheets.state.subject=''}});
},
update(){
  if(!root)return;
  const p=A.S.profile,set=(k,v)=>{const el=root.querySelector(`[data-h="${k}"]`);if(el)el.textContent=v};
  set('school',p.school||'ยินดีต้อนรับสู่ห้องเรียน');set('name',p.name||'ห้องเรียนออนไลน์');
  if(p.bio)set('bio',p.bio);
  root.querySelector('[data-h="sample"]').hidden=!p.sample;
  set('name2',p.name||'ครูประจำห้องเรียน');set('role',[p.role,p.subject&&'กลุ่มสาระ'+String(p.subject).replace(/^กลุ่มสาระ(การเรียนรู้)?/,'')].filter(Boolean).join(' · '));
  set('bio2',p.bio||'');set('contact',[p.email,p.tel].filter(Boolean).join(' · '));
  const ph=root.querySelector('[data-photo]'),pp=root.querySelector('[data-pphoto]');
  if(p.photoId){const u=esc(A.blob(p.photoId));ph.innerHTML=`<img class="photoRing" src="${u}" alt="">`;pp.innerHTML=`<img src="${u}" alt="รูปครู">`}
  else{ph.innerHTML='<svg viewBox="0 0 100 100" style="width:100%;height:100%"><text x="50" y="46" text-anchor="middle" font-family="Prompt" font-weight="700" font-size="22" fill="#2d4bff">ก ข ค</text><text x="50" y="72" text-anchor="middle" font-family="Prompt" font-weight="700" font-size="18" fill="#0f1222">1 + 2 = 3</text></svg>';pp.innerHTML=`<span>${esc((p.name||'ครู').replace(/^ครู/,'').trim().charAt(0)||'ครู')}</span>`}
  const n={};AREAS.forEach(a=>{if(a.n)n[a.id]=a.n()});
  root.querySelectorAll('[data-n]').forEach(el=>el.dataset.count=n[el.dataset.n]);
  const S=A.pub('sheets'),max=Math.max(1,...A.GRADES.map(g=>S.filter(s=>s.grade===g).length));
  root.querySelector('[data-grades]').innerHTML=A.GRADES.filter(g=>!g.startsWith('อนุบาล')||S.some(s=>s.grade===g)).map(g=>{const c=S.filter(s=>s.grade===g).length;
    return `<a href="#sheets" data-grade="${esc(g)}" class="${c?'':'zero'}" style="--w:${c/max*100}%"><b>${esc(g)}</b><span class="muted">${c} ใบงาน</span><i class="bar"></i></a>`}).join('');
  const latest=[...S.map(r=>({...r,_k:'ใบงาน',_c:A.scol(r.subject),_s:A.short(r.subject)}))].sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,5);
  root.querySelector('[data-latest]').innerHTML=latest.map(r=>`<div class="row" style="--c:${r._c}"><span class="ico">${esc(r._s)}</span><div><h3>${esc(r.title)}</h3><p class="muted">${esc(r._k)} · ${esc(r.grade||r.cat||'')}</p></div>${A.fileBtn(r,'เปิด')}</div>`).join('')||'<div class="empty">ยังไม่มีรายการ</div>';
  A.showcaseWidget?.(root.querySelector('[data-showcase]'));
  A.noticesWidget?.(root.querySelector('[data-notices]'));
  A.pointsWidget?.(root.querySelector('[data-points]'));
  root.querySelector('[data-works]').innerHTML=A.pub('works').sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,2).map(A.workCard).join('')||'<div class="empty">ยังไม่มีผลงาน</div>';
},
unmount(){root=null}
});
}
