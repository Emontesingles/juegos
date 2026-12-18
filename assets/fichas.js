/* =====================================================================
   fichas.js  -  Módulo compartido de FICHAS para todos los juegos
   Se guarda en localStorage (mismo dominio = se comparte entre juegos).
   TODOS los ajustes están aquí, en un solo sitio.

   USO EN UN JUEGO DE INGLÉS:
     <script src="../assets/fichas.js"></script>
     Fichas.nueva();            // al empezar una partida
     Fichas.resp(true/false);   // cada vez que el alumno responde
     Fichas.fin();              // al terminar: calcula, da fichas y avisa
   ===================================================================== */
(function (global) {
  'use strict';

  // ---------- AJUSTES (cambia solo estos números) ----------
  var AJUSTES = {
    fichasBienvenida: 0,      // fichas de regalo la primera vez (0 = sin regalo de bienvenida)
    // PROMO: regalo de fichas a todos (una vez). Ahora desactivada. Formato: { id:'p2026xxxx', hasta: Date.parse('...Z'), fichas: 4 }
    promo: null,
    minAciertos: 0.60,        // a partir de este % la partida cuenta ENTERA
    minParcial: 0.40,         // entre este % y el anterior cuenta MEDIA partida
    partidasPorFicha: 2,      // partidas (buenas) necesarias para 1 ficha
    minPreguntas: 4,          // mínimo de respuestas para que la partida cuente
    bonoDiarioMin: 0.50,      // % mínimo para la ficha de bienvenida diaria
    maxFichasGuardadas: 10,   // máximo de fichas guardadas a la vez
    maxFichasPorDia: 10,      // máximo de fichas que se pueden GANAR en un día
    urlJuego: '../triple-contest/',
    contestCerrado: true,     // true = Triple Contest cerrado temporalmente (solo entra el admin). Pon false para reabrirlo
    claveAlmacen: 'aulaArcade_fichas_v1',
    claveSecreto: 'aulaArcade_secreto_v1'
  };

  function hoy() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function leer() {
    var e = { fichas: 0, progreso: 0, ganadasHoy: 0, dia: hoy(), totalGanadas: 0,
              bienvenida: false, regaloPromo: '', avisoPend: 0, bienvenidaVista: false, bonoDia: '', premios: {} };
    var cambio = false;
    try {
      var raw = localStorage.getItem(AJUSTES.claveAlmacen);
      if (raw) {
        var o = JSON.parse(raw);
        for (var k in e) if (o[k] !== undefined) e[k] = o[k];
      }
    } catch (err) {}
    if (e.dia !== hoy()) { e.dia = hoy(); e.ganadasHoy = 0; e.premios = {}; cambio = true; }
    var P = AJUSTES.promo, promoOn = !!(P && Date.now() < P.hasta);
    if (!e.bienvenida) {
      e.bienvenida = true; cambio = true;
      var n0 = promoOn ? Math.max(P.fichas, AJUSTES.fichasBienvenida) : AJUSTES.fichasBienvenida;
      e.fichas += n0; e.avisoPend = n0; e.bienvenidaVista = true;
      if (promoOn) e.regaloPromo = P.id;
    } else if (promoOn && e.regaloPromo !== P.id) {
      e.regaloPromo = P.id; cambio = true;
      var n1 = Math.max(0, Math.min(P.fichas, AJUSTES.maxFichasGuardadas - e.fichas));
      e.fichas += n1; e.avisoPend = n1;
    }
    if (cambio) { try { localStorage.setItem(AJUSTES.claveAlmacen, JSON.stringify(e)); } catch (err) {} }
    return e;
  }

  function guardar(e) {
    try { localStorage.setItem(AJUSTES.claveAlmacen, JSON.stringify(e)); } catch (err) {}
    avisar(e);
  }

  var oyentes = [];
  function avisar(e) { oyentes.forEach(function (f) { try { f(e); } catch (x) {} }); }

  /* Intenta dar 1 ficha respetando los límites. Devuelve true si la dio. */
  function darFicha(e) {
    if (e.ganadasHoy >= AJUSTES.maxFichasPorDia) return false;
    if (e.fichas >= AJUSTES.maxFichasGuardadas) return false;
    e.fichas += 1; e.ganadasHoy += 1; e.totalGanadas += 1;
    return true;
  }

  var cuenta = { ok: 0, total: 0 };

  var Fichas = {
    ajustes: AJUSTES,

    /** Estado actual: {fichas, progreso, ganadasHoy, ...} */
    estado: function () { return leer(); },

    /** Registro anónimo de partidas jugadas (para las estadísticas). */
    registrarPartida: function (juego, aciertos, total) {
      try {
        if (location.hostname === 'localhost' || location.protocol === 'file:') return;
        if (sessionStorage.getItem('aa_ok') === '1') return;          // el admin no cuenta
        var parts = location.pathname.split('/').filter(Boolean).slice(1);
        juego = String(juego || (parts[0] || 'portada').replace(/\.html$/, '')).slice(0, 40);
        var s = sessionStorage.getItem('mc-sesion');
        if (!s) { s = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); sessionStorage.setItem('mc-sesion', s); }
        var c = (new URLSearchParams(location.search).get('clase') || localStorage.getItem('clase') || '').slice(0, 20);
        var body = { juego: juego, sesion: s, aciertos: Math.max(0, aciertos | 0), total: Math.max(0, total | 0) };
        if (c) body.clase = c;
        fetch('https://afazjstiqcbopymtrsvt.supabase.co/rest/v1/partidas', { method: 'POST', keepalive: true,
          headers: { apikey: 'sb_publishable_grY8nANvjpLiGKffKTm1KQ_aAgQ78zt', 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify(body) }).catch(function () {});
      } catch (e) {}
    },

    /** Contador de respuestas de la partida en curso */
    nueva: function () { cuenta = { ok: 0, total: 0 }; },
    resp: function (ok) { cuenta.total++; if (ok) cuenta.ok++; },
    cuenta: function () { return { ok: cuenta.ok, total: cuenta.total }; },

    /** Al terminar la partida: cuenta, da fichas y enseña el aviso. */
    fin: function (aciertos, total) {
      if (typeof aciertos !== 'number') { aciertos = cuenta.ok; total = cuenta.total; }
      Fichas.registrarPartida(null, aciertos, total);
      var r = Fichas.partidaTerminada(aciertos, total);
      cuenta = { ok: 0, total: 0 };
      Fichas.aviso(r);
      return r;
    },

    /** Calcula una partida terminada.
        Devuelve {cuenta, ficha, fichasGanadas, motivos[], progresoGanado, faltan, estado} */
    partidaTerminada: function (aciertos, total) {
      var e = leer();
      var r = { cuenta: false, ficha: false, fichasGanadas: 0, motivos: [], progresoGanado: 0, pct: 0, estado: e };
      if (!(total >= AJUSTES.minPreguntas)) { r.motivo = 'pocas-preguntas'; return r; }
      var pct = aciertos / total; r.pct = pct;

      // 1) ficha de bienvenida diaria (primera partida decente del día)
      if (pct >= AJUSTES.bonoDiarioMin && e.bonoDia !== hoy()) {
        e.bonoDia = hoy();
        if (darFicha(e)) { r.fichasGanadas++; r.motivos.push('diaria'); }
      }
      // 2) partida perfecta (1 vez al día)
      if (pct >= 1 && total >= 5 && !e.premios.perfecta) {
        e.premios.perfecta = 1;
        if (darFicha(e)) { r.fichasGanadas++; r.motivos.push('perfecta'); }
      }
      // 3) progreso hacia la ficha
      var p = pct >= AJUSTES.minAciertos ? 1 : (pct >= AJUSTES.minParcial ? 0.5 : 0);
      if (p > 0) {
        r.cuenta = true; r.progresoGanado = p;
        e.progreso += p;
        if (e.progreso >= AJUSTES.partidasPorFicha) {
          if (darFicha(e)) { e.progreso -= AJUSTES.partidasPorFicha; r.fichasGanadas++; r.motivos.push('progreso'); }
          else { e.progreso = AJUSTES.partidasPorFicha - 0.5; r.limite = true; }
        }
      }
      r.ficha = r.fichasGanadas > 0;
      r.faltan = Math.max(0, AJUSTES.partidasPorFicha - e.progreso);
      guardar(e);
      r.estado = e;
      return r;
    },

    /** Premio suelto (p.ej. 'top10'): +1 ficha, una vez al día por clave. */
    premio: function (clave) {
      var e = leer();
      if (e.premios[clave]) return false;
      e.premios[clave] = 1;
      var ok = darFicha(e);
      guardar(e);
      if (ok) Fichas.aviso({ cuenta: true, ficha: true, fichasGanadas: 1, motivos: [clave], estado: e });
      return ok;
    },

    /** Gasta una ficha. Devuelve true si había. */
    gastar: function () {
      var e = leer();
      if (e.fichas < 1) return false;
      e.fichas -= 1; guardar(e); return true;
    },

    /** Suscribirse a cambios (para el contador de fichas) */
    alCambiar: function (f) { oyentes.push(f); },

    /** Modo admin / pruebas: da fichas sin límites */
    admin: function (n) {
      var e = leer(); e.fichas += (n || 1); guardar(e); return e;
    },
    /** Admin: deja las fichas a 0 sin volver a regalar las de bienvenida */
    adminReset: function () {
      var e = leer(); e.fichas = 0; e.progreso = 0; e.bonoDia = ''; e.premios = {}; e.ganadasHoy = 0;
      guardar(e);
      try { localStorage.removeItem(AJUSTES.claveSecreto); } catch (x) {}
    },

    /** Juego secreto: ¿ya lo ha desbloqueado alguna vez? */
    secretoDesbloqueado: function () {
      try { return localStorage.getItem(AJUSTES.claveSecreto) === '1'; } catch (e) { return false; }
    },
    marcarSecreto: function () {
      try { localStorage.setItem(AJUSTES.claveSecreto, '1'); } catch (e) {}
    }
  };

  /* ---------------------------  AVISOS  --------------------------- */
  var FONT = 'ui-sans-serif,system-ui,Segoe UI,Arial,sans-serif';

  function modal(titulo, texto, url, botonSolo) {
    var f = document.createElement('div');
    f.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(5,8,25,.88);font-family:' + FONT + ';color:#fff;text-align:center;padding:20px';
    var st = document.createElement('style');
    st.textContent = '@keyframes fchGlow{from{text-shadow:0 0 6px #ff9d00,0 0 16px #ff5a00}to{text-shadow:0 0 14px #ffd166,0 0 34px #ffae00;transform:scale(1.04)}}';
    f.appendChild(st);
    var box = document.createElement('div'); box.style.cssText = 'max-width:520px';
    var t = document.createElement('div');
    t.style.cssText = 'font-size:38px;font-weight:900;color:#ffe08a;animation:fchGlow 1s ease-in-out infinite alternate;line-height:1.15';
    t.textContent = titulo;
    var p = document.createElement('p'); p.style.cssText = 'font-size:20px;line-height:1.45;margin:14px 0 18px'; p.textContent = texto;
    box.appendChild(t); box.appendChild(p);
    if (url) {
      var b1 = document.createElement('a'); b1.href = url; b1.textContent = 'PLAY NOW ▶';
      b1.style.cssText = 'display:inline-block;background:#ffd166;color:#1b1b2f;font-weight:900;font-size:22px;padding:10px 24px;border-radius:10px;border-bottom:5px solid #b4781a;text-decoration:none;margin:6px';
      box.appendChild(b1);
    }
    var b2 = document.createElement('button'); b2.textContent = botonSolo || 'Keep it for later';
    b2.style.cssText = 'font:inherit;font-size:18px;font-weight:700;background:#cdd6f6;color:#1b1b2f;border:0;border-radius:10px;padding:10px 18px;margin:6px;cursor:pointer';
    b2.onclick = function () { f.remove(); };
    box.appendChild(b2); f.appendChild(box); document.body.appendChild(f);
  }

  /* Aviso discreto en la esquina superior derecha (debajo del contador) */
  function toast(texto) {
    var t = document.createElement('div');
    t.style.cssText = 'position:fixed;right:12px;top:64px;z-index:2147482000;background:#1b1f3b;color:#fff;border:3px solid #ffd166;border-radius:10px;padding:8px 12px;font:700 15px/1.3 ' + FONT + ';box-shadow:0 4px 0 #0007;max-width:min(300px,86vw);text-align:left;pointer-events:none;opacity:0;transform:translateY(-8px);transition:opacity .35s,transform .35s';
    t.textContent = texto;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.style.opacity = '1'; t.style.transform = 'none'; });
    setTimeout(function () { t.style.opacity = '0'; }, 5000);
    setTimeout(function () { t.remove(); }, 5600);
  }

  /* Sonido de moneda (estilo plataformas): dos notas cuadradas rápidas */
  var AC = null;
  function moneda() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      var t = AC.currentTime;
      [[987.77, 0, .09], [1318.51, .09, .45]].forEach(function (n) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = 'square'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t + n[1]);
        g.gain.exponentialRampToValueAtTime(0.12, t + n[1] + .01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + n[2]);
        o.connect(g); g.connect(AC.destination);
        o.start(t + n[1]); o.stop(t + n[1] + n[2] + .02);
      });
    } catch (e) {}
  }

  /* Una ficha vuela desde el centro hasta el icono de fichas (arriba a la derecha) */
  function volar(n) {
    var obj = document.getElementById('fch'), temp = null;
    if (!obj) {
      temp = document.createElement('div');
      temp.style.cssText = 'position:fixed;top:10px;right:12px;z-index:2147482000;background:#1b1f3b;color:#fff;border:3px solid #ffd166;border-radius:10px;padding:6px 10px;font:800 16px ' + FONT + ';transition:opacity .5s,transform .15s';
      temp.textContent = '🎟 ' + Math.max(0, leer().fichas - n);
      document.body.appendChild(temp); obj = temp;
    }
    var r = obj.getBoundingClientRect();
    var tx = r.left + r.width / 2, ty = r.top + r.height / 2;
    for (var i = 0; i < n; i++) (function (i) {
      setTimeout(function () {
        var e = document.createElement('div');
        e.textContent = '🎟';
        var sx = innerWidth / 2, sy = innerHeight * 0.55;
        e.style.cssText = 'position:fixed;left:' + sx + 'px;top:' + sy + 'px;z-index:2147482500;font-size:46px;margin:-23px 0 0 -23px;pointer-events:none;filter:drop-shadow(0 0 10px #ffd166);transition:transform .9s cubic-bezier(.5,0,.8,.4),opacity .9s;transform:scale(.3)';
        document.body.appendChild(e);
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          e.style.transform = 'translate(0,-40px) scale(1.2)';
          setTimeout(function () {
            e.style.transform = 'translate(' + (tx - sx) + 'px,' + (ty - sy) + 'px) scale(.35)';
            e.style.opacity = '.9';
          }, 280);
        }); });
        setTimeout(function () {
          e.remove(); moneda();
          obj.style.transform = 'scale(1.25)'; setTimeout(function () { obj.style.transform = ''; }, 160);
          if (temp) { temp.textContent = '🎟 ' + leer().fichas; }
        }, 1250);
      }, i * 450);
    })(i);
    if (temp) setTimeout(function () { temp.style.opacity = '0'; }, 1250 + n * 450 + 1200);
    if (temp) setTimeout(function () { temp.remove(); }, 1250 + n * 450 + 1800);
  }
  Fichas.volar = volar; Fichas.moneda = moneda;

  /** Aviso al terminar una partida.
      Primera ficha de la vida: cartel grande. Después: ficha voladora + sonido. */
  Fichas.aviso = function (r, urlJuego) {
    if (!r) return;
    var url = urlJuego || AJUSTES.urlJuego;
    var m = r.motivos || [];
    if (r.ficha) {
      var primera = !Fichas.secretoDesbloqueado();
      if (!AJUSTES.contestCerrado) Fichas.marcarSecreto();
      if (primera && !AJUSTES.contestCerrado) {
        modal('🔓 SECRET GAME UNLOCKED!',
          'A hidden basketball court has opened: Triple Contest. Do you want to try it?', url);
      } else {
        volar(r.fichasGanadas || 1);
        var extra = m.indexOf('diaria') >= 0 ? 'Daily token!' : m.indexOf('perfecta') >= 0 ? 'Perfect game bonus!' : m.indexOf('top10') >= 0 ? 'Top 10 bonus!' : '';
        if (extra) toast('🎟 ' + extra);
      }
    } else if (r.cuenta) {
      var f = r.faltan;
      toast('👍 Good game! ' + (f <= 0.5 ? '1 more good game = 🎟' : f + ' more good games = 🎟'));
    } else if (r.motivo !== 'pocas-preguntas') {
      toast('Get ' + Math.round(AJUSTES.minAciertos * 100) + '% right to progress towards a 🎟');
    }
  };
  /* compatibilidad con la versión anterior */
  Fichas.avisoPremio = function (resultado, urlJuego) { Fichas.aviso(resultado, urlJuego); };

  /** Regalo de bienvenida: solo un aviso pequeño arriba a la derecha (una vez). */
  Fichas.avisoBienvenida = function () {
    var e = leer();
    if (!(e.avisoPend > 0)) return;
    var n = e.avisoPend; e.avisoPend = 0; guardar(e);
    toast('\uD83C\uDF81 ' + n + ' free tokens! Use them to open a SECRET GAME.');
  };

  global.Fichas = Fichas;
})(window);
