/* แบบจำลอง: การเปลี่ยนแปลงของสาร (บทที่ 6 วัสดุและสสาร ป.4–ป.6)
   เกมจัดกลุ่ม: ผันกลับได้ / ผันกลับไม่ได้ พร้อมคำอธิบาย และสังเกตสัญญาณการเปลี่ยนแปลงทางเคมี */
App.sim({
  id:'matter-changes',title:'การเปลี่ยนแปลงของสาร',short:'ผันกลับได้ ไหม?',subject:'วิทยาศาสตร์และเทคโนโลยี',unit:'บทที่ 6 วัสดุและสสาร',grade:'ป.4–ป.6',color:'#e0457b',
  desc:'เกมจัดกลุ่มเหตุการณ์ในชีวิตประจำวัน ว่าเป็นการเปลี่ยนแปลงที่ผันกลับได้หรือผันกลับไม่ได้ และเกิดสารใหม่ (เปลี่ยนแปลงทางเคมี) หรือไม่',
  goal:'จำแนกการเปลี่ยนแปลงที่ผันกลับได้และผันกลับไม่ได้ และบอกหลักฐานของการเปลี่ยนแปลงทางเคมี',
  mount(view,ctl,A){
    if(!document.getElementById('st-mc')){const st=document.createElement('style');st.id='st-mc';st.textContent=`
      .mc{width:100%;display:grid;gap:14px;justify-items:center}.mccard{width:min(420px,100%);background:#fff;color:#0f1222;border-radius:22px;padding:22px;text-align:center;box-shadow:0 14px 34px rgba(0,0,0,.15);animation:pop .35s}
      .mccard .em{font-size:54px;line-height:1}.mccard h3{font-size:24px;margin:8px 0 4px}.mcbtn{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
      .mcbtn button{min-height:54px;padding:0 20px;border-radius:16px;border:0;font:inherit;font-weight:700;font-size:17px;cursor:pointer;color:#fff}.mcbtn .rv1{background:#00a88f}.mcbtn .rv0{background:#e0457b}
      .mcres{width:min(520px,100%);border-radius:16px;padding:14px 16px}.mcres.ok{background:#e6f7f4;color:#00664f}.mcres.no{background:#fdeaea;color:#a02a2a}.mcres p{margin:6px 0 0;color:#333}
      .mcsign{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:8px}.mcsign span{background:#fff2e0;color:#b35c00;font-size:13px;font-weight:600;padding:3px 10px;border-radius:999px}`;document.head.appendChild(st)}
    // [ชื่อ, สัญลักษณ์, ผันกลับได้?, เกิดสารใหม่(เคมี)?, สัญญาณ, คำอธิบาย]
    const ITEMS=[
      ['น้ำแข็งละลายเป็นน้ำ','🧊',1,0,[],'นำน้ำไปแช่ช่องแข็งก็กลับเป็นน้ำแข็งได้ เปลี่ยนแค่สถานะ ไม่เกิดสารใหม่'],
      ['เผากระดาษ','🔥',0,1,['เกิดแสง','เกิดความร้อน','เกิดควันและเถ้า'],'กระดาษกลายเป็นเถ้าและควัน ทำให้กลับเป็นกระดาษไม่ได้ เกิดสารใหม่'],
      ['ตะปูเหล็กเป็นสนิม','🔩',0,1,['สีเปลี่ยนเป็นน้ำตาลแดง'],'เหล็กทำปฏิกิริยากับน้ำและอากาศเกิดสนิมซึ่งเป็นสารใหม่'],
      ['ละลายน้ำตาลในน้ำ','🥄',1,0,[],'ระเหยน้ำออกจะได้น้ำตาลกลับคืน ไม่เกิดสารใหม่'],
      ['ทอดไข่','🍳',0,1,['สีเปลี่ยน','เนื้อสัมผัสเปลี่ยน'],'ไข่ขาวใสกลายเป็นสีขาวขุ่นและแข็ง ทำให้กลับเป็นไข่ดิบไม่ได้'],
      ['ปั้นดินน้ำมันเป็นรูปสัตว์','🦕',1,0,[],'ปั้นกลับเป็นก้อนเดิมได้ เปลี่ยนแค่รูปร่าง'],
      ['เทียนไขหลอมเหลว','🕯️',1,0,[],'ไขที่หลอมเหลวเมื่อเย็นลงจะแข็งตัวกลับได้ เปลี่ยนแค่สถานะ'],
      ['นมบูด','🥛',0,1,['กลิ่นเปลี่ยน','รสเปลี่ยน','จับตัวเป็นก้อน'],'จุลินทรีย์ทำให้เกิดสารใหม่ มีกลิ่นเปรี้ยว ทำให้กลับเป็นนมสดไม่ได้'],
      ['ตัดกระดาษเป็นชิ้นเล็ก ๆ','✂️',1,0,[],'ยังเป็นกระดาษเหมือนเดิม เปลี่ยนแค่รูปร่างและขนาด ไม่เกิดสารใหม่ (ถือเป็นการเปลี่ยนแปลงทางกายภาพ)'],
      ['กล้วยสุกงอม','🍌',0,1,['สีเปลี่ยน','กลิ่นเปลี่ยน','รสหวานขึ้น'],'แป้งในกล้วยเปลี่ยนเป็นน้ำตาล เกิดสารใหม่ ทำให้กลับเป็นกล้วยดิบไม่ได้'],
      ['หยดน้ำเกาะข้างแก้วน้ำเย็น','🥤',1,0,[],'ไอน้ำในอากาศควบแน่นเป็นหยดน้ำ ระเหยกลับเป็นไอได้'],
      ['ผสมเบกกิ้งโซดากับน้ำส้มสายชู','🫧',0,1,['เกิดฟองแก๊ส'],'เกิดแก๊สคาร์บอนไดออกไซด์ซึ่งเป็นสารใหม่ (ฟองฟู่)'],
      ['ตากผ้าเปียกจนแห้ง','👕',1,0,[],'น้ำในผ้าระเหยเป็นไอ ผ้าเปียกน้ำได้อีก ไม่เกิดสารใหม่'],
      ['ต้มไข่จนสุก','🥚',0,1,['เนื้อสัมผัสเปลี่ยน'],'โปรตีนในไข่เปลี่ยนแปลงถาวร ทำให้กลับเป็นไข่ดิบไม่ได้']];
    const S={order:[],i:0,score:0,answered:false};
    const box=document.createElement('div');box.className='mc';view.appendChild(box);
    const out=A.ctl.readout(ctl);
    const shuffle=()=>{S.order=ITEMS.map((_,i)=>i).sort(()=>Math.random()-.5);S.i=0;S.score=0;S.answered=false};
    const draw=(res)=>{
      if(S.i>=S.order.length){box.innerHTML=`<div class="mccard"><div class="em">🏆</div><h3>ได้ ${S.score} จาก ${ITEMS.length} คะแนน</h3><p>${S.score>=12?'ยอดเยี่ยมมาก!':S.score>=9?'เก่งมาก ลองอีกรอบให้เต็ม!':'ลองทบทวนคำอธิบายแล้วเล่นใหม่อีกรอบนะ'}</p><div class="mcbtn"><button class="rv1" data-again>เล่นอีกครั้ง</button></div></div>`;if(S.score>=12)A.fx.confetti();return}
      const it=ITEMS[S.order[S.i]];
      box.innerHTML=`<div class="mccard"><div class="em">${it[1]}</div><h3>${it[0]}</h3><p class="muted" style="color:#555">ข้อ ${S.i+1} / ${ITEMS.length}</p></div>
        ${res?`<div class="mcres ${res.ok?'ok':'no'}"><b>${res.ok?'ถูกต้อง!':'ยังไม่ถูก'} — ${it[2]?'ผันกลับได้':'ผันกลับไม่ได้'}${it[3]?' · เกิดสารใหม่ (เปลี่ยนแปลงทางเคมี)':' · ไม่เกิดสารใหม่'}</b><p>${it[5]}</p>${it[4].length?`<div class="mcsign">${it[4].map(x=>`<span>หลักฐาน: ${x}</span>`).join('')}</div>`:''}</div><div class="mcbtn"><button class="rv1" data-next>ข้อต่อไป →</button></div>`
          :`<div class="mcbtn"><button class="rv1" data-a="1">↺ ผันกลับได้</button><button class="rv0" data-a="0">✕ ผันกลับไม่ได้</button></div>`}`;
      out.innerHTML=`<b>คะแนน ${S.score} / ${S.i+(res?1:0)}</b>อ่านเหตุการณ์ แล้วเลือกว่าทำให้กลับเป็นแบบเดิมได้หรือไม่`;
    };
    box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.a!==undefined&&!S.answered){S.answered=true;const it=ITEMS[S.order[S.i]],ok=+b.dataset.a===it[2];if(ok)S.score++;draw({ok})}
      else if(b.dataset.next!==undefined){S.i++;S.answered=false;draw()}
      else if(b.dataset.again!==undefined){shuffle();draw()}});
    ctl.appendChild(out);
    const L=document.createElement('div');L.className='readout snote';L.innerHTML='<small><b style="font-size:16px">หลักการ</b><br>• <b>ผันกลับได้</b>: ทำให้กลับสู่สภาพเดิมได้ มักเปลี่ยนแค่รูปร่างหรือสถานะ ไม่เกิดสารใหม่<br>• <b>ผันกลับไม่ได้</b>: ทำให้กลับเป็นแบบเดิมไม่ได้ มักเกิดสารใหม่ = <b>การเปลี่ยนแปลงทางเคมี</b><br>• <b>หลักฐานว่าเกิดสารใหม่</b>: สีเปลี่ยน กลิ่นเปลี่ยน เกิดฟองแก๊ส เกิดตะกอน มีแสงหรือความร้อน</small>';ctl.appendChild(L);
    A.ctl.button(A.ctl.row(ctl),'สลับข้อใหม่',()=>{shuffle();draw()});
    shuffle();draw();
  }
});
