'use strict';
/* ---------- regiones: vehículo, animales y paisaje ---------- */
const VEH={};let R=RG.serengeti,rid='serengeti';
const an=k=>(/^[aeiou]/.test(NAMES[k])?'AN ':'A ')+NAMES[k].toUpperCase();
/* elige sin repetir lo último que salió, tampoco entre partidas */
const pickNew=(key,a,id=x=>x)=>{S.last=S.last||{};const l=S.last[key]||[],f=a.filter(x=>!l.includes(id(x))),x=pick(f.length?f:a);S.last[key]=[id(x),...l].slice(0,Math.max(1,Math.floor(a.length*.6)));save();return x};
function regSwap(id){rid=id;R=RG[id];for(const k in VEH)VEH[k].obj.visible=false;J=VEH[id];J.obj.visible=true;J.paint(S.paint);X3.setTheme(id)}
async function useReg(id){if(!VEH[id]){$('toast').textContent='Packing the '+RG[id].vn+'…';try{await X3.region(id);const v=await X3.vehicle(RG[id].veh);v.obj.rotation.order='YXZ';X3.scene.add(v.obj);VEH[id]=v;$('toast').textContent=''}catch(e){console.error(e);regSwap(rid);toast('No connection. Try again!');return false}}
 if(id!==rid||J!==VEH[id])regSwap(id);return true}
const headCam=(dx,dy,dz,oy=0)=>{const p=J.obj.position;look(p.x+J.mx+dx,p.y+J.my+dy,p.z+dz,p.x+J.mx,p.y+J.my+oy,p.z)};
/* ---------- llegada a un sitio nuevo ---------- */
function arrive(from,done){audio();clean();hide();hud();scene='film';bars(1);X3.setTOD('dawn');const F0=R.film,[f1,f2]=R.far,C=rid==='congo',d2=drive(200,10),d6=drive(560,14);
 const herd=(k,n,g,s)=>{for(let i=0;i<n;i++){const a=add(k,0,0);a.gait=2;a.o=[-i*g,s+(i%2)*2.2]}};
 const F=[{d:5,t:F0[0],set(){J.obj.visible=false;for(let i=0;i<3;i++)add(f1,20+i*5,X3.road(20)+7-i*4,.35,{size:1-i*.1}).gait=1;add(f2,30,X3.road(30)-7,2.8).gait=1},cam(u,t,dt){focus.set(16,0,X3.road(18));for(const a of actors){a.obj.position.x+=Math.cos(a.obj.rotation.y)*dt*.9;a.obj.position.z-=Math.sin(a.obj.rotation.y)*dt*.9}X3.fov(46);look(u*4,1.4+u*3,X3.road(0)-2,30,3.4,X3.road(26)+2)}},
 {d:4.6,t:F0[1],set(){J.obj.visible=true;sfx.hit()},cam(u,t,dt){d2(u,t,dt);const p=J.obj.position,q=Math.sin(clamp((u-.35)/.3)*Math.PI);if(C)J.boost=q*1.2;else J.jump=q*.6;J.aimK=.3;X3.fov(42);const a=.5+u*1.9;look(p.x+Math.cos(a)*6.2,p.y+1.2+u,p.z-Math.sin(a)*6.2,p.x,p.y+1.2,p.z)}},
 {d:4.4,t:F0[2],who:'radio',set(){J.boost=J.jump=0;sfx.beep()},cam(u){J.v=0;put(J.obj,300);focus.copy(J.obj.position);J.aimK=.1;J.max.obj.rotation.y=.5*ss(0,.3,u);X3.fov(30);headCam(2.5-u*.3,.2,1.5)}},
 {d:4.6,t:F0[3],set(){J.max.obj.rotation.y=0;J.obj.visible=false;X3.setTOD('sunset');if(C)add('leopard',450,X3.road(450),-.1);else{herd('ostrich',3,3,3.4);const a=add('tortoise',0,0);a.gait=2;a.sp=2.4;a.fast=1;a.o=[-13,0]}},cam(u,t,dt){if(C){const a=actors[0],p=a.obj.position;a.look=Math.sin(u*5)*.35;if(u>.45&&!a.c){a.c=1;sfx.cry('leopard')}focus.copy(p);X3.fov(30);look(p.x+4.0-u*1.1,p.y+1.2,p.z+.9,p.x+.6,p.y+1.1,p.z);return}
   const x=400+t*12;for(const a of actors){put(a.obj,x+a.o[0]+(a.fast?u*20:0),a.o[1]);if(Math.random()<dt*(a.fast?40:12))dustAt(a.obj,.6,1.1,1,.5)}focus.set(x,0,X3.road(x));X3.fov(42);look(x+4-u*4,.9,X3.road(x)-4,x-1,1,X3.road(x)+3)}},
 {d:4.6,t:F0[4],set(){const a=add(C?'gorilla':'snake',480,X3.road(480),-.15);a.c=0},cam(u,t){const a=actors[0],p=a.obj.position;a.wow=C?0:1;a.roar=C?ss(.4,.5,u)*(1-ss(.85,.95,u)):0;if(u>.4&&!a.c){a.c=1;sfx.cry(a.kind)}if(a.roar>.5)shake=.03;focus.copy(p);X3.fov(32);const h=a.h*.72;look(p.x+4.6-u*1.4,p.y+h*.8,p.z+1,p.x,p.y+h,p.z)}},
 {d:4.2,t:F0[5],who:'driver',set(){J.obj.visible=true;herd(C?'crocodile':'ostrich',1,1,0)},cam(u,t,dt){const x=d6(u,t,dt),a=actors[0];J.aimK=.2;J.jump=C?0:.7*Math.max(0,Math.sin(t*2.6));J.boost=C?.8*Math.max(0,Math.sin(t*1.7)):0;put(a.obj,x-(C?6.4:4.6)+Math.sin(t*2)*.5,C?0:1.4);if(Math.random()<dt*20)dustAt(a.obj,0,1.4,1,.5);X3.fov(46);const p=J.obj.position;look(p.x+7-u*1.5,p.y+1.2+u*.8,p.z+3-u*4,p.x-1.6,p.y+1.6,p.z)}}];
 const end=()=>{J.jump=J.boost=0;$('skip').hidden=true;if(!testing&&!(S.in||[]).includes(rid)){S.in=[...(S.in||[]),rid];save()}ach(rid);done()};$('skip').hidden=false;$('skip').onclick=()=>{audio();end()};film(F.slice(from||0),end)}
