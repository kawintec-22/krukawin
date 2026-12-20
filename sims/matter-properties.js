/* แบบจำลอง: สมบัติของวัสดุ (บทที่ 6 วัสดุและสสาร ป.4–ป.6)
   ทดสอบ 4 อย่าง: ความแข็ง สภาพยืดหยุ่น การนำความร้อน การนำไฟฟ้า แล้วบันทึกผลลงตาราง */
App.sim({
  id:'matter-properties',title:'สมบัติของวัสดุ',short:'แข็ง · ยืด · ร้อน · ไฟฟ้า',subject:'วิทยาศาสตร์และเทคโนโลยี',unit:'บทที่ 6 วัสดุและสสาร',grade:'ป.4–ป.6',color:'#00a88f',
  desc:'นำวัสดุ 8 ชนิดมาทดสอบความแข็ง สภาพยืดหยุ่น การนำความร้อน และการนำไฟฟ้า บันทึกผลลงตาราง แล้วเลือกวัสดุไปใช้งานให้เหมาะ',
  goal:'อธิบายสมบัติของวัสดุจากการทดสอบ และเลือกใช้วัสดุให้เหมาะกับงาน',
  mount(view,ctl,A){
    if(!document.getElementById('st-mp')){const st=document.createElement('style');st.id='st-mp';st.textContent=`
      .mp{width:100%;display:grid;gap:12px}.mp svg{width:100%;max-height:300px;background:#fff;border-radius:14px}
      .mpmat{display:flex;flex-wrap:wrap;gap:6px}.mpmat button{min-height:40px;padding:0 12px;border-radius:12px;border:2px solid var(--line);background:var(--card);cursor:pointer;display:flex;align-items:center;gap:6px;font-weight:600}
      .mpmat button i{width:16px;height:16px;border-radius:4px;display:inline-block}.mpmat button.on{border-color:#00a88f;background:#e6f7f4;color:#00806d}
      .mptab{width:100%;border-collapse:collapse;font-size:14px;background:var(--card);border-radius:12px;overflow:hidden}.mptab th,.mptab td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:center}.mptab td:first-child,.mptab th:first-child{text-align:start}
      .mptab .y{color:#00806d;font-weight:700}.mptab .n{color:#c0392b;font-weight:700}.mptab .q{color:var(--mute)}.mptab tr.cur{background:#fff7d6}`;document.head.appendChild(st)}
    const M=[
      {n:'ไม้',c:'#b5793a',hard:2.5,el:0,heat:0,elec:0},
      {n:'เหล็ก',c:'#8a94a6',hard:4.5,el:0,heat:2,elec:1},
      {n:'ทองแดง',c:'#d2753a',hard:3,el:0,heat:3,elec:1},
      {n:'ยาง',c:'#333',hard:1,el:1,heat:0,elec:0},
      {n:'แก้ว',c:'#8fd6ea',hard:5.5,el:0,heat:0,elec:0},
      {n:'พลาสติก',c:'#ff6b9a',hard:2,el:0,heat:0,elec:0},
      {n:'อะลูมิเนียม',c:'#c9d1dc',hard:2.8,el:0,heat:3,elec:1},
      {n:'ผ้าฝ้าย',c:'#f2e6c9',hard:1,el:0,heat:0,elec:0}];
    const TESTS=[['hard','ความแข็ง'],['el','สภาพยืดหยุ่น'],['heat','การนำความร้อน'],['elec','การนำไฟฟ้า']];
    const s={m:0,t:'hard',done:{},busy:false,anim:null};
    const box=document.createElement('div');box.className='mp';view.appendChild(box);
    const out=A.ctl.readout(ctl);
    let timer=0;
    const scene=(phase)=>{const m=M[s.m];let g='';
      if(s.t==='hard'){ // ขูดด้วยตะปูเหล็ก (ความแข็ง 4.5)
        const scratched=m.hard<4.5;g=`<rect x="60" y="130" width="300" height="70" rx="8" fill="${m.c}" stroke="#0002"/><text x="210" y="225" text-anchor="middle" font-size="15" fill="#555">แผ่น${m.n}</text>`;
        const nx=80+phase*240;g+=`<g transform="translate(${nx} 60) rotate(25)"><rect x="-4" y="0" width="8" height="70" fill="#7b8494"/><rect x="-12" y="-8" width="24" height="10" rx="3" fill="#5b6478"/><path d="M-4 70l4 14 4-14z" fill="#7b8494"/></g>`;
        if(phase>0&&scratched)g+=`<path d="M80 150 L${80+phase*240} ${150+phase*12}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
        g+=`<text x="210" y="40" text-anchor="middle" font-size="16" fill="#333">ใช้ตะปูเหล็กขูดผิว${m.n}</text>`;}
      else if(s.t==='el'){ // ดึงแล้วปล่อย
        const pull=phase<0.5?phase*2:(1-phase)*2,stretch=m.el?pull*120:pull*6,back=phase>=0.5;
        const w=180+stretch;g=`<rect x="40" y="120" width="20" height="60" fill="#5b6478"/><rect x="60" y="138" width="${w}" height="24" rx="6" fill="${m.c}" stroke="#0002"/>
          <g transform="translate(${60+w} 150)"><circle r="16" fill="#ffcc99"/><path d="M-6-8h12M-6 0h12M-6 8h12" stroke="#d9a066" stroke-width="2"/></g>
          <text x="210" y="40" text-anchor="middle" font-size="16" fill="#333">${back?'ปล่อยมือ…':'ออกแรงดึง'+m.n}</text>`;}
      else if(s.t==='heat'){ // แท่งวัสดุแช่น้ำร้อน มีเนยที่ปลาย
        const rate=[0.15,0,0.65,1][m.heat]||0.15,melt=Math.min(1,phase*rate*1.4);
        g=`<rect x="90" y="140" width="160" height="90" rx="10" fill="#e8f4ff" stroke="#9cc"/><rect x="92" y="170" width="156" height="58" fill="#7fc4ff" opacity=".7"/>
          ${[0,1,2].map(i=>`<path d="M${130+i*40} ${165-((phase*60+i*20)%40)}q6-8 0-16" stroke="#ff6b4a" stroke-width="2.5" fill="none" opacity=".7"/>`).join('')}
          <rect x="160" y="40" width="22" height="170" rx="6" fill="${m.c}" stroke="#0002" transform="rotate(20 171 125)"/>
          <ellipse cx="${205}" cy="${52+melt*30}" rx="${16-melt*6}" ry="${10-melt*6}" fill="#ffe27a" opacity="${1-melt*0.7}"/>${melt>0.3?`<path d="M205 62 q-2 ${melt*40} 2 ${melt*70}" stroke="#ffe27a" stroke-width="5" fill="none"/>`:''}
          <text x="300" y="60" font-size="14" fill="#333">เนย</text><text x="170" y="250" text-anchor="middle" font-size="14" fill="#c0392b">น้ำร้อน</text>`;}
      else{ // วงจรไฟฟ้า
        const on=m.elec&&phase>0.2;
        g=`<rect x="40" y="100" width="70" height="40" rx="6" fill="#ffb020"/><rect x="110" y="112" width="8" height="16" fill="#ffb020"/><text x="75" y="125" text-anchor="middle" font-size="13" fill="#fff">ถ่าน</text>
          <path d="M75 100V50h120M75 140v50h80M265 190h80V50h-90" stroke="#333" stroke-width="4" fill="none"/>
          <rect x="${155}" y="176" width="110" height="28" rx="6" fill="${m.c}" stroke="#0003"/><text x="210" y="224" text-anchor="middle" font-size="14" fill="#555">${m.n}</text>
          <circle cx="225" cy="50" r="24" fill="${on?'#fff176':'#eee'}" stroke="#999" stroke-width="2"/>${on?'<circle cx="225" cy="50" r="40" fill="#fff176" opacity=".35"/>':''}<path d="M217 56l4-10 4 10 4-10" stroke="#666" stroke-width="2" fill="none"/>`;}
      return `<svg viewBox="0 0 420 260">${g}</svg>`};
    const result=m=>({hard:m.hard<4.5?'เกิดรอยขูด (อ่อนกว่าตะปูเหล็ก)':'ไม่เกิดรอย (แข็งกว่าตะปูเหล็ก)',
      el:m.el?'ยืดออกแล้วกลับคืนรูปเดิม = มีสภาพยืดหยุ่น':'แทบไม่ยืด หรือไม่กลับคืนรูป = ไม่มีสภาพยืดหยุ่น',
      heat:m.heat?(m.heat>=3?'เนยละลายเร็วมาก = นำความร้อนดีมาก':'เนยละลาย = นำความร้อนได้'):'เนยไม่ละลาย = ไม่นำความร้อน (ฉนวนความร้อน)',
      elec:m.elec?'หลอดไฟสว่าง = นำไฟฟ้า (ตัวนำไฟฟ้า)':'หลอดไฟไม่สว่าง = ไม่นำไฟฟ้า (ฉนวนไฟฟ้า)'})[s.t];
    const val=(m,t)=>t==='hard'?(m.hard>=4.5?'แข็งมาก':m.hard>=2.5?'ปานกลาง':'อ่อน'):m[t]?'✓':'✗';
    const draw=(phase=0)=>{
      box.innerHTML=`<div class="mpmat">${M.map((m,i)=>`<button data-m="${i}" class="${i===s.m?'on':''}"><i style="background:${m.c}"></i>${m.n}</button>`).join('')}</div>${scene(phase)}
        <table class="mptab"><thead><tr><th>วัสดุ</th>${TESTS.map(t=>`<th>${t[1]}</th>`).join('')}</tr></thead><tbody>${M.map((m,i)=>`<tr class="${i===s.m?'cur':''}"><td>${m.n}</td>${TESTS.map(([k])=>{const d=s.done[i+k];return `<td class="${d?(val(m,k)==='✗'?'n':'y'):'q'}">${d?val(m,k):'?'}</td>`}).join('')}</tr>`).join('')}</tbody></table>`;
    };
    const run=()=>{if(s.busy)return;s.busy=true;const t0=performance.now(),dur=s.t==='heat'?2600:1600;
      const step=t=>{const p=Math.min(1,(t-t0)/dur);draw(p);if(p<1&&box.isConnected)s.anim=requestAnimationFrame(step);else{s.busy=false;s.done[s.m+s.t]=1;draw(1);
        const n=Object.keys(s.done).length;out.innerHTML=`<b>${M[s.m].n}: ${result(M[s.m])}</b>ทดสอบแล้ว ${n} จาก ${M.length*4} ช่อง${n===M.length*4?' ครบแล้ว เก่งมาก!':''}`;}};
      s.anim=requestAnimationFrame(step)};
    box.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b&&!s.busy){s.m=+b.dataset.m;draw()}});
    A.ctl.seg(ctl,'เลือกการทดสอบ',TESTS,'hard',v=>{if(!s.busy){s.t=v;draw();out.innerHTML='<b>พร้อมทดสอบ</b>เลือกวัสดุ แล้วกด “ทดสอบ”'}});
    A.ctl.button(A.ctl.row(ctl),'ทดสอบ ▶',run,'btn sm');
    ctl.appendChild(out);out.innerHTML='<b>พร้อมทดสอบ</b>เลือกวัสดุด้านบน แล้วกด “ทดสอบ” ผลจะบันทึกลงตารางเอง';
    // แบบฝึก: เลือกวัสดุให้เหมาะกับงาน
    const Q=[['ตัวกระทะ','นำความร้อนดี',m=>m.heat>=2],['ด้ามจับกระทะ','ไม่นำความร้อน',m=>!m.heat&&m.hard>=2],['ไส้สายไฟ','นำไฟฟ้าดี',m=>m.elec],['หนังสติ๊ก / ยางรัดของ','มีสภาพยืดหยุ่น',m=>m.el],['กระจกหน้าต่าง','แข็งและโปร่งใส',m=>m.n==='แก้ว']];
    const qd=document.createElement('div');qd.className='ctl';ctl.appendChild(qd);let qi=0;
    const quiz=()=>{const q=Q[qi];qd.innerHTML=`<label>แบบฝึก ${qi+1}/${Q.length}: ทำ “${q[0]}” ควรใช้วัสดุใด?</label><div class="seg">${M.map((m,i)=>`<button type="button" data-q="${i}">${m.n}</button>`).join('')}</div>`};
    qd.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const q=Q[qi],m=M[+b.dataset.q];
      if(q[2](m)){A.toast(`ถูกต้อง! ${m.n}${q[1]} เหมาะทำ${q[0]}`);qi=(qi+1)%Q.length;if(qi===0)A.fx.confetti();quiz()}else A.toast(`ยังไม่เหมาะ — ${q[0]}ต้องใช้วัสดุที่${q[1]}`)});
    quiz();
    A.ctl.tip(ctl,'ข้อควรรู้: โลหะ (เหล็ก ทองแดง อะลูมิเนียม) นำความร้อนและไฟฟ้าได้ดี ส่วนไม้ พลาสติก ยาง แก้ว ผ้า เป็นฉนวน ความแข็งดูได้จากการขูด วัสดุที่แข็งกว่าจะขูดวัสดุที่อ่อนกว่าให้เป็นรอย');
    draw();
    return ()=>{cancelAnimationFrame(s.anim);clearTimeout(timer)};
  }
});
