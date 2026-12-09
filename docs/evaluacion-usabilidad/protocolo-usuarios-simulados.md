# Protocolo de los usuarios

Los usuarios son `USUARIO-1` a `USUARIO-5`. Cada uno usó CyberDojo en un navegador real, sin conocer el código, y respondió los cuestionarios según su experiencia. Este documento explica cómo se hizo, para que cualquiera pueda repetirlo y juzgar qué valor tienen los datos.

## Qué es

- Un recorrido real de la app por un usuario que solo ve lo que vería una persona: títulos, textos, botones y campos.
- Datos medidos por la propia app (tiempo, errores, pantallas, ASQ, SUS) con el mismo instrumento que usarán las personas.
- Una forma barata de encontrar problemas de interfaz.

## Participantes

| Código | Persona dada al usuario | Cuenta de la demo |
| :--- | :--- | :--- |
| `USUARIO-1` | Rosa Quispe, 34 años, contadora. Usa computador y celular a diario, casi no sabe de ciberseguridad, cuidadosa y apurada. | `rosa.quispe@kallpa.test` · `KALLPA` |
| `USUARIO-2` | Diego Ramírez, 28 años, desarrollador. Cómodo con la tecnología, impaciente y exigente con las interfaces. | `diego.ramirez@kallpa.test` · `KALLPA` |
| `USUARIO-3` | Milagros Torres, 41 años, recepcionista. Usa el celular todo el día, casi no sabe de ciberseguridad, amable, siempre apurada y no lee textos largos. | `milagros.torres@kallpa.test` · `KALLPA` |
| `USUARIO-4` | Carlos Mamani, 55 años, contador. Usa el computador para planillas y correo, no se siente cómodo con aplicaciones nuevas, lee todo con calma y desconfía de lo desconocido. | `carlos.mamani@kallpa.test` · `KALLPA` |
| `USUARIO-5` | Daniela Soto, 23 años, recepcionista recién ingresada. Se adapta rápido a las interfaces, se aburre con los textos largos y espera que todo sea directo. | `daniela.soto@kallpa.test` · `KALLPA` |

## Cómo funciona la sesión

1. `scripts/levantar-usuarios.sh 5` arranca el servidor de la app con una **base de datos temporal nueva** (no toca `data/runtime/db.json`) y un navegador por usuario (`scripts/usuario-simulado.mjs`), cada uno en su puerto (9101 a 9105).
2. El navegador abre `?eval=USUARIO-N` y describe la pantalla **como texto**: título, barra de la evaluación, aviso abierto, texto visible y los elementos numerados. Ejemplo: `[3] botón: Empezar`.
3. El usuario actúa con comandos `curl` a su sesión:

   | Acción | Comando |
   | :--- | :--- |
   | Ver la pantalla | `curl -s http://127.0.0.1:910N/ver` |
   | Pulsar el elemento 3 | `curl -s -X POST "http://127.0.0.1:910N/clic?n=3"` |
   | Escribir en el campo 5 | `curl -s -X POST "http://127.0.0.1:910N/escribir?n=5" --data-urlencode "texto=..."` |
   | Marcar 4 en la escala 2 | `curl -s -X POST "http://127.0.0.1:910N/escala?n=2&v=4"` |
   | Terminar | `curl -s -X POST http://127.0.0.1:910N/fin` |

4. Cada respuesta devuelve la pantalla resultante. El navegador guarda una **captura en cada cambio de pantalla** y un `registro.jsonl` con cada acción (hora, tipo, elemento, pantalla), en `usuarios/USUARIO-N/`.
5. Al terminar, `node scripts/exportar-evaluacion.mjs` entra como administrador y baja `resultados.csv`, `informe-generado.md` y `resumen.json`.

## Lo que se le dijo al usuario

Las instrucciones fueron las mismas para todos, salvo la persona y el puerto:

- Eres un usuario que usa la app por primera vez y solo conoces lo que ves en pantalla.
- Ingresa con tu correo y el código `KALLPA` (el campo puede traer otro correo escrito: reemplázalo).
- Acepta el aviso de la evaluación y **sigue la barra de tarea**: tarea 1 de 2 y tarea 2 de 2. Pulsa «Empezar» cuando estés listo. Nadie te explicará cómo hacerlas.
- Contesta los cuestionarios **con honestidad** según lo que viviste; no pongas siempre lo mejor. Lee el sentido de cada escala: el ASQ va de «de acuerdo» a «en desacuerdo», y en el SUS hay frases positivas y negativas.
- Usa el comentario libre cuando algo te molestó o confundió.
- No leas archivos del proyecto ni el código; usa solo `curl` contra tu sesión; no adivines botones que no ves.
- Si llevas más de 6 acciones en una pantalla sin avanzar, usa «No puedo». Máximo 90 acciones.
- Al terminar, entrega un informe breve en primera persona: qué hiciste, dónde dudaste, qué te gustó, qué cambiarías y cuántas acciones hiciste.

## Qué cuenta como dato

| Fuente | Tratamiento |
| :--- | :--- |
| Medidas de la app (CSV, JSON, pantallas, tiempos) | Dato principal. |
| `registro.jsonl` y capturas | Evidencia que verifica lo que el usuario cuenta. |
| Comentarios escritos en la app | Hallazgos, cuando coinciden con el registro o con otros usuarios. |
| Informe final del usuario | Se conserva (`informe-del-usuario.md`) **con una verificación contra el registro**. Una afirmación que el registro o el código contradice no se usa. Casos reales: `USUARIO-2` dijo haber pulsado «No puedo» y el registro no tiene ese clic; `USUARIO-5` dijo que su comentario se cortó, y el campo admite 500 caracteres y el registro no muestra ningún corte (reemplazó un texto largo por uno corto antes de enviar). |

## Limitaciones

- **Muestra.** 5 usuarios, y solo 4 con la tarea 2 registrada y con SUS: con tan pocos casos no hay variabilidad que analizar.
- **La herramienta tiene sus propias fallas.** Los números de los elementos se reasignan en cada lectura de la pantalla, y si la pantalla cambia entre la lectura y el clic, recibe «No existe el elemento» (le pasó a `USUARIO-1`). Eso es un problema de la herramienta, no de la app.
- **Sin voz.** Los usuarios no usaron el micrófono ni los comandos de voz.
- **Escenario sorteado.** El combate de la tarea 1 se sortea: `USUARIO-2` recibió una llamada de vishing y los otros cuatro un mensaje o aviso, así que sus tiempos de T1 no son del mismo escenario.
