# Reporte de evaluación del producto: CyberDojo v0.5

Estructura de la rúbrica «Reporte de Evaluación del Producto» (5 pts.), secciones 4.1 a 4.5. Las cifras salen de la corrida guiada del 2026-12-09 (`resumen.json`, `resultados.csv`); las capturas están en `capturas/`.

> **Lectura obligatoria antes de citar cifras.** Esta corrida la hizo un **guion de Playwright** con el código de participante `USUARIO-1`. No es una persona y **no cuenta como usuario externo**. Prueba que el instrumento de medición funciona de punta a punta, pero los tiempos y las respuestas de los cuestionarios son los del guion. La rúbrica exige al menos 5 usuarios externos: **ese requisito sigue pendiente** (ver 4.5).

---

## 4.1 Resumen ejecutivo del proceso de evaluación

### Qué se evaluó

CyberDojo es una PWA de concientización en ciberseguridad: el colaborador entrena detectando ataques de ingeniería social (correo, chat, SMS, llamada, presencial) en «combates», con un sensei que explica el resultado, y compite en torneos de equipo. La evaluación mide **qué tan fácil, rápido y agradable es usar la propia app**, no qué tanto aprende la persona (eso lo miden las métricas de entrenamiento del panel de administración).

### Cómo se evaluó

La app evalúa su propia usabilidad. La persona abre un enlace con su código (`?eval=P01`) y solo usa la app: una barra le indica la tarea, la app mide el tiempo, los errores y las pantallas recorridas, y le hace las preguntas en el momento justo. Nadie cronometra ni anota a mano. El detalle técnico está en `docs/12-modo-evaluacion.md`.

| Elemento | Detalle |
| :--- | :--- |
| Tareas | **T1** Completar un combate · **T2** Unirse al torneo de la sala y ver el tablero de cinturones (las mismas del Lab13). |
| Medidas objetivas | Éxito, tiempo, errores (pantallas fuera del camino esperado y acción incorrecta en T1) y recorrido de pantallas. |
| Medidas subjetivas | **ASQ** tras cada tarea (3 ítems, 1–7), **SUS** al final (10 ítems, 1–5) y 2 preguntas adicionales (utilidad y seguir usándola, 1–5). |
| Privacidad | Solo se guarda el código del participante, nunca correo ni nombre. Aviso de consentimiento al inicio. |
| Entorno de la corrida | Chromium con ventana de 420 × 880 px (formato celular), tema oscuro, servidor local con base temporal nueva y generador de escenarios en modo simulado (sin IA externa). |

### Resultado en una mirada

| Indicador | Resultado de la corrida | Meta | Lectura |
| :--- | :--- | :--- | :--- |
| Participantes | 1 simulado, 0 externos | ≥ 5 usuarios externos | **No cumple** |
| Éxito T1 · T2 | 100 % · 100 % | — | Intervalo de Wilson 21–100 % por n = 1: no concluyente |
| Tiempo T1 · T2 | 2,2 s · 8,3 s | — | Tiempos de un guion, no humanos |
| Errores por intento | 0 · 0 | — | — |
| SUS | 80 («buena») | ≥ 75 | Cumple, pero con n = 1 |
| Utilidad · Seguir usándola | 5/5 · 4/5 | ≥ 4 | Cumple, pero con n = 1 |

### Enlaces

- Repositorio del proyecto: **Pendiente** (lo aporta el grupo).
- Videos de las sesiones: **Pendiente** (no hubo sesiones con personas todavía).

---

## Recorrido paso a paso (evidencia)

Cada imagen es una captura real del guion. El combate de la tarea 1 se sortea: puede ser un correo, una llamada de vishing o una situación presencial; la captura muestra el que salió en esta corrida.

### 1. Inicio, ingreso y consentimiento

