/* Aula Arcade - modo admin común (oculto) para probar los juegos rápido.
   CONTRASEÑA ÚNICA para todos los juegos: se cambia SOLO aquí (HASH).
   Para cambiarla: en la consola del navegador escribe  Admin.hash('nueva')  y pega el número en HASH.
   Abrir: 3 toques rápidos en la esquina superior izquierda, o Ctrl+Shift+A.
   Uso en un juego:
     <script src="../assets/admin.js"></script>
     <script>Admin.init({game:'Nombre',
        actions:[{label:'Texto',run:function(){ ...; return 'mensaje si no se pudo'; }}],
        toggles:[{id:'inv',label:'Texto',tick:function(){ ... }}]});</script> */
(function(){
  var HASH=1409985560;
  function hash(x){var v=5381;x=String(x);for(var i=0;i<x.length;i++)v=((v<<5)+v+x.charCodeAt(i))>>>0;return v;}
  var cfg=null,authed=false,on={},timers={},box=null,taps=[];
  try{authed=sessionStorage.getItem('aa_ok')==='1';}catch(e){}
  var CSS='#aa-bg{position:fixed;inset:0;z-index:2147483600;background:rgba(5,6,20,.86);display:none;align-items:center;justify-content:center;padding:12px;font-family:"Trebuchet MS",Verdana,Arial,sans-serif}'+
  '#aa-box{background:#1b1f3b;color:#fff;border:3px solid #ffc93c;border-radius:14px;padding:16px;width:100%;max-width:360px;max-height:92vh;overflow:auto;text-align:center;box-shadow:0 8px 0 #0008}'+
  '#aa-box h2{margin:0 0 10px;font-size:18px;color:#ffc93c}#aa-box p{margin:8px 0;font-size:14px;line-height:1.4}'+
  '#aa-box input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px;border-radius:8px;border:2px solid #ffc93c;text-align:center;margin:6px 0}'+
  '#aa-box button{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:15px;font-weight:700;padding:11px 10px;margin:7px 0;border-radius:9px;border:2px solid #fff;background:#3a4287;color:#fff;cursor:pointer}'+
  '#aa-box button.pri{background:#ffc93c;color:#1b1f3b;border-color:#1b1f3b}#aa-box button.on{background:#2f9e44}#aa-box button.x{background:#555b8a}'+
  '#aa-msg{color:#ff8a8a;min-height:18px;font-size:13px}';
  function build(){
    if(box)return;
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    box=document.createElement('div');box.id='aa-bg';box.innerHTML='<div id="aa-box"></div>';document.body.appendChild(box);
    box.addEventListener('pointerdown',function(e){e.stopPropagation();});
    box.addEventListener('keydown',function(e){e.stopPropagation();});
    box.addEventListener('keyup',function(e){e.stopPropagation();});
  }
  function body(){return document.getElementById('aa-box');}
  function close(){if(box)box.style.display='none';}
  function msg(t){var m=document.getElementById('aa-msg');if(m)m.textContent=t||'';}
  function login(){
    build();
    body().innerHTML='<h2>🔒 ADMIN</h2><input id="aa-pw" type="password" placeholder="password" autocomplete="off"><div id="aa-msg"></div>'+
      '<button class="pri" id="aa-go">ENTER</button><button class="x" id="aa-cl">CANCEL</button>';
    box.style.display='flex';
    var go=function(){
      var v=document.getElementById('aa-pw').value;
      if(hash(v)===HASH){authed=true;try{sessionStorage.setItem('aa_ok','1');}catch(e){}panel();}
      else{msg('Wrong password');document.getElementById('aa-pw').value='';}
    };
    document.getElementById('aa-go').onclick=go;document.getElementById('aa-cl').onclick=close;
    document.getElementById('aa-pw').onkeydown=function(e){if(e.key==='Enter')go();};
    setTimeout(function(){try{document.getElementById('aa-pw').focus();}catch(e){}},50);
  }
  function setToggle(t,v){
    on[t.id]=v;
    if(timers[t.id]){clearInterval(timers[t.id]);timers[t.id]=null;}
    if(v&&t.tick)timers[t.id]=setInterval(function(){try{t.tick();}catch(e){}},150);
  }
  function panel(){
    build();
    var h='<h2>🛠 ADMIN · '+(cfg&&cfg.game||'')+'</h2><div id="aa-msg"></div>';
    var acts=(cfg&&cfg.actions)||[],tgs=(cfg&&cfg.toggles)||[];
    tgs.forEach(function(t,i){h+='<button data-t="'+i+'" class="'+(on[t.id]?'on':'')+'">'+(on[t.id]?'✔ ':'')+t.label+'</button>';});
    acts.forEach(function(a,i){h+='<button data-a="'+i+'">'+a.label+'</button>';});
    h+='<button class="pri" id="aa-x">CLOSE ✖</button>';
    body().innerHTML=h;box.style.display='flex';
    body().querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){var t=tgs[+b.dataset.t];setToggle(t,!on[t.id]);panel();};});
    body().querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){
      var a=acts[+b.dataset.a],r;
      try{r=a.run();}catch(e){r='Not available now ('+(e&&e.message||e)+')';}
      if(typeof r==='string'&&r){msg(r);}else{close();}
    };});
    document.getElementById('aa-x').onclick=close;
  }
  function open(){if(authed)panel();else login();}
  var hotOn=false;
  function mkHot(){
    if(hotOn)return;hotOn=true;
    document.addEventListener('pointerdown',function(e){
      if(e.clientX>46||e.clientY>46)return;
      var t=Date.now();taps=taps.filter(function(x){return t-x<1600;});taps.push(t);
      if(taps.length>=3){taps=[];open();}
    },true);
  }
  window.addEventListener('keydown',function(e){
    if(cfg&&e.ctrlKey&&e.shiftKey&&(e.key==='A'||e.key==='a')){e.preventDefault();open();}
  });
  window.Admin={
    HASH:HASH,hash:hash,on:on,
    check:function(pw){return hash(pw)===HASH;},
    open:open,
    init:function(c){
      cfg=c;
      mkHot();
    }
  };
})();
