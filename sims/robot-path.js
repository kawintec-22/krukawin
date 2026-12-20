/* แบบจำลอง: สั่งหุ่นยนต์เดินหาดาว (หุ่นยนต์) — เรียงคำสั่งแล้วกดเริ่ม */
App.sim({
  id:'robot-path',title:'สั่งหุ่นยนต์เก็บดาว',short:'▲ ↻ ▲',subject:'หุ่นยนต์',grade:'ป.1–ม.3',color:'#d63384',
  desc:'เรียงคำสั่ง เดินหน้า เลี้ยวซ้าย เลี้ยวขวา แล้วกดเริ่ม ให้หุ่นยนต์เดินไปเก็บดาวโดยไม่ชนกำแพง',
  goal:'ฝึกคิดเป็นลำดับขั้นตอน (อัลกอริทึม) และหาจุดผิดในคำสั่ง (debug)',
  mount(view,ctl,A){
    const NS='http://www.w3.org/2000/svg',G=6,C=70;
    // แผนที่ด่าน: # กำแพง  R หุ่นยนต์ (หันขวา)  * ดาว
    const LEVELS=[
      ['......','......','R...*.','......','......','......'],
      ['......','.R.#..','...#..','...#*.','......','......'],
      ['*.#...','..#.#.','..#.#.','....#.','.####.','.....R'],
      ['R..#..','.#.#.#','.#...#','.####.','......','####.*']];
    const DIR=[[1,0],[0,1],[-1,0],[0,-1]];      // ขวา ลง ซ้าย ขึ้น
    const s={lv:0,prog:[],run:false,rob:null,star:null,walls:new Set(),pos:null,dir:0,step:-1,msg:''};
    const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${G*C} ${G*C}`);svg.classList.add('robo');view.appendChild(svg);
    const load=()=>{s.walls=new Set();LEVELS[s.lv].forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch==='#')s.walls.add(x+','+y);if(ch==='R')s.rob=[x,y];if(ch==='*')s.star=[x,y]}));reset()};
    const reset=()=>{s.pos=[...s.rob];s.dir=0;s.step=-1;s.run=false;s.msg='';draw()};
    const draw=()=>{
      let g='';for(let y=0;y<G;y++)for(let x=0;x<G;x++){const w=s.walls.has(x+','+y);g+=`<rect x="${x*C+2}" y="${y*C+2}" width="${C-4}" height="${C-4}" rx="10" fill="${w?'#3b3f63':(x+y)%2?'#eef1ff':'#e3e8ff'}"/>`;if(w)g+=`<path d="M${x*C+14} ${y*C+24}h42M${x*C+14} ${y*C+46}h42M${x*C+35} ${y*C+8}v16M${x*C+24} ${y*C+24}v22M${x*C+46} ${y*C+24}v22" stroke="#5a5f8a" stroke-width="3"/>`}
      const [sx,sy]=s.star;g+=`<path transform="translate(${sx*C+C/2} ${sy*C+C/2})" d="M0-24l7 14 15 2-11 11 3 16-14-8-14 8 3-16-11-11 15-2z" fill="#ffd84d" stroke="#e0a800" stroke-width="2"/>`;
      const [px,py]=s.pos,ang=s.dir*90;
      g+=`<g transform="translate(${px*C+C/2} ${py*C+C/2}) rotate(${ang})" style="transition:transform .35s"><rect x="-22" y="-20" width="44" height="40" rx="10" fill="#d63384"/><rect x="-14" y="-12" width="28" height="16" rx="5" fill="#fff"/><circle cx="-6" cy="-4" r="3.5" fill="#0f1222"/><circle cx="6" cy="-4" r="3.5" fill="#0f1222"/><path d="M22-8l10 8-10 8z" fill="#ffd84d"/><rect x="-26" y="-24" width="8" height="10" rx="3" fill="#0f1222"/><rect x="-26" y="14" width="8" height="10" rx="3" fill="#0f1222"/></g>`;
      svg.innerHTML=g;
      prog.innerHTML=s.prog.map((c,i)=>`<span class="pc${i===s.step?' now':''}">${{F:'▲ เดินหน้า',L:'↺ ซ้าย',R:'↻ ขวา'}[c]}</span>`).join('')||'<span class="muted">กดปุ่มคำสั่งด้านบนเพื่อเรียงคำสั่ง</span>';
      out.innerHTML=`<b>ด่าน ${s.lv+1} / ${LEVELS.length}</b>ใช้คำสั่ง ${s.prog.length} คำสั่ง${s.msg?`<br>${s.msg}`:''}`;
    };
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    async function run(){
      if(s.run||!s.prog.length)return;reset();s.run=true;
      for(let i=0;i<s.prog.length;i++){
        if(!svg.isConnected)return;s.step=i;const c=s.prog[i];
        if(c==='L')s.dir=(s.dir+3)%4;else if(c==='R')s.dir=(s.dir+1)%4;
        else{const nx=s.pos[0]+DIR[s.dir][0],ny=s.pos[1]+DIR[s.dir][1];
          if(nx<0||ny<0||nx>=G||ny>=G||s.walls.has(nx+','+ny)){s.msg=`<span style="color:#e5383b">ชนแล้ว! ที่คำสั่งที่ ${i+1} ลองแก้คำสั่งดู</span>`;s.run=false;draw();return}
          s.pos=[nx,ny]}
        draw();await sleep(420);
        if(s.pos[0]===s.star[0]&&s.pos[1]===s.star[1]){s.run=false;s.msg=`<span style="color:#0f9d58">เก็บดาวสำเร็จ! ใช้ ${i+1} คำสั่ง</span>`;draw();A.fx.confetti();return}
      }
      s.run=false;s.msg='<span style="color:#b35c00">คำสั่งหมดแล้ว แต่ยังไม่ถึงดาว เพิ่มคำสั่งต่อได้เลย</span>';draw();
    }
    const add=c=>{if(s.run)return;if(s.prog.length>=30){A.toast('ใช้ได้สูงสุด 30 คำสั่ง');return}s.prog.push(c);reset()};
    const r1=A.ctl.row(ctl);
    A.ctl.button(r1,'▲ เดินหน้า',()=>add('F'),'btn sm');A.ctl.button(r1,'↺ เลี้ยวซ้าย',()=>add('L'),'btn sm');A.ctl.button(r1,'↻ เลี้ยวขวา',()=>add('R'),'btn sm');
    const prog=document.createElement('div');prog.className='prog';ctl.appendChild(prog);
    const r2=A.ctl.row(ctl);
    A.ctl.button(r2,'เริ่ม ▶',run,'btn coral sm');A.ctl.button(r2,'ลบคำสั่งล่าสุด',()=>{if(!s.run){s.prog.pop();reset()}});A.ctl.button(r2,'ล้างทั้งหมด',()=>{if(!s.run){s.prog=[];reset()}});
    A.ctl.seg(ctl,'เลือกด่าน',LEVELS.map((_,i)=>[i,'ด่าน '+(i+1)]),0,v=>{if(s.run)return;s.lv=+v;s.prog=[];load()});
    const out=A.ctl.readout(ctl);
    A.ctl.tip(ctl,'หุ่นยนต์หันไปทางลูกศรสีเหลือง “เลี้ยว” คือหมุนอยู่กับที่ ไม่ได้เดิน ลองใช้คำสั่งให้น้อยที่สุด!');
    load();
    return ()=>{s.run=false};
  }
});
