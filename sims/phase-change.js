/* แบบจำลอง: การเปลี่ยนสถานะของน้ำ (บทที่ 6 วัสดุและสสาร ป.4–ป.6)
   ให้ความร้อน / ทำให้เย็น แล้วดูอุณหภูมิ กราฟ และชื่อกระบวนการ: หลอมเหลว แข็งตัว กลายเป็นไอ ควบแน่น */
App.sim({
  id:'phase-change',title:'การเปลี่ยนสถานะของน้ำ',short:'หลอมเหลว ↔ ควบแน่น',subject:'วิทยาศาสตร์และเทคโนโลยี',unit:'บทที่ 6 วัสดุและสสาร',grade:'ป.4–ป.6',color:'#ff6b4a',
  desc:'ให้ความร้อนกับน้ำแข็งจนเป็นไอน้ำ แล้วทำให้เย็นกลับ ดูเทอร์โมมิเตอร์ กราฟอุณหภูมิ และชื่อการเปลี่ยนสถานะแต่ละช่วง',
  goal:'บอกชื่อการเปลี่ยนสถานะ และอธิบายว่าการเพิ่มหรือลดความร้อนทำให้สสารเปลี่ยนสถานะ',
  mount(view,ctl,A){
    const {g,W,H}=A.canvas(view,640,420);
    // พลังงาน E → อุณหภูมิ: น้ำแข็ง -20→0 | หลอมเหลว (0°C) | น้ำ 0→100 | เดือด/กลายเป็นไอ (100°C) | ไอน้ำ 100→120
    const S={E:0,mode:0,hist:[],raf:0,last:performance.now(),t:0,P:[]};
    const temp=E=>E<20?-20+E:E<100?0:E<200?E-100:E<300?100:100+(E-300);
    const frac=E=>E<20?[1,0,0]:E<100?[1-(E-20)/80,(E-20)/80,0]:E<200?[0,1,0]:E<300?[0,1-(E-200)/100,(E-200)/100]:[0,0,1];
    for(let i=0;i<36;i++)S.P.push({x:Math.random(),y:Math.random(),vx:0,vy:0,hx:(i%6)/6+0.08,hy:Math.floor(i/6)/6+0.08});
    const proc=()=>{const E=S.E,m=S.mode;if(E>20&&E<100&&m!==0)return m>0?'กำลังหลอมเหลว (ของแข็ง → ของเหลว)':'กำลังแข็งตัว (ของเหลว → ของแข็ง)';
      if(E>200&&E<300&&m!==0)return m>0?'กำลังกลายเป็นไอ (ของเหลว → แก๊ส)':'กำลังควบแน่น (แก๊ส → ของเหลว)';
      const f=frac(E);return f[0]===1?'น้ำแข็ง (ของแข็ง)':f[2]===1?'ไอน้ำ (แก๊ส)':'น้ำ (ของเหลว)'};
    const draw=now=>{const dt=Math.min(.05,(now-S.last)/1000);S.last=now;
      if(S.mode){S.E=Math.max(0,Math.min(320,S.E+S.mode*dt*30));S.t+=dt;if(!S.hist.length||S.t-S.hist[S.hist.length-1][0]>0.15){S.hist.push([S.t,temp(S.E)]);if(S.hist.length>240)S.hist.shift()}}
      const T=temp(S.E),f=frac(S.E),ink=A.css('--ink'),mute=A.css('--mute');
      g.clearRect(0,0,W,H);
      // บีกเกอร์ + อนุภาค
      const bx=30,by=60,bw=200,bh=240;g.strokeStyle=ink;g.lineWidth=3;g.beginPath();g.moveTo(bx,by);g.lineTo(bx,by+bh);g.lineTo(bx+bw,by+bh);g.lineTo(bx+bw,by);g.stroke();
      const nS=Math.round(36*f[0]),nG=Math.round(36*f[2]);
      S.P.forEach((p,i)=>{let st=i<nS?0:i>=36-nG?2:1;
        if(st===0){p.x=p.hx+Math.sin(now/60+i)*0.006;p.y=0.6+p.hy*0.38+Math.cos(now/70+i)*0.006}
        else{const sp=st===2?0.012:0.004;p.vx+=(Math.random()-.5)*sp;p.vy+=(Math.random()-.5)*sp+(st===1?0.0015:0);p.vx*=0.96;p.vy*=0.96;p.x+=p.vx;p.y+=p.vy;
          const top=st===1?0.55:0.02;if(p.x<0.04){p.x=0.04;p.vx=Math.abs(p.vx)}if(p.x>0.96){p.x=0.96;p.vx=-Math.abs(p.vx)}if(p.y<top){p.y=top;p.vy=Math.abs(p.vy)}if(p.y>0.97){p.y=0.97;p.vy=-Math.abs(p.vy)}}
        g.fillStyle=['#4aa3ff','#00b3a4','#ff8a6e'][st];g.beginPath();g.arc(bx+p.x*bw,by+p.y*bh,st===2?6:8,0,7);g.fill()});
      // เปลวไฟ / น้ำแข็ง
      if(S.mode>0){g.fillStyle='#ff6b4a';for(let i=0;i<5;i++){const fx=bx+30+i*36,fh=18+Math.sin(now/90+i)*6;g.beginPath();g.moveTo(fx-10,by+bh+32);g.quadraticCurveTo(fx,by+bh+32-fh*2,fx+10,by+bh+32);g.fill()}}
      if(S.mode<0){g.fillStyle='#8fd6ea';g.font='14px Anuphan';g.fillText('❄ ทำให้เย็น',bx+60,by+bh+30)}
      // เทอร์โมมิเตอร์
      const tx=265,ty=60,th=240,fr=(T+20)/140;g.fillStyle='#eee';g.fillRect(tx,ty,16,th);g.fillStyle='#e5383b';g.fillRect(tx+3,ty+th-fr*th,10,fr*th);g.beginPath();g.arc(tx+8,ty+th+12,14,0,7);g.fill();
      g.fillStyle=ink;g.font='600 22px Prompt, sans-serif';g.textAlign='left';g.fillText(T.toFixed(0)+' °C',tx-6,ty-18);
      [[0,'0'],[100,'100']].forEach(([v,l])=>{const yy=ty+th-((v+20)/140)*th;g.fillStyle=mute;g.font='12px Anuphan';g.fillText(l,tx+22,yy+4);g.fillRect(tx+16,yy,5,1.5)});
      // กราฟอุณหภูมิ-เวลา
      const gx=340,gy=60,gw=280,gh=240;g.strokeStyle=mute;g.lineWidth=1;g.strokeRect(gx,gy,gw,gh);
      const Y=v=>gy+gh-((v+20)/140)*gh;[[0,'0 °C จุดหลอมเหลว'],[100,'100 °C จุดเดือด']].forEach(([v,l])=>{g.setLineDash([4,4]);g.beginPath();g.moveTo(gx,Y(v));g.lineTo(gx+gw,Y(v));g.stroke();g.setLineDash([]);g.fillStyle=mute;g.font='12px Anuphan';g.fillText(l,gx+6,Y(v)-5)});
      if(S.hist.length>1){const t0=S.hist[0][0],span=Math.max(10,S.hist[S.hist.length-1][0]-t0);g.strokeStyle='#e5383b';g.lineWidth=3;g.beginPath();S.hist.forEach(([t,v],i)=>{const xx=gx+((t-t0)/span)*gw;i?g.lineTo(xx,Y(v)):g.moveTo(xx,Y(v))});g.stroke()}
      g.fillStyle=mute;g.font='13px Anuphan';g.fillText('อุณหภูมิ',gx,gy-8);g.fillText('เวลา →',gx+gw-46,gy+gh+18);
      g.fillStyle=ink;g.font='600 18px Prompt, sans-serif';g.textAlign='center';g.fillText(proc(),W/2,H-16);g.textAlign='left';
      out.innerHTML=`<b>${proc()}</b>อุณหภูมิ ${T.toFixed(1)} °C · น้ำแข็ง ${Math.round(f[0]*100)}% · น้ำ ${Math.round(f[1]*100)}% · ไอน้ำ ${Math.round(f[2]*100)}%`;
      S.raf=requestAnimationFrame(draw)};
    const row=A.ctl.row(ctl);
    const set=m=>{S.mode=m;bh.classList.toggle('coral',m>0);bc.classList.toggle('coral',m<0)};
    const bh=A.ctl.button(row,'🔥 ให้ความร้อน',()=>set(S.mode>0?0:1),'btn sm');
    const bc=A.ctl.button(row,'ทำให้เย็น',()=>set(S.mode<0?0:-1),'btn sm');
    A.ctl.button(row,'เริ่มใหม่ (น้ำแข็ง)',()=>{set(0);S.E=0;S.hist=[];S.t=0});
    const out=A.ctl.readout(ctl);
    const L=document.createElement('div');L.className='readout snote';L.innerHTML=`<small><b style="font-size:16px">จำง่าย ๆ</b><br>• หลอมเหลว: ของแข็ง → ของเหลว (ได้รับความร้อน)<br>• แข็งตัว: ของเหลว → ของแข็ง (คายความร้อน)<br>• กลายเป็นไอ: ของเหลว → แก๊ส (ได้รับความร้อน)<br>• ควบแน่น: แก๊ส → ของเหลว (คายความร้อน) เช่น หยดน้ำเกาะข้างแก้วน้ำเย็น</small>`;ctl.appendChild(L);
    A.ctl.tip(ctl,'สังเกตกราฟ: ระหว่างน้ำแข็งละลายและน้ำเดือด อุณหภูมิค้างที่ 0 °C และ 100 °C เพราะความร้อนถูกใช้ไปกับการเปลี่ยนสถานะ');
    S.raf=requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(S.raf);
  }
});
