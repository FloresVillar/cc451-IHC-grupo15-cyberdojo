// Evaluación de usabilidad dentro de la app ("modo evaluación"): validación de lo que envía el cliente,
// puntajes de los cuestionarios y resumen para el administrador. Sin dependencias ni acceso a la base:
// el router de app.js guarda los registros en db.evaluaciones y llama a estas funciones.
//
// Instrumentos (ver docs/07-criterios-usabilidad.md):
//  - ASQ tras cada tarea: 3 ítems, 1 a 7, donde 1 = totalmente de acuerdo (mejor), como en el informe del Lab13.
//  - SUS al final: 10 ítems, 1 a 5 (1 = totalmente en desacuerdo, 5 = totalmente de acuerdo). Meta del proyecto: >= 75.
//  - Dos preguntas extra del documento de criterios (utilidad y ganas de seguir usándola), 1 a 5. Meta: >= 4.

export const TAREAS = ['T1', 'T2'];
export const META_SUS = 75;
export const META_EXTRA = 4;

const CODIGO = /^[A-Z0-9][A-Z0-9-]{2,11}$/; // sin guion al inicio: el código va al CSV y no debe parecer fórmula
const PANTALLA = /^P\d{2}$|^PEV$/;
const entero = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const lista = (v, n, min, max) => Array.isArray(v) && v.length === n && v.every(x => entero(x, min, max));
const texto = (v, max) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, max);
const media = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const r1 = x => (x == null ? null : Math.round(x * 10) / 10);
const r2 = x => (x == null ? null : Math.round(x * 100) / 100);

/** SUS estándar: ítems impares suman (valor - 1), pares suman (5 - valor); el total se multiplica por 2.5. */
export function puntajeSUS(items) {
  return items.reduce((s, v, i) => s + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5;
}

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

export function validarFinal(b = {}) {
  const participante = String(b.participante || '').toUpperCase();
  if (!CODIGO.test(participante)) return { error: 'Código de participante inválido (3 a 12 letras, números o guiones)' };
  if (!lista(b.sus, 10, 1, 5)) return { error: 'El SUS lleva 10 respuestas entre 1 y 5' };
  if (!lista(b.extras, 2, 1, 5)) return { error: 'Las preguntas adicionales llevan 2 respuestas entre 1 y 5' };
  return { tipo: 'final', participante, sus: b.sus, extras: b.extras, puntaje_sus: puntajeSUS(b.sus), comentario: texto(b.comentario, 500) };
}

export const MUESTRA_MINIMA = 5; // la rúbrica pide al menos 5 usuarios externos

const mediana = xs => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const desvio = xs => { if (xs.length < 2) return null; const m = media(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)); };
/** Intervalo de Wilson al 95 % para una proporción k/n, en porcentaje. Sirve con muestras pequeñas. */
export function intervaloWilson(k, n) {
  if (!n) return null;
  const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return [Math.round(Math.max(0, c - h) * 100), Math.round(Math.min(1, c + h) * 100)];
}
/** Alfa de Cronbach: filas = un caso por fila, columnas = ítems. Null si hay menos de 3 casos (con 2 el valor no dice nada) o no hay varianza. */
export function alfaCronbach(filas) {
  if (filas.length < 3) return null;
  const k = filas[0].length, vz = xs => { const m = media(xs); return xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1); };
  const total = vz(filas.map(f => f.reduce((a, b) => a + b, 0)));
  if (!total) return null;
  const suma = Array.from({ length: k }, (_, j) => vz(filas.map(f => f[j]))).reduce((a, b) => a + b, 0);
  return r2(k / (k - 1) * (1 - suma / total));
}
export const interpretarSUS = p => (p == null ? null : p >= 85 ? 'excelente' : p >= 73 ? 'buena' : p >= 52 ? 'aceptable' : 'deficiente');