| Bienvenida con `?eval=USUARIO-1` | Ingreso con el usuario demo | Check-in emocional del primer Dojo del día |
| :---: | :---: | :---: |
| <img src="capturas/01-bienvenida.png" width="230"> | <img src="capturas/02-ingreso.png" width="230"> | <img src="capturas/03-dojo-checkin.png" width="230"> |

La persona ve la bienvenida normal de la app: el parámetro `?eval` no se muestra. El check-in emocional es del producto, no de la evaluación; se puede saltar.

| Consentimiento de la evaluación |
| :---: |
| <img src="capturas/04-consentimiento.png" width="260"> |

El aviso explica que no es un examen, qué se mide, que solo se guarda el código y que, si usa el micrófono, Chrome procesa el audio con su servicio de reconocimiento de voz (CyberDojo no lo guarda). Ofrece **«No quiero participar»**, que apaga el modo y no guarda nada.

### 2. Tarea 1: completar un combate

| Barra de la tarea con **Empezar** | Tarea en curso (botón **No puedo**) | Combate (ejemplo sorteado) |
| :---: | :---: | :---: |
| <img src="capturas/05-dojo-tarea1-lista.png" width="230"> | <img src="capturas/06-tarea1-en-curso.png" width="230"> | <img src="capturas/07-combate.png" width="230"> |

El cronómetro arranca al pulsar **Empezar**. La barra permanece fija con la consigna; el botón **No puedo** permite abandonar sin pasar vergüenza (cuenta como tarea no lograda y se hacen las mismas preguntas).

| Debrief del sensei: la tarea termina aquí | Aviso «¡Nuevo cinturón!» (compite con el ASQ) | ASQ de la tarea 1 |
| :---: | :---: | :---: |
| <img src="capturas/08-debrief.png" width="230"> | <img src="capturas/09-aviso-nuevo-cinturon.png" width="230"> | <img src="capturas/10-asq-t1.png" width="230"> |

| ASQ respondido, con comentario |
| :---: |
| <img src="capturas/11-asq-t1-respondido.png" width="260"> |

Al llegar al debrief (P09) la tarea se da por terminada y se abre el ASQ. Si el combate sube de cinturón, el aviso «¡Nuevo cinturón!» pasa primero y el ASQ queda disponible con el botón **Responder** de la barra (hallazgo H1).

### 3. Tarea 2: unirse al torneo y ver el tablero

| Barra de la tarea 2 | Tarea 2 en curso | Pantalla de Salas |
| :---: | :---: | :---: |
| <img src="capturas/12-dojo-tarea2-lista.png" width="230"> | <img src="capturas/13-tarea2-en-curso.png" width="230"> | <img src="capturas/15-salas.png" width="230"> |

| Torneo en vivo (P12) | Vuelta a Salas | Tablero y ASQ de la tarea 2 |
| :---: | :---: | :---: |
| <img src="capturas/16-torneo.png" width="230"> | <img src="capturas/17-salas-tras-torneo.png" width="230"> | <img src="capturas/18-tablero.png" width="230"> |

T2 termina cuando la persona visitó el torneo (P12) y el tablero de cinturones (P13). En la última captura el ASQ ya se abrió encima del tablero, que es el comportamiento esperado al terminar.

| Dojo tras el debrief (hay que volver para ir a Salas) | ASQ de la tarea 2 | ASQ de la tarea 2 respondido |
| :---: | :---: | :---: |
| <img src="capturas/14-dojo-con-tarea2.png" width="230"> | <img src="capturas/19-asq-t2.png" width="230"> | <img src="capturas/20-asq-t2-respondido.png" width="230"> |

### 4. Cuestionario final (SUS)

| «Tu opinión»: SUS de 10 preguntas | SUS y preguntas adicionales respondidas | Agradecimiento |
| :---: | :---: | :---: |
| <img src="capturas/22-sus-inicio.png" width="230"> | <img src="capturas/23-sus-respondido.png" width="230"> | <img src="capturas/24-gracias.png" width="230"> |

