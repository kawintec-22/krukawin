/* แบบจำลอง: กราฟสมการเส้นตรง y = mx + c (คณิตศาสตร์ ม.1–ม.3) */
App.sim({
  id:'linear-graph',title:'กราฟเส้นตรง y = mx + c',short:'y = mx + c',subject:'คณิตศาสตร์',grade:'ม.1–ม.3',color:'#e0457b',
  desc:'ปรับความชันและจุดตัดแกน y ดูกราฟเปลี่ยนทันที แล้วลองท้าทายตัวเองให้เส้นทับเส้นปริศนา',
  goal:'เข้าใจความหมายของความชัน (m) และจุดตัดแกน y (c)',
  mount(view,ctl,A){
    const {g,W,H}=A.canvas(view,600,520);
    const s={m:1,c:2,goal:null};
    const out=A.ctl.readout(ctl);
    const U=24,ox=W/2,oy=H/2,X=x=>ox+x*U,Y=y=>oy-y*U;
    const fmtEq=(m,c)=>`y = ${m===0?'':(m===1?'':m===-1?'-':m)+'x'}${c===0?(m===0?'0':''):(m===0?c:(c>0?' + '+c:' − '+(-c)))}`;
    const draw=()=>{
      const ink=A.css('--ink'),line=A.css('--line'),mute=A.css('--mute');
      g.clearRect(0,0,W,H);g.lineWidth=1;g.strokeStyle=line;
      for(let i=-12;i<=12;i++){g.beginPath();g.moveTo(X(i),0);g.lineTo(X(i),H);g.stroke();g.beginPath();g.moveTo(0,Y(i));g.lineTo(W,Y(i));g.stroke()}
      g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.moveTo(0,oy);g.lineTo(W,oy);g.moveTo(ox,0);g.lineTo(ox,H);g.stroke();
      g.fillStyle=mute;g.font='12px Anuphan, sans-serif';for(let i=-10;i<=10;i+=2)if(i){g.fillText(i,X(i)-4,oy+16);g.fillText(i,ox+6,Y(i)+4)}
      const L=(m,c,col,dash)=>{g.strokeStyle=col;g.lineWidth=4;g.setLineDash(dash||[]);g.beginPath();g.moveTo(X(-13),Y(m*-13+c));g.lineTo(X(13),Y(m*13+c));g.stroke();g.setLineDash([])};
      if(s.goal)L(s.goal.m,s.goal.c,'#ffb020',[10,8]);
      L(s.m,s.c,'#e0457b');
      g.fillStyle='#2d4bff';g.beginPath();g.arc(X(0),Y(s.c),7,0,7);g.fill();
      if(s.m!==0){const xi=-s.c/s.m;if(Math.abs(xi)<12){g.fillStyle='#00a88f';g.beginPath();g.arc(X(xi),Y(0),7,0,7);g.fill()}}
      g.fillStyle='#e0457b';g.beginPath();g.arc(X(1),Y(s.m+s.c),5,0,7);g.fill();
      g.strokeStyle='#e0457b';g.lineWidth=1.5;g.setLineDash([3,3]);g.beginPath();g.moveTo(X(0),Y(s.c));g.lineTo(X(1),Y(s.c));g.lineTo(X(1),Y(s.m+s.c));g.stroke();g.setLineDash([]);
      const xs=[-2,-1,0,1,2];
      out.innerHTML=`<b>${fmtEq(s.m,s.c)}</b>จุดตัดแกน y: (0, ${s.c})${s.m?` · จุดตัดแกน x: (${(+(-s.c/s.m).toFixed(2))}, 0)`:''}<br><small class="muted">x: ${xs.join(', ')} → y: ${xs.map(x=>+(s.m*x+s.c).toFixed(2)).join(', ')}</small>`;
      if(s.goal&&s.goal.m===s.m&&s.goal.c===s.c){s.goal=null;A.fx.confetti();A.toast('ทับเส้นปริศนาพอดี เยี่ยมมาก!');setTimeout(draw,50)}
    };
    const rm=A.ctl.range(ctl,{label:'ความชัน m',min:-5,max:5,step:.5,value:s.m},v=>{s.m=v;draw()});
    const rc=A.ctl.range(ctl,{label:'จุดตัดแกน y (c)',min:-8,max:8,value:s.c},v=>{s.c=v;draw()});
    const row=A.ctl.row(ctl);
    A.ctl.button(row,'ท้าทาย: หาเส้นปริศนา',()=>{let m,c;do{m=(Math.round(Math.random()*12)-6)/2;c=Math.round(Math.random()*12)-6}while(m===s.m&&c===s.c);s.goal={m,c};draw();A.toast('ปรับ m และ c ให้เส้นสีชมพูทับเส้นประสีเหลือง')},'btn sm');
    A.ctl.button(row,'รีเซ็ต',()=>{s.m=1;s.c=0;s.goal=null;rm.set(1);rc.set(0);draw()});
    ctl.appendChild(out);
    A.ctl.tip(ctl,'จุดน้ำเงินคือจุดตัดแกน y เส้นประเล็ก ๆ แสดงว่า x เพิ่ม 1 แล้ว y เปลี่ยนไปเท่ากับ m');
    draw();
  }
});
