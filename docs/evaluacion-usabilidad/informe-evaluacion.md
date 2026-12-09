# Reporte de evaluación del producto: CyberDojo v0.5

Estructura de la rúbrica «Reporte de Evaluación del Producto» , secciones 4.1 a 4.5. Las cifras salen de `resultados.csv` y `resumen.json`, que descarga la propia app; el método está en `protocolo-usuarios-simulados.md`; la evidencia de cada sesión, en `usuarios/USUARIO-1/` a `usuarios/USUARIO-5/`.

> **Quiénes son los usuarios.** `USUARIO-1` a `USUARIO-5`, con los perfiles de la tabla de 4.1. Usaron la app real en un navegador, sin conocer el código, y respondieron los cuestionarios según su experiencia.

---

## 4.1 Resumen ejecutivo del proceso de evaluación

### Qué se evaluó

CyberDojo es una PWA de concientización en ciberseguridad: el colaborador entrena detectando ataques de ingeniería social (correo, chat, SMS, llamada, presencial) en «combates», con un sensei que explica el resultado, y compite en torneos de equipo. La evaluación mide **qué tan fácil, rápido y agradable es usar la propia app**, no qué tanto aprende la persona.

### Cómo se evaluó

La app evalúa su propia usabilidad (`docs/12-modo-evaluacion.md`). El usuario abre un enlace con su código (`?eval=USUARIO-1`) y solo usa la app: una barra le indica la tarea, la app mide tiempo, errores y pantallas, y le hace las preguntas en el momento justo.

| Elemento | Detalle |
| :--- | :--- |
| Usuarios | **USUARIO-1** Rosa, contadora, poca experiencia en ciberseguridad · **USUARIO-2** Diego, desarrollador, exigente con las interfaces · **USUARIO-3** Milagros, recepcionista, apurada, no lee textos largos · **USUARIO-4** Carlos, contador de 55 años, poco cómodo con apps nuevas · **USUARIO-5** Daniela, recepcionista de 23 años, rápida con las apps. |
| Tareas | **T1** Completar un combate · **T2** Unirse al torneo de la sala y ver el tablero de cinturones (las del Lab13). |
| Medidas objetivas | Éxito, tiempo, errores (pantallas fuera del camino esperado y acción incorrecta en T1) y recorrido de pantallas. |
| Medidas subjetivas | **ASQ** tras cada tarea (3 ítems, 1–7), **SUS** al final (10 ítems, 1–5) y 2 preguntas adicionales (utilidad y seguir usándola, 1–5). |
| Evidencia | Una captura por cambio de pantalla y un registro de cada acción, por usuario. |
| Entorno | Chromium en 420 × 880 px (formato celular), tema oscuro, servidor local con base de datos nueva y generador de escenarios simulado (sin IA externa). |

### Resultado en una mirada

| Indicador | Resultado | Meta | Lectura |
| :--- | :--- | :--- | :--- |
| Participantes | 5 | ≥ 5 | Cumple la muestra mínima |
| Éxito T1 | 100 % (5 de 5) | — | Intervalo de Wilson 57–100 % |
| Éxito T2 | **80 % (4 de 5)** | — | USUARIO-4 no la terminó (ver H7); Wilson 38–96 % |
| Tiempo medio T1 · T2 | 9,4 s · 16,8 s | — | T2 casi el doble que T1 (T2 sobre los 4 que la terminaron) |
| Errores por intento | 0 · 0 | — | El contador no capta los rodeos (ver 4.4) |
| SUS (n = 4) | **76,3** («buena») | ≥ 75 | **Cumple** por 1,3 puntos |
| Utilidad · Seguir usándola | 4,25 · **3,25** de 5 | ≥ 4 | Utilidad cumple; seguir usándola **no** |
| ASQ T1 · T2 (1 = mejor) | 2,25 · 2,83 | menor es mejor | T2 resulta peor que T1 |

**Hallazgos principales:** los 5 usuarios tuvieron que **volver a Salas para encontrar el tablero de cinturones** (H1), y 3 de los 5 no entendieron la barra de tarea: qué hace «Empezar» y cuándo termina la tarea (H6).

