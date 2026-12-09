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

/** Resumen agregado. Los tiempos solo cuentan las tareas completadas. Nada identifica a la persona: solo su código. */
export function resumenEvaluacion(registros = []) {
  const tareas = registros.filter(r => r.tipo === 'tarea');
  const finales = registros.filter(r => r.tipo === 'final');
  const porTarea = TAREAS.map(id => {
    const rs = tareas.filter(r => r.tarea === id);
    const ok = rs.filter(r => r.completada);
    const asq = rs.filter(r => r.asq).map(r => media(r.asq));
    return { tarea: id, participantes: rs.length, completadas: ok.length,
      tasa_finalizacion: rs.length ? Math.round(ok.length / rs.length * 100) : null,
      sin_errores: rs.length ? Math.round(rs.filter(r => r.completada && r.errores === 0).length / rs.length * 100) : null,
      segundos_prom: r1(media(ok.map(r => r.ms / 1000))), errores_prom: r2(media(rs.map(r => r.errores))), asq_prom: r2(media(asq)) };
  });
  const sus = finales.map(r => r.puntaje_sus);
  const util = media(finales.map(r => r.extras[0])), seguir = media(finales.map(r => r.extras[1]));
  const susProm = media(sus);
  return {
    participantes: new Set(registros.map(r => r.participante)).size,
    tareas: porTarea,
    sus: { n: sus.length, prom: r1(susProm), min: sus.length ? Math.min(...sus) : null, max: sus.length ? Math.max(...sus) : null,
      meta: META_SUS, cumple: susProm == null ? null : susProm >= META_SUS },
    extras: { utilidad_prom: r2(util), seguir_usando_prom: r2(seguir), meta: META_EXTRA,
      cumple: util == null ? null : util >= META_EXTRA && seguir >= META_EXTRA },
    comentarios: registros.filter(r => r.comentario).map(r => ({ participante: r.participante, donde: r.tipo === 'tarea' ? r.tarea : 'final', texto: r.comentario })),
    nota: 'Datos anónimos: cada persona se identifica solo con el código que tenía en su enlace. ASQ: 1 = totalmente de acuerdo (mejor), 7 = en desacuerdo. SUS: 0 a 100.',
  };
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
