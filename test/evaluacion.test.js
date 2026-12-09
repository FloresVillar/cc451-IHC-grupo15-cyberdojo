// Modo evaluación: puntajes, validación, API (tareas, SUS, resumen y CSV del administrador) y la máquina de estados del cliente.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { crearStore } from '../src/server/store.js';
import { crearHub } from '../src/server/tiempo-real.js';
import { crearApp } from '../src/server/app.js';
import { crearGateway } from '../src/llm/gateway.js';
import { puntajeSUS, validarTarea, validarFinal, resumenEvaluacion, csvEvaluacion, informeMarkdown, intervaloWilson, alfaCronbach, interpretarSUS } from '../src/server/evaluacion.js';
import '../app/js/evaluacion.js'; // clásico: deja el núcleo en globalThis.EVAL

const { crearNucleo, TAREAS, ASQ, SUS } = globalThis.EVAL;

/* ---------------- puntajes y validación ---------------- */
test('SUS: casos de referencia (todo mejor = 100, todo peor = 0, todo neutro = 50)', () => {
  assert.equal(puntajeSUS([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]), 100);
  assert.equal(puntajeSUS([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), 0);
  assert.equal(puntajeSUS([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]), 50);
});

const tareaOk = (extra = {}) => ({ participante: 'ev-ab12', tarea: 'T1', completada: true, ms: 41000, errores: 1, asq: [2, 1, 3], pasos: [{ p: 'P05', t: 0 }, { p: 'P07', t: 5000 }], ...extra });

test('validarTarea: normaliza el código y rechaza datos fuera de rango', () => {
  assert.equal(validarTarea(tareaOk()).participante, 'EV-AB12');
  for (const malo of [{ participante: '-ab' }, { participante: 'a' }, { tarea: 'T9' }, { completada: 'si' }, { ms: -1 }, { ms: 9e9 }, { errores: 1.5 },
    { asq: [1, 2] }, { asq: [1, 2, 8] }, { asq: [0, 2, 3] }]) {
    assert.ok(validarTarea(tareaOk(malo)).error, JSON.stringify(malo));
  }
  assert.equal(validarTarea(tareaOk({ asq: null })).asq, null); // el ASQ se puede omitir
});

test('validarTarea: descarta pasos inválidos y limpia el comentario', () => {
  const d = validarTarea(tareaOk({ pasos: [{ p: 'P05', t: 0 }, { p: '<script>', t: 1 }, { p: 'P07', t: 'x' }], comentario: '  <b>hola</b>  ' }));
  assert.deepEqual(d.pasos, [{ p: 'P05', t: 0 }]);
  assert.equal(d.comentario, 'bhola/b');
});

test('validarFinal: exige 10 SUS (1-5) y 2 extras (1-5) y calcula el puntaje en el servidor', () => {
  const ok = { participante: 'EV-AB12', sus: [4, 2, 4, 2, 4, 2, 4, 2, 4, 2], extras: [4, 5] };
  assert.equal(validarFinal({ ...ok, puntaje_sus: 1 }).puntaje_sus, 75); // ignora el puntaje que mande el cliente
  assert.ok(validarFinal({ ...ok, sus: [1, 2, 3] }).error);
  assert.ok(validarFinal({ ...ok, sus: [6, 2, 4, 2, 4, 2, 4, 2, 4, 2] }).error);
  assert.ok(validarFinal({ ...ok, extras: [1] }).error);
});

test('resumen y CSV: tasas, medias solo de tareas completadas, sin comentarios en el CSV', () => {
  const regs = [
    { ...validarTarea(tareaOk()), fecha: 'x' },
    { ...validarTarea(tareaOk({ participante: 'EV-ZZ99', ms: 61000, errores: 0, asq: [1, 1, 1], comentario: 'me costó' })), fecha: 'x' },
    { ...validarTarea(tareaOk({ participante: 'EV-QQ77', completada: false, ms: 120000, errores: 3, asq: null })), fecha: 'x' },
    { ...validarFinal({ participante: 'EV-AB12', sus: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1], extras: [5, 4] }), fecha: 'x' },
  ];
  const r = resumenEvaluacion(regs);
  const t1 = r.tareas[0];
  assert.equal(r.participantes, 3);
  assert.equal(t1.participantes, 3); assert.equal(t1.completadas, 2); assert.equal(t1.tasa_finalizacion, 67);
  assert.equal(t1.segundos_prom, 51); // (41 + 61) / 2, sin la tarea abandonada
  assert.equal(t1.errores_prom, 1.33); assert.equal(t1.sin_errores, 33);
  assert.equal(t1.asq_prom, 1.5); // solo cuentan quienes respondieron: (2 + 1) / 2
  assert.equal(r.tareas[1].participantes, 0); assert.equal(r.tareas[1].tasa_finalizacion, null);
  assert.equal(r.sus.prom, 100); assert.equal(r.sus.cumple, true);
  assert.equal(r.extras.cumple, true);
  assert.deepEqual(r.comentarios, [{ participante: 'EV-ZZ99', donde: 'T1', texto: 'me costó' }]);
  const csv = csvEvaluacion(regs);
  assert.match(csv, /^participante,tarea,completada,segundos,errores,asq1,asq2,asq3,asq_prom\n/);
  assert.match(csv, /EV-AB12,T1,1,41,1,2,1,3,2\n/);
  assert.match(csv, /EV-QQ77,T1,0,120,3,,,,\n/);
  assert.match(csv, /EV-AB12,100,5,1,5,1,5,1,5,1,5,1,5,4\n/);
  assert.doesNotMatch(csv, /me costó/);
  assert.deepEqual(resumenEvaluacion([]).sus, { n: 0, prom: null, min: null, max: null, meta: 75, cumple: null });
});

