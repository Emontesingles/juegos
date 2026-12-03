/* Marcador común (Supabase). Uso en cualquier juego:
   <script src="../assets/scores.js"></script>
   Marcador.fin('nombre-del-juego', puntos);   // pide nombre, guarda y muestra el top 10
   Marcador.top('nombre-del-juego', 10).then(filas => ...);
*/
(function(){
  const URL='https://afazjstiqcbopymtrsvt.supabase.co/rest/v1/scores';
  const KEY='sb_publishable_grY8nANvjpLiGKffKTm1KQ_aAgQ78zt';
  const H={apikey:KEY,'Content-Type':'application/json'};
  const ls={get(k){try{return localStorage.getItem(k)||''}catch(e){return''}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  const clase=()=>{const q=new URLSearchParams(location.search).get('clase');if(q){ls.set('clase',q);return q}return ls.get('clase')};

  async function top(game,n){
    const r=await fetch(URL+'?select=name,score,class_group&game=eq.'+encodeURIComponent(game)+'&order=score.desc,created_at.asc&limit='+(n||10),{headers:H});
    if(!r.ok)throw new Error('top '+r.status);return r.json();
  }
  async function guardar(game,name,score){
    const body={game:String(game).slice(0,40),name:String(name).trim().slice(0,14),score:Math.max(0,Math.min(100000,Math.round(score)))};
    const c=clase();if(c)body.class_group=c.slice(0,20);
    const r=await fetch(URL,{method:'POST',headers:{...H,Prefer:'return=minimal'},body:JSON.stringify(body)});
    if(!r.ok)throw new Error('guardar '+r.status);
  }

  function css(){
    if(document.getElementById('mc-css'))return;
    const s=document.createElement('style');s.id='mc-css';
    s.textContent='#mc-bg{position:fixed;inset:0;background:#000b;z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,sans-serif}'+
    '#mc-box{background:#fff;color:#1b2559;border-radius:18px;padding:18px;max-width:360px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 10px 40px #0008;text-align:center}'+
    '#mc-box h2{margin:0 0 4px;font-size:1.3rem}#mc-box .pt{font-size:2rem;font-weight:800;margin:2px 0 10px}'+
    '#mc-box input{width:100%;box-sizing:border-box;font-size:1.1rem;padding:10px;border:2px solid #c9d3ff;border-radius:12px;text-align:center}'+
    '#mc-box button{margin-top:10px;width:100%;padding:11px;font-size:1rem;font-weight:700;border:0;border-radius:12px;background:#3b5bdb;color:#fff;cursor:pointer}'+
    '#mc-box button.sec{background:#e7ecff;color:#3b5bdb}#mc-box ol{text-align:left;margin:10px 0 0;padding:0;list-style:none}'+
    '#mc-box li{display:flex;gap:8px;padding:6px 8px;border-radius:8px}#mc-box li:nth-child(odd){background:#f1f4ff}'+
    '#mc-box li b{width:1.6em}#mc-box li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mc-box li.me{background:#ffe9a8!important;font-weight:700}';
    document.head.appendChild(s);
  }
  function lista(rows,mine){
    const ol=document.createElement('ol');
    if(!rows.length){const p=document.createElement('p');p.textContent='Todavía no hay puntuaciones.';return p}
    rows.forEach((r,i)=>{const li=document.createElement('li');
      if(mine&&r.name===mine.name&&r.score===mine.score)li.className='me';
      const a=document.createElement('b'),b=document.createElement('span'),c=document.createElement('em');
      a.textContent=(i+1)+'.';b.textContent=r.name;c.textContent=r.score;c.style.fontStyle='normal';
      li.append(a,b,c);ol.appendChild(li)});
    return ol;
  }
  async function ranking(game,mine,box){
    const h=document.createElement('h2');h.textContent='🏆 Top 10';box.appendChild(h);
    const w=document.createElement('p');w.textContent='Cargando…';box.appendChild(w);
    try{const rows=await top(game,10);w.replaceWith(lista(rows,mine))}
    catch(e){w.textContent='No se pudo cargar el ranking.'}
  }
  function cerrar(){const e=document.getElementById('mc-bg');if(e)e.remove()}

  function fin(game,score,opts){
    opts=opts||{};css();cerrar();
    const bg=document.createElement('div');bg.id='mc-bg';
    const box=document.createElement('div');box.id='mc-box';bg.appendChild(box);document.body.appendChild(bg);
    const h=document.createElement('h2');h.textContent='¡Fin! ⭐';
    const p=document.createElement('div');p.className='pt';p.textContent=score+' puntos';
    const inp=document.createElement('input');inp.maxLength=14;inp.placeholder='Tu nombre';inp.value=ls.get('mc-nombre');
    const ok=document.createElement('button');ok.textContent='Guardar en el ranking';
    const no=document.createElement('button');no.className='sec';no.textContent='Cerrar sin guardar';
    box.append(h,p,inp,ok,no);
    no.onclick=cerrar;
    ok.onclick=async()=>{
      const name=inp.value.trim();if(!name){inp.focus();return}
      ls.set('mc-nombre',name);ok.disabled=true;ok.textContent='Guardando…';
      try{await guardar(game,name,score)}catch(e){}
      box.innerHTML='';await ranking(game,{name:name.slice(0,14),score:Math.round(score)},box);
      const c=document.createElement('button');c.textContent='Cerrar';c.onclick=cerrar;box.appendChild(c);
    };
  }
  window.Marcador={fin,top,guardar,lista};
})();