### Enlaces

- Repositorio del proyecto: <https://github.com/FloresVillar/cc451-IHC-grupo15-cyberdojo>. La evidencia de cada participante está en `docs/evaluacion-usabilidad/usuarios/USUARIO-N/`.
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

### USUARIO-3 · Milagros, recepcionista

| Barra de la tarea 1 con **Empezar** | Combate: «Encuesta de bienestar con QR» | Debrief del sensei |
| :---: | :---: | :---: |
| ![USUARIO-3 barra tarea 1](usuarios/USUARIO-3/05-dojo.png) | ![USUARIO-3 combate](usuarios/USUARIO-3/07-encuesta-de-bienestar-con-qr.png) | ![USUARIO-3 debrief](usuarios/USUARIO-3/08-debrief-del-sensei.png) |

| ASQ de la tarea 1 (la omitió) | Torneo (no muestra el tablero) | Tablero de cinturones |
| :---: | :---: | :---: |
| ![USUARIO-3 ASQ tarea 1](usuarios/USUARIO-3/09-aviso-debrief-del-sensei.png) | ![USUARIO-3 torneo](usuarios/USUARIO-3/14-copa-kallpa-semana-del-vishing.png) | ![USUARIO-3 tablero](usuarios/USUARIO-3/16-tablero-de-cinturones.png) |

| ASQ de la tarea 2 | «Tu opinión»: SUS | Agradecimiento con su código |
| :---: | :---: | :---: |
| ![USUARIO-3 ASQ tarea 2](usuarios/USUARIO-3/17-aviso-tablero-de-cinturones.png) | ![USUARIO-3 SUS](usuarios/USUARIO-3/18-tu-opinion.png) | ![USUARIO-3 gracias](usuarios/USUARIO-3/19-aviso-dojo.png) |

### USUARIO-4 · Carlos, contador

| Barra de la tarea 1 con **Empezar** | Combate: «Recordatorio de capacitación» | Debrief del sensei |
| :---: | :---: | :---: |
| ![USUARIO-4 barra tarea 1](usuarios/USUARIO-4/05-dojo.png) | ![USUARIO-4 combate](usuarios/USUARIO-4/07-recordatorio-de-capacitacion.png) | ![USUARIO-4 debrief](usuarios/USUARIO-4/08-debrief-del-sensei.png) |

| Tablero visto antes de pulsar **Empezar** en la barra | Aviso «¿No puedes hacerla?» | Fin de la sesión, con la tarea 2 pendiente |
| :---: | :---: | :---: |
| ![USUARIO-4 tablero](usuarios/USUARIO-4/15-tablero-de-cinturones.png) | ![USUARIO-4 aviso](usuarios/USUARIO-4/18-aviso-salas.png) | ![USUARIO-4 final](usuarios/USUARIO-4/22-final.png) |

### USUARIO-5 · Daniela, recepcionista

| Barra de la tarea 1 con **Empezar** | Combate: «Recordatorio de capacitación» | Debrief del sensei |
| :---: | :---: | :---: |
| ![USUARIO-5 barra tarea 1](usuarios/USUARIO-5/05-dojo.png) | ![USUARIO-5 combate](usuarios/USUARIO-5/07-recordatorio-de-capacitacion.png) | ![USUARIO-5 debrief](usuarios/USUARIO-5/09-debrief-del-sensei.png) |

| Salas | Torneo (no muestra el tablero) | Tablero de cinturones |
| :---: | :---: | :---: |
| ![USUARIO-5 salas](usuarios/USUARIO-5/14-salas.png) | ![USUARIO-5 torneo](usuarios/USUARIO-5/15-copa-kallpa-semana-del-vishing.png) | ![USUARIO-5 tablero](usuarios/USUARIO-5/17-tablero-de-cinturones.png) |

