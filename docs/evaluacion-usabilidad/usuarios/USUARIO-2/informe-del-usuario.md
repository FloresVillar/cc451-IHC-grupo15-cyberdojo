# USUARIO-2: informe de la sesión

Sesión con la persona **Diego Ramírez**, desarrollador de Kallpa, cómodo con la tecnología, impaciente y exigente con las interfaces (ver `docs/evaluacion-usabilidad/protocolo-usuarios-simulados.md`). Lo que sigue es el informe que entregó al terminar, reformateado; solo se omitió su mención de los puntos ganados, que no se verificó. Las capturas de su sesión están en esta carpeta, y cada acción suya en `registro.jsonl`.

## Informe del usuario

**Tareas**

- **Tarea 1 (completar un combate):** acepté la evaluación, abrí «Empezar combate» del combate sugerido de RR.HH., contesté la llamada y elegí «Le devuelvo la llamada al número oficial». Logré completarla.
- **Tarea 2 (torneo y tablero):** entré a Salas, pulsé «Entrar al torneo» y luego «Tablero de cinturones», que lo encontré volviendo a Salas. Lo logré, pero me costó.

**Dudas**

- En la pantalla del torneo no aparecía el tablero de cinturones, así que tuve que volver atrás. La barra dice «mira el tablero de cinturones» sin decirme dónde está.
- Al ingresar, la app me pidió cómo llego hoy, y los botones de estado de ánimo volvieron a aparecer después del debrief, lo cual no entendí si era obligatorio.
- Pulsé «No puedo» en la barra sin necesidad, por si acaso.

**Me gustó:** las llamadas simuladas se sienten reales, el debrief explica claro las señales de alerta, y el tablero solo muestra cinturones sin errores individuales.

**Cambiaría:** poner el tablero de cinturones dentro del torneo o enlazarlo desde ahí; aclarar qué estado de ánimo es opcional; dejar más claro en el debrief que las preguntas rápidas son obligatorias.

**Acciones:** unas 41 en total, incluidos los clics de cuestionario y comentarios.

## Verificación contra el registro (hecha por quien documenta)

| Afirmación del usuario | Registro y datos | Resultado |
| :--- | :--- | :--- |
| Unas 41 acciones | `registro.jsonl`: 41 acciones (20 clics, 18 escalas, 3 textos) | Coincide |
| Entró como Diego | Escribió `diego.ramirez@kallpa.test`; la pantalla del Dojo saluda «Hola, Diego» | Coincide |
| Eligió «Le devuelvo la llamada al número oficial» en T1 | El combate fue una llamada de vishing; recorrido P05 › P08 › P09 | Coincide |
| Volvió a Salas para encontrar el tablero | Pantallas de la tarea 2: P09 › P05 › P11 › P12 › P11 › P13 | Coincide |
| Los botones de ánimo reaparecen tras el debrief | La pantalla de debrief de la app incluye un check-in emocional (captura `11-debrief-del-sensei.png`) | Coincide; que sea opcional no se evaluó |
| **«Pulsé "No puedo" sin necesidad»** | **El registro no contiene ningún clic en «No puedo»**, y ambas tareas figuran como completadas | **No coincide: afirmación no respaldada. No se usa.** |
