# Cambios en el código: modo evaluación de usabilidad

Este documento responde a «¿qué archivos tocaron y qué hace cada parte?». Cada bloque de código es el que está en el repositorio; los archivos y números de línea son los de la rama `main`. Los commits que lo introducen son `6bbca4c` a `77876cc`.

## 1. Idea general

La propia app evalúa su usabilidad. Si el enlace trae `?eval=CODIGO`, la app:

1. pide consentimiento y muestra una **barra de tarea** (Tarea 1 de 2, Tarea 2 de 2);
2. **mide** tiempo, errores y pantallas recorridas mientras la persona usa la app;
3. al terminar cada tarea hace el **ASQ** (3 preguntas, 1 a 7) y al final el **SUS** (10 preguntas, 1 a 5) más 2 preguntas extra;
4. envía todo al servidor, que lo valida, lo guarda y calcula los indicadores de la rúbrica;
5. el administrador descarga **CSV** e **informe 4.1 a 4.5** desde el panel.

**Sin `?eval` la app no cambia en nada.** Es la regla de diseño: todo lo nuevo se activa con ese parámetro.

```mermaid
flowchart LR
  subgraph NAV["Navegador (app/js)"]
    EV["evaluacion.js<br/>NÚCLEO: estado y reglas<br/>Interfaz: barra, ASQ, SUS, panel admin"]
    API["api.js<br/>envío con cola propia de reintentos"]
  end
  subgraph SRV["Servidor (src/server)"]
    RT["app.js<br/>rutas y db.evaluaciones"]
    VAL["evaluacion.js<br/>valida, puntúa y resume"]
  end
  EV --> API
  API -- "POST /api/evaluacion/tarea<br/>POST /api/evaluacion/final" --> RT
  RT --> VAL
  VAL -- "resumen, CSV e informe" --> RT
  RT -- "GET /api/admin/evaluacion<br/>(.csv y .md)" --> API
```

## 2. Lo que ya existía, lo que se reutiliza y lo que hace falta para que funcione

El modo evaluación **no es independiente**: se apoya en piezas que ya tenía la app. Esta sección separa lo existente (que no se escribió para esta evaluación) de lo nuevo (sección 3), y lista lo imprescindible para que funcione.

### 2.1 Servidor: ya existía y se reutiliza

| Pieza existente | Dónde | Cómo la usa la evaluación |
| :--- | :--- | :--- |
| Router `ruta(método, ruta, manejador)` | `src/server/app.js` | Se registran 5 rutas nuevas con el mismo mecanismo que las demás. |
| Sesión con token y `HttpError` | `src/server/app.js` (línea 22) | Las rutas `/api/evaluacion/*` exigen sesión; los errores de validación se devuelven como `HttpError(400, …)`. |
| `soloAdmin(u)` | `src/server/app.js` (línea 86) | Restringe `/api/admin/evaluacion*` al administrador (rol `esAdmin`). |
| `db` y `store.guardar()` | `src/server/store.js` | Se guarda en `db.evaluaciones`; el almacén persiste en el archivo de la base de datos. |
| Login `POST /api/auth/login` | `src/server/app.js` | `exportar-evaluacion.mjs` lo usa para entrar como administrador (`email` + código de organización). |
| Servidor y modo demo | `src/server/index.js` | Arranca la app y deja el torneo de ejemplo en curso. |
| `scripts/reset-db.js` (`npm run reset`) | `scripts/` | `make limpio` y `make probar` lo usan para dejar la base limpia. |

### 2.2 Cliente: ya existía y se reutiliza

| Pieza existente | Dónde | Cómo la usa la evaluación |
| :--- | :--- | :--- |
| `API.LS` (acceso a `localStorage`) y `pedir()` | `app/js/api.js` | Guardar el estado de la evaluación y la cola de reintentos; hacer los `POST`/`GET`. |
| `API.alCambiar(f)` | `app/js/api.js` (línea 51) | Reenviar lo pendiente cuando vuelve la conexión. |
| `window.go(id)`, `render()` y el estado `S` | `app/js/app.js` | La evaluación se «cuelga» de cada cambio de pantalla (`go`) y de cada dibujado (`render`); lee `S.screen`, `S.modal` y `S.result` (resultado del combate, para detectar la acción incorrecta de T1). |
| `modal()`, `cerrarModal()`, `esc()`, `toast()`, `shell()` | `app/js/app.js` | Consentimiento, ASQ y aviso de abandono usan `modal`; `esc` escapa el texto; `toast` avisa de descargas; la pantalla `PEV` usa `shell`. |
| Pantallas del flujo (`P05` Dojo, `P07` combate, `P08` llamada, `P09` debrief, `P11` Salas, `P12` Torneo, `P13` Tablero, `P15` Admin) | `app/js/app.js` | Las tareas T1 y T2 se definen **sobre esas pantallas**; no se crearon pantallas del juego, solo `PEV` (el SUS). |
| Panel de administrador con pestañas | `P15` en `app/js/app.js` | Se agregó una pestaña más, «Evaluación». |
| `REGLAS.perfilVacio()` | `app/js/reglas.js` | Base del perfil; la corrección `6bbca4c` la mezcla con el perfil guardado. |
| Variables y clases de estilo (`--warnbg`, `--brand`, `.btn`, `.card`…) | `app/css/estilos.css` | La barra y las escalas usan el mismo tema (oscuro + morado) que el resto de la app. |
| Service worker `sw.js` | `app/sw.js` | Ya cacheaba la app para uso sin conexión; solo se sumó el archivo nuevo. |

