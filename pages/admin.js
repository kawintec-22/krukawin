'use strict';
/* =========================================================
   pages/admin.js — หลังบ้าน: รหัสผ่านผู้ดูแล + แท็บจัดการข้อมูล
   ชั้นป้องกันจริงคือสิทธิ์ "ผู้แก้ไข" ของ Claude (ฐานข้อมูลไม่ยอมให้คนอื่นเขียน)
   รหัสผ่านเป็นชั้นที่สอง กันคนที่ใช้เครื่องของครูอยู่
   ========================================================= */
{
const A=App,esc=A.esc,$=A.$;
const TAB_ORDER=['overview','notices','showcase','students','points','sheets','videos','works','activities','research','labs','profile','settings'];
A.forms=new Map();                 // ฟอร์มที่กำลังเปิด -> ข้อมูลสำหรับบันทึก
let root=null,tab='overview',tabObj=null,fails=0,lockUntil=0,memOK='';

/* ---------- รหัสผ่าน ---------- */
const sha=async s=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
const okKey=()=>{try{return sessionStorage.getItem('adm-ok')||memOK}catch{return memOK}};
const setOK=v=>{memOK=v;try{v?sessionStorage.setItem('adm-ok',v):sessionStorage.removeItem('adm-ok')}catch{}};
const unlocked=()=>!!A.S.config.passHash&&okKey()===A.S.config.passHash;

/* ---------- บันทึกฟอร์ม (ทั้งในป๊อปอัปและในหน้า) ---------- */
document.addEventListener('submit',async e=>{
  const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();
  const ctx=A.forms.get(f.dataset.form);if(!ctx)return;
  const ok=await A.save({...ctx,form:f});
  if(ok){if(ctx.modal)A.closeModal();ctx.after?.()}
});
A.openForm=(key,ctx,title,submit)=>{A.forms.set(key,{...ctx,modal:true});const d=A.modal(A.formHTML(title,ctx.fields,ctx.old||{},submit));d.querySelector('form').dataset.form=key};
A.inlineForm=(el,key,ctx,title,submit)=>{A.forms.set(key,ctx);el.innerHTML=A.formHTML(title,ctx.fields,ctx.old||{},submit,false);el.querySelector('form').dataset.form=key};

/* ---------- แท็บแบบตาราง (ใช้กับใบงาน ข้อสอบ ผลงาน งานวิจัย ลิงก์แบบจำลอง) ---------- */
const crud=(coll,label)=>{
  let el=null,q='';
  const sc=()=>A.schema[coll];
  const render=()=>{
    if(!el)return;const S=sc(),L=A.S[coll].filter(r=>A.match(r,q,S.cols.map(c=>c[0]).concat('desc'))).sort((a,b)=>(b.upd||b.at||0)-(a.upd||a.at||0));
    el.querySelector('[data-c]').textContent=`ทั้งหมด ${A.S[coll].length} รายการ · แสดงหน้าบ้าน ${A.pub(coll).length}`;
    el.querySelector('[data-t]').innerHTML=`<thead><tr>${S.cols.map(c=>`<th>${esc(c[1])}</th>`).join('')}<th>ไฟล์</th><th>หน้าบ้าน</th><th></th></tr></thead><tbody>`+
      (L.map(r=>`<tr>${S.cols.map((c,i)=>`<td>${i?'':'<b>'}${c[2]?c[2](r):esc(r[c[0]])}${i?'':'</b>'}${!i&&r.sample?' <span class="tag">ตัวอย่าง</span>':''}</td>`).join('')}
        <td>${A.href(r)?`<a class="flink" href="${esc(A.href(r))}" target="_blank" rel="noopener">${r.driveId?'Drive':'ลิงก์'} ↗</a>${r.shared===false?'<br><span class="warn">ยังไม่ได้แชร์</span>':''}`:'<span class="muted">—</span>'}</td>
        <td><button class="sw${r.pub!==false?' on':''}" data-pub="${esc(r.id)}" aria-label="แสดงหน้าบ้าน"></button></td>
        <td><div class="ract"><button data-ed="${esc(r.id)}">แก้ไข</button><button class="del" data-del="${esc(r.id)}">ลบ</button></div></td></tr>`).join('')||`<tr><td colspan="${S.cols.length+3}" class="muted">ยังไม่มีรายการ กด “เพิ่ม${esc(S.name)}” เพื่อเริ่ม</td></tr>`)+'</tbody>';
  };
  const open=id=>{const S=sc(),old=id?A.S[coll].find(r=>r.id===id):null;
    A.openForm('f-'+coll,{coll,id,old:old||{},fields:S.fields},(id?'แก้ไข':'เพิ่ม')+S.name,'บันทึก')};
  return {label,count:()=>A.S[coll].length,
    mount(box){el=box;const S=sc();
      box.innerHTML=`<div class="phd"><div><h2>${esc(label)}</h2><p class="muted" data-c></p></div><div class="ptools"><input class="search" type="search" placeholder="ค้นหา…" data-s><button class="btn" data-add>+ เพิ่ม${esc(S.name)}</button></div></div>
        <div class="panel"><div class="scroll"><table class="stack" data-t></table></div></div>`;
      box.querySelector('[data-s]').addEventListener('input',e=>{q=e.target.value;render()});
      box.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
        if(t.dataset.add!==undefined)open(null);
        else if(t.dataset.ed)open(t.dataset.ed);
        else if(t.dataset.pub){const r=A.S[coll].find(x=>x.id===t.dataset.pub);t.disabled=true;try{await A.db.collection(coll).doc(r.id).update({pub:r.pub===false})}catch(err){A.toast(A.errText(err))}t.disabled=false}
        else if(t.dataset.del){
          if(!t.classList.contains('arm')){t.classList.add('arm');t.textContent='ยืนยันลบ?';setTimeout(()=>{t.classList.remove('arm');t.textContent='ลบ'},3500);return}
          const r=A.S[coll].find(x=>x.id===t.dataset.del);t.disabled=true;
          try{await A.db.collection(coll).doc(r.id).delete();const ids=[r.driveId,...(r.photos||[]).map(p=>p.id)].filter(Boolean);ids.forEach(id=>A.drive.trash(id));A.toast(ids.length?`ลบแล้ว และย้าย ${ids.length} ไฟล์ใน Drive ไปถังขยะ`:'ลบแล้ว')}catch(err){A.toast(A.errText(err));t.disabled=false}}
      });render()},
    update:render};
};
[['notices','ประกาศ / การบ้าน / กิจกรรม'],['showcase','ผลงานนักเรียน'],['sheets','ใบงานนักเรียน'],['videos','คลังวิดีโอสอน'],['works','ผลงานและเกียรติบัตร'],['activities','ภาพกิจกรรม'],['research','งานวิจัยในชั้นเรียน'],['labs','ลิงก์แบบจำลองภายนอก']].forEach(([c,l])=>A.adminTab(c,crud(c,l)));

