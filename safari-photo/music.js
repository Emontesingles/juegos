/* Música generada: tranquila, tensa a ratos, persecución y noche, más pájaros y grillos. Usa tone()/noise() de game.js. */
const MUS={next:0,i:0,mood:'calm',tension:0,wait:18,amb:2};
const hz=n=>220*Math.pow(2,n/12);
/* 32 pasos; números = semitonos sobre La (220 Hz), null = silencio */
const _=null,TUNE={
 calm:{d:.21,mel:[3,_,7,_,10,_,7,_,12,_,_,10,7,_,_,_,5,_,8,_,12,_,8,_,10,_,7,_,3,_,_,_],bass:[-21,-17,-16,-14]},
 night:{d:.27,mel:[0,_,_,7,_,_,3,_,_,_,10,_,7,_,_,_,_,_,5,_,_,3,_,_,0,_,_,_,_,_,_,_],bass:[-24,-24,-19,-21]},
 tense:{d:.17,mel:[_,_,_,_,12,_,13,_,_,_,_,_,12,_,8,_,_,_,_,_,15,_,13,_,12,_,_,_,_,_,11,_],bass:[-24,-24,-23,-23]},
 chase:{d:.13,mel:[0,_,3,5,_,7,_,10,12,_,10,_,7,5,3,_,0,_,3,5,_,7,10,_,12,15,12,10,7,_,5,3],bass:[-24,-24,-19,-17]}};
const PLAY=['spot','tree','seek','lineup','steady','supers','mud'];
const night=()=>rid==='madagascar';
function surge(s=9){MUS.tension=Math.max(MUS.tension,s)}
function note_(m,k){const s=k%32,b=TUNE[m].bass[(k>>3)%4],v=speaking()?.35:1,quiet=['film','lesson','shop','gshop','map','menu','end'].includes(scene)?.8:1,g=v*quiet,n=TUNE[m].mel[s];
 if(n!=null){tone(hz(n),m==='night'?.7:.3,'triangle',.06*g);tone(hz(n+12),.12,'sine',.025*g)}
 if(m==='calm'){if(s%8===0)tone(hz(b),.6,'triangle',.08*g);if(s%8===4)tone(hz(b+7),.4,'triangle',.06*g);if(s%2)noise(.04,.018*g,6000);if(s%16===0)[12,15,19].forEach(x=>tone(hz(b+x),1.5,'sine',.018*g))}
 else if(m==='night'){if(s%8===0)tone(hz(b),1.4,'triangle',.09*g);if(s%16===8)[12,19].forEach(x=>tone(hz(b+x),2,'sine',.022*g))}
 else if(m==='tense'){if(s%2===0)tone(hz(b+(s%8===6?1:0)+12),.13,'sawtooth',.028*g);if(s%8===0||s%8===2)tone(85,.16,'sine',.17*g,0,45);if(s%4===3)noise(.03,.02*g,7000)}
 else{if(s%2===0)tone(hz(b+12+(s%4?12:0)),.11,'square',.022*g);if(s%4===0)tone(120,.14,'sine',.17*g,0,45);if(s%8===4)noise(.1,.08*g,1500);noise(.03,.022*g,6500)}}
function ambience(){if(!PLAY.includes(scene))return;const r=Math.random();
 if(night()){for(let i=0;i<5;i++)tone(4200,.03,'sine',.014,i*.07);if(r<.25){tone(390,.3,'sine',.05,.6,350);tone(390,.4,'sine',.05,1.05,330)}}
 else if(r<.6){const f=rnd(1800,3200);for(let i=0;i<2+rnd(3)|0;i++)tone(f,.08,'sine',.03,i*.13,f*rnd(1.15,1.5))}
 else noise(1.6,.018,500,0,.5,900)}
setInterval(()=>{if(!on$()||document.hidden){MUS.next=0;return}const t=ac.currentTime;if(MUS.next<t)MUS.next=t+.02;
 while(MUS.next<t+.12){const playing=PLAY.includes(scene);
  if(playing){if(MUS.tension<=0&&(MUS.wait-=TUNE[MUS.mood].d)<=0){MUS.tension=rnd(7,11);MUS.wait=rnd(18,30)}}else MUS.tension=0;
  const m=scene==='chase'?'chase':MUS.tension>0?'tense':night()&&scene!=='menu'?'night':'calm';
  if(m!==MUS.mood){if(m==='tense')tone(110,1.2,'sawtooth',.04,0,220);MUS.mood=m;MUS.i=0}
  const d=TUNE[m].d;note_(m,MUS.i++);MUS.tension-=d;if((MUS.amb-=d)<=0){ambience();MUS.amb=rnd(2.5,6)}MUS.next+=d}},40);
/* visitante sorpresa: aviso sonoro y música tensa */
function sting(){surge(6);[0,1,2,3,4,5].forEach(i=>noise(.05,.08,900+i*250,i*.04));tone(500,.35,'square',.04,0,1500)}
