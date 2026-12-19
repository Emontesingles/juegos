/* Contador de visitas anónimo (sin cookies, sin IP) para juegos que no cargan scores.js */
(function(){try{
  if(location.hostname==='localhost'||location.protocol==='file:')return;
  var rest=location.pathname.split('/').filter(Boolean).slice(1);
  var pagina=(!rest.length?'portada':rest[0].replace(/\.html$/,'')).slice(0,40)||'portada';
  var s=sessionStorage.getItem('mc-sesion');
  if(!s){s=Math.random().toString(36).slice(2,12)+Date.now().toString(36);sessionStorage.setItem('mc-sesion',s)}
  var c=(new URLSearchParams(location.search).get('clase')||localStorage.getItem('clase')||'').slice(0,20);
  var b={pagina:pagina,sesion:s};if(c)b.clase=c;
  fetch('https://afazjstiqcbopymtrsvt.supabase.co/rest/v1/visitas',{method:'POST',keepalive:true,headers:{apikey:'sb_publishable_grY8nANvjpLiGKffKTm1KQ_aAgQ78zt','Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(b)}).catch(function(){});
}catch(e){}})();
