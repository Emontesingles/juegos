'use strict';
/* Dibujo vectorial de animales, todoterreno y paisajes */
const INK='#2b2140';
let g; // contexto
function el(x,y,rx,ry,f,rot=0,line=true){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fillStyle=f;g.fill();if(line){g.lineWidth=3.5;g.strokeStyle=INK;g.stroke()}}
function path(d,f,line=true,w=3.5){const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(line){g.lineWidth=w;g.strokeStyle=INK;g.lineJoin=g.lineCap='round';g.stroke(p)}}
function eyes(y,dx,mood){for(const s of[-1,1]){el(s*dx,y,8,9.5,'#fff');el(s*dx+1.5,y+1.5,3.8,4.4,INK,0,false);el(s*dx+3,y-.5,1.4,1.4,'#fff',0,false);
 path(mood==='wow'?`M${s*dx-9} ${y-17}q9 -7 18 0`:`M${s*dx-8} ${y-14}q8 -5 16 0`,null)}}
function mouth(y,mood){if(mood==='wow')el(0,y+3,6,7,'#7a2e3a');else path(`M-12 ${y}q12 12 24 0`,null)}
function cheeks(y,dx){g.globalAlpha=.35;el(-dx,y,7,4.5,'#ff5d73',0,false);el(dx,y,7,4.5,'#ff5d73',0,false);g.globalAlpha=1}