### 2.3 Datos de la demo que deben existir

| Requisito | Por qué |
| :--- | :--- |
| **Un torneo en curso en la sala de la demo** | T2 pide unirse al torneo y ver el tablero; el modo demo de `src/server/index.js` lo deja en marcha al arrancar. Sin torneo, T2 no se puede completar. |
| **Organización `KALLPA`** (valor por defecto de `ORG_CODE`) y cuentas `@kallpa.test` | Los usuarios ingresan con su correo y ese código. |
| **Cuenta de administrador `javier.huaman@kallpa.test`** | Con ella se entra al panel y se descargan CSV e informe. |

### 2.4 Herramientas externas (no están en `package.json`)

| Herramienta | Quién la necesita | Detalle |
| :--- | :--- | :--- |
| **Node ≥ 18.17** | Todo | Lo exige `package.json`; estas pruebas se corrieron con Node 20. El proyecto es ESM (`"type": "module"`). |
| **`playwright-core` y un Chromium** | `usuario-simulado.mjs`, `corrida-evaluacion.mjs` | **No está en `package.json`**; el proyecto solo declara `qrcode` como dependencia opcional. Se indica dónde está con `PLAYWRIGHT_DIR` (carpeta `node_modules`) y `CHROME_PATH`. La app y las pruebas (`make test`) **no** lo necesitan. |
| `bash`, `curl`, `/proc` (Linux/WSL) | `levantar-usuarios.sh` | El script de parada recorre `/proc`; en Windows puro no corre. |

### 2.5 Lo que NO se tocó

La lógica del juego: combates, escenarios, torneos, salas, voz, emociones y el generador de escenarios. Los cambios en `app/js/app.js` son ganchos (sección 8) y una corrección del perfil guardado.

### 2.6 Lista mínima para que funcione

1. Servidor en marcha con modo demo (`npm start`, o `scripts/levantar-usuarios.sh N` con base temporal).
2. Enlace con `?eval=CODIGO` (sin él, la app se comporta como siempre).
3. `app/js/evaluacion.js` cargado **antes** de `app/js/app.js` en `index.html`, porque `app.js` llama a `EVAL.conectar` e `EVAL.iniciar`.
4. Para sesiones con navegador controlado: Playwright y Chromium disponibles (`PLAYWRIGHT_DIR`, `CHROME_PATH`).
5. Para exportar: la cuenta de administrador de la demo.

---

## 3. Mapa de lo nuevo o modificado

Solo lo que se escribió o cambió para esta evaluación:

| Archivo | Tipo | Qué hace | Commit |
| :--- | :--- | :--- | :--- |
| `src/server/evaluacion.js` | nuevo (169 líneas) | Valida lo que llega, calcula SUS, Wilson, alfa de Cronbach, eficiencia; genera resumen, CSV e informe. Sin acceso a la base. | `df48063`, `b3161a0` |
| `src/server/app.js` | modificado (+30) | Rutas nuevas y la colección `db.evaluaciones`. | `1c636a4` |
| `app/js/evaluacion.js` | nuevo (252 líneas) | Todo el modo evaluación del lado del navegador: núcleo, barra, cuestionarios, panel admin. | `37cc27b`, `b3161a0` |
| `app/js/api.js` | modificado (+40) | Envío de evaluaciones con cola propia para reintentar sin red, y llamadas del admin. | `37cc27b`, `b3161a0` |
| `app/js/app.js` | modificado (+22 −8) | Engancha el modo evaluación: pantalla `PEV`, pestaña «Evaluación», ganchos al navegar y renderizar. | `37cc27b`, `6bbca4c` |
| `app/index.html` | modificado (+1) | Carga `evaluacion.js`. | `37cc27b` |
| `app/sw.js` | modificado | Agrega `evaluacion.js` a la caché offline y sube la versión a `v0.5.1`. | `37cc27b` |
| `app/css/estilos.css` | modificado (+19) | Estilos de la barra de tarea y de las escalas. | `37cc27b`, `0efdc21` |
| `test/evaluacion.test.js` | nuevo (224 líneas) | 16 pruebas del puntaje, la API y el núcleo. | `6a17fc9`, `b3161a0` |
| `scripts/usuario-simulado.mjs` | nuevo (105 líneas) | Maneja un navegador real de un usuario por HTTP local y guarda capturas y registro. | `7078346` |
| `scripts/levantar-usuarios.sh` | nuevo (28 líneas) | Levanta el servidor con base nueva y un navegador por usuario. | `7078346` |
| `scripts/exportar-evaluacion.mjs` | nuevo (23 líneas) | Entra como admin y baja CSV, informe y JSON a `docs/`. | `7078346` |
| `scripts/corrida-evaluacion.mjs` | nuevo (76 líneas) | Prueba automática del instrumento de punta a punta. | `58386d1`, `307315a` |
| `Makefile` | nuevo (35 líneas) | Atajos: `make probar`, `make test`, `make corrida`. | `58386d1`, `7078346` |