/* ---------- ภาพรวม ---------- */
A.adminTab('overview',{label:'ภาพรวม',
  mount(box){this.box=box;box.innerHTML=`<div class="phd"><div><h2>สวัสดีครับ/ค่ะ คุณครู</h2><p class="muted">ภาพรวมข้อมูลในเว็บ และสถานะการเชื่อม Google Drive</p></div><a class="btn ghost" href="#home">ดูหน้าบ้าน</a></div>
    <div class="kpis" data-k></div>
    <div class="two" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px">
      <div class="panel"><h3>Google Drive</h3><div data-drive class="status"><i></i>กำลังตรวจสอบ…</div><p class="muted" data-folder></p></div>
      <div class="panel"><h3>เพิ่มด่วน</h3><div style="display:flex;gap:8px;flex-wrap:wrap">${['notices','students','sheets','videos','works','activities','research'].map(t=>`<button class="btn sm ghost" data-go="${t}">+ ${esc(A.adminTabs[t]?.label||t)}</button>`).join('')}</div></div>
    </div>
    <div class="panel" data-stats></div>
    <div class="panel"><h3>แก้ไขล่าสุด</h3><ul class="rows" data-recent></ul></div>`;
    box.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){tab=b.dataset.go;renderTab();setTimeout(()=>$('[data-add]',root)?.click(),60)}});
    this.drive();A.visitorsPanel?.(box.querySelector('[data-stats]'));this.update()},
  async drive(){const el=this.box.querySelector('[data-drive]');
    if(!A.mcp){el.innerHTML='<i class="bad"></i>ยังใช้ Google Drive ไม่ได้';return}
    try{const r=await A.mcp.listTools('Google Drive'),s=r.servers?.[0];
      if(!s){el.innerHTML='<i class="bad"></i>ยังไม่ได้ตั้งค่า GOOGLE_CLIENT_ID ใน js/firebase-config.js';return}
      if(FB.driveConnected()){el.innerHTML='<i class="ok"></i>เชื่อม Google Drive แล้ว พร้อมอัปโหลด';return}
      el.innerHTML='<i></i>ยังไม่ได้อนุญาตในรอบนี้ <button class="btn sm" data-drive-go>เชื่อม Google Drive</button>';
      el.querySelector('[data-drive-go]').onclick=()=>FB.connectDrive().then(()=>{A.toast('เชื่อม Google Drive แล้ว');this.drive()},e=>A.toast(A.errText(e)));
    }catch(e){el.innerHTML='<i class="bad"></i>'+esc(A.errText(e))}},
  update(){const b=this.box;if(!b)return;
    const K=[['students','นักเรียน','#2d4bff'],['intake','รอครูตรวจ','#ff6b4a',A.S.intake.filter(r=>r.status!=='approved').length],['sheets','ใบงาน','#7b4dff'],['works','ผลงาน','#ffb020'],['research','งานวิจัย','#00a88f']];
    b.querySelector('[data-k]').innerHTML=K.map(([c,l,col,n])=>`<div class="kpi" style="--c:${col}"><b data-count="${n??A.S[c].length}">0</b><span>${l}</span></div>`).join('');
    const f=A.S.config.folders;b.querySelector('[data-folder]').innerHTML=f?.rootUrl&&A.isHttps(f.rootUrl)?`ไฟล์ทั้งหมดเก็บที่ <a class="flink" href="${esc(f.rootUrl)}" target="_blank" rel="noopener">โฟลเดอร์ ห้องเรียนออนไลน์ ใน Drive ↗</a>`:'ยังไม่ได้ตั้งโฟลเดอร์ Drive — ไปที่แท็บ ตั้งค่า';
    const R=['sheets','works','research','students'].flatMap(c=>A.S[c].map(r=>({...r,_c:c}))).sort((a,b)=>(b.upd||b.at||0)-(a.upd||a.at||0)).slice(0,6);
    b.querySelector('[data-recent]').innerHTML=R.map(r=>`<li class="row"><span class="ico" style="--c:var(--blue)">${esc(A.adminTabs[r._c]?.label.slice(0,6)||'')}</span><div><h3 style="font-size:16px">${esc(r.title||[r.first,r.last].filter(Boolean).join(' '))}</h3><p class="muted">${r.upd?new Date(r.upd).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'}):''}</p></div><span></span></li>`).join('')||'<li class="muted">ยังไม่มีข้อมูล</li>';
    A.fx.countUp(b)}
});

