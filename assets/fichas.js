/* =====================================================================
   fichas.js  -  Módulo compartido de FICHAS para todos los juegos
   Se guarda en localStorage (mismo dominio de GitHub Pages = se comparte
   entre juegos sin registro). Todos los ajustes están aquí, en un sitio.
   ===================================================================== */
(function (global) {
  'use strict';

  // ---------- AJUSTES (cambia solo estos números) ----------
  var AJUSTES = {
    minAciertos: 0.80,        // % mínimo de aciertos para que cuente la partida (0.80 = 80%)
    partidasPorFicha: 3,      // partidas buenas necesarias para ganar 1 ficha
    maxFichasGuardadas: 10,   // máximo de fichas que puede tener guardadas a la vez
    maxFichasPorDia: 10,      // máximo de fichas que se pueden GANAR en un día
    claveAlmacen: 'aulaArcade_fichas_v1',
    claveSecreto: 'aulaArcade_secreto_v1'
  };

  function hoy() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function leer() {
    var e = { fichas: 0, progreso: 0, ganadasHoy: 0, dia: hoy(), totalGanadas: 0 };
    try {
      var raw = localStorage.getItem(AJUSTES.claveAlmacen);
      if (raw) {
        var o = JSON.parse(raw);
        for (var k in e) if (o[k] !== undefined) e[k] = o[k];
      }
    } catch (err) {}
    if (e.dia !== hoy()) { e.dia = hoy(); e.ganadasHoy = 0; }
    return e;
  }

  function guardar(e) {
    try { localStorage.setItem(AJUSTES.claveAlmacen, JSON.stringify(e)); } catch (err) {}
    avisar(e);
  }

  var oyentes = [];
  function avisar(e) { oyentes.forEach(function (f) { try { f(e); } catch (x) {} }); }

  var Fichas = {
    ajustes: AJUSTES,

    /** Estado actual: {fichas, progreso, ganadasHoy, ...} */
    estado: function () { return leer(); },

    /** Llama a esta función cuando se acabe una partida de inglés.
        aciertos y total: números. Devuelve {cuenta, ficha, motivo, estado} */
    partidaTerminada: function (aciertos, total) {
      var e = leer();
      var pct = total > 0 ? aciertos / total : 0;
      if (pct < AJUSTES.minAciertos) {
        return { cuenta: false, ficha: false, motivo: 'pocos-aciertos', estado: e };
      }
      e.progreso += 1;
      var ficha = false, motivo = 'progreso';
      if (e.progreso >= AJUSTES.partidasPorFicha) {
        if (e.ganadasHoy >= AJUSTES.maxFichasPorDia) {
          motivo = 'limite-diario';
          e.progreso = AJUSTES.partidasPorFicha - 1; // no se pierde el avance
        } else if (e.fichas >= AJUSTES.maxFichasGuardadas) {
          motivo = 'limite-guardadas';
          e.progreso = AJUSTES.partidasPorFicha - 1;
        } else {
          e.progreso = 0; e.fichas += 1; e.ganadasHoy += 1; e.totalGanadas += 1;
          ficha = true; motivo = 'ficha';
        }
      }
      guardar(e);
      return { cuenta: true, ficha: ficha, motivo: motivo, estado: e };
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

    /** Juego secreto: ¿ya lo ha desbloqueado alguna vez? */
    secretoDesbloqueado: function () {
      try { return localStorage.getItem(AJUSTES.claveSecreto) === '1'; } catch (e) { return false; }
    },
    marcarSecreto: function () {
      try { localStorage.setItem(AJUSTES.claveSecreto, '1'); } catch (e) {}
    }
  };

    /** Ventana de premio para los juegos de inglés.
        Úsala justo después de partidaTerminada: Fichas.avisoPremio(r, '../triple-contest.html');
        La primera vez enseña "¡JUEGO SECRETO DESBLOQUEADO!"; las siguientes, "¡Ficha ganada!". */
  Fichas.avisoPremio = function (resultado, urlJuego) {
    if (!resultado || !resultado.ficha) return;
    var primera = !Fichas.secretoDesbloqueado();
    Fichas.marcarSecreto();
    var f = document.createElement('div');
    f.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(5,8,25,.88);font-family:ui-sans-serif,system-ui,Segoe UI,Arial,sans-serif;color:#fff;text-align:center;padding:20px';
    var st = document.createElement('style');
    st.textContent = '@keyframes fchGlow{from{text-shadow:0 0 6px #ff9d00,0 0 16px #ff5a00}to{text-shadow:0 0 14px #ffd166,0 0 34px #ffae00;transform:scale(1.04)}}';
    f.appendChild(st);
    var box = document.createElement('div');
    box.style.cssText = 'max-width:520px';
    var t = document.createElement('div');
    t.style.cssText = 'font-size:40px;font-weight:900;color:#ffe08a;animation:fchGlow 1s ease-in-out infinite alternate;line-height:1.1';
    t.textContent = primera ? '\uD83D\uDD13 SECRET GAME UNLOCKED!' : '\uD83C\uDF9F TOKEN WON!';
    var p = document.createElement('p');
    p.style.cssText = 'font-size:20px;line-height:1.4;margin:14px 0 18px';
    p.textContent = primera
      ? 'You played so well that a hidden basketball court has opened. Do you want to try it?'
      : 'Great job! You can use it to play Triple Contest.';
    var b1 = document.createElement('a');
    b1.href = urlJuego; b1.textContent = 'PLAY NOW \u25B6';
    b1.style.cssText = 'display:inline-block;background:#ffd166;color:#1b1b2f;font-weight:900;font-size:22px;padding:10px 24px;border-radius:10px;border-bottom:5px solid #b4781a;text-decoration:none;margin:6px';
    var b2 = document.createElement('button');
    b2.textContent = 'Keep it for later';
    b2.style.cssText = 'font:inherit;font-size:18px;font-weight:700;background:#cdd6f6;color:#1b1b2f;border:0;border-radius:10px;padding:10px 18px;margin:6px;cursor:pointer';
    b2.onclick = function () { f.remove(); };
    box.appendChild(t); box.appendChild(p); box.appendChild(b1); box.appendChild(b2);
    f.appendChild(box); document.body.appendChild(f);
  };

  global.Fichas = Fichas;
})(window);

/* =====================================================================
   CÓMO USARLO EN LOS JUEGOS DE INGLÉS (al terminar la partida):

   <script src="../fichas.js"></script>
   ...
   var r = Fichas.partidaTerminada(aciertos, totalPreguntas);
   if (r.ficha) {
     // Mostrar: "¡Has desbloqueado un juego secreto!" (primera vez)
     // o "¡Ficha ganada!" con botón a ../triple-contest/index.html
   }
   ===================================================================== */
