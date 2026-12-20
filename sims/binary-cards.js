/* แบบจำลอง: การ์ดเลขฐานสอง (วิทยาการคำนวณ) — แนวคิด CS Unplugged */
App.sim({
  id:'binary-cards',title:'การ์ดเลขฐานสอง',short:'1 0 1 1',subject:'วิทยาการคำนวณ',grade:'ป.4–ม.3',color:'#0f9d58',
  desc:'พลิกการ์ดจุดเพื่อสร้างตัวเลข ค้นพบว่าคอมพิวเตอร์เก็บตัวเลขด้วย 0 กับ 1 ได้อย่างไร',
  goal:'เข้าใจระบบเลขฐานสอง และแปลงเลขฐานสองเป็นฐานสิบได้',
  mount(view,ctl,A){
    const N=[16,8,4,2,1],s={on:[0,0,0,0,0],target:null};
    const wrap=document.createElement('div');wrap.className='bin';view.appendChild(wrap);
    const out=A.ctl.readout(ctl);
    const dots=n=>{let h='';for(let i=0;i<n;i++)h+='<i></i>';return h};
    const draw=()=>{
      const val=s.on.reduce((t,b,i)=>t+b*N[i],0),bits=s.on.join('');
      wrap.innerHTML=`<div class="bcards">${N.map((n,i)=>`<button class="bcard${s.on[i]?' up':''}" data-b="${i}" aria-pressed="${!!s.on[i]}" aria-label="การ์ด ${n} จุด ${s.on[i]?'หงาย':'คว่ำ'}"><span class="bface"><span class="bdots d${n}">${dots(n)}</span><b>${n}</b></span><span class="bback">?</span></button>`).join('')}</div>
        <div class="bbits">${s.on.map(b=>`<span class="${b?'one':''}">${b}</span>`).join('')}</div>
        ${s.target!==null?`<div class="btarget">โจทย์: ทำให้ได้ <b>${s.target}</b></div>`:''}`;
      out.innerHTML=`<b>${bits}<sub>2</sub> = ${val}<sub>10</sub></b>${s.on.map((b,i)=>b?N[i]:null).filter(x=>x!==null).join(' + ')||'0'}${val>0&&val<=26?`<br><small class="muted">ถ้าใช้รหัส A=1 … Z=26 ตัวเลขนี้คือตัวอักษร <b>${String.fromCharCode(64+val)}</b></small>`:''}`;
      if(s.target!==null&&val===s.target){s.target=null;A.fx.confetti();A.toast('ถูกต้อง! เก่งมาก');setTimeout(draw,60)}
    };
    wrap.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;const i=+b.dataset.b;s.on[i]=s.on[i]?0:1;draw()});
    const row=A.ctl.row(ctl);
    A.ctl.button(row,'สุ่มโจทย์',()=>{s.target=1+Math.floor(Math.random()*31);s.on=[0,0,0,0,0];draw()},'btn sm');
    A.ctl.button(row,'คว่ำทั้งหมด',()=>{s.on=[0,0,0,0,0];draw()});
    A.ctl.button(row,'หงายทั้งหมด',()=>{s.on=[1,1,1,1,1];draw()});
    ctl.appendChild(out);
    A.ctl.tip(ctl,'สังเกตจำนวนจุดบนการ์ด: แต่ละใบมีจุดเป็น 2 เท่าของใบทางขวา การ์ดหงาย = 1 คว่ำ = 0 ห้าใบนับได้สูงสุดเท่าไร?');
    draw();
  }
});