Las pruebas pasan: `node --test test/evaluacion.test.js test/llm.test.js test/reglas.test.js` → 35 de 35.

---

## 4. Servidor: `src/server/evaluacion.js`

### 4.1 Validación de lo que envía el cliente

El servidor **no confía en el cliente**: revisa tipos, rangos y formato, y recalcula el SUS él mismo.

```js
const CODIGO = /^[A-Z0-9][A-Z0-9-]{2,11}$/; // sin guion al inicio: el código va al CSV y no debe parecer fórmula
const entero = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const lista = (v, n, min, max) => Array.isArray(v) && v.length === n && v.every(x => entero(x, min, max));
const texto = (v, max) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, max);

export function validarTarea(b = {}) {
  const participante = String(b.participante || '').toUpperCase();
  if (!CODIGO.test(participante)) return { error: 'Código de participante inválido (3 a 12 letras, números o guiones)' };
  if (!TAREAS.includes(b.tarea)) return { error: 'Tarea desconocida' };
  if (typeof b.completada !== 'boolean') return { error: 'Falta indicar si la tarea se completó' };
  if (!entero(b.ms, 0, 3_600_000)) return { error: 'Duración inválida' };
  if (!entero(b.errores, 0, 99)) return { error: 'Número de errores inválido' };
  if (b.asq != null && !lista(b.asq, 3, 1, 7)) return { error: 'El ASQ lleva 3 respuestas entre 1 y 7' };
  const pasos = (Array.isArray(b.pasos) ? b.pasos : []).slice(0, 200)
    .filter(p => p && PANTALLA.test(p.p) && entero(p.t, 0, 3_600_000)).map(p => ({ p: p.p, t: p.t }));
  return { tipo: 'tarea', participante, tarea: b.tarea, completada: b.completada, ms: b.ms, errores: b.errores,
    asq: b.asq ?? null, pasos, comentario: texto(b.comentario, 500) };
}
```

- **Por qué la regex del código no admite guion inicial:** el código termina en el CSV; un valor que empiece con `-` o `=` podría interpretarse como fórmula en Excel.
- **`texto()`** quita `<` y `>` y recorta a 500 caracteres: evita inyectar HTML en el panel.
- `validarFinal` hace lo mismo para el SUS (10 respuestas de 1 a 5) y las 2 preguntas extra, y **calcula `puntaje_sus` en el servidor**.

### 4.2 Fórmula del SUS

```js
/** SUS estándar: ítems impares suman (valor - 1), pares suman (5 - valor); el total se multiplica por 2.5. */
export function puntajeSUS(items) {
  return items.reduce((s, v, i) => s + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5;
}
```

El índice `i` empieza en 0, así que `i % 2 === 0` corresponde a los ítems **impares** (1, 3, 5…). Ejemplo con USUARIO-1: respuestas 3,2,4,1,4,2,4,2,3,2 → impares (3+4+4+4+3)−5 = 13; pares 3+4+3+3+3 = 16; (13+16)×2,5 = **72,5**.

### 4.3 Estadística de la rúbrica 4.2

```js
/** Intervalo de Wilson al 95 % para una proporción k/n, en porcentaje. Sirve con muestras pequeñas. */
export function intervaloWilson(k, n) {
  if (!n) return null;
  const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return [Math.round(Math.max(0, c - h) * 100), Math.round(Math.min(1, c + h) * 100)];
}

/** Alfa de Cronbach: filas = un caso por fila, columnas = ítems. Null si hay menos de 3 casos o no hay varianza. */
export function alfaCronbach(filas) {
  if (filas.length < 3) return null;
  const k = filas[0].length, vz = xs => { const m = media(xs); return xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1); };
  const total = vz(filas.map(f => f.reduce((a, b) => a + b, 0)));
  if (!total) return null;
  const suma = Array.from({ length: k }, (_, j) => vz(filas.map(f => f[j]))).reduce((a, b) => a + b, 0);
  return r2(k / (k - 1) * (1 - suma / total));
}
```

- **Wilson** en vez de la fórmula normal simple porque con 5 casos y 100 % de éxito la normal da un intervalo de ancho cero, que no tiene sentido. Con 4 de 5 da 38–96 %.
- **Alfa de Cronbach** = k/(k−1) × (1 − Σ varianzas de ítems ÷ varianza del total). Con menos de 3 casos devuelve `null` porque con 2 el valor no significa nada. En el SUS se calcula con los ítems **ya recodificados** (los pares invertidos).

### 4.4 Resumen por tarea (tiempos, eficiencia, éxito)

```js
const porTarea = TAREAS.map(id => {
  const rs = tareas.filter(r => r.tarea === id);
  const ok = rs.filter(r => r.completada);
  const seg = ok.map(r => r.ms / 1000);
  return { tarea: id, participantes: rs.length, completadas: ok.length,
    tasa_finalizacion: rs.length ? Math.round(ok.length / rs.length * 100) : null,
    exito_ic95: intervaloWilson(ok.length, rs.length),
    segundos_prom: r1(media(seg)), segundos_mediana: r1(mediana(seg)), segundos_de: r1(desvio(seg)),
    // Eficiencia basada en el tiempo (Tullis y Albert): media de (logrado / segundos) por intento, en objetivos por minuto.
    eficiencia_obj_min: rs.length ? r2(media(rs.map(r => (r.completada && r.ms > 0 ? 60000 / r.ms : 0)))) : null,
    errores_prom: r2(media(rs.map(r => r.errores))), asq_prom: r2(media(asq)) };
});
```

