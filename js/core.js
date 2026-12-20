/* =========================================================
   core.js — ส่วนกลางของเว็บ
   - App.page(id, {...})      ลงทะเบียนหน้าเว็บ (ใช้ในไฟล์ pages/*.js)
   - App.sim({...})           ลงทะเบียนแบบจำลอง (ใช้ในไฟล์ sims/*.js)
   - App.adminTab(id, {...})  ลงทะเบียนแท็บหลังบ้าน
   - App.drive.upload(...)    อัปโหลดไฟล์ไป Google Drive
   - App.fx.*                 ลูกเล่นต่าง ๆ (เลื่อนแล้วโผล่, นับเลข, เอียงการ์ด, พลุกระดาษ)
   ========================================================= */
window.App = (() => {
const A = {
  pages:{}, order:[], schema:{}, sims:[], adminTabs:{}, adminOrder:[],
  S:{profile:{}, config:{}, works:[], sheets:[], exams:[], research:[], labs:[], activities:[], notices:[], videos:[], showcase:[], points:[], pointlog:[], pointsCfg:{}, students:[], intake:[], mine:null},
  db:null, assets:null, mcp:null, user:null, canEdit:null
};
const $ = (s,r=document)=>r.querySelector(s), $$ = (s,r=document)=>[...r.querySelectorAll(s)];
A.$=$; A.$$=$$;
const esc = A.esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- ค่าคงที่ ---------- */
A.GRADES=['อนุบาล 1','อนุบาล 2','อนุบาล 3','ป.1','ป.2','ป.3','ป.4','ป.5','ป.6','ม.1','ม.2','ม.3','ม.4','ม.5','ม.6'];
A.SUBJECTS=['ภาษาไทย','คณิตศาสตร์','วิทยาศาสตร์และเทคโนโลยี','สังคมศึกษา','สุขศึกษาและพลศึกษา','ศิลปะ','การงานอาชีพ','ภาษาอังกฤษ','กิจกรรมพัฒนาผู้เรียน','วิทยาการคำนวณ','หุ่นยนต์'];
const SCOL=['#ff6b4a','#2d4bff','#00a88f','#b26a1e','#e0457b','#7b4dff','#5f8a00','#0a8fc2','#5b6278','#0f9d58','#d63384'];
A.scol=s=>SCOL[Math.max(0,A.SUBJECTS.indexOf(s))%SCOL.length];
A.short=s=>({'วิทยาศาสตร์และเทคโนโลยี':'วิทย์','สุขศึกษาและพลศึกษา':'สุข-พละ','การงานอาชีพ':'การงาน','กิจกรรมพัฒนาผู้เรียน':'กิจกรรม','ภาษาอังกฤษ':'อังกฤษ','คณิตศาสตร์':'คณิต','สังคมศึกษา':'สังคม','วิทยาการคำนวณ':'วิทยาการคำนวณ'}[s]||s||'');
A.gi=g=>{const i=A.GRADES.indexOf(g);return i<0?99:i};

/* ---------- ตัวช่วย ---------- */
A.fmtDate=d=>{if(!d)return'';const[y,m,dd]=String(d).split('-').map(Number);if(!y||!m||!dd)return esc(d);return new Date(y,m-1,dd).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'})};
A.isHttps=u=>typeof u==='string'&&/^https:\/\//i.test(u);
A.blob=id=>!id?'':String(id).startsWith('data:image/')?String(id):'/_blob/'+encodeURIComponent(id);
A.href=r=>A.isHttps(r.driveLink)?r.driveLink:r.fileId?A.blob(r.fileId):A.isHttps(r.link)?r.link:'';
A.thumb=r=>r.thumbId?A.blob(r.thumbId):(r.fileId&&String(r.fileType||'').startsWith('image/'))?A.blob(r.fileId):'';
A.pub=c=>A.S[c].filter(r=>r.pub!==false);
A.match=(r,q,keys)=>!q||keys.map(k=>r[k]).join(' ').toLowerCase().includes(q.toLowerCase());
A.mapLink=(lat,lng)=>`https://www.google.com/maps/search/?api=1&query=${+lat},${+lng}`;
A.distKm=(a,b)=>{const R=6371,t=x=>x*Math.PI/180,dl=t(b.lat-a.lat),dn=t(b.lng-a.lng);const h=Math.sin(dl/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
A.parseLoc=raw=>{
  const s=String(raw).trim();
  const m=s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||
          s.match(/[?&](?:q|query|ll|destination|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i)||
          s.match(/^\(?\s*(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{1,3}\.\d+)\s*\)?$/);
  if(!m)return null;const lat=+m[1],lng=+m[2];
  if(!isFinite(lat)||!isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return null;
  return {lat,lng};
};

/* ---------- การลงทะเบียน ---------- */
A.page=(id,def)=>{A.pages[id]=def;if(!A.order.includes(id))A.order.push(id)};
A.sim=def=>A.sims.push(def);
A.adminTab=(id,def)=>{A.adminTabs[id]=def;if(!A.adminOrder.includes(id))A.adminOrder.push(id)};
const subs=new Set();A.onData=f=>subs.add(f);A.emit=()=>subs.forEach(f=>{try{f()}catch(e){console.error(e)}});

/* ---------- แจ้งเตือน ---------- */
let tt;A.toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3000)};
A.note=m=>{const n=$('#note');n.textContent=m||'';n.hidden=!m};
let onClose=null;
A.modal=(html,cb)=>{$('#dlg').innerHTML=html;$('#ov').hidden=false;onClose=cb||null;setTimeout(()=>$('#dlg input:not([type=file]),#dlg select,#dlg textarea,#dlg button')?.focus(),40);return $('#dlg')};
A.closeModal=()=>{$('#ov').hidden=true;$('#dlg').innerHTML='';$('#dlg').classList.remove('wide');const f=onClose;onClose=null;f&&f()};

/* ---------- ปกการ์ดที่สร้างอัตโนมัติ ---------- */
const PAT={
  dots:'<svg class="pat" aria-hidden="true"><defs><pattern id="pd" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2" fill="#fff"/></pattern></defs><rect width="100%" height="100%" fill="url(#pd)"/><circle cx="88%" cy="18%" r="60" fill="#fff" opacity=".35"/></svg>',
  grid:'<svg class="pat" aria-hidden="true"><defs><pattern id="pg" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#fff" stroke-width="1.2"/></pattern></defs><rect width="100%" height="100%" fill="url(#pg)"/><rect x="72%" y="58%" width="90" height="90" rx="18" fill="#fff" opacity=".35" transform="rotate(18 0 0)"/></svg>',
  waves:'<svg class="pat" aria-hidden="true" viewBox="0 0 320 200" preserveAspectRatio="none"><path d="M0 140q40-30 80 0t80 0 80 0 80 0v60H0z" fill="#fff" opacity=".45"/><path d="M0 165q40-26 80 0t80 0 80 0 80 0v35H0z" fill="#fff" opacity=".6"/><circle cx="270" cy="45" r="26" fill="#fff" opacity=".5"/></svg>',
  tri:'<svg class="pat" aria-hidden="true" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice"><path d="M240 20l60 104H180z" fill="#fff" opacity=".45"/><path d="M30 150l34 58H-4z" fill="#fff" opacity=".5"/><circle cx="60" cy="40" r="14" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/></svg>'
};
A.cover=({label='',color='#2d4bff',kind='dots',img='',badge=''})=>
  `<div class="cover" style="--c:${color}">${img?`<img src="${esc(img)}" alt="" loading="lazy">`:`${PAT[kind]||PAT.dots}<span class="big">${esc(label)}</span>`}${badge?`<span class="badge">${esc(badge)}</span>`:''}</div>`;
A.fileBtn=(r,label='เปิดไฟล์')=>{const h=A.href(r);return h?`<a class="btn sm" href="${esc(h)}" target="_blank" rel="noopener">${label}<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 3h7v7M13 3L4 12"/></svg></a>`:'<span class="muted">ยังไม่มีไฟล์</span>'};

/* ---------- ฟอร์มอัตโนมัติจาก schema ---------- */
A.fields=(F,v={})=>'<div class="fgrid">'+F.map(f=>{
  const n=f.k,val=v[n]??(f.def??''),req=f.req?' *':'';
  const wrap=(inp,w)=>`<label class="fld${(f.w||w)?' wide':''}"><span>${esc(f.l)}${req}</span>${inp}${f.hint?`<small>${esc(f.hint)}</small>`:''}</label>`;
  switch(f.t){
    case 'select':return wrap(`<select name="${n}"><option value="">— เลือก —</option>${f.o.map(o=>`<option${o===val?' selected':''}>${esc(o)}</option>`).join('')}</select>`);
    case 'textarea':return wrap(`<textarea name="${n}" rows="${f.rows||3}">${esc(val)}</textarea>`,1);
    case 'check':return `<label class="fld chk wide"><input type="checkbox" name="${n}"${(v[n]??f.def)?' checked':''}><span>${esc(f.l)}</span></label>`;
    case 'drive':case 'image':{
      const cur=f.t==='drive'?(v.fileName||(A.href(v)?'มีไฟล์แล้ว':'')):(v[n+'Id']?'มีรูปแล้ว':'');
      const prev=f.t==='image'&&v[n+'Id']?`<img src="${esc(A.blob(v[n+'Id']))}" alt="" style="width:56px;height:56px;border-radius:12px;object-fit:cover">`:
        `<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 28h-2a7 7 0 0 1-1-14 10 10 0 0 1 19-2 7 7 0 0 1 2 14h-2M20 18v14M15 23l5-5 5 5"/></svg>`;
      const dest=f.t==='drive'?'ไฟล์จะเก็บใน Google Drive ของครู':'รูปจะย่อขนาดและเก็บในเว็บ (เห็นเฉพาะผู้ดูแล)';
      return `<label class="fld wide"><span>${esc(f.l)}</span><span class="drop" data-drop>${prev}<input type="file" name="${n}" accept="${esc(f.accept||'')}"><span><b>เลือกไฟล์</b> หรือลากไฟล์มาวาง<br><small data-fn>${cur?'ปัจจุบัน: '+esc(cur)+' · เลือกใหม่เพื่อแทนที่':dest}</small></span></span></label>`;}
    case 'photos':{const P=Array.isArray(v[n])?v[n]:[];
      return `<div class="fld wide"><span>${esc(f.l)}${req}</span>${P.length?`<div class="pgrid">${P.map((p,i)=>`<label class="pth"><img src="${esc(A.photoUrl(p,240))}" alt="" loading="lazy"><input type="checkbox" name="${n}__rm" value="${i}"><span>ลบ</span></label>`).join('')}</div><small>มี ${P.length} รูป · ติ๊ก “ลบ” ที่รูปที่ไม่ต้องการ</small>`:''}
        <label class="drop" data-drop style="margin-top:8px"><svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="6" y="9" width="28" height="22" rx="4"/><circle cx="15" cy="17" r="3"/><path d="M6 27l9-7 7 6 4-3 8 6"/></svg><input type="file" name="${n}" accept="image/*" multiple><span><b>${P.length?'เพิ่มรูป':'เลือกรูป'}</b> ได้หลายรูปพร้อมกัน หรือลากมาวาง<br><small data-fn>รูปจะย่อขนาดแล้วเก็บใน Google Drive ของครู (สูงสุด ${f.max||60} รูปต่ออัลบั้ม)</small></span></label></div>`;}
    case 'loc':{const p=A.parseLoc(val);return `<div class="fld wide"><span>${esc(f.l)}${req}</span><div class="locrow"><input name="${n}" data-loc value="${esc(val)}" placeholder="เช่น 15.123456, 102.123456 หรือวางลิงก์ Google Maps"><a class="btn sm coral" href="https://www.google.com/maps" target="_blank" rel="noopener">เปิด Google Maps</a></div><small data-locok>${p?`<a class="flink" href="${esc(A.mapLink(p.lat,p.lng))}" target="_blank" rel="noopener">ตรวจตำแหน่งที่ปักใน Google Maps ↗</a>`:esc(f.hint||'')}</small></div>`;}
    default:return wrap(`<input name="${n}" type="${f.t||'text'}" value="${esc(val)}"${f.ph?` placeholder="${esc(f.ph)}"`:''}${f.t==='number'?' inputmode="numeric"':''}>`);
  }}).join('')+'</div>';

async function collect(F,form,old,step){
  const d={};
  for(const f of F){                     // รอบแรก: ตรวจและเก็บค่าข้อความ
    if(f.t==='drive'||f.t==='image'||f.t==='photos')continue;
    const el=form.elements[f.k];
    if(f.t==='check'){d[f.k]=!!el?.checked;continue}
    const v=(el?.value??'').trim();
    if(f.req&&!v)throw new Error(`กรุณากรอก “${f.l}”`);
    if(f.t==='loc'){if(!v){d[f.k]='';d.lat=null;d.lng=null;continue}
      const p=A.parseLoc(v);if(!p)throw new Error('อ่านพิกัดไม่ได้ — ใน Google Maps ให้กดค้างที่บ้าน แล้วคัดลอกตัวเลขพิกัดมาวาง');
      d.lat=p.lat;d.lng=p.lng;d[f.k]=`${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`;continue}
    if(f.t==='url'&&v&&!A.isHttps(v))throw new Error('ลิงก์ต้องขึ้นต้นด้วย https://');
    if(f.check&&v){const m=f.check(v);if(m)throw new Error(m)}
    d[f.k]=f.t==='number'&&v!==''?Number(v):v;
  }
  for(const f of F){                     // รอบสอง: อัปโหลดไฟล์
    const file=form.elements[f.k]?.files?.[0];
    if(f.t==='drive'){
      if(file){
        const r=await A.drive.upload(file,f.folder,step);
        Object.assign(d,{driveId:r.driveId,driveLink:r.link,fileName:file.name,fileType:r.fileType,shared:r.shared});
        if(file.type.startsWith('image/')&&A.assets){step('กำลังทำภาพย่อสำหรับการ์ด…');try{d.thumbId=await A.uploadImage(file,720)}catch{}}
      }else for(const k of ['driveId','driveLink','fileName','fileType','shared','thumbId','fileId'])if(old[k]!==undefined)d[k]=old[k];
    }else if(f.t==='photos'){
      const P=Array.isArray(old[f.k])?old[f.k]:[];
      const rm=new Set([...form.querySelectorAll(`input[name="${f.k}__rm"]:checked`)].map(x=>+x.value));
      const keep=P.filter((_,i)=>!rm.has(i));d._trash=P.filter((_,i)=>rm.has(i)).map(p=>p.id);
      const files=[...(form.elements[f.k]?.files||[])].filter(x=>x.type.startsWith('image/'));
      if(keep.length+files.length>(f.max||60))throw new Error(`อัลบั้มหนึ่งมีได้ไม่เกิน ${f.max||60} รูป`);
      if(f.req&&!keep.length&&!files.length)throw new Error('กรุณาเลือกรูปอย่างน้อย 1 รูป');
      d._new=0;d._failed=0;
      for(let i=0;i<files.length;i++){
        step(`กำลังอัปโหลดรูป ${i+1} จาก ${files.length} เข้า Google Drive…`);
        try{const big=await A.resizeImage(files[i],1600,.85),name=files[i].name.replace(/\.[^.]+$/,'')+'.jpg';
          const r=await A.drive.upload(new File([big],name,{type:'image/jpeg'}),f.folder,()=>{});
          keep.push({id:r.driveId,link:r.link,thumb:await A.thumbData(files[i],220),name:files[i].name});d._new++}
        catch(e){if(i===0&&!keep.length)throw e;console.warn(e);d._failed++}
      }
      d[f.k]=keep;d.cover=keep[0]?.thumb||'';
    }else if(f.t==='image'){
      if(file){if(!A.assets)throw new Error('บัญชีนี้อัปโหลดรูปไม่ได้');step('กำลังอัปโหลดรูป…');d[f.k+'Id']=await A.uploadImage(file,f.size||600)}
      else if(old[f.k+'Id'])d[f.k+'Id']=old[f.k+'Id'];
    }
  }
  return d;
}
/* บันทึกรายการ: o = {coll,id,path,form,old,fields,merge} */
A.save=async o=>{
  const form=o.form,err=form.querySelector('.err'),btn=form.querySelector('button[type=submit]'),busy=form.querySelector('.busy');
  if(!A.db){err.textContent='ยังเชื่อมต่อฐานข้อมูลไม่ได้';return false}
  err.textContent='';btn.disabled=true;const bt=btn.textContent;btn.textContent='กำลังบันทึก…';
  const step=m=>{if(busy){busy.hidden=false;busy.firstChild.textContent=m}};
  try{
    const old=o.old||{};
    const d=await collect(o.fields,form,old,step);
    step('กำลังบันทึกข้อมูล…');
    const base=o.merge?Object.fromEntries(Object.entries(old).filter(([k])=>k!=='id')):{};
    const trash=d._trash||[],nNew=d._new||0,nFail=d._failed||0;delete d._trash;delete d._new;delete d._failed;
    const doc={...base,...d,...(o.extra||{}),at:old.at||Date.now(),upd:Date.now(),sample:false};
    const ref=o.path?A.db.doc(o.path):(o.id?A.db.collection(o.coll).doc(o.id):A.db.collection(o.coll).doc());
    await ref.set(doc);
    if(old.driveId&&doc.driveId!==old.driveId)A.drive.trash(old.driveId);
    trash.forEach(id=>A.drive.trash(id));
    if(nNew||nFail){if(nNew)A.fx.confetti();A.toast(nFail?`บันทึกแล้ว แต่อัปโหลดไม่สำเร็จ ${nFail} รูป ลองเพิ่มรูปที่ขาดอีกครั้ง`:`อัปโหลด ${nNew} รูปเข้า Google Drive และบันทึกแล้ว`);return true}
    if(d.driveId&&d.driveId!==old.driveId){A.fx.confetti();A.toast(d.shared===false?'บันทึกแล้ว แต่ตั้งค่าแชร์ไฟล์ใน Drive ไม่สำเร็จ':'อัปโหลดเข้า Google Drive และบันทึกแล้ว')}
    else A.toast('บันทึกแล้ว');
    return true;
  }catch(e){console.error(e);err.textContent=((e?.code==='invalid_argument'||e?.code==='permission-denied')&&o.denied)?o.denied:A.errText(e);return false}
  finally{btn.disabled=false;btn.textContent=bt;if(busy)busy.hidden=true}
};
A.formHTML=(title,F,v,submit='บันทึก',cancel=true)=>`<form data-form>${title?`<h3>${esc(title)}</h3>`:''}${A.fields(F,v)}
  <div class="busy" hidden><span>กำลังทำงาน…</span><i></i></div><p class="err" role="alert"></p>
  <div class="dacts">${cancel?'<button type="button" class="btn ghost" data-close>ยกเลิก</button>':''}<button class="btn" type="submit">${esc(submit)}</button></div></form>`;

A.errText=e=>{const M={
  needs_reauth:'สิทธิ์เข้าถึง Google Drive หมดอายุ กดบันทึกอีกครั้งเพื่ออนุญาตใหม่',
  server_not_connected:e?.message||'ยังไม่ได้ตั้งค่า Google Drive',
  'permission-denied':'ไม่มีสิทธิ์บันทึก — เข้าสู่ระบบด้วยบัญชี Google ของผู้ดูแล',
  'unauthenticated':'กรุณาเข้าสู่ระบบด้วย Google ก่อน',
  'resource-exhausted':'โควตาฟรีของ Firebase วันนี้เต็มแล้ว ลองใหม่พรุ่งนี้',
  'unavailable':'เชื่อมต่อฐานข้อมูลไม่ได้ ตรวจสอบอินเทอร์เน็ต',
  too_large:e?.message,
  selection_required:'มี Google Drive หลายบัญชี กรุณาเลือกบัญชีในหน้าต่างที่ขึ้นมา',
  approval_required:'ต้องกด “อนุญาต” ในหน้าต่างของ Google ก่อน (ถ้าหน้าต่างไม่ขึ้น ให้อนุญาตป๊อปอัปของเว็บนี้ หรือกด “เชื่อม Google Drive” ในหลังบ้าน) แล้วกดบันทึกอีกครั้ง',
  not_in_manifest:'ยังไม่ได้อนุญาตให้หน้านี้ใช้ Google Drive',
  blocked_by_policy:'ใช้ Google Drive จากหน้านี้ไม่ได้ในบัญชีนี้',
  server_unavailable:'Google Drive ไม่ตอบสนอง ไฟล์อาจอัปโหลดไปแล้ว — ตรวจในโฟลเดอร์ Drive ก่อนลองใหม่',
  upstream_error:'Google Drive ไม่ตอบสนอง ไฟล์อาจอัปโหลดไปแล้ว — ตรวจในโฟลเดอร์ Drive ก่อนลองใหม่',
  response_too_large:'Drive ตอบกลับข้อมูลมากเกินไป ไฟล์อาจอัปโหลดไปแล้ว',
  tool_error:'Google Drive ไม่รับไฟล์นี้: '+(e?.message||''),
  bad_request:'ส่งไฟล์นี้ไม่ได้ (ใหญ่เกินไป หรือชนิดไฟล์ไม่รองรับ)',
  capability_disabled:'อุปกรณ์นี้ส่งไฟล์ไป Drive ไม่ได้ ลองใช้คอมพิวเตอร์',
  invalid_argument:'ไม่มีสิทธิ์บันทึก หรือข้อมูลไม่ถูกต้อง',
  quota_exceeded:'พื้นที่เก็บข้อมูลของเว็บเต็ม',
  held_export:e?.message||'ใช้ Google Drive จากหน้านี้ไม่ได้'};
  return M[e?.code]||e?.message||'เกิดข้อผิดพลาด ลองอีกครั้ง'};

/* ---------- Google Drive ---------- */
const MB=1024*1024;
const toB64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(f)});
A.drive={
  server:'Google Drive', fileArgs:undefined,
  async upload(file,folderKey,step=()=>{}){
    if(!A.mcp)throw new Error('ยังเชื่อม Google Drive ไม่ได้ (ตรวจค่าใน js/firebase-config.js)');
    if(this.fileArgs===undefined){try{this.fileArgs=!!(await A.mcp.listTools()).fileArgs}catch{this.fileArgs=false}}
    const type=file.type||'application/octet-stream';
    let content;
    if(this.fileArgs){
      if(file.size>50*MB)throw new Error('ไฟล์ใหญ่เกิน 50 MB — ย่อไฟล์ หรืออัปโหลดเองใน Drive แล้วใส่ลิงก์แทน');
      const ext=(file.name.match(/\.[A-Za-z0-9]{1,8}$/)||[''])[0].toLowerCase();
      content={$file:{data:file,name:'upload'+ext,type}};
    }else{
      if(file.size>0.7*MB)throw new Error('อุปกรณ์นี้ส่งได้ไฟล์ละไม่เกิน 700 KB — ลองใช้คอมพิวเตอร์ หรืออัปโหลดเองใน Drive แล้วใส่ลิงก์แทน');
      content=await toB64(file);
    }
    const parentId=await this.folder(folderKey);
    const input={title:file.name,base64Content:content,contentMimeType:type,disableConversionToGoogleType:true};
    if(parentId)input.parentId=parentId;
    step('กำลังอัปโหลดไป Google Drive…');
    const r=await A.mcp.callTool(this.server,'create_file',input);
    const f=r?.payload||{};
    if(!f.id)throw new Error('Drive ไม่ส่งรหัสไฟล์กลับมา ไฟล์อาจอัปโหลดไปแล้ว ตรวจในโฟลเดอร์ Drive');
    step('กำลังเปิดให้ทุกคนที่มีลิงก์ดูไฟล์ได้…');
    let link=A.isHttps(f.viewUrl)?f.viewUrl:`https://drive.google.com/file/d/${encodeURIComponent(f.id)}/view`,shared=true;
    try{const s=await A.mcp.callTool(this.server,'share_file',{fileId:f.id,role:'reader',permissionId:'anyoneWithLink'});
      if(A.isHttps(s?.payload?.shareableLink))link=s.payload.shareableLink}catch(e){shared=false;console.warn(e)}
    return {driveId:f.id,link,fileType:type,shared};
  },
  TITLES:{sheets:'ใบงานนักเรียน',works:'ผลงานและเกียรติบัตร',research:'งานวิจัยในชั้นเรียน',activities:'ภาพกิจกรรม',showcase:'ผลงานนักเรียน'},
  async folder(key){      // หาโฟลเดอร์ของหมวด ถ้ายังไม่มีให้สร้างในโฟลเดอร์หลัก
    const F=A.S.config.folders||{};if(F[key])return F[key];if(!F.root||!this.TITLES[key])return F.root;
    const r=await A.mcp.callTool(this.server,'create_file',{title:this.TITLES[key],contentMimeType:'application/vnd.google-apps.folder',parentId:F.root});
    const id=r?.payload?.id;if(!id)return F.root;
    const cfg=Object.fromEntries(Object.entries(A.S.config).filter(([k])=>k!=='id'));
    try{await A.db.doc('admin/config').set({...cfg,folders:{...F,[key]:id}})}catch{}
    A.S.config={...A.S.config,folders:{...F,[key]:id}};return id;
  },
  async trash(id){try{if(A.mcp&&id)await A.mcp.callTool(this.server,'trash_file',{fileId:id})}catch(e){console.warn('trash',e)}}
};
/* ย่อรูปแล้วเก็บในเว็บ */
const bitmap=async f=>{try{return await createImageBitmap(f)}catch{throw new Error('เปิดรูปนี้ไม่ได้ ใช้ไฟล์ JPG หรือ PNG')}};
const scaled=(bmp,max)=>{const k=Math.min(1,max/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return c};
A.resizeImage=async(file,max=1600,q=.85)=>{const c=scaled(await bitmap(file),max);return new Promise(r=>c.toBlob(r,'image/jpeg',q))};
A.thumbData=async(file,max=220)=>scaled(await bitmap(file),max).toDataURL('image/jpeg',.7);
A.photoUrl=(p,w=800)=>w<=300&&p.thumb?p.thumb:`https://drive.google.com/thumbnail?id=${encodeURIComponent(p.id)}&sz=w${w}`;
A.uploadImage=async(file,max=600)=>{
  let bmp;try{bmp=await createImageBitmap(file)}catch{throw new Error('เปิดรูปนี้ไม่ได้ ใช้ไฟล์ JPG หรือ PNG')}
  const k=Math.min(1,max/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');
  c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));
  const r=await A.assets.upload(new File([blob],'photo.jpg',{type:'image/jpeg'}));
  return r.id;
};

/* ---------- ลูกเล่น ---------- */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hover=matchMedia('(hover: hover) and (pointer: fine)').matches;
A.fx={
  reveal(root){
    if(calm||!('IntersectionObserver' in window))return;
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
    $$('[data-rv]:not(.rv)',root).forEach((el,i)=>{el.classList.add('rv');el.style.transitionDelay=Math.min(i%6*60,300)+'ms';io.observe(el)});
  },
  countUp(root){
    $$('[data-count]',root).forEach(el=>{
      const to=+el.dataset.count||0;
      if(calm||el.dataset.done==to){el.textContent=to;el.dataset.done=to;return}
      const from=+(el.dataset.done||0),t0=performance.now(),dur=1100;el.dataset.done=to;
      const tick=t=>{const p=Math.min(1,(t-t0)/dur),e=1-(1-p)**3;el.textContent=Math.round(from+(to-from)*e);if(p<1)requestAnimationFrame(tick)};
      requestAnimationFrame(tick);
    });
  },
  tilt(root){
    if(calm||!hover)return;
    $$('[data-tilt]',root).forEach(el=>{
      if(el.dataset.tb)return;el.dataset.tb=1;
      el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
        el.style.transform=`perspective(900px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateY(-4px)`});
      el.addEventListener('pointerleave',()=>el.style.transform='');
    });
  },
  confetti(){
    if(calm)return;
    const c=$('#confetti'),g=c.getContext('2d');c.hidden=false;c.width=innerWidth;c.height=innerHeight;
    const cols=['#2d4bff','#d4ff3a','#ff6b4a','#00b3a4','#ffb020'];
    const P=Array.from({length:140},()=>({x:innerWidth/2,y:innerHeight*.35,vx:(Math.random()-.5)*16,vy:-Math.random()*14-4,s:6+Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:cols[Math.random()*5|0]}));
    const t0=performance.now();
    const f=t=>{g.clearRect(0,0,c.width,c.height);for(const p of P){p.vy+=.45;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.r+=p.vr;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);g.restore()}
      if(t-t0<2200)requestAnimationFrame(f);else{g.clearRect(0,0,c.width,c.height);c.hidden=true}};
    requestAnimationFrame(f);
  },
  type(el,words){
    if(!el)return;if(calm){el.textContent=words[0];return}
    let w=0,i=0,del=false;clearTimeout(el._t);
    const step=()=>{if(!el.isConnected)return;const s=words[w];i+=del?-1:1;el.textContent=s.slice(0,i);
      let d=del?40:85;if(!del&&i===s.length){del=true;d=1600}else if(del&&i===0){del=false;w=(w+1)%words.length;d=300}
      el._t=setTimeout(step,d)};step();
  },
  all(root){this.reveal(root);this.countUp(root);this.tilt(root)}
};
/* แถบความคืบหน้าการเลื่อนหน้า */
addEventListener('scroll',()=>{const h=document.documentElement,p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight);$('#progress').style.transform=`scaleX(${p})`},{passive:true});