/* ---------- ข้อมูลครู ---------- */
A.schema.profile={fields:[
  {k:'name',l:'ชื่อ-นามสกุลครู',req:1},{k:'role',l:'ตำแหน่ง / วิทยฐานะ'},
  {k:'school',l:'ชื่อโรงเรียน (ใช้เป็นชื่อเว็บ)'},{k:'subject',l:'กลุ่มสาระที่สอน'},
  {k:'bio',l:'แนะนำตัว',t:'textarea',rows:4},{k:'email',l:'อีเมลติดต่อ',t:'email'},{k:'tel',l:'เบอร์ติดต่อ',t:'tel'},
  {k:'photo',l:'รูปครู (แสดงที่หน้าแรก)',t:'image',size:700}]};
A.adminTab('profile',{label:'ข้อมูลครู',
  mount(box){this.box=box;box.innerHTML='<div class="phd"><div><h2>ข้อมูลครูและเว็บไซต์</h2><p class="muted">ข้อมูลนี้แสดงที่หน้าแรกและส่วนท้ายเว็บ</p></div></div><div class="panel" data-f></div>';this.draw()},
  draw(){A.inlineForm(this.box.querySelector('[data-f]'),'f-profile',{path:'site/profile',old:A.S.profile,fields:A.schema.profile.fields,merge:true},'','บันทึกข้อมูลครู');this.dirty=false;
    this.box.querySelector('form').addEventListener('input',()=>this.dirty=true)},
  update(){if(this.box&&!this.dirty)this.draw()}
});

