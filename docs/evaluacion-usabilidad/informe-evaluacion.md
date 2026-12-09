# Reporte de evaluación del producto: CyberDojo v0.5

Estructura de la rúbrica «Reporte de Evaluación del Producto» (5 pts.), secciones 4.1 a 4.5. Las cifras salen de `resultados.csv` y `resumen.json`, que descarga la propia app; el método está en `protocolo-usuarios-simulados.md`; la evidencia de cada sesión, en `usuarios/USUARIO-1/` y `usuarios/USUARIO-2/`.

> **Quiénes son los usuarios.** `USUARIO-1` y `USUARIO-2`. Usaron la app real en un navegador, sin conocer el código, y respondieron los cuestionarios según su experiencia.

---

## 4.1 Resumen ejecutivo del proceso de evaluación

### Qué se evaluó

CyberDojo es una PWA de concientización en ciberseguridad: el colaborador entrena detectando ataques de ingeniería social (correo, chat, SMS, llamada, presencial) en «combates», con un sensei que explica el resultado, y compite en torneos de equipo. La evaluación mide **qué tan fácil, rápido y agradable es usar la propia app**, no qué tanto aprende la persona.

### Cómo se evaluó

La app evalúa su propia usabilidad (`docs/12-modo-evaluacion.md`). El usuario abre un enlace con su código (`?eval=USUARIO-1`) y solo usa la app: una barra le indica la tarea, la app mide tiempo, errores y pantallas, y le hace las preguntas en el momento justo.

| Elemento | Detalle |
| :--- | :--- |
| Usuarios | **USUARIO-1** Rosa, contadora, poca experiencia en ciberseguridad · **USUARIO-2** Diego, desarrollador, exigente con las interfaces. |
| Tareas | **T1** Completar un combate · **T2** Unirse al torneo de la sala y ver el tablero de cinturones (las del Lab13). |
| Medidas objetivas | Éxito, tiempo, errores (pantallas fuera del camino esperado y acción incorrecta en T1) y recorrido de pantallas. |
| Medidas subjetivas | **ASQ** tras cada tarea (3 ítems, 1–7), **SUS** al final (10 ítems, 1–5) y 2 preguntas adicionales (utilidad y seguir usándola, 1–5). |
| Evidencia | Una captura por cambio de pantalla y un registro de cada acción, por usuario. |
| Entorno | Chromium en 420 × 880 px (formato celular), tema oscuro, servidor local con base de datos nueva y generador de escenarios simulado (sin IA externa). |

### Resultado en una mirada

| Indicador | Resultado | Meta | Lectura |
| :--- | :--- | :--- | :--- |
| Éxito T1 · T2 | 100 % · 100 % (2 de 2) | — | Intervalo de Wilson 34–100 %: con n = 2 no es concluyente |
| Tiempo medio T1 · T2 | 9,1 s · 17,1 s | — | |
| Errores por intento | 0 · 0 | — | — |
| SUS | **73,8** («buena») | ≥ 75 | **No cumple** por 1,2 puntos |
| Utilidad · Seguir usándola | 4,5 · **3,5** de 5 | ≥ 4 | Utilidad cumple; seguir usándola **no** |
| ASQ T1 · T2 (1 = mejor) | 2,17 · 3,00 | menor es mejor | T2 resulta peor que T1 |

**Hallazgo principal:** los dos usuarios tuvieron que **volver a Salas para encontrar el tablero de cinturones**, porque la pantalla del torneo no lo enlaza ni la consigna dice dónde está.

### Enlaces

- Repositorio del proyecto: **Pendiente** (lo aporta el grupo).
- Videos de las sesiones: **Pendiente** (las sesiones no se grabaron en video; la evidencia son capturas y registros).

---

## Recorrido de cada usuario (evidencia)

Las capturas se guardaron solas, una por cada cambio de pantalla. Cada usuario tiene su carpeta con todas ellas, su `registro.jsonl` y su `informe-del-usuario.md`.