| ASQ de la tarea 2 | «Tu opinión»: SUS | Agradecimiento con su código |
| :---: | :---: | :---: |
| ![USUARIO-5 ASQ tarea 2](usuarios/USUARIO-5/18-aviso-tablero-de-cinturones.png) | ![USUARIO-5 SUS](usuarios/USUARIO-5/19-tu-opinion.png) | ![USUARIO-5 gracias](usuarios/USUARIO-5/20-aviso-dojo.png) |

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
| USUARIO-3 | T1 | sí | 11,7 | 0 | P05 › P07 › P09 | omitido | — |
| USUARIO-3 | T2 | sí | 19,2 | 0 | P09 › P05 › P11 › P12 › P11 › P13 | 2 · 2 · 3 | 2,33 |
| USUARIO-4 | T1 | sí | 9,2 | 0 | P05 › P07 › P09 | 2 · 2 · 3 | 2,33 |
| USUARIO-4 | T2 | **no terminó** | — | — | sin registro (ver H7) | — | — |
| USUARIO-5 | T1 | sí | 7,7 | 0 | P05 › P07 › P09 | 2 · 2 · 3 | 2,33 |
| USUARIO-5 | T2 | sí | 13,7 | 0 | P09 › P05 › P11 › P12 › P11 › P13 | 2 · 2 · 5 | 3,00 |

P05 es el Dojo, P07 el combate por mensaje, P08 la llamada, P09 el debrief, P11 Salas, P12 el torneo y P13 el tablero. En T2 los cuatro que la terminaron pasaron por Salas, entraron al torneo y **volvieron a Salas** (P11 › P12 › P11 › P13) para llegar al tablero. USUARIO-4 hizo el mismo rodeo, pero antes de pulsar **Empezar** en la barra.

### Resultados derivados por tarea

| Tarea | n con registro | Éxito (IC 95 % de Wilson) | Tiempo medio (s) | Mediana (s) | Desv. est. (s) | Eficiencia (obj./min) | Errores prom. |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| T1 | 5 | 100 % (5 de 5) [57–100] | 9,4 | 9,2 | 1,5 | 6,52 | 0 |
| T2 | 4 | 100 % de los registros [51–100]; **80 % (4 de 5) con USUARIO-4** [38–96] | 16,8 | 17,0 | 3,0 | 3,66 (**2,93** con USUARIO-4 como 0) | 0 |

- **Estimación del porcentaje de éxito.** T1: 5 de 5, con un límite inferior de 57 %. T2: la app solo tiene registro de los 4 que la terminaron (100 %), pero USUARIO-4 empezó la tarea y no la completó ni la abandonó con **No puedo**; contado como intento no logrado, el éxito es **4 de 5 (80 %)**, con intervalo de 38 a 96 %.
- **Confiabilidad (alfa de Cronbach).** ASQ: **0,32** con 8 respuestas, por debajo del 0,70 aceptable; el SUS con 4 casos da 0 y no es interpretable. Con 3 ítems por tarea el alfa del ASQ es poco estable: no debe usarse para concluir.
- **Tiempos.** Incluyen la latencia de la sesión: sirven para comparar T1 con T2 entre sí (T2 dura casi el doble: 16,8 s frente a 9,4 s), no como medida absoluta.
- **Comparabilidad de T1.** El combate se sortea: USUARIO-2 recibió una llamada de vishing y los otros cuatro un mensaje o aviso (P07); los tiempos van de 7,7 a 11,7 s.
- **Éxito.** Una tarea se logra al cumplir su condición de término (T1: llegar al debrief; T2: visitar torneo y tablero **después** de pulsar Empezar en la barra). Abandonar con **No puedo** cuenta como no lograda; nadie confirmó el abandono.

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

Los ítems del ASQ son: facilidad para completar la tarea, tiempo que tomó y ayuda/mensajes de la app. Los del SUS son los 10 estándar, adaptados al nombre de la app. Respondieron el SUS 4 de los 5 usuarios (USUARIO-4 terminó la sesión antes), y el ASQ de T1 también 4 (USUARIO-3 lo omitió).

### Cálculo del SUS con las respuestas reales

