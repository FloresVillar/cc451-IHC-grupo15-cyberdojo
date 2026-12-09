# Modo evaluación de usabilidad

La app puede evaluar su propia usabilidad. La persona que prueba solo usa CyberDojo: la app le indica las tareas, mide el tiempo, los errores y las pantallas por las que pasa, le hace las preguntas del cuestionario en el momento justo y envía todo al servidor. Nadie cronometra ni anota nada a mano.

Sin el parámetro `?eval` en el enlace, la app se comporta exactamente igual que antes.

## Cómo se usa

1. Levanta el servidor (`npm start`). El modo demo deja un torneo en curso, que la tarea T2 necesita.
2. Envía a cada participante un enlace con su código:

   | Enlace | Efecto |
   | :--- | :--- |
   | `http://<servidor>:8080/app/?eval=P01` | El participante queda identificado como `P01` (de 3 a 12 letras, números o guiones; no puede empezar con guion). |
   | `http://<servidor>:8080/app/?eval=1` | Genera un código aleatorio (`EV-XXXX`). Si ya hay una sesión sin terminar en ese navegador, la retoma. |
   | `http://<servidor>:8080/app/?eval=0` | Desactiva el modo y borra el progreso guardado en ese navegador. |

3. El participante ingresa con el usuario demo (`rosa.quispe@kallpa.test`, código `KALLPA`) y hace lo que la app le pida. En un mismo navegador, el siguiente participante entra con su propio enlace (código distinto).
4. El evaluador ve los resultados en **Soy administrador → Evaluación**, o descarga el CSV desde ahí.

El modo oculta la barra de demo («Ir a», «Reiniciar demo») para que el participante no salte de pantalla.

## Qué ve el participante

| Momento | Qué pasa |
| :--- | :--- |
| Primer Dojo (P05) | Aviso de consentimiento. Si ese día aparece el check-in emocional, el aviso espera a que se cierre. Puede elegir «No quiero participar»: el modo se apaga y no queda nada guardado. |
| Tarea | Una barra arriba con la tarea y el botón **Empezar**. Mientras la hace, un botón **No puedo**. |
| Al terminar la tarea | Aparecen 3 preguntas (ASQ). Si otro aviso estaba abierto (por ejemplo, el de nuevo cinturón), queda un botón **Responder** en la barra. |
| Después de T2 | Pantalla «Tu opinión» con el SUS (10 preguntas) y 2 preguntas más, y un comentario opcional. |

Las pantallas de bienvenida, ingreso, rol y calibración (P01 a P04) no se miden: las tareas parten del Dojo.

## Tareas, tiempo y errores

Son las mismas tareas del Lab13.

| Tarea | Qué hace la persona | Termina cuando | Pantallas esperadas |
| :--- | :--- | :--- | :--- |
| T1 | Completar un combate: abrirlo, revisar el mensaje y decidir qué haría. | Llega al debrief (P09). | P05, P06, P07, P08, P09 |
| T2 | Unirse al torneo de la sala y ver el tablero de cinturones. | Visitó el torneo (P12) y el tablero (P13). | P05, P11, P12, P13 |

- **Tiempo:** desde que pulsa **Empezar** hasta que se cumple la condición de término. Solo cuenta para el promedio si la tarea se completó.
- **Errores:** cada cambio a una pantalla fuera de las esperadas cuenta como un error (desvío). En T1 también cuenta como error si la acción elegida no fue la correcta.
- **Pasos:** se guarda la lista de pantallas con su tiempo, para revisar el recorrido en detalle.
- **No puedo:** la tarea queda como no completada, con el tiempo y los errores hasta ese momento, y se hacen las mismas preguntas.

## Cuestionarios

| Instrumento | Cuándo | Escala | Meta |
| :--- | :--- | :--- | :--- |
| ASQ (3 preguntas) | Después de cada tarea | 1 a 7, donde **1 = totalmente de acuerdo** (mejor), igual que en el Lab13. Se puede omitir. | Menor es mejor |
| SUS (10 preguntas) | Al final | 1 a 5, donde 5 = totalmente de acuerdo. El servidor calcula el puntaje de 0 a 100. | ≥ 75 (`docs/07-criterios-usabilidad.md`) |
| Preguntas adicionales (2) | Al final | 1 a 5: «los ataques se parecen a los que me pueden llegar» y «me gustaría seguir usándola». | ≥ 4 en cada una |

Si la persona no completó la tarea o tuvo errores, el comentario libre pregunta «¿Qué fue lo que te costó?». Si no, «¿Algo que mejorarías?».

## Qué se guarda y privacidad

- Se guarda solo el código del participante, nunca correo ni nombre. Los registros van a `db.evaluaciones` en `data/runtime/db.json`.
- El CSV no incluye los comentarios.
- Si no hay conexión o la sesión venció, los envíos quedan en una cola del navegador (`cyberdojo_eval_cola`), que sobrevive a «Cerrar sesión» y se reintenta sola. El servidor descarta duplicados (mismo código y misma tarea).
- El aviso de consentimiento dice que, si la persona usa el micrófono, Chrome procesa el audio con su servicio de reconocimiento de voz y que CyberDojo no lo guarda.

## API

| Método y ruta | Quién | Qué hace |
| :--- | :--- | :--- |
| `POST /api/evaluacion/tarea` | Participante con sesión | Guarda tiempo, errores, pasos, ASQ y comentario de una tarea. |
| `POST /api/evaluacion/final` | Participante con sesión | Guarda el SUS, las 2 preguntas adicionales y el comentario. |
| `GET /api/admin/evaluacion` | Administrador | Resumen: finalización con intervalo de Wilson, tiempo (media, mediana, desviación), eficiencia, errores, ASQ, SUS, alfa de Cronbach, control de la muestra (5 usuarios) y comentarios. |
| `GET /api/admin/evaluacion.csv` | Administrador | Una fila por participante y tarea, y otra por participante para el SUS. |
| `GET /api/admin/evaluacion.md` | Administrador | Informe con la estructura de la rúbrica (4.1 a 4.5), listo para adjuntar. Marca como «Pendiente» lo que solo aporta el grupo. |

## Código

- `app/js/evaluacion.js`: estado de la evaluación y pantallas (barra, avisos y cuestionarios).
- `src/server/evaluacion.js`: validación, puntajes, indicadores del informe y generación del informe.
- `test/evaluacion.test.js`: pruebas de puntajes, indicadores, informe, API y estado del cliente.
- `scripts/corrida-evaluacion.mjs`: prueba automática del instrumento (`make corrida`); no es una evaluación.
- `scripts/usuario-simulado.mjs`, `scripts/levantar-usuarios.sh`, `scripts/exportar-evaluacion.mjs`: sesiones de evaluación y exportación de resultados (ver `docs/evaluacion-usabilidad/protocolo-usuarios-simulados.md`).

Resultados de la corrida guiada, cobertura de la rúbrica y definición de cada columna del CSV: `docs/evaluacion-usabilidad/README.md`.
