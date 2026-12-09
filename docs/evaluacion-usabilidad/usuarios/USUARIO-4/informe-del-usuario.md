# USUARIO-4: informe de la sesión

Sesión con la persona **Carlos Mamani**, contador de Kallpa, de 55 años, poco cómodo con aplicaciones nuevas (ver `docs/evaluacion-usabilidad/protocolo-usuarios-simulados.md`). Lo que sigue es el informe que entregó al terminar, reformateado; se omitió su mención de los puntos ganados, que no se verificó. Las capturas de su sesión están en esta carpeta, y cada acción suya en `registro.jsonl`.

## Informe del usuario

**Tareas**

- **Tarea 1 (completar un combate):** la logré. Revisé el remitente (`rrhh@kallpa.test`, mismo dominio de la empresa) y lo marqué como legítimo.
- **Tarea 2 (torneo y tablero):** entré a Salas, pulsé «Entrar al torneo» y «Tablero de cinturones». Pero la barra nunca mostró la tarea como terminada. Al pulsar «Empezar» en la barra no pasó nada visible. No elegí «Sí, no pude» porque sí hice los pasos. Cerré la sesión sin llegar al cuestionario de la tarea 2 ni al agradecimiento final.

**Dudas**

- No estaba claro qué hacer con el botón «Empezar» de la barra; la tarea 1 empezó realmente al pulsar «Empezar combate».
- Al llegar a «¿Cómo llegas hoy?» y al aviso de evaluación tuve que decidir sin saber para qué servían; salté el primero.

**Me gustó:** el correo de prueba se veía claro, el remitente se podía inspeccionar y el debrief explicaba con calma las señales de legítimo. El marcador sin errores individuales le dio tranquilidad.

**Cambiaría:** un texto que diga en qué paso estoy y qué falta para terminar cada tarea; que «Empezar» de la barra tenga una respuesta visible; una confirmación cuando la tarea 2 queda hecha.

**Acciones:** unas 27.

## Verificación contra el registro (hecha por quien documenta)

| Afirmación del usuario | Registro y datos | Resultado |
| :--- | :--- | :--- |
| Unas 27 acciones | `registro.jsonl`: 27 acciones (21 clics, 3 escalas, 3 textos) | Coincide |
| Entró como Carlos | Escribió `carlos.mamani@kallpa.test` | Coincide |
| Marcó el correo como legítimo en T1 | Clic en «Es legítimo» en P07; recorrido P05 › P07 › P09; 9,2 s | Coincide |
| Saltó «¿Cómo llegas hoy?» | Clic en «Saltar» en P05 | Coincide |
| Pulsó «Empezar» en la barra y no vio cambio | Clic en «Empezar» (P05) antes de «Empezar combate»; el combate solo arrancó con este último | Coincide; es el hallazgo H6 |
| Visitó torneo y tablero, pero la app no registró T2 | **Abrió el tablero antes de pulsar «Empezar» de la tarea 2** (clic en «Tablero de cinturones», luego «Empezar»). Después entró otra vez al torneo, pero no al tablero. La app no tiene T2 de él. | Coincide: hallazgo H7 |
| «No elegí "Sí, no pude"» | Pulsó «No puedo» y luego «Seguir intentando»; nunca confirmó el abandono | Coincide |
| Cerró sin el cuestionario de T2 ni el agradecimiento | No hay escalas de T2 ni SUS; la última captura es `22-final.png` | Coincide |
| **«La pregunta de ayuda venía marcada por defecto en 4»** | El código del cuestionario no marca ninguna opción por defecto (`app/js/evaluacion.js`) y su ASQ de T1 quedó en 2 · 2 · 3 | **No respaldada. No se usa.** |