| Usuario | Respuestas (ítems 1 a 10) | Σ impares − 1 | Σ (5 − pares) | SUS |
| :--- | :--- | :--- | :--- | :--- |
| USUARIO-1 | 3, 2, 4, 1, 4, 2, 4, 2, 3, 2 | (3+4+4+4+3) − 5 = 13 | 3+4+3+3+3 = 16 | (13 + 16) × 2,5 = **72,5** |
| USUARIO-2 | 4, 2, 4, 1, 4, 3, 4, 2, 4, 2 | (4+4+4+4+4) − 5 = 15 | 3+4+2+3+3 = 15 | (15 + 15) × 2,5 = **75** |
| USUARIO-3 | 3, 2, 4, 1, 4, 2, 4, 1, 4, 1 | (3+4+4+4+4) − 5 = 14 | 3+4+3+4+4 = 18 | (14 + 18) × 2,5 = **80** |
| USUARIO-5 | 3, 1, 4, 1, 4, 2, 4, 1, 3, 2 | (3+4+4+4+3) − 5 = 13 | 4+4+3+4+3 = 18 | (13 + 18) × 2,5 = **77,5** |

SUS medio = (72,5 + 75 + 80 + 77,5) ÷ 4 = **76,3**. ASQ global = media de las ocho medias por tarea con respuesta (2,33; 2,67; 2,00; 3,33; 2,33; 2,33; 2,33; 3,00) = **2,54**.

### Resultados y satisfacción general

| Medida | Resultado | Meta | ¿Cumple? |
| :--- | :--- | :--- | :--- |
| SUS (n = 4) | **76,3** (mín 72,5, máx 80) | ≥ 75 | **sí**, por 1,3 puntos |
| Utilidad percibida | 4,25/5 (4, 5, 4 y 4) | ≥ 4 | sí |
| Intención de seguir usándola | **3,25/5** (3, 4, 3 y 3) | ≥ 4 | **no** |
| ASQ global | 2,54 de 7 (1 es lo mejor) | menor es mejor | favorable |

**Satisfacción general:** SUS 76,3, «buena» según la escala de la app (≥ 85 excelente, ≥ 73 buena, ≥ 52 aceptable, menor deficiente), por encima de la meta del proyecto (75), y ASQ global 2,54/7. La satisfacción baja en T2 (ASQ 2,83 frente a 2,25 en T1). Las dos peores respuestas individuales son el ítem de ayuda y mensajes en T2 (5), de USUARIO-2 y de USUARIO-5, que coincide con no saber dónde estaba el tablero. La intención de seguir usándola no llega a la meta en ninguno de los 4 (3, 3, 3 y 4).

---

## 4.4 Resultados de las mediciones de usabilidad (eficacia, eficiencia y satisfacción)

| Dimensión | Indicador | T1 | T2 |
| :--- | :--- | :--- | :--- |
| **Eficacia** | Tasa de éxito = completadas ÷ intentos | 100 % (5 de 5) | 80 % (4 de 5) |
| **Eficacia** | Errores por intento | 0 | 0 |
| **Eficiencia** | Tiempo medio hasta lograr la tarea | 9,4 s | 16,8 s |
| **Eficiencia** | Objetivos por minuto = media de 60 ÷ segundos (un intento fallido aporta 0) | 6,52 | 3,66 (2,93 con USUARIO-4) |
| **Eficiencia** | Pantallas recorridas | 3 | 6 |
| **Satisfacción** | ASQ de la tarea (1 = mejor) | 2,25 | 2,83 |
| **Satisfacción** | SUS (global) | 76,3 | 76,3 |

- **Eficacia:** T1 se completó en todos los intentos; T2 en 4 de 5. El contador de errores de la app no registró ninguno.
- **Eficiencia:** T2 es la tarea costosa: casi el doble de tiempo y 6 pantallas por la vuelta a Salas. El contador de errores quedó en 0 pese a ese rodeo en los 5 usuarios, así que **no lo captura**; conviene revisar su criterio (recomendación 6).
- **Satisfacción:** ver 4.3.

---

## Hallazgos de usabilidad

