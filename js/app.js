'use strict';
/* =========================================================
   app.js — เริ่มทำงาน: สร้างเมนู เปลี่ยนหน้า และโหลดข้อมูล
   ========================================================= */
{
const A=App,$=A.$,esc=A.esc;
let cur=null,curId='';

function buildNav(){
  $('#nav').innerHTML=A.order.filter(id=>A.pages[id].nav).map(id=>`<a href="#${id}" data-r="${id}">${esc(A.pages[id].label)}</a>`).join('');
}
function paintChrome(){
  const p=A.S.profile;
  $('#brand').textContent=p.name||'ห้องเรียนออนไลน์';$('#brandSub').textContent=p.school||'';
  $('#fName').textContent=p.name||'ห้องเรียนออนไลน์';
  $('#fSchool').textContent=p.school||'';
  $('#fContact').textContent=[p.email,p.tel].filter(Boolean).join(' · ');
}
function route(){
  const h=location.hash.slice(1),id=A.pages[h]&&!(A.pages[h].adminOnly&&A.canEdit===false)?h:'home';
  if(!$('#ov').hidden)A.closeModal();
  try{cur?.unmount?.()}catch(e){console.error(e)}
  curId=id;cur=A.pages[id];
  const main=$('#app');main.innerHTML='';
  const sec=document.createElement('section');sec.className='page';sec.dataset.page=id;main.appendChild(sec);
  document.body.classList.toggle('in-admin',id==='admin');
  try{cur.mount(sec);cur.update?.()}catch(e){console.error(e);sec.innerHTML='<div class="wrap sec"><div class="empty">หน้านี้แสดงผลไม่ได้ ลองรีเฟรชอีกครั้ง</div></div>'}
  A.fx.all(sec);
  A.$$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.r===id));
  document.title=(cur.label||'')+' · '+(A.S.profile.name||'ห้องเรียนออนไลน์');
  scrollTo(0,0);
}
let raf=0;
A.onData(()=>{});
const refresh=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(cur?.adminOnly&&A.canEdit===false){location.hash='home';return}paintChrome();if(cur){try{cur.update?.()}catch(e){console.error(e)}A.fx.all($('#app'))}})};
A.refresh=refresh;
/* ปุ่มเข้าสู่ระบบ / ออกจากระบบ */
function authButton(){
  const b=$('#authBtn'),u=window.FB?.user;if(!b||!window.FB?.ready)return;b.hidden=false;
  b.textContent=u?(u.displayName||u.email||'บัญชีของฉัน').split(' ')[0]:'เข้าสู่ระบบ';
  b.title=u?(u.email||''):'เข้าสู่ระบบด้วยบัญชี Google';
  b.onclick=()=>{if(!u){FB.signIn().catch(e=>A.toast('เข้าสู่ระบบไม่สำเร็จ: '+(e?.message||'')));return}
    A.modal(`<h3>บัญชีที่ใช้อยู่</h3><p><b>${esc(u.displayName||'')}</b><br><span class="muted">${esc(u.email||'')}</span></p><p class="muted">${FB.isAdmin()?'บัญชีนี้เป็นผู้ดูแลเว็บ':'บัญชีนี้เป็นผู้ใช้ทั่วไป'}</p><div class="dacts"><button class="btn ghost" data-close>ปิด</button><button class="btn" id="doSignOut">ออกจากระบบ</button></div>`);
    $('#doSignOut').onclick=()=>FB.signOut()};
}
A.signIn=()=>window.FB?.ready?FB.signIn().catch(e=>A.toast('เข้าสู่ระบบไม่สำเร็จ: '+(e?.message||''))):A.toast('ยังไม่ได้ตั้งค่า Firebase');
addEventListener('hashchange',route);
buildNav();route();

/* ---------- โหลดข้อมูล ---------- */
(async()=>{
  const C=window.claude;
  if(!C||!window.FB?.ready){A.canEdit=false;A.note('ยังไม่ได้ตั้งค่า Firebase — ใส่ค่าใน js/firebase-config.js (ดูวิธีใน FIREBASE_SETUP.md)');refresh();return}
  const [db,user,assets,mcp]=await Promise.all(['db','user','assets','mcp'].map(n=>C.use(n).catch(()=>null)));
  A.db=db;A.user=user;A.assets=assets;A.mcp=mcp;
  try{A.canEdit=user?!!(await user.canEdit()):false}catch{A.canEdit=false}
  authButton();
  refresh();
  if(!db){A.note('กรุณาเข้าสู่ระบบ Claude เพื่อดูข้อมูลบนเว็บไซต์นี้');return}
  const tm=setTimeout(()=>A.note('ยังเชื่อมต่อข้อมูลไม่ได้ กำลังลองใหม่…'),10000);
  const ok=s=>{if(!s.metadata.fromCache){clearTimeout(tm);A.note('')}};
  const fail=()=>{clearTimeout(tm);A.note('โหลดข้อมูลบางส่วนไม่สำเร็จ ลองเปิดหน้านี้ใหม่อีกครั้ง')};
  const list=c=>db.collection(c).onSnapshot(s=>{A.S[c]=s.docs.map(x=>({...x.data(),id:x.id}));ok(s);refresh()},fail);
  db.doc('site/profile').onSnapshot(s=>{A.S.profile=s.exists?{...s.data()}:{};ok(s);refresh()},fail);
  ['works','sheets','labs'].forEach(list);
  const quiet=c=>db.collection(c).onSnapshot(s=>{A.S[c]=s.docs.map(x=>({...x.data(),id:x.id}));if(c==='notices'&&!s.metadata.fromCache)A.cleanNotices?.();refresh()},e=>console.warn(c+': อัปเดตกฎใน firestore.rules',e));
  ['activities','notices','videos','points','showcase'].forEach(quiet);
  db.doc('site/points').onSnapshot(s=>{A.S.pointsCfg=s.exists?{...s.data()}:{};refresh()},()=>{});
  A.uid=user&&user.id?await user.id().catch(()=>null):null;refresh();
  if(A.canEdit){
    list('research');
    db.collection('students').onSnapshot(s=>{A.S.students=s.docs.map(x=>({...x.data(),id:x.id}));if(!s.metadata.fromCache){A.S.studentsLoaded=true;A.pointsSync?.()}refresh()},()=>{});
    db.collection('pointlog').orderBy('at','desc').limit(50).onSnapshot(s=>{A.S.pointlog=s.docs.map(x=>({...x.data(),id:x.id}));refresh()},()=>{});
    db.collection('intake').onSnapshot(s=>{A.S.intake=s.docs.map(x=>({...x.data(),id:x.id}));refresh()},()=>{});
    db.doc('admin/config').onSnapshot(s=>{A.S.config=s.exists?{...s.data()}:{};A.S.configLoaded=!s.metadata.fromCache||s.exists;refresh()},()=>{A.S.configLoaded=true;refresh()});
  }
})();
}