/* ---------- ตั้งค่า ---------- */
A.adminTab('settings',{label:'ตั้งค่า',
  mount(box){this.box=box;
    box.innerHTML=`<div class="phd"><div><h2>ตั้งค่า</h2><p class="muted">รหัสผ่าน โฟลเดอร์ Google Drive และพิกัดโรงเรียน</p></div></div>
    <div class="panel"><h3>เปลี่ยนรหัสผ่านผู้ดูแล</h3><form data-pw style="display:grid;gap:10px;max-width:420px">
      <input class="search" style="padding-left:16px;background-image:none" type="password" name="cur" placeholder="รหัสผ่านปัจจุบัน" autocomplete="current-password">
      <input class="search" style="padding-left:16px;background-image:none" type="password" name="n1" placeholder="รหัสผ่านใหม่ (อย่างน้อย 6 ตัว)" autocomplete="new-password">
      <input class="search" style="padding-left:16px;background-image:none" type="password" name="n2" placeholder="พิมพ์รหัสผ่านใหม่อีกครั้ง" autocomplete="new-password">
      <p class="err" data-pe></p><button class="btn" type="submit">เปลี่ยนรหัสผ่าน</button></form></div>
    <div class="panel"><h3>โฟลเดอร์ Google Drive</h3><div data-fd></div></div>
    <div class="panel" data-loc></div>
    <div class="panel"><h3>นำเข้าข้อมูลจากเว็บเดิม</h3><p class="muted">นำข้อมูลครู ผลงาน ใบงาน งานวิจัย และลิงก์แบบจำลองจากเว็บบน claude.ai เข้ามา (ไม่ทับรายการที่มีอยู่แล้ว)</p><button class="btn ghost" data-import>นำเข้าข้อมูลเริ่มต้น</button></div>
    <div class="panel"><h3>สำรองข้อมูล</h3><p class="muted">คัดลอกข้อมูลเป็น CSV ไปวางใน Excel หรือ Google Sheets ได้</p><div style="display:flex;gap:8px;flex-wrap:wrap">${['students','sheets','works','research'].map(c=>`<button class="btn sm ghost" data-csv="${c}">คัดลอก ${esc(A.adminTabs[c]?.label||c)}</button>`).join('')}</div></div>`;
    box.querySelector('[data-pw]').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,pe=box.querySelector('[data-pe]'),c=A.S.config;pe.textContent='';
      if(await sha(c.salt+':'+f.cur.value)!==c.passHash){pe.textContent='รหัสผ่านปัจจุบันไม่ถูกต้อง';return}
      if(f.n1.value.length<6){pe.textContent='รหัสผ่านใหม่ต้องยาวอย่างน้อย 6 ตัว';return}
      if(f.n1.value!==f.n2.value){pe.textContent='รหัสผ่านใหม่สองช่องไม่ตรงกัน';return}
      const salt=crypto.getRandomValues(new Uint32Array(4)).join('-'),h=await sha(salt+':'+f.n1.value);
      try{await A.db.doc('admin/config').set({...strip(c),salt,passHash:h});setOK(h);f.reset();A.toast('เปลี่ยนรหัสผ่านแล้ว')}catch(err){pe.textContent=A.errText(err)}});
    box.addEventListener('click',e=>{const b=e.target.closest('[data-csv],[data-mkdir],[data-import]');if(!b)return;
      if(b.dataset.csv)A.copyCSV(b.dataset.csv);else if(b.dataset.import!==undefined)this.importStarter(b);else this.mkdir(b)});
    this.update()},
  async importStarter(b){b.disabled=true;const t=b.textContent;b.textContent='กำลังนำเข้า…';
    try{const r=await fetch('data/starter.json',{cache:'no-store'});const L=await r.json();let n=0;
      for(const {path,data} of L){const ref=A.db.doc(path);const s=await ref.get();if(!s.exists){await ref.set(data);n++}}
      A.toast(`นำเข้าแล้ว ${n} รายการ`);b.textContent='นำเข้าแล้ว'}catch(e){A.toast(A.errText(e));b.disabled=false;b.textContent=t}},
  async mkdir(b){b.disabled=true;b.textContent='กำลังสร้าง…';
    try{const mk=async(t,p)=>{const r=await A.mcp.callTool('Google Drive','create_file',{title:t,contentMimeType:'application/vnd.google-apps.folder',...(p?{parentId:p}:{})});return r.payload};
      const root=await mk('ห้องเรียนออนไลน์ (ไฟล์เว็บไซต์)');const F={root:root.id,rootUrl:root.viewUrl};
      for(const [k,t] of [['sheets','ใบงานนักเรียน'],['activities','ภาพกิจกรรม'],['showcase','ผลงานนักเรียน'],['works','ผลงานและเกียรติบัตร'],['research','งานวิจัยในชั้นเรียน']])F[k]=(await mk(t,root.id)).id;
      await A.db.doc('admin/config').set({...strip(A.S.config),folders:F});A.toast('สร้างโฟลเดอร์ใน Drive แล้ว')}catch(e){A.toast(A.errText(e));b.disabled=false;b.textContent='สร้างโฟลเดอร์ใหม่ใน Drive'}},
  update(){const b=this.box;if(!b)return;const F=A.S.config.folders;
    b.querySelector('[data-fd]').innerHTML=F?.root?`<p>ไฟล์ที่อัปโหลดจากหลังบ้านจะเข้าโฟลเดอร์ย่อยตามหมวด และเปิดให้ “ทุกคนที่มีลิงก์ดูได้” ทีละไฟล์</p>${A.isHttps(F.rootUrl)?`<a class="flink" href="${esc(F.rootUrl)}" target="_blank" rel="noopener">เปิดโฟลเดอร์ ห้องเรียนออนไลน์ ↗</a>`:''}<p class="muted">ข้อมูลและรูปนักเรียนไม่ถูกส่งเข้าโฟลเดอร์นี้</p>`
      :`<p>ยังไม่มีโฟลเดอร์ ระบบจะสร้างให้ใน Drive ของบัญชีที่ใช้อยู่</p><button class="btn" data-mkdir>สร้างโฟลเดอร์ใหม่ใน Drive</button>`;
    const L=b.querySelector('[data-loc]');if(!this.locDirty){
      A.inlineForm(L,'f-school',{path:'admin/config',old:A.S.config,merge:true,fields:[{k:'schoolLoc',l:'พิกัดโรงเรียน (ใช้คำนวณระยะทางจากบ้านนักเรียน)',t:'loc',hint:'เปิด Google Maps กดค้างที่โรงเรียน แล้วคัดลอกตัวเลขพิกัดมาวาง'}]},'ตำแหน่งโรงเรียน','บันทึกพิกัด');
      L.querySelector('form').addEventListener('input',()=>this.locDirty=true);
      A.forms.get('f-school').after=()=>{this.locDirty=false}}}
});
const strip=o=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>k!=='id'));
A.toCSV=(rows,F)=>{const q=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const cols=F.filter(f=>!['drive','image','check'].includes(f.t));
  return [cols.map(f=>f.l),...rows.map(r=>cols.map(f=>r[f.k]))].map(r=>r.map(q).join(',')).join('\n')};
