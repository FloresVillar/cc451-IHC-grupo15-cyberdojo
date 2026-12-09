# USUARIO-3: informe de la sesión

Sesión con la persona **Milagros Torres**, recepcionista de Kallpa, siempre apurada y que no lee textos largos (ver `docs/evaluacion-usabilidad/protocolo-usuarios-simulados.md`). Lo que sigue es el informe que entregó al terminar, reformateado; se omitió su mención de los puntos ganados, que no se verificó. Las capturas de su sesión están en esta carpeta, y cada acción suya en `registro.jsonl`.

## Informe del usuario

**Tareas**

- **Tarea 1 (completar un combate):** abrí «Encuesta de bienestar con QR», revisé el remitente y elegí «Reportar» porque una encuesta que pide la clave del trabajo me pareció sospechosa. La terminé.
- **Tarea 2 (torneo y tablero):** entré a Salas, me uní al torneo «Copa Kallpa» y abrí el tablero de cinturones. La terminé.

**Dudas**

- No me quedó claro que la tarea 2 terminaba al abrir el tablero; la barra no cambió hasta que lo abrí.
- No supe si el aviso de «¿qué tal te fue?» de la tarea 1 seguía pendiente tras empezar la tarea 2.
- No usé «Pista» ni «Preguntar al sensei» porque no sabía si costaban puntos y tenía prisa.

**Me gustó:** la pantalla del combate era clara, el debrief explicaba en pocas líneas por qué era falso y el tablero no mostraba errores individuales.

**Cambiaría:** avisar al inicio de cada tarea cuándo termina; pedir la respuesta del cuestionario de cada tarea antes de pasar a la siguiente; poner el sentido de las escalas en cada pregunta.

**Acciones:** unas 34 de la app, más la lectura de pantallas.

## Verificación contra el registro (hecha por quien documenta)

| Afirmación del usuario | Registro y datos | Resultado |
| :--- | :--- | :--- |
| Unas 34 acciones | `registro.jsonl`: 34 acciones (17 clics, 15 escalas, 2 textos) | Coincide |
| Entró como Milagros | Escribió `milagros.torres@kallpa.test` | Coincide |
| Eligió «Reportar» en T1 | Clic en «Reportar» en P07; recorrido P05 › P07 › P09 | Coincide |
| Terminó T2 abriendo el tablero | Recorrido P09 › P05 › P11 › P12 › P11 › P13; 19,2 s | Coincide |
| La barra no cambió hasta abrir el tablero | Su comentario de T2 lo dice igual; la captura `16-tablero-de-cinturones.png` es el momento del tablero | Se usa como comentario del usuario (H6), no como medida |
| Respondió el SUS completo y el ASQ de T2 | SUS 80 y ASQ de T2 2 · 2 · 3 en el CSV | Coincide |
| **«El ASQ de T1 quedó sin responder porque la app pasó a la tarea 2 sin cerrarlo»** | **El registro tiene el clic «Omitir preguntas» en P09: lo omitió ella.** | **No coincide: la app sí mostraba el ASQ (captura `09-aviso-debrief-del-sensei.png`). No se usa.** |
| «Poner el sentido de las escalas en cada pregunta» | Cada pregunta del ASQ ya muestra «De acuerdo» y «En desacuerdo» y el encabezado «1 = totalmente de acuerdo · 7 = totalmente en desacuerdo» (captura `09-aviso-debrief-del-sensei.png`) | No se usa como hallazgo |