### USUARIO-1 · Rosa, contadora

| Bienvenida con `?eval=USUARIO-1` | Ingreso | Check-in emocional del primer Dojo |
| :---: | :---: | :---: |
| ![USUARIO-1 bienvenida](usuarios/USUARIO-1/01-cyberdojo.png) | ![USUARIO-1 ingreso](usuarios/USUARIO-1/02-ingresar.png) | ![USUARIO-1 check-in](usuarios/USUARIO-1/03-aviso-dojo.png) |

| Consentimiento de la evaluación | Barra de la tarea 1 con **Empezar** | Tarea 1 en curso |
| :---: | :---: | :---: |
| ![USUARIO-1 consentimiento](usuarios/USUARIO-1/04-aviso-dojo.png) | ![USUARIO-1 barra tarea 1](usuarios/USUARIO-1/05-dojo.png) | ![USUARIO-1 tarea 1 en curso](usuarios/USUARIO-1/06-dojo.png) |

| Combate: correo «Notificación tributaria» | Aviso «¡Nuevo cinturón!» al terminar | Debrief del sensei |
| :---: | :---: | :---: |
| ![USUARIO-1 combate](usuarios/USUARIO-1/07-notificacion-tributaria.png) | ![USUARIO-1 nuevo cinturón](usuarios/USUARIO-1/08-aviso-debrief-del-sensei.png) | ![USUARIO-1 debrief](usuarios/USUARIO-1/09-debrief-del-sensei.png) |

| ASQ de la tarea 1 | Salas | Torneo (no muestra el tablero) |
| :---: | :---: | :---: |
| ![USUARIO-1 ASQ tarea 1](usuarios/USUARIO-1/10-aviso-debrief-del-sensei.png) | ![USUARIO-1 salas](usuarios/USUARIO-1/14-salas.png) | ![USUARIO-1 torneo](usuarios/USUARIO-1/15-copa-kallpa-semana-del-vishing.png) |

| Vuelta a Salas | Tablero de cinturones | ASQ de la tarea 2 |
| :---: | :---: | :---: |
| ![USUARIO-1 vuelta a salas](usuarios/USUARIO-1/16-salas.png) | ![USUARIO-1 tablero](usuarios/USUARIO-1/17-tablero-de-cinturones.png) | ![USUARIO-1 ASQ tarea 2](usuarios/USUARIO-1/18-aviso-tablero-de-cinturones.png) |

| «Tu opinión»: SUS | Agradecimiento con su código |
| :---: | :---: |
| ![USUARIO-1 SUS](usuarios/USUARIO-1/19-tu-opinion.png) | ![USUARIO-1 gracias](usuarios/USUARIO-1/20-aviso-dojo.png) |

### USUARIO-2 · Diego, desarrollador

| Bienvenida con `?eval=USUARIO-2` | Ingreso | Check-in emocional del primer Dojo |
| :---: | :---: | :---: |
| ![USUARIO-2 bienvenida](usuarios/USUARIO-2/01-cyberdojo.png) | ![USUARIO-2 ingreso](usuarios/USUARIO-2/02-ingresar.png) | ![USUARIO-2 check-in](usuarios/USUARIO-2/03-aviso-dojo.png) |

| Consentimiento de la evaluación | Barra de la tarea 1 con **Empezar** | Tarea 1 en curso |
| :---: | :---: | :---: |
| ![USUARIO-2 consentimiento](usuarios/USUARIO-2/04-aviso-dojo.png) | ![USUARIO-2 barra tarea 1](usuarios/USUARIO-2/05-dojo.png) | ![USUARIO-2 tarea 1 en curso](usuarios/USUARIO-2/06-dojo.png) |

