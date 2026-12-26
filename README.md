# Juegos de inglés
Web: https://emontesingles.github.io/juegos/

- `index.html` portada con botones flotantes (se alimenta de `games.json`).
- `games.json` lista de juegos: carpeta, título, emoji, tema, color, clases.
- `assets/scores.js` ranking común (Supabase). En un juego: `<script src="../assets/scores.js"></script>` y `Marcador.fin('nombre-juego', puntos)`.
- `ranking.html` top 10 de cada juego.
- Una carpeta por juego con su `index.html`; el enlace no cambia al actualizarlo.
- `aula/` entrada de alumnos y tablón del profe, comunes a todos los juegos. **Todo juego nuevo lo lleva.** Se genera en `tramo-bravo` (no editar aquí). En un juego:
  1. `<script src="../aula/aula.js?v=2"></script>` y `<script>window.AULA=AULA;AULA.init({game:'Nombre', topic:'Irregular verbs', student:true, start:()=>enPortada()});</script>`
  2. Al corregir cada respuesta: `if(window.AULA)AULA.answer(pregunta, acierto, contenido, loQueContesto);`
  3. Al empezar y terminar: `AULA.log('start',{})` y `AULA.log('finish',{puntos:n})`. Ejemplo: `penalty-kick`.