Tras la tarea 2 (captura `21-tras-asq-t2.png`) la barra invita a la «última parte». El SUS y las 2 preguntas adicionales son obligatorios salvo el comentario.

### 5. Vista del administrador

| Ingreso del responsable de TI | Métricas de entrenamiento (ya existían) | Pestaña **Evaluación** |
| :---: | :---: | :---: |
| <img src="capturas/25-login-admin.png" width="230"> | <img src="capturas/26-admin-metricas.png" width="230"> | <img src="capturas/27-admin-evaluacion.png" width="230"> |

| Calidad de los datos y botones **CSV** e **Informe .md** |
| :---: |
| <img src="capturas/28-admin-evaluacion-final.png" width="260"> |

El administrador ve el resumen sin salir de la app, con la muestra frente al mínimo de 5 en rojo y el alfa de Cronbach, y descarga el CSV (`resultados.csv`) y el informe generado (`informe-generado.md`).

---

## 4.2 Resultados de la medición del tiempo y el éxito por tarea y por participante

### Por participante y tarea

| Participante | Tarea | Éxito | Tiempo (s) | Errores | ASQ prom. (1 = mejor) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| USUARIO-1 | T1 | sí | 2,2 | 0 | 2,00 |
| USUARIO-1 | T2 | sí | 8,3 | 0 | 2,33 |

### Resultados derivados por tarea

| Tarea | n | Éxito (IC 95 % de Wilson) | Tiempo medio (s) | Mediana (s) | Desv. est. (s) | Eficiencia (obj./min) | Errores prom. |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| T1 | 1 | 100 % [21–100] | 2,2 | 2,2 | — | 26,87 | 0 |
| T2 | 1 | 100 % [21–100] | 8,3 | 8,3 | — | 7,22 | 0 |

- **Estimación del porcentaje de éxito.** Con 1 caso exitoso, el éxito observado es 100 %, pero el intervalo de Wilson al 95 % es **21–100 %**: con un solo intento no se puede descartar que el éxito real sea bajo. Con 5 participantes exitosos el límite inferior sube a 57 %; con 10, a 72 %. Por eso la rúbrica pide muestra, y por eso la app calcula el intervalo en vez de mostrar solo el porcentaje.
- **Dispersión.** La desviación estándar necesita 2 o más casos; con 1 queda «—». Se recomienda reportar **mediana** además de media, porque el combate de T1 se sortea (correo, llamada o presencial) y los tiempos no son comparables caso a caso.
- **Confiabilidad.** Alfa de Cronbach: SUS «—» (n = 1) y ASQ «—» (n = 2 respuestas). La app lo calcula desde 3 casos porque con menos el valor no dice nada. Criterio de aceptación: ≥ 0,70. Con solo 3 ítems por tarea, el ASQ es poco estable aun con 5 personas: interpretarlo con cautela y apoyarse en el SUS.
- **Éxito.** Una tarea se logra al cumplir su condición de término (T1: llegar al debrief; T2: visitar torneo y tablero). Abandonar con **No puedo** cuenta como no lograda.

### Roles asumidos por los miembros del grupo

**Pendiente: lo completa el grupo.** Propuesta de reparto para las sesiones con personas:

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

Los ítems del ASQ son: facilidad para completar la tarea, tiempo que tomó y ayuda/mensajes de la app. Los del SUS son los 10 estándar, adaptados al nombre de la app (ver `capturas/22-sus-inicio.png`).

### Ejemplo de cálculo con los datos de la corrida

Respuestas SUS: 4, 2, 4, 2, 5, 1, 4, 2, 4, 2.

- Ítems impares (1, 3, 5, 7, 9) = 4, 4, 5, 4, 4 → restar 1 → 3 + 3 + 4 + 3 + 3 = **16**.
- Ítems pares (2, 4, 6, 8, 10) = 2, 2, 1, 2, 2 → 5 menos el valor → 3 + 3 + 4 + 3 + 3 = **16**.
- (16 + 16) × 2,5 = **80**.