| Combate sorteado: llamada de «Recursos Humanos» | Llamada en curso con respuestas rápidas | Debrief del sensei |
| :---: | :---: | :---: |
| ![USUARIO-2 combate](usuarios/USUARIO-2/07-recursos-humanos.png) | ![USUARIO-2 llamada](usuarios/USUARIO-2/08-pantalla.png) | ![USUARIO-2 debrief](usuarios/USUARIO-2/11-debrief-del-sensei.png) |

| ASQ de la tarea 1 | Salas | Torneo (no muestra el tablero) |
| :---: | :---: | :---: |
| ![USUARIO-2 ASQ tarea 1](usuarios/USUARIO-2/10-aviso-debrief-del-sensei.png) | ![USUARIO-2 salas](usuarios/USUARIO-2/14-salas.png) | ![USUARIO-2 torneo](usuarios/USUARIO-2/15-copa-kallpa-semana-del-vishing.png) |

| Vuelta a Salas | Tablero de cinturones | ASQ de la tarea 2 |
| :---: | :---: | :---: |
| ![USUARIO-2 vuelta a salas](usuarios/USUARIO-2/16-salas.png) | ![USUARIO-2 tablero](usuarios/USUARIO-2/17-tablero-de-cinturones.png) | ![USUARIO-2 ASQ tarea 2](usuarios/USUARIO-2/18-aviso-tablero-de-cinturones.png) |

| «Tu opinión»: SUS | Agradecimiento con su código |
| :---: | :---: |
| ![USUARIO-2 SUS](usuarios/USUARIO-2/19-tu-opinion.png) | ![USUARIO-2 gracias](usuarios/USUARIO-2/20-aviso-dojo.png) |

### Resultados exportados

Los usuarios no usaron el panel de administración, así que esta evidencia no tiene capturas de él. Lo que el administrador descarga con los botones **CSV** e **Informe .md** de la pestaña Evaluación quedó guardado como `resultados.csv`, `informe-generado.md` y `resumen.json`.

---

## 4.2 Resultados de la medición del tiempo y el éxito por tarea y por participante

### Por participante y tarea

| Participante | Tarea | Éxito | Tiempo (s) | Errores | Pantallas recorridas | ASQ (3 ítems) | ASQ prom. (1 = mejor) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| USUARIO-1 | T1 | sí | 8,9 | 0 | P05 › P07 › P09 | 2 · 2 · 3 | 2,33 |
| USUARIO-1 | T2 | sí | 19,4 | 0 | P09 › P05 › P11 › P12 › P11 › P13 | 3 · 2 · 3 | 2,67 |
| USUARIO-2 | T1 | sí | 9,3 | 0 | P05 › P08 › P09 | 2 · 2 · 2 | 2,00 |
| USUARIO-2 | T2 | sí | 14,8 | 0 | P09 › P05 › P11 › P12 › P11 › P13 | 3 · 2 · 5 | 3,33 |

P05 es el Dojo, P07 el combate por mensaje, P08 la llamada, P09 el debrief, P11 Salas, P12 el torneo y P13 el tablero. En T2 los dos pasaron por Salas, entraron al torneo y **volvieron a Salas** (P11 › P12 › P11 › P13) para llegar al tablero.

### Resultados derivados por tarea

| Tarea | n | Éxito (IC 95 % de Wilson) | Tiempo medio (s) | Mediana (s) | Desv. est. (s) | Eficiencia (obj./min) | Errores prom. |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| T1 | 2 | 100 % [34–100] | 9,1 | 9,1 | 0,3 | 6,58 | 0 |
| T2 | 2 | 100 % [34–100] | 17,1 | 17,1 | 3,3 | 3,57 | 0 |