- **Los tiempos solo cuentan las tareas completadas**; un abandono no aporta tiempo.
- **Eficiencia** = media de `60000 / ms` por intento (objetivos por minuto); **un intento fallido aporta 0**, por eso penaliza los abandonos.
- Además calcula `sus`, `extras` (utilidad y seguir usándola, meta ≥ 4), `muestra` (mínimo 5), `confiabilidad` y `satisfaccion_general` con la interpretación del SUS (`≥ 85 excelente`, `≥ 73 buena`, `≥ 52 aceptable`).

### 4.5 CSV e informe

- `csvEvaluacion()` arma **dos bloques**: una fila por participante y tarea, y una fila por participante con el SUS.
- `informeMarkdown()` produce el reporte con la estructura de la rúbrica (4.1 a 4.5) y deja marcado **«Pendiente»** lo que solo puede aportar el grupo (enlaces, roles).

---

## 5. Servidor: rutas en `src/server/app.js`

```js
/* ---- evaluación de usabilidad (modo evaluación): tiempos, errores, ASQ por tarea y SUS al final ---- */
const evaluaciones = () => (db.evaluaciones ||= []); // colección nueva dentro de la versión 3: no hace falta migrar db.json
function guardarEvaluacion(datos, clave) {
  if (datos.error) throw new HttpError(400, datos.error);
  const lista = evaluaciones();
  if (lista.some(x => x.tipo === datos.tipo && x.participante === datos.participante && (x.tarea || '') === clave)) return { ok: true, duplicado: true }; // reintentos sin duplicar
  lista.push({ ...datos, fecha: new Date().toISOString() });
  store.guardar();
  return { ok: true };
}
ruta('POST', '/api/evaluacion/tarea', (_r, _u, _p, b) => { const d = validarTarea(b); return guardarEvaluacion(d, d.tarea || ''); });
ruta('POST', '/api/evaluacion/final', (_r, _u, _p, b) => guardarEvaluacion(validarFinal(b), ''));

ruta('GET', '/api/admin/evaluacion', (_r, u) => { soloAdmin(u); return resumenEvaluacion(evaluaciones()); });
ruta('GET', '/api/admin/evaluacion.csv', (_r, u, _p, _b, _url, res) => {
  soloAdmin(u);
  res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="cyberdojo_evaluacion.csv"' });
  res.end('﻿' + csvEvaluacion(evaluaciones()));
  return undefined;
}, { stream: true });
ruta('GET', '/api/admin/evaluacion.md', /* igual, con informeMarkdown y content-type text/markdown */);
```

- **Deduplicación:** la clave es `(tipo, participante, tarea)`. Si el cliente reintenta un envío (por mala red), el servidor responde `duplicado: true` y no guarda dos veces. **Consecuencia importante:** un mismo código no puede registrar dos veces la misma tarea; para repetir una evaluación hay que usar una base nueva.
- **`db.evaluaciones ||= []`:** una colección nueva dentro de la misma versión de la base, sin migración.
- Las rutas `/api/evaluacion/*` exigen sesión; las `/api/admin/evaluacion*` exigen **rol admin** (`soloAdmin`).
- El `'﻿'` (BOM) antes del CSV hace que Excel lo abra con acentos correctos.

---

## 6. Cliente: `app/js/evaluacion.js`

Está en **dos capas**: un **núcleo sin DOM** (estado y reglas, se prueba con Node) y una **interfaz** (solo navegador).

### 6.1 Definición de las tareas

```js
const TAREAS = [
  { id: 'T1', titulo: 'Completar un combate',
    texto: 'Desde el Dojo, abre un combate, revisa el mensaje y decide qué harías. Termina al leer el debrief del sensei.',
    ruta: ['P05', 'P06', 'P07', 'P08', 'P09'], // pantallas esperadas; cualquier otra cuenta como desvío
    completa: (vistas, id) => id === 'P09' },
  { id: 'T2', titulo: 'Unirte al torneo y ver el tablero',
    texto: 'Desde el Dojo, entra a Salas, únete al torneo de la sala y mira el tablero de cinturones.',
    ruta: ['P05', 'P11', 'P12', 'P13'],
    completa: vistas => vistas.includes('P12') && vistas.includes('P13') },
];
```

- `ruta` es el camino esperado; entrar a una pantalla fuera de esa lista suma un **error**.
- `completa` es la condición de término: T1 termina al llegar al debrief (`P09`); T2, al haber visto torneo (`P12`) **y** tablero (`P13`).
- Los códigos `P05`, `P11`… son las pantallas del flujo de la app (Dojo, Salas, Torneo, Tablero…).

### 6.2 El núcleo: activar el modo y medir