/* ---------- ช่องพิกัด: ตรวจทันทีที่วาง ---------- */
document.addEventListener('input',e=>{const i=e.target;if(!i.matches?.('[data-loc]'))return;const o=i.closest('.fld').querySelector('[data-locok]'),p=A.parseLoc(i.value);
  o.innerHTML=!i.value.trim()?'':p?`<a class="flink" href="${esc(A.mapLink(p.lat,p.lng))}" target="_blank" rel="noopener">พิกัด ${p.lat.toFixed(5)}, ${p.lng.toFixed(5)} · ตรวจใน Google Maps ↗</a>`:'<span style="color:#e5383b">ยังอ่านพิกัดไม่ได้ — ลิงก์ย่อแบบ maps.app.goo.gl ใช้ไม่ได้ ให้คัดลอกตัวเลขพิกัดแทน</span>'});

/* ---------- ช่องเลือกไฟล์: ลากวาง ---------- */
document.addEventListener('change',e=>{const i=e.target;if(i.type==='file'&&i.closest('[data-drop]')){const f=i.files[0],s=i.closest('[data-drop]').querySelector('[data-fn]');if(f&&s)s.textContent=i.files.length>1?`เลือกแล้ว ${i.files.length} รูป`:`${f.name} · ${(f.size/MB).toFixed(2)} MB`}});
['dragover','dragleave','drop'].forEach(t=>document.addEventListener(t,e=>{const z=e.target.closest?.('[data-drop]');if(!z)return;e.preventDefault();
  z.classList.toggle('over',t==='dragover');
  if(t==='drop'&&e.dataTransfer.files.length){const i=z.querySelector('input[type=file]');i.files=e.dataTransfer.files;i.dispatchEvent(new Event('change',{bubbles:true}))}}));

