# Evaluación de usabilidad de CyberDojo: corrida guiada, resultados y cobertura de la rúbrica

Esta carpeta guarda la evidencia de la primera corrida completa del **modo evaluación** (`?eval`, ver `docs/12-modo-evaluacion.md`): capturas de cada paso, el CSV, el informe que genera la app y el resumen en JSON.

> **Alcance real.** La corrida la hizo un guion de Playwright con el código de participante `USUARIO-1`. **No es una persona ni cuenta como usuario externo.** Sus tiempos (segundos) son los de un script, no sirven como medida de usabilidad. La corrida demuestra que la medición funciona de punta a punta. Para la rúbrica hacen falta al menos 5 usuarios externos reales (ver «Qué falta»).

## Contenido

| Archivo | Qué es |
| :--- | :--- |
| `capturas/01-…` a `28-…` | Una captura por paso: bienvenida, ingreso, consentimiento, barra de tarea, combate, avisos, ASQ, SUS, panel del administrador. Tema oscuro, 420 × 880 px. |
| `resultados.csv` | Lo que descarga el botón **CSV** del panel (`GET /api/admin/evaluacion.csv`). |
| `informe-generado.md` | Lo que descarga el botón **Informe .md** (`GET /api/admin/evaluacion.md`): secciones 4.1 a 4.5 de la rúbrica. |
| `resumen.json` | Respuesta de `GET /api/admin/evaluacion`: todos los indicadores calculados. |

Todo se regenera con cada corrida: `make corrida` borra y vuelve a crear estos archivos.

## Cómo ejecutar

### A. Con personas (la evaluación de verdad)

```bash
make probar        # verifica la rama, deja la base limpia, muestra los enlaces e inicia el servidor
```

1. Pásale a cada participante su enlace: `http://<servidor>:8080/app/?eval=P01` (`P02`, `P03`…).
2. La persona ingresa con `rosa.quispe@kallpa.test` y código `KALLPA`, acepta el consentimiento y sigue la barra de tarea. No necesita instrucciones.
3. Tú entras como administrador (`javier.huaman@kallpa.test`) → pestaña **Evaluación**. Ahí descargas el **CSV** y el **Informe .md**.

Si usas la app desplegada en vez de la local, la base de datos de producción acumula los datos: no hace falta `make probar`.

### B. Corrida automática (como esta)

```bash
make corrida                 # sin ventana
make corrida HEADED=1        # con ventana visible, con pausas entre pasos
```

Requiere Node 20 o superior y Playwright. Variables opcionales (detalle en la cabecera de `scripts/corrida-evaluacion.mjs`):

| Variable | Para qué |
| :--- | :--- |
| `PLAYWRIGHT_DIR` | Carpeta `node_modules` donde está `playwright-core`, si no está instalado en el repo. |
| `CHROME_PATH` | Ejecutable de Chrome o Chromium, si no se usa el que trae Playwright. |
| `CODIGO` | Código del participante simulado (por defecto `USUARIO-1`). |
| `PUERTO` | Puerto del servidor temporal (por defecto `8098`). |

El script levanta su propio servidor con una base temporal nueva (no toca `data/runtime/db.json`), recorre la app con clics como lo haría una persona, entra como administrador, descarga los tres archivos y guarda las capturas.

### Pruebas automáticas

```bash
make test
```

## Qué hizo la corrida

1. Abre `?eval=USUARIO-1`, ingresa con el usuario demo, salta el check-in emocional y acepta el consentimiento.
2. **T1, completar un combate:** pulsa **Empezar** en la barra, abre un combate, reporta el correo (o rechaza la llamada si el combate sorteado es de vishing) y responde el ASQ.
3. **T2, unirse al torneo y ver el tablero:** pulsa **Empezar**, va a Salas, entra al torneo, vuelve a Salas, abre el tablero de cinturones y responde el ASQ.
4. Responde el SUS (10 preguntas), las 2 preguntas adicionales y el comentario.
5. Entra como administrador, abre la pestaña **Evaluación** y descarga CSV e informe.

Resultado: los 19 pasos se completaron, sin errores de JavaScript, y dos corridas seguidas dan datos nuevos (las diferencias de unas décimas de segundo entre corridas son normales).

## Resultados de la corrida (n = 1, simulada)

| Tarea | Éxito | Tiempo (s) | Errores | ASQ (1 = mejor) | Eficiencia (obj./min) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T1 | sí | 2,2 | 0 | 2,00 | 26,87 |
| T2 | sí | 8,3 | 0 | 2,33 | 7,22 |

SUS 80 («buena», meta ≥ 75), utilidad 5/5 y seguir usándola 4/5 (meta ≥ 4). Con un solo participante no hay desviación estándar ni alfa de Cronbach.

## Formato del CSV

Dos bloques separados por una línea en blanco, con codificación UTF-8 con BOM (se abre bien en Excel).

**Bloque 1: una fila por participante y tarea**