ASQ: T1 = (2 + 2 + 2) / 3 = 2,00 · T2 = (2 + 3 + 2) / 3 = 2,33 · global = 2,17.

### Resultados y satisfacción general

| Medida | Resultado | Meta | ¿Cumple? |
| :--- | :--- | :--- | :--- |
| SUS (n = 1) | 80 (mín 80, máx 80) | ≥ 75 | sí |
| Utilidad percibida | 5/5 | ≥ 4 | sí |
| Intención de seguir usándola | 4/5 | ≥ 4 | sí |
| ASQ global | 2,17 de 7 (1 es lo mejor) | menor es mejor | favorable |

**Satisfacción general:** SUS 80, «buena» según la escala de la app (≥ 85 excelente, ≥ 73 buena, ≥ 52 aceptable, menor deficiente), con ASQ global 2,17/7. Es una cifra de un guion que contestó siempre en la zona favorable; no representa la satisfacción de usuarios reales.

---

## 4.4 Resultados de las mediciones de usabilidad (eficacia, eficiencia y satisfacción)

| Dimensión | Indicador | T1 | T2 |
| :--- | :--- | :--- | :--- |
| **Eficacia** | Tasa de éxito = completadas ÷ intentos | 100 % | 100 % |
| **Eficacia** | Errores por intento | 0 | 0 |
| **Eficiencia** | Tiempo medio hasta lograr la tarea | 2,2 s | 8,3 s |
| **Eficiencia** | Objetivos por minuto = 60 ÷ segundos (un intento fallido aporta 0) | 26,87 | 7,22 |
| **Satisfacción** | ASQ de la tarea (1 = mejor) | 2,00 | 2,33 |
| **Satisfacción** | SUS (global) | 80 | 80 |

- **Eficacia:** todas las tareas se completaron sin errores, lo que confirma que el camino esperado es alcanzable desde el Dojo en la versión actual.
- **Eficiencia:** T2 tarda más porque recorre más pantallas (Salas, torneo, Salas, tablero). Los tiempos del guion no sirven como referencia absoluta; con personas se compararán medianas.
- **Satisfacción:** ver 4.3.

---

## Hallazgos de usabilidad del proceso

| # | Hallazgo | Evidencia | Gravedad | Estado |
| :--- | :--- | :--- | :--- | :--- |
| H1 | **Avisos que compiten.** Al subir de cinturón, «¡Nuevo cinturón!» se abre antes que el ASQ: la persona ve primero algo ajeno a la tarea y debe pulsar **Responder** en la barra. | `09-aviso-nuevo-cinturon.png` | Media | Abierto |
| H2 | **La barra de tarea tapaba la app** en el diseño de `main` (`#vista` es una fila flex). | Detectado por el guion: el clic en «Empezar combate» quedaba bloqueado | Alta | **Corregido** (`body.evaluando #vista{flex-direction:column}`) |
| H3 | **El combate es aleatorio.** El mismo botón puede dar un correo, una llamada o una situación presencial; los tiempos de T1 no son comparables caso a caso. | `07-combate.png` | Baja (para el instrumento) | Documentado: analizar con mediana |
| H4 | **Tras el debrief no hay menú inferior.** Para ir a Salas (T2) hay que pulsar antes **Volver al dojo**; un participante nuevo puede dudar. | `14-dojo-con-tarea2.png` | Baja | Abierto |
| H5 | **El ASQ se abre solo sobre el tablero** (1,5 s después de llegar). Es esperable, pero oculta el tablero que la tarea pedía mirar. | `18-tablero.png` | Baja | Abierto |

---

## 4.5 Conclusiones y recomendaciones detalladas

### Conclusiones

