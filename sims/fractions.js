/* แบบจำลอง: เปรียบเทียบเศษส่วน (คณิตศาสตร์ ป.3–ป.6) */
App.sim({
  id:'fractions',title:'เปรียบเทียบเศษส่วน',short:'½ ⅓ ¼',subject:'คณิตศาสตร์',grade:'ป.3–ป.6',color:'#2d4bff',
  desc:'ปรับตัวเศษและตัวส่วนของเศษส่วนสองจำนวน ดูภาพวงกลมหรือแถบ แล้วตัดสินว่าจำนวนไหนมากกว่า',
  goal:'เข้าใจว่าเศษส่วนที่ตัวส่วนต่างกันเปรียบเทียบกันได้ และหาเศษส่วนที่เท่ากันได้',
  mount(view,ctl,A){
    const NS='http://www.w3.org/2000/svg';
    const s={a:1,b:2,c:2,d:3,shape:'pie'};
    const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 640 400');view.appendChild(svg);
    const pie=(cx,cy,r,n,k,col)=>{
      if(n===1)return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${k?col:'#fff'}" stroke="#0f1222" stroke-width="3"/>`;
      let o='';for(let i=0;i<n;i++){const a0=-Math.PI/2+i*2*Math.PI/n,a1=a0+2*Math.PI/n,lg=a1-a0>Math.PI?1:0;
        o+=`<path d="M${cx} ${cy}L${cx+r*Math.cos(a0)} ${cy+r*Math.sin(a0)}A${r} ${r} 0 ${lg} 1 ${cx+r*Math.cos(a1)} ${cy+r*Math.sin(a1)}Z" fill="${i<k?col:'#fff'}" stroke="#0f1222" stroke-width="2.5"><animate attributeName="opacity" from="0" to="1" dur=".3s"/></path>`}
      return o};
    const bar=(x,y,w,h,n,k,col)=>{let o='';for(let i=0;i<n;i++)o+=`<rect x="${x+i*w/n}" y="${y}" width="${w/n}" height="${h}" fill="${i<k?col:'#fff'}" stroke="#0f1222" stroke-width="2.5"/>`;return o};
    const frac=(x,y,n,d,col)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Prompt" font-weight="700" font-size="40" fill="${col}">${n}</text><rect x="${x-26}" y="${y+10}" width="52" height="4" fill="${col}"/><text x="${x}" y="${y+54}" text-anchor="middle" font-family="Prompt" font-weight="700" font-size="40" fill="${col}">${d}</text>`;
    const out=A.ctl.readout(ctl);
    const draw=()=>{
      const v1=s.a/s.b,v2=s.c/s.d,sign=Math.abs(v1-v2)<1e-9?'=':v1>v2?'>':'<',ink=A.css('--ink');
      let g='';
      if(s.shape==='pie')g=pie(160,190,120,s.b,s.a,'#2d4bff')+pie(480,190,120,s.d,s.c,'#ff6b4a');
      else g=bar(40,90,560,70,s.b,s.a,'#2d4bff')+bar(40,220,560,70,s.d,s.c,'#ff6b4a')+`<line x1="${40+560*v1}" y1="70" x2="${40+560*v1}" y2="310" stroke="#2d4bff" stroke-width="3" stroke-dasharray="6 5"/><line x1="${40+560*v2}" y1="70" x2="${40+560*v2}" y2="310" stroke="#ff6b4a" stroke-width="3" stroke-dasharray="6 5"/>`;
      g+=s.shape==='pie'?`<text x="320" y="210" text-anchor="middle" font-family="Prompt" font-weight="700" font-size="64" fill="${ink}">${sign}</text>`+frac(160,340,s.a,s.b,'#2d4bff')+frac(480,340,s.c,s.d,'#ff6b4a'):'';
      svg.innerHTML=g;
      const eq=[];for(let m=2;m<=4;m++)eq.push(`${s.a*m}/${s.b*m}`);
      out.innerHTML=`<b>${s.a}/${s.b} ${sign} ${s.c}/${s.d}</b>${v1.toFixed(3)} เทียบกับ ${v2.toFixed(3)}<br><small class="muted">เศษส่วนที่เท่ากับ ${s.a}/${s.b}: ${eq.join(', ')}</small>`;
    };
    const clampA=()=>{if(s.a>s.b){s.a=s.b;ra.set(s.a)}if(s.c>s.d){s.c=s.d;rc.set(s.c)}};
    A.ctl.seg(ctl,'รูปแบบ',[['pie','วงกลม'],['bar','แถบ']],'pie',v=>{s.shape=v;draw()});
    const ra=A.ctl.range(ctl,{label:'ตัวเศษ (สีน้ำเงิน)',min:0,max:12,value:s.a},v=>{s.a=v;clampA();draw()});
    A.ctl.range(ctl,{label:'ตัวส่วน (สีน้ำเงิน)',min:1,max:12,value:s.b},v=>{s.b=v;clampA();draw()});
    const rc=A.ctl.range(ctl,{label:'ตัวเศษ (สีส้ม)',min:0,max:12,value:s.c},v=>{s.c=v;clampA();draw()});
    A.ctl.range(ctl,{label:'ตัวส่วน (สีส้ม)',min:1,max:12,value:s.d},v=>{s.d=v;clampA();draw()});
    ctl.appendChild(out);
    A.ctl.tip(ctl,'ลองทำให้สองข้างเท่ากัน เช่น 1/2 กับ 2/4 หรือ 3/6 แล้วสังเกตภาพ');
    draw();
  }
});