| Columna | Significado |
| :--- | :--- |
| `participante` | Código del enlace. Nunca nombre ni correo. |
| `tarea` | `T1` o `T2`. |
| `completada` | `1` si cumplió la condición de término, `0` si abandonó con **No puedo**. |
| `segundos` | Tiempo desde **Empezar** hasta terminar o abandonar. |
| `errores` | Pantallas fuera del camino esperado, más la acción incorrecta en T1. |
| `asq1`, `asq2`, `asq3` | Respuestas del ASQ, de 1 a 7 (1 = totalmente de acuerdo, mejor). Vacías si omitió el cuestionario. |
| `asq_prom` | Media de los tres. |

**Bloque 2: una fila por participante**

| Columna | Significado |
| :--- | :--- |
| `participante` | Código. |
| `sus` | Puntaje SUS de 0 a 100. |
| `sus1` … `sus10` | Respuestas de 1 a 5 (5 = totalmente de acuerdo), en el orden estándar del SUS. |
| `utilidad`, `seguir_usando` | Las 2 preguntas adicionales, de 1 a 5. |

Los comentarios libres no van en el CSV: salen en el informe y en el JSON.

## Cobertura de la rúbrica (reporte de evaluación del producto, 5 pts.)

| Punto | Qué pide | Cómo lo cubre la app | Estado |
| :--- | :--- | :--- | :--- |
| 4.1 | Resumen ejecutivo, enlaces a repositorios y videos, mínimo 5 usuarios externos. | `informe-generado.md` trae el resumen y el procedimiento, y **cuenta los participantes frente al mínimo de 5** (pestaña Evaluación e informe). | Parcial: enlaces y los 5 usuarios los aporta el grupo. |
| 4.2 | Tiempo y éxito por tarea y por participante; resultados derivados; análisis de confiabilidad; porcentaje de éxito; roles del grupo. | Tabla por participante y tarea; por tarea: media, mediana, desviación estándar, tasa de éxito con intervalo de Wilson al 95 %, eficiencia en objetivos por minuto; alfa de Cronbach del SUS y del ASQ (desde 3 casos). | Cubierto, salvo los **roles del grupo** (el informe deja el campo «Pendiente»). |
| 4.3 | Satisfacción, cuestionarios estándar, fórmulas y satisfacción general. | ASQ y SUS con su escala y la fórmula del SUS escrita en el informe; satisfacción general = SUS interpretado (excelente, buena, aceptable, deficiente) y ASQ global; metas del proyecto con ✅/❌. | Cubierto. |
| 4.4 | Eficacia, eficiencia y satisfacción. | Tabla del informe: eficacia (tasa de éxito), eficiencia (tiempo, objetivos por minuto, errores por intento) y satisfacción. | Cubierto. |
| 4.5 | Conclusiones y recomendaciones detalladas. | El informe resume cifras y comentarios, y advierte si la muestra es insuficiente. | Parcial: las conclusiones y recomendaciones finales las redacta el grupo («Pendiente»). |

### Fórmulas

- **Éxito** = tareas completadas ÷ intentos. Intervalo de Wilson al 95 % (sirve con muestras chicas).
- **Eficiencia por tiempo** = media, sobre todos los intentos, de (objetivos logrados ÷ minutos empleados); un intento fallido aporta 0.
- **SUS** = 2,5 × [Σ(ítems impares − 1) + Σ(5 − ítems pares)].
- **ASQ de la tarea** = media de sus 3 ítems.
- **Alfa de Cronbach** = k/(k−1) × (1 − Σ varianzas de los ítems ÷ varianza de la suma); aceptable ≥ 0,70. Se calcula con 3 o más casos (el SUS con los ítems ya recodificados).

## Qué falta

- **Los 5 usuarios externos.** Sin ellos 4.1 no se cumple; la app lo marca en rojo («NO cumple todavía»). Con 5 personas el intervalo de éxito y el alfa ya son interpretables.
- **Roles del grupo, enlaces a repositorio y videos, conclusiones finales:** los aporta el grupo.
- **Alfa del ASQ:** con solo 3 ítems por tarea es poco estable, aun con 5 personas; interprétalo con cautela.

## Hallazgos de usabilidad que dejó la corrida

1. **Avisos que compiten.** Al terminar un combate que sube de cinturón, aparece «¡Nuevo cinturón!» y el ASQ no se abre hasta cerrarlo (queda el botón **Responder** en la barra). Funciona, pero el participante ve primero un aviso ajeno a la tarea.
2. **Barra de tarea sobre `main`.** En el rediseño de `main`, `#vista` es una fila flex: mi barra la ocupaba entera y tapaba la app. Se corrigió con `body.evaluando #vista{flex-direction:column}` en `app/css/estilos.css`.
3. **El combate es aleatorio.** El mismo clic en **Empezar combate** puede dar un correo (se reporta) o una llamada de vishing (se rechaza). Por eso el tiempo de T1 varía entre participantes y conviene analizarlo con mediana.
4. **Tras el debrief no hay menú inferior.** Para ir a Salas (T2) hay que pulsar antes **Volver al dojo**. Es esperable, pero un participante nuevo puede dudar.