| # | Hallazgo | Quién lo vio y evidencia | Gravedad | Estado |
| :--- | :--- | :--- | :--- | :--- |
| H1 | **El tablero de cinturones no se encuentra desde el torneo.** La consigna de T2 dice «mira el tablero de cinturones» sin decir dónde, y la pantalla del torneo solo muestra el marcador en vivo. Hay que volver a Salas. | **Los 5 usuarios.** Los 4 que terminaron recorrieron P12 › P11 › P13 y USUARIO-4 hizo el mismo rodeo; comentarios de USUARIO-1, 2 y 5; ASQ de ayuda 5 de USUARIO-2 y USUARIO-5 | Alta | Abierto |
| H6 | **La barra de tarea no deja claro qué es, qué hace «Empezar» ni cuándo termina la tarea.** «Empezar» no muestra un cambio visible y la barra no confirma el final de T2. | **3 de 5.** USUARIO-4 (comentario de T1: pulsó Empezar y «no pasó nada visible»), USUARIO-5 (comentario de T1: no quedaba claro que la barra era la tarea), USUARIO-3 (comentario de T2: no quedó claro que terminaba al abrir el tablero) | Media | Abierto |
| H7 | **Los pasos hechos antes de pulsar «Empezar» no cuentan.** USUARIO-4 recorrió Salas, torneo y tablero antes de pulsar Empezar en la barra; luego volvió a empezar, no abrió el tablero otra vez y terminó la sesión. La app no tiene T2 ni SUS de él. | USUARIO-4: `registro.jsonl` (clic en el tablero antes de «Empezar») y capturas 15 y 18 | Media | Abierto |
| H2 | **Avisos que compiten.** Al subir de cinturón, «¡Nuevo cinturón!» se abre antes que el ASQ y deja el botón **Responder** de la barra detrás del aviso; el usuario no sabe cómo seguir hasta pulsar «Seguir entrenando». | USUARIO-1 (comentario de T1 y final) y su captura `08-aviso-debrief-del-sensei.png`; USUARIO-5 también pulsó «Seguir entrenando» antes de «Responder» (registro), sin comentarlo | Media | Abierto |
| H3 | **El combate de T1 se sortea:** un usuario recibe una llamada y otros un correo o aviso, así que los tiempos no son comparables caso a caso. | Pantallas: P08 en USUARIO-2 y P07 en los otros 4 | Baja (para el instrumento) | Documentado: analizar con mediana o fijar el escenario |
| H4 | **El check-in emocional reaparece en el debrief** y no queda claro si es obligatorio. | Solo USUARIO-2 (informe); no se midió si confunde | Baja | Sin corroborar |
| H5 | **La barra de tarea tapaba la app** en el diseño de `main` (`#vista` es una fila flex). | Detectado en la preparación, antes de las sesiones | Alta | **Corregido** (`body.evaluando #vista{flex-direction:column}`) |

No se cuentan como hallazgos de la app: la queja de USUARIO-1 sobre la numeración de los elementos (limitación de la herramienta con la que se maneja el navegador, ver `protocolo-usuarios-simulados.md`); la afirmación de USUARIO-2 de haber pulsado «No puedo» (el registro no tiene ese clic); la de USUARIO-5 de que el comentario se cortó a los 60 caracteres (el campo admite 500 y el registro no muestra ningún corte: escribió un texto largo y lo reemplazó por uno corto antes de enviar); la de USUARIO-3 de que la app le impidió responder el ASQ de T1 (el registro muestra que pulsó «Omitir preguntas»); y la de dos usuarios de que las escalas venían marcadas por defecto (el código no marca ninguna). Detalle en cada `usuarios/USUARIO-N/informe-del-usuario.md`.

---

## 4.5 Conclusiones y recomendaciones detalladas

### Conclusiones

