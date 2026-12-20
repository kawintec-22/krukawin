/* แบบจำลอง: การละลาย (บทที่ 6 วัสดุและสสาร ป.4–ป.6)
   เติมสารลงน้ำ 100 มล. ทีละช้อน คนให้ละลาย เปรียบเทียบน้ำเย็นกับน้ำร้อน และดูว่าเมื่อไรเป็นสารละลายอิ่มตัว */
App.sim({
  id:'dissolving',title:'การละลาย',short:'เกลือ · น้ำตาล · ทราย',subject:'วิทยาศาสตร์และเทคโนโลยี',unit:'บทที่ 6 วัสดุและสสาร',grade:'ป.4–ป.6',color:'#7b4dff',
  desc:'เติมเกลือ น้ำตาล ทราย น้ำมัน หรือผงชอล์กลงในน้ำ คนแล้วสังเกตว่าสารใดละลายน้ำ ละลายได้มากแค่ไหน และน้ำร้อนช่วยไหม',
  goal:'จำแนกสารที่ละลายน้ำและไม่ละลายน้ำ และอธิบายสารละลาย ตัวละลาย ตัวทำละลาย',
  mount(view,ctl,A){
    // ปริมาณที่ละลายได้สูงสุด (กรัมต่อน้ำ 100 มล.) น้ำเย็น / น้ำร้อน — ตัวเลขประมาณ
    const SUB={salt:{n:'เกลือ',c:'#ffffff',sol:[36,39],kind:'grain'},sugar:{n:'น้ำตาล',c:'#fff6d8',sol:[200,480],kind:'grain'},sand:{n:'ทราย',c:'#d8b26a',sol:[0,0],kind:'sink'},
      oil:{n:'น้ำมันพืช',c:'#ffd84d',sol:[0,0],kind:'float'},chalk:{n:'ผงชอล์ก',c:'#f4f4f4',sol:[0,0],kind:'cloud'},dye:{n:'สีผสมอาหาร',c:'#e0457b',sol:[999,999],kind:'dye'}};
    const SP=10; // 1 ช้อน = 10 กรัม (น้ำมัน 1 ช้อน = 10 มล.)
    const S={k:'salt',hot:0,add:0,dis:0,stir:0,raf:0,cloud:0};
    const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 420 340');svg.style.cssText='width:100%;max-height:380px;background:#fff;border-radius:14px';view.appendChild(svg);
    const out=A.ctl.readout(ctl);
    const draw=()=>{const s=SUB[S.k],left=S.add-S.dis,lim=s.sol[S.hot];
      const water=S.k==='dye'&&S.dis>0?'#f6b6cf':S.k==='chalk'&&S.cloud>0?`rgba(235,235,235,${0.4+S.cloud*0.5})`:S.hot?'#bfe3ff':'#d6eeff';
      let g=`<text x="210" y="28" text-anchor="middle" font-size="16" fill="#333">น้ำ${S.hot?'ร้อน':'เย็น'} 100 มล. + ${s.n}</text>`;
      g+=`<path d="M100 60v230a14 14 0 0 0 14 14h192a14 14 0 0 0 14-14V60" fill="none" stroke="#555" stroke-width="4"/><rect x="104" y="110" width="212" height="190" rx="10" fill="${water}" opacity=".85"/>`;
      if(S.hot)for(let i=0;i<3;i++)g+=`<path d="M${160+i*50} 100q8-12 0-24q-8-12 0-24" stroke="#ff8a6e" stroke-width="3" fill="none" opacity=".6"/>`;
      // สารที่ยังไม่ละลาย
      if(s.kind==='float'&&left>0){const h=Math.min(40,left*1.4);g+=`<rect x="104" y="${110-0}" width="212" height="${h}" fill="#ffd84d" opacity=".85"/><text x="330" y="${118+h/2}" font-size="12" fill="#b38600">ชั้นน้ำมันลอย</text>`}
      else if(left>0&&s.kind!=='dye'){const h=Math.min(60,4+left*0.6);for(let i=0;i<Math.min(140,left*3);i++){const x=110+((i*53)%200),y=300-((i*17)%h);g+=`<circle cx="${x}" cy="${y}" r="${s.kind==='sink'?3.5:3.2}" fill="${s.kind==='sink'?'#c79a45':'#ffffff'}" stroke="${s.kind==='sink'?'#9a7430':'#7d8596'}" stroke-width="1"/>`}}
      // ช้อนคน
      g+=`<g transform="rotate(${Math.sin(S.stir)*18} 210 60)"><rect x="205" y="40" width="10" height="210" rx="5" fill="#9aa3b5"/></g>`;
      svg.innerHTML=g;
      const sat=lim<999&&S.dis>=lim&&left>0;
      out.innerHTML=s.kind==='grain'||s.kind==='dye'?
        `<b>${S.dis>0?(sat?'สารละลายอิ่มตัว!':'ละลายเป็นเนื้อเดียวกับน้ำ'):'ยังไม่ได้เติมสาร'}</b>เติมแล้ว ${S.add} ${S.k==='oil'?'มล.':'กรัม'} · ละลายแล้ว ${S.dis} กรัม${left>0?` · เหลือตกค้าง ${left} กรัม`:''}${lim<999?`<br><small class="muted">น้ำ${S.hot?'ร้อน':'เย็น'} 100 มล. ละลาย${s.n}ได้ประมาณ ${lim} กรัม</small>`:''}`
        :`<b>${s.n}ไม่ละลายน้ำ</b>${{sand:'ทรายจมลงก้นแก้ว แยกเป็นชั้นชัดเจน',oil:'น้ำมันลอยแยกเป็นชั้นอยู่ด้านบน เพราะเบากว่าน้ำและไม่ละลาย',chalk:'ผงชอล์กกระจายทำให้น้ำขุ่น พอตั้งทิ้งไว้จะตกตะกอนลงก้นแก้ว'}[S.k]}`;
    };
    const stir=()=>{const s=SUB[S.k],lim=s.sol[S.hot];let n=0;
      const tick=()=>{S.stir+=0.6;n++;
        if(S.k==='chalk')S.cloud=Math.min(1,S.cloud+0.05);
        if((s.kind==='grain'||s.kind==='dye')&&S.dis<Math.min(S.add,lim))S.dis=Math.min(S.add,lim,S.dis+(S.hot?3:1));
        draw();if(n<40&&svg.isConnected)S.raf=requestAnimationFrame(tick);else if(S.k==='chalk')settle()};S.raf=requestAnimationFrame(tick)};
    const settle=()=>{const t=()=>{S.cloud=Math.max(0,S.cloud-0.01);draw();if(S.cloud>0&&svg.isConnected)S.raf=requestAnimationFrame(t)};setTimeout(()=>{S.raf=requestAnimationFrame(t)},1200)};
    const reset=()=>{cancelAnimationFrame(S.raf);S.add=0;S.dis=0;S.cloud=0;draw()};
    A.ctl.seg(ctl,'เลือกสาร',Object.entries(SUB).map(([k,v])=>[k,v.n]),'salt',v=>{S.k=v;reset()});
    A.ctl.seg(ctl,'อุณหภูมิน้ำ',[[0,'น้ำเย็น'],[1,'น้ำร้อน']],0,v=>{S.hot=+v;const lim=SUB[S.k].sol[S.hot];if(S.dis>lim)S.dis=lim;draw()});
    const row=A.ctl.row(ctl);
    A.ctl.button(row,'+ เติม 1 ช้อน',()=>{S.add+=SP;draw()},'btn sm');A.ctl.button(row,'+ เติม 5 ช้อน',()=>{S.add+=SP*5;draw()},'btn sm');
    A.ctl.button(row,'คน ↻',stir,'btn coral sm');A.ctl.button(row,'เทน้ำใหม่',reset);
    ctl.appendChild(out);
    const L=document.createElement('div');L.className='readout snote';L.innerHTML='<small><b style="font-size:16px">คำศัพท์</b><br>• <b>ตัวละลาย</b> = สารที่ถูกละลาย เช่น เกลือ น้ำตาล<br>• <b>ตัวทำละลาย</b> = สารที่ละลายสารอื่น เช่น น้ำ<br>• <b>สารละลาย</b> = ของผสมเนื้อเดียวที่มองไม่เห็นตัวละลาย เช่น น้ำเกลือ<br>• <b>สารละลายอิ่มตัว</b> = ละลายเพิ่มไม่ได้อีกแล้ว สารที่เติมจะตกค้าง</small>';ctl.appendChild(L);
    A.ctl.tip(ctl,'ทดลองเปรียบเทียบ: เติมน้ำตาลจนอิ่มตัวในน้ำเย็น แล้วเปลี่ยนเป็นน้ำร้อน ละลายเพิ่มได้ไหม? ลองกับเกลือด้วย ผลต่างกันอย่างไร?');
    draw();
    return ()=>cancelAnimationFrame(S.raf);
  }
});
