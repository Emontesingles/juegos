'use strict';
const W=400,H=720,GAME='safari-photo';
const $=id=>document.getElementById(id),cv=$('c'),ui=$('ui');
const art=document.createElement('script');art.src='art.js?v=1';art.onload=boot;document.body.appendChild(art);

/* ---------- datos guardados ---------- */
const DEF={money:0,parks:['savanna'],park:'savanna',cam:0,stab:0,speed:0,ach:[],photos:0,seen:false,mute:false};
let S;try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem('safari1')))}catch(e){S={...DEF}}
let testing=false; // sesión de admin: no se guarda ni puntúa
function save(){if(!testing)try{localStorage.setItem('safari1',JSON.stringify(S))}catch(e){}}

/* ---------- preguntas (las del profe mandan) ---------- */
const QS=[['An elephant is ___ than a monkey.',['bigger','big','biggest']],['A giraffe has got a long ___.',['neck','nose','knee']],['Lions ___ meat.',['eat','eats','eating']],['A zebra ___ black and white stripes.',['has got','have got','is got']],['I ___ a camera in my bag.',['have got','has got','am got']],['The monkey ___ climbing the tree.',['is','are','am']],['Penguins ___ fly.',["can't",'doesn’t','aren’t']],['Which animal can you ride?',['a horse','a snake','a parrot']],['There ___ two hippos in the river.',['are','is','am']],['The opposite of "fast" is ___.',['slow','tall','short']],['We take photos with a ___.',['camera','kitchen','pencil']],['A snake has got no ___.',['legs','eyes','head']],['___ you like tigers?',['Do','Does','Are']],['She ___ like spiders.',["doesn't","don't","isn't"]],['The crocodile lives near the ___.',['river','moon','library']],['A baby dog is a ___.',['puppy','kitten','cub scout']],['My favourite animal ___ the panda.',['is','are','have']],['Look! The elephant ___ water.',['is drinking','drinking','drink']]];
let qbag=[];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function nextQ(){if(!qbag.length){const own=window.AULA&&AULA.questions&&AULA.questions();qbag=shuffle((own&&own.length?own:QS).slice())}return qbag.pop()}

/* ---------- sonido ---------- */
let ac,mus,note=0;
function tone(f,d=.1,type='square',v=.05,when=0){if(S.mute||!ac)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+when;o.type=type;o.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}
function audio(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();mus=setInterval(()=>{const m=[392,0,494,587,0,494,440,0,330,392,0,440,494,0,587,0];const f=m[note++%m.length];if(f)tone(f,.14,'triangle',.035);if(note%4===1)tone(note%16<8?98:131,.2,'sine',.08)},170)}catch(e){}}else ac.resume()}
const sfx={ok(){[523,659,784].forEach((f,i)=>tone(f,.12,'square',.05,i*.07))},bad(){tone(160,.3,'sawtooth',.06)},click(){tone(1800,.04,'square',.08);tone(900,.05,'square',.08,.06)}};

