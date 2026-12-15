/* แบบจำลอง: ข้างขึ้นข้างแรม (วิทยาศาสตร์ ป.4–ม.3) */
App.sim({
  id:'moon-phases',title:'ข้างขึ้นข้างแรม',short:'ขึ้น 15 ค่ำ',subject:'วิทยาศาสตร์และเทคโนโลยี',grade:'ป.4–ม.3',color:'#7b4dff',
  desc:'เลื่อนวันในเดือนจันทรคติ ดูตำแหน่งดวงจันทร์รอบโลกและรูปร่างที่เรามองเห็นจากโลก',
  goal:'อธิบายได้ว่าข้างขึ้นข้างแรมเกิดจากตำแหน่งของดวงจันทร์ที่โคจรรอบโลก ไม่ใช่เงาของโลก',
  mount(view,ctl,A){
    const NS='http://www.w3.org/2000/svg',P=29.53,s={d:7.4,play:false};
    const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 660 380');view.appendChild(svg);
    const out=A.ctl.readout(ctl);let raf=0,prev=0;
    const moonShape=(cx,cy,r,ph)=>{
      const c=Math.cos(ph),rx=Math.abs(c)*r,wax=ph<=Math.PI;
      let d;if(wax)d=`M${cx} ${cy-r}A${r} ${r} 0 0 1 ${cx} ${cy+r}A${rx} ${r} 0 0 ${c>0?0:1} ${cx} ${cy-r}Z`;
      else d=`M${cx} ${cy-r}A${r} ${r} 0 0 0 ${cx} ${cy+r}A${rx} ${r} 0 0 ${c>0?1:0} ${cx} ${cy-r}Z`;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2a2f52"/><path d="${d}" fill="#fdf6d8"/>`};
    const name=d=>{const f=d/P;if(f<.03||f>.97)return'เดือนดับ';if(f<.22)return'ข้างขึ้น (เสี้ยว)';if(f<.28)return'ข้างขึ้น (ครึ่งดวง)';if(f<.47)return'ข้างขึ้น (ค่อนดวง)';if(f<.53)return'เดือนเพ็ญ';if(f<.72)return'ข้างแรม (ค่อนดวง)';if(f<.78)return'ข้างแรม (ครึ่งดวง)';return'ข้างแรม (เสี้ยว)'};
    const thai=d=>{const day=Math.min(15,Math.max(1,Math.ceil((d%(P/2))/(P/2)*15)));return (d<P/2?'ขึ้น ':'แรม ')+day+' ค่ำ'};
    const draw=()=>{
      const ph=2*Math.PI*s.d/P,ex=200,ey=190,R=130,a=Math.PI+ph,mx=ex+R*Math.cos(a),my=ey-R*Math.sin(a);
      let g=`<rect width="660" height="380" fill="#0b0d18" rx="14"/>`;
      for(let i=0;i<40;i++)g+=`<circle cx="${(i*97)%660}" cy="${(i*53)%380}" r="${i%3?0.8:1.4}" fill="#fff" opacity=".6"/>`;
      for(let i=0;i<7;i++)g+=`<line x1="4" y1="${40+i*50}" x2="60" y2="${40+i*50}" stroke="#ffb020" stroke-width="3" opacity=".7"/><path d="M60 ${34+i*50}l10 6-10 6" fill="#ffb020" opacity=".7"/>`;
      g+=`<text x="12" y="22" fill="#ffb020" font-family="Prompt" font-size="14">แสงจากดวงอาทิตย์</text>`;
      g+=`<circle cx="${ex}" cy="${ey}" r="${R}" fill="none" stroke="#596080" stroke-dasharray="4 6"/>`;
      g+=`<circle cx="${ex}" cy="${ey}" r="30" fill="#2d6cff"/><path d="M${ex} ${ey-30}a30 30 0 0 1 0 60z" fill="#0b1640" opacity=".7"/><text x="${ex}" y="${ey+52}" text-anchor="middle" fill="#cdd3f5" font-family="Prompt" font-size="14">โลก</text>`;
      g+=`<circle cx="${mx}" cy="${my}" r="14" fill="#fdf6d8"/><path d="M${mx} ${my-14}a14 14 0 0 1 0 28z" fill="#2a2f52"/>`;
      g+=`<line x1="${ex}" y1="${ey}" x2="${mx}" y2="${my}" stroke="#d4ff3a" stroke-width="1.5" stroke-dasharray="3 4" opacity=".7"/>`;
      g+=`<text x="510" y="40" text-anchor="middle" fill="#cdd3f5" font-family="Prompt" font-size="15">ที่เรามองเห็นจากโลก</text>`+moonShape(510,180,95,ph);
      g+=`<text x="510" y="320" text-anchor="middle" fill="#d4ff3a" font-family="Prompt" font-weight="600" font-size="24">${thai(s.d)}</text>`;
      svg.innerHTML=g;
      const lit=(1-Math.cos(ph))/2*100;
      out.innerHTML=`<b>${name(s.d)}</b>วันที่ ${s.d.toFixed(1)} ของเดือน · สว่าง ${lit.toFixed(0)}%<br><small class="muted">${thai(s.d)}</small>`;
    };
    const rd=A.ctl.range(ctl,{label:'วันในเดือนจันทรคติ',min:0,max:29.5,step:.1,value:s.d,fmt:v=>v.toFixed(1)+' วัน'},v=>{s.d=v;draw()});
    const row=A.ctl.row(ctl);
    const pb=A.ctl.button(row,'เล่นอัตโนมัติ',()=>{s.play=!s.play;pb.textContent=s.play?'หยุด':'เล่นอัตโนมัติ';if(s.play){prev=performance.now();raf=requestAnimationFrame(loop)}},'btn sm');
    [['เดือนดับ',0],['ครึ่งดวง',7.4],['เพ็ญ',14.6],['แรม 8 ค่ำ',22.1]].forEach(([t,d])=>A.ctl.button(row,t,()=>{s.d=d;rd.set(d);draw()}));
    const loop=t=>{if(!s.play)return;s.d=(s.d+(t-prev)/1000*2.5)%P;prev=t;rd.set(s.d);draw();raf=requestAnimationFrame(loop)};
    ctl.appendChild(out);
    A.ctl.tip(ctl,'ดวงจันทร์ครึ่งหนึ่งสว่างเสมอ (ด้านที่หันหาดวงอาทิตย์) ส่วนที่เราเห็นเปลี่ยนไปเพราะมุมที่มองจากโลก');
    draw();
    return ()=>{s.play=false;cancelAnimationFrame(raf)};
  }
});