- **Estimación del porcentaje de éxito.** Con 2 de 2, el éxito observado es 100 %, pero el intervalo de Wilson al 95 % es **34–100 %**: con tan pocos casos no se puede descartar que el éxito real sea bajo. Con 5 de 5 el límite inferior sube a 57 %.
- **Confiabilidad (alfa de Cronbach).** ASQ: **0,51** con 4 respuestas (2 usuarios × 2 tareas), por debajo del 0,70 aceptable; el SUS necesita 3 o más casos y con 2 queda «—». Con 3 ítems por tarea y 4 casos, el alfa del ASQ es muy poco estable: no debe usarse para concluir.
- **Tiempos.** Sirven para comparar T1 con T2 entre sí: T2 dura casi el doble que T1 (17,1 s frente a 9,1 s).
- **Comparabilidad de T1.** El combate se sortea: USUARIO-1 recibió un correo y USUARIO-2 una llamada de vishing; los tiempos son parecidos (8,9 s y 9,3 s) pero no del mismo escenario.
- **Éxito.** Una tarea se logra al cumplir su condición de término (T1: llegar al debrief; T2: visitar torneo y tablero). Abandonar con **No puedo** cuenta como no lograda; nadie lo usó.

### Roles asumidos por los miembros del grupo

**Pendiente: lo completa el grupo** con quien cumplió cada función en esta evaluación. Propuesta de reparto:

| Rol | Qué hace | Integrante |
| :--- | :--- | :--- |
| Facilitador | Recibe al participante, entrega el enlace y no ayuda durante las tareas. | Pendiente |
| Observador | Anota dudas, gestos y frases del participante, sin intervenir. | Pendiente |
| Responsable técnico | Verifica el servidor y descarga CSV e informe al final. | Pendiente |

---

## 4.3 Resultados de las mediciones de satisfacción

### Cuestionarios estándar utilizados y fórmulas

| Instrumento | Cuándo | Escala | Cálculo |
| :--- | :--- | :--- | :--- |
| **ASQ** (After-Scenario Questionnaire) | Tras cada tarea | 3 ítems, 1–7, donde **1 = totalmente de acuerdo** (mejor) | Media de los 3 ítems. Satisfacción global = media de las tareas. |
| **SUS** (System Usability Scale) | Al final | 10 ítems, 1–5 (5 = totalmente de acuerdo) | **2,5 × [Σ(ítems impares − 1) + Σ(5 − ítems pares)]**, de 0 a 100. |
| Preguntas adicionales | Al final | 2 ítems, 1–5 | Media de cada una. |

Los ítems del ASQ son: facilidad para completar la tarea, tiempo que tomó y ayuda/mensajes de la app. Los del SUS son los 10 estándar, adaptados al nombre de la app.

### Cálculo del SUS con las respuestas reales

| Usuario | Respuestas (ítems 1 a 10) | Σ impares − 1 | Σ (5 − pares) | SUS |
| :--- | :--- | :--- | :--- | :--- |
| USUARIO-1 | 3, 2, 4, 1, 4, 2, 4, 2, 3, 2 | (3+4+4+4+3) − 5 = 13 | 3+4+3+3+3 = 16 | (13 + 16) × 2,5 = **72,5** |
| USUARIO-2 | 4, 2, 4, 1, 4, 3, 4, 2, 4, 2 | (4+4+4+4+4) − 5 = 15 | 3+4+2+3+3 = 15 | (15 + 15) × 2,5 = **75** |

ASQ global = media de las cuatro medias por tarea (2,33; 2,67; 2,00; 3,33) = **2,58**.

### Resultados y satisfacción general

| Medida | Resultado | Meta | ¿Cumple? |
| :--- | :--- | :--- | :--- |
| SUS (n = 2) | **73,8** (mín 72,5, máx 75) | ≥ 75 | **no**, por 1,2 puntos |
| Utilidad percibida | 4,5/5 (4 y 5) | ≥ 4 | sí |
| Intención de seguir usándola | **3,5/5** (3 y 4) | ≥ 4 | **no** |
| ASQ global | 2,58 de 7 (1 es lo mejor) | menor es mejor | favorable |