```js
iniciar(search = '') {
  const p = new URLSearchParams(search).get('eval');
  if (p === '0') { e = null; guardar(); return false; }
  if (p !== null) {
    const pedido = p.toUpperCase();
    // ?eval=CODIGO: otra persona o código distinto empieza de cero; el mismo código retoma donde iba.
    // ?eval=1: retoma la sesión en curso; si no hay una (o ya terminó), crea un código nuevo.
    if (CODIGO.test(pedido)) { if (!e || e.codigo !== pedido) e = nuevo(pedido); }
    else if (!e || e.fase === 'fin') e = nuevo(generar());
    guardar();
  }
  return !!e;
},

empezar(pantalla) {
  if (!e || e.fase !== 'listo') return;
  Object.assign(e, { fase: 'curso', t0: ahora(), pasos: [{ p: pantalla, t: 0 }], vistas: [pantalla], errores: 0, resultado: null });
  guardar();
},

/** Cada cambio de pantalla. Devuelve 'completada' si con esta pantalla se cumplió la tarea en curso. */
navegar(id, resultadoCombate) {
  if (!e || e.fase !== 'curso') return null;
  const t = TAREAS[e.tarea];
  if (e.pasos.length < 200) e.pasos.push({ p: id, t: Math.min(ahora() - e.t0, 3_600_000) });
  if (!e.vistas.includes(id)) e.vistas.push(id);
  if (!t.ruta.includes(id)) e.errores++;
  let fin = null;
  if (t.completa(e.vistas, id)) {
    if (t.id === 'T1' && resultadoCombate && resultadoCombate.ok === false) e.errores++; // eligió mal la acción
    this.cerrar(true); fin = 'completada';
  }
  guardar();
  return fin;
},
```

- **Máquina de estados** por fases (cada fase es un valor de `e.fase`):

```mermaid
stateDiagram-v2
  [*] --> consentimiento: se abre el enlace con eval
  consentimiento --> listo: acepta el consentimiento
  consentimiento --> [*]: no quiere participar
  listo --> curso: pulsa Empezar y arranca el cronometro
  curso --> preguntas: cumple la tarea o pulsa No puedo
  preguntas --> listo: envia u omite el ASQ y queda otra tarea
  preguntas --> final: envia u omite el ASQ de la ultima tarea
  final --> fin: envia el SUS
  fin --> [*]
```

- **El cronómetro empieza al pulsar «Empezar»** (`t0: ahora()`), no al abrir la app. `navegar` solo cuenta si la fase es `curso`: **lo que el usuario haga antes de pulsar «Empezar» no se mide.** Esto explica el hallazgo H7 (USUARIO-4 abrió el tablero antes de «Empezar» y no quedó registrada su T2).
- **Errores** = pantallas fuera de la `ruta` esperada, más una acción incorrecta en T1. **Limitación conocida:** volver a una pantalla que sí está en la ruta (por ejemplo Torneo → Salas) no cuenta, por eso el contador marcó 0 aunque los usuarios dieron un rodeo (recomendación 6 del informe).
- El estado se guarda en `localStorage` en cada paso, así que **sobrevive a recargar la página**.
- `?eval=0` apaga el modo y borra el estado.

### 6.3 Barra de tarea y cuestionarios

```js
function barra(e) {
  const t = TAREAS[e.tarea], n = `Tarea ${e.tarea + 1} de ${TAREAS.length}`;
  if (e.fase === 'listo')  return `<div class="evbar" ...><div><b>🧪 ${n}: ${ctx.esc(t.titulo)}</b>...</div><button class="btn primary" onclick="EVAL.empezar()">Empezar</button></div>`;
  if (e.fase === 'curso')  return `<div class="evbar" ...>...<button class="btn ghost" onclick="EVAL.abandonar()">No puedo</button></div>`;
  if (e.fase === 'preguntas') return `<div class="evbar ok" ...><b>✅ ${n} terminada</b>...<button ... onclick="EVAL.abrirASQ()">Responder</button></div>`;
  if (e.fase === 'final')  return `<div class="evbar ok" ...><b>🎉 Última parte</b>...<button ... onclick="EVAL.irFinal()">Continuar</button></div>`;
  return '';
}
```

La barra cambia según la fase: **Empezar** (listo) → **No puedo** (en curso) → **Responder** (terminada) → **Continuar** (final).

```js
const likert = (nombre, texto, max, izq, der) => `<fieldset class="likert"><legend>${ctx.esc(texto)}</legend>
  <div class="escala">${Array.from({ length: max }, (_, i) => `<label><input type="radio" name="${nombre}" value="${i + 1}"><span>${i + 1}</span></label>`).join('')}</div>
  <div class="extremos" aria-hidden="true"><span>${izq}</span><span>${der}</span></div></fieldset>`;
```

Una sola función genera todas las escalas (ASQ de 7 puntos y SUS de 5). Usa `<fieldset>`, `<legend>` y botones de radio: **accesible con teclado y lector de pantalla**. `ctx.esc()` escapa el texto.

Los cuestionarios están definidos como arreglos: `ASQ` (3 ítems de Lewis, 1991), `SUS` (10 ítems de Brooke, 1996, en español) y `EXTRAS` (utilidad y seguir usándola, de `docs/07-criterios-usabilidad.md`).

### 6.4 Validación en el cliente y envío

