'use strict';
/* =========================================================
   pages/showcase.js — แกลเลอรีผลงานนักเรียน (สไลด์ 3 มิติบนหน้าแรก)
   รูปเก็บใน Google Drive (โฟลเดอร์ "ผลงานนักเรียน") · แสดงชื่อเล่นและชั้นเท่านั้น
   ผู้ชมกดหัวใจให้กำลังใจได้ 1 ครั้งต่อผลงานต่อเครื่อง
   ========================================================= */
{
const A=App,esc=A.esc;
const TYPES=['ระบายสี','วาดรูป','งานประดิษฐ์','งานเขียน','อื่น ๆ'];
const TCOL={'ระบายสี':'#ff6b4a','วาดรูป':'#7b4dff','งานประดิษฐ์':'#00b3a4','งานเขียน':'#2d4bff','อื่น ๆ':'#e0457b'};
A.schema.showcase={name:'ผลงาน',cols:[['title','ชื่อผลงาน'],['nick','เจ้าของผลงาน'],['type','ประเภท'],['likes','หัวใจ',r=>String(r.likes||0)]],fields:[
  {k:'photos',l:'รูปผลงาน (ถ่ายรูปแล้วอัปโหลด)',t:'photos',folder:'showcase',max:1,req:1},
  {k:'title',l:'ชื่อผลงาน',req:1,w:1,ph:'เช่น บ้านในฝันของฉัน'},
  {k:'nick',l:'ชื่อเล่นเจ้าของผลงาน',req:1,hint:'แสดงบนเว็บ ไม่ต้องใส่ชื่อจริง'},
  {k:'grade',l:'ระดับชั้น',t:'select',o:A.GRADES},
  {k:'type',l:'ประเภทงาน',t:'select',o:TYPES,req:1},
  {k:'date',l:'วันที่',t:'date'},
  {k:'desc',l:'คำบรรยาย / แรงบันดาลใจ',t:'textarea',rows:2},
  {k:'pub',l:'แสดงที่หน้าบ้าน',t:'check',def:true}]};

const liked={get(){try{return new Set(JSON.parse(localStorage.getItem('liked')||'[]'))}catch{return new Set()}},add(id){try{const s=this.get();s.add(id);localStorage.setItem('liked',JSON.stringify([...s]))}catch{}}};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const img=(r,w)=>{const p=(r.photos||[])[0];return p?A.photoUrl(p,w):''};
const thumb=r=>(r.photos||[])[0]?.thumb||'';
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.2C.3 8.6 2.1 4.5 6 4.5c2.3 0 3.7 1.3 4.5 2.5h3c.8-1.2 2.2-2.5 4.5-2.5 3.9 0 5.7 4.1 4 7.3C19.5 16.4 12 21 12 21z"/></svg>';

let box=null,items=[],cur=0,filter='',timer=0,key='',tx=0;
const list=()=>A.pub('showcase').filter(r=>(r.photos||[]).length&&(!filter||r.type===filter)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||(b.at||0)-(a.at||0));

function layout(){
  if(!box)return;const S=[...box.querySelectorAll('.sc-slide')],n=S.length,w=box.querySelector('.sc-stage').clientWidth;
  const step=Math.min(w*0.28,300);
  S.forEach((s,i)=>{let o=i-cur;if(n>2){if(o>n/2)o-=n;if(o<-n/2)o+=n}
    const a=Math.abs(o),vis=a<=2;
    s.style.transform=`translateX(calc(-50% + ${o*step}px)) translateZ(${-a*140}px) rotateY(${o*-28}deg) scale(${1-a*0.08})`;
    s.style.zIndex=String(10-a);s.style.opacity=vis?String(1-a*0.25):'0';s.style.pointerEvents=vis?'':'none';
    s.classList.toggle('on',o===0);s.setAttribute('aria-hidden',o===0?'false':'true');s.tabIndex=o===0?0:-1});
  const r=items[cur],c=box.querySelector('.sc-cap');if(!r){c.innerHTML='';return}
  const L=liked.get();
  c.innerHTML=`<span class="tag s" style="--c:${TCOL[r.type]||'#7b4dff'}">${esc(r.type||'ผลงาน')}</span><h3>${esc(r.title)}</h3>
    <p>โดย <b>${esc(r.nick)}</b>${r.grade?` · ${esc(r.grade)}`:''}${r.date?` · ${A.fmtDate(r.date)}`:''}</p>${r.desc?`<p class="sc-desc">${esc(r.desc)}</p>`:''}
    <button class="sc-like${L.has(r.id)?' on':''}" data-like="${esc(r.id)}" aria-label="ให้กำลังใจผลงานนี้">${heart}<span>${r.likes||0}</span></button>`;
  box.querySelectorAll('.sc-dots button').forEach((d,i)=>d.classList.toggle('on',i===cur));
}
function go(i){if(!items.length)return;cur=(i+items.length)%items.length;layout();restart()}
function restart(){clearInterval(timer);if(!calm()&&items.length>1)timer=setInterval(()=>{if(!document.hidden&&box?.isConnected&&!box.matches(':hover')&&!box.contains(document.activeElement))go(cur+1)},4500)}
function zoom(r){
  A.modal(`<div class="sc-zoom"><img src="${esc(img(r,1600))}" alt="${esc(r.title)}" onerror="this.onerror=null;this.src='${esc(thumb(r))}'"></div>
    <h3 style="margin:14px 0 4px">${esc(r.title)}</h3><p class="muted" style="margin:0">โดย ${esc(r.nick)}${r.grade?' · '+esc(r.grade):''} · ${esc(r.type||'')}</p>${r.desc?`<p>${esc(r.desc)}</p>`:''}
    <div class="dacts"><button class="btn" data-close>ปิด</button></div>`);A.$('#dlg').classList.add('wide');
}
async function like(id,btn){
  const L=liked.get();if(L.has(id))return;liked.add(id);btn.classList.add('on','pop');
  const s=btn.querySelector('span');s.textContent=String(+s.textContent+1);
  try{await A.db.doc('showcase/'+id).update({likes:firebase.firestore.FieldValue.increment(1)})}catch(e){console.warn(e)}
}
A.showcaseWidget=el=>{
  if(!el)return;
  if(el!==box){box=el;key='';cur=0;
    el.innerHTML=`<div class="sc-bg" aria-hidden="true"><i></i><i></i><i></i></div><div class="wrap">
      <div class="sc-head"><div><span class="pill"><i></i>ผลงานนักเรียน</span><h2>แกลเลอรีผลงานนักเรียน</h2><p>ฝีมือของเด็ก ๆ ทุกชิ้นมีเรื่องราว กดที่รูปเพื่อดูภาพใหญ่ และกดหัวใจให้กำลังใจเพื่อน</p></div><div class="chips" data-sct></div></div>
      <div class="sc-stage" tabindex="0" aria-roledescription="สไลด์ผลงาน" aria-label="แกลเลอรีผลงานนักเรียน ใช้ปุ่มลูกศรเพื่อเลื่อน"><div class="sc-track"></div>
        <button class="sc-nav prev" data-sc="-1" aria-label="ผลงานก่อนหน้า">‹</button><button class="sc-nav next" data-sc="1" aria-label="ผลงานถัดไป">›</button></div>
      <div class="sc-cap" aria-live="polite"></div><div class="sc-dots"></div></div>`;
    el.addEventListener('click',e=>{const t=e.target.closest('[data-sc],[data-sct],[data-dot],[data-like],.sc-slide');if(!t)return;
      if(t.dataset.sc)go(cur+(+t.dataset.sc));
      else if(t.dataset.sct!==undefined){filter=t.dataset.sct;key='';cur=0;A.showcaseWidget(el)}
      else if(t.dataset.dot)go(+t.dataset.dot);
      else if(t.dataset.like)like(t.dataset.like,t);
      else{const i=+t.dataset.i;i===cur?zoom(items[i]):go(i)}});
    el.querySelector('.sc-stage').addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(cur+1);else if(e.key==='ArrowLeft')go(cur-1);else if(e.key==='Enter'&&items[cur])zoom(items[cur])});
    el.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
    el.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>45)go(cur+(d<0?1:-1))});
    new ResizeObserver(()=>layout()).observe(el.querySelector('.sc-stage'));
  }
  const all=A.pub('showcase').filter(r=>(r.photos||[]).length);
  el.querySelector('[data-sct]').innerHTML=all.length?['',...TYPES.filter(t=>all.some(r=>r.type===t))].map(t=>`<button class="chip${filter===t?' on':''}" data-sct="${esc(t)}"${t?` style="--c:${TCOL[t]}"`:''}>${esc(t||'ทั้งหมด')}</button>`).join(''):'';
  items=list();
  const k=items.map(r=>r.id+((r.photos||[])[0]?.id||'')).join('|');
  if(k!==key){key=k;if(cur>=items.length)cur=0;
    el.querySelector('.sc-track').innerHTML=items.map((r,i)=>`<figure class="sc-slide" data-i="${i}" role="button" aria-label="${esc(r.title)} โดย ${esc(r.nick)}">
      <div class="sc-frame" style="--c:${TCOL[r.type]||'#7b4dff'}"><span class="tape" aria-hidden="true"></span><img src="${esc(img(r,900))}" alt="${esc(r.title)} ผลงานของ ${esc(r.nick)}" loading="lazy" onerror="this.onerror=null;this.src='${esc(thumb(r))}'"></div></figure>`).join('')||
      '<div class="sc-empty">ผลงานของนักเรียนจะมาจัดแสดงที่นี่เร็ว ๆ นี้</div>';
    el.querySelector('.sc-dots').innerHTML=items.length>1?items.map((_,i)=>`<button data-dot="${i}" aria-label="ผลงานที่ ${i+1}"></button>`).join(''):'';
    el.querySelectorAll('.sc-nav').forEach(b=>b.hidden=items.length<2);
    restart();
  }
  layout();
};
}