/* ---------- 2 · atascados, cada vez de una manera ---------- */
function mud(kind){clean();scene='mud';X3.setTOD(pick(X3.TODS));kind=kind||pickNew('mud'+rid,R.mud);const x0=rnd(100,900),sd=Math.random()<.5?1:-1,Q=R.col,moto=R.veh==='moto';
 /* pose de atasco: lat, yaw, roll, pitch, hundido */
 const PZ={puddle:[rnd(-.8,.8),rnd(-.45,.45),rnd(-.16,.16),rnd(-.09,.05),.30],ditch:[2.9*sd,-.18*sd,.40*sd,-.05,.34],river:[0,rnd(-.3,.3),.09*sd,rnd(-.12,.12),.42],nose:[rnd(-.5,.5),rnd(-.3,.3),.08*sd,-.36,.30],rocks:[rnd(-.4,.4),rnd(-.4,.4),.24*sd,.14,-.46],log:[0,rnd(-.2,.2),.05*sd,.27,-.22],sand:[rnd(-.6,.6),rnd(-.6,.6),.13*sd,.10,.44],dune:[0,rnd(-.2,.2),.06*sd,.30,-.75]}[kind];
 const[lat,yaw,roll,pit,sink]=PZ,z0=X3.road(x0)+lat,y0=X3.hgt(x0,z0);J.obj.position.set(x0,y0,z0);focus.set(x0,0,z0);X3.clear(x0,z0,kind==='river'?7:4);J.roll=1;
 const pm=X3.TM({color:X3.hex(Q.mud)}),pg=new THREE.CircleGeometry(1,40),patch=(a,b,sx,sz,i=0)=>{const m=new THREE.Mesh(pg,pm);m.rotation.x=-1.5708;m.scale.set(sx,sz,1);m.position.set(x0+a,X3.hgt(x0+a,z0+b)+.05+i*.004,z0+b);m.receiveShadow=true;prop(m)},heap=(a,b,s,f=.5,c=Q.mound)=>prop(X3.moundAt(x0+a,z0+b,s,X3.hex?c:c,f));
 let wat=null;
 if(kind==='puddle'){const n=2+(rnd(3)|0);patch(0,0,rnd(3.4,4.6),rnd(2.2,3));for(let i=1;i<=n;i++)patch(rnd(-3.4,3.4),rnd(-1.6,1.6),rnd(1.4,2.8),rnd(1,1.8),i);heap(rnd(-3,-2),2.6*sd,.7,.4,Q.mud)}
 if(kind==='ditch'){patch(0,.7*sd,5.4,1.3);patch(-3.4,.4*sd,3,1,1);for(let i=-3;i<4;i++)heap(i*1.7+rnd(-.3,.3),(3.1+rnd(.4))*sd,rnd(1.2,1.7),.55)}
 if(kind==='river'||kind==='puddle'&&0){wat=X3.pond(5.2,10);wat.position.set(x0,y0+.10,z0);prop(wat);for(let i=0;i<6;i++)prop(X3.rockAt(x0+pick([-1,1])*rnd(4.4,5.4),z0+rnd(-6,6),rnd(.3,.7),.1))}
 if(kind==='nose'){patch(1.5,0,2.2,1.9);patch(-1.5,.4,2.2,1.3,1);for(const[a,b,s]of[[3.5,.9,1.1],[3.3,-1.2,.95],[1.6,2.3,.7],[1.4,-2.3,.75]])heap(a,b,s,.5,Q.dirt)}
 if(kind==='rocks'){for(const[a,b,s]of[[.2,0,1.05],[-1.2,1.3*sd,.6],[1.8,-1.5*sd,.75],[3.2,1.2,.9],[-2.8,-1.6,.55]])prop(X3.rockAt(x0+a,z0+b,s,.12))}
 if(kind==='log'){prop(X3.logAt(x0+(moto?1.0:1.45),z0,7.5,.42));patch(-1,0,2.8,1.8)}
 if(kind==='sand'){patch(0,0,3.6,2.4);for(const[a,b,s]of[[1.5,1.35,.75],[1.5,-1.35,.7],[-1.5,1.45,.85],[-1.6,-1.4,.8],[2.9,.2,1]])heap(a,b,s,.48)}
 if(kind==='dune'){heap(.2,0,3.6,.30);heap(3.4,2.4*sd,2.6,.4);heap(-3.6,-2,1.6,.4)}
 const L=add(pick(kind==='river'?(rid==='serengeti'?['hippo']:rid==='congo'?['crocodile']:R.watch):R.watch),x0+(kind==='river'?6.6:5.5+rnd(1.5)),z0-sd*(kind==='river'?3:2.9),0);L.obj.rotation.y=Math.PI+.7*-sd;
 let good=0,bad=0,push=0,out=false,k=1,jolt=0;const cs=Math.random()<.5?1:-1,a0=pick([.75,.95,2.35]),sgn=kind==='ditch'?sd:cs;J.aimK=0;
 const pose=()=>{const o=J.obj,s=Math.sin(time*38)*push;o.rotation.set(roll*k+s*.03,-slope(x0)*(1-k)+yaw*k,pit*k+Math.sin(time*31)*push*.03+jolt*.10);const X=o.position.x;o.position.z=lerp(X3.road(X),z0,out?Math.max(0,1-(X-x0)/9):1);o.position.y=X3.hgt(X,o.position.z)-sink*k-bad*.03*k+push*.06*Math.sin(time*40)+(kind==='river'?Math.sin(time*2)*.03*k:0)};
 mode={update(dt){push=Math.max(0,push-dt*.8);jolt*=1-dt*4;k=lerp(k,out?0:1-good/3*.75,clamp(dt*(out?3:2)));J.spin=out?0:3+push*26;J.v=out?Math.min(14,J.v+dt*12):0;J.boost=out?.5:0;if(out)J.obj.position.x+=J.v*dt;pose();if(Math.random()<dt*(4+push*50))dustAt(J.obj,1.6,.8,1,kind==='river'?.35:.6);engine(3+push*14);L.look=.3;X3.fov(kind==='dune'||kind==='river'?48:44);
  const a=(time*.06-.2+a0),up=kind==='dune'?.9:kind==='rocks'?.4:0;look(x0+6.8*Math.cos(a),y0+2.4+up,z0+sgn*(6.8*Math.sin(a)+.8),x0+.2,y0+up+(innerWidth<innerHeight?-.6:.7),z0);if(innerWidth>innerHeight)cam().rotateY(-.33)}};
 pow({puddle:'SPLOSH!',ditch:'WHOOPS!',river:'SPLASH!',nose:'CLONK!',rocks:'CRUNCH!',log:'BONK!',sand:'FLOOMP!',dune:'BOING!'}[kind]);sfx.hit();shake=.2;
 const ask1=()=>question(`Push the ${R.vn}! ${'●'.repeat(good)}${'○'.repeat(3-good)}   $${S.money}`,{hit(ok){if(ok){good++;push=1;jolt=1;points(50);pow(good<3?pick(['VROOM!','SPLAT!','PUSH!','HEAVE!']):'WE ARE OUT!')}else{bad++;jolt=-1;trip.err++;pow(pick(['SQUELCH!','BLUB!','GLOOP!']))}},next(){if(good>=3){hide();out=true;if(!bad)ach('mud');if(bad>=3)ach('mud2');wait(1.6).then(()=>{engine(-1);nextStage()})}else ask1()}});wait(1.3).then(ask1)}