```js
function enviarASQ(m, omitir) {
  let asq = null;
  if (!omitir) {
    asq = ASQ.map((_, i) => { const x = m.querySelector(`input[name="a${i}"]:checked`); return x ? Number(x.value) : null; });
    if (asq.includes(null)) { m.querySelector('#everr').textContent = 'Responde las 3 preguntas o toca «Omitir preguntas».'; return false; }
  }
  enviar(N.datosTarea(asq, m.querySelector('#evc').value), 'tarea');
  N.siguienteTarea();
  setTimeout(() => (N.estado().fase === 'final' ? ctx.go('PEV') : ctx.render()), 0);
  return undefined;
}
```

El usuario puede **responder las 3 preguntas o «Omitir preguntas»**; en este último caso se envía `asq: null` y la tarea queda registrada igual (así quedó el ASQ de T1 de USUARIO-3). En el SUS todas las respuestas son obligatorias salvo el comentario.

### 6.5 Panel del administrador

`vistaAdmin(r)` dibuja la pestaña **Evaluación**: tareas, SUS con ✅/❌ según la meta, utilidad, comentarios, calidad de los datos (muestra, alfa) y los botones **CSV** e **Informe .md**.

---

## 7. Cliente: `app/js/api.js` (envío con cola propia)

```js
evaluacion: {
  cola: () => LS.get('cyberdojo_eval_cola', []),
  async enviar(ruta, datos) {
    try { await pedir('POST', ruta, datos); return true; } catch (e) {
      if (e.offline || e.status === 401) { LS.set('cyberdojo_eval_cola', [...API.evaluacion.cola(), { ruta, datos }]); return false; }
      console.warn('[evaluación] el servidor rechazó el registro:', e.message);
      return null;
    }
  },
  tarea: d => API.evaluacion.enviar('/api/evaluacion/tarea', d),
  final: d => API.evaluacion.enviar('/api/evaluacion/final', d),
  async reenviar() { /* recorre la cola; si sigue sin red o sin sesión, conserva lo restante */ },
},
```

- **Sin red o con la sesión vencida (401)**, el envío no se pierde: queda en una **cola propia** en `localStorage` (`cyberdojo_eval_cola`) y se reintenta solo.
- **Sobrevive a «Cerrar sesión»** porque tiene su propia clave, separada de la cola de combates.
- Como el servidor **descarta duplicados**, reintentar es seguro.
- En `API.admin` se agregaron `evaluacion()`, `evaluacionCsv()` y `evaluacionInforme()`; las dos últimas descargan un `Blob` con el token de administrador.

---

## 8. Cliente: `app/js/app.js` (los ganchos)

Son cambios pequeños para **enganchar** el modo evaluación sin tocar el resto de la lógica:

```js
const SIN_NAV = ['P01', 'P02', 'P03', 'P04', 'P07', 'P08', 'P09', 'P12', 'P15', 'PEV'];   // PEV sin barra de navegación

let U = Object.assign(RG.perfilVacio(), API.LS.get('cyberdojo_perfil')); // completa perfiles guardados por versiones anteriores
// ...
R.PEV = () => shell('Tu opinión', EVAL.cuerpoFinal()); // cuestionario final (no está en el selector «Ir a»)
// ...
window.go = id => {
  // ...
  S.screen = id; S.parcial = '';
  EVAL.alNavegar(id, S);          // cada cambio de pantalla alimenta la medición
  render(); window.scrollTo(0, 0);
};
// ... al final de render():
EVAL.alRenderizar();              // dibuja la barra de tarea
// ... al arrancar:
EVAL.conectar({ S, modal, cerrarModal, go: id => window.go(id), render, esc, toast });
EVAL.iniciar();                   // lee ?eval de la URL; sin él, la app no cambia en nada
```

| Gancho | Para qué |
| :--- | :--- |
| `EVAL.alNavegar(id, S)` en `window.go` | Cada vez que el usuario cambia de pantalla, el núcleo registra paso, tiempo y errores. |
| `EVAL.alRenderizar()` al final de `render()` | Dibuja la barra de tarea encima de la vista. |
| `R.PEV` | Pantalla nueva «Tu opinión» con el SUS final. |
| Pestaña `evaluacion` en el panel admin | Carga `API.admin.evaluacion()` y muestra `EVAL.vistaAdmin`. |
| `Object.assign(RG.perfilVacio(), …)` | **Corrección de un fallo previo** (`6bbca4c`): un perfil guardado por una versión anterior no tenía campos nuevos y rompía la app. |

---

## 9. Estilos y caché offline

```css
body.evaluando .presenter{display:none}
body.evaluando #vista{flex-direction:column}   /* fix 0efdc21: la barra tapaba la app porque #vista es una fila flex */
.evbar{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;background:var(--warnbg);...}
.escala{display:flex;gap:4px}
.escala input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.escala input:checked+span{background:var(--brand);border-color:var(--brand);color:#fff}
.escala input:focus-visible+span{outline:3px solid var(--focus);outline-offset:2px}
```

