/* Horario semanal de apertura de un juego (hora de Madrid).
   h = {dias:[5,6,0], desde:'19:00', hasta:'02:00', lanzamiento:'2026-12-12T19:00:00+01:00'}  (dias: 0=domingo ... 6=sábado; la noche cuenta para el día en que empieza) */
(function(){
const TZ='Europe/Madrid';
function offMin(d){try{const p=new Intl.DateTimeFormat('en-US',{timeZone:TZ,timeZoneName:'longOffset'}).formatToParts(d).find(x=>x.type==='timeZoneName').value;const m=/GMT([+-])(\d\d):?(\d\d)?/.exec(p);return m?(m[1]==='-'?-1:1)*(+m[2]*60+(+m[3]||0)):60}catch(e){return 60}}
function parts(d){const o={};new Intl.DateTimeFormat('en-GB',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short'}).formatToParts(d).forEach(x=>o[x.type]=x.value);return{y:+o.year,m:+o.month,d:+o.day,w:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday)}}
function wall(y,m,d,hh,mm){const b=Date.UTC(y,m-1,d,hh,mm);return b-offMin(new Date(b))*6e4}
function win(h,p,add){const a=h.desde.split(':'),z=h.hasta.split(':');const s=wall(p.y,p.m,p.d,+a[0],+a[1]);const wrap=(+z[0]*60+(+z[1]))<=(+a[0]*60+(+a[1]));const e=wall(p.y,p.m,p.d+(wrap?1:0),+z[0],+z[1]);return[s,e]}
function lanz(h){return h.lanzamiento?Date.parse(h.lanzamiento):0}
function abierto(h,now){now=now||Date.now();if(now<lanz(h))return false;for(let k=0;k<2;k++){const p=parts(new Date(now-k*864e5));if(h.dias.indexOf(p.w)<0)continue;const w=win(h,p);if(now>=w[0]&&now<w[1])return true}return false}
function proxima(h,now){now=now||Date.now();for(let k=0;k<10;k++){const p=parts(new Date(now+k*864e5));if(h.dias.indexOf(p.w)<0)continue;const w=win(h,p);const s=Math.max(w[0],lanz(h));if(s>now&&s<w[1])return s}return null}
function cierre(h,now){now=now||Date.now();for(let k=0;k<2;k++){const p=parts(new Date(now-k*864e5));if(h.dias.indexOf(p.w)<0)continue;const w=win(h,p);if(now>=w[0]&&now<w[1])return w[1]}return null}
function cuenta(ms){ms=Math.max(0,ms);const s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60,z=n=>String(n).padStart(2,'0');return(d?d+'d ':'')+z(h)+':'+z(m)+':'+z(x)}
window.AAHorario={abierto,proxima,cierre,cuenta};
})();
