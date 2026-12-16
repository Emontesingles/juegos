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