- **El fix `0efdc21`** corrige un defecto real que encontramos al probar: en `main`, `#vista` es un contenedor en fila, y la barra de evaluación quedaba a un lado y tapaba la app. Con `body.evaluando #vista{flex-direction:column}` la barra va arriba.
- Cada botón de la escala mide **mínimo 44 px** (objetivo táctil recomendado) y tiene foco visible con teclado.
- En `app/sw.js` se agregó `./js/evaluacion.js` a la lista de archivos cacheados y se subió la versión de la caché a `cyberdojo-v0.5.1`, para que los clientes descarguen la versión nueva.

---

## 10. Scripts de ejecución de la evaluación

Flujo completo de una evaluación con los cuatro scripts:

```mermaid
flowchart TD
  A["levantar-usuarios.sh N<br/>servidor con base de datos nueva"] --> B["usuario-simulado.mjs, uno por usuario<br/>navegador en los puertos 9101 a 910N"]
  B --> C["Cada usuario recorre la app<br/>capturas y registro.jsonl por usuario"]
  C --> D["La app guarda los envíos<br/>en db.evaluaciones"]
  D --> E["exportar-evaluacion.mjs<br/>baja CSV, informe y JSON a docs/"]
  E --> F["levantar-usuarios.sh parar<br/>cierra navegadores y servidor"]
```

### 10.1 `scripts/usuario-simulado.mjs`: un navegador por usuario

Abre CyberDojo en un navegador real (Playwright, 420 × 880 px = formato celular) y lo expone como un servicio HTTP local. **Describe la pantalla como texto con los elementos numerados** y acepta acciones. Así quien lo maneja solo ve lo que vería una persona: títulos, textos, botones y campos; no ve el código.

```bash
node scripts/usuario-simulado.mjs --codigo USUARIO-1 --puerto 9101 --base http://127.0.0.1:8098
```

| Endpoint | Acción |
| :--- | :--- |
| `GET /ver` | Devuelve la pantalla actual |
| `POST /clic?n=3` | Pulsa el elemento 3 |
| `POST /escribir?n=5` + `texto=...` | Escribe en el campo 5 |
| `POST /escala?n=2&v=4` | Marca el valor 4 en la escala 2 |
| `POST /fin` | Guarda la última captura y cierra |

La parte clave es `leerPantalla()`, que numera los elementos interactivos:

```js
const leerPantalla = () => page.evaluate(() => {
  const visible = e => !!(e.offsetParent || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  document.querySelectorAll('[data-ag]').forEach(e => e.removeAttribute('data-ag'));
  const modal = document.querySelector('#modal'), hayModal = !!(modal && visible(modal));
  const raiz = hayModal ? modal : document.body;           // si hay un aviso abierto, solo se ven sus elementos
  const elems = []; let n = 0;
  for (const e of raiz.querySelectorAll('button, a[href], input:not([type=radio]):not([type=hidden]):not([type=checkbox]), textarea, select, fieldset.likert, [role=tab]')) {
    if (!visible(e) || e.disabled) continue;
    n++; e.setAttribute('data-ag', String(n));            // marca el elemento con su número
    // ... arma la descripción: «[3] botón: Empezar», «[5] escala «…»: elige de 1 a 7», etc.
  }
  // ...
});
```

Cada acción se guarda con hora, tipo, elemento y pantalla en `registro.jsonl`, y **se guarda una captura por cada cambio de pantalla**:

```js
const registrar = o => appendFileSync(join(SALIDA, 'registro.jsonl'), JSON.stringify({ t: new Date().toISOString(), ...o }) + '\n');
// en mostrar(): si cambió la «firma» de la pantalla (título + barra + aviso), se toma una captura numerada
```

Limitación conocida (documentada en el protocolo): los números de los elementos **se reasignan en cada lectura**; si la pantalla cambia entre la lectura y el clic, responde «No existe el elemento». Es un problema de esta herramienta, no de la app evaluada.

### 10.2 `scripts/levantar-usuarios.sh`

```bash
PORT="$PUERTO_APP" DB_FILE="$DB" LLM_PROVIDER=mock setsid nohup node src/server/index.js > ... &
for i in $(seq 1 "$N"); do
  setsid nohup node scripts/usuario-simulado.mjs --codigo "USUARIO-$i" --puerto "910$i" --base "http://127.0.0.1:$PUERTO_APP" > ... &
done
```

- Levanta el servidor con una **base de datos temporal nueva** (`DB_FILE` en la carpeta temporal): **no toca `data/runtime/db.json`**.
- `LLM_PROVIDER=mock` usa el generador de escenarios local, sin IA externa.
- Lanza un navegador por usuario en los puertos 9101, 9102…
- `scripts/levantar-usuarios.sh parar` cierra todo.

### 10.3 `scripts/exportar-evaluacion.mjs`

```js
const login = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: ADMIN, org: ORG }) });
const { token } = await login.json();
const pedir = async ruta => { const r = await fetch(BASE + ruta, { headers: { authorization: 'Bearer ' + token } }); /* ... */ return r.text(); };
writeFileSync(join(SALIDA, 'resultados.csv'), await pedir('/api/admin/evaluacion.csv'));
writeFileSync(join(SALIDA, 'informe-generado.md'), await pedir('/api/admin/evaluacion.md'));
writeFileSync(join(SALIDA, 'resumen.json'), JSON.stringify(JSON.parse(await pedir('/api/admin/evaluacion')), null, 2) + '\n');
```

