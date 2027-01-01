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
    const r=await fetch(URL+'?select=name,score,class_group,created_at,trampa_hasta&game=eq.'+encodeURIComponent(game)+'&or=(trampa_hasta.is.null,trampa_hasta.gt.'+encodeURIComponent(new Date().toISOString())+')&order=score.desc,created_at.asc&limit=1000',{headers:H});
    if(!r.ok)throw new Error('top '+r.status);return (await r.json()).filter((x,i,a)=>a.findIndex(y=>String(y.name).trim().toLowerCase()===String(x.name).trim().toLowerCase())===i).slice(0,n||10);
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
    s.textContent="@import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');"+
    '#mc-bg{position:fixed;inset:0;background:#000b;z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;font-family:"Press Start 2P",ui-monospace,monospace}'+
    '#mc-box{background:linear-gradient(#5f7cff,#2a3eb1);color:#fff;border:4px solid #fff;border-radius:16px;box-shadow:0 0 0 4px #1b2559,0 10px 0 4px #0009;padding:18px;max-width:380px;width:100%;max-height:92vh;overflow:auto;text-align:center;font-size:.7rem;line-height:1.7}'+
    '#mc-box h2{margin:0 0 8px;font-size:.95rem;color:#ffd43b;text-shadow:0 3px 0 #e8590c}#mc-box .pt{font-size:1.3rem;margin:6px 0 14px;text-shadow:3px 3px 0 #0b0f33}'+
    '#mc-box input{width:100%;box-sizing:border-box;font:inherit;font-size:.85rem;padding:12px;border:3px solid #0b0f33;border-radius:10px;text-align:center;background:#fff;color:#1b2559}'+
    '#mc-box button{font:inherit;font-size:.7rem;margin-top:12px;width:100%;padding:13px;border:3px solid #fff;border-radius:10px;background:#e8590c;color:#fff;cursor:pointer;box-shadow:0 4px 0 #000a}'+
    '#mc-box button.sec{background:#1b2559}#mc-box ol{text-align:left;margin:10px 0 0;padding:0;list-style:none}'+
    '#mc-box li{display:flex;gap:8px;padding:7px 8px;border-radius:6px}#mc-box li:nth-child(odd){background:#0b0f3366}'+
    '#mc-box li b{width:2.4em}#mc-box li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mc-box li.me{background:#ffd43b!important;color:#1b2559;font-weight:700}'+
    '#mc-box li.nuevo:not(.me){background:#1fbf75!important;color:#042a18;font-weight:700}.nw{font-size:.5rem;background:#e8590c;color:#fff;border-radius:4px;padding:3px 4px;align-self:center}';
    document.head.appendChild(s);
  }
  const nuevo48=r=>r&&r.created_at&&Date.now()-Date.parse(r.created_at)<48*36e5;
  function lista(rows,mine){
    const ol=document.createElement('ol');
    if(!rows.length){const p=document.createElement('p');p.textContent='Todavía no hay puntuaciones.';return p}
    rows.forEach((r,i)=>{const li=document.createElement('li');
      if(mine&&r.name===mine.name&&r.score===mine.score)li.className='me';
      const a=document.createElement('b'),b=document.createElement('span'),c=document.createElement('em');
      a.textContent=(i+1)+'.';b.textContent=r.trampa_hasta?r.name+' "tramposo"':r.name;c.textContent=r.score;c.style.fontStyle='normal';if(r.trampa_hasta){c.style.textDecoration='line-through';c.style.textDecorationThickness='3px';b.style.opacity='.8'}
      li.append(a,b,c);
      if(nuevo48(r)){li.classList.add('nuevo');const t=document.createElement('small');t.className='nw';t.textContent='NEW';li.appendChild(t)}
      ol.appendChild(li)});
    return ol;
  }
  async function ranking(game,mine,box){
    const h=document.createElement('h2');h.textContent='🏆 TOP 10';box.appendChild(h);
    const w=document.createElement('p');w.textContent='Cargando…';box.appendChild(w);
    try{const rows=await top(game,10);w.replaceWith(lista(rows,mine));if(mine&&window.Fichas&&rows.some(r=>r.name===mine.name&&r.score===mine.score))setTimeout(()=>Fichas.premio('top10'),600)}
    catch(e){w.textContent='No se pudo cargar el ranking.'}
  }
  function cerrar(){const e=document.getElementById('mc-bg');if(e)e.remove()}

  function fin(game,score,opts){
    opts=opts||{};css();cerrar();
    const bg=document.createElement('div');bg.id='mc-bg';
    const box=document.createElement('div');box.id='mc-box';bg.appendChild(box);document.body.appendChild(bg);
    const h=document.createElement('h2');h.textContent=opts.en?'SAFARI OVER':'GAME OVER';
    const p=document.createElement('div');p.className='pt';p.textContent=score+(opts.en?' points':' puntos');
    const inp=document.createElement('input');inp.maxLength=14;inp.placeholder=opts.en?'YOUR NAME':'TU NOMBRE';inp.value=ls.get('mc-nombre');
    const ok=document.createElement('button');ok.textContent=opts.en?'SAVE':'GUARDAR';
    const no=document.createElement('button');no.className='sec';no.textContent=opts.en?'SKIP':'SALIR';
    box.append(h,p,inp,ok,no);
    no.onclick=cerrar;
    ok.onclick=async()=>{
      const name=inp.value.trim();if(!name){inp.focus();return}
      ls.set('mc-nombre',name);ok.disabled=true;ok.textContent=opts.en?'Saving…':'Guardando…';
      try{await guardar(game,name,score)}catch(e){}
      box.innerHTML='';await ranking(game,{name:name.slice(0,14),score:Math.round(score)},box);
      const c=document.createElement('button');c.textContent=opts.en?'Close':'Cerrar';c.onclick=cerrar;box.appendChild(c);
    };
  }

  /* Contador de visitas anónimo (sin cookies, sin IP). Se activa solo en cualquier página que cargue este script. */
  (function(){
    try{
      if(location.hostname==='localhost'||location.protocol==='file:')return;
      var parts=location.pathname.split('/').filter(Boolean);
      // /juegos/ -> portada ; /juegos/penalty-kick/ -> penalty-kick ; /juegos/ranking.html -> ranking
      var rest=parts.slice(1);var pagina=!rest.length?'portada':rest[0].replace(/\.html$/,'');
      pagina=pagina.slice(0,40)||'portada';
      var s=sessionStorage.getItem('mc-sesion');
      if(!s){s=Math.random().toString(36).slice(2,12)+Date.now().toString(36);sessionStorage.setItem('mc-sesion',s)}
      var c=(new URLSearchParams(location.search).get('clase')||localStorage.getItem('clase')||'').slice(0,20);
      var body={pagina:pagina,sesion:s};if(c)body.clase=c;
      fetch(URL.replace('/scores','/visitas'),{method:'POST',keepalive:true,headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(body)}).catch(function(){});
    }catch(e){}
  })();
  window.Marcador={fin,top,guardar,lista};
})();
