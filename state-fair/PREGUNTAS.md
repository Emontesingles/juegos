# Preguntas de inglés de la State Fair

Todos los puestos sacan las preguntas del mismo banco: `preguntas.json`.

## Formato

```json
{
  "preguntas": [
    {"id":"p001", "pregunta":"Past simple of \"go\"", "opciones":["went","goed","gone"], "respuesta":"went",
     "tema":"irregular verbs", "nivel":1, "origen":"profesor"}
  ],
  "verbos": [ ["go","went","gone"], ["win","won","won"] ]
}
```

- `pregunta`, `opciones` y `respuesta` son obligatorios (la respuesta tiene que ser una de las opciones; el orden se baraja solo).
- `id` único (si no se pone, se numera solo). Sirve para no repetir preguntas hasta haber salido todas.
- `tema` y `nivel` son opcionales. Se puede filtrar con la URL: `state-fair/?tema=comparatives` o `?nivel=1`.
- `origen`: `profesor` (las tuyas), `generada` (creadas a partir de las tuyas) o `ejemplo` (de relleno, se pueden borrar).
- `verbos`: lista de verbos irregulares `[base, past, participle]`. De cada uno salen solas 2 preguntas (past simple y past participle) con opciones trampa, marcadas como `generada`.
- Para jugar sin preguntas en los puestos: añadir `?ingles=0` a la URL del puesto.

## Cómo funcionan en el juego

- **En los puestos:** una pregunta antes de cada intento (3 por partida). Acierto = +1 🪙 y +5 ⭐. Fallo = el intento no se pierde, pero es más difícil.
- **Taquilla (🎟️):** hasta 6 preguntas por visita, +5 🪙 por acierto y +5 🪙 por cada racha de 3. Solo abre si te quedan menos de 40 🪙, para que nadie acumule monedas sin fin.
- Todas las monedas (inicio, precio, premios, taquilla) se ajustan en el bloque `ECO` al principio de `feria.js`.

## Importar desde CSV (sin tocar JSON)

Abre `state-fair/importar.html`: descarga la plantilla CSV, rellénala (pregunta, opcion_a…opcion_d, respuesta, nivel, tema), súbela, corrige los errores que marque fila a fila y pulsa **Enviar al juego** (código de profe + nombre del centro). Las preguntas se guardan en Supabase (tabla `preguntas_feria`, origen profesor) y el juego las lee al instante; si hay alguna, las de ejemplo dejan de salir. `?nube=0` en la URL las ignora. Se pueden retirar por lote.

## Cursos

Al entrar en la feria se elige curso (Cuarto, o Quinto y sexto). La elección se guarda en el navegador y se cambia desde la noria (🎓 Curso) o en la pantalla de inicio.

- Una pregunta con `"curso":[4]` solo sale a ese curso. Sin `curso`, sale a todos (las que vienen de la nube/CSV de profes, por ahora).
- `vocabulario`: grupos `{"curso":[4], "tema":"daily routines", "pares":[["do the dishes","lavar los platos"], ...]}`. De cada par salen 2 preguntas generadas («¿Qué significa…?» y «How do you say… in English?») con trampas sacadas de los otros pares. Cuarto usa las rutinas de la libreta del 10 dic 2026 (en la libreta pone «Go dinner»; aquí es «have dinner»).
- Para probar un curso sin cambiar nada: `state-fair/?curso=4`.
- Cuarto incluye: rutinas diarias (17), números 1-100 (28), telling time (24 horas distintas) y frases con dibujos (6, con emoji). Con `"cerca":true` las respuestas falsas se parecen a la correcta (thirteen/thirty, half past three/four). Un par puede llevar un tercer valor, un emoji que se muestra en la pregunta.

## Preguntas de escribir

Además de elegir, a veces hay que **escribir** la respuesta con el teclado (✍️ WRITE IT!): «Escríbelo en inglés: «lavar los platos»», «…«13»», «…«7:50»».
- Salen solas de cada par de `vocabulario` (se desactivan en un grupo con `"escribir":false`).
- Se acepta sin mayúsculas, tildes, apóstrofos, guiones ni espacios (`its five past two` vale). Si fallas, te enseña cómo se escribe y el intento es más difícil como siempre.
- Frecuencia: `probEscribir` en `CFG` de `feria.js` (0.3 en puestos, 0.4 en taquilla; 0 = nunca). `?escribir=0` en la URL las quita.
