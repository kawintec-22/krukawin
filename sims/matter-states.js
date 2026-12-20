/* แบบจำลอง: สถานะของสสาร (บทที่ 6 วัสดุและสสาร ป.4–ป.6)
   ดูการเรียงตัวและการเคลื่อนที่ของอนุภาคในของแข็ง ของเหลว แก๊ส และลองเปลี่ยนภาชนะ */
App.sim({
  id:'matter-states',title:'สถานะของสสาร',short:'แข็ง · เหลว · แก๊ส',subject:'วิทยาศาสตร์และเทคโนโลยี',unit:'บทที่ 6 วัสดุและสสาร',grade:'ป.4–ป.6',color:'#2d4bff',
  desc:'ส่องดูอนุภาคของของแข็ง ของเหลว และแก๊ส เปลี่ยนรูปร่างภาชนะแล้วสังเกตว่ารูปร่างและปริมาตรเปลี่ยนไปไหม',
  goal:'เปรียบเทียบรูปร่าง ปริมาตร และการจัดเรียงอนุภาคของสสารทั้ง 3 สถานะ',
  mount(view,ctl,A){
    const {g,W,H}=A.canvas(view,600,420);
    const S={state:'solid',box:'square',P:[],raf:0};
    const BOX={square:[170,90,260,260],tall:[230,40,140,330],wide:[90,230,420,140]};
    const N=48,R=9;
    const make=()=>{S.P=[];const [x,y,w,h]=BOX[S.box];
      if(S.state==='solid'){const cols=8,rows=6,sx=x+w/2-cols*R,sy=y+h-rows*2*R-6; // ก้อนแข็งวางก้นภาชนะ คงรูปเดิม
        for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)S.P.push({hx:sx+R+c*2*R,hy:sy+R+r*2*R,x:0,y:0,vx:0,vy:0})}
      else for(let i=0;i<N;i++)S.P.push({x:x+R+Math.random()*(w-2*R),y:(S.state==='gas'?y+R+Math.random()*(h-2*R):y+h-R-Math.random()*Math.min(h-2*R,(N*4*R*R)/w)),vx:(Math.random()-.5)*(S.state==='gas'?6:1.4),vy:(Math.random()-.5)*(S.state==='gas'?6:1.4)})};
    const col={solid:'#2d4bff',liquid:'#00b3a4',gas:'#ff6b4a'};
    const step=()=>{const [x,y,w,h]=BOX[S.box],t=performance.now()/1000;
      g.clearRect(0,0,W,H);
      g.fillStyle='rgba(45,75,255,.06)';g.strokeStyle=A.css('--ink');g.lineWidth=3;g.beginPath();g.rect(x,y,w,h);g.fill();
      g.beginPath();g.moveTo(x,y);g.lineTo(x,y+h);g.lineTo(x+w,y+h);g.lineTo(x+w,y);g.stroke();
      if(S.state==='gas'){g.strokeStyle=A.css('--ink');g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.stroke()}  // แก๊สต้องปิดฝา
      if(S.state==='liquid'){const area=N*4*R*R*1.1,lvl=Math.min(h,area/w);g.fillStyle='rgba(0,179,164,.18)';g.fillRect(x+2,y+h-lvl,w-4,lvl)}
      g.fillStyle=col[S.state];
      for(const p of S.P){
        if(S.state==='solid'){p.x=p.hx+Math.sin(t*14+p.hx)*1.6;p.y=p.hy+Math.cos(t*13+p.hy)*1.6}
        else{const lvl=S.state==='liquid'?Math.min(h,N*4*R*R*1.1/w):h;
          if(S.state==='liquid')p.vy+=0.08;p.x+=p.vx;p.y+=p.vy;
          const top=y+h-lvl+R;
          if(p.x<x+R){p.x=x+R;p.vx=Math.abs(p.vx)}if(p.x>x+w-R){p.x=x+w-R;p.vx=-Math.abs(p.vx)}
          if(p.y>y+h-R){p.y=y+h-R;p.vy=-Math.abs(p.vy)*(S.state==='liquid'?0.5:1)}
          if(p.y<top){p.y=top;p.vy=Math.abs(p.vy)*(S.state==='liquid'?0.3:1)}
          if(S.state==='liquid'){p.vx+=(Math.random()-.5)*.35;p.vx*=.98;p.vy+=(Math.random()-.5)*.3}}
        g.beginPath();g.arc(p.x,p.y,R-1,0,7);g.fill()}
      g.fillStyle=A.css('--mute');g.font='15px Anuphan, sans-serif';g.textAlign='center';
      g.fillText({solid:'ของแข็ง: อนุภาคอยู่ชิดกันมาก เรียงเป็นระเบียบ สั่นอยู่กับที่',liquid:'ของเหลว: อนุภาคอยู่ใกล้กัน เคลื่อนที่ไถลผ่านกันได้',gas:'แก๊ส: อนุภาคอยู่ห่างกันมาก เคลื่อนที่เร็วทุกทิศทาง'}[S.state],W/2,H-14);
      S.raf=requestAnimationFrame(step)};
    const out=A.ctl.readout(ctl);
    const info=()=>{const T={solid:['คงที่ (ไม่เปลี่ยนตามภาชนะ)','คงที่','มากที่สุด'],liquid:['เปลี่ยนตามภาชนะ','คงที่','ปานกลาง'],gas:['เปลี่ยนตามภาชนะ','เปลี่ยน (ฟุ้งเต็มภาชนะ)','น้อยที่สุด']}[S.state];
      out.innerHTML=`<b>${{solid:'ของแข็ง',liquid:'ของเหลว',gas:'แก๊ส'}[S.state]}</b>รูปร่าง: ${T[0]}<br>ปริมาตร: ${T[1]}<br>แรงยึดเหนี่ยวระหว่างอนุภาค: ${T[2]}<br><small class="muted">ตัวอย่าง: ${{solid:'น้ำแข็ง ไม้ ก้อนหิน เหรียญ',liquid:'น้ำ น้ำมัน นม น้ำผลไม้',gas:'อากาศ ไอน้ำ แก๊สในลูกโป่ง'}[S.state]}</small>`};
    A.ctl.seg(ctl,'สถานะ',[['solid','ของแข็ง'],['liquid','ของเหลว'],['gas','แก๊ส']],'solid',v=>{S.state=v;make();info()});
    A.ctl.seg(ctl,'เปลี่ยนภาชนะ',[['square','สี่เหลี่ยม'],['tall','สูงแคบ'],['wide','กว้างเตี้ย']],'square',v=>{S.box=v;make()});
    ctl.appendChild(out);
    A.ctl.tip(ctl,'ลองเปลี่ยนภาชนะทีละสถานะ: ของแข็งยังเป็นก้อนเดิม ของเหลวไหลเปลี่ยนรูปตามภาชนะแต่ระดับเท่าเดิม (ปริมาตรคงที่) ส่วนแก๊สฟุ้งเต็มภาชนะเสมอ');
    make();info();S.raf=requestAnimationFrame(step);
    return ()=>cancelAnimationFrame(S.raf);
  }
});