A.copyCSV=c=>{const txt=A.toCSV(A.S[c],A.schema[c].fields);
  navigator.clipboard.writeText(txt).then(()=>A.toast('คัดลอกแล้ว วางใน Excel หรือ Google Sheets ได้เลย'),()=>A.modal(`<h3>คัดลอกข้อมูลด้านล่าง</h3><textarea style="width:100%;min-height:280px" readonly>${esc(txt)}</textarea><div class="dacts"><button class="btn" data-close>ปิด</button></div>`))};

/* ---------- หน้าเข้าสู่ระบบ / โครงหลังบ้าน ---------- */
const gate=(title,sub,form)=>`<div class="gate"><span class="blob" style="width:340px;height:340px;background:#2d4bff;left:-80px;top:-60px"></span><span class="blob" style="width:260px;height:260px;background:#ff6b4a;right:-60px;bottom:-40px;animation-delay:-5s"></span><span class="blob" style="width:160px;height:160px;background:#d4ff3a;right:30%;top:10%;animation-delay:-9s;opacity:.3"></span>
  <div class="gcard"><div class="lock"><svg width="34" height="34" fill="none" stroke="#d4ff3a" stroke-width="2.5" stroke-linecap="round"><rect x="7" y="15" width="20" height="14" rx="3"/><path d="M11 15v-4a6 6 0 0 1 12 0v4"/></svg></div><h2>${title}</h2><p>${sub}</p>${form||''}<a href="#home" class="muted" style="display:inline-block;margin-top:16px">← กลับหน้าบ้าน</a></div></div>`;