**Satisfacción general:** SUS 73,8, «buena» según la escala de la app (≥ 85 excelente, ≥ 73 buena, ≥ 52 aceptable, menor deficiente), pero **por debajo de la meta del proyecto (75)**, y ASQ global 2,58/7. La satisfacción baja en T2 (ASQ 3,00 frente a 2,17 en T1), y la peor respuesta individual es el ítem de ayuda y mensajes de USUARIO-2 en T2 (5): coincide con su queja de no saber dónde estaba el tablero.

---

## 4.4 Resultados de las mediciones de usabilidad (eficacia, eficiencia y satisfacción)

| Dimensión | Indicador | T1 | T2 |
| :--- | :--- | :--- | :--- |
| **Eficacia** | Tasa de éxito = completadas ÷ intentos | 100 % | 100 % |
| **Eficacia** | Errores por intento | 0 | 0 |
| **Eficiencia** | Tiempo medio hasta lograr la tarea | 9,1 s | 17,1 s |
| **Eficiencia** | Objetivos por minuto = media de 60 ÷ segundos (un intento fallido aporta 0) | 6,58 | 3,57 |
| **Eficiencia** | Pantallas en el recorrido registrado | 3 | 6 |
| **Satisfacción** | ASQ de la tarea (1 = mejor) | 2,17 | 3,00 |
| **Satisfacción** | SUS (global) | 73,8 | 73,8 |

- **Eficacia:** las dos tareas se completaron en los dos intentos y el contador de la app no registró errores.
- **Eficiencia:** T2 es la tarea costosa: casi el doble de tiempo y 6 pantallas por la vuelta a Salas. El contador de errores quedó en 0 pese a ese rodeo, así que **no lo captura**; conviene revisar su criterio (recomendación 4).
- **Satisfacción:** ver 4.3.

---

## Hallazgos de usabilidad

| # | Hallazgo | Quién lo vio y evidencia | Gravedad | Estado |
| :--- | :--- | :--- | :--- | :--- |
| H1 | **El tablero de cinturones no se encuentra desde el torneo.** La consigna de T2 dice «mira el tablero de cinturones» sin decir dónde, y la pantalla del torneo solo muestra el marcador en vivo. Hay que volver a Salas. | **Los dos usuarios.** Ambos recorrieron P12 › P11 › P13; comentarios de T2 y finales de ambos; ASQ de ayuda 5 de USUARIO-2 | Alta | Abierto |
| H2 | **Avisos que compiten.** Al subir de cinturón, «¡Nuevo cinturón!» se abre antes que el ASQ y deja el botón **Responder** de la barra detrás del aviso; el usuario no sabe cómo seguir hasta pulsar «Seguir entrenando». | USUARIO-1 (comentario de T1 y final) y su captura `08-aviso-debrief-del-sensei.png` | Media | Abierto |
| H3 | **El combate de T1 se sortea:** un usuario recibe un correo y otro una llamada, así que los tiempos no son comparables caso a caso. | Pantallas: P07 en USUARIO-1, P08 en USUARIO-2 | Baja (para el instrumento) | Documentado: analizar con mediana o fijar el escenario |
| H4 | **El check-in emocional reaparece en el debrief** y no queda claro si es obligatorio. | Solo USUARIO-2 (informe); no se midió si confunde | Baja | Sin corroborar |
| H5 | **La barra de tarea tapaba la app** en el diseño de `main` (`#vista` es una fila flex). | Detectado en la preparación, antes de las sesiones | Alta | **Corregido** (`body.evaluando #vista{flex-direction:column}`) |

No se cuenta como hallazgo de la app la queja de USUARIO-1 sobre la numeración de los elementos: es una limitación de la herramienta con la que maneja el navegador (ver `protocolo-usuarios-simulados.md`). Tampoco se usa la afirmación de USUARIO-2 de haber pulsado «No puedo»: el registro no tiene ese clic (ver `usuarios/USUARIO-2/informe-del-usuario.md`).

---

## 4.5 Conclusiones y recomendaciones detalladas

