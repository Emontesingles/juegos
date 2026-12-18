/* =====================================================================
   STATE FAIR — módulo común de todos los puestos
   - Cartera compartida (monedas, puntos, premios) guardada en localStorage
   - Preguntas de inglés desde un banco común (preguntas.json)
   - Música, onomatopeyas, Chispa, peluches Nubi y pantalla de resultado
   Uso en un puesto:
     <link rel="stylesheet" href="../feria.css">
     <script src="../feria.js"></script>
     Feria.montar({juego:'patitos'});         // añade HUD común, sonido, preguntas...
     const ok = await Feria.preguntar('TIRO 1'); // true = acierto, false = fallo
     Feria.resultado({n:0..4, ...});          // pantalla final común
   ===================================================================== */
(function(){
const SCRIPT=document.currentScript;
const BASE=SCRIPT?SCRIPT.src.replace(/[^/]*(\?.*)?$/,''):'./';
const QS=new URLSearchParams(location.search);

/* --------------------------- CONFIGURACIÓN --------------------------- */
/* ECONOMÍA (todo lo que afecta a las monedas está aquí). La taquilla es la fuente principal:
   una visita perfecta da 40 🪙 (= 2 partidas); un puesto da poco (~8 🪙 de media por partida). */
const ECO={
  monedasInicio:60,             // al empezar (≈ 3 partidas)
  precio:20,                    // cada partida en cualquier puesto
  monedasPorAcierto:1,          // pregunta acertada dentro de un puesto
  monedasPremio:[0,2,6,12,30],  // por nivel de premio (0 nada, 1 pequeño, 2 mediano, 3 gigante, 4 gordo)
  taquilla:{porAcierto:5,racha:3,bonusRacha:5,maxPorVisita:6,soloSiMenosDe:40}
};
const CFG={
  monedasInicio:ECO.monedasInicio,
  precio:ECO.precio,            // cada partida en cualquier puesto
  preguntasEnJuego:true,        // una pregunta antes de cada intento
  probEscribir:0.3,             // probabilidad de que la pregunta sea de ESCRIBIR la respuesta (0 = nunca). ?escribir=0 en la URL las quita
  monedasPorAcierto:ECO.monedasPorAcierto, // pregunta acertada dentro de un puesto
  ptsPorAcierto:5,              // puntos de ranking por pregunta acertada
  taquilla:ECO.taquilla,
  // premio según nivel n (0 = nada, 1 pequeño, 2 mediano, 3 gigante, 4 premio gordo)
  premios:[
    {pts:0,  monedas:ECO.monedasPremio[0],  titulo:'NI UNO...',          sub:'Chispa llora a mares. ¡La próxima seguro que sí!', grito:'BUAAAA!'},
    {pts:15, monedas:ECO.monedasPremio[1], titulo:'Peluche pequeñito',  sub:'Bueno... algo es algo.',                           grito:'MEH...'},
    {pts:40, monedas:ECO.monedasPremio[2], titulo:'¡Peluche mediano!',  sub:'¡Nada mal! Chispa está contento.',                grito:'¡GUAY!'},
    {pts:100,monedas:ECO.monedasPremio[3], titulo:'¡PELUCHE GIGANTE!',  sub:'Chispa no cabe en sí de la alegría.',             grito:'YUJUUU!'},
    {pts:250,monedas:ECO.monedasPremio[4], titulo:'¡¡PREMIO GORDO!!',   sub:'¡Súper peluche dorado con corona!',               grito:'KA-CHING!!'}
  ],
  // color de los peluches de cada puesto [color, barriga]
  peluches:{aros:['#ff7eb6','#ffd1e6'],patitos:['#ffc94d','#fff3b0'],martillo:['#ff5252','#ffd6d6'],latas:['#2fd16b','#d6ffe2'],topos:['#b0764a','#f0d5b8'],pesca:['#4da3ff','#d6ebff'],bote:['#b388ff','#eadcff'],oro:['#ffc300','#fff3b0']}
};

/* ------------------------------ CARTERA ------------------------------ */
const KEY='stateFair.v1';
const nuevo=()=>({monedas:CFG.monedasInicio,puntos:0,premios:[],ok:0,ko:0,usadas:[],hab:{},ultimo:null,partidas:0});
let E;
function cargar(){try{E=Object.assign(nuevo(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){E=nuevo()}}
function guardar(){try{localStorage.setItem(KEY,JSON.stringify(E))}catch(e){}hudRefresh()}
cargar();
addEventListener('storage',e=>{if(e.key===KEY){cargar();hudRefresh()}});

/* ------------------------------- AUDIO ------------------------------- */
const AU={ctx:null,muted:false,song:null,step:0,next:0,tr:0,bpmMul:1,
  init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}try{const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C();
    this.master=this.ctx.createGain();this.master.gain.value=0.7;this.master.connect(this.ctx.destination);
    this.mus=this.ctx.createGain();this.mus.gain.value=this.muted?0:0.22;this.mus.connect(this.master);
    this.fx=this.ctx.createGain();this.fx.gain.value=0.6;this.fx.connect(this.master);
    this.next=this.ctx.currentTime+0.1;setInterval(()=>this.tick(),40);}catch(e){}},
  mf:m=>440*Math.pow(2,(m-69)/12),
  tone(f,t,dur,type,vol,dest,f2){if(!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.3,t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(dest||this.fx);o.start(t);o.stop(t+dur+0.05)},
  noise(t,dur,vol,freq,type){if(!this.ctx)return;const n=Math.floor(this.ctx.sampleRate*dur),b=this.ctx.createBuffer(1,n,this.ctx.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=this.ctx.createBufferSource();s.buffer=b;const fl=this.ctx.createBiquadFilter();fl.type=type||'bandpass';
    fl.frequency.setValueAtTime(freq||1000,t);fl.frequency.exponentialRampToValueAtTime((freq||1000)*3,t+dur);const g=this.ctx.createGain();
    g.gain.setValueAtTime(vol||0.3,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(this.fx);s.start(t)},
  sfx(k,n){if(!this.ctx||this.muted)return;const pf=1+((n||0)%4)*0.12+Math.random()*0.1;const t=this.ctx.currentTime;
    if(k==='tick')this.tone(900,t,0.06,'square',0.12);
    if(k==='whoosh')this.noise(t,0.5,0.35,400);
    if(k==='clink'){this.tone(2093,t,0.5,'sine',0.35);this.tone(3136,t+0.04,0.45,'sine',0.25);this.tone(2637,t+0.1,0.6,'triangle',0.2)}
    if(k==='clank'){this.tone(330*pf,t,0.16,'square',0.22,null,180*pf);this.tone(1700*pf,t,0.22,'triangle',0.22,null,1100*pf);this.tone(2600*pf,t,0.15,'sine',0.12);this.noise(t,0.1,0.25,1500*pf)}
    if(k==='plof'){this.tone(160,t,0.2,'sine',0.5,null,60);this.noise(t,0.1,0.2,300)}
    if(k==='pam'){this.tone(120,t,0.25,'square',0.3,null,50);this.noise(t,0.2,0.35,200)}
    if(k==='pop'){this.tone(700*pf,t,0.08,'square',0.25,null,180);this.noise(t,0.06,0.4,2500)}
    if(k==='cuac'){this.tone(520*pf,t,0.09,'sawtooth',0.18,null,380);this.tone(480*pf,t+0.11,0.12,'sawtooth',0.16,null,300)}
    if(k==='boom'){this.tone(90,t,0.5,'sine',0.7,null,35);this.noise(t,0.35,0.5,150);this.tone(60,t,0.4,'square',0.2,null,30)}
    if(k==='ding'){[2637,3136,3951].forEach((f,i)=>this.tone(f,t+i*0.02,1.4,'sine',0.25));this.tone(1318,t,1.6,'triangle',0.2)}
    if(k==='rise'){this.tone(200,t,0.5,'square',0.12,null,900)}
    if(k==='crash'){this.noise(t,0.45,0.5,900,'highpass');this.tone(900*pf,t,0.2,'triangle',0.2,null,400);this.tone(1500*pf,t+0.05,0.25,'square',0.1,null,700)}
    if(k==='coin'){this.tone(988,t,0.1,'square',0.18);this.tone(1319,t+0.08,0.35,'square',0.18)}
    if(k==='bien'){[72,76,79].forEach((m,i)=>this.tone(this.mf(m),t+i*0.07,0.22,'square',0.16))}
    if(k==='mal'){this.tone(this.mf(52),t,0.35,'sawtooth',0.16,null,this.mf(46))}
    if(k==='gold'){[72,76,79,84,88].forEach((m,i)=>this.tone(this.mf(m),t+i*0.06,0.3,'triangle',0.25))}
    if(k==='fanfare'){[60,64,67,72,67,72,76,79,84].forEach((m,i)=>this.tone(this.mf(m),t+i*0.11,0.35,'square',0.18));this.tone(this.mf(84),t+1.0,1.1,'triangle',0.3)}
    if(k==='win'){[67,72,76,79].forEach((m,i)=>this.tone(this.mf(m),t+i*0.1,0.3,'square',0.16))}
    if(k==='meh'){this.tone(this.mf(64),t,0.25,'triangle',0.25);this.tone(this.mf(62),t+0.25,0.4,'triangle',0.22)}
    if(k==='wah'){[[58,55],[57,54],[56,53],[55,47]].forEach((p,i)=>this.tone(this.mf(p[0]),t+i*0.45,i<3?0.42:1.1,'sawtooth',0.18,null,this.mf(p[1])))}
  },
  /* play('feria',{tr:2,bpm:1.1}) — misma canción de feria, cada puesto con su tono */
  play(name,o){this.song=SONGS[name]||null;this.step=0;this.tr=(o&&o.tr)||0;this.bpmMul=(o&&o.bpm)||1;if(this.ctx)this.next=this.ctx.currentTime+0.1},
  tick(){if(!this.ctx||!this.song)return;const s=this.song,sd=60/(s.bpm*this.bpmMul),tr=this.tr;
    if(this.next<this.ctx.currentTime-0.5)this.next=this.ctx.currentTime+0.05;
    while(this.next<this.ctx.currentTime+0.2){const i=this.step%s.mel.length;
      if(!this.muted){const m=s.mel[i];if(m){let k=1;while(k<s.mel.length&&s.mel[(i+k)%s.mel.length]===null)k++;this.tone(this.mf(m+tr),this.next,sd*k*0.92,s.mt,s.mv,this.mus)}
        const b=s.bass[i];if(b)[].concat(b).forEach(n=>this.tone(this.mf(n+tr),this.next,sd*(s.bl||0.8),s.bt,s.bv,this.mus))}
      this.next+=sd;this.step++}}
};
const C3=48,G2=43;
const SONGS={
  feria:{bpm:190,mt:'square',mv:0.13,bt:'triangle',bv:0.28,bl:0.5,
    mel:[67,76,76, 74,72,72, 67,74,74, 72,71,71, 67,71,74, 77,76,74, 72,76,79, 84,null,null,
         79,77,76, 74,76,77, 79,76,72, 71,72,74, 67,71,74, 77,76,74, 72,null,67, 72,null,null],
    bass:[C3,[64,67],[64,67], C3,[64,67],[64,67], G2,[59,65],[59,65], G2,[59,65],[59,65], G2,[59,65],[59,65], G2,[59,65],[59,65], C3,[64,67],[64,67], C3,[64,67],[64,67],
          C3,[64,67],[64,67], 53,[65,69],[65,69], C3,[64,67],[64,67], G2,[59,65],[59,65], G2,[59,65],[59,65], G2,[59,65],[59,65], C3,[64,67],[64,67], C3,[64,67],[64,67]]},
  triste:{bpm:66,mt:'triangle',mv:0.22,bt:'sine',bv:0.3,bl:3.6,
    mel:[69,null,72,71, 69,null,64,null, 65,null,64,62, 64,null,null,null, 69,null,72,71, 69,67,65,64, 62,null,60,59, 57,null,null,null],
    bass:[45,null,null,null, 45,null,null,null, 50,null,null,null, 40,null,null,null, 45,null,null,null, 41,null,null,null, 50,null,null,null, 45,null,null,null]}
};
try{AU.muted=localStorage.getItem('stateFair.mute')==='1'}catch(e){}
document.addEventListener('pointerdown',()=>AU.init(),{capture:true});

/* ---------------------------- UTILIDADES ---------------------------- */
const $=id=>document.getElementById(id);
const lerp=(a,b,t)=>a+(b-a)*t, rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* --------------------------- ONOMATOPEYAS --------------------------- */
const POWC=[['#ffd43b','#ff3d6e'],['#fff','#2d7dff'],['#7CFF4F','#9b5de5'],['#ff9f1c','#ffe066'],['#00e5ff','#ff3d6e'],['#ffe066','#000']];
function burst(n){let p=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2,r=i%2?rnd(30,40):rnd(46,52);p.push((50+Math.cos(a)*r).toFixed(1)+','+(50+Math.sin(a)*r).toFixed(1))}return p.join(' ')}
function fxLayer(){let f=$('fx');if(!f){f=document.createElement('div');f.id='fx';document.body.appendChild(f)}return f}
function boom(txt,x,y,size,cols,dur){
  const W=innerWidth,H=innerHeight,c=cols||POWC[Math.floor(Math.random()*POWC.length)];
  const d=document.createElement('div');d.className='pow';
  d.style.cssText=`left:${clamp(x,size*1.2,W-size*1.2)}px;top:${clamp(y,size,H-size*0.6)}px;--r:${rnd(-14,14).toFixed(0)}deg;--c:${c[0]};font-size:${size}px;--d:${dur||1.2}s`;
  d.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="${burst(13)}" fill="${c[1]}" stroke="#000" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><span>${esc(txt)}</span>`;
  fxLayer().appendChild(d);setTimeout(()=>d.remove(),(dur||1.2)*1000+100);
}
const big=()=>Math.min(innerWidth*0.16,innerHeight*0.17);
let lado=0;
function edgePow(t,cols){lado^=1;const W=innerWidth,H=innerHeight,s=Math.min(W*0.075,H*0.085,62);const x=lado?Math.max(W*0.1,s*1.6):Math.min(W*0.9,W-s*1.6);boom(t,x,rnd(H*0.3,H*0.62),s,cols,0.85)}
function verdict(t,cols,mult){boom(t,innerWidth/2,Math.max(innerHeight*0.2,70),Math.min(big()*0.55,64)*(mult||1),cols,1.4)}
function shake(el){el=el||$('stage');if(!el)return;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}
function golpe(n,el){el=el||$('stage');if(!el)return;el.style.setProperty('--a',Math.min(9,3+n*1.5)+'px');el.classList.remove('golpe');void el.offsetWidth;el.classList.add('golpe');try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}}

/* ------------------------------ DIBUJO ------------------------------ */
let ctx=null;
function usarCanvas(c){ctx=c}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
function star(x,y,r){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r2=i%2?r*0.45:r;ctx.lineTo(x+Math.cos(a)*r2,y+Math.sin(a)*r2)}ctx.closePath();ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke()}
function heart(x,y,s,c){ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.moveTo(0,s*0.35);ctx.bezierCurveTo(-s*1.2,-s*0.4,-s*0.5,-s*1.2,0,-s*0.45);ctx.bezierCurveTo(s*0.5,-s*1.2,s*1.2,-s*0.4,0,s*0.35);
  ctx.fillStyle=c;ctx.fill();ctx.lineWidth=Math.max(1.5,s*0.15);ctx.strokeStyle='#000';ctx.stroke();ctx.restore()}
/* Toldo de rayas con bombillas (arriba de cada puesto) */
function toldo(W,aw,col,time){
  const stripe=Math.max(34,W/14);
  for(let x=0,j=0;x<W;x+=stripe,j++){ctx.fillStyle=j%2?'#fff':col;ctx.fillRect(x,0,stripe,aw)}
  for(let x=0,j=0;x<W+stripe;x+=stripe,j++){ctx.beginPath();ctx.arc(x+stripe/2,aw,stripe/2,0,Math.PI);ctx.fillStyle=j%2?'#fff':col;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.stroke()}
  for(let x=stripe/2,j=0;x<W;x+=stripe,j++){const on=(Math.floor(time*3)+j)%2===0;ctx.beginPath();ctx.arc(x,aw+stripe/2+8,7,0,7);ctx.fillStyle=on?'#fff27a':'#a08a2a';if(on){ctx.shadowColor='#ffe066';ctx.shadowBlur=18}ctx.fill();ctx.shadowBlur=0;ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke()}
}
/* Cartel con el nombre del puesto */
function cartel(txt,x,y,w,h,col){
  ctx.save();ctx.translate(x,y);ctx.rotate(-0.025);
  rr(-w/2,-h/2,w,h,14);ctx.fillStyle=col||'#ff3d6e';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#000';ctx.stroke();
  ctx.font=`${h*0.62}px Bangers, Impact, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=h*0.12;ctx.strokeStyle='#000';ctx.strokeText(txt,0,4);ctx.fillStyle='#ffd43b';ctx.fillText(txt,0,4);
  ctx.restore();
}
/* Peluche original: "Nubi" */
function drawPlush(x,gy,k,pal,crown,rot){
  ctx.save();ctx.translate(x,gy);ctx.rotate(rot||0);
  const c=pal[0],l=pal[1];ctx.lineWidth=Math.max(2,k*0.09);ctx.strokeStyle='#000';
  const E=(cx,cy,rx,ry,f)=>{ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.fillStyle=f;ctx.fill();ctx.stroke()};
  E(-k*0.45,-k*0.18,k*0.35,k*0.2,c);E(k*0.45,-k*0.18,k*0.35,k*0.2,c);
  E(0,-k*0.85,k*0.85,k*0.78,c);E(0,-k*0.8,k*0.5,k*0.48,l);
  E(-k*0.85,-k*1.0,k*0.25,k*0.42,c);E(k*0.85,-k*1.0,k*0.25,k*0.42,c);
  E(-k*0.55,-k*2.4,k*0.28,k*0.28,c);E(k*0.55,-k*2.4,k*0.28,k*0.28,c);
  E(-k*0.55,-k*2.4,k*0.14,k*0.14,l);E(k*0.55,-k*2.4,k*0.14,k*0.14,l);
  E(0,-k*1.95,k*0.75,k*0.66,c);
  E(0,-k*1.78,k*0.32,k*0.22,l);
  ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(0,-k*1.86,k*0.1,k*0.07,0,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(-k*0.1,-k*1.74,k*0.1,0.2,Math.PI-0.2);ctx.stroke();ctx.beginPath();ctx.arc(k*0.1,-k*1.74,k*0.1,0.2,Math.PI-0.2);ctx.stroke();
  for(const s of[-1,1]){ctx.fillStyle='#000';ctx.beginPath();ctx.arc(s*k*0.3,-k*2.08,k*0.1,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s*k*0.3-k*0.03,-k*2.11,k*0.035,0,7);ctx.fill()}
  ctx.fillStyle='#ff5c8a88';ctx.beginPath();ctx.arc(-k*0.48,-k*1.8,k*0.1,0,7);ctx.arc(k*0.48,-k*1.8,k*0.1,0,7);ctx.fill();
  heart(0,-k*0.85,k*0.18,'#ff3d6e');
  if(crown){ctx.beginPath();ctx.moveTo(-k*0.45,-k*2.5);ctx.lineTo(-k*0.5,-k*3.0);ctx.lineTo(-k*0.22,-k*2.75);ctx.lineTo(0,-k*3.15);ctx.lineTo(k*0.22,-k*2.75);ctx.lineTo(k*0.5,-k*3.0);ctx.lineTo(k*0.45,-k*2.5);ctx.closePath();
    ctx.fillStyle='#ffd43b';ctx.fill();ctx.stroke();ctx.fillStyle='#ff3d6e';ctx.beginPath();ctx.arc(0,-k*2.72,k*0.07,0,7);ctx.fill()}
  ctx.restore();
}
/* Personaje original: "Chispa". mood: 0 llora, 1 meh, 2 contento, 3-4 euforia, 5 andando */
function drawChispa(x,gy,s,mood,t,dir){
  const jump=mood===3||mood===4?Math.abs(Math.sin(t*6))*s*0.5:mood===2?Math.abs(Math.sin(t*4))*s*0.15:mood===5?Math.abs(Math.sin(t*10))*s*0.18:0;
  const sob=mood===0?Math.sin(t*14)*s*0.04:0;
  const cy=gy-s*1.05-jump;
  ctx.save();ctx.lineWidth=Math.max(3,s*0.09);ctx.strokeStyle='#000';ctx.lineCap='round';
  ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(x,gy,s*0.8*(1-jump/(s*1.5)),s*0.16,0,0,7);ctx.fill();
  for(const d of[-1,1]){const st=mood===5?Math.sin(t*10+(d>0?Math.PI:0))*s*0.15:0;ctx.beginPath();ctx.ellipse(x+d*s*0.4+st,cy+s*0.98,s*0.3,s*0.16,0,0,7);ctx.fillStyle='#ff3d6e';ctx.fill();ctx.stroke()}
  ctx.lineWidth=Math.max(4,s*0.14);
  const arm=(d,ang,len)=>{ctx.beginPath();ctx.moveTo(x+d*s*0.85,cy);const ex=x+d*s*0.85+Math.cos(ang)*len*d,ey=cy+Math.sin(ang)*len;ctx.lineTo(ex,ey);ctx.stroke();
    ctx.beginPath();ctx.arc(ex,ey,s*0.15,0,7);ctx.fillStyle='#ff8c1a';ctx.fill();ctx.lineWidth=Math.max(3,s*0.08);ctx.stroke();ctx.lineWidth=Math.max(4,s*0.14)};
  if(mood===3||mood===4){const w=Math.sin(t*12)*0.3;arm(-1,-1.2+w,s*0.8);arm(1,-1.2-w,s*0.8)}
  else if(mood===2){arm(-1,0.6,s*0.6);arm(1,-1.1+Math.sin(t*8)*0.3,s*0.75)}
  else if(mood===1){arm(-1,1.1,s*0.55);arm(1,1.1,s*0.55)}
  else if(mood===5){const w=Math.sin(t*10)*0.5;arm(-1,0.5+w,s*0.6);arm(1,0.5-w,s*0.6)}
  ctx.lineWidth=Math.max(3,s*0.09);
  ctx.fillStyle='#ff5d1a';ctx.beginPath();ctx.moveTo(x-s*0.4,cy-s*0.8);ctx.lineTo(x-s*0.3,cy-s*1.35);ctx.lineTo(x-s*0.05,cy-s*0.9);ctx.lineTo(x+s*0.1,cy-s*1.45);ctx.lineTo(x+s*0.25,cy-s*0.9);ctx.lineTo(x+s*0.5,cy-s*1.25);ctx.lineTo(x+s*0.5,cy-s*0.7);ctx.closePath();ctx.fill();ctx.stroke();
  const g=ctx.createRadialGradient(x-s*0.3,cy-s*0.3,s*0.1,x,cy,s);g.addColorStop(0,'#ffc46b');g.addColorStop(1,'#ff8c1a');
  ctx.beginPath();ctx.ellipse(x,cy+sob,s,s*0.95,0,0,7);ctx.fillStyle=g;ctx.fill();ctx.stroke();
  const ey=cy-s*0.2+sob,lx=(dir||0)*s*0.08;
  ctx.lineWidth=Math.max(3,s*0.09);
  if(mood===3||mood===4){for(const d of[-1,1]){ctx.beginPath();ctx.arc(x+d*s*0.35,ey+s*0.05,s*0.17,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}}
  else if(mood===0){for(const d of[-1,1]){ctx.beginPath();ctx.arc(x+d*s*0.35,ey-s*0.05,s*0.16,Math.PI*0.15,Math.PI*0.85);ctx.stroke();
    ctx.fillStyle='#5ec8ff';ctx.fillRect(x+d*s*0.35-s*0.07,ey+s*0.08,s*0.14,s*0.9);}}
  else{for(const d of[-1,1]){ctx.beginPath();ctx.ellipse(x+d*s*0.33+lx,ey,s*0.17,s*0.22,0,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.stroke();
    ctx.fillStyle='#000';ctx.beginPath();ctx.arc(x+d*s*0.33+s*0.03+lx*1.4,ey+s*0.04,s*0.09,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+d*s*0.33+s*0.06+lx*1.4,ey,s*0.035,0,7);ctx.fill();
    if(mood===1){ctx.fillStyle='#ff8c1a';ctx.fillRect(x+d*s*0.33-s*0.2,ey-s*0.24,s*0.4,s*0.15);ctx.beginPath();ctx.moveTo(x+d*s*0.33-s*0.2,ey-s*0.09);ctx.lineTo(x+d*s*0.33+s*0.2,ey-s*0.09);ctx.stroke()}}}
  if(mood>=2){ctx.fillStyle='#ff3d6e88';ctx.beginPath();ctx.ellipse(x-s*0.62,ey+s*0.3,s*0.14,s*0.09,0,0,7);ctx.ellipse(x+s*0.62,ey+s*0.3,s*0.14,s*0.09,0,0,7);ctx.fill()}
  const my=cy+s*0.35+sob;
  if(mood===3||mood===4){ctx.beginPath();ctx.moveTo(x-s*0.4,my-s*0.05);ctx.quadraticCurveTo(x,my+s*0.65,x+s*0.4,my-s*0.05);ctx.closePath();ctx.fillStyle='#b3002d';ctx.fill();ctx.stroke();
    ctx.fillStyle='#ff7e9e';ctx.beginPath();ctx.ellipse(x,my+s*0.22,s*0.16,s*0.09,0,0,7);ctx.fill()}
  else if(mood===2||mood===5){ctx.beginPath();ctx.arc(x+lx,my-s*0.12,s*0.32,0.25,Math.PI-0.25);ctx.stroke()}
  else if(mood===1){ctx.beginPath();ctx.moveTo(x-s*0.18,my+s*0.04);ctx.quadraticCurveTo(x,my+s*0.1,x+s*0.18,my);ctx.stroke()}
  else{ctx.beginPath();ctx.moveTo(x-s*0.3,my+s*0.2);ctx.quadraticCurveTo(x,my-s*0.25,x+s*0.3,my+s*0.2);ctx.quadraticCurveTo(x,my+s*0.05,x-s*0.3,my+s*0.2);ctx.fillStyle='#6b0018';ctx.fill();ctx.stroke()}
  if(mood===0){ctx.lineWidth=Math.max(4,s*0.14);for(const d of[-1,1]){ctx.beginPath();ctx.moveTo(x+d*s*0.85,cy+s*0.2);ctx.lineTo(x+d*s*0.5,ey+s*0.1+Math.sin(t*10+d)*s*0.05);ctx.stroke();
    ctx.beginPath();ctx.arc(x+d*s*0.5,ey+s*0.1+Math.sin(t*10+d)*s*0.05,s*0.15,0,7);ctx.fillStyle='#ff8c1a';ctx.fill();ctx.lineWidth=Math.max(3,s*0.08);ctx.stroke();ctx.lineWidth=Math.max(4,s*0.14)}}
  ctx.restore();
  return{x,cy,ey,s};
}

/* ----------------------------- PARTÍCULAS ----------------------------- */
const parts=[];
const RINGC=['#ff3d6e','#2d7dff','#ff9f1c','#7CFF4F','#c77dff','#00e5ff','#ff5252'];
function chispas(x,y,n,cols,vel){for(let i=0;i<n;i++)parts.push({k:'spark',x,y,vx:rnd(-1,1)*(vel||280),vy:rnd(-1.5,-0.3)*(vel||280),life:rnd(0.5,0.9),c:cols?cols[i%cols.length]:RINGC[i%RINGC.length]})}
function drawParts(dt){
  const H=innerHeight;
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0||p.y>H+40){parts.splice(i,1);continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.k==='spark'){p.vy+=700*dt;ctx.fillStyle=p.c;ctx.globalAlpha=clamp(p.life*1.5,0,1);star(p.x,p.y,p.sz||6);ctx.globalAlpha=1}
    else if(p.k==='heart'){p.x+=Math.sin(p.life*4)*0.8;ctx.globalAlpha=clamp(p.life,0,1);heart(p.x,p.y,p.sz,p.c);ctx.globalAlpha=1}
    else if(p.k==='conf'){p.rot+=dt*6;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.c;ctx.fillRect(-6,-3,12,6);ctx.restore()}
    else if(p.k==='coin'){p.rot+=dt*8;ctx.save();ctx.translate(p.x,p.y);ctx.scale(Math.cos(p.rot),1);ctx.beginPath();ctx.arc(0,0,11,0,7);ctx.fillStyle='#ffc300';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#000';ctx.stroke();ctx.restore()}
    else if(p.k==='rain'){ctx.strokeStyle='#9fb3d1';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x,p.y+12);ctx.stroke()}
    else if(p.k==='tear'){p.vy+=600*dt;ctx.fillStyle='#5ec8ff';ctx.beginPath();ctx.arc(p.x,p.y,5,0,7);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#000';ctx.stroke()}
    else if(p.k==='humo'){p.vx*=0.96;p.vy*=0.96;p.r+=dt*30;ctx.globalAlpha=clamp(p.life*1.2,0,0.8);ctx.fillStyle=p.c||'#fff';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#0005';ctx.stroke();ctx.globalAlpha=1}
  }
}

/* --------------------------- HUD Y BOTONES --------------------------- */
let JUEGO=null;
function hudRefresh(){document.querySelectorAll('[data-feria=monedas]').forEach(e=>e.textContent=E.monedas);document.querySelectorAll('[data-feria=puntos]').forEach(e=>e.textContent=E.puntos)}
function montar(o){
  o=o||{};JUEGO=o.juego||null;
  fxLayer();
  if(o.mute!==false){
  if(!$('mute')){const b=document.createElement('button');b.id='mute';b.title='Sonido';document.body.appendChild(b)}
  const m=$('mute');m.textContent=AU.muted?'🔇':'🔊';
  m.onclick=e=>{e.stopPropagation();AU.init();AU.muted=!AU.muted;m.textContent=AU.muted?'🔇':'🔊';if(AU.mus)AU.mus.gain.value=AU.muted?0:0.22;try{localStorage.setItem('stateFair.mute',AU.muted?'1':'0')}catch(e){}};}
  if(o.volver!==false&&!$('volverFeria')){const b=document.createElement('button');b.id='volverFeria';b.innerHTML='🎡 FERIA';b.onclick=e=>{e.stopPropagation();irFeria()};document.body.appendChild(b)}
  // ventana de pregunta
  if(!$('fqBg')){const d=document.createElement('div');d.id='fqBg';
    d.innerHTML='<div class="panel" id="fq"><div class="tick">🎟️ ENGLISH TIME!</div><div id="fqInfo"></div><div id="fqTxt"></div><div id="fqOps"></div><div id="fqMsg"></div></div>';document.body.appendChild(d)}
  // panel de resultado
  if(!$('fres')){const d=document.createElement('div');d.className='panel res';d.id='fres';
    d.innerHTML='<h2 id="frT"></h2><p id="frS"></p><p class="rw" id="frW"></p><button id="frOtra">🔁 OTRA (<span>'+CFG.precio+'</span> 🪙)</button><button class="sec" id="frFeria">🎡 Volver a la feria</button>';document.body.appendChild(d);
    $('frFeria').onclick=()=>irFeria()}
  if(JUEGO){E.ultimo=JUEGO;guardar()}
  hudRefresh();
}
function irFeria(){location.href=BASE+'index.html'}

/* ------------------------- PREGUNTAS DE INGLÉS -------------------------
   El banco está en state-fair/preguntas.json. Formato en state-fair/PREGUNTAS.md
   ---------------------------------------------------------------------- */
const EJEMPLO={preguntas:[
  {id:'e1',pregunta:'Past simple of "go"',opciones:['went','goed','gone'],respuesta:'went',tema:'irregular verbs',nivel:1,origen:'ejemplo'},
  {id:'e2',pregunta:'An elephant is ___ than a mouse.',opciones:['bigger','biggest','more big'],respuesta:'bigger',tema:'comparatives',nivel:1,origen:'ejemplo'}
]};
let BANCO=null,cargando=null,ESCRITAS=[];
/* Cursos: cada uno tiene su propio contenido. Las preguntas sin "curso" valen para todos (p. ej. las de la nube). */
const CURSOS={4:{nombre:'Cuarto',desc:'Rutinas diarias (daily routines)',icono:'🌞'},5:{nombre:'Quinto y sexto',desc:'Verbos irregulares y comparativos',icono:'🚀'}};
const CURSO_DEFECTO='4'; // curso por defecto hasta que el alumno elija otro
function curso(){const q=QS.get('curso');if(q&&CURSOS[q])return q;try{const v=localStorage.getItem('stateFair.curso');if(CURSOS[v])return v}catch(e){}return CURSO_DEFECTO}
function setCurso(c){try{localStorage.setItem('stateFair.curso',String(c))}catch(e){}BANCO=null}
function normalizar(j){
  const out=[];const fil=QS.get('tema'),niv=QS.get('nivel');
  (j.preguntas||[]).forEach((p,i)=>{
    const ops=(p.opciones||[]).map(String);let ok=-1;
    if(typeof p.correcta==='number')ok=p.correcta;else if(p.respuesta!=null)ok=ops.indexOf(String(p.respuesta));
    if(ok<0&&p.respuesta!=null){ops.push(String(p.respuesta));ok=ops.length-1}
    if(ops.length<2||ok<0)return;
    out.push({id:p.id||('p'+i),txt:p.pregunta,ops,ok,tema:p.tema||'',nivel:p.nivel||1,origen:p.origen||'profesor',ayuda:p.ayuda||'',curso:p.curso});
  });
  // Verbos irregulares: se generan preguntas automáticamente (origen "generada")
  (j.verbos||[]).forEach(v=>{
    const [b,ps,pp]=v,ed=b.replace(/e$/,'')+'ed';
    const opsP=shuffle([...new Set([ps,ed,pp!==ps?pp:b+'s',b])]).filter(x=>x!==ps).slice(0,2).concat(ps);
    out.push({id:'v:'+b+':past',txt:`Past simple of "${b}"`,ops:opsP,ok:2,tema:'irregular verbs',nivel:1,origen:'generada',curso:[5]});
    const opsPP=shuffle([...new Set([pp,ps!==pp?ps:ed,b+'en',ed])]).filter(x=>x!==pp).slice(0,2).concat(pp);
    out.push({id:'v:'+b+':pp',txt:`Past participle of "${b}"`,ops:opsPP,ok:2,tema:'irregular verbs',nivel:2,origen:'generada',curso:[5]});
  });
  // Vocabulario [inglés, español] por curso: de cada par salen 2 preguntas (generadas), con trampas de los otros pares
  (j.vocabulario||[]).forEach(g=>{
    const pares=g.pares||[];if(pares.length<3)return;
    // con "cerca":true las trampas se parecen a la respuesta (thirteen/thirty, half past three/four...)
    const sim=(a,b)=>{let p=0;while(p<a.length&&a[p]===b[p])p++;let q=0;while(q<a.length&&q<b.length&&a[a.length-1-q]===b[b.length-1-q])q++;return Math.max(p,q)};
    pares.forEach(([en,es,emo],i)=>{
      const rest=pares.filter((_,k)=>k!==i);
      const otros=g.cerca?rest.map(x=>[x,sim(en,x[0])+Math.random()*1.5]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]):shuffle(rest);
      const trampas=(k,ok)=>{const r=[];for(const x of otros)if(x[k]!==ok&&!r.includes(x[k]))r.push(x[k]);return r.slice(0,2)};
      const id=(g.id||'voc')+':'+en.replace(/\W+/g,'-'),e=emo?' '+emo:'';
      out.push({id:id+':es',txt:`¿Qué significa «${en}»?${e}`,ops:[es,...trampas(1,es)],ok:0,tema:g.tema||'vocabulary',nivel:1,origen:'generada',curso:g.curso});
      out.push({id:id+':en',txt:`How do you say «${es}» in English?${e}`,ops:[en,...trampas(0,en)],ok:0,tema:g.tema||'vocabulary',nivel:1,origen:'generada',curso:g.curso});
      if(g.escribir!==false)out.push({id:id+':w',tipo:'escribir',resp:[en],txt:`Escríbelo en inglés: «${es}»${e}`,ops:[en],ok:0,tema:g.tema||'vocabulary',nivel:2,origen:'generada',curso:g.curso});
    });
  });
  const cu=curso();
  return out.filter(q=>(!cu||!q.curso||[].concat(q.curso).map(String).includes(cu))&&(!fil||q.tema===fil)&&(!niv||String(q.nivel)===niv));
}
const SB='https://afazjstiqcbopymtrsvt.supabase.co/rest/v1/preguntas_feria',SBK='sb_publishable_grY8nANvjpLiGKffKTm1KQ_aAgQ78zt';
/* Preguntas subidas por profes (tabla preguntas_feria en Supabase). Si falla o tarda, se juega con preguntas.json. */
function preguntasNube(){
  const ctl=window.AbortController?new AbortController():null;
  const t=setTimeout(()=>ctl&&ctl.abort(),4000);
  return fetch(SB+'?select=id,pregunta,opciones,respuesta,nivel,tema&activa=eq.true&limit=1000',{headers:{apikey:SBK},signal:ctl&&ctl.signal})
    .then(r=>r.ok?r.json():[]).catch(()=>[]).then(x=>{clearTimeout(t);return x});
}
function cargarBanco(){
  if(BANCO)return Promise.resolve(BANCO);
  if(!cargando)cargando=Promise.all([
      fetch(BASE+'preguntas.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>EJEMPLO),
      QS.get('nube')==='0'?[]:preguntasNube()])
    .then(([j,nube])=>{
      j=Object.assign({},j);
      if(nube.length){ // con preguntas reales de profes, las de ejemplo sobran
        j.preguntas=(j.preguntas||[]).filter(p=>p.origen!=='ejemplo').concat(nube.map(p=>({id:'db:'+p.id,pregunta:p.pregunta,opciones:p.opciones,respuesta:p.respuesta,nivel:p.nivel,tema:p.tema||'',origen:'profesor'})));
      }
      return j});
  return cargando.then(j=>{let b=normalizar(j);if(!b.some(q=>q.tipo!=='escribir'))b=normalizar(EJEMPLO);ESCRITAS=b.filter(q=>q.tipo==='escribir');BANCO=b.filter(q=>q.tipo!=='escribir');return BANCO});
}
cargarBanco();
async function siguientePregunta(opts){
  opts=opts||{};
  const b=await cargarBanco();
  const pe=opts.probEscribir!=null?opts.probEscribir:CFG.probEscribir;
  const quiere=ESCRITAS.length&&pe>0&&QS.get('escribir')!=='0'&&Math.random()<pe;
  const pool=quiere?ESCRITAS:b;
  let libres=pool.filter(q=>!E.usadas.includes(q.id));
  if(!libres.length){const ids=new Set(pool.map(q=>q.id));E.usadas=E.usadas.filter(id=>!ids.has(id));libres=pool}
  const q=libres[Math.floor(Math.random()*libres.length)];
  E.usadas.push(q.id);guardar();return q;
}
/* Muestra una pregunta. opts: {info:'TIRO 1/3', monedas:3, aviso:'Si fallas...'}
   Devuelve una promesa: true si acierta, false si falla. */
/* Pregunta de ESCRIBIR: compara sin mayúsculas, tildes, apóstrofos, guiones ni espacios (it's = its, twenty-five = twenty five) */
const norm=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'');
function escribirPregunta(q,opts,mon,bg,ops,msg,res){
  ops.className='esc';
  const inp=document.createElement('input');inp.id='fqIn';inp.type='text';inp.autocomplete='off';inp.autocapitalize='none';inp.spellcheck=false;inp.setAttribute('autocorrect','off');inp.placeholder='Escribe aquí…';
  const go=document.createElement('button');go.id='fqGo';go.textContent='COMPROBAR ✔';
  ['keydown','keyup','keypress'].forEach(k=>inp.addEventListener(k,e=>e.stopPropagation())); // que el juego no use Espacio/Enter mientras escribes
  ops.append(inp,go);let hecho=false;
  const comprobar=e=>{if(e)e.stopPropagation();if(hecho)return;const v=norm(inp.value);if(!v){inp.focus();return}
    hecho=true;AU.init();inp.disabled=go.disabled=true;
    const ok=q.resp.some(r=>norm(r)===v);inp.classList.add(ok?'ok':'ko');
    if(ok){E.ok++;E.monedas+=mon;E.puntos+=CFG.ptsPorAcierto;AU.sfx('bien');setTimeout(()=>AU.sfx('coin'),200);
      boom(['CORRECT!','WELL WRITTEN!','PERFECT!','AWESOME!'][Math.floor(Math.random()*4)],innerWidth/2,innerHeight*0.16,Math.min(big()*0.5,58),['#7CFF4F','#ff3d6e'],1.1);
      msg.style.color='#14a85a';msg.textContent='+'+mon+' 🪙  ¡Bien escrito!'}
    else{E.ko++;AU.sfx('mal');msg.style.color='#d00';msg.textContent='¡Uy! Se escribe «'+q.resp[0]+'». '+(opts.fallo?'':'Este intento será más difícil 😬');
      boom('OOPS!',innerWidth/2,innerHeight*0.16,Math.min(big()*0.45,52),['#fff','#2d7dff'],1)}
    guardar();setTimeout(()=>{bg.classList.remove('on');ops.className='';res(ok)},ok?900:2400)};
  go.onclick=comprobar;inp.addEventListener('keydown',e=>{if(e.key==='Enter')comprobar(e)});
  bg.classList.add('on');setTimeout(()=>{try{inp.focus()}catch(e){}},80);
}
function preguntar(info,opts){
  opts=opts||{};
  if(!CFG.preguntasEnJuego&&!opts.siempre)return Promise.resolve(true);
  if(QS.get('ingles')==='0'&&!opts.siempre)return Promise.resolve(true);
  return siguientePregunta(opts).then(q=>new Promise(res=>{
    const bg=$('fqBg'),ops=$('fqOps'),msg=$('fqMsg');
    const mon=opts.monedas!=null?opts.monedas:CFG.monedasPorAcierto;
    $('fqInfo').textContent=(info?info+' · ':'')+'Acierta y gana '+mon+' 🪙';
    $('fqTxt').textContent=q.txt;msg.textContent=opts.aviso||'';msg.style.color='#555';
    ops.innerHTML='';
    const tick=bg.querySelector('.tick');
    if(q.tipo==='escribir'){
      tick.textContent='✍️ WRITE IT!';$('fqInfo').textContent=(info?info+' · ':'')+'Escribe y gana '+mon+' 🪙';
      return escribirPregunta(q,opts,mon,bg,ops,msg,res);
    }
    tick.textContent='🎟️ ENGLISH TIME!';
    const orden=shuffle(q.ops.map((t,i)=>i));
    let hecho=false;
    orden.forEach(i=>{const b=document.createElement('button');b.textContent=q.ops[i];
      b.onclick=e=>{e.stopPropagation();if(hecho)return;hecho=true;AU.init();
        const ok=i===q.ok;
        [...ops.children].forEach((c,j)=>{if(orden[j]===q.ok)c.classList.add('ok');else if(c===b)c.classList.add('ko')});
        if(ok){E.ok++;E.monedas+=mon;E.puntos+=CFG.ptsPorAcierto;AU.sfx('bien');setTimeout(()=>AU.sfx('coin'),200);
          boom(['CORRECT!','GREAT!','YES!','AWESOME!'][Math.floor(Math.random()*4)],innerWidth/2,innerHeight*0.16,Math.min(big()*0.5,58),['#7CFF4F','#ff3d6e'],1.1);
          msg.style.color='#14a85a';msg.textContent='+'+mon+' 🪙  ¡Bien!'}
        else{E.ko++;AU.sfx('mal');msg.style.color='#d00';msg.textContent=opts.fallo||'¡Uy! Era «'+q.ops[q.ok]+'». Este intento será más difícil 😬';
          boom('OOPS!',innerWidth/2,innerHeight*0.16,Math.min(big()*0.45,52),['#fff','#2d7dff'],1)}
        guardar();
        setTimeout(()=>{bg.classList.remove('on');res(ok)},ok?900:1900);
      };ops.appendChild(b)});
    bg.classList.add('on');
  }));
}

/* ---------------------------- MONEDAS ---------------------------- */
function pagar(n){n=n==null?CFG.precio:n;if(E.monedas<n)return false;E.monedas-=n;E.partidas++;guardar();AU.sfx('coin');return true}
function ganar(m,p){E.monedas+=m||0;E.puntos+=p||0;guardar()}
function premio(juego,n){if(n>0){E.premios.push({j:juego,n,t:Date.now()});guardar()}}
function reiniciar(){const keep={usadas:E.usadas};E=Object.assign(nuevo(),keep);guardar()}

/* ------------------------ PANTALLA DE RESULTADO ------------------------
   resultado({n, titulo?, sub?, extra?, onOtra}) — n: 0..4 */
let RES=null;
function resultado(o){
  const n=o.n,pr=CFG.premios[n];
  const pts=pr.pts+(o.extraPts||0),mon=pr.monedas;
  ganar(mon,pts);premio(JUEGO,n);
  RES={n,t:0,pal:n===4?CFG.peluches.oro:(CFG.peluches[JUEGO]||CFG.peluches.aros)};
  $('frT').textContent=o.titulo||pr.titulo;$('frS').textContent=o.sub||pr.sub;
  $('frW').textContent=(o.linea?o.linea+' · ':'')+`+${pts} ⭐`+(mon?` · +${mon} 🪙`:'')+`  (tienes ${E.monedas} 🪙)`;
  const b=$('frOtra');b.disabled=E.monedas<CFG.precio;b.onclick=()=>{cerrarResultado();o.onOtra&&o.onOtra()};
  if(E.monedas<CFG.precio){$('frS').textContent+=' · ¿Quieres más tickets? Vuelve a la 🎟️ taquilla y responde unas preguntas de inglés para conseguirlos.'}
  setTimeout(()=>$('fres').classList.add('on'),900);
  parts.length=0;
  if(n===0){document.body.classList.add('gris');AU.play('triste');AU.sfx('wah');setTimeout(()=>boom(pr.grito,innerWidth*0.5,innerHeight*0.1,big()*0.9,['#cfe8ff','#2d4a7a'],2),300)}
  else{AU.play(null);AU.sfx(n===4?'fanfare':n===1?'meh':'win');setTimeout(()=>{boom(pr.grito,innerWidth/2,innerHeight*0.12,big()*(n>=3?1.1:0.8),n===4?['#ffd43b','#ff3d6e']:null,1.8);if(n>=3)shake()},250);
    setTimeout(()=>{if(RES)AU.play('feria',Feria.musica)},n===4?2400:1400)}
}
function cerrarResultado(){RES=null;$('fres').classList.remove('on');document.body.classList.remove('gris');parts.length=0;AU.play('feria',Feria.musica)}
function drawResult(dt){
  if(!RES)return;RES.t+=dt;
  const W=innerWidth,H=innerHeight,n=RES.n,t=RES.t;
  ctx.fillStyle=n===0?'#3a3f55':'#ffd43b';ctx.fillRect(0,0,W,H);
  const cx=W/2,cy=H*0.42;
  if(n>0){ctx.save();ctx.translate(cx,cy);ctx.rotate(t*0.15);const rc=n===4?['#ffb703','#fff1a8']:['#ff7eb6','#ffd43b','#7ad3ff','#7CFF4F'];
    for(let i=0;i<24;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,Math.hypot(W,H),i*Math.PI/12,(i+1)*Math.PI/12);ctx.fillStyle=rc[i%rc.length];ctx.fill()}ctx.restore();
    ctx.fillStyle='#ffffff22';for(let y=0;y<H;y+=16)for(let x=(y/16%2)*8;x<W;x+=16){ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill()}}
  else{ctx.fillStyle='#232634';ctx.fillRect(0,H*0.75,W,H)}
  const r=$('fres'),ph=r.classList.contains('on')?r.offsetHeight:200,gy=Math.min(H*0.7,H-ph-34),s=Math.min(W*0.085,H*0.085,gy/9.5);
  ctx.fillStyle=n===0?'#232634':'#00000022';ctx.beginPath();ctx.ellipse(cx,gy+4,W*0.45,s*0.5,0,0,7);ctx.fill();
  const appear=clamp(t/0.5,0,1),wob=Math.sin(t*3)*0.04;
  let ch;
  if(n===0){ch=drawChispa(cx,gy,s,0,t);
    const cl=Math.min(W*0.5,s*5);ctx.fillStyle='#6b7388';ctx.strokeStyle='#000';ctx.lineWidth=4;ctx.beginPath();
    [[-0.3,0,0.28],[0,-0.08,0.34],[0.3,0,0.26]].forEach(c=>{ctx.moveTo(cx+c[0]*cl+c[2]*cl*0.7,gy-s*4.6+c[1]*cl);ctx.arc(cx+c[0]*cl,gy-s*4.6+c[1]*cl,c[2]*cl*0.7,0,7)});ctx.fill();ctx.stroke();
    if(Math.random()<0.6)parts.push({k:'rain',x:cx+rnd(-cl*0.45,cl*0.45),y:gy-s*4.3,vx:0,vy:rnd(300,450),life:1.2});
    if(Math.random()<0.07)parts.push({k:'tear',x:cx+(Math.random()<0.5?-1:1)*s*0.35,y:gy-s*1.1,vx:rnd(-160,160),vy:rnd(-220,-120),life:1});
  }else{
    const k=[0,0.32,0.6,1.6,1.8][n]*s*appear;
    if(n>=3){drawPlush(cx+s*1.1,gy,k,RES.pal,n===4,wob);ch=drawChispa(cx-s*1.5,gy,s,n,t)}
    else{ch=drawChispa(cx-s*0.6,gy,s,n,t);drawPlush(cx+s*1.0,gy,k,RES.pal,false,wob)}
    if(n>=3&&Math.random()<(n===4?0.16:0.12))parts.push({k:'heart',x:cx+rnd(-s*2.5,s*2.5),y:gy-rnd(0,s*2),vx:rnd(-20,20),vy:rnd(-140,-70),life:2.2,sz:rnd(s*0.15,s*0.35),c:['#ff3d6e','#ff7eb6','#e5004f'][Math.floor(Math.random()*3)]});
    if(n===2&&Math.random()<0.3)parts.push({k:'conf',x:rnd(0,W),y:-10,vx:rnd(-40,40),vy:rnd(120,220),life:4,c:RINGC[Math.floor(Math.random()*RINGC.length)],rot:rnd(0,6)});
    if(n===4&&Math.random()<0.15)parts.push({k:'coin',x:rnd(0,W),y:-20,vx:0,vy:rnd(200,320),life:4,rot:rnd(0,6)});
    if(n===1&&Math.random()<0.03)parts.push({k:'heart',x:ch.x+s*0.9,y:ch.cy-s,vx:0,vy:-40,life:1.5,sz:s*0.15,c:'#ff7eb6'});
  }
}

/* ------------------------------ EXPORTAR ------------------------------ */
window.Feria={CFG,AU,SONGS,BASE,musica:null,
  get E(){return E},get RES(){return RES},
  monedas:()=>E.monedas,puntos:()=>E.puntos,
  setMonedas(v){E.monedas=Math.max(0,Math.round(v));guardar()},
  setPuntos(v){E.puntos=Math.max(0,Math.round(v));guardar()},
  pagar,ganar,premio,reiniciar,guardar,cargar,
  montar,irFeria,hudRefresh,
  preguntar,cargarBanco,CURSOS,curso,setCurso,
  resultado,cerrarResultado,drawResult,
  boom,edgePow,verdict,big,shake,golpe,
  usarCanvas,rr,star,heart,toldo,cartel,drawPlush,drawChispa,
  parts,chispas,drawParts,RINGC,
  util:{$,lerp,rnd,clamp,shuffle,esc}
};
})();

/* ADMIN común (assets/admin.js): ⚙ discreto abajo-izquierda, igual que en el resto de juegos. También 3 toques arriba-izquierda o Ctrl+Shift+A. */
(function(){
  const src=(document.currentScript&&document.currentScript.src)||'';
  if(!src||window.Admin)return;
  const sc=document.createElement('script');
  sc.src=src.replace(/state-fair\/feria\.js.*$/,'assets/admin.js');
  sc.onload=()=>{
    const F=window.Feria,nom=(document.title||'Feria').slice(0,30);
    window.Admin.init({game:nom,actions:[
      {label:'🪙 +50 monedas',run:()=>{F.setMonedas(F.monedas()+50);F.hudRefresh();return 'Monedas: '+F.monedas()}},
      {label:'🪙 Monedas a 0',run:()=>{F.setMonedas(0);F.hudRefresh();return 'Monedas a 0'}},
      {label:'🎪 Ir a la feria',run:()=>{F.irFeria()}},
      {label:'🚪 Salir del admin',run:()=>{try{sessionStorage.removeItem('aa_ok')}catch(e){}location.reload()}}]});
    const g=document.createElement('button');
    g.id='gear';g.setAttribute('aria-label','admin');g.textContent='⚙';
    g.style.cssText='position:fixed;left:6px;bottom:6px;z-index:80;background:none;border:0;color:#fff;opacity:.18;font-size:1rem;cursor:pointer';
    g.onclick=window.Admin.open;document.body.appendChild(g);
  };
  document.head.appendChild(sc);
})();
