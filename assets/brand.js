/* Aula Retro - by Eduardo Montes: insignia de la pantalla de inicio.
   Uso: AulaRetro.badge(function(){ return estoyEnElInicio; }); */
(function(){
  var ICON='<svg viewBox="0 0 200 200" width="30" height="30" aria-hidden="true" style="flex:none"><path d="M44 14 H156 A10 10 0 0 1 166 24 V150 A38 38 0 0 1 128 188 H44 A10 10 0 0 1 34 178 V24 A10 10 0 0 1 44 14 Z" fill="#FF5D8F"/><rect x="48" y="28" width="104" height="68" rx="8" fill="#1B1F3B"/><rect x="62" y="48" width="76" height="12" fill="#FFC93C"/><rect x="62" y="68" width="56" height="10" fill="#fff"/><rect x="54" y="132" width="32" height="10" fill="#fff"/><rect x="65" y="121" width="10" height="32" fill="#fff"/><circle cx="130" cy="138" r="10" fill="#FFC93C"/><circle cx="150" cy="122" r="10" fill="#2EC4F1"/></svg>';
  var el=null;
  function make(){
    el=document.createElement('div');
    el.setAttribute('aria-label','Aula Retro, by Eduardo Montes');
    el.style.cssText='position:fixed;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));z-index:2147483000;display:none;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:12px;background:rgba(13,15,34,.88);pointer-events:none;font-family:Fredoka,"Trebuchet MS",Verdana,sans-serif;line-height:1.15';
    el.innerHTML=ICON+'<div><div style="font-weight:700;font-size:13px;letter-spacing:.5px;color:#FFC93C">AULA RETRO</div><div style="font-size:12px;color:#fff">by Eduardo Montes</div></div>';
    document.body.appendChild(el);
  }
  window.AulaArcade=window.AulaRetro={badge:function(isStart){
    function tick(){ var on=false; try{on=!!isStart();}catch(e){} if(!el)make(); el.style.display=on?'flex':'none'; }
    if(document.body)tick(); else document.addEventListener('DOMContentLoaded',tick);
    setInterval(tick,250);
  }};
})();