/* ---------- 4 · el conductor se ha dormido ---------- */
let zT;const zTex=()=>{if(zT)return zT;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='800 112px "Baloo 2",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=18;x.lineJoin='round';x.strokeStyle='#1d140c';x.fillStyle='#fff';x.strokeText('Z',64,70);x.fillText('Z',64,70);zT=new THREE.CanvasTexture(c);zT.encoding=THREE.sRGBEncoding;return zT};
function steady(){clean();scene='steady';X3.setTOD(pick(X3.TODS));const GOAL=8,TIME=50;let x=rnd(100,900),ph='in',t=0,p=.12,v=0,hold=false,c=.5,cT=.5,half=.19,n=0,acc=0,left=TIME,mv=0,said='',sayT=0,strk=0;J.sleep=1;J.aimK=.2;put(J.obj,x);
 const zs=[0,1,2].map(i=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:zTex(),depthTest:false,transparent:true,toneMapped:false}));s.i=i;return prop(s,()=>s.material.dispose())});
 const kinds=shuffle([...R.run,...R.chase.filter(k=>!R.run.includes(k)&&k!=='tortoise')]).slice(0,3),herd=kinds.map((k,i)=>{const a=add(k,0,0);a.gait=2;a.o=[(i-1)*3.6,4.6+i*2.1+(SPEC[k].D>12?3:0)];a.s=0;return a});
 const g=$('gauge'),z=$('gz'),nd=$('gn'),pd2=$('pedal'),cnt=$('gc');const draw=()=>{z.style.bottom=(c-half)*100+'%';z.style.height=half*200+'%';nd.style.bottom=p*100+'%';cnt.style.setProperty('--k',clamp(acc/1.35));cnt.firstChild.textContent=n+'/'+GOAL};
 const press=b=>{hold=b;pd2.classList.toggle('dn',b)};pd2.onpointerdown=e=>{e.preventDefault();audio();try{pd2.setPointerCapture(e.pointerId)}catch(_){}press(true)};pd2.onpointerup=pd2.onpointercancel=pd2.onlostpointercapture=()=>press(false);
 const cue=(s,cls)=>{if(said===s)return;said=s;ask(s);$('ask').className=cls||''};
 const begin=()=>{ph='go';t=0;sub('');bars(0);g.hidden=pd2.hidden=false;cue('Hold the pedal. Stay in the GREEN!');sayT=3.2};
 mode={space:press,skipIn:begin,update(dt){t+=dt;
  for(const s of zs){const u=(time*.42+s.i/3)%1,q=J.driver.B.head.getWorldPosition(V());s.position.set(q.x+.12+u*.3,q.y+.32+u*1.05,q.z-.15-u*.45+Math.sin(u*9)*.10);s.scale.setScalar(.12+u*.30);s.material.opacity=J.sleep?Math.min(1,u*6,(1-u)*3):0}
  if(ph==='in'){J.v=6;x+=6*dt;put(J.obj,x,Math.sin(time*1.2)*.5,Math.cos(time*1.2)*.05);X3.fov(34);const q=J.driver.B.head.getWorldPosition(V());focus.copy(J.obj.position);look(q.x+2.6-t*.12,q.y+.35,q.z-2.0,q.x-.2,q.y+.15,q.z+.15);herd.forEach(a=>put(a.obj,x+a.o[0]-9,a.o[1]));if(t>3.4)begin();return}
  if(ph==='go'){
   /* como una pluma: sube con ganas, baja despacito y sin tirones */
   v+=(hold?1.75:-.62)*dt;v*=Math.exp(-dt*2.4);p+=v*dt;if(p<0){p=0;v=0}if(p>1){p=1;v=Math.min(0,v)}
   mv-=dt;if(n>=2&&mv<=0){mv=n<5?5:3.6;let q;do q=rnd(.28,.76);while(Math.abs(q-cT)<.14);cT=q}const H=n<2?.19:n<5?.155:.125;half=lerp(half,H,clamp(dt*1.2));c+=clamp(cT-c,-dt*.11,dt*.11);
   const d=p-c,ok=Math.abs(d)<half;g.classList.toggle('ok',ok);sayT-=dt;if(t>1.2)left-=dt;
   if(ok){acc+=dt;strk+=dt;if(sayT<=0)cue(pick2(n))}else{strk=0;acc=Math.max(0,acc-dt*.25);if(sayT<=0)cue(d>0?'TOO FAST! Go SLOWER!':'TOO SLOW! Go FASTER!','warn');if(d>half+.10)shake=.025}
   if(acc>=1.35){acc=0;n++;shot()}draw();
   if(n>=GOAL||left<=0)return fin()}
  const sp=ph==='go'?5+p*15:12;J.v=lerp(J.v,sp,clamp(dt*4));x+=J.v*dt;J.st=Math.sin(time*.9)*.25;put(J.obj,x,Math.sin(time*.9)*.7,Math.cos(time*.9)*.05);J.aimK=ph==='go'&&Math.abs(p-c)<half?1:.35;engine(J.v);
  /* los animales mantienen su ritmo: si vas mal, se alejan */
  const tg=clamp((c-p)*9,-5.5,5.5);herd.forEach((a,i)=>{a.s=lerp(a.s,Math.abs(p-c)<half?0:tg,clamp(dt*1.1));put(a.obj,x+a.o[0]+1+a.s+Math.sin(time*.8+i*2)*.5,a.o[1]);if(Math.random()<dt*9)dustAt(a.obj,.6,1.1,1,.4)});if(Math.random()<dt*20)dustAt(J.obj,1.5,1.2,1,.4);
  focus.copy(J.obj.position);const P=J.obj.position,port=innerWidth<innerHeight;X3.fov(port?55:44);look(x+3.4,P.y+2.7,P.z-(port?7.2:6.8),x+.3,P.y+(port?1.5:1.7),P.z+1.4)}};
 const pick2=n=>n>=6?'PERFECT! Nearly there…':n>=3?'GREAT! Keep it like this.':'GOOD! Stay in the green.';
 function shot(){const a=herd[n%3],e=a.mid();e.y=a.obj.position.y+a.h*.55;const C=X3.photo(V(x-.5+n%2*2,J.obj.position.y+2.5,J.obj.position.z+.6),e,(SPEC[a.kind].pf+8)*1.2);sfx.shut();flash(.35);points(50);took(C,60,NAMES[a.kind]);snap(C);if(n%3===0)pow(pick(['CLICK!','SNAP!','FLASH!','CHEESE!']))}
 function fin(){ph='end';press(false);g.hidden=pd2.hidden=true;ask();$('ask').className='';const win=n>=GOAL;if(win){ach('awake');points(100)}else trip.err++;pow(win?'WHAT A DRIVER!':'WAKE UP!');win?sfx.ok():sfx.beep();const k=tok;wait(1.1).then(()=>{J.sleep=0;J.driver.obj.userData.face(time);bars(1);sub(pickNew('wake',LINES.wake),'driver');return wait(3)}).then(()=>{if(tok!==k)return;sub('');bars(0);const T=trip.list[trip.list.length-1];if(!T)return nextStage();const q=pickNew('drq',DRIVEQ,q=>q[0]);caption(T.c,q[0],q[1],'Comparatives').then(()=>{engine(-1);nextStage()})})}
 $('snaps').className='mid';bars(1);sfx.radio();wait(.5).then(()=>{if(ph==='in')sub('He is <b>ASLEEP!</b> YOU drive! I take the photos!','max')});draw()}