/** Resumen agregado. Los tiempos solo cuentan las tareas completadas. Nada identifica a la persona: solo su código. */
export function resumenEvaluacion(registros = []) {
  const tareas = registros.filter(r => r.tipo === 'tarea');
  const finales = registros.filter(r => r.tipo === 'final');
  const porTarea = TAREAS.map(id => {
    const rs = tareas.filter(r => r.tarea === id);
    const ok = rs.filter(r => r.completada);
    const asq = rs.filter(r => r.asq).map(r => media(r.asq));
    const seg = ok.map(r => r.ms / 1000);
    return { tarea: id, participantes: rs.length, completadas: ok.length,
      tasa_finalizacion: rs.length ? Math.round(ok.length / rs.length * 100) : null,
      exito_ic95: intervaloWilson(ok.length, rs.length),
      sin_errores: rs.length ? Math.round(rs.filter(r => r.completada && r.errores === 0).length / rs.length * 100) : null,
      segundos_prom: r1(media(seg)), segundos_mediana: r1(mediana(seg)), segundos_de: r1(desvio(seg)),
      // Eficiencia basada en el tiempo (Tullis y Albert): media de (logrado / segundos) por intento, en objetivos por minuto.
      eficiencia_obj_min: rs.length ? r2(media(rs.map(r => (r.completada && r.ms > 0 ? 60000 / r.ms : 0)))) : null,
      errores_prom: r2(media(rs.map(r => r.errores))), asq_prom: r2(media(asq)) };
  });
  const sus = finales.map(r => r.puntaje_sus);
  const util = media(finales.map(r => r.extras[0])), seguir = media(finales.map(r => r.extras[1]));
  const susProm = media(sus);
  const asqFilas = tareas.filter(r => r.asq).map(r => r.asq);
  const nPart = new Set(registros.map(r => r.participante)).size;
  return {
    participantes: nPart,
    muestra: { requerida: MUESTRA_MINIMA, cumple: nPart >= MUESTRA_MINIMA },
    confiabilidad: { sus_alfa: alfaCronbach(finales.map(r => r.sus.map((v, i) => (i % 2 === 0 ? v - 1 : 5 - v)))), sus_n: finales.length,
      asq_alfa: alfaCronbach(asqFilas), asq_n: asqFilas.length },
    satisfaccion_general: { sus: r1(susProm), interpretacion: interpretarSUS(susProm), asq_prom: r2(media(asqFilas.map(media))) },
    tareas: porTarea,
    sus: { n: sus.length, prom: r1(susProm), min: sus.length ? Math.min(...sus) : null, max: sus.length ? Math.max(...sus) : null,
      meta: META_SUS, cumple: susProm == null ? null : susProm >= META_SUS },
    extras: { utilidad_prom: r2(util), seguir_usando_prom: r2(seguir), meta: META_EXTRA,
      cumple: util == null ? null : util >= META_EXTRA && seguir >= META_EXTRA },
    comentarios: registros.filter(r => r.comentario).map(r => ({ participante: r.participante, donde: r.tipo === 'tarea' ? r.tarea : 'final', texto: r.comentario })),
    nota: 'Datos anónimos: cada persona se identifica solo con el código que tenía en su enlace. ASQ: 1 = totalmente de acuerdo (mejor), 7 = en desacuerdo. SUS: 0 a 100.',
  };
}

/** Informe de evaluación del producto con la estructura de la rúbrica (4.1 a 4.5), listo para adjuntar al reporte.
 *  Todo lo calculado sale de los registros; lo que solo puede aportar el grupo (enlaces, roles, conclusiones finales) queda marcado «Pendiente». */
