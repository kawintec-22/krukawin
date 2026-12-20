/* แบบจำลอง: การแยกสารผสม (บทที่ 6 วัสดุและสสาร ป.4–ป.6)
   เลือกสารผสม แล้วเลือกวิธีแยก: หยิบออก ร่อน ใช้แม่เหล็ก รินออก กรอง ตกตะกอน */
App.sim({
  id:'separation',title:'การแยกสารผสม',short:'ร่อน · กรอง · แม่เหล็ก',subject:'วิทยาศาสตร์และเทคโนโลยี',unit:'บทที่ 6 วัสดุและสสาร',grade:'ป.4–ป.6',color:'#ffb020',
  desc:'ภารกิจแยกสารผสม 6 แบบ เลือกวิธีให้ถูก หยิบออก ร่อน ใช้แม่เหล็กดึงดูด รินออก กรอง หรือตกตะกอน แล้วดูผลการแยก',
  goal:'เลือกวิธีแยกสารผสมให้เหมาะกับสมบัติของสารที่ผสมกัน',
  mount(view,ctl,A){
    if(!document.getElementById('st-sep')){const st=document.createElement('style');st.id='st-sep';st.textContent=`
      .sep{width:100%;display:grid;gap:12px}.sep svg{width:100%;max-height:300px;background:#fff;border-radius:14px}
      .sepmix{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.sepmix button{min-height:58px;border-radius:14px;border:2px solid var(--line);background:var(--card);cursor:pointer;font:inherit;font-size:14px;font-weight:600;padding:6px;position:relative}
      .sepmix button.on{border-color:#ffb020;background:#fff6e0;color:#8a5a00}.sepmix button.done::after{content:"✓";position:absolute;top:4px;right:8px;color:#00a88f;font-weight:800}
      .sepm{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.sepm button{min-height:48px;border-radius:12px;border:0;background:#0f1222;color:#fff;font:inherit;font-weight:600;cursor:pointer}.sepm button:hover{background:#2d4bff}
      @media(max-width:600px){.sepmix,.sepm{grid-template-columns:repeat(2,minmax(0,1fr))}}`;document.head.appendChild(st)}
    const METHODS=[['pick','✋ หยิบออก'],['sieve','◫ ร่อน'],['magnet','🧲 ใช้แม่เหล็ก'],['decant','↘ รินออก'],['filter','▽ กรอง'],['settle','⏬ ตกตะกอน']];
    const MIX=[
      {n:'ข้าวสารปนกรวด',m:'pick',why:'เม็ดกรวดมีขนาดใหญ่และสีต่างจากข้าวสาร มองเห็นชัด จึงหยิบออกได้'},
      {n:'ทรายปนก้อนหิน',m:'sieve',why:'ทรายเม็ดเล็กลอดรูตะแกรงได้ ส่วนก้อนหินใหญ่ค้างบนตะแกรง'},
      {n:'ผงเหล็กปนทราย',m:'magnet',why:'เหล็กถูกแม่เหล็กดึงดูด ส่วนทรายไม่ถูกดึงดูด'},
      {n:'น้ำปนทรายที่จมก้น',m:'decant',why:'ทรายหนักจมนอนก้น จึงค่อย ๆ เทน้ำใสด้านบนออกได้'},
      {n:'น้ำโคลน (ตะกอนเล็กมาก)',m:'filter',why:'กระดาษกรองมีรูเล็กมาก ให้น้ำผ่านแต่กักเม็ดดินเล็ก ๆ ไว้'},
      {n:'น้ำขุ่นจากคลอง',m:'settle',why:'ตั้งทิ้งไว้หรือแกว่งสารส้ม อนุภาคขุ่นจะจับตัวกันจมลงก้น ได้น้ำใสด้านบน'}];
    const S={i:0,done:new Set(),anim:0,phase:0,shown:null};
    const box=document.createElement('div');box.className='sep';view.appendChild(box);
    const out=A.ctl.readout(ctl);
    const dots=(n,x,y,w,h,c,r,seed=1)=>{let s='';for(let i=0;i<n;i++){const px=x+((i*73*seed)%w),py=y+((i*37*seed)%h);s+=`<circle cx="${px}" cy="${py}" r="${r}" fill="${c}"/>`}return s};
    const scene=(k,p)=>{let g='';const mix=MIX[S.i];
      if(!k){ // ภาพสารผสมก่อนแยก
        g=[`<ellipse cx="210" cy="190" rx="150" ry="40" fill="#f4f0e6"/>${dots(60,90,165,240,45,'#fffdf4',5)}${dots(10,100,170,220,35,'#8a8f99',8,3)}`,
          `<ellipse cx="210" cy="190" rx="150" ry="40" fill="#f4e3bf"/>${dots(140,80,165,260,45,'#d8b26a',2.5)}${dots(9,100,170,220,30,'#7d7f87',11,3)}`,
          `<ellipse cx="210" cy="190" rx="150" ry="40" fill="#f4e3bf"/>${dots(120,80,165,260,45,'#d8b26a',2.5)}${dots(60,80,165,260,45,'#3b3f4a',2,5)}`,
          `<path d="M140 80v150a10 10 0 0 0 10 10h120a10 10 0 0 0 10-10V80" fill="none" stroke="#555" stroke-width="4"/><rect x="144" y="110" width="132" height="126" fill="#cfe9ff"/>${dots(70,148,215,124,20,'#c79a45',3)}`,
          `<path d="M140 80v150a10 10 0 0 0 10 10h120a10 10 0 0 0 10-10V80" fill="none" stroke="#555" stroke-width="4"/><rect x="144" y="110" width="132" height="126" fill="#b9946a" opacity=".8"/>`,
          `<path d="M140 80v150a10 10 0 0 0 10 10h120a10 10 0 0 0 10-10V80" fill="none" stroke="#555" stroke-width="4"/><rect x="144" y="110" width="132" height="126" fill="#c9b38d" opacity=".75"/>`][S.i];
        g+=`<text x="210" y="40" text-anchor="middle" font-size="17" fill="#333">${mix.n}</text>`;
      }else{
        const ok=k===mix.m;
        const A2={
          pick:`<ellipse cx="210" cy="200" rx="150" ry="36" fill="#f4f0e6"/>${dots(60,90,180,240,40,'#fffdf4',5)}<g transform="translate(${300-p*120} ${80+p*60})"><path d="M0 0c10-20 30-20 34 0l4 30c0 10-30 14-36 0z" fill="#ffcc99"/></g>${ok?`<rect x="320" y="70" width="80" height="50" rx="8" fill="#eee"/>${dots(6,328,78,64,34,'#8a8f99',7,3)}`:''}`,
          sieve:`<rect x="110" y="${90+p*10}" width="200" height="14" fill="#9aa3b5"/>${[...Array(12)].map((_,i)=>`<line x1="${120+i*16}" y1="${90+p*10}" x2="${120+i*16}" y2="${104+p*10}" stroke="#fff" stroke-width="2"/>`).join('')}${dots(8,120,70+p*10,180,18,'#7d7f87',11,3)}${dots(Math.round(p*120),110,120,200,100,'#d8b26a',2.5)}`,
          magnet:`<ellipse cx="210" cy="210" rx="150" ry="34" fill="#f4e3bf"/>${dots(120,80,190,260,40,'#d8b26a',2.5)}<g transform="translate(${130+p*100} 70)"><path d="M0 0v40a30 30 0 0 0 60 0V0h-18v40a12 12 0 0 1-24 0V0z" fill="#e5383b"/><rect y="0" width="18" height="12" fill="#ccc"/><rect x="42" y="0" width="18" height="12" fill="#ccc"/>${ok?dots(30,5,70,50,16,'#3b3f4a',2,5):''}</g>`,
          decant:`<g transform="rotate(${-p*35} 280 230)"><path d="M140 80v150a10 10 0 0 0 10 10h120a10 10 0 0 0 10-10V80" fill="none" stroke="#555" stroke-width="4"/><rect x="144" y="${110+p*40}" width="132" height="${126-p*40}" fill="#cfe9ff"/>${dots(70,148,215,124,20,'#c79a45',3)}</g>${p>0.3?`<path d="M140 ${110+p*30}q-20 40-30 100" stroke="#8ec9ff" stroke-width="6" fill="none"/>`:''}<rect x="60" y="230" width="90" height="60" rx="6" fill="#e8f4ff" stroke="#555"/>`,
          filter:`<path d="M160 70h100l-50 70z" fill="#fff" stroke="#999" stroke-width="2"/><path d="M175 80h70l-35 50z" fill="#b9946a" opacity="${ok?0.9:0.4}"/><rect x="205" y="140" width="10" height="40" fill="#ddd"/><path d="M150 200v80h120v-80" fill="none" stroke="#555" stroke-width="4"/><rect x="154" y="${276-p*60}" width="112" height="${p*60}" fill="${ok?'#cfe9ff':'#b9946a'}" opacity=".9"/>${p>0.1?`<line x1="210" y1="180" x2="210" y2="${276-p*60}" stroke="#8ec9ff" stroke-width="3"/>`:''}`,
          settle:`<path d="M140 80v150a10 10 0 0 0 10 10h120a10 10 0 0 0 10-10V80" fill="none" stroke="#555" stroke-width="4"/><rect x="144" y="110" width="132" height="126" fill="#c9b38d" opacity="${0.75-p*0.6}"/><rect x="144" y="110" width="132" height="126" fill="#cfe9ff" opacity="${p*0.7}"/>${dots(Math.round(p*90),148,222,124,14,'#9a7b4f',2.5)}<text x="300" y="120" font-size="13" fill="#777">⏱ ${Math.round(p*30)} นาที</text>`};
        g=A2[k]+`<text x="210" y="40" text-anchor="middle" font-size="17" fill="#333">${mix.n} · ${METHODS.find(m=>m[0]===k)[1]}</text>`;}
      return `<svg viewBox="0 0 420 300">${g}</svg>`};
    const draw=(k,p)=>{box.innerHTML=`<div class="sepmix">${MIX.map((m,i)=>`<button data-x="${i}" class="${i===S.i?'on ':''}${S.done.has(i)?'done':''}">${m.n}</button>`).join('')}</div>${scene(k,p)}
      <div class="sepm">${METHODS.map(([k2,t])=>`<button data-k="${k2}">${t}</button>`).join('')}</div>`};
    const tryM=k=>{cancelAnimationFrame(S.anim);const t0=performance.now(),mix=MIX[S.i],ok=k===mix.m;
      const step=t=>{const p=Math.min(1,(t-t0)/1500);draw(k,p);if(p<1&&box.isConnected)S.anim=requestAnimationFrame(step);else{
        if(ok){S.done.add(S.i);draw(k,1);out.innerHTML=`<b style="color:#00806d">แยกสำเร็จ! (${S.done.size}/${MIX.length})</b>${mix.why}`;if(S.done.size===MIX.length)A.fx.confetti()}
        else out.innerHTML=`<b style="color:#c0392b">วิธีนี้ยังแยกไม่ได้</b>ลองคิดถึงขนาด น้ำหนัก หรือการถูกแม่เหล็กดึงดูดของสารในของผสม แล้วเลือกวิธีใหม่`}};
      S.anim=requestAnimationFrame(step)};
    box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.x){cancelAnimationFrame(S.anim);S.i=+b.dataset.x;draw();out.innerHTML=`<b>${MIX[S.i].n}</b>เลือกวิธีแยกจากปุ่มด้านล่างรูป`}
      else if(b.dataset.k)tryM(b.dataset.k)});
    ctl.appendChild(out);out.innerHTML=`<b>${MIX[0].n}</b>เลือกวิธีแยกจากปุ่มด้านล่างรูป`;
    const L=document.createElement('div');L.className='readout snote';L.innerHTML='<small><b style="font-size:16px">สรุปวิธีแยกสาร</b><br>• <b>หยิบออก</b>: ชิ้นใหญ่ เห็นชัด<br>• <b>ร่อน</b>: ของแข็งขนาดต่างกัน<br>• <b>ใช้แม่เหล็ก</b>: มีสารที่แม่เหล็กดูดได้ เช่น เหล็ก<br>• <b>รินออก</b>: ของแข็งหนักจมนอนก้น<br>• <b>กรอง</b>: ของแข็งเม็ดเล็กปนในของเหลว<br>• <b>ตกตะกอน</b>: ตั้งทิ้งไว้ให้อนุภาคขุ่นจมลง (เร็วขึ้นด้วยสารส้ม)</small>';ctl.appendChild(L);
    A.ctl.tip(ctl,'ภารกิจ: แยกสารผสมให้ครบทั้ง 6 แบบ (มีเครื่องหมาย ✓) แล้วลองคิดว่าในบ้านเราใช้วิธีเหล่านี้ตอนไหนบ้าง');
    draw();
    return ()=>cancelAnimationFrame(S.anim);
  }
});