/* ---------- ปิดป๊อปอัป ---------- */
document.addEventListener('click',e=>{if(e.target.closest('[data-close]'))A.closeModal()});
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')A.closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#ov').hidden)A.closeModal();if(!$('#pal').hidden)A.palette(false)}});

/* ---------- ค้นหาด่วนทั้งเว็บ (Ctrl+K) ---------- */
let palItems=[],palSel=0;
const palIndex=()=>{
  const L=[];
  A.order.filter(id=>A.pages[id].nav).forEach(id=>L.push({t:A.pages[id].label,s:'หน้า',h:'#'+id}));
  const add=(c,tag,sub)=>A.pub(c).forEach(r=>L.push({t:r.title||'',s:tag,sub:sub(r),h:A.href(r)||'#'+c,ext:!!A.href(r)}));
  add('sheets','ใบงาน',r=>[r.grade,r.subject].filter(Boolean).join(' · '));
  add('works','ผลงาน',r=>r.cat||'');
  if(A.canEdit)add('research','งานวิจัย',r=>[r.year,r.subject].filter(Boolean).join(' · '));
  A.pub('videos').forEach(r=>L.push({t:r.title||'',s:'วิดีโอสอน',sub:[r.grade,r.subject].filter(Boolean).join(' · '),h:'#videos'}));
  A.pub('activities').forEach(r=>L.push({t:r.title||'',s:'ภาพกิจกรรม',sub:[A.fmtDate(r.date),r.place].filter(Boolean).join(' · '),h:'#activities'}));
  A.sims.forEach(s=>L.push({t:s.title,s:'แบบจำลอง',sub:s.subject,h:'#lab',sim:s.id}));
  A.pub('labs').forEach(r=>L.push({t:r.title,s:'แบบจำลอง',sub:r.subject||'',h:A.isHttps(r.link)?r.link:'#lab',ext:A.isHttps(r.link)}));
  return L;
};
const palRender=()=>{
  const q=$('#palq').value.trim().toLowerCase();
  palItems=palIndex().filter(x=>!q||(x.t+' '+(x.sub||'')+' '+x.s).toLowerCase().includes(q)).slice(0,40);
  palSel=Math.min(palSel,Math.max(0,palItems.length-1));
  $('#pall').innerHTML=palItems.map((x,i)=>`<li><a href="${esc(x.h)}"${x.ext?' target="_blank" rel="noopener"':''}${x.sim?` data-sim="${esc(x.sim)}"`:''} class="${i===palSel?'on':''}" data-pi="${i}"><span><b>${esc(x.t)}</b>${x.sub?`<br><small class="muted">${esc(x.sub)}</small>`:''}</span><span class="tag">${esc(x.s)}</span></a></li>`).join('')||'<li class="muted" style="padding:16px">ไม่พบผลลัพธ์</li>';
};
A.palette=open=>{$('#pal').hidden=!open;if(open){$('#palq').value='';palSel=0;palRender();setTimeout(()=>$('#palq').focus(),20)}};
$('#openPal').addEventListener('click',()=>A.palette(true));
$('#palq').addEventListener('input',()=>{palSel=0;palRender()});
$('#palq').addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();palSel=(palSel+(e.key==='ArrowDown'?1:-1)+palItems.length)%Math.max(1,palItems.length);palRender();$('#pall a.on')?.scrollIntoView({block:'nearest'})}
  if(e.key==='Enter'){e.preventDefault();$('#pall a.on')?.click()}});
$('#pal').addEventListener('click',e=>{const a=e.target.closest('a[data-pi]');if(a){if(a.dataset.sim)A.pendingSim=a.dataset.sim;A.palette(false);if(a.dataset.sim&&location.hash==='#lab')A.refresh?.()}else if(e.target.id==='pal')A.palette(false)});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();A.palette($('#pal').hidden)}});

return A;
})();