/* cabeza centrada en 0,0 (aprox. 100x100) */
const HEAD={
 elephant(m){for(const s of[-1,1]){el(s*46,-4,30,38,'#9fb0c8',s*.2);el(s*47,-2,18,26,'#f4a9b8',s*.2,false)}el(0,-5,36,38,'#b7c6da');
  path('M-12 8C-14 40 -12 62 10 66C28 68 30 48 18 48C16 56 8 56 9 44C11 30 12 20 12 8Z','#b7c6da');for(const s of[-1,1])path(`M${s*15} 22q${s*4} 20 ${s*20} 18q${s*-6} -6 ${s*-8} -20Z`,'#fffdf2');eyes(-14,15,m);cheeks(6,25)},
 giraffe(m){for(const s of[-1,1]){path(`M${s*12} -34L${s*16} -58`,null,true,8);el(s*16,-60,7,7,'#8a5a2b');el(s*36,-28,17,9,'#ffd166',s*-.4)}el(0,-10,29,34,'#ffd166');el(-17,-26,7,6,'#b9732f',0,false);el(19,-22,6,8,'#b9732f',0,false);el(2,-36,6,5,'#b9732f',0,false);
  el(0,18,27,21,'#ffe6b0');el(-9,11,3,4,INK,0,false);el(9,11,3,4,INK,0,false);eyes(-13,13,m);mouth(23,m)},
 lion(m){for(let i=0;i<14;i++){const a=i/14*6.283;el(Math.cos(a)*40,Math.sin(a)*40,18,18,'#c8641e')}el(0,0,43,43,'#c8641e',0,false);for(const s of[-1,1]){el(s*27,-30,11,11,'#ffc34d')}el(0,2,35,36,'#ffc34d');
  el(-10,18,13,11,'#fff1cf');el(10,18,13,11,'#fff1cf');path('M-8 6h16l-8 9Z','#7a3b2e');eyes(-10,15,m);mouth(27,m)},
 zebra(m){for(const s of[-1,1])el(s*24,-40,9,18,'#fff',s*.45);path('M-6 -50l6 -14l6 14',INK);el(0,-8,30,38,'#fff');
  path('M-28 -18l18 6M28 -18l-18 6M-27 4l13 2M27 4l-13 2M-10 -44l6 14M12 -43l-6 13',null,true,6);el(0,22,26,19,'#56506b');el(-9,18,3,4,'#000',0,false);el(9,18,3,4,'#000',0,false);eyes(-14,13,m);mouth(28,m)},
 hippo(m){for(const s of[-1,1]){el(s*26,-36,10,11,'#a78bc4');el(s*26,-36,4,5,'#f4a9b8',0,false)}el(0,-12,33,30,'#b79bd6');el(0,18,45,28,'#c6abe2');for(const s of[-1,1]){el(s*17,7,6,5,'#5d3f7a');path(`M${s*14} 33h${s*9}v10h${s*-9}Z`,'#fff')}eyes(-18,14,m);path('M-28 30q28 14 56 0',null)},
 rhino(m){for(const s of[-1,1])el(s*30,-34,10,17,'#8f98a3',s*.5);el(0,-8,33,35,'#aab3bd');el(0,22,30,23,'#bcc4cd');path('M-10 8Q-2 -30 6 -36Q8 -10 12 8Z','#f6ecd2');el(-12,28,4,5,INK,0,false);el(12,28,4,5,INK,0,false);eyes(-13,17,m);mouth(36,m)},
 monkey(m){for(const s of[-1,1]){el(s*40,-4,16,17,'#8a5530');el(s*40,-4,8,9,'#f3c9a0',0,false)}el(0,-4,36,37,'#8a5530');path('M-28 -6C-30 -30 -6 -30 0 -16C6 -30 30 -30 28 -6C32 14 20 34 0 34C-20 34 -32 14 -28 -6Z','#f3c9a0');el(-4,9,2,3,INK,0,false);el(4,9,2,3,INK,0,false);eyes(-9,12,m);mouth(19,m)},
 tiger(m){for(const s of[-1,1]){el(s*28,-31,13,13,'#ff9a2e');el(s*28,-31,6,6,'#ffd9b0',0,false)}el(0,0,39,37,'#ff9a2e');path('M0 -37v14M-14 -34l4 11M14 -34l-4 11M-39 -6l15 4M39 -6l-15 4M-36 14l13 -3M36 14l-13 -3',null,true,6);el(-11,17,14,12,'#fff');el(11,17,14,12,'#fff');path('M-7 6h14l-7 8Z','#e2586b');eyes(-10,16,m);mouth(26,m)},
 gorilla(m){for(const s of[-1,1])el(s*39,-6,10,12,'#4a4458');el(0,-16,32,31,'#4a4458');el(0,6,37,33,'#4a4458');path('M-27 -8C-25 -28 -4 -22 0 -16C4 -22 25 -28 27 -8C30 20 18 34 0 34C-18 34 -30 20 -27 -8Z','#9b8f9e');el(-7,9,4,3,INK,0,false);el(7,9,4,3,INK,0,false);eyes(-8,12,m);mouth(20,m)},
 parrot(m){path('M-8 -36q-6 -30 8 -28q-2 8 2 12q4 -18 18 -12q-8 6 -8 26','#ffd23f');el(0,0,35,38,'#ef3e4a');el(-14,-9,15,17,'#fff',0,false);el(14,-9,15,17,'#fff',0,false);path('M-15 6Q0 -8 15 6Q14 32 0 40Q4 24 -15 6Z','#ffc93c');eyes(-10,14,m)},
 snake(m){path('M-20 58C-50 30 40 34 6 10',null,true,30);g.strokeStyle='#69c24b';g.lineWidth=23;g.stroke(new Path2D('M-20 58C-50 30 40 34 6 10'));el(0,-8,33,28,'#7ed957');el(-18,-28,6,4,'#3f8f2e',0,false);el(20,-24,5,4,'#3f8f2e',0,false);path('M0 14v12l-7 9M0 26l7 9',null,true,3);eyes(-11,14,m);mouth(5,m)},
 crocodile(m){for(const s of[-1,1])el(s*18,-24,15,16,'#4e9a46');el(0,-2,33,26,'#5cae51');el(0,26,29,32,'#6cc25e');for(const s of[-1,1]){el(s*11,47,4,4,INK,0,false);for(let i=0;i<3;i++)path(`M${s*27} ${10+i*13}l${s*-9} 4l${s*8} 7Z`,'#fff',true,2)}eyes(-25,18,m);mouth(34,m)},
 'polar bear'(m){for(const s of[-1,1]){el(s*27,-32,12,12,'#f4f8ff');el(s*27,-32,6,6,'#cfdcef',0,false)}el(0,0,39,37,'#f4f8ff');el(0,17,21,17,'#fff');el(0,9,9,6,INK);eyes(-10,16,m);mouth(22,m);cheeks(12,27)},
 penguin(m){el(0,0,36,40,'#34405e');path('M-26 -8C-26 -30 -5 -26 0 -14C5 -26 26 -30 26 -8C28 20 14 36 0 36C-14 36 -28 20 -26 -8Z','#fff');path('M-13 4Q0 -4 13 4Q6 22 0 22Q-6 22 -13 4Z','#ffa62b');eyes(-10,12,m);cheeks(10,21)},
 seal(m){el(0,0,37,38,'#9aa7b8');el(-12,15,15,12,'#c9d2de');el(12,15,15,12,'#c9d2de');el(0,6,8,6,INK);path('M-22 14l-26 -4M-22 20l-25 6M22 14l26 -4M22 20l25 6',null,true,2);eyes(-11,15,m);mouth(27,m)},
 walrus(m){el(0,-6,36,35,'#b9806a');for(const s of[-1,1])path(`M${s*9} 24q${s*6} 30 ${s*2} 38q${s*12} -6 ${s*9} -38Z`,'#fffdf2');el(-15,18,20,15,'#d6a58c');el(15,18,20,15,'#d6a58c');el(0,8,9,6,INK);for(const s of[-1,1])for(let i=0;i<3;i++)el(s*(9+i*8),19+i%2*5,1.6,1.6,INK,0,false);eyes(-13,15,m)},
 wolf(m){for(const s of[-1,1])path(`M${s*14} -28L${s*34} -54L${s*37} -14Z`,'#8d93a5');el(0,-2,36,34,'#a5abbd');path('M-30 4Q0 -18 30 4Q22 34 0 40Q-22 34 -30 4Z','#eef0f6');el(0,16,9,7,INK);eyes(-11,14,m);mouth(27,m)},
 reindeer(m){for(const s of[-1,1]){path(`M${s*14} -34Q${s*22} -62 ${s*42} -66M${s*22} -52L${s*14} -66M${s*31} -60L${s*46} -50`,null,true,7);el(s*33,-22,15,8,'#a86b3c',s*-.4)}el(0,-6,28,34,'#b9784a');el(0,18,23,19,'#f0d3ae');el(0,11,9,7,'#4a2a20');eyes(-13,13,m);mouth(25,m)}
};
/* color, tipo de cuerpo, manchas */
const BODY={elephant:['#b7c6da','quad'],giraffe:['#ffd166','tall','spot'],lion:['#ffc34d','quad'],zebra:['#ffffff','quad','stripe'],hippo:['#b79bd6','quad'],rhino:['#aab3bd','quad'],monkey:['#8a5530','quad'],tiger:['#ff9a2e','quad','stripe'],gorilla:['#4a4458','quad'],parrot:['#ef3e4a','bird'],snake:['#7ed957','snake'],crocodile:['#5cae51','low'],'polar bear':['#f4f8ff','quad'],penguin:['#34405e','bird'],seal:['#9aa7b8','low'],walrus:['#b9806a','low'],wolf:['#a5abbd','quad'],reindeer:['#b9784a','quad']};