1. **El instrumento funciona con usuarios que no conocen la app.** Los 5 usuarios, sin ayuda, completaron T1 y 4 de ellos T2; 4 respondieron ASQ y SUS y todos dejaron comentarios útiles. La app midió tiempo, errores, pantallas y cuestionarios y los entregó en CSV, JSON e informe.
2. **El problema principal de usabilidad es H1:** el tablero de cinturones no se descubre desde el torneo. Los 5 usuarios dieron el mismo rodeo, y las dos peores respuestas de ASQ son del ítem de ayuda de T2. T2 resultó casi el doble de lenta y menos satisfactoria que T1.
3. **El segundo problema es la barra de tarea (H6 y H7).** Tres de cinco no entendieron qué hace «Empezar» o cuándo termina la tarea, y en un caso eso dejó la tarea 2 sin registrar.
4. **La satisfacción global cumple la meta de SUS, pero no la de continuidad:** SUS 76,3 (meta 75, cumple por 1,3 puntos) y seguir usándola 3,25 (meta 4, no cumple). Con n = 4 el margen es corto, y los usuarios señalan H1 y H6 como lo que más molestó.
5. **Cobertura de la rúbrica.** Con los datos de los 5 usuarios quedan cubiertos 4.1 a 4.5 (muestra de 5, tiempos, éxito, satisfacción, eficacia/eficiencia, conclusiones). Los roles del grupo y los enlaces a repositorio y videos los aporta el grupo.

### Recomendaciones

**Para el producto (a partir de los hallazgos)**

1. **H1, prioridad alta:** enlazar el tablero de cinturones desde la pantalla del torneo, o decir en la consigna de T2 que está en Salas. Es el cambio que más debería bajar el tiempo y subir el ASQ de T2.
2. **H6, prioridad media:** que **Empezar** en la barra muestre una respuesta visible (por ejemplo «Tarea 1 en curso»), que la barra diga en qué paso va el usuario y que confirme cuando la tarea queda terminada, sobre todo T2.
3. **H2, prioridad media:** mostrar «¡Nuevo cinturón!» después del ASQ, o integrarlo en el debrief, para que el usuario responda mientras recuerda la tarea y no se pierda el botón **Responder**.
4. **H4, prioridad baja:** aclarar que el check-in emocional del debrief es opcional.

**Para el instrumento**

5. **H7:** que la tarea 2 se cronometre también si el usuario hace los pasos antes de pulsar Empezar, o que la app le pida pulsar Empezar antes de salir del Dojo.
6. Revisar el criterio de errores de T2: la vuelta a una pantalla ya visitada (P12 › P11) no sumó errores en ningún usuario y refleja justo el rodeo de H1.
7. Fijar el escenario de T1 en las sesiones, o analizar solo medianas (H3).
8. Con 3 ítems por tarea, interpretar el alfa del ASQ con cautela incluso con más casos; apoyarse en el SUS.

### Limitaciones de esta evaluación

- 5 casos, y solo 4 con T2 registrada y con SUS: los intervalos son amplios y las diferencias son orientativas.
- Sin voz: los usuarios no usaron el micrófono ni los comandos de voz.
- Generador de escenarios simulado (banco local), sin IA externa.
- Pantalla de 420 × 880 px en Chromium: no se probó escritorio, tablet ni otros navegadores.
- Los datos de la demo son ficticios (organización `KALLPA`).

### Próximos pasos

Alcance decidido por el grupo: la evaluación se hizo con **5 usuarios** (USUARIO-1 a USUARIO-5); estas cifras son las del informe.

- [x] Ejecutar las sesiones y descargar CSV, informe y JSON (`resultados.csv`, `informe-generado.md`, `resumen.json`).
- [x] Guardar capturas y registro de acciones de cada usuario (`usuarios/`).
- [ ] Asignar los roles del grupo y completar la tabla de 4.2.
- [ ] Agregar el enlace a los videos de las sesiones en 4.1 (el enunciado los pide; hoy la evidencia son capturas y registros).
- [ ] Corregir H1, H6 y H2 y repetir la prueba con los mismos usuarios para medir la mejora.

---

## Anexo: cómo reproducir esta evaluación

```bash
scripts/levantar-usuarios.sh 5          # servidor con base nueva + 5 navegadores (puertos 9101 a 9105)
# ... un usuario por navegador recorre la app (instrucciones en protocolo-usuarios-simulados.md) ...
node scripts/exportar-evaluacion.mjs    # baja resultados.csv, informe-generado.md y resumen.json
scripts/levantar-usuarios.sh parar      # cierra todo
```

Si en algún momento se evalúa con personas, no hace falta nada de esto: `make probar` y los enlaces `?eval=P01`. Detalles, variables y formato del CSV: `README.md` de esta carpeta.
