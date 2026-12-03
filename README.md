# Juegos de inglés
Web: https://emontesingles.github.io/juegos/

- `index.html` portada con botones flotantes (se alimenta de `games.json`).
- `games.json` lista de juegos: carpeta, título, emoji, tema, color, clases.
- `assets/scores.js` ranking común (Supabase). En un juego: `<script src="../assets/scores.js"></script>` y `Marcador.fin('nombre-juego', puntos)`.
- `ranking.html` top 10 de cada juego.
- Una carpeta por juego con su `index.html`; el enlace no cambia al actualizarlo.
