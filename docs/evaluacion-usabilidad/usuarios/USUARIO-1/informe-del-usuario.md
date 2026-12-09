# USUARIO-1: informe de la sesión

Sesión con la persona **Rosa Quispe**, contadora de Kallpa, poca experiencia en ciberseguridad (ver `docs/evaluacion-usabilidad/protocolo-usuarios-simulados.md`). Lo que sigue es el informe que entregó al terminar, reformateado; solo se omitió su mención de los puntos ganados, que no se verificó. Las capturas de su sesión están en esta carpeta, y cada acción suya en `registro.jsonl`.

## Informe del usuario

**Tareas**

- **Tarea 1 (completar un combate):** logrado. Abrí «Empezar combate» (Notificación tributaria), inspeccioné el remitente, lo reporté y llegué al debrief.
- **Tarea 2 (torneo y tablero):** logrado, con una vuelta. Entré a Salas, pulsé «Entrar al torneo» y vi el marcador. Luego volví a Salas y abrí «Tablero de cinturones».

**Dudas**

- *Debrief del combate:* no encontré el botón «Responder» de la barra de evaluación. Solo aparecía «Seguir entrenando». Lo vi después de pulsar ese botón. Sin él no sabía cómo seguir.
- *Tarea 2:* la pantalla del torneo muestra un marcador, no el tablero de cinturones. Tardé en entender que el tablero está dentro de Salas.
- *Numeración:* un clic sobre un número que había visto en la respuesta anterior dio «No existe el elemento». Al repetir la consulta, el número ya estaba en otra posición.

**Me gustó**

- El correo sospechoso se entendía solo: el remitente era de dominio `.test` y había amenaza de embargo con adjunto `.zip`. El sensei explicó bien por qué era falso.
- Las preguntas de evaluación eran claras, y el tablero solo muestra cinturones, sin errores individuales.

**Cambiaría**

- Mostrar el botón «Responder» de inmediato al terminar el combate.
- Poner el tablero de cinturones a la vista en la pantalla del torneo.
- Corregir la numeración de los elementos para que el número visto en pantalla siempre sea válido.

**Acciones:** unas 41 (incluidas 2 clics de más por la numeración y 1 para «Seguir entrenando»).

## Verificación contra el registro (hecha por quien documenta)

| Afirmación del usuario | Registro y datos | Resultado |
| :--- | :--- | :--- |
| Unas 41 acciones | `registro.jsonl`: 41 acciones (20 clics, 18 escalas, 3 textos) | Coincide |
| Fue a Salas, entró al torneo y volvió a Salas antes del tablero | Pantallas de la tarea 2: P09 › P05 › P11 › P12 › P11 › P13 | Coincide |
| «Responder» no se veía hasta pulsar «Seguir entrenando» | Captura `08-aviso-debrief-del-sensei.png`: el aviso «¡Nuevo cinturón!» cubre la pantalla y la barra queda detrás | Coincide |
| «No existe el elemento» por la numeración | Es una limitación de la herramienta con la que maneja el navegador, **no un problema de la app** | No se cuenta como hallazgo de la app |
