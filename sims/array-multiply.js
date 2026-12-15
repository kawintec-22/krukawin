/* แบบจำลอง: การคูณด้วยแถวลำดับ (คณิตศาสตร์ ป.2–ป.4) */
App.sim({
  id:'array-multiply',title:'การคูณด้วยแถวลำดับ',short:'4 × 6',subject:'คณิตศาสตร์',grade:'ป.2–ป.4',color:'#ff6b4a',
  desc:'จัดจุดเป็นแถวและหลัก เห็นว่าการคูณคือการบวกซ้ำ และสลับที่การคูณได้คำตอบเท่าเดิม',
  goal:'เชื่อมโยงการคูณกับการบวกซ้ำ และเข้าใจสมบัติการสลับที่',
  mount(view,ctl,A){
    const NS='http://www.w3.org/2000/svg',s={r:4,c:6,hide:false};
    const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 520 440');view.appendChild(svg);
    const cols=['#2d4bff','#ff6b4a','#00a88f','#7b4dff','#ffb020','#e0457b'];
    const out=A.ctl.readout(ctl);
    const draw=()=>{
      const gap=Math.min(36,440/Math.max(s.c,1),380/Math.max(s.r,1)),ox=260-gap*(s.c-1)/2,oy=210-gap*(s.r-1)/2,rad=gap*.36;
      let g='';
      for(let i=0;i<s.r;i++){g+=`<rect x="${ox-gap/2}" y="${oy+i*gap-gap/2}" width="${gap*s.c}" height="${gap}" rx="${gap/2}" fill="${cols[i%6]}" opacity=".12"/>`;
        for(let j=0;j<s.c;j++)g+=`<circle cx="${ox+j*gap}" cy="${oy+i*gap}" r="${rad}" fill="${cols[i%6]}"><animate attributeName="r" from="0" to="${rad}" dur=".35s" begin="${(i*s.c+j)*0.012}s" fill="freeze"/></circle>`}
      svg.innerHTML=g;
      out.innerHTML=s.hide?`<b>${s.r} × ${s.c} = ?</b>นับจุดแล้วพิมพ์คำตอบ <input id="amAns" inputmode="numeric" style="width:90px;min-height:40px;border-radius:10px;border:1.5px solid var(--line);padding:0 10px;background:var(--bg)"> <button class="btn sm" id="amChk">ตรวจ</button>`
        :`<b>${s.r} × ${s.c} = ${s.r*s.c}</b>${Array(s.r).fill(s.c).join(' + ')} = ${s.r*s.c}<br><small class="muted">สลับที่: ${s.c} × ${s.r} = ${s.r*s.c} เท่ากัน</small>`;
      if(s.hide){out.querySelector('#amChk').onclick=()=>{const v=+out.querySelector('#amAns').value;if(v===s.r*s.c){s.hide=false;draw();A.fx.confetti();A.toast('ถูกต้อง เก่งมาก!')}else A.toast('ยังไม่ถูก ลองนับอีกครั้ง')}}
    };
    const rr=A.ctl.range(ctl,{label:'จำนวนแถว',min:1,max:12,value:s.r},v=>{s.r=v;s.hide=false;draw()});
    const rc=A.ctl.range(ctl,{label:'จำนวนในแต่ละแถว',min:1,max:12,value:s.c},v=>{s.c=v;s.hide=false;draw()});
    const row=A.ctl.row(ctl);
    A.ctl.button(row,'สลับแถวกับหลัก',()=>{[s.r,s.c]=[s.c,s.r];rr.set(s.r);rc.set(s.c);draw()});
    A.ctl.button(row,'สุ่มโจทย์',()=>{s.r=2+Math.random()*8|0;s.c=2+Math.random()*8|0;rr.set(s.r);rc.set(s.c);s.hide=true;draw()},'btn sm');
    ctl.appendChild(out);
    A.ctl.tip(ctl,'แต่ละแถวมีสีของตัวเอง นับทีละแถวแล้วบวกกัน จะได้ผลคูณ');
    draw();
  }
});
