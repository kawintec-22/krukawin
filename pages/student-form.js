'use strict';
/* =========================================================
   pages/student-form.js — นักเรียนกรอกข้อมูลพื้นฐานของตัวเอง + ปักหมุดบ้าน
   ข้อมูลเก็บที่ intake/<รหัสผู้ใช้> : นักเรียนเห็นเฉพาะของตัวเอง ครูเห็นทุกคน
   ครูกด "รับเข้าระบบ" ในหลังบ้าน แท็บนักเรียน เพื่อย้ายเข้าทะเบียนนักเรียน
   ========================================================= */
{
const A=App,esc=A.esc;
const HIDE=['cid','note'];                       // ช่องที่ให้ครูกรอกเองเท่านั้น
const fields=()=>A.schema.students.fields.filter(f=>!HIDE.includes(f.k)).map(f=>f.k==='home'?{...f,l:'พิกัดบ้าน (ปักหมุดจาก Google Maps)',hint:'ทำตามขั้นตอนด้านซ้าย แล้ววางพิกัดที่นี่'}:f);
let root=null,subbed=false,dirty=false,drawn='';
const STEPS=[
  ['เปิด Google Maps','กดปุ่มสีส้ม “เปิด Google Maps” ข้างช่องพิกัด แล้วค้นหาหมู่บ้านหรือถนนใกล้บ้าน'],
  ['ปักหมุดที่บ้าน','มือถือ: แตะค้างที่หลังคาบ้าน · คอมพิวเตอร์: คลิกขวาที่บ้าน จะมีตัวเลขพิกัดขึ้นมา เช่น 15.12345, 102.12345'],
  ['คัดลอกพิกัด','แตะหรือคลิกที่ตัวเลขพิกัดเพื่อคัดลอก (หรือคัดลอกลิงก์จากแถบที่อยู่ด้านบน)'],
  ['วางแล้วตรวจ','วางในช่อง “พิกัดบ้าน” แล้วกด “ตรวจตำแหน่ง” เพื่อดูว่าหมุดตรงบ้านจริง']];
const status=m=>!m?['ยังไม่ได้ส่งข้อมูล','var(--mute)']:m.status==='approved'?['ครูรับข้อมูลเข้าระบบแล้ว','#00a88f']:['ส่งแล้ว รอครูตรวจ','#ffb020'];

function subscribe(){
  if(subbed||!A.db||!A.uid)return;subbed=true;
  A.db.doc('intake/'+A.uid).onSnapshot(s=>{A.S.mine=s.exists?{...s.data(),id:s.id}:null;A.S.mineLoaded=true;A.refresh()},()=>{A.S.mineLoaded=true;A.refresh()});
}
function body(){
  const b=root.querySelector('[data-body]');
  if(A.canEdit===null&&!A.db)return ['wait','<div class="empty">กำลังโหลด…</div>'];
  if(!A.db)return ['out','<div class="empty">ยังเชื่อมต่อฐานข้อมูลไม่ได้</div>'];
  if(A.uid===undefined||(A.uid&&!A.S.mineLoaded))return ['wait','<div class="empty">กำลังโหลด…</div>'];
  if(!A.uid)return ['out','<div class="empty"><p>เข้าสู่ระบบด้วยบัญชี Google ของนักเรียนหรือผู้ปกครองก่อน แล้วจึงกรอกข้อมูลได้</p><button class="btn" data-signin>เข้าสู่ระบบด้วย Google</button></div>'];
  return ['form',null];
}
function draw(){
  if(!root)return;subscribe();
  const [st,html]=body(),box=root.querySelector('[data-body]');
  if(st!=='form'){if(drawn!==st){box.innerHTML=html;drawn=st;box.querySelector('[data-signin]')?.addEventListener('click',()=>A.signIn())}return}
  const m=A.S.mine,[t,c]=status(m);
  const sbox=root.querySelector('[data-st]');
  if(drawn!=='form'){
    box.innerHTML=`<div class="sfgrid">
      <aside><div class="panel sticky"><div class="stbadge" data-st></div>
        <h3 style="margin:16px 0 10px">ปักหมุดบ้านด้วย Google Maps</h3>
        <ol class="howto">${STEPS.map(([h,d],i)=>`<li><b>${i+1}</b><div><strong>${h}</strong><p>${d}</p></div></li>`).join('')}</ol>
        <p class="muted" style="margin:12px 0 0">ข้อมูลนี้ครูเห็นเพียงคนเดียว ไม่แสดงบนหน้าเว็บให้คนอื่นเห็น</p></div></aside>
      <div class="panel" data-f></div></div>`;
    drawn='form';dirty=false;
  }
  root.querySelector('[data-st]').innerHTML=`<span class="dot" style="background:${c}"></span>${esc(t)}${m?.upd?`<small class="muted">ส่งล่าสุด ${esc(new Date(m.upd).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'}))}</small>`:''}`;
  if(!dirty){
    const f=root.querySelector('[data-f]');
    A.inlineForm(f,'f-mine',{path:'intake/'+A.uid,old:m||{},fields:fields(),merge:true,extra:{status:'pending'},
      denied:'บัญชีนี้ส่งข้อมูลไม่ได้ ลองออกจากระบบแล้วเข้าสู่ระบบใหม่',
      after:()=>{dirty=false;A.fx.confetti();A.toast('ส่งข้อมูลถึงครูแล้ว ขอบคุณ!')}},m?'แก้ไขข้อมูลของฉัน':'กรอกข้อมูลของฉัน',m?'ส่งข้อมูลที่แก้ไข':'ส่งข้อมูลถึงครู');
    f.querySelector('form').addEventListener('input',()=>dirty=true);
  }
}
A.page('student',{label:'ข้อมูลนักเรียน',nav:false,adminOnly:true,
  mount(sec){root=sec;drawn='';
    sec.innerHTML=`<div class="band" style="--bc:#ff6b4a"><div class="deco" aria-hidden="true"><span style="width:240px;height:240px;background:rgba(255,255,255,.12);inset-inline-end:-70px;top:-80px"></span><span style="width:80px;height:80px;background:var(--lime);inset-inline-end:18%;bottom:-28px"></span><span style="width:24px;height:24px;background:var(--blue);inset-inline-end:34%;top:30%"></span></div>
      <div class="wrap"><h1>ข้อมูลพื้นฐานนักเรียน</h1><p>นักเรียนกรอกข้อมูลของตัวเองและปักหมุดบ้านจาก Google Maps เพื่อให้ครูดูแลและเยี่ยมบ้านได้ถูกต้อง</p></div></div>
      <div class="wrap sec" style="padding-top:28px" data-body></div>`;
    draw()},
  update:draw,
  unmount(){root=null}
});
}
