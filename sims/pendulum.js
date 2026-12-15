/* แบบจำลอง: ลูกตุ้มนาฬิกา (วิทยาศาสตร์ ม.1–ม.5) */
App.sim({
  id:'pendulum',title:'ลูกตุ้มนาฬิกา',short:'T = 2π√(L/g)',subject:'วิทยาศาสตร์และเทคโนโลยี',grade:'ม.1–ม.5',color:'#00a88f',
  desc:'ปรับความยาวเชือก มุมปล่อย และแรงโน้มถ่วงของดาวต่าง ๆ แล้วจับเวลาการแกว่ง',
  goal:'ค้นพบว่าคาบการแกว่งขึ้นกับความยาวเชือกและแรงโน้มถ่วง แต่แทบไม่ขึ้นกับมุมปล่อยเมื่อมุมเล็ก',
  mount(view,ctl,A){
    const {g,W,H}=A.canvas(view,640,440);
    const s={L:1,G:9.8,a0:20,damp:false,th:0,w:0,t:0,swings:0,last:0,run:true};
    const reset=()=>{s.th=s.a0*Math.PI/180;s.w=0;s.t=0;s.swings=0;s.last=Math.sign(s.th);trail.length=0};
    const trail=[];const out=A.ctl.readout(ctl);
    const ink=A.css('--ink'),mute=A.css('--mute');
    let raf=0,prev=performance.now();
    const step=dt=>{const n=8,h=dt/n;for(let i=0;i<n;i++){const acc=-(s.G/s.L)*Math.sin(s.th)-(s.damp?0.25*s.w:0);s.w+=acc*h;s.th+=s.w*h}
      s.t+=dt;const sg=Math.sign(s.th);if(sg&&sg!==s.last){s.swings+=.5;s.last=sg}};
    const draw=()=>{
      g.clearRect(0,0,W,H);
      const px=W/2,py=40,scale=Math.min(150,330/Math.max(s.L,.2)),len=s.L*scale,bx=px+len*Math.sin(s.th),by=py+len*Math.cos(s.th);
      g.strokeStyle=mute;g.globalAlpha=.35;g.setLineDash([4,6]);g.beginPath();g.moveTo(px,py);g.lineTo(px,py+len+30);g.stroke();g.setLineDash([]);
      const a=s.a0*Math.PI/180;g.beginPath();g.arc(px,py,len,Math.PI/2-a,Math.PI/2+a);g.stroke();g.globalAlpha=1;
      trail.push([bx,by]);if(trail.length>40)trail.shift();
      trail.forEach(([x,y],i)=>{g.fillStyle=`rgba(0,168,143,${i/80})`;g.beginPath();g.arc(x,y,6,0,7);g.fill()});
      g.fillStyle='#0f1222';g.fillRect(px-70,py-12,140,12);
      g.strokeStyle=ink;g.lineWidth=2.5;g.beginPath();g.moveTo(px,py);g.lineTo(bx,by);g.stroke();
      const grd=g.createRadialGradient(bx-6,by-6,2,bx,by,22);grd.addColorStop(0,'#7ff2e2');grd.addColorStop(1,'#00a88f');
      g.fillStyle=grd;g.beginPath();g.arc(bx,by,20,0,7);g.fill();
      g.fillStyle=ink;g.font='600 15px Prompt, sans-serif';g.fillText(`มุม ${(s.th*180/Math.PI).toFixed(1)}°`,16,H-18);
      g.fillText(`L = ${s.L.toFixed(2)} m`,16,H-40);
    };
    const T=()=>2*Math.PI*Math.sqrt(s.L/s.G);
    const info=()=>{out.innerHTML=`<b>คาบ ≈ ${T().toFixed(2)} วินาที</b>จับเวลาได้ ${s.t.toFixed(1)} วินาที · แกว่งครบ ${Math.floor(s.swings)} รอบ${s.swings>=1?`<br><small class="muted">เฉลี่ยรอบละ ${(s.t/Math.max(1,Math.floor(s.swings))).toFixed(2)} วินาที</small>`:''}`};
    const loop=t=>{const dt=Math.min(.05,(t-prev)/1000);prev=t;if(s.run)step(dt);draw();if(s.run)info();raf=requestAnimationFrame(loop)};
    A.ctl.range(ctl,{label:'ความยาวเชือก',min:.2,max:2.5,step:.05,value:s.L,fmt:v=>v.toFixed(2)+' m'},v=>{s.L=v;reset()});
    A.ctl.range(ctl,{label:'มุมปล่อย',min:5,max:80,value:s.a0,unit:'°'},v=>{s.a0=v;reset()});
    A.ctl.seg(ctl,'แรงโน้มถ่วง',[['9.8','โลก'],['1.62','ดวงจันทร์'],['3.71','ดาวอังคาร'],['24.79','ดาวพฤหัส']],'9.8',v=>{s.G=+v;reset()});
    const row=A.ctl.row(ctl);
    const pb=A.ctl.button(row,'หยุด',()=>{s.run=!s.run;pb.textContent=s.run?'หยุด':'เล่นต่อ'},'btn sm');
    A.ctl.button(row,'เริ่มใหม่',reset);
    A.ctl.button(row,'แรงต้านอากาศ: ปิด',e=>{s.damp=!s.damp;e.target.textContent='แรงต้านอากาศ: '+(s.damp?'เปิด':'ปิด')});
    ctl.appendChild(out);
    A.ctl.tip(ctl,'ลองเปลี่ยนมุมปล่อยโดยไม่เปลี่ยนความยาว คาบเปลี่ยนไหม? แล้วถ้าไปแกว่งบนดวงจันทร์ล่ะ?');
    reset();info();raf=requestAnimationFrame(loop);
    return ()=>cancelAnimationFrame(raf);
  }
});
