# Evaluación de usabilidad de CyberDojo: resultados y cobertura de la rúbrica

Esta carpeta guarda la evidencia de la evaluación hecha con el **modo evaluación** de la app (`?eval`, ver `docs/12-modo-evaluacion.md`): capturas y registro de cada sesión, el CSV, el informe que genera la app y el reporte con la estructura de la rúbrica.

> **Alcance.** 5 usuarios (`USUARIO-1` a `USUARIO-5`) con perfiles distintos; el detalle está en `protocolo-usuarios-simulados.md`.

## Contenido

| Archivo | Qué es |
| :--- | :--- |
| `informe-evaluacion.md` | **El reporte**: secciones 4.1 a 4.5 de la rúbrica con las cifras, las capturas, los hallazgos y las recomendaciones. |
| `protocolo-usuarios-simulados.md` | Cómo se hicieron las sesiones, qué se le dijo a cada usuario, qué cuenta como dato y las limitaciones. |
| `cambios-en-el-codigo.md` | Qué archivos se agregaron o modificaron, qué hace cada parte con su código, qué ya existía y se reutiliza, y preguntas probables sobre la implementación. |
| `usuarios/USUARIO-N/` | Por usuario: una captura por cada cambio de pantalla (`NN-pantalla.png`), `registro.jsonl` (cada acción con hora, tipo, elemento y pantalla) e `informe-del-usuario.md` (lo que contó al terminar, verificado contra el registro). |
| `resultados.csv` | Lo que descarga el botón **CSV** del panel (`GET /api/admin/evaluacion.csv`). |
| `informe-generado.md` | Lo que descarga el botón **Informe .md** (`GET /api/admin/evaluacion.md`). |
| `resumen.json` | Respuesta de `GET /api/admin/evaluacion`: todos los indicadores calculados. |
| `prueba-del-instrumento/` | Salida de `make corrida`, una prueba automática de que el instrumento funciona. **No es una evaluación** y no alimenta el informe. |

## Cómo ejecutar

### A. Con personas (la evaluación de verdad)

```bash
make probar        # verifica la rama, deja la base limpia, muestra los enlaces e inicia el servidor
```

1. Pásale a cada participante su enlace: `http://<servidor>:8080/app/?eval=P01` (`P02`, `P03`…).
2. La persona ingresa con `rosa.quispe@kallpa.test` y código `KALLPA`, acepta el consentimiento y sigue la barra de tarea. No necesita instrucciones.
3. Tú entras como administrador (`javier.huaman@kallpa.test`) → pestaña **Evaluación**. Ahí descargas el **CSV** y el **Informe .md**.

Si usas la app desplegada en vez de la local, la base de datos de producción acumula los datos: no hace falta `make probar`.

### B. Con usuarios en navegadores (como esta evaluación)

```bash
scripts/levantar-usuarios.sh 5          # servidor con base temporal nueva + un navegador por usuario (puertos 9101 a 9105)
# recorre la app con las instrucciones de protocolo-usuarios-simulados.md
node scripts/exportar-evaluacion.mjs --base http://127.0.0.1:8098     # baja CSV, informe y JSON a esta carpeta
scripts/levantar-usuarios.sh parar      # cierra navegadores y servidor
```

Para **grabar un video de cada sesión** (`usuarios/USUARIO-N/sesion.webm`, se escribe al terminar la sesión) levanta con `VIDEO=1 scripts/levantar-usuarios.sh 5`. Requiere Node 20 o superior y Playwright. Variables opcionales: `PLAYWRIGHT_DIR` (carpeta `node_modules` donde está `playwright-core`), `CHROME_PATH` (Chrome o Chromium propio) y `PUERTO_APP` (por defecto `8098`). El servidor usa una base temporal: **no toca `data/runtime/db.json`**. Cada código de participante solo puede registrarse una vez por tarea, así que para repetir la evaluación hay que levantar de nuevo (el script ya borra la base).

### C. Prueba automática del instrumento

```bash
make corrida                 # sin ventana
make corrida HEADED=1        # con ventana visible
```

