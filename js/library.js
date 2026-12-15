/* =========================================================
   library.js — แม่แบบหน้า "คลังไฟล์" ที่มีตัวกรองแบบชิป + ช่องค้นหา
   ใช้ร่วมกันโดย ใบงาน ข้อสอบ ผลงาน งานวิจัย
   ========================================================= */
App.library=cfg=>{
  const A=App,esc=A.esc,st=cfg.state={q:'',...(cfg.state||{})};
  let root=null;
  const deco=`<div class="deco" aria-hidden="true">
    <span style="width:220px;height:220px;background:rgba(255,255,255,.1);inset-inline-end:-60px;top:-70px"></span>
    <span style="width:90px;height:90px;background:var(--lime);inset-inline-end:16%;bottom:-30px;opacity:.85"></span>
    <span style="width:26px;height:26px;background:var(--coral);inset-inline-end:30%;top:28%"></span></div>`;
  const list=()=>A.pub(cfg.coll).filter(r=>cfg.filters.every(f=>!st[f.k]||r[f.k]===st[f.k])&&A.match(r,st.q,cfg.searchKeys)).sort(cfg.sort||((a,b)=>(b.at||0)-(a.at||0)));
  const renderChips=()=>{
    const all=A.pub(cfg.coll);
    cfg.filters.forEach(f=>{
      const box=root.querySelector(`[data-f="${f.k}"]`);if(!box)return;
      const opts=(typeof f.opts==='function'?f.opts():f.opts).filter(o=>!f.onlyUsed||all.some(r=>r[f.k]===o));
      box.innerHTML=['',...opts].map(o=>{const n=o?all.filter(r=>r[f.k]===o).length:all.length;
        return `<button class="chip${st[f.k]===o?' on':''}" data-k="${f.k}" data-v="${esc(o)}"${f.color&&o?` style="--c:${f.color(o)}"`:''}>${esc(o||f.all||'ทั้งหมด')} <span class="muted" style="color:inherit;opacity:.7">${n}</span></button>`}).join('');
    });
  };
  const renderList=()=>{
    const L=list(),box=root.querySelector('[data-list]');
    root.querySelector("[data-cnt]").textContent=`พบ ${L.length} รายการ`+cfg.filters.map(f=>st[f.k]?' · '+st[f.k]:'').join('');
    box.innerHTML=L.map(cfg.item).join('')||`<div class="empty">${esc(cfg.empty||'ยังไม่มีรายการในหมวดนี้')}</div>`;
    A.fx.all(box);
  };
  return {
    label:cfg.label,nav:cfg.nav!==false,state:st,
    mount(sec){
      root=sec;
      sec.innerHTML=`<div class="band" style="--bc:${cfg.color}">${deco}<div class="wrap"><h1>${esc(cfg.title)}</h1><p>${esc(cfg.sub)}</p></div></div>
      <div class="wrap sec" style="padding-top:0">
        <div class="filters">${cfg.filters.map(f=>`<span class="lab">${esc(f.label)}</span><div class="chips" data-f="${f.k}"></div>`).join('')}
          <input class="search" type="search" data-q placeholder="${esc(cfg.ph||'ค้นหา…')}" value="${esc(st.q)}"></div>
        <p class="muted" data-cnt></p>
        <div data-list class="${cfg.view==='rows'?'rows':'grid'}"></div>
        ${cfg.footer||''}
      </div>`;
      sec.addEventListener('click',e=>{const b=e.target.closest('.chip[data-k]');if(!b)return;st[b.dataset.k]=b.dataset.v;renderChips();renderList()});
      sec.querySelector('[data-q]').addEventListener('input',e=>{st.q=e.target.value;renderList()});
    },
    update(){if(!root)return;renderChips();renderList()},
    unmount(){root=null}
  };
};