/* ---------- logros ---------- */
const ACH=[['first','Say cheese!','Take your first photo'],['ten','Snap happy','10 good photos'],['fifty','Paparazzi of the zoo','50 good photos'],['two','Living legend','200 good photos'],['perfect','Pin sharp','A PERFECT chase photo'],['perf3','Robot eye','3 perfect photos in one trip'],['streak5','On fire','5 animals in a row'],['streak12','Unstoppable','12 animals in a row'],['flash','Lightning finger','Catch one in under half a second'],['oops','That was a bush','Photograph an empty bush'],['wrong','Is that an elephant?','Shoot the wrong animal 3 times in a trip'],['thumb','My thumb!','A totally blurry chase photo'],['flawless','Flawless trip','Finish a trip with no mistakes'],['rich','Pocket full of bananas','Have $200'],['study','Teacher\'s favourite','10 right answers in a row'],['guess','Lucky monkey? No.','3 wrong answers in a row'],['cam','Big lens energy','Buy the best camera'],['jeep','Smooth ride','Max out the jeep'],['jungle','Welcome to the jungle','Unlock the jungle'],['ice','Brrr!','Unlock the frozen land'],['p1000','Magazine cover','Score 1,000 in one trip'],['p2000','National treasure','Score 2,000 in one trip']];
let toastT;
function toast(t){$('toast').textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').textContent='',2200)}
function ach(id){if(testing||S.ach.includes(id))return;S.ach.push(id);save();toast('🏅 '+ACH.find(a=>a[0]===id)[1]);sfx.ok()}

/* ---------- estado ---------- */
let scene='menu',t=0,T=null,fx=[],trip=null,goodRow=0,badRow=0;
const park=()=>PARKS.find(p=>p.id===S.park)||PARKS[0];
function pow(txt,x,y,c='#ffd23f'){fx.push({txt,x,y,c,t:0})}
function show(html){ui.innerHTML=html;ui.hidden=false}
function hide(){ui.hidden=true;ui.innerHTML=''}
function on(sel,fn){ui.querySelectorAll(sel).forEach(b=>b.onclick=()=>{audio();fn(b)})}

/* ---------- menú ---------- */
function menu(){scene='menu';trip=null;$('skip').hidden=true;
 show(`<h1>SAFARI<br>PHOTO</h1><div class="card"><p>📍 <b>${park().name}</b> · 💵 $${S.money}</p>
 <button class="go" id="play">📸 Start safari</button><button id="earn">⛽ Earn money (English)</button><button class="alt" id="shop">🛒 Shop &amp; parks</button>
 <div class="row"><button id="alb">🏅 Album</button><button id="rank">🏆 Top 10</button></div><div class="row"><button id="film">🎬 Intro</button><button id="snd">${S.mute?'🔇':'🔊'}</button></div>
 <p style="font-size:13px">Idea original de Eduardo Montes</p></div>`);
 on('#play',startTrip);on('#earn',()=>quiz(0,0));on('#shop',shop);on('#alb',album);on('#rank',()=>ranking());on('#film',intro);on('#snd',b=>{S.mute=!S.mute;save();b.textContent=S.mute?'🔇':'🔊'})}

/* ---------- preguntas = dinero ---------- */
function quiz(i,earned){scene='menu';
 if(i>=5){show(`<div class="card"><h2>KA-CHING!</h2><p>You earned <b>$${earned}</b></p><button class="go" id="again">Another 5</button><button id="back">Menu</button></div>`);on('#again',()=>quiz(0,0));on('#back',menu);return}
 const q=nextQ(),right=q[1][0],opts=shuffle(q[1].slice()),born=performance.now();
 show(`<div class="card"><p>Question ${i+1}/5 · 💵 $${S.money}</p><p id="qt" style="font-size:22px;font-weight:800"></p><div id="ops"></div><p id="fb"></p><button class="no" id="back">Leave</button></div>`);
 $('qt').textContent=q[0];
 opts.forEach(o=>{const b=document.createElement('button');b.className='alt op';b.textContent=o;$('ops').appendChild(b)});
 on('#back',menu);
 let done=false;
 on('.op',b=>{if(done)return;const fast=performance.now()-born<900;if(fast){$('fb').textContent='Whoa! Read it first 👀';return}done=true;const ok=b.textContent===right;
  if(window.AULA&&!testing)AULA.answer(q[0],ok,'Safari Photo',b.textContent);
  ui.querySelectorAll('.op').forEach(x=>{if(x.textContent===right)x.className='go op'});
  if(ok){S.money+=10;goodRow++;badRow=0;sfx.ok();$('fb').textContent='YES! +$10';if(goodRow>=10)ach('study');if(S.money>=200)ach('rich')}
  else{b.className='no op';goodRow=0;badRow++;sfx.bad();$('fb').textContent='Oh no! It is: '+right;if(badRow>=3)ach('guess')}
  save();const me=ui.firstChild;setTimeout(()=>{if(ui.firstChild===me)quiz(i+1,earned+(ok?10:0))},ok?900:2600)})}

/* ---------- tienda ---------- */
const UPG=[['cam','📷 Camera','Longer sharp moment',[60,150,300]],['stab','🛞 Stable jeep','Less shaking',[50,120,220]],['speed','🚀 Fast jeep','The animal stays longer',[50,120,220]]];
function shop(){
 show(`<div class="card"><h2>SHOP</h2><p>💵 $${S.money}</p><ul>${PARKS.map(p=>{const own=S.parks.includes(p.id);return`<li><span>🗺️ <b>${p.name}</b></span><button data-p="${p.id}" ${S.park===p.id||(!own&&S.money<p.price)?'disabled':''}>${S.park===p.id?'Here':own?'Go':'$'+p.price}</button></li>`}).join('')}
 ${UPG.map(([k,n,d,pr])=>{const l=S[k];return`<li><span><b>${n}</b> ${'★'.repeat(l)}${'☆'.repeat(3-l)}<br><small>${d}</small></span><button data-u="${k}" ${l>2||S.money<pr[l]?'disabled':''}>${l>2?'MAX':'$'+pr[l]}</button></li>`}).join('')}</ul><button id="back">Menu</button></div>`);
 on('[data-p]',b=>{const p=PARKS.find(x=>x.id===b.dataset.p);if(!S.parks.includes(p.id)){S.money-=p.price;S.parks.push(p.id);sfx.ok();if(p.id==='jungle')ach('jungle');if(p.id==='arctic')ach('ice')}S.park=p.id;save();shop()});
 on('[data-u]',b=>{const u=UPG.find(x=>x[0]===b.dataset.u),k=u[0];S.money-=u[3][S[k]];S[k]++;sfx.ok();if(S.cam>2)ach('cam');if(S.stab>2&&S.speed>2)ach('jeep');save();shop()});
 on('#back',menu)}
function album(){show(`<div class="card"><h2>ALBUM ${S.ach.length}/${ACH.length}</h2><ul>${ACH.map(([id,n,d])=>`<li><span>${S.ach.includes(id)?'🏅':'🔒'} <b>${n}</b><br><small>${d}</small></span></li>`).join('')}</ul><button id="back">Menu</button></div>`);on('#back',menu)}

/* ---------- ranking: solo los últimos 15 días, sin clase ---------- */
async function ranking(mine,demo){
 show(`<div class="card"><h2>🏆 TOP 10</h2><p>Last 15 days</p><ul id="rk"><li>Loading…</li></ul><button id="back">Menu</button></div>`);on('#back',menu);
 const list=$('rk');let rows;
 try{if(demo)rows=[['Ana',2150],['Leo',1780],['Mia',1320],['Hugo',900]].map(([name,score],i)=>({name,score,created_at:new Date(Date.now()-i*9e7).toISOString()}));
  else{const since=new Date(Date.now()-15*864e5).toISOString(),now=new Date().toISOString();
   const r=await fetch(`https://afazjstiqcbopymtrsvt.supabase.co/rest/v1/scores?select=name,score,created_at,trampa_hasta&game=eq.${GAME}&created_at=gte.${since}&or=(trampa_hasta.is.null,trampa_hasta.gt.${now})&order=score.desc,created_at.asc&limit=10`,{headers:{apikey:'sb_publishable_grY8nANvjpLiGKffKTm1KQ_aAgQ78zt'}});
   if(!r.ok)throw 0;rows=await r.json()}
 }catch(e){list.innerHTML='<li>Ranking not available.</li>';return}
 list.innerHTML=rows.length?'':'<li>No scores yet. Be the first!</li>';
 rows.forEach((r,i)=>{const li=document.createElement('li'),n=document.createElement('span'),p=document.createElement('b');
  n.textContent=(['🥇','🥈','🥉'][i]||(i+1)+'.')+' '+r.name+(r.trampa_hasta?' "tramposo"':'');p.textContent=r.score;
  if(Date.now()-Date.parse(r.created_at)<48*36e5)li.className='new';li.append(n,p);list.appendChild(li)})}

/* ---------- intro ---------- */
const FILM=[['This is Max. Max takes photos.','truck'],['Today, the magazine needs AMAZING animals!','boss'],['"Bring me the elephant... or bring me nothing!"','boss'],['But the animals are very shy. And very fast!','peek'],['Hold on tight. Let\'s go on a SAFARI!','run']];
let shot=0,shotT=0;
function intro(){audio();hide();scene='intro';shot=0;shotT=0;$('skip').hidden=false}
function endIntro(){S.seen=true;save();menu()}
$('skip').onclick=()=>{audio();endIntro()};

/* ---------- partida: busca, persecución, busca, persecución ---------- */
const SPOTS=[[90,330],[300,350],[200,455],[85,575],[305,585]];
function startTrip(){audio();trip={stage:0,score:0,photos:0,miss:0,wrong:0,row:0,perf:0,admin:testing};if(window.AULA&&!testing)AULA.log('start',{});hide();nextStage()}
function nextStage(){const s=trip.stage;if(s>=4)return endTrip();hide();
 if(s%2===0)findStart();else chaseStart()}
function findStart(n=6){scene='find';T={left:n,total:n,pop:null,wait:1.6,want:null,banner:1.6}}
function newPop(){const a=park().animals;T.want=a[Math.random()*a.length|0];
 const names=shuffle([T.want,...shuffle(a.filter(x=>x!==T.want)).slice(0,2+(trip.stage>0))]);
 T.queue=names;T.pop=null;T.wait=1.1;T.banner=9}
function findUpdate(dt){
 if(T.banner>0&&!T.want){T.banner-=dt;if(T.banner<=0)newPop();return}
 if(T.wait>0){T.wait-=dt;return}
 if(!T.pop){if(!T.queue.length){trip.miss++;trip.row=0;pow('TOO SLOW!',200,300,'#ff8a80');return doneFind()}
  let i;do i=Math.random()*SPOTS.length|0;while(i===T.last);T.last=i;
  const dur=(park().id==='savanna'?1.8:park().id==='jungle'?1.55:1.35)+S.speed*.12;T.pop={n:T.queue.shift(),x:SPOTS[i][0],y:SPOTS[i][1],t:0,dur};tone(500,.08,'sine',.06)}
 const p=T.pop;p.t+=dt;if(p.t>p.dur){T.pop=null;T.wait=.25}}
function doneFind(){T.left--;T.pop=null;T.want=null;T.banner=.7;if(T.left<=0){trip.stage++;scene='wait';setTimeout(()=>scene==='wait'&&nextStage(),900)}}
function findTap(x,y){const p=T.pop;
 if(!T.want||T.wait>0)return;
 if(!p){ach('oops');return}
 const up=rise(p);if(Math.hypot(x-p.x,y-(p.y-62*up))>82){pow('WHIFF!',x,y,'#fff');sfx.bad();if(SPOTS.some(s=>Math.hypot(x-s[0],y-s[1])<50))ach('oops');return}
 sfx.click();T.flash=.18;
 if(p.n===T.want){const pts=100+Math.round((1-p.t/p.dur)*60);trip.score+=pts;trip.row++;gotPhoto();pow(['SNAP!','KA-POW!','BOOM!','CLICK!'][Math.random()*4|0]+' +'+pts,p.x,p.y-120);sfx.ok();if(p.t<.5)ach('flash');if(trip.row>=5)ach('streak5');if(trip.row>=12)ach('streak12');doneFind()}
 else{trip.wrong++;trip.row=0;trip.score=Math.max(0,trip.score-40);pow("That's a "+p.n+'!',200,280,'#ff8a80');sfx.bad();if(trip.wrong>=3)ach('wrong');T.pop=null;T.wait=.3}}
function gotPhoto(){trip.photos++;if(!testing){S.photos++;save()}ach('first');if(S.photos>=10)ach('ten');if(S.photos>=50)ach('fifty');if(S.photos>=200)ach('two')}
const rise=p=>Math.min(1,p.t/.18,(p.dur-p.t)/.18);

/* persecución: el animal cruza el visor y solo un instante está enfocado */
function chaseStart(){scene='chase';const a=park().animals;T={n:a[Math.random()*a.length|0],ph:'run',t:0,shots:0,total:2}}
function aim(){T.ph='aim';T.t=0;T.peak=1.3+Math.random()*1.7;T.res=null}
const off=()=>(T.t-T.peak)*(150-S.speed*22); // px desde el centro
const win=()=>.13+S.cam*.04;
function chaseUpdate(dt){T.t+=dt;
 if(T.ph==='run'&&T.t>2.6)aim();
 else if(T.ph==='aim'&&T.t>T.peak+1.6)shoot(true);
 else if(T.ph==='res'&&T.t>1.7){if(T.shots<T.total)aim();else{trip.stage++;nextStage()}}}
function shoot(late){if(scene!=='chase'||T.ph!=='aim')return;const d=Math.abs(T.t-T.peak),w=win();sfx.click();
 let r=late?['TOO LATE!',0]:d<w*.6?['PERFECT!',300]:d<w*1.3?['GREAT!',180]:d<w*2.6?['A bit blurry',70]:['TOTAL BLUR!',0];
 if(r[1]){trip.score+=r[1];gotPhoto();sfx.ok()}else{trip.miss++;sfx.bad();ach('thumb')}
 if(r[1]===300){ach('perfect');if(++trip.perf>=3)ach('perf3')}
 T.res={txt:r[0],pts:r[1],off:late?200:off(),blur:late?14:Math.max(0,(d-w*.6)*26)};T.ph='res';T.t=0;T.shots++}

function endTrip(){const tr=trip;scene='menu';
 if(!tr.admin){if(window.AULA)AULA.log('finish',{puntos:tr.score});if(!tr.miss&&!tr.wrong)ach('flawless');if(tr.score>=1000)ach('p1000');if(tr.score>=2000)ach('p2000')}
 show(`<div class="card"><h2>${tr.score>=1500?'COVER PHOTO!':tr.score>=800?'NICE SHOTS!':'THE BOSS IS NOT HAPPY'}</h2><p style="font-size:30px"><b>${tr.score}</b> points</p><p>📸 ${tr.photos} good photos</p>
 ${tr.admin?'<p>Admin test: score not saved.</p>':'<input id="nm" maxlength="14" placeholder="YOUR NAME"><button class="go" id="sv">Save score</button>'}<button id="earn">⛽ Earn money</button><button class="alt" id="back">Menu</button></div>`);
 if(!tr.admin){try{$('nm').value=localStorage.getItem('mc-nombre')||''}catch(e){}
  on('#sv',async b=>{const n=$('nm').value.trim();if(!n)return $('nm').focus();b.disabled=true;try{localStorage.setItem('mc-nombre',n)}catch(e){}
   try{await Marcador.guardar(GAME,n,tr.score);ranking()}catch(e){b.disabled=false;toast('Could not save. Try again.')}})}
 on('#earn',()=>quiz(0,0));on('#back',menu)}

/* ---------- admin ---------- */
let admin=false;
$('gear').onclick=()=>{audio();const prev=scene;scene='menu';$('skip').hidden=true;
 if(!admin){show(`<div class="card"><h2>ADMIN</h2><input id="pw" type="password" placeholder="password"><button class="go" id="ok">Enter</button><button id="back">Cancel</button></div>`);
  on('#ok',()=>{if($('pw').value.trim()==='Edumenta'){admin=true;testing=true;$('gear').onclick()}else{$('pw').value='';toast('Wrong password')}});on('#back',menu);return}
 const go=fn=>()=>{trip={stage:0,score:0,photos:0,miss:0,wrong:0,row:0,perf:0,admin:true};hide();fn()};
 const acts=[['🎬 Intro',intro],...FILM.map((f,i)=>['🎞️ Scene '+(i+1),()=>{intro();shot=i}]),['🔎 Find the animal',go(findStart)],['🚙 Chase',go(()=>{trip.stage=3;chaseStart()})],['🎯 Viewfinder',go(()=>{trip.stage=3;chaseStart();aim()})],['🏁 Results',go(()=>{trip.score=1620;trip.photos=11;endTrip()})],['⛽ Questions',()=>quiz(0,0)],['🛒 Shop',shop],['🏅 Album',album],['🔔 Achievement notice',()=>{menu();toast('🏅 '+ACH[0][1])}],['🏆 Real top 10',()=>ranking()],['🥇 Demo podium',()=>ranking(null,true)],['💵 +$500',()=>{S.money+=500;menu()}],['🗺️ Unlock parks',()=>{S.parks=PARKS.map(p=>p.id);shop()}],['🚪 Exit admin',()=>{admin=false;testing=false;try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem('safari1')))}catch(e){}menu()}]];
 show(`<div class="card"><h2>ADMIN</h2>${acts.map((a,i)=>`<button data-a="${i}">${a[0]}</button>`).join('')}</div>`);
 on('[data-a]',b=>acts[+b.dataset.a][1]())};