Recorre la app con un código de prueba y escribe en `prueba-del-instrumento/`. Sirve para comprobar, tras un cambio de código, que la medición sigue funcionando de punta a punta.

### Pruebas unitarias y de API

```bash
make test
```

## Qué se hizo en esta evaluación

1. Se levantó el servidor con base nueva y un navegador por usuario.
2. Cinco usuarios (Rosa, Diego, Milagros, Carlos y Daniela, con perfiles distintos) usaron la app **solo con lo que ven en pantalla**, siguieron la barra de tarea, respondieron ASQ, SUS y las preguntas adicionales con honestidad y dejaron comentarios.
3. Las sesiones duraron entre 27 y 43 acciones. Los 5 completaron la tarea 1; 4 completaron la tarea 2 y el SUS (USUARIO-4 terminó la sesión sin la tarea 2).
4. Se exportaron CSV, informe y JSON desde la app, y se verificó lo que cada usuario contó contra su registro de acciones.

## Resultados (n = 5)

| Tarea | Éxito | Tiempo medio (s) | Errores | ASQ (1 = mejor) | Eficiencia (obj./min) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T1 | 5 de 5 | 9,4 | 0 | 2,25 | 6,52 |
| T2 | 4 de 5 | 16,8 | 0 | 2,83 | 3,66 |

SUS **76,3** (n = 4; «buena», meta ≥ 75: cumple por 1,3), utilidad 4,25/5 (cumple) y seguir usándola **3,25/5** (meta ≥ 4: no cumple). Hallazgos principales: **el tablero de cinturones no se encuentra desde el torneo** (los 5 usuarios volvieron a Salas) y **la barra de tarea no deja claro qué hace «Empezar» ni cuándo termina la tarea** (3 de 5). El detalle y las recomendaciones están en `informe-evaluacion.md`.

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

## Cobertura de la rúbrica (reporte de evaluación del producto, 10 pts.)

| Punto | Qué pide | Cómo se cubre | Estado |
| :--- | :--- | :--- | :--- |
| 4.1 | Resumen ejecutivo y enlaces a repositorios y videos. | Resumen en `informe-evaluacion.md`. | Parcial: el enlace al repositorio está; faltan los videos de las sesiones. |
| 4.2 | Tiempo y éxito por tarea y por participante; resultados derivados; confiabilidad; porcentaje de éxito; roles del grupo. | Tabla por participante y tarea; por tarea: media, mediana, desviación estándar, éxito con intervalo de Wilson al 95 %, eficiencia; alfa de Cronbach (desde 3 casos). | Cubierto, salvo los **roles del grupo** («Pendiente» con propuesta). |
| 4.3 | Satisfacción, cuestionarios estándar, fórmulas y satisfacción general. | ASQ y SUS con escala y fórmula, cálculo del SUS paso a paso, satisfacción general interpretada y metas. | Cubierto. |
| 4.4 | Eficacia, eficiencia y satisfacción. | Tabla de 4.4 del informe. | Cubierto. |
| 4.5 | Conclusiones y recomendaciones detalladas. | Conclusiones, 8 recomendaciones, hallazgos H1 a H7, limitaciones y próximos pasos. | Cubierto. |

### Fórmulas

- **Éxito** = tareas completadas ÷ intentos. Intervalo de Wilson al 95 % (sirve con muestras chicas).
- **Eficiencia por tiempo** = media, sobre todos los intentos, de (objetivos logrados ÷ minutos empleados); un intento fallido aporta 0.
- **SUS** = 2,5 × [Σ(ítems impares − 1) + Σ(5 − ítems pares)].
- **ASQ de la tarea** = media de sus 3 ítems.
- **Alfa de Cronbach** = k/(k−1) × (1 − Σ varianzas de los ítems ÷ varianza de la suma); aceptable ≥ 0,70. Se calcula con 3 o más casos (el SUS con los ítems ya recodificados).

## Qué falta

- **Roles del grupo y enlaces a repositorio y videos:** los aporta el grupo.
- **Alfa del ASQ:** con solo 3 ítems por tarea es poco estable, incluso con más casos; interprétalo con cautela.
