# USUARIO-5: informe de la sesión

Sesión con la persona **Daniela Soto**, recepcionista recién ingresada a Kallpa, de 23 años, rápida con las apps (ver `docs/evaluacion-usabilidad/protocolo-usuarios-simulados.md`). Lo que sigue es el informe que entregó al terminar, reformateado; se omitió su mención de los puntos ganados, que no se verificó. Las capturas de su sesión están en esta carpeta, y cada acción suya en `registro.jsonl`.

## Informe del usuario

**Tareas**

- **Tarea 1 (completar un combate):** la logré. Abrí el «Recordatorio de capacitación» de RR.HH., inspeccioné el remitente y lo marqué como legítimo.
- **Tarea 2 (torneo y tablero):** la logré. Entré a Salas, pulsé «Entrar al torneo» y después «Tablero de cinturones».

**Dudas**

- Al principio no entendí que la barra de arriba era la tarea y que «Empezar» pertenecía a ella, no a la app.
- En la tarea 2 no sabía que el torneo y el tablero estaban en pantallas distintas; tuve que volver a Salas para encontrar el tablero.

**Me gustó:** las pantallas son directas, con botones claros; el debrief explica en pocas líneas por qué algo era legítimo o no; los puntos y el cinturón dan una meta clara.

**Cambiaría:** mostrar de forma visible la tarea activa y dónde encontrarla, sin depender de la barra superior; poner el tablero y el torneo en el mismo lugar.

**Acciones:** 43.

## Verificación contra el registro (hecha por quien documenta)

| Afirmación del usuario | Registro y datos | Resultado |
| :--- | :--- | :--- |
| 43 acciones | `registro.jsonl`: 43 acciones (21 clics, 18 escalas, 4 textos) | Coincide |
| Entró como Daniela | Escribió `daniela.soto@kallpa.test` | Coincide |
| Marcó el correo como legítimo en T1 | Clic en «Es legítimo» en P07; recorrido P05 › P07 › P09; 7,7 s | Coincide |
| Volvió a Salas para encontrar el tablero | Recorrido de T2: P09 › P05 › P11 › P12 › P11 › P13; 13,7 s | Coincide: hallazgo H1 |
| No entendió que la barra era la tarea | Su comentario de T1 lo dice igual | Se usa como comentario del usuario (H6) |
| «Solo pulsé "No puedo" como botón para avanzar» | El registro no tiene ningún clic en «No puedo» | No coincide. No se usa. |
| **«El campo de comentario se cortó a los 60 caracteres»** | El campo admite 500 y el servidor recorta a 500 (`src/server/evaluacion.js`). El registro muestra que escribió un texto largo (unos 120 caracteres) y luego lo reemplazó por uno corto antes de enviar | **No respaldada: no hay corte. No se usa.** |
| **«La primera pregunta de la escala de T2 venía marcada en 4»** | El código no marca ninguna opción por defecto (`app/js/evaluacion.js`) | **No respaldada. No se usa.** |
| «No dejaban escribir comentarios largos» (cambiaría) | Depende de la afirmación anterior | No se usa |