function render(){
  if(!root)return;
  const c=A.S.config;
  const st=A.canEdit===null||(A.canEdit&&!A.S.configLoaded)?'wait':!A.canEdit?'deny':!c.passHash?'setup':!unlocked()?'login':'app';
  if(st!=='app'&&root.dataset.st===st)return;          // อย่าล้างช่องรหัสผ่านที่กำลังพิมพ์
  root.dataset.st=st;
  if(st==='wait'){root.innerHTML=gate('กำลังตรวจสอบสิทธิ์','รอสักครู่…');return}
  if(st==='deny'){const u=window.FB?.user;
    root.innerHTML=u?gate('สำหรับผู้ดูแลเท่านั้น',`บัญชี ${esc(u.email||'')} ไม่ใช่ผู้ดูแลเว็บ ให้ออกจากระบบแล้วเข้าด้วยบัญชี Google ของครู`,'<button class="btn" data-signout>ออกจากระบบ</button>')
      :gate('เข้าสู่หลังบ้าน','เข้าสู่ระบบด้วยบัญชี Google ของครูก่อน','<button class="btn" data-signin>เข้าสู่ระบบด้วย Google</button>');
    root.querySelector('[data-signin]')?.addEventListener('click',()=>A.signIn());root.querySelector('[data-signout]')?.addEventListener('click',()=>FB.signOut());return}
  if(st==='setup'){root.innerHTML=gate('ตั้งรหัสผ่านผู้ดูแล',`เข้าสู่ระบบด้วย ${esc(window.FB?.user?.email||'บัญชีผู้ดูแล')} แล้ว ✓<br>ครั้งแรกนี้ให้ตั้งรหัสผ่านสำหรับเข้าหลังบ้าน (อย่างน้อย 6 ตัว) แล้วจะเข้าสู่หลังบ้านทันที`,`<form data-setpw><input type="password" name="p1" placeholder="รหัสผ่านใหม่" autocomplete="new-password" required><input type="password" name="p2" placeholder="พิมพ์อีกครั้ง" autocomplete="new-password" required><p class="err"></p><button class="btn" type="submit">ตั้งรหัสผ่านและเข้าหลังบ้าน</button></form>`);bindGate();return}
  if(st==='login'){root.innerHTML=gate('เข้าสู่หลังบ้าน',`เข้าสู่ระบบด้วย ${esc(window.FB?.user?.email||'บัญชีผู้ดูแล')} แล้ว ✓<br>กรอกรหัสผ่านผู้ดูแลที่ตั้งไว้`,`<form data-login><input type="password" name="p" placeholder="รหัสผ่าน" autocomplete="current-password" required><p class="err"></p><button class="btn" type="submit">เข้าสู่ระบบ</button></form>`);bindGate();return}
  if(!root.querySelector('.adm')){
    root.innerHTML=`<div class="adm"><aside class="side"><div class="who"><b>หลังบ้าน</b><small data-who></small></div><nav data-tabs></nav>
      <div class="sfoot"><a class="btn sm" href="#research">ดูหน้างานวิจัย</a><a class="btn sm" href="#student">ดูฟอร์มนักเรียนกรอกเอง</a><a class="btn sm" href="#home">← ไปหน้าบ้าน</a><button class="btn sm" data-lockout>ล็อกหลังบ้าน</button></div></aside><div class="amain" data-panel></div></div>`;
    root.querySelector('[data-tabs]').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;renderTab()}});
    root.querySelector('[data-lockout]').addEventListener('click',()=>{setOK('');root.innerHTML='';render()});
    renderTab();
  }else{tabsNav();tabObj?.update?.()}
}
function tabsNav(){const n=root.querySelector('[data-tabs]');if(!n)return;
  n.innerHTML=TAB_ORDER.filter(t=>A.adminTabs[t]).map(t=>{const T=A.adminTabs[t],c=T.count?T.count():'';return `<button data-tab="${t}" class="${t===tab?'on':''}">${esc(T.label)}${c!==''?`<span class="n">${c}</span>`:''}</button>`}).join('');
  root.querySelector('[data-who]').textContent=A.S.profile.name||''}
