// CyberDojo · modo evaluación de usabilidad (opt-in).
// Se activa con un enlace con ?eval=1 (código de participante automático) o ?eval=CODIGO (el que asigne el evaluador).
// Entonces la propia app guía dos tareas (T1 y T2 del Lab13), mide tiempo, errores y pantallas recorridas, pregunta el ASQ
// al terminar cada tarea y el SUS al final, y lo envía al servidor. La persona solo usa la app: no cronometra ni anota nada.
// Sin ?eval la app se comporta exactamente igual que antes. Se identifica solo con el código; nunca con correo ni nombre.
//
// Dos capas: NUCLEO (estado y reglas, sin DOM; se prueba en Node) e interfaz (barra, modales y pantalla PEV; solo navegador).
(function (g) {
  'use strict';

  const CLAVE = 'cyberdojo_eval';
  const CODIGO = /^[A-Z0-9][A-Z0-9-]{2,11}$/;
  const FUERA_DE_TAREAS = ['P01', 'P02', 'P03', 'P04', 'PEV']; // el onboarding no se mide: las tareas parten del Dojo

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

  // ASQ (Lewis, 1991): 1 = totalmente de acuerdo (mejor), 7 = totalmente en desacuerdo, igual que en el informe del Lab13.
  const ASQ = ['En general, estoy satisfecho con la facilidad para completar esta tarea.',
    'En general, estoy satisfecho con el tiempo que me tomó completar esta tarea.',
    'En general, estoy satisfecho con la ayuda y los mensajes de la app mientras la hacía.'];
  // SUS (Brooke, 1996), adaptación habitual al español. 1 = totalmente en desacuerdo, 5 = totalmente de acuerdo.
  const SUS = ['Creo que me gustaría usar CyberDojo con frecuencia.',
    'Encontré CyberDojo innecesariamente complejo.',
    'Pensé que CyberDojo era fácil de usar.',
    'Creo que necesitaría el apoyo de un técnico para poder usar CyberDojo.',
    'Encontré que las diversas funciones de CyberDojo estaban bien integradas.',
    'Pensé que había demasiada inconsistencia en CyberDojo.',
    'Imagino que la mayoría de las personas aprenderían a usar CyberDojo muy rápidamente.',
    'Encontré CyberDojo muy incómodo de usar.',
    'Me sentí muy seguro usando CyberDojo.',
    'Necesité aprender muchas cosas antes de poder empezar con CyberDojo.'];
  // Preguntas adicionales de docs/07-criterios-usabilidad.md (utilidad y ganas de seguir usándola).
  const EXTRAS = ['Los ataques que practiqué se parecen a los que me pueden llegar en mi trabajo.', 'Me gustaría seguir usándola.'];

  /* ======================= NÚCLEO (sin DOM) ======================= */
  function crearNucleo({ LS, ahora = Date.now, azar = Math.random }) {
    let e = LS.get(CLAVE, null);
    const guardar = () => (e ? LS.set(CLAVE, e) : LS.del(CLAVE));
    const generar = () => 'EV-' + Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(azar() * 32)]).join('');
    const nuevo = codigo => ({ codigo, fase: 'consentimiento', tarea: 0, t0: 0, pasos: [], vistas: [], errores: 0, resultado: null });

    return {
      activo: () => !!e,
      estado: () => e,
      tarea: () => (e ? TAREAS[Math.min(e.tarea, TAREAS.length - 1)] : null),

      /** Lee ?eval de la URL. Devuelve true si el modo evaluación queda activo. */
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
      aceptar() { if (e && e.fase === 'consentimiento') { e.fase = 'listo'; guardar(); } },
      rechazar() { e = null; guardar(); },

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
      abandonar() { if (e && e.fase === 'curso') { this.cerrar(false); guardar(); } },
      cerrar(completada) {
        e.resultado = { completada, ms: Math.min(ahora() - e.t0, 3_600_000), errores: Math.min(e.errores, 99), pasos: e.pasos.slice() };
        e.fase = 'preguntas';
      },

      /** Datos de la tarea que acaba de terminar (antes de avanzar a la siguiente). */
      datosTarea(asq, comentario) {
        const r = e.resultado;
        return { participante: e.codigo, tarea: TAREAS[e.tarea].id, completada: r.completada, ms: r.ms, errores: r.errores, pasos: r.pasos, asq, comentario: comentario || '' };
      },
      siguienteTarea() {
        if (e.tarea + 1 < TAREAS.length) { Object.assign(e, { tarea: e.tarea + 1, fase: 'listo', resultado: null, pasos: [], vistas: [], errores: 0 }); } else { e.fase = 'final'; }
        guardar();
      },
      datosFinal: (sus, extras, comentario) => ({ participante: e.codigo, sus, extras, comentario: comentario || '' }),
      terminar() { e.fase = 'fin'; guardar(); },
    };
  }

  /* ======================= INTERFAZ (solo navegador) ======================= */
  const N = crearNucleo({ LS: g.API ? g.API.LS : { get: (k, d) => d, set() {}, del() {} } });
  let ctx = null; // { S, modal, cerrarModal, go, render, esc, toast }, lo entrega app.js con conectar()
  const $ = s => document.querySelector(s);

  const likert = (nombre, texto, max, izq, der) => `<fieldset class="likert"><legend>${ctx.esc(texto)}</legend>
    <div class="escala">${Array.from({ length: max }, (_, i) => `<label><input type="radio" name="${nombre}" value="${i + 1}"><span>${i + 1}</span></label>`).join('')}</div>
    <div class="extremos" aria-hidden="true"><span>${izq}</span><span>${der}</span></div></fieldset>`;

  function barra(e) {
    const t = TAREAS[e.tarea], n = `Tarea ${e.tarea + 1} de ${TAREAS.length}`;
    if (e.fase === 'listo') return `<div class="evbar" id="evbar" role="region" aria-label="Evaluación de usabilidad"><div><b>🧪 ${n}: ${ctx.esc(t.titulo)}</b><br><span class="muted">${ctx.esc(t.texto)}</span></div><button class="btn primary" onclick="EVAL.empezar()">Empezar</button></div>`;
    if (e.fase === 'curso') return `<div class="evbar" id="evbar" role="region" aria-label="Evaluación de usabilidad"><div><b>🧪 ${n}: ${ctx.esc(t.titulo)}</b><br><span class="muted">${ctx.esc(t.texto)}</span></div><button class="btn ghost" onclick="EVAL.abandonar()">No puedo</button></div>`;
    if (e.fase === 'preguntas') return `<div class="evbar ok" id="evbar" role="region" aria-label="Evaluación de usabilidad"><div><b>✅ ${n} terminada</b><br><span class="muted">Responde 3 preguntas rápidas.</span></div><button class="btn primary" onclick="EVAL.abrirASQ()">Responder</button></div>`;
    if (e.fase === 'final') return `<div class="evbar ok" id="evbar" role="region" aria-label="Evaluación de usabilidad"><div><b>🎉 Última parte</b><br><span class="muted">Un cuestionario corto (2 min).</span></div><button class="btn primary" onclick="EVAL.irFinal()">Continuar</button></div>`;
    return '';
  }

  let esperandoConsentimiento = false;
  function consentimiento() {
    const e = N.estado(); if (!e || e.fase !== 'consentimiento' || FUERA_DE_TAREAS.includes(ctx.S.screen)) { esperandoConsentimiento = false; return; }
    // Si hay otro aviso abierto (p. ej. el check-in emocional del primer Dojo del día), se espera a que se cierre.
    if (ctx.S.modal) { esperandoConsentimiento = true; setTimeout(consentimiento, 500); return; }
    esperandoConsentimiento = false;
    ctx.modal('Ayúdanos a evaluar CyberDojo', `<p>No es un examen: si algo te confunde, es un problema de la app, no tuyo.</p>
      <p class="small">Harás 2 tareas cortas y te preguntaremos qué tal te fue. La app mide el tiempo, los errores y las pantallas por las que pasas.</p>
      <p class="small muted">Solo se guarda tu código (<b>${ctx.esc(e.codigo)}</b>), no tu nombre ni tu correo. Los datos de la demo son ficticios. Si usas el micrófono, Chrome procesa el audio con su servicio de reconocimiento de voz; CyberDojo no lo guarda.</p>`,
    [{ t: 'Entendido, empezar', primary: true, fn: () => { N.aceptar(); setTimeout(() => ctx.render(), 0); } },
      { t: 'No quiero participar', ghost: true, fn: () => { N.rechazar(); setTimeout(() => ctx.render(), 0); } }]);
  }

  function enviar(datos, tipo) {
    return g.API.evaluacion[tipo](datos).then(() => g.API.evaluacion.reenviar()).catch(() => {});
  }

  function abrirASQ() {
    const e = N.estado(); if (!e || e.fase !== 'preguntas') return;
    const costo = !e.resultado.completada || e.resultado.errores > 0;
    ctx.modal(`Tarea ${e.tarea + 1}: ¿qué tal te fue?`, `<p class="small muted">1 = totalmente de acuerdo · 7 = totalmente en desacuerdo</p>
      ${ASQ.map((q, i) => likert('a' + i, q, 7, 'De acuerdo', 'En desacuerdo')).join('')}
      <label class="small" for="evc"><b>${costo ? '¿Qué fue lo que te costó?' : '¿Algo que mejorarías? (opcional)'}</b></label>
      <textarea id="evc" maxlength="500" rows="2"></textarea><p id="everr" class="small" style="color:var(--bad)" role="alert"></p>`,
    [{ t: 'Enviar', primary: true, fn: m => enviarASQ(m, false) }, { t: 'Omitir preguntas', ghost: true, fn: m => enviarASQ(m, true) }]);
  }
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

  function cuerpoFinal() {
    return `<p class="small muted">Última parte. Marca qué tan de acuerdo estás: 1 = totalmente en desacuerdo, 5 = totalmente de acuerdo.</p>
      <form onsubmit="event.preventDefault();EVAL.enviarFinal(this)">
      ${SUS.map((q, i) => likert('s' + i, q, 5, 'En desacuerdo', 'De acuerdo')).join('')}
      <h2 style="font-size:1.1em">Dos preguntas más</h2>${EXTRAS.map((q, i) => likert('x' + i, q, 5, 'En desacuerdo', 'De acuerdo')).join('')}
      <label class="small" for="evf"><b>¿Algo más que quieras contarnos? (opcional)</b></label><textarea id="evf" maxlength="500" rows="3"></textarea>
      <p id="everr" class="small" style="color:var(--bad)" role="alert"></p>
      <button class="btn primary" type="submit">Enviar y terminar</button></form>`;
  }
  function enviarFinal(form) {
    const sus = SUS.map((_, i) => { const x = form.querySelector(`input[name="s${i}"]:checked`); return x ? Number(x.value) : null; });
    const extras = EXTRAS.map((_, i) => { const x = form.querySelector(`input[name="x${i}"]:checked`); return x ? Number(x.value) : null; });
    if (sus.includes(null) || extras.includes(null)) { form.querySelector('#everr').textContent = 'Falta responder algunas preguntas (todas son obligatorias salvo el comentario).'; return; }
    const e = N.estado();
    enviar(N.datosFinal(sus, extras, form.querySelector('#evf').value), 'final');
    N.terminar();
    ctx.go('P05');
    ctx.modal('¡Gracias!', `<p>Terminaste la evaluación. Tu código fue <b>${ctx.esc(e.codigo)}</b>.</p><p class="small muted">Ya puedes cerrar la app o seguir entrenando.</p>`);
  }

  function vistaAdmin(r) {
    const ok = v => (v == null ? '' : v ? ' ✅' : ' ❌');
    const f = (v, u = '') => (v == null ? '—' : v + u);
    return `<p class="small muted">${r.participantes} participante(s) con datos</p>
      <div class="card"><h3>Tareas</h3>${r.tareas.map(t => `<div style="margin:8px 0"><b>${t.tarea}</b> · ${t.participantes} participante(s)
        <p class="small muted" style="margin:2px 0">Finalización ${f(t.tasa_finalizacion, '%')} · sin errores ${f(t.sin_errores, '%')} · tiempo medio ${f(t.segundos_prom, ' s')} · errores medios ${f(t.errores_prom)} · ASQ ${f(t.asq_prom, '/7')} (1 es lo mejor)</p></div>`).join('')}</div>
      <div class="card"><h3>SUS (meta ≥ ${r.sus.meta})</h3><p><b>${f(r.sus.prom)}</b>${ok(r.sus.cumple)} <span class="small muted">· ${r.sus.n} respuesta(s) · mín ${f(r.sus.min)} · máx ${f(r.sus.max)}</span></p>
        <p class="small">Utilidad ${f(r.extras.utilidad_prom, '/5')} · Seguir usándola ${f(r.extras.seguir_usando_prom, '/5')} (meta ≥ ${r.extras.meta})${ok(r.extras.cumple)}</p></div>
      ${r.comentarios.length ? `<div class="card"><h3>Comentarios</h3>${r.comentarios.map(c => `<p class="small"><b>${ctx.esc(c.participante)} · ${ctx.esc(c.donde)}:</b> ${ctx.esc(c.texto)}</p>`).join('')}</div>` : ''}
      <p class="small muted">${ctx.esc(r.nota)}</p>
      <div class="card"><h3>Calidad de los datos</h3><p class="small">Muestra: ${r.participantes} de ${r.muestra.requerida} participantes${ok(r.muestra.cumple)} · alfa de Cronbach SUS ${f(r.confiabilidad.sus_alfa)} · ASQ ${f(r.confiabilidad.asq_alfa)} (aceptable ≥ 0,70)</p>
        <p class="small">Satisfacción general: SUS ${f(r.satisfaccion_general.sus)} (${f(r.satisfaccion_general.interpretacion)}) · ASQ ${f(r.satisfaccion_general.asq_prom, '/7')}</p></div>
      <div class="btn-row"><button class="btn secondary" onclick="EVAL.exportarCSV()">CSV</button><button class="btn secondary" onclick="EVAL.exportarInforme()">Informe .md (4.1–4.5)</button></div>`;
  }

  g.EVAL = {
    TAREAS, ASQ, SUS, EXTRAS, crearNucleo,
    conectar(c) { ctx = c; },
    iniciar() {
      const activo = N.iniciar(location.search);
      if (new URLSearchParams(location.search).has('eval')) history.replaceState(null, '', location.pathname + location.hash);
      if (activo && g.API.evaluacion.cola().length) g.API.evaluacion.reenviar();
      g.API.alCambiar(on => { if (on && N.activo()) g.API.evaluacion.reenviar(); });
      return activo;
    },
    alNavegar(id, S) {
      const fin = N.navegar(id, S.result);
      if (fin) setTimeout(() => { const e = N.estado(); if (e && e.fase === 'preguntas' && !ctx.S.modal) abrirASQ(); }, 1500); // si hay otro aviso abierto, queda el botón de la barra
    },
    alRenderizar() {
      document.body.classList.toggle('evaluando', N.activo());
      const viejo = $('#evbar'); if (viejo) viejo.remove();
      if (!N.activo() || FUERA_DE_TAREAS.includes(ctx.S.screen)) return;
      const e = N.estado();
      if (e.fase === 'consentimiento') { if (!esperandoConsentimiento) setTimeout(consentimiento, 0); return; }
      const html = barra(e);
      if (html) $('#vista').insertAdjacentHTML('afterbegin', html);
    },
    empezar() { N.empezar(ctx.S.screen); ctx.render(); },
    abandonar() {
      ctx.modal('¿No puedes hacerla?', '<p>No pasa nada: eso también nos sirve. Te haremos las mismas preguntas.</p>',
        [{ t: 'Sí, no pude', fn: () => { N.abandonar(); setTimeout(() => { ctx.render(); abrirASQ(); }, 0); } }, { t: 'Seguir intentando', primary: true }]);
    },
    abrirASQ,
    irFinal() { ctx.go('PEV'); },
    cuerpoFinal,
    enviarFinal,
    vistaAdmin,
    async exportarCSV() {
      try {
        const b = await g.API.admin.evaluacionCsv();
        const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'cyberdojo_evaluacion.csv'; a.click();
        ctx.toast('CSV descargado', 'ok');
      } catch (e) { ctx.toast(e.message, 'warn'); }
    },
    async exportarInforme() {
      try {
        const b = await g.API.admin.evaluacionInforme();
        const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'cyberdojo_informe_evaluacion.md'; a.click();
        ctx.toast('Informe descargado', 'ok');
      } catch (e) { ctx.toast(e.message, 'warn'); }
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