Entra como administrador de la demo y baja **exactamente lo que descargaría el botón del panel** (CSV, informe y JSON), de modo que los archivos de `docs/` son los de la app, no calculados aparte.

### 10.4 `scripts/corrida-evaluacion.mjs` y `Makefile`

`make corrida` recorre la app de punta a punta con Playwright (T1, T2, ASQ, SUS, panel admin y descargas) y guarda capturas, CSV e informe en `docs/evaluacion-usabilidad/prueba-del-instrumento/`. Sirve para **comprobar, después de cualquier cambio de código, que la medición sigue funcionando**. Sus tiempos son los de un guion: **no cuenta como evaluación**.

```make
probar: limpio urls            # deja la base limpia, muestra los enlaces e inicia el servidor
	PORT=$(PUERTO) npm start
test:
	node --test test/evaluacion.test.js test/llm.test.js test/reglas.test.js
corrida:
	node scripts/corrida-evaluacion.mjs
```

---

## 11. Pruebas: `test/evaluacion.test.js`

16 pruebas; todas pasan (la ejecución completa con las de LLM y reglas da 35 de 35).

| Grupo | Qué comprueba |
| :--- | :--- |
| SUS | Casos de referencia: todo mejor = 100, todo peor = 0, todo neutro = 50. |
| Validación | Normaliza el código a mayúsculas, rechaza rangos inválidos, descarta pasos inválidos, limpia `<>` del comentario, exige 10 SUS y 2 extras. |
| Resumen y CSV | Tasas, medias solo de tareas completadas, CSV sin comentarios. |
| Rúbrica 4.2 | Wilson, alfa de Cronbach, eficiencia, dispersión y control de la muestra. |
| Informe | Trae las cinco secciones 4.1 a 4.5, las fórmulas y marca lo pendiente. |
| API | Guardar exige sesión y descarta duplicados; resumen y CSV solo para administrador. |
| Núcleo | `?eval` activa o no el modo, retoma la sesión, sobrevive a recargar, T1 y T2 se completan en su pantalla, abandonar registra no completada, rechazar el consentimiento no guarda nada. |

```bash
make test        # node --test test/evaluacion.test.js test/llm.test.js test/reglas.test.js
```

---

## 12. Preguntas probables del profesor

**¿Por qué la evaluación está dentro de la app y no en una hoja aparte?**
Para que el usuario solo use la app y la medición sea automática: la app cronometra, cuenta errores y pantallas y pregunta el ASQ y el SUS en el momento justo. Se evitan errores de anotación a mano.

**¿Cómo se asegura que no afecte a los usuarios normales?**
Todo se activa solo con `?eval` en el enlace. Sin él, `iniciar()` devuelve `false`, no se dibuja barra y no se envía nada.

**¿Dónde se calcula el SUS y por qué en el servidor?**
En `puntajeSUS()` de `src/server/evaluacion.js`. El servidor lo recalcula en vez de aceptar el valor del cliente, para que un cliente modificado no pueda mandar un puntaje falso.

**¿Qué pasa si el usuario pierde la conexión?**
El envío queda en una cola propia (`cyberdojo_eval_cola`) y se reintenta. Como el servidor descarta duplicados por `(tipo, participante, tarea)`, reintentar no duplica datos.

**¿Cómo se cuentan los errores?**
Entrar a una pantalla fuera de la ruta esperada de la tarea, más una acción incorrecta en T1. Limitación: volver a una pantalla de la ruta no cuenta; por eso el contador marcó 0 en T2 pese al rodeo que dieron los usuarios.

**¿Por qué el tablero de la tarea 2 no quedó registrado en un usuario?**
El tiempo y los pasos solo se registran en la fase «en curso», después de pulsar «Empezar». Si el usuario hace los pasos antes, no cuentan. Es el hallazgo H7 del informe.

**¿Por qué intervalo de Wilson y no el normal?**
Con muestras de 5 casos y proporciones cercanas a 100 %, el intervalo normal es degenerado. Wilson sirve con muestras pequeñas.

**¿Por qué el alfa de Cronbach sale bajo?**
Con 3 ítems por tarea y 8 respuestas el alfa es inestable (dio 0,32); el SUS con 4 casos no es interpretable. Se declara como limitación y la conclusión se apoya en el SUS.

**¿Se tocó la lógica del juego (combates, torneos)?**
No. Los cambios en `app/js/app.js` son ganchos (`alNavegar`, `alRenderizar`, la pantalla `PEV`, la pestaña admin) y una corrección del perfil guardado. La barra de tarea y los cuestionarios viven en `app/js/evaluacion.js`.

**¿Qué defecto encontraron en la app al evaluarla?**
Dos antes de las sesiones: la barra de tarea tapaba la app por el layout en fila (corregido en `0efdc21`) y los perfiles guardados por versiones anteriores rompían el arranque (corregido en `6bbca4c`). Durante las sesiones salieron los hallazgos H1 a H7 del informe, que **no están corregidos todavía**.

**¿Cómo se reproduce todo?**
```bash
scripts/levantar-usuarios.sh 5                                    # servidor con base nueva + 5 navegadores
node scripts/exportar-evaluacion.mjs --base http://127.0.0.1:8098 # baja CSV, informe y JSON
make test                                                          # pruebas
```