function head(n,x,y,s,mood){g.save();g.translate(x,y);g.scale(s,s);HEAD[n](mood);g.restore()}
/* animal entero corriendo, mirando hacia delante; t = fase */
function runner(n,x,y,s,t){const[c,type,pat]=BODY[n];g.save();g.translate(x,y);g.scale(s,s);
 const b=Math.sin(t*14)*5;
 if(type==='snake'){const d=`M-90 30q22 ${-30+b*4} 45 0t45 0t40 -30`;path(d,null,true,30);g.strokeStyle=c;g.lineWidth=23;g.stroke(new Path2D(d));head(n,45,-8,.8,'wow')}
 else if(type==='bird'){for(const k of[-1,1])path(`M${k*12} 30l${k*10+Math.sin(t*14+k)*14} 26h12`,null,true,7);el(-10,4+b,40,34,c,-.2);el(-24,2+b,30,14,n==='parrot'?'#2f7de1':c,Math.sin(t*20)*.7);head(n,24,-28+b,.8,'wow')}
 else{const low=type==='low',h=type==='tall';
  for(let i=0;i<4;i++){const px=-48+i*28,sw=Math.sin(t*14+i*1.7)*(low?9:17);path(`M${px} ${18+b}L${px+sw} ${low?42:58}`,null,true,17);g.strokeStyle=c;g.lineWidth=11;g.stroke(new Path2D(`M${px} ${18+b}L${px+sw} ${low?42:58}`))}
  path(`M-62 ${b}q-30 ${-8+b} -26 ${24}`,null,true,6);
  if(h){const d=`M36 ${b}L64 ${-72+b}`;path(d,null,true,32);g.strokeStyle=c;g.lineWidth=25;g.stroke(new Path2D(d))}
  el(-10,8+b,60,low?26:36,c);
  if(pat==='stripe')path(`M-42 ${-19+b}l6 30M-18 ${-27+b}l4 34M8 ${-26+b}l-2 30`,null,true,6);
  if(pat==='spot')for(const[a,d]of[[-38,0],[-10,18],[6,-6],[-20,-14]])el(a,d+b,9,8,'#b9732f',0,false);
  head(n,h?70:56,(h?-84:low?-2:-20)+b,h?.66:.76,'wow')}
 g.restore()}