### Conclusiones

1. **El instrumento funciona con usuarios que no conocen la app.** Dos usuarios, sin ayuda, completaron las dos tareas, respondieron ASQ y SUS y dejaron comentarios útiles; la app midió tiempo, errores, pantallas y cuestionarios y los entregó en CSV, JSON e informe.
2. **El problema principal de usabilidad es H1:** el tablero de cinturones no se descubre desde el torneo. Lo encontraron los dos usuarios por separado, coincide con sus recorridos, con la peor puntuación individual de ASQ y con sus comentarios. T2 resultó casi el doble de lenta y menos satisfactoria que T1.
3. **La satisfacción queda justo por debajo de la meta:** SUS 73,8 (meta 75) y seguir usándola 3,5 (meta 4). Con n = 2 la diferencia no es concluyente, pero H1 y H2 son causas plausibles.
4. **Alcance de la evidencia.**
5. **Cobertura de la rúbrica.** Con los datos de los 2 usuarios quedan cubiertos 4.2 a 4.5 (tiempos, éxito, satisfacción, eficacia/eficiencia, conclusiones). Los roles del grupo y los enlaces a repositorio y videos los aporta el grupo.

### Recomendaciones

**Para el producto (a partir de los hallazgos)**

1. **H1, prioridad alta:** enlazar el tablero de cinturones desde la pantalla del torneo, o decir en la consigna de T2 que está en Salas. Es el cambio que más debería bajar el tiempo y subir el ASQ de T2.
2. **H2, prioridad media:** mostrar «¡Nuevo cinturón!» después del ASQ, o integrarlo en el debrief, para que el usuario responda mientras recuerda la tarea y no se pierda el botón **Responder**.
3. **H4, prioridad baja:** aclarar que el check-in emocional del debrief es opcional.

**Para el instrumento**

4. Revisar el criterio de errores de T2: la vuelta a una pantalla ya visitada (P12 › P11) no sumó errores, y refleja justo el rodeo de H1.
5. Fijar el escenario de T1 en las sesiones, o analizar solo medianas (H3).
6. Con 3 ítems por tarea, interpretar el alfa del ASQ con cautela incluso con más casos; apoyarse en el SUS.

### Limitaciones de esta evaluación

- 2 casos.
- Sin voz: los usuarios no usaron el micrófono ni los comandos de voz.
- Generador de escenarios simulado (banco local), sin IA externa.
- Pantalla de 420 × 880 px en Chromium: no se probó escritorio, tablet ni otros navegadores.
- Los datos de la demo son ficticios (organización `KALLPA`).

### Próximos pasos

Alcance decidido por el grupo: la evaluación se hizo con **2 usuarios** (USUARIO-1 y USUARIO-2); estas cifras son las del informe.

- [x] Ejecutar las sesiones y descargar CSV, informe y JSON (`resultados.csv`, `informe-generado.md`, `resumen.json`).
- [x] Guardar capturas y registro de acciones de cada usuario (`usuarios/`).
- [ ] Asignar los roles del grupo y completar la tabla de 4.2.
- [ ] Agregar el enlace del repositorio y de los videos en 4.1.
- [ ] Corregir H1 y H2 y repetir la prueba con los mismos usuarios para medir la mejora.

---

## Anexo: cómo reproducir esta evaluación

```bash
scripts/levantar-usuarios.sh 2          # servidor con base nueva + 2 navegadores (puertos 9101 y 9102)
# ... recorre la app (instrucciones en protocolo-usuarios-simulados.md) ...
node scripts/exportar-evaluacion.mjs    # baja resultados.csv, informe-generado.md y resumen.json
scripts/levantar-usuarios.sh parar      # cierra todo
```

Si en algún momento se evalúa con personas, no hace falta nada de esto: `make probar` y los enlaces `?eval=P01`. Detalles, variables y formato del CSV: `README.md` de esta carpeta.