/* ---------- 4 · el escondite: buscar con zoom ---------- */
const notail=k=>['gorilla','tortoise','goat','ostrich'].includes(k);
function seek(){clean();scene='seek';X3.setTOD(pick(X3.TODS));J.obj.visible=false;const NS=9,cy=3.3;let x0,z0,y0,slots,part=null;const box=o=>{o.updateMatrixWorld(true);return new THREE.Box3().setFromObject(o)};
 const los=(x,y,z)=>{for(let i=1;i<14;i++){const u=i/14;if(lerp(y0+cy,y,u)<X3.hgt(lerp(x0,x,u),lerp(z0,z,u))+.12)return false}return true};
 for(let q=0;q<60;q++){x0=rnd(100,900);z0=X3.road(x0);y0=X3.hgt(x0,z0);const ds=shuffle([...Array(NS)].map((_,i)=>19+i*3.1));slots=ds.map((d,i)=>{const th=(i-(NS-1)/2)*.158+rnd(-.02,.02);return{th,d,x:x0+Math.cos(th)*d,z:z0+Math.sin(th)*d}});if(slots.every(s=>los(s.x,X3.hgt(s.x,s.z)+.7,s.z)))break}
 X3.U.road.value=0;X3.avoid([[x0+26,z0,34]]);X3.clear(x0,z0,5);X3.shadow(34);
 /* los grandes lejos y los pequeños cerca: todos cuestan parecido y no se tapan */
 const kinds=shuffle(R.hide).slice(0,5).map(k=>{const a=add(k,0,0);return{k,a,b:box(a.obj)}}).sort((a,b)=>(a.b.max.x-a.b.min.x)*a.b.max.y-(b.b.max.x-b.b.min.x)*b.b.max.y),sh=shuffle(slots),free=[...sh.slice(0,5).sort((a,b)=>a.d-b.d),...sh.slice(5)],H=[];
 kinds.forEach(({k,a,b},i)=>{const s=free[i],back=Math.random()<.68,sd=Math.random()<.5?1:-1,L=b.max.x-b.min.x,h=b.max.y,zw=Math.min(1.4,b.max.z-b.min.z),rx=-Math.sin(s.th),rz=Math.cos(s.th),fx=Math.cos(s.th),fz=Math.sin(s.th),gx=X3.hgt(s.x,s.z);
  /* escondite: tantas piezas como haga falta para tapar casi todo */
  const mk=X3.rockAt&&Math.random()<.35?(x,z,q)=>X3.rockAt(x,z,q,.1):X3.bushAt,t=mk(0,0,1),tb=box(t),bw=(tb.max.z-tb.min.z),bh=tb.max.y-X3.hgt(0,0),q=clamp(h*1.16/bh,.8,3.8),W=L*.92+.3,n=Math.max(1,Math.ceil((W-bw*q*.8)/(bw*q*.62))+1),st=n>1?(W-bw*q*.82)/(n-1):0;
  for(let j=0;j<n;j++){const o=(j-(n-1)/2)*st;prop(mk(s.x+rx*o+rnd(-.1,.1),s.z+rz*o,q*rnd(.96,1.06)))}
  const half=((n-1)*st+bw*q*.86)/2,ex=L*(back?.24+({lion:.08,leopard:.15,monkey:.08,fox:.12,crocodile:.12}[k]||0):.17),out=back?-b.min.x:b.max.x,dp=bw*q*.36+zw*.5,f=back?-sd:sd;a.obj.rotation.y=Math.atan2(-rz*f,rx*f)+rnd(-.08,.08);
  const e={a,k,back,sd,rx,rz,s,peek:0,on:half+ex-out,dp,L,h};e.ex=ex;e.put=x=>{const u=sd*(e.on+x);a.obj.position.x=s.x+rx*u+fx*dp;a.obj.position.z=s.z+rz*u+fz*dp;a.obj.position.y=X3.hgt(a.obj.position.x,a.obj.position.z);const v=sd*(half+(e.ex+x)*.5);e.p=V(s.x+rx*v+fx*dp,a.obj.position.y+h*(back?.6:.7),s.z+rz*v+fz*dp)};e.half=half;e.ex=ex;e.fx=fx;e.fz=fz;e.gx=gx;H.push(e)});
 free.slice(5).forEach(s=>{prop(Math.random()<.4?X3.rockAt(s.x,s.z,rnd(.9,1.8),.1):X3.bushAt(s.x,s.z,rnd(1,2)))});for(let i=0;i<8;i++){const th=rnd(-.7,.7),d=rnd(46,62);prop(X3.bushAt(x0+Math.cos(th)*d,z0+Math.sin(th)*d,rnd(1.2,2.4)))}
 /* comprobar con rayos que el trozo que asoma se ve de verdad; si no, asoma un poco más */
 const cov=props.filter(p=>p.isMesh),rc=new THREE.Raycaster(),eye=V(x0,y0+cy,z0);for(const m of cov)m.updateMatrixWorld(true);
 for(const e of H){const open=add0=>{let n=0;const top=e.ex+add0;for(const a of[.25,.5,.8])for(const h of[.5,.66,.8]){const v=e.sd*(e.half+top*a),p=V(e.s.x+e.rx*v+e.fx*e.dp,0,e.s.z+e.rz*v+e.fz*e.dp);p.y=X3.hgt(p.x,p.z)+e.h*h;const d=p.clone().sub(eye),L=d.length();rc.set(eye,d.normalize());rc.far=L-.05;if(!rc.intersectObjects(cov,true).length)n++}return n*top};let k=0;while(open(k)<5.2*e.ex&&k<e.L*.42)k+=e.L*.06;e.on+=k;e.ex+=k;e.vis=open(0)/e.ex;e.put(0)}
 const land=innerWidth>innerHeight,F0=land?34:46,ZM=6,Q=shuffle(shuffle(H).sort((a,b)=>b.vis-a.vis).slice(0,4)).slice(0,3);let qi=0,yaw=0,pit=-.11,z=1,ty=0,tp=-.11,tz=1,t=0,busy=true,dr=null,miss=0,go=null,hz=0;
 const setZ=v=>{tz=clamp(v,1,ZM)},zk=$('zk'),zt=$('zt'),bar=e=>{const r=zt.getBoundingClientRect();setZ(Math.pow(ZM,clamp((r.bottom-e.clientY)/r.height)))};
 zt.onpointerdown=e=>{e.preventDefault();audio();try{zt.setPointerCapture(e.pointerId)}catch(_){}zt.on=1;bar(e)};zt.onpointermove=e=>{if(zt.on)bar(e)};zt.onpointerup=zt.onpointercancel=()=>zt.on=0;
 for(const[id,s]of[['zi',1],['zo',-1]]){const b=$(id);b.onpointerdown=e=>{e.preventDefault();audio();hz=s;setZ(tz*(s>0?1.25:.8))};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>hz=0}
 $('zoom').hidden=false;
 const next=()=>{if(qi>=Q.length){if(!miss)ach('eagle');return nextStage()}busy=false;t=0;const e=Q[qi];ask(e.back?pick(['Its bottom is not hidden! Find the',notail(e.k)?'It is hiding badly. Find the':'I can see its tail! Find the']):pick(['It is looking at you! Find the','I can see its head! Find the']),NAMES[e.k].toUpperCase());if(!qi)toast('Slide to look around. Zoom with your left thumb. Tap the animal!')};
 mode={H,Q,aimAt(e,q){ty=yaw=Math.atan2(e.p.z-z0,e.p.x-x0);tp=pit=Math.atan2(e.p.y-y0-cy,Math.hypot(e.p.x-x0,e.p.z-z0));tz=z=q},zoomBy(k){setZ(tz*k)},update(dt){t+=dt;if(hz)setZ(tz*Math.exp(hz*dt*1.6));if(go){go.t+=dt;const e=go.e,u=clamp(go.t/1.5);e.put(ss(0,1,u)*e.L*1.05);e.a.gait=u<1?1.6:0;e.a.wow=1;const p=e.a.mid();ty=Math.atan2(p.z-z0,p.x-x0);tp=Math.atan2(p.y-y0-cy,Math.hypot(p.x-x0,p.z-z0));tz=clamp(F0/Math.max(5,e.L/e.s.d*57*(land?1:1.9)),1.2,ZM)}
   else if(!busy&&qi<Q.length){const e=Q[qi];if(t>14){e.peek=Math.min(e.L*.18,e.peek+dt*.10);e.put(e.peek)}if(t>22&&!e.hint){e.hint=1;const p=e.p.clone().project(cam());toast(Math.abs(p.x)<1?'It is on the screen now! Zoom in…':p.x>0?'Look more to the RIGHT ▶':'◀ Look more to the LEFT')}}
   z=lerp(z,tz,clamp(dt*8));yaw=lerp(yaw,ty,clamp(dt*(go?4:12)));pit=lerp(pit,tp,clamp(dt*(go?4:12)));X3.fov(F0/z);look(x0,y0+cy,z0,x0+Math.cos(yaw)*Math.cos(pit)*10,y0+cy+Math.sin(pit)*10,z0+Math.sin(yaw)*Math.cos(pit)*10);focus.set(x0+22,0,z0);zk.style.bottom=Math.log(tz)/Math.log(ZM)*100+'%';zk.textContent=tz.toFixed(tz<9.95?1:0)+'×'},
  down(X,Y){dr=[X,Y,ty,tp,0]},drag(X,Y){if(!dr||busy)return;const k=F0/z/innerHeight*Math.PI/180;dr[4]=Math.max(dr[4],Math.hypot(X-dr[0],Y-dr[1]));ty=clamp(dr[2]-(X-dr[0])*k*1.25,-.80,.80);tp=clamp(dr[3]+(Y-dr[1])*k*1.25,-.30,.10)},
  tap(X,Y){if(busy||!dr||dr[4]>12)return;const sc=p=>{const v=p.clone().project(cam());return Math.hypot((v.x+1)/2*innerWidth-X,(1-v.y)/2*innerHeight-Y)};const px=innerHeight/(F0/z*Math.PI/180),b=H.map(e=>[e,sc(e.p),Math.max(44,e.h*.62/e.s.d*px)]).filter(e=>e[1]<e[2]&&!e[0].done).sort((a,b)=>a[1]-b[1])[0];
   if(!b){sfx.shut();miss++;pow(pick(['A LEAF!','NOTHING!','A ROCK!','WHIFF!']));return ach('oops')}const e=b[0];if(z<1.9){sfx.bad();return toast('Too far for a photo! Zoom in 🔍')}
   sfx.shut();flash(.6);if(e!==Q[qi]){miss++;trip.wrong++;sfx.bad();pow('A '.replace('A ',an(e.k)+'?!'));toast(`That is the ${NAMES[e.k]}. Find the ${NAMES[Q[qi].k]}!`);return}
   busy=true;e.done=1;const c=X3.photo(cam().position.clone(),e.p.clone(),clamp(e.h/e.s.d*57*2.1,5,26)),pts=120+Math.max(0,Math.round(80-t*4));points(pts);took(c,pts,(e.back?'the bottom of the ':'the hiding ')+NAMES[e.k]);snap(c);sfx.ok();$('toast').textContent='';pow(pick(['FOUND YOU!','PEEKABOO!','GOT YOU!']));ask();
   wait(.9).then(()=>{sfx.cry(e.k);go={e,t:0};return wait(2.1)}).then(()=>{go=null;const n=NAMES[e.k],[p,o]=pickNew('hq',HIDEQ.filter(q=>!notail(e.k)||!q[0].includes('tail')),q=>q[0]);$('zoom').hidden=true;return caption(c,p.replace('@',n).replace('#',an(e.k).toLowerCase()),o,'Prepositions')}).then(()=>{tz=1;tp=-.11;ty=0;$('zoom').hidden=false;qi++;next()})}};
 wait(.8).then(next)}