/* paisajes */
const PARKS=[
 {id:'savanna',name:'Sunny Savanna',price:0,sky:['#5cc8ff','#ffe8a3'],hill:'#e9b44c',ground:'#d9a441',bush:'#6aa33a',tree:'acacia',animals:['elephant','giraffe','lion','zebra','hippo','rhino','monkey']},
 {id:'jungle',name:'Wild Jungle',price:120,sky:['#63d8c6','#d9ffd0'],hill:'#2f9e6e',ground:'#3f8f46',bush:'#1f7a3a',tree:'palm',animals:['tiger','gorilla','parrot','snake','crocodile','monkey','elephant']},
 {id:'arctic',name:'Frozen Land',price:260,sky:['#7fa8ff','#e6f4ff'],hill:'#bcd6f2',ground:'#eef6ff',bush:'#a9cdec',tree:'pine',animals:['polar bear','penguin','seal','walrus','wolf','reindeer']}];
function tree(k,x,y,s){g.save();g.translate(x,y);g.scale(s,s);
 if(k==='acacia'){path('M-6 0L-2 -70L-30 -100M-2 -70L30 -98',null,true,9);el(-30,-104,42,17,'#5f9e36');el(28,-102,40,16,'#6fb23f')}
 else if(k==='palm'){path('M0 0Q14 -55 4 -105',null,true,11);for(const a of[-2.8,-2,-1.1,-.3,.5])el(4+Math.cos(a)*30,-105+Math.sin(a)*22,32,9,'#2fa34a',a)}
 else{path('M0 -120L30 -70H14L40 -30H-40L-14 -70H-30Z','#2f6f68');path('M0 -120L14 -96L2 -102L-6 -94L-14 -97Z','#fff',false)}
 g.restore()}
function scenery(p,W,H,off){const gr=g.createLinearGradient(0,0,0,H*.55);gr.addColorStop(0,p.sky[0]);gr.addColorStop(1,p.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
 el(W-70,90,36,36,'#ffe45c');
 for(let i=0;i<4;i++){const x=((i*170-off*.1)%680+680)%680-130;g.globalAlpha=.9;el(x,70+i%3*45,42,15,'#fff',0,false);el(x+24,60+i%3*45,27,17,'#fff',0,false);g.globalAlpha=1}
 for(let i=0;i<5;i++)el(((i*180-off*.3)%900+900)%900-200,H*.5,150,90,p.hill);
 g.fillStyle=p.ground;g.fillRect(0,H*.5,W,H*.5);path(`M0 ${H*.5}H${W}`,null);
 for(let i=0;i<4;i++)tree(p.tree,((i*150-off*.55)%600+600)%600-80,H*.53+(i%2)*14,.9+(i%3)*.12)}
function bush(p,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);for(const[a,b,r]of[[-38,6,26],[38,6,26],[-16,-8,31],[18,-6,29],[0,10,36]])el(a,b,r,r*.82,p.bush);el(0,14,48,18,p.bush,0,false);g.restore()}
/* todoterreno visto de lado con fotógrafo de pie */
function jeep(x,y,s,t,flash){g.save();g.translate(x,y+Math.sin(t*18)*2);g.scale(s,s);
 path('M-10 -62q-6 -34 14 -42l18 6l-4 38Z','#c9a66b');el(12,-112,17,18,'#f1b98a');el(17,-116,2.8,3.4,INK,0,false);path('M13 -106q7 7 13 0',null);path('M-12 -122q24 -26 48 0Z','#8a6b3a');path('M-20 -121h62',null,true,6);
 path('M18 -88l24 -10',null,true,8);path('M34 -112h30v22h-30Z','#3a3a4a');el(64,-101,8,9,'#8ce0ff');if(flash)el(52,-122,26,20,'#fff');
 path('M-92 -62H34L48 -36L94 -30Q104 -28 104 -16V0H-100V-52Z','#ff7a2f');path('M-100 -26H104',null,true,7);path('M38 -62L52 -94',null,true,5);path('M-74 -62v-30H-30',null,true,6);el(-101,-40,11,26,'#3a3a4a');
 for(const w of[-56,62]){el(w,2,29,29,'#2f2b3d');el(w,2,12,12,'#dfe4ee');for(let i=0;i<3;i++){const a=t*14+i*2.09;path(`M${w} 2l${Math.cos(a)*11} ${Math.sin(a)*11}`,null,true,2.5)}}
 g.restore()}