function renderTab(){const p=root.querySelector('[data-panel]');if(!p)return;tabsNav();
  try{tabObj?.unmount?.()}catch{}tabObj=A.adminTabs[tab]||A.adminTabs.overview;p.innerHTML='';const box=document.createElement('div');box.className='page';p.appendChild(box);
  try{tabObj.mount(box)}catch(e){console.error(e);box.innerHTML='<div class="empty">แท็บนี้แสดงผลไม่ได้</div>'}A.fx.all(box)}
function bindGate(){
  const f=root.querySelector('form');if(!f)return;const er=f.querySelector('.err');
  f.addEventListener('submit',async e=>{e.preventDefault();er.textContent='';
    try{
      if(f.matches('[data-setpw]')){
        if(f.p1.value.length<6){er.textContent='ต้องยาวอย่างน้อย 6 ตัว';return}
        if(f.p1.value!==f.p2.value){er.textContent='สองช่องไม่ตรงกัน';return}
        const salt=crypto.getRandomValues(new Uint32Array(4)).join('-'),h=await sha(salt+':'+f.p1.value);
        await A.db.doc('admin/config').set({...strip(A.S.config),salt,passHash:h});setOK(h);A.toast('ตั้งรหัสผ่านแล้ว');render();
      }else{
        if(Date.now()<lockUntil){er.textContent=`ลองผิดหลายครั้ง รอ ${Math.ceil((lockUntil-Date.now())/1000)} วินาที`;return}
        const h=await sha(A.S.config.salt+':'+f.p.value);
        if(h===A.S.config.passHash){fails=0;setOK(h);render();A.fx.confetti()}
        else{fails++;if(fails>=5){lockUntil=Date.now()+30000;fails=0}er.textContent='รหัสผ่านไม่ถูกต้อง';root.querySelector('.gcard').classList.remove('shake');void root.offsetWidth;root.querySelector('.gcard').classList.add('shake');f.p.select()}
      }
    }catch(err){er.textContent=A.errText(err)}});
  setTimeout(()=>f.querySelector('input')?.focus(),50);
}
A.page('admin',{label:'หลังบ้าน',nav:false,
  mount(sec){root=sec;render()},
  update(){render()},
  unmount(){try{tabObj?.unmount?.()}catch{}tabObj=null;root=null}
});
}