/* ---------------- API ---------------- */
let srv, base, hub;
before(async () => {
  hub = crearHub();
  const app = crearApp({ env: { RATE_LIMIT: '10000' }, store: crearStore(null), gateway: crearGateway({ LLM_PROVIDER: 'mock' }), hub });
  srv = http.createServer(app);
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); // IPv4 explícito: en algunos entornos listen(0) abre solo IPv6 y fetch a 127.0.0.1 es rechazado
  base = `http://127.0.0.1:${srv.address().port}`;
});
after(() => { hub.cerrar(); srv.close(); });

const api = async (metodo, ruta, token, body, crudo = false) => {
  const r = await fetch(base + ruta, { method: metodo, headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return crudo ? r : { status: r.status, datos: await r.json() };
};
const login = async email => (await api('POST', '/api/auth/login', null, { email })).datos.token;

test('rúbrica 4.2: Wilson, alfa de Cronbach, eficiencia, dispersión y control de la muestra', () => {
  assert.deepEqual(intervaloWilson(5, 5), [57, 100]); // 5 de 5: aun así el intervalo no llega a ser 100 por abajo
  assert.deepEqual(intervaloWilson(0, 0), null);
  assert.equal(alfaCronbach([[1, 1, 1]]), null, 'con un solo caso no hay alfa');
  assert.equal(alfaCronbach([[2, 2], [2, 2]]), null, 'sin varianza no hay alfa');
  assert.equal(alfaCronbach([[1, 1], [2, 2], [3, 3]]), 1, 'ítems idénticos = consistencia perfecta');
  assert.equal(interpretarSUS(90), 'excelente'); assert.equal(interpretarSUS(75), 'buena'); assert.equal(interpretarSUS(60), 'aceptable'); assert.equal(interpretarSUS(40), 'deficiente');
  const t = (p, ms, completada) => ({ tipo: 'tarea', participante: p, tarea: 'T1', completada, ms, errores: 0, asq: [2, 2, 2], pasos: [], comentario: '' });
  const r = resumenEvaluacion([t('AAA', 30000, true), t('BBB', 60000, true), t('CCC', 90000, false)]);
  const t1 = r.tareas[0];
  assert.equal(t1.segundos_mediana, 45); assert.equal(t1.segundos_de, 21.2);
  assert.equal(t1.eficiencia_obj_min, 1, '(2 + 1 + 0) / 3 objetivos por minuto');
  assert.equal(t1.exito_ic95.length, 2);
  assert.deepEqual(r.muestra, { requerida: 5, cumple: false });
});

test('informe 4.1 a 4.5: trae las cinco secciones, las fórmulas y marca lo pendiente del grupo', () => {
  const md = informeMarkdown([{ tipo: 'tarea', participante: 'AAA', tarea: 'T1', completada: true, ms: 30000, errores: 1, asq: [2, 3, 2], pasos: [], comentario: 'texto libre' },
    { tipo: 'final', participante: 'AAA', sus: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1], extras: [5, 4], puntaje_sus: 100, comentario: '' }], { fecha: '2026-12-09' });
  for (const s of ['## 4.1', '## 4.2', '## 4.3', '## 4.4', '## 4.5']) assert.ok(md.includes(s), s);
  assert.ok(md.includes('2,5 ×') && md.includes('| AAA | T1 | sí | 30 | 1 |'));
  assert.ok(md.includes('NO cumple todavía') && md.includes('Pendiente'));
  assert.ok(!/\/home\/|[A-Z]:\\/.test(md), 'el informe no lleva rutas de la máquina');
});

test('API: guardar tareas y SUS exige sesión y descarta reintentos duplicados', async () => {
  assert.equal((await api('POST', '/api/evaluacion/tarea', null, tareaOk())).status, 401);
  const t = await login('evaluacion1@kallpa.test');
  assert.deepEqual((await api('POST', '/api/evaluacion/tarea', t, tareaOk())).datos, { ok: true });
  assert.deepEqual((await api('POST', '/api/evaluacion/tarea', t, tareaOk({ ms: 99 }))).datos, { ok: true, duplicado: true });
  assert.equal((await api('POST', '/api/evaluacion/tarea', t, tareaOk({ tarea: 'T2', ms: 80000 }))).datos.duplicado, undefined); // otra tarea del mismo código sí entra
  assert.equal((await api('POST', '/api/evaluacion/tarea', t, tareaOk({ ms: -5, participante: 'EV-NEW1' }))).status, 400);
  const final = { participante: 'EV-AB12', sus: [4, 2, 4, 2, 4, 2, 4, 2, 4, 2], extras: [4, 5], comentario: 'todo bien' };
  assert.deepEqual((await api('POST', '/api/evaluacion/final', t, final)).datos, { ok: true });
  assert.equal((await api('POST', '/api/evaluacion/final', t, final)).datos.duplicado, true);
  assert.equal((await api('POST', '/api/evaluacion/final', t, { ...final, sus: [1] })).status, 400);
});

test('API: el resumen y el CSV son solo para el administrador y salen con lo guardado', async () => {
  const colab = await login('rosa.quispe@kallpa.test');
  assert.equal((await api('GET', '/api/admin/evaluacion', colab)).status, 403);
  assert.equal((await api('GET', '/api/admin/evaluacion.csv', colab, null, true)).status, 403);
  const admin = await login('javier.huaman@kallpa.test');
  const r = (await api('GET', '/api/admin/evaluacion', admin)).datos;
  assert.equal(r.participantes, 1); assert.equal(r.tareas[0].completadas, 1); assert.equal(r.tareas[1].completadas, 1);
  assert.equal(r.sus.prom, 75); assert.equal(r.sus.cumple, true);
  const csv = await api('GET', '/api/admin/evaluacion.csv', admin, null, true);
  assert.equal(csv.status, 200); assert.match(csv.headers.get('content-disposition'), /cyberdojo_evaluacion\.csv/);
  const bytes = new Uint8Array(await csv.arrayBuffer());
  assert.deepEqual([...bytes.slice(0, 3)], [0xEF, 0xBB, 0xBF]); // BOM para que Excel lea las tildes
  assert.match(new TextDecoder().decode(bytes), /EV-AB12,T1,1,41,1,2,1,3,2/);
});

/* ---------------- núcleo del cliente (máquina de estados) ---------------- */
const memoria = () => { const m = new Map(); return { get: (k, d = null) => (m.has(k) ? JSON.parse(m.get(k)) : d), set: (k, v) => m.set(k, JSON.stringify(v)), del: k => m.delete(k) }; };
const nucleo = (LS = memoria(), reloj = { t: 1000 }) => ({ N: crearNucleo({ LS, ahora: () => reloj.t, azar: () => 0.5 }), LS, reloj });

test('núcleo: sin ?eval no hay modo evaluación; ?eval=1 genera código y ?eval=CODIGO lo respeta', () => {
  const { N } = nucleo();
  assert.equal(N.iniciar(''), false); assert.equal(N.activo(), false);
  assert.equal(N.iniciar('?eval=1'), true);
  assert.match(N.estado().codigo, /^EV-[A-Z0-9]{4}$/);
  assert.equal(N.estado().fase, 'consentimiento');
  const otro = nucleo().N; otro.iniciar('?eval=p03'); assert.equal(otro.estado().codigo, 'P03');
  N.iniciar('?eval=0'); assert.equal(N.activo(), false);
});

test('núcleo: ?eval=1 de nuevo retoma la sesión; un código distinto empieza de cero; tras terminar, ?eval=1 crea otro', () => {
  const { N } = nucleo();
  N.iniciar('?eval=AB12'); N.aceptar();
  N.iniciar('?eval=AB12'); assert.equal(N.estado().fase, 'listo');
  N.iniciar('?eval=1'); assert.equal(N.estado().codigo, 'AB12');
  N.iniciar('?eval=CD34'); assert.equal(N.estado().fase, 'consentimiento');
  N.aceptar(); N.estado().fase = 'fin';
  N.iniciar('?eval=1'); assert.notEqual(N.estado().codigo, 'CD34'); assert.equal(N.estado().fase, 'consentimiento');
});

test('núcleo: el progreso sobrevive a un recargo de la página (se guarda en el almacenamiento)', () => {
  const { N, LS, reloj } = nucleo();
  N.iniciar('?eval=AB12'); N.aceptar(); N.empezar('P05'); reloj.t += 4000; N.navegar('P07');
  const despues = crearNucleo({ LS, ahora: () => reloj.t });
  assert.equal(despues.activo(), true); assert.equal(despues.estado().fase, 'curso'); assert.equal(despues.estado().pasos.length, 2);
});

test('núcleo: T1 completa al llegar al debrief; mide tiempo y cuenta desvíos y la acción incorrecta como errores', () => {
  const { N, reloj } = nucleo();
  N.iniciar('?eval=AB12'); N.aceptar(); N.empezar('P05');
  reloj.t += 10_000; assert.equal(N.navegar('P06'), null);       // camino de combates: esperado
  reloj.t += 5_000; assert.equal(N.navegar('P14'), null);        // Ajustes: desvío (1 error)
  reloj.t += 5_000; assert.equal(N.navegar('P05'), null);
  reloj.t += 5_000; assert.equal(N.navegar('P07'), null);
  reloj.t += 15_000; assert.equal(N.navegar('P09', { ok: false }), 'completada'); // eligió mal: otro error
  const r = N.estado().resultado;
  assert.deepEqual({ c: r.completada, ms: r.ms, e: r.errores }, { c: true, ms: 40_000, e: 2 });
  assert.deepEqual(r.pasos.map(p => p.p), ['P05', 'P06', 'P14', 'P05', 'P07', 'P09']);
  assert.equal(N.estado().fase, 'preguntas');
  assert.equal(N.navegar('P05'), null); // ya no cuenta nada
});

test('núcleo: ASQ y envío de T1 → pasa a T2, que se completa al ver torneo y tablero; luego queda el SUS', () => {
  const { N } = nucleo();
  N.iniciar('?eval=AB12'); N.aceptar(); N.empezar('P05'); N.navegar('P07'); N.navegar('P09', { ok: true });
  const d1 = N.datosTarea([1, 2, 1], 'ok');
  assert.deepEqual({ p: d1.participante, t: d1.tarea, c: d1.completada, e: d1.errores, asq: d1.asq }, { p: 'AB12', t: 'T1', c: true, e: 0, asq: [1, 2, 1] });
  assert.equal(validarTarea(d1).error, undefined); // lo que arma el cliente pasa la validación del servidor
  N.siguienteTarea();
  assert.equal(N.estado().fase, 'listo'); assert.equal(N.tarea().id, 'T2');
  N.empezar('P05');
  assert.equal(N.navegar('P11'), null); assert.equal(N.navegar('P12'), null);
  assert.equal(N.navegar('P13'), 'completada');
  assert.equal(N.estado().resultado.errores, 0);
  const d2 = N.datosTarea(null, '');
  assert.equal(validarTarea(d2).error, undefined);
  N.siguienteTarea(); assert.equal(N.estado().fase, 'final');
  const df = N.datosFinal(Array(10).fill(3), [4, 4], '');
  assert.equal(validarFinal(df).error, undefined);
  N.terminar(); assert.equal(N.estado().fase, 'fin');
});

test('núcleo: abandonar registra la tarea como no completada y habilita las preguntas', () => {
  const { N, reloj } = nucleo();
  N.iniciar('?eval=AB12'); N.aceptar(); N.empezar('P05'); reloj.t += 30_000; N.abandonar();
  assert.deepEqual({ c: N.estado().resultado.completada, ms: N.estado().resultado.ms, f: N.estado().fase }, { c: false, ms: 30_000, f: 'preguntas' });
});

test('núcleo: rechazar el consentimiento desactiva el modo y no queda nada guardado', () => {
  const { N, LS } = nucleo();
  N.iniciar('?eval=AB12'); N.rechazar();
  assert.equal(N.activo(), false); assert.equal(LS.get('cyberdojo_eval'), null);
});

test('cuestionarios: 3 ítems ASQ, 10 ítems SUS y las dos tareas del Lab13', () => {
  assert.equal(ASQ.length, 3); assert.equal(SUS.length, 10);
  assert.deepEqual(TAREAS.map(t => t.id), ['T1', 'T2']);
});