export function informeMarkdown(registros = [], { fecha = new Date().toISOString().slice(0, 10) } = {}) {
  const r = resumenEvaluacion(registros);
  const tareas = registros.filter(x => x.tipo === 'tarea');
  const f = (v, u = '') => (v == null ? '—' : v + u);
  const si = v => (v == null ? '—' : v ? 'sí' : 'no');
  const L = [];
  L.push(`# Reporte de evaluación del producto: CyberDojo`, '', `Generado por la propia app el ${fecha} (modo evaluación, \`?eval\`). Datos anónimos: cada persona figura solo con su código.`, '');
  L.push('## 4.1 Resumen ejecutivo del proceso de evaluación', '',
    `- Participantes con datos: **${r.participantes}** (la rúbrica pide al menos ${r.muestra.requerida} usuarios externos: **${r.muestra.cumple ? 'cumple' : 'NO cumple todavía'}**).`,
    '- Procedimiento: cada persona abre su enlace personal, acepta el consentimiento y la app la guía por 2 tareas (T1 completar un combate, T2 unirse al torneo y ver el tablero). Mide tiempo, errores y pantallas, pregunta el ASQ tras cada tarea y el SUS al final.',
    '- Enlaces a repositorio y videos: **Pendiente** (los aporta el grupo).', '');
  L.push('## 4.2 Medición del tiempo y el éxito por tarea y por participante', '',
    '| Participante | Tarea | Éxito | Tiempo (s) | Errores | ASQ prom. (1 = mejor) |', '|---|---|---|---|---|---|',
    ...tareas.map(x => `| ${x.participante} | ${x.tarea} | ${x.completada ? 'sí' : 'no'} | ${r1(x.ms / 1000)} | ${x.errores} | ${x.asq ? r2(media(x.asq)) : '—'} |`), '',
    '| Tarea | n | Éxito (IC 95 % de Wilson) | Tiempo medio (s) | Mediana (s) | Desv. est. (s) | Eficiencia (obj./min) | Errores prom. |', '|---|---|---|---|---|---|---|---|',
    ...r.tareas.map(t => `| ${t.tarea} | ${t.participantes} | ${f(t.tasa_finalizacion, ' %')}${t.exito_ic95 ? ` [${t.exito_ic95[0]}–${t.exito_ic95[1]}]` : ''} | ${f(t.segundos_prom)} | ${f(t.segundos_mediana)} | ${f(t.segundos_de)} | ${f(t.eficiencia_obj_min)} | ${f(t.errores_prom)} |`), '',
    `Confiabilidad (alfa de Cronbach): SUS ${f(r.confiabilidad.sus_alfa)} (n = ${r.confiabilidad.sus_n}), ASQ ${f(r.confiabilidad.asq_alfa)} (n = ${r.confiabilidad.asq_n}). Se calcula con 3 o más casos; con menos queda «—». Se considera aceptable un valor ≥ 0,70.`,
    'Los tiempos de la media, la mediana y la desviación solo cuentan las tareas completadas; la desviación necesita 2 o más. Una tarea abandonada con «No puedo» cuenta como no lograda.',
    'Roles asumidos por los miembros del grupo (facilitador, observador, anotador…): **Pendiente**.', '');
  L.push('## 4.3 Medición de la satisfacción', '', '**Cuestionarios estándar usados**', '',
    '- **ASQ** (After-Scenario Questionnaire), 3 ítems tras cada tarea, escala 1–7 donde 1 = totalmente de acuerdo (mejor). Puntaje de la tarea = media de los 3 ítems.',
    '- **SUS** (System Usability Scale), 10 ítems, escala 1–5. Fórmula: puntaje = 2,5 × [Σ(ítems impares − 1) + Σ(5 − ítems pares)], de 0 a 100. Meta del proyecto: ≥ 75.',
    '- 2 preguntas extra (utilidad y ganas de seguir usándola), escala 1–5, meta ≥ 4.', '',
    '| Medida | Resultado | Meta | ¿Cumple? |', '|---|---|---|---|',
    `| SUS (n = ${r.sus.n}) | ${f(r.sus.prom)} (mín ${f(r.sus.min)}, máx ${f(r.sus.max)}) | ≥ ${r.sus.meta} | ${si(r.sus.cumple)} |`,
    `| Utilidad percibida | ${f(r.extras.utilidad_prom, '/5')} | ≥ ${r.extras.meta} | ${si(r.extras.utilidad_prom == null ? null : r.extras.utilidad_prom >= r.extras.meta)} |`,
    `| Intención de seguir usándola | ${f(r.extras.seguir_usando_prom, '/5')} | ≥ ${r.extras.meta} | ${si(r.extras.seguir_usando_prom == null ? null : r.extras.seguir_usando_prom >= r.extras.meta)} |`, '',
    `**Satisfacción general:** SUS ${f(r.satisfaccion_general.sus)} (${f(r.satisfaccion_general.interpretacion)}; escala: ≥ 85 excelente, ≥ 73 buena, ≥ 52 aceptable, menor deficiente) y ASQ global ${f(r.satisfaccion_general.asq_prom, '/7')} (1 es lo mejor).`, '');
  const ef = r.tareas.filter(t => t.participantes);
  L.push('## 4.4 Medición de usabilidad (eficacia, eficiencia, satisfacción)', '', '| Dimensión | Indicador | Resultado |', '|---|---|---|',
    ...ef.map(t => `| Eficacia | Tasa de éxito ${t.tarea} = completadas / intentos | ${f(t.tasa_finalizacion, ' %')} |`),
    ...ef.map(t => `| Eficiencia | Tiempo medio ${t.tarea} · objetivos por minuto | ${f(t.segundos_prom, ' s')} · ${f(t.eficiencia_obj_min)} |`),
    ...ef.map(t => `| Eficiencia | Errores por intento ${t.tarea} | ${f(t.errores_prom)} |`),
    `| Satisfacción | SUS · ASQ | ${f(r.satisfaccion_general.sus)} · ${f(r.satisfaccion_general.asq_prom, '/7')} |`, '',
    'Eficiencia por tiempo = media de (objetivos logrados ÷ minutos empleados) sobre todos los intentos; un intento fallido aporta 0.', '');
  const coment = r.comentarios;
  L.push('## 4.5 Conclusiones y recomendaciones', '',
    `- Con ${r.participantes} participante(s), ${r.muestra.cumple ? 'la muestra alcanza el mínimo de la rúbrica' : `**la muestra no alcanza el mínimo de ${r.muestra.requerida}**: los resultados son indicativos, no concluyentes`}.`,
    ...ef.map(t => `- ${t.tarea}: éxito ${f(t.tasa_finalizacion, ' %')}, ${f(t.errores_prom)} error(es) por intento, tiempo medio ${f(t.segundos_prom, ' s')}.`),
    `- Satisfacción: SUS ${f(r.sus.prom)} frente a la meta de ${r.sus.meta} (${r.sus.cumple == null ? 'sin datos' : r.sus.cumple ? 'cumple' : 'no cumple'}).`,
    ...(coment.length ? ['', '**Comentarios de los participantes**', '', ...coment.map(c => `- ${c.participante} · ${c.donde}: ${c.texto}`)] : []), '',
    'Conclusiones y recomendaciones finales del grupo: **Pendiente** (redactarlas a partir de los hallazgos de arriba).', '');
  return L.join('\n');
}

/** CSV en dos bloques (tareas y cuestionario final), mismo estilo que /api/admin/metricas.csv. No incluye comentarios. */
export function csvEvaluacion(registros = []) {
  const tareas = registros.filter(r => r.tipo === 'tarea');
  const finales = registros.filter(r => r.tipo === 'final');
  const fila = a => a.map(v => (v == null ? '' : v)).join(',');
  return [
    fila(['participante', 'tarea', 'completada', 'segundos', 'errores', 'asq1', 'asq2', 'asq3', 'asq_prom']),
    ...tareas.map(r => fila([r.participante, r.tarea, r.completada ? 1 : 0, r1(r.ms / 1000), r.errores, ...(r.asq || ['', '', '']), r.asq ? r2(media(r.asq)) : ''])),
    '',
    fila(['participante', 'sus', ...Array.from({ length: 10 }, (_, i) => 'sus' + (i + 1)), 'utilidad', 'seguir_usando']),
    ...finales.map(r => fila([r.participante, r.puntaje_sus, ...r.sus, ...r.extras])),
  ].join('\n') + '\n';
}