1. **El instrumento funciona.** La app guía las dos tareas, mide tiempo, errores y pantallas, aplica ASQ y SUS, guarda los datos con el código anónimo y los entrega en CSV, JSON e informe, sin que nadie cronometre ni anote a mano. La corrida pasó los 19 pasos sin errores de JavaScript y las 43 pruebas automáticas.
2. **Aún no hay evidencia de usabilidad con personas.** El único participante es un guion; el requisito de 5 usuarios externos **no se cumple**. Cualquier afirmación del tipo «el SUS fue 80» debe leerse como «el instrumento calcula correctamente un SUS de 80», no como satisfacción real.
3. **Los hallazgos H1 a H5 son de diseño, no del instrumento**, y se detectaron sin personas: H2 impedía la prueba y ya se corrigió; H1, H4 y H5 conviene revisarlos antes de las sesiones reales.
4. **Cobertura de la rúbrica.** 4.1 a 4.4 quedan cubiertos por la app (resumen, tabla por participante y tarea, intervalo de éxito, eficiencia, confiabilidad, ASQ, SUS, satisfacción general). 4.5 y los datos del grupo (enlaces, roles, conclusiones finales) dependen de las sesiones reales.

### Recomendaciones

**Para completar la evaluación (prioridad alta)**

1. Reclutar **al menos 5 personas externas al grupo**, de preferencia con perfiles distintos (por ejemplo, contabilidad, desarrollo, recepción, que son los roles de la app). Un enlace por persona: `?eval=P01` a `?eval=P05`.
2. Hacer las sesiones con un facilitador y un observador (tabla de roles en 4.2) y, si se graban, tener el consentimiento correspondiente; el aviso de la app cubre el uso de datos, no la grabación de video.
3. Al terminar, descargar **CSV e informe .md** desde el panel (pestaña Evaluación) y pegar sus tablas en el reporte final; el informe generado ya trae las secciones 4.1 a 4.5.
4. Con 5 o más personas, reportar **mediana y desviación** de tiempos, el **intervalo de Wilson** del éxito y el **alfa** del SUS (aceptable ≥ 0,70).

**Para el producto (prioridad media, a partir de los hallazgos)**

5. **H1:** mostrar «¡Nuevo cinturón!» después del ASQ, o integrarlo en el debrief, para que la persona responda la encuesta mientras recuerda la tarea.
6. **H4:** añadir un acceso directo a Salas en el debrief, o conservar el menú inferior en esa pantalla.
7. **H5:** abrir el ASQ como panel inferior que deje ver el tablero, o esperar a que la persona lo cierre.

**Para el instrumento (prioridad baja)**

8. Fijar el escenario de T1 en las sesiones (mismo combate para todos) si se quiere comparar tiempos entre personas, o analizar solo medianas (H3).
9. Con muestras de 5 a 10 personas, interpretar el alfa del ASQ con cautela por tener solo 3 ítems.

### Limitaciones de esta corrida

- Un solo participante simulado; respuestas y tiempos de un guion.
- Generador de escenarios en modo simulado (banco local), sin IA externa.
- Pantalla de 420 × 880 px en Chromium: no se probó escritorio, tablet ni otros navegadores en esta corrida.
- Los datos de la demo son ficticios (usuario `rosa.quispe@kallpa.test`, organización `KALLPA`).

### Próximos pasos

- [ ] Reclutar y agendar 5 participantes externos.
- [ ] Asignar los roles del grupo y completar la tabla de 4.2.
- [ ] Ejecutar las sesiones y descargar CSV e informe.
- [ ] Reemplazar las cifras de este documento por las de las personas reales y redactar las conclusiones finales.
- [ ] Agregar los enlaces a repositorio y videos en 4.1.

---

## Anexo: cómo reproducir esta corrida

```bash
make corrida                 # sin ventana
make corrida HEADED=1        # con ventana visible
```

Regenera `capturas/`, `resultados.csv`, `informe-generado.md` y `resumen.json`. Los tiempos cambian unas décimas entre corridas, y el combate de T1 puede ser otro por el sorteo. Detalles, variables y formato del CSV: `README.md` de esta carpeta.