/* ---------- entrada ---------- */
const BTN={x:322,y:640,r:52};
cv.addEventListener('pointerdown',e=>{audio();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 if(scene==='find')findTap(x,y);
 else if(scene==='chase'&&Math.hypot(x-BTN.x,y-BTN.y)<BTN.r+25)shoot();
 else if(scene==='intro'&&shotT>.6)nextShot()});
addEventListener('keydown',e=>{if(e.code==='Space'&&scene==='chase'){e.preventDefault();shoot()}});
function nextShot(){shot++;shotT=0;if(shot>=FILM.length)endIntro()}

/* ---------- dibujo ---------- */
function txt(s,x,y,size,c='#fff',font='Bangers'){g.font=`${font==='Bangers'?'400':'800'} ${size}px ${font==='Bangers'?'Bangers':'"Baloo 2"'},sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size/5;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}
function wrap(s,y,size){g.font=`800 ${size}px "Baloo 2",sans-serif`;let line='',out=[];for(const w of s.split(' ')){if(g.measureText(line+w).width>W-56&&line){out.push(line);line=''}line+=w+' '}out.push(line);out.forEach((l,i)=>txt(l.trim(),W/2,y+i*size*1.25,size,'#fff','Baloo'))}
function drawFilm(){const[s,k]=FILM[shot],p=PARKS[0],z=1+Math.min(shotT,6)*.012;
 g.save();g.translate(200,360);g.scale(z,z);g.translate(-200,-360);
 if(k==='truck'){scenery(p,W,H,shotT*30);jeep(Math.min(200,-120+shotT*190),500,1.35,t)}
 else if(k==='boss'){g.fillStyle='#7b5ea7';g.fillRect(-20,-20,440,760);for(let i=0;i<12;i++)path(`M200 320L${200+Math.cos(i*.52+t*.2)*600} ${320+Math.sin(i*.52+t*.2)*600}`,null,false);
  path('M90 560Q100 380 200 380Q300 380 310 560Z','#2f6f68');path('M188 385l12 80l12 -80Z','#e63946');el(200,300,78,86,'#f1b98a');g.save();g.translate(200,0);eyes(285,30,shot===2?'wow':'');g.restore();path('M150 335q50 -26 100 0q-50 6 -100 0','#6b3f2a');if(Math.sin(t*11)>0)el(200,355,20,15,'#7a2e3a');else path('M180 352q20 8 40 0',null);path('M122 260q20 -70 78 -52q60 -18 78 52q-40 -26 -78 -18q-40 -8 -78 18Z','#6b3f2a');path('M40 560H360V740H40Z','#a9743f');head('elephant',300,520,.7)}
 else if(k==='peek'){scenery(p,W,H,0);[['giraffe',90,420],['lion',290,470],['zebra',170,570]].forEach(([n,x,y],i)=>{const u=Math.max(0,Math.sin(shotT*2.4-i*1.3));head(n,x,y-u*85,1,'wow');bush(p,x,y,1.2)})}
 else{scenery(p,W,H,shotT*420);runner('elephant',300+Math.sin(t*3)*15,460,1,t);jeep(105,540,1.05,t,Math.sin(t*5)>.96)}
 g.restore();
 g.fillStyle='#000';g.fillRect(0,0,W,48);g.fillRect(0,H-150,W,150);
 wrap(s.slice(0,Math.floor(shotT*28)),H-112,23);txt('tap ▶',W-50,H-20,18,'#ffd23f');
 if(shotT>7)nextShot()}
function drawFind(){const p=park();scenery(p,W,H,60);
 SPOTS.forEach(([x,y])=>{const q=T.pop;if(q&&q.x===x&&q.y===y){const u=rise(q);head(q.n,x,y-68*u+10,.45+.55*u,q.t>q.dur*.6?'wow':'')}bush(p,x,y)});
 jeep(200,690,.8,0);
 g.fillStyle='rgba(43,33,64,.85)';g.beginPath();g.roundRect(30,70,340,100,22);g.fill();
 if(T.want){txt('Take a photo of the…',200,94,19,'#fff','Baloo');txt(T.want.toUpperCase(),200,137,46,'#ffd23f')}else txt(T.left===T.total?'Where is it?':'Next one!',200,120,34)}
function drawChase(){const p=park(),shake=(3-S.stab)*2;
 if(T.ph==='run'){scenery(p,W,H,T.t*380);runner(T.n,285+Math.sin(t*3)*20,440,1,t);jeep(105,565,1.1,t);
  txt('OH NO!',200,110,52,'#ff8a80');txt('The '+T.n+' is escaping!',200,165,30);txt('Get your camera ready…',200,210,20,'#fff','Baloo');return}
 const res=T.ph==='res',o=res?T.res.off:off(),blur=res?T.res.blur:Math.min(14,Math.max(0,(Math.abs(T.t-T.peak)-win()*.6)*26));
 g.save();g.translate(Math.sin(t*23)*shake,Math.cos(t*31)*shake);scenery(p,W,H,(res?T.peak:T.t)*300);
 g.save();if(blur>.5){g.filter=`blur(${blur}px)`;if(g.filter==='none')g.globalAlpha=.7}runner(T.n,200+o,410,1.35,res?T.peak:T.t);
 if(blur>.5){g.globalAlpha=.25;for(const k of[-2,-1,1,2])runner(T.n,200+o+k*blur*2,410,1.35,res?T.peak:T.t)}g.restore();g.restore();
 const sharp=!res&&blur<.5;g.lineWidth=5;g.strokeStyle=sharp?'#5fd068':'#fff';
 for(const[x,y,a,b]of[[55,270,1,1],[345,270,-1,1],[55,540,1,-1],[345,540,-1,-1]]){g.beginPath();g.moveTo(x,y+b*40);g.lineTo(x,y);g.lineTo(x+a*40,y);g.stroke()}
 txt('Photo '+Math.min(T.total,T.shots+(res?0:1))+'/'+T.total,200,100,26);txt(sharp?'NOW!':'Wait for focus…',200,150,sharp?52:28,sharp?'#5fd068':'#fff');
 if(res){if(T.t<.12){g.fillStyle='#fff';g.fillRect(0,0,W,H)}txt(T.res.txt,200,215,46,T.res.pts?'#ffd23f':'#ff8a80');if(T.res.pts)txt('+'+T.res.pts,200,265,30)}
 el(BTN.x,BTN.y,BTN.r+8,BTN.r+8,'#2b2140');el(BTN.x,BTN.y+(res&&T.t<.2?4:0),BTN.r,BTN.r,res?'#c9c9d6':'#ffd23f');
 path(`M${BTN.x-28} ${BTN.y-14}h14l6 -9h16l6 9h14v34h-56Z`,'#fffaf0');el(BTN.x,BTN.y+3,11,11,'#8ce0ff')}
let last=0;
function frame(ms){const dt=Math.min(.05,(ms-last)/1000||0);last=ms;t+=dt;
 if(scene==='find')findUpdate(dt);else if(scene==='chase')chaseUpdate(dt);else if(scene==='intro')shotT+=dt;
 if(scene==='intro')drawFilm();
 else if((scene==='find'||scene==='wait')&&T)drawFind();
 else if(scene==='chase')drawChase();
 else{scenery(park(),W,H,t*40);bush(park(),340,585,1);head(park().animals[0],340,540+Math.sin(t*2)*8,.8,'');jeep(150,650,1.1,t)}
 if(scene==='find'||scene==='chase'){txt('⭐ '+trip.score,200,38,32,'#ffd23f')}
 if(scene==='find'&&T.flash>0){T.flash-=dt;g.fillStyle=`rgba(255,255,255,${T.flash*3})`;g.fillRect(0,0,W,H)}
 fx=fx.filter(f=>(f.t+=dt)<.9);for(const f of fx){g.save();g.translate(f.x<90?90:f.x>310?310:f.x,f.y-f.t*40);g.rotate(-.08);const s=1+Math.max(0,.15-f.t)*4;g.scale(s,s);txt(f.txt,0,0,34,f.c);g.restore()}
 requestAnimationFrame(frame)}
function size(){const s=Math.min(innerWidth/W,innerHeight/H),w=$('wrap');w.style.width=W*s+'px';w.style.height=H*s+'px';const d=Math.min(3,devicePixelRatio||1);cv.width=W*s*d;cv.height=H*s*d;g.setTransform(s*d,0,0,s*d,0,0)}
function boot(){g=cv.getContext('2d');addEventListener('resize',size);size();
 if(window.AULA){window.AULA=AULA}
 try{AULA.init({game:'Safari Photo',topic:'Animals and basic grammar',student:true,start:()=>scene==='menu'})}catch(e){}
 if(window.AulaRetro)AulaRetro.badge(()=>scene==='menu');
 requestAnimationFrame(frame);
 if(S.seen)menu();else show(`<h1>SAFARI<br>PHOTO</h1><div class="card"><button class="go" id="go">▶ Play</button></div>`),on('#go',intro)}
