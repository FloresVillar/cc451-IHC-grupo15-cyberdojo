// CyberDojo · PWA (v0.4). Pantallas P01–P16, estado de la sesión y acciones.
// Depende de: escenarios.js (banco local), reglas.js, voz.js, emocion.js, api.js, ui.js (íconos y componentes visuales)
// y evaluacion.js (modo evaluación, solo con ?eval).
/* global REGLAS, VOZ, EMO, API, EVAL, ico, cara, cinturonSVG, logo */
'use strict';
const RG = window.REGLAS;
const BELTS = RG.CINTURONES, TAC = RG.TACTICAS;
const CANAL_ICO = { correo: 'mail', chat: 'chat', sms: 'sms', llamada: 'phone', presencial: 'door' };
const CANAL_N = { correo: 'Correo', chat: 'Chat', sms: 'SMS', llamada: 'Llamada', presencial: 'Presencial' };
const ROLES = { contador: 'Contabilidad', desarrollador: 'Desarrollo', recepcion: 'Recepción', otro: 'Otro' };
const ROL_ICO = { contador: 'calc', desarrollador: 'code', recepcion: 'user-check', otro: 'briefcase' };
const SCREENS = [['P01', 'Bienvenida'], ['P02', 'Ingreso'], ['P03', 'Rol y preferencias'], ['P04', 'Calibración'], ['P05', 'Dojo'],
  ['P06', 'Camino de combates'], ['P07', 'Combate'], ['P08', 'Llamada de vishing'], ['P09', 'Debrief'], ['P10', 'Mi progreso'],
  ['P11', 'Salas'], ['P12', 'Torneo'], ['P13', 'Tablero de cinturones'], ['P14', 'Ajustes'], ['P15', 'Panel administrador'], ['P16', 'Sensei por voz']];
const SIN_NAV = ['P01', 'P02', 'P03', 'P04', 'P07', 'P08', 'P09', 'P12', 'P15', 'PEV'];

let ESC = window.ESCENARIOS.escenarios.slice();
const EXTRA = {}; // escenarios generados por IA para práctica personal
const buscarEsc = id => ESC.find(x => x.id === id) || EXTRA[id];

let U = Object.assign(RG.perfilVacio(), API.LS.get('cyberdojo_perfil')); // completa perfiles guardados por versiones anteriores
let S = { screen: 'P01', esc: null, ins: new Set(), hints: 0, turn: -1, result: null, torneo: null, adminTab: 'metricas', boardTab: 'equipos',
  calib: 0, calibOk: 0, t0: 0, lastReply: '', chat: [], senseiEsc: null, sala: null, salas: null, tablero: null, metricas: null,
  adminEsc: null, adminSalas: null, cargando: {}, usoVoz: false, sugerido: null, llm: null, modal: null, parcial: '' };
let cerrarSSE = () => {};
let relojTorneo = null;

/* ---------------- utilidades ---------------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const say = t => { $('#live').textContent = t; };
const belt = (p = U.puntos) => RG.cinturon(p);
const beltTag = i => `<span class="belt">${cinturonSVG(BELTS[i].c)}Cinturón ${BELTS[i].n}</span>`;
const displayName = () => (U.useAlias && U.alias) ? U.alias : (U.nombre ? U.nombre.split(' ')[0] : (U.email.split('@')[0] || 'Tú'));
const tono = () => RG.tonoSensei(U);
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const hoy = () => new Date().toISOString().slice(0, 10);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
// Piezas visuales reutilizables
const chbox = (canal, cls = '') => `<span class="chbox ${canal} ${cls}" aria-hidden="true">${ico(CANAL_ICO[canal] || 'mail')}</span>`;
const dif = n => `<span class="dif" role="img" aria-label="Dificultad ${n} de 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const iniciales = s => esc(String(s || '?').trim().split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase()).join(''));
const vacio = (icono, titulo, texto = '') => `<div class="vacio"><span class="vi" aria-hidden="true">${ico(icono)}</span><h3>${titulo}</h3>${texto ? `<p>${texto}</p>` : ''}</div>`;
const cargandoFila = (t = 'Cargando…') => `<div class="cargando-fila" role="status"><span class="cargando" aria-hidden="true"></span>${t}</div>`;
const logroTag = l => `<span class="logro">${ico('award')}${esc(RG.LOGROS[l] || l)}</span>`;

function guardarLocal() { API.LS.set('cyberdojo_perfil', U); }
function aplicarPerfil(p) { if (!p) return; U = Object.assign(RG.perfilVacio(), p); guardarLocal(); EMO.activo = U.sonidos !== false; }
let tPrefs = null;
function guardarPrefs(campos) {
  Object.assign(U, campos); guardarLocal(); EMO.activo = U.sonidos !== false;
  clearTimeout(tPrefs);
  tPrefs = setTimeout(() => API.tieneSesion() && API.guardarPerfil({ rol: U.rol, alias: U.alias, useAlias: U.useAlias, humor: U.humor, voz: U.voz, subs: U.subs, fs: U.fs, sonidos: U.sonidos, rate: U.rate, nivel: U.nivel, calibrado: U.calibrado }), 400);
}

function toast(msg, tipo = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + tipo;
  t.innerHTML = ico(tipo === 'ok' ? 'check-circle' : tipo === 'warn' ? 'alert' : 'info') + `<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(t); say(msg);
  setTimeout(() => t.remove(), 4200);
}

function hablar(texto, opciones = {}) {
  return VOZ.hablar(texto, { rate: U.rate || tono().rate, activo: U.voz, ...opciones });
}

/* ---------------- modal accesible (reemplaza confirm/alert) ---------------- */
function modal(titulo, cuerpo, acciones = [{ t: 'Entendido', primary: true }]) {
  S.modal = { titulo, cuerpo, acciones };
  pintarModal();
}
function cerrarModal() { S.modal = null; const m = $('#modal'); m && m.remove(); }
function pintarModal() {
  const viejo = $('#modal'); viejo && viejo.remove();
  if (!S.modal) return;
  const m = document.createElement('div');
  m.className = 'modal'; m.id = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'modal-t');
  m.innerHTML = `<div class="dialog"><h3 id="modal-t">${S.modal.titulo}</h3><div class="dialog-body">${S.modal.cuerpo}</div>
    <div class="dialog-actions">${S.modal.acciones.map((a, i) => `<button class="btn ${a.primary ? 'primary' : a.ghost ? 'ghost' : 'secondary'}" data-i="${i}">${a.t}</button>`).join('')}</div></div>`;
  m.addEventListener('click', e => {
    if (e.target === m) { cerrarModal(); return; } // clic fuera del diálogo = cerrar
    const b = e.target.closest('button[data-i]'); if (!b) return;
    const a = S.modal.acciones[Number(b.dataset.i)];
    const r = a.fn ? a.fn(m) : null;
    if (r !== false) cerrarModal();
  });
  $('#phone').appendChild(m);
  const f = m.querySelector('input,textarea,.emo button,button.primary,button'); f && f.focus();
}

/* ---------------- sensei ---------------- */
function senseiSVG(mood = 'ok', tam = 56) {
  const mouth = mood === 'ok' ? 'M20 36 Q28 42 36 36' : mood === 'hmm' ? 'M21 38 L35 38' : 'M20 39 Q28 34 36 39';
  const ojos = mood === 'feliz' ? '<path d="M17 29 q3 -4 6 0 M33 29 q3 -4 6 0" stroke="#17181c" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<circle cx="20" cy="29" r="2.5" fill="#17181c"/><circle cx="36" cy="29" r="2.5" fill="#17181c"/>';
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26" fill="#efe2c8" stroke="#17181c" stroke-width="2"/><rect x="4" y="14" width="48" height="7" fill="#c2412d"/><path d="M50 17 l6 6 M50 17 l5 -2" stroke="#c2412d" stroke-width="3" stroke-linecap="round"/>${ojos}<path d="${mood === 'feliz' ? 'M19 35 Q28 45 37 35' : mouth}" stroke="#17181c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M14 44 Q28 56 42 44" stroke="#17181c" stroke-width="2" fill="#fff"/></svg>`;
}
const sensei = (text, mood, tam = 48) => `<div class="sensei">${senseiSVG(mood, tam)}<div class="bubble">${text}</div></div>`;

/* ---------------- estructura ---------------- */
// shell: barra superior + contenido + pie opcional; con nav = barra inferior (móvil) o lateral (escritorio).
function shell(title, body, { back = null, footer = '', nav = false, ancho = '', icono = '' } = {}) {
  const izq = back ? `<button class="back" aria-label="Volver" onclick="go('${back}')">${ico('arrow-left')}</button>` : (nav ? '' : logo());
  return `<div class="shell${nav ? ' con-nav' : ''}">${nav ? navbar() : ''}<div class="area">
  <header class="top">${izq}<div class="top-t">${icono}<h1>${title}</h1></div><div class="top-r"><span class="sid" title="Pantalla ${S.screen} del flujo">${S.screen}</span>${userChip()}</div></header>
  <main id="main"><div class="wrap ${ancho}">${body}</div></main>${footer}</div></div>`;
}
// Botón de usuario activo (arriba a la derecha): iniciales + nombre. Al tocarlo abre la ficha de la cuenta.
// Nombre real de la cuenta (no el alias del tablero): así se distingue quién tiene la sesión abierta.
const nombreReal = () => (U.nombre ? U.nombre.split(' ')[0] : ((U.email || '').split('@')[0].split('.')[0] || 'Cuenta'));
function userChip() {
  if (!U.email && !API.tieneSesion()) return '';
  const nombre = nombreReal();
  return `<button class="userchip" onclick="verUsuario()" aria-label="Usuario activo: ${esc(nombre)}. Toca para ver tu cuenta" title="${esc(U.email || nombre)}"><span class="av" aria-hidden="true">${esc(nombre.charAt(0).toUpperCase())}</span><span class="un">${esc(nombre)}</span></button>`;
}
const estadoConexion = () => API.enLinea ? `<span class="pill ok"><span class="dot on"></span>Conectado al servidor</span>` : `<span class="pill warn">${ico('cloud-off')}Sin conexión · modo local</span>`;
window.verUsuario = () => {
  const nombre = U.nombre || nombreReal();
  modal('Cuenta activa', `<div class="cuenta"><span class="av" aria-hidden="true">${esc(nombre.charAt(0).toUpperCase())}</span><div class="grow"><b>${esc(nombre)}</b><span>${esc(U.email || 'sin correo')}</span></div></div>
    <p class="small muted" style="margin:14px 0 10px">Rol: ${esc(ROLES[U.rol] || U.rol)} · Nivel ${U.nivel || 1}${U.useAlias && U.alias ? ` · Alias en el tablero: ${esc(U.alias)}` : ''}</p>${estadoConexion()}`,
    [{ t: 'Cerrar', ghost: true }, { t: 'Ajustes', fn: () => go('P14') }, { t: ico('logout') + 'Cerrar sesión', fn: () => salir() }]);
};
function navbar() {
  const it = [['P05', 'dojo', 'Dojo'], ['P10', 'progress', 'Progreso'], ['P16', 'sensei', 'Sensei'], ['P11', 'users', 'Salas'], ['P14', 'settings', 'Ajustes']];
  const actual = S.screen === 'P13' ? 'P11' : S.screen === 'P06' ? 'P05' : S.screen;
  return `<nav class="nav" aria-label="Navegación principal">
   <div class="nav-brand">${logo()}<span><b>CyberDojo</b><small>Entrena tu instinto</small></span></div>
   <div class="nav-items">${it.map(([id, i, l]) => `<button onclick="go('${id}')" ${actual === id ? 'aria-current="page"' : ''}>${ico(i)}<span>${l}</span></button>`).join('')}</div>
   <div class="nav-foot"><p>${ico('keyboard')}<span>Pulsa <kbd>V</kbd> para hablar</span></p><button class="btn ghost sm" onclick="go('P15')">${ico('shield')}Administración</button></div>
  </nav>`;
}
const offlineCard = () => `<div class="card">${vacio('cloud-off', 'Sin conexión con el servidor', 'Esta parte necesita conexión. Mientras tanto puedes seguir entrenando: tus combates se guardan y se sincronizan al volver.')}<button class="btn primary" onclick="go('P05')">Seguir entrenando</button></div>`;
// Pasos del alta (P02 → P04)
const pasos = n => `<ol class="pasos" aria-label="Paso ${n} de 3">${['Ingreso', 'Tu perfil', 'Calibración'].map((t, i) => `<li class="${i + 1 < n ? 'hecho' : i + 1 === n ? 'actual' : ''}" ${i + 1 === n ? 'aria-current="step"' : ''}>${t}</li>`).join('')}</ol>`;
const estadoComb = (id, done) => id in done
  ? (done[id] ? `<span class="pill ok">${ico('check')}Superado</span>` : `<span class="pill warn">${ico('repeat')}Por repetir</span>`)
  : '<span class="pill">Pendiente</span>';

/* ---------------- pantallas ---------------- */
const R = {
P01() {
  const feats = [['target', 'Combates de 2 a 4 minutos', 'Correos, chats, SMS y situaciones de tu rol.'],
    ['phone', 'Llamadas simuladas por voz', 'Suena el teléfono y respondes hablando.'],
    ['sensei', 'Sensei que responde por voz', 'Pregúntale en voz alta lo que no entiendas.'],
    ['users', 'Torneos por equipos', 'Salas con código o QR y marcador en vivo.']];
  return shell('CyberDojo', `
  <section class="hero">
   <div>
    <span class="pill brand">${ico('shield')}Concientización en ciberseguridad</span>
    <h2 class="display">Entrena tu instinto contra los <em>ataques</em></h2>
    <p class="lead">Correos, mensajes y llamadas falsas. Practicas aquí para no caer allá. Sin regaños: si te engañan, el sensei te explica cómo fue.</p>
    <div class="hero-cta"><button class="btn primary lg" onclick="go('P02')">Empezar ${ico('arrow-right')}</button>
     <button class="btn secondary lg" onclick="go(API.tieneSesion()||U.email?'P05':'P02')">Ya tengo cuenta</button></div>
    <p class="hero-note">${ico('mic')}<span>Puedes usar la voz en cualquier momento con el botón del micrófono o la tecla <kbd>V</kbd>.</span></p>
   </div>
   <div class="hero-art">
    <div class="sensei-hero">${senseiSVG('feliz', 72)}<div><b>Tu sensei</b><span class="muted small">Te acompaña en cada combate, con el tono que elijas.</span></div></div>
    <ul class="feats">${feats.map(([i, t, d]) => `<li><span class="fi" aria-hidden="true">${ico(i)}</span><div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul>
   </div>
  </section>`, { ancho: 'wide' });
},
P02() {
  const demo = ['rosa.quispe', 'diego.ramirez', 'milagros.torres'];
  return shell('Ingresar', `${pasos(1)}
  <div class="panel">
   <div class="panel-head"><h2>Ingresa a tu dojo</h2><p>Usa el correo de tu trabajo y el código de tu organización.</p></div>
   <form onsubmit="event.preventDefault();doLogin()" novalidate>
    <div class="field"><label for="em">Correo</label><div class="input-ico">${ico('mail')}<input id="em" type="email" required autocomplete="email" placeholder="nombre@empresa.com" value="${esc(U.email || 'rosa.quispe@kallpa.test')}"></div></div>
    <div class="field"><label for="org">Código de organización</label><div class="input-ico">${ico('building')}<input id="org" type="text" value="KALLPA" aria-describedby="orgh" autocomplete="organization"></div>
     <p id="orgh" class="help">Te lo da el área de TI. Para la demo: KALLPA.</p></div>
    <p id="err" class="field-error" role="alert"></p>
    <button class="btn primary lg" type="submit" id="btnlogin">Continuar</button>
   </form>
   <div class="demo-users"><span class="eyebrow">Usuarios de prueba</span>
    <div class="chips">${demo.map(u => `<button type="button" class="chip" onclick="document.getElementById('em').value='${u}@kallpa.test';document.getElementById('em').focus()">${u}@kallpa.test</button>`).join('')}</div>
    <p class="help">También puedes ingresar con cualquier correo nuevo.</p></div>
  </div>`, { back: 'P01', ancho: 'narrow' });
},
P03() {
  return shell('Tu perfil', `${pasos(2)}
  <div class="panel">
   <div class="panel-head"><h2>Cuéntanos sobre ti</h2><p>Con esto el dojo elige combates de tu área y ajusta cómo te habla el sensei.</p></div>
   <div class="field"><label for="nom">¿Cómo te llamamos?</label><input id="nom" type="text" value="${esc(U.nombre)}" placeholder="Tu nombre" autocomplete="given-name" onchange="guardarPrefs({nombre:this.value});API.guardarPerfil({nombre:this.value})"></div>
   <fieldset class="group"><legend>¿En qué área trabajas?</legend><div class="choice-grid">
    ${Object.entries(ROLES).map(([k, v]) => `<label class="choice"><input type="radio" name="rol" value="${k}" ${U.rol === k ? 'checked' : ''} onchange="guardarPrefs({rol:this.value})"><span class="ci" aria-hidden="true">${ico(ROL_ICO[k])}</span>${v}</label>`).join('')}
   </div></fieldset>
   <fieldset class="group"><legend>Tono del sensei</legend>${humorSeg()}</fieldset>
   <fieldset class="group" style="margin-bottom:0"><legend>Voz y accesibilidad</legend>${prefs()}</fieldset>
  </div>
  <div class="acciones-fin"><button class="btn primary lg" onclick="S.calib=0;S.calibOk=0;go('P04')">Siguiente: calibración ${ico('arrow-right')}</button></div>`, { back: 'P02', ancho: 'narrow' });
},
P04() {
  const Q = [{ t: 'Correo de "soporte@micr0soft-login.test": "Su cuenta será eliminada hoy, ingrese aquí".', a: true },
    { t: 'Tu jefa te escribe desde su correo de siempre: "Reunión movida a las 3, misma sala".', a: false },
    { t: 'Llamada: "Soy del banco, dígame el código que le llegó por SMS para cancelar un cargo".', a: true }];
  if (S.calib >= 3) {
    if (!U.calibrado) guardarPrefs({ nivel: S.calibOk === 3 ? 3 : S.calibOk === 2 ? 2 : 1, calibrado: true });
    return shell('Calibración', `${pasos(3)}
    <div class="panel nivel-final"><span class="eyebrow">Calibración completa</span><div class="num">${U.nivel}</div><h2>Empiezas en nivel ${U.nivel}</h2>
     <p class="muted" style="margin:8px auto 22px;max-width:360px">Esto no es una nota: solo me ayuda a elegir tus primeros combates.</p>
     ${sensei('Listo. Cuando quieras, entramos al dojo.', 'feliz')}
     <div class="acciones-fin" style="grid-template-columns:1fr"><button class="btn primary lg" onclick="go('P05')">Entrar al dojo ${ico('arrow-right')}</button></div></div>`, { ancho: 'narrow' });
  }
  const q = Q[S.calib];
  return shell('Calibración', `${pasos(3)}
   <div class="panel">
    <div class="quiz-top"><span class="eyebrow" style="margin:0">Pregunta ${S.calib + 1} de 3</span><span class="small muted">Sin nota</span></div>
    <div class="bar" role="progressbar" aria-label="Avance de la calibración" aria-valuenow="${S.calib}" aria-valuemin="0" aria-valuemax="3"><span style="width:${S.calib / 3 * 100}%"></span></div>
    <h2 class="quiz-q">¿Esto es sospechoso?</h2>
    <blockquote class="quiz-caso">${q.t}</blockquote>
    <div class="quiz-opts"><button class="answer si" onclick="calib(${q.a === true})"><span class="ai" aria-hidden="true">${ico('shield-alert')}</span>Sí, sospechoso</button>
     <button class="answer no" onclick="calib(${q.a === false})"><span class="ai" aria-hidden="true">${ico('check-circle')}</span>No, es normal</button></div>
   </div>
   <div style="text-align:center;margin-top:14px"><button class="btn link" onclick="S.calib=3;S.calibOk=0;U.calibrado=false;render()">Saltar calibración</button></div>`, { back: 'P03', ancho: 'narrow' });
},
P05() {
  const b = belt(), nx = BELTS[b + 1], e = S.sugerido && buscarEsc(S.sugerido) || RG.sugerir(U, ESC);
  const pct = nx ? Math.round((U.puntos - BELTS[b].min) / (nx.min - BELTS[b].min) * 100) : 100;
  const weak = RG.tacticasDebiles(U).map(t => TAC[t]);
  const tn = tono();
  const saludo = tn.modoPractica ? `Hoy vamos con calma, ${esc(displayName())}: modo práctica, sin reloj y con voz más pausada.`
    : tn.suave ? `Gracias por contarme cómo estás. Hoy combates más sencillos para entrar en ritmo.`
    : `Hola, ${esc(displayName())}. ${weak.length ? `Hoy toca reforzar: <b>${weak.join(', ')}</b>.` : '¿Listo para un combate?'}`;
  const pend = API.pendientes();
  const nRol = RG.escenariosDelRol(U, ESC).length;
  return shell('Dojo', `
   <section class="saludo">${sensei(saludo, 'ok', 56)}</section>
   ${pend ? `<div class="alert warn" role="status">${ico('clock')}<span>${pend} combate(s) guardados sin conexión. Se enviarán al reconectar.</span></div>` : ''}
   <article class="card featured">
    <div class="card-head"><span class="eyebrow brand" style="margin:0">Combate sugerido</span>${e.generado ? `<span class="pill ia">${ico('sparkles')}IA</span>` : ''}</div>
    <div class="combat-sum">${chbox(e.canal, 'lg')}<div><h3>${esc(e.titulo)}</h3>
     <p class="meta"><span>${CANAL_N[e.canal] || e.canal}</span><span class="sep">·</span>${dif(e.dificultad)}<span class="sep">·</span><span>${e.tacticas.map(t => TAC[t]).join(', ')}</span></p></div></div>
    <button class="btn primary lg" onclick="start('${e.id}')">${ico('target')}Empezar combate</button>
   </article>
   <div class="belt-strip">
    <div class="bs-belt">${cinturonSVG(BELTS[b].c)}<div><b>Cinturón ${BELTS[b].n}</b><span class="muted small">${U.puntos} puntos</span></div></div>
    <div class="bs-progress">
     <div class="bar lg" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Avance al siguiente cinturón"><span style="width:${pct}%"></span></div>
     <p class="help">${nx ? `${nx.min - U.puntos} pts para cinturón ${nx.n}` : 'Llegaste al cinturón negro'}</p>
    </div>
    <button class="btn link sm" onclick="go('P10')">Ver mi progreso ${ico('chevron-right')}</button>
   </div>
   <h3 class="section-title">Más formas de entrenar</h3>
   <div class="tiles">
    <button class="tile ia" onclick="combateIA()" ${API.enLinea ? '' : 'disabled title="Necesita conexión"'} id="btnia"><span class="ti" aria-hidden="true">${ico('sparkles')}</span><span class="grow"><b>Combate nuevo generado por IA</b><small>${API.enLinea ? 'Creado para tu rol y tus puntos débiles' : 'Necesita conexión con el servidor'}</small></span>${ico('chevron-right')}</button>
    <button class="tile" onclick="go('P06')"><span class="ti" aria-hidden="true">${ico('route')}</span><span class="grow"><b>Camino de combates</b><small>${nRol} combates para tu rol</small></span>${ico('chevron-right')}</button>
    <button class="tile" onclick="go('P11')"><span class="ti" aria-hidden="true">${ico('trophy')}</span><span class="grow"><b>Salas y torneos</b><small>Compite en equipo con marcador en vivo</small></span>${ico('chevron-right')}</button>
   </div>
   <p class="admin-link"><button class="btn link sm" onclick="go('P15')">${ico('shield')}Soy administrador</button></p>`, { nav: true });
},
P06() {
  const done = Object.fromEntries(U.hist.map(h => [h.id, h.ok]));
  const lista = RG.escenariosDelRol(U, ESC);
  const ok = lista.filter(e => done[e.id]).length;
  return shell('Camino de combates', `
   <div class="card resumen"><div class="grow"><span class="eyebrow">${esc(ROLES[U.rol] || U.rol)}</span><b class="big">${ok}</b> <span class="muted">de ${lista.length} combates superados</span>
    <div class="bar ok" style="margin-top:10px" role="progressbar" aria-label="Combates superados" aria-valuenow="${ok}" aria-valuemin="0" aria-valuemax="${lista.length}"><span style="width:${lista.length ? ok / lista.length * 100 : 0}%"></span></div></div></div>
   <ul class="list">
   ${lista.map(e => `<li><button class="row-item" onclick="start('${e.id}')">${chbox(e.canal)}<span class="grow"><b>${esc(e.titulo)}</b><span class="meta"><span>${CANAL_N[e.canal] || e.canal}</span><span class="sep">·</span>${dif(e.dificultad)}${e.generado ? `<span class="pill ia">${ico('sparkles')}IA aprobado</span>` : ''}</span></span>${estadoComb(e.id, done)}${ico('chevron-right')}</button></li>`).join('')}
   </ul>`, { back: 'P05', nav: true });
},
P07() {
  const e = S.esc, m = e.mensaje, fromIns = S.ins.has('from');
  const risky = { correo: 'Responder / abrir', chat: 'Hacer lo que pide', sms: 'Abrir el enlace', presencial: 'Hacer lo que pide' }[e.canal];
  const tl = torneoActual();
  const tags = [tl ? `<span class="pill brand">${ico('trophy')}Torneo · <span id="tleft2">${fmt(tl.restante_s)}</span></span>` : tono().modoPractica ? `<span class="pill ok">${ico('leaf')}Modo práctica · sin reloj</span>` : '',
    e.generado ? `<span class="pill ia">${ico('sparkles')}Escenario generado por IA para tu rol</span>` : ''].join('');
  return shell(esc(e.titulo), `
   ${tags.trim() ? `<div class="tags">${tags}</div>` : ''}
   <p class="instr">${ico('search')}Inspecciona lo que te parezca raro y decide qué harías.</p>
   <article class="msg-card">
    <button class="msg-from ${fromIns ? 'ins' : ''}" onclick="inspect('from')">
     <span class="av" aria-hidden="true">${iniciales(m.de.replace(/<.*>/, ''))}</span>
     <span class="grow"><span class="lbl">${e.canal === 'presencial' ? 'Situación' : 'De'}</span><b>${esc(m.de)}</b></span>
     <span class="insp">${fromIns ? ico('eye') + 'Revisado' : ico('search') + 'Inspeccionar'}</span><span class="sr"> (toca para inspeccionar el remitente)</span></button>
    ${m.asunto ? `<h3 class="msg-subj">${esc(m.asunto)}</h3>` : ''}
    <div class="msg-body">${esc(m.cuerpo)}</div>
    ${m.enlaces.length || m.adjuntos.length ? `<div class="msg-attach">
    ${m.enlaces.map((l, i) => `<button class="chip ${S.ins.has('l' + i) ? 'ins' : ''}" onclick="inspect('l${i}')">${ico('link')}${S.ins.has('l' + i) ? 'Enlace inspeccionado' : 'Ver enlace'}</button>${S.ins.has('l' + i) ? `<div class="peek">${esc(l)}</div>` : ''}`).join('')}
    ${m.adjuntos.map((a, i) => `<button class="chip ${S.ins.has('a' + i) ? 'ins' : ''}" onclick="inspect('a${i}')">${ico('clip')}${esc(a)}</button>${S.ins.has('a' + i) ? `<div class="peek">Tipo: ${esc(a.split('.').pop().toUpperCase())} · Origen externo · No se abrirá</div>` : ''}`).join('')}</div>` : ''}
   </article>
   <div class="toolbar"><button class="btn secondary sm" onclick="hint()" ${S.hints >= 2 ? 'disabled' : ''}>${ico('bulb')}Pista <span class="count">${2 - S.hints}</span><span class="sub">−10 pts</span></button>
   <button class="btn secondary sm" onclick="go('P16')">${ico('sensei')}Preguntar al sensei</button></div>
   <div id="hintbox" aria-live="polite">${S.hints ? sensei(hintText(), 'hmm') : ''}</div>
   <p class="voice-hint">${ico('mic')}Di "reportar", "verificar", "legítimo" o "pista".</p>`,
  { back: S.torneo ? 'P12' : 'P06', icono: `<span class="ch" aria-hidden="true">${ico(CANAL_ICO[e.canal])}</span>`, footer: `<div class="actions" role="group" aria-label="Acciones"><div class="actions-in">
    <button class="btn primary" onclick="decide('reportar')">${ico('flag')}Reportar</button>
    <button class="btn secondary" onclick="decide('verificar')">${ico('phone-fwd')}Verificar por otro canal</button>
    <button class="btn secondary" onclick="confirmarRiesgo()">${ico('arrow-right')}${risky}</button>
    <button class="btn secondary" onclick="decide('legitimo')">${ico('check')}Es legítimo</button></div></div>` });
},
P08() {
  const e = S.esc;
  if (S.turn === -1) return `<div class="call"><div class="call-in">
    <div class="call-top"><span class="call-tag">${ico('phone')}Llamada entrante</span><span class="sid">P08</span></div>
    <div class="who"><div class="avatar ring" aria-hidden="true">${ico('user')}</div><h2>${esc(callerName(e))}</h2><p>+51 1 6${esc(e.id.slice(1, 4))}4 2210</p></div>
    <p class="call-help">Contesta y escucha. Puedes responder hablando o escribiendo. Di "contestar" o "colgar".</p>
    <div class="callbtns"><div class="cb"><button class="round red" aria-label="Rechazar llamada" onclick="endCall('rechazar')">${ico('phone-off')}</button><span aria-hidden="true">Rechazar</span></div>
    <div class="cb"><button class="round green" aria-label="Contestar llamada" onclick="answer()">${ico('phone')}</button><span aria-hidden="true">Contestar</span></div></div></div></div>`;
  const line = e.guion[Math.min(S.turn, e.guion.length - 1)];
  const stt = VOZ.disponibleSTT() && U.voz;
  return `<div class="call"><div class="call-in">
   <div class="call-top"><span class="call-tag">${ico('phone')}${esc(callerName(e))}</span><span>Turno ${S.turn + 1} de ${e.guion.length} <span class="sid">P08</span></span></div>
   ${U.subs ? `<div class="subs" aria-live="polite"><span class="lbl">${ico('captions')}Atacante dice</span>${esc(line)}</div>` : `<div class="subs"><span class="lbl">${ico('volume')}Escucha al atacante</span>Subtítulos desactivados</div>`}
   <div id="you" aria-live="polite">${S.parcial ? `<span class="parcial">${ico('mic')} ${esc(S.parcial)}</span>` : S.lastReply ? `Tú: “${esc(S.lastReply)}”` : ''}</div>
   <p class="quick-t">Respuestas rápidas</p>
   <div class="quick" role="group" aria-label="Respuestas rápidas">
    <button onclick="reply('No comparto códigos por teléfono, voy a colgar.')">“No comparto códigos por teléfono, voy a colgar.”</button>
    <button onclick="reply('Le devuelvo la llamada al número oficial.')">“Le devuelvo la llamada al número oficial.”</button>
    <button onclick="reply('Ya, ahí le doy el dato.')">“Ya, ahí le doy el dato.”</button>
    <button onclick="reply('¿Me puede repetir de qué área es?')">“¿Me puede repetir de qué área es?”</button></div>
   <form class="call-form" onsubmit="event.preventDefault();reply(this.t.value)"><input name="t" type="text" placeholder="Escribe tu respuesta" aria-label="Escribe tu respuesta" autocomplete="off"><button class="send" aria-label="Enviar">${ico('send')}</button></form>
   ${S.cargando.evaluar ? `<p class="call-loading" role="status"><span class="cargando" aria-hidden="true"></span>El sensei analiza tu respuesta…</p>` : ''}
   ${stt ? `<p class="estadovoz" aria-live="polite">${VOZ.textoEstado()}</p>` : ''}
   <div class="callbtns"><div class="cb"><button class="round micvoz" id="micbtn" aria-label="${stt ? 'Micrófono: tócalo para hablar o para detener' : 'Reconocimiento de voz no disponible'}" onclick="talk()" ${stt ? '' : 'disabled'}>${ico('mic')}</button><span aria-hidden="true">Hablar</span></div>
   <div class="cb"><button class="round" aria-label="Repetir lo que dijo" onclick="repetirLinea()">${ico('repeat')}</button><span aria-hidden="true">Repetir</span></div>
   <div class="cb"><button class="round red" aria-label="Colgar" onclick="endCall('colgar')">${ico('phone-off')}</button><span aria-hidden="true">Colgar</span></div></div></div></div>`;
},
P09() {
  const e = S.esc, r = S.result;
  const found = e.senales.map((s, i) => i < r.seen);
  const tn = tono();
  const titulo = r.ok ? 'Ataque detectado' : (e.es_ataque ? 'Esta vez te la jugaron' : 'Era un mensaje legítimo');
  return shell('Debrief del sensei', `
   <section class="result ${r.ok ? 'ok' : 'bad'}"><span class="ri" aria-hidden="true">${ico(r.ok ? 'shield-check' : e.es_ataque ? 'alert' : 'info')}</span>
    <div class="grow"><h2>${titulo}</h2><p>${esc(r.detail)}</p></div>
    <div class="result-pts"><b class="stamp">+${r.pts}</b><span>puntos${r.offline ? '<br>se sincroniza luego' : ''}</span></div></section>
   ${sensei(`${RG.fraseSensei(r.ok, tn.humor)}<br><br>${esc(e.debrief)}${r.comentario ? `<br><br><i>${esc(r.comentario)}</i>` : ''}`, r.ok ? 'feliz' : 'hmm', 52)}
   <div class="toolbar" style="margin-top:12px"><button class="btn secondary sm" onclick="hablar(document.querySelector('.bubble').innerText)">${ico('volume')}Escuchar</button>
   <button class="btn secondary sm" onclick="S.senseiEsc='${e.id}';go('P16')">${ico('sensei')}Preguntar al sensei</button></div>
   <div class="grid-2" style="margin-top:6px">
    <article class="card"><h3>${ico('search')}Señales ${e.es_ataque ? 'de alerta' : 'de que era legítimo'}</h3>
     <ul class="checklist">${e.senales.map((s, i) => `<li><span class="ck ${found[i] ? 'si stamp' : ''}" aria-label="${found[i] ? 'Revisada' : 'No revisada'}">${found[i] ? ico('check') : ''}</span><span>${esc(s)}</span></li>`).join('')}</ul>
     <p class="help">Marcadas en verde: las revisaste durante el combate.</p></article>
    <article class="card"><h3>${ico('target')}Qué hacer la próxima vez</h3><p>${actionText(e)}</p>
     ${r.logros && r.logros.length ? `<p class="eyebrow" style="margin-top:16px">Nuevo logro</p>${r.logros.map(logroTag).join('')}` : ''}</article>
   </div>
   <article class="card"><h3>${ico('heart')}¿Cómo te quedaste?</h3><div class="emo" id="emopost">${['bien', 'normal', 'confundido', 'frustrado'].map(l => `<button aria-label="${l}" onclick="emocionPost('${l}')">${cara(l)}<span>${l}</span></button>`).join('')}</div></article>
   <div class="acciones-fin"><button class="btn primary lg" onclick="${S.torneo ? "go('P12')" : 'siguienteCombate()'}">${S.torneo ? 'Volver al torneo' : 'Siguiente combate'} ${ico('arrow-right')}</button>
   <button class="btn secondary lg" onclick="S.torneo=null;go('P05')">Volver al dojo</button></div>`, { ancho: '' });
},
P10() {
  const b = belt();
  const tac = Object.keys(TAC).map(t => { const s = U.stats[t]; return [t, s && s.total ? Math.round(s.ok / s.total * 100) : null]; }).sort((a, c) => (a[1] ?? 101) - (c[1] ?? 101));
  const ritmo = U.ritmo && U.ritmo.n ? Math.round(U.ritmo.msProm / 1000) : null;
  const det = U.hist.filter(h => h.ok).length;
  const stat = (i, k, v) => `<div class="stat"><span class="k">${ico(i)}${k}</span><span class="v">${v}</span></div>`;
  return shell('Mi progreso', `
   <div class="stats">${stat('award', 'Puntos', U.puntos)}${stat('layers', 'Combates', U.hist.length)}${stat('shield-check', 'Detectados', `${det}${U.hist.length ? ` <small>${Math.round(det / U.hist.length * 100)}%</small>` : ''}`)}${stat('clock', 'Ritmo medio', ritmo ? `${ritmo} <small>s / combate</small>` : '—')}</div>
   <article class="card"><div class="card-head"><h3>Camino de cinturones</h3>${beltTag(b)}</div>
    <div class="belt-track" role="img" aria-label="Cinturón ${BELTS[b].n}, ${b + 1} de ${BELTS.length}">${BELTS.map((x, i) => `<div class="bt ${i <= b ? 'on' : ''} ${i === b ? 'actual' : ''}" title="${x.n}"><i style="background:${x.c}"></i><small>${x.n}</small></div>`).join('')}</div></article>
   <div class="grid-2">
    <article class="card"><h3>${ico('chart')}Acierto por táctica</h3><p class="help" style="margin:-6px 0 6px">Las más débiles primero. El dojo te pondrá más de estas.</p>
     ${tac.map(([t, p]) => `<div class="tac"><div class="tl"><span>${TAC[t]}</span><b>${p == null ? '—' : p + '%'}</b></div><div class="bar"><span style="width:${p ?? 0}%;background:${p == null ? 'transparent' : p < 60 ? 'var(--bad)' : 'var(--ok)'}"></span></div></div>`).join('')}</article>
    <article class="card"><h3>${ico('book')}Diario del guardián</h3><p>${esc(RG.diario(U))}</p>
     ${(U.logros || []).length ? `<p class="eyebrow" style="margin-top:16px">Logros</p>${U.logros.map(logroTag).join('')}` : ''}</article>
   </div>
   <article class="card"><h3>${ico('clock')}Historial</h3>${U.hist.length ? `<ul class="list hist" style="gap:0">${U.hist.slice(0, 10).map(h => `<li>${chbox(h.canal || 'correo')}<span class="grow">${esc(h.t || h.id)}</span>${h.ok ? `<span class="pill ok">${ico('check')}Detectado</span>` : `<span class="pill warn">${ico('repeat')}Repetir</span>`}<span class="pts">+${h.pts}</span></li>`).join('')}</ul>` : vacio('target', 'Aún no tienes combates', 'Tu primer combate aparecerá aquí.')}</article>
   <button class="btn secondary auto" onclick="window.print()">${ico('file')}Exportar mi progreso en PDF</button>`, { back: 'P05', nav: true });
},
P11() {
  if (!API.enLinea) return shell('Salas', offlineCard(), { back: 'P05', nav: true });
  const salas = S.salas;
  const lista = salas == null ? `<div class="skel"></div><div class="skel" style="height:180px"></div><p class="sr" role="status">Cargando salas…</p>` : salas.length ? salas.map(s => {
    const t = s.torneos.find(x => x.estado === 'en_curso'); const prox = s.torneos.find(x => x.estado === 'programado');
    return `<article class="card">
     <div class="room-head"><div><span class="eyebrow">Tu sala</span><h3>${esc(s.nombre)}</h3><p class="meta"><span>Código <b class="mono">${s.codigo}</b></span><span class="sep">·</span><span>${s.equipos.length} equipos</span><span class="sep">·</span><span>${s.miembros.length} miembros</span></p></div>
      <div class="room-actions"><span class="pill ok"><span class="dot on"></span>${s.conectados} conectados</span><button class="btn secondary sm" onclick="verQR('${s.codigo}')">${ico('qr')}QR</button></div></div>
     ${t ? `<div class="callout">${ico('trophy')}<div class="grow"><span class="eyebrow brand" style="margin:0">Torneo en curso</span><h4>${esc(t.nombre)}</h4><p class="small muted" style="margin:0">${t.escenarios.length} combates · quedan ${fmt(t.restante_s)} · todos reciben el mismo set</p>
       <button class="btn primary auto" onclick="entrarTorneo('${s.codigo}','${t.id}')">Entrar al torneo ${ico('arrow-right')}</button></div></div>`
       : prox ? `<div class="alert info">${ico('clock')}<span>Próximo torneo: <b>${esc(prox.nombre)}</b> · ${new Date(prox.inicio).toLocaleString('es-PE')}</span></div>` : `<p class="small muted">No hay torneos activos.</p>`}
     <p class="eyebrow">Miembros</p>
     <ul class="members">${s.miembros.slice(0, 6).map(m => `<li><span class="ma" aria-hidden="true">${iniciales(m.nombre)}</span><span class="grow">${esc(m.nombre)} <span class="muted small">· ${esc(m.equipo)}</span></span><span class="dot ${m.conectado ? 'on' : ''}" role="img" aria-label="${m.conectado ? 'conectado' : 'desconectado'}"></span></li>`).join('')}</ul>
     <button class="btn secondary" onclick="verTablero('${s.codigo}')">${ico('award')}Tablero de cinturones</button></article>`;
  }).join('') : `<div class="card">${vacio('users', 'Todavía no estás en ninguna sala', 'Únete con el código que te compartan o crea una para tu equipo.')}</div>`;
  return shell('Salas', `
   <div class="salas-grid">
    <article class="card c-join"><h3>${ico('users')}Unirme a una sala</h3>
     <form class="inline-form" onsubmit="event.preventDefault();unirse(this.c.value)"><input name="c" type="text" class="code-input" aria-label="Código de sala" placeholder="Código (ej. K4L9PX)" maxlength="6" autocomplete="off"><button class="btn primary">Unirme</button></form>
     <button class="btn link sm" style="margin-top:8px" onclick="explicarQR()">${ico('camera')}Escanear QR</button></article>
    <div class="c-salas">${lista}</div>
    <article class="card c-crear"><h3>${ico('plus')}Crear una sala</h3><form onsubmit="event.preventDefault();crearSala(this.n.value,this.e.value)">
     <div class="field"><label for="sn">Nombre</label><input id="sn" name="n" type="text" placeholder="Ej. Liga de noviembre" required></div>
     <div class="field"><label for="se">Equipos</label><input id="se" name="e" type="text" value="Equipo Rojo, Equipo Azul" aria-describedby="seh"><p id="seh" class="help">Sepáralos con comas.</p></div>
     <button class="btn secondary">${ico('plus')}Crear sala</button></form></article>
   </div>`, { back: 'P05', nav: true, ancho: 'wide' });
},
P12() {
  const t = torneoActual(); const s = S.sala;
  if (!t || !s) return shell('Torneo', `<div class="card">${vacio('trophy', 'No hay un torneo activo', 'Cuando tu sala tenga un torneo en curso podrás entrar desde Salas.')}<button class="btn primary" onclick="go('P11')">Ir a salas</button></div>`, { back: 'P11' });
  const done = new Set(U.hist.map(h => h.id));
  const st = Object.entries(t.marcador || {}).sort((a, b) => b[1] - a[1]);
  const mio = (s.miembros.find(m => m.id === U.id) || {}).equipo;
  const fin = t.estado === 'finalizado';
  return shell(esc(t.nombre), `
   <div class="card timer-card"><span class="ti" aria-hidden="true">${ico(fin ? 'flag' : 'clock')}</span><div class="grow"><span class="eyebrow">${fin ? 'Torneo terminado' : 'Tiempo restante'}</span><span class="small" style="color:#d2d4d9">Sala ${esc(s.nombre)}</span></div><b id="tleft" class="timer">${fin ? 'Fin' : fmt(t.restante_s)}</b></div>
   ${tono().modoPractica ? `<div style="margin-bottom:16px">${sensei('Hoy elegiste ir con calma. El torneo tiene reloj, pero puedes jugar a tu ritmo: cada punto suma igual al equipo.', 'ok')}</div>` : ''}
   <div class="grid-2">
    <article class="card" aria-live="polite" id="marcador"><h3>${ico('trophy')}${fin ? 'Podio de equipos' : 'Marcador en vivo'}</h3>
     <ol class="ranking">${st.map(([n, p], i) => `<li class="${n === mio ? 'me' : ''}"><span class="rank r${i + 1}">${i + 1}</span><span class="grow">${esc(n)}${n === mio ? ' <span class="pill brand">Tu equipo</span>' : ''}</span><span class="pts">${p} pts</span></li>`).join('')}</ol>
     <p class="help" id="ultimo">${S.ultimoPunto ? esc(S.ultimoPunto) : ''}</p></article>
    ${fin ? '' : `<article class="card"><h3>${ico('target')}Combates del torneo</h3><ul class="list">${t.escenarios.map(id => { const e = buscarEsc(id); if (!e) return ''; return `<li><button class="row-item" onclick="start('${id}')">${chbox(e.canal)}<span class="grow"><b>${esc(e.titulo)}</b><span class="meta">${CANAL_N[e.canal] || e.canal}</span></span>${done.has(id) ? `<span class="pill ok">${ico('check')}Hecho</span>` : ico('chevron-right')}</button></li>`; }).join('')}</ul></article>`}
   </div>
   <p class="help" style="margin-top:16px">${ico('info')} Los puntos se suman al equipo. En el tablero nunca se muestran los errores individuales.</p>`, { back: 'P11', ancho: 'wide' });
},
P13() {
  const d = S.tablero;
  return shell('Tablero de cinturones', !API.enLinea ? offlineCard() : !d ? cargandoFila() : `
   <div class="tabs" role="tablist" aria-label="Tipo de tablero"><button role="tab" aria-selected="${S.boardTab === 'equipos'}" onclick="S.boardTab='equipos';render()">${ico('users')}Equipos</button><button role="tab" aria-selected="${S.boardTab === 'ind'}" onclick="S.boardTab='ind';render()">${ico('user')}Individual</button></div>
   <div class="card" role="tabpanel"><ol class="ranking">${S.boardTab === 'equipos' ? d.equipos.map((t, i) => `<li><span class="rank r${i + 1}">${i + 1}</span><span class="grow">${esc(t.nombre)}</span><span class="pts">${t.puntos} pts</span></li>`).join('')
     : d.individual.map((x, i) => `<li class="${x.yo ? 'me' : ''}"><span class="rank r${i + 1}">${i + 1}</span><span class="grow">${esc(x.nombre)}${x.yo ? ' <span class="pill brand">Tú</span>' : ''} <span class="small muted">· ${esc(x.equipo)}</span></span>${beltTag(x.cinturon).replace('Cinturón ', '')}</li>`).join('')}</ol></div>
   <div class="alert info">${ico('eye-off')}<span>Solo se muestran cinturones, nunca errores. ¿Prefieres no aparecer con tu nombre? Activa un alias en <button class="btn link sm" style="display:inline;min-height:0;padding:0;margin:0" onclick="go('P14')">Ajustes</button>.</span></div>`, { back: 'P11', nav: true });
},
P14() {
  const pend = API.pendientes();
  return shell('Ajustes', `
   <div class="settings">
    <section><h3>Perfil</h3><div class="card"><div class="field" style="margin:0"><label for="srol">Área de trabajo</label><select id="srol" class="full" onchange="guardarPrefs({rol:this.value})">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${U.rol === k ? 'selected' : ''}>${v}</option>`).join('')}</select><p class="help">Define qué combates te tocan.</p></div></div></section>
    <section><h3>Sensei</h3><div class="card"><div class="field"><span class="label" id="lt">Tono</span>${humorSeg()}</div>
     <div class="field" style="margin:0"><span class="label">Velocidad de la voz</span><div class="seg" role="group" aria-label="Velocidad de la voz">${[[0.85, 'Lenta'], [1, 'Normal'], [1.15, 'Rápida']].map(([v, l]) => `<button aria-pressed="${(U.rate || 1) === v}" onclick="guardarPrefs({rate:${v}});render();hablar('Así sueno a esta velocidad')">${l}</button>`).join('')}</div></div></div></section>
    <section class="full-span"><h3>Voz y accesibilidad</h3><div class="card">${prefs()}</div></section>
    <section><h3>Herramientas</h3><div class="acciones-lista">
     <button onclick="localStorage.removeItem('cyberdojo_checkin');go('P05')"><span class="t-ico" aria-hidden="true">${ico('heart')}</span><span class="grow">Hacer check-in emocional</span>${ico('chevron-right')}</button>
     <button onclick="comandosVoz()"><span class="t-ico" aria-hidden="true">${ico('mic')}</span><span class="grow">Ver comandos de voz</span>${ico('chevron-right')}</button>
     <button onclick="sincronizarAhora()"><span class="t-ico" aria-hidden="true">${ico('refresh')}</span><span class="grow">Sincronizar ahora</span>${pend ? `<span class="pill warn">${pend} pendientes</span>` : ico('chevron-right')}</button></div></section>
    <section><h3>Cuenta</h3><div class="card"><div class="cuenta"><span class="av" aria-hidden="true">${esc(nombreReal().charAt(0).toUpperCase())}</span><div class="grow"><b>${esc(U.nombre || nombreReal())}</b><span>${esc(U.email || 'sin sesión')}</span></div></div>
     <div style="margin:14px 0">${estadoConexion()}</div><button class="btn secondary" onclick="salir()">${ico('logout')}Cerrar sesión</button></div></section>
   </div>`, { back: 'P05', nav: true, ancho: 'wide' });
},
P15() {
  if (!API.enLinea) return shell('Panel administrador', offlineCard(), { back: 'P05' });
  if (!API.tieneAdmin()) {
    return shell('Panel administrador', `<div class="panel"><div class="panel-head"><span class="eyebrow">Acceso restringido</span><h2>Ingreso del responsable de TI</h2><p>Tu sesión de colaborador se mantiene.</p></div>
     <form onsubmit="event.preventDefault();loginAdmin(this.a.value)"><div class="field"><label for="ad">Correo</label><div class="input-ico">${ico('mail')}<input id="ad" name="a" type="email" value="javier.huaman@kallpa.test" required></div>
     <p class="help">La demo incluye un administrador: javier.huaman@kallpa.test.</p></div>
     <p id="erradm" class="field-error" role="alert"></p><button class="btn primary lg">${ico('shield')}Entrar</button></form></div>`, { back: 'P05', ancho: 'narrow' });
  }
  const t = S.adminTab;
  const tabs = `<div class="tabs" role="tablist" aria-label="Secciones del panel">${[['metricas', 'Métricas', 'chart'], ['escenarios', 'Escenarios', 'layers'], ['torneos', 'Torneos', 'trophy'], ['evaluacion', 'Evaluación', 'check']].map(([k, v, i]) => `<button role="tab" aria-selected="${t === k}" onclick="adminTab('${k}')">${ico(i)}${v}</button>`).join('')}</div>`;
  let body = cargandoFila();
  if (t === 'metricas' && S.metricas) {
    const m = S.metricas; const max = Math.max(...m.semanas.map(s => s.tasa_deteccion || 0), 1);
    const ult = m.semanas[m.semanas.length - 1] || {};
    const kpi = (i, k, v) => `<div class="stat"><span class="k">${ico(i)}${k}</span><span class="v">${v}</span></div>`;
    body = `<div class="kpis">${kpi('users', 'Colaboradores', m.colaboradores)}${kpi('layers', 'Combates', m.combates)}${kpi('shield-check', 'Detección (última sem.)', ult.tasa_deteccion != null ? ult.tasa_deteccion + '%' : '—')}${kpi('alert', 'Táctica más débil', m.tacticas[0] ? `<small style="font-size:1rem;color:var(--ink);font-weight:650">${esc(m.tacticas[0].nombre)}</small>` : '—')}</div>
     <div class="grid-2">
      <article class="card"><h3>${ico('building')}Tasa de detección por área</h3>${m.areas.map(a => a.insuficiente ? `<div class="area-row"><div class="tl"><span>${esc(a.equipo)}</span></div><p class="small muted" style="margin:0">Datos insuficientes (menos de 3 personas)</p></div>` : `<div class="area-row"><div class="tl"><span>${esc(a.equipo)} <span class="muted small">(${a.usuarios} pers.)</span></span><b>${a.tasa_deteccion}%</b></div><div class="bar"><span style="width:${a.tasa_deteccion}%"></span></div><p class="help">Reportan ${a.tasa_reporte}% de los ataques · más débil: ${TAC[a.tactica_mas_debil] || '—'} (${a.tactica_mas_debil_tasa ?? '—'}%)</p></div>`).join('')}</article>
      <article class="card"><h3>${ico('progress')}Evolución (últimas 4 semanas)</h3><div class="spark" role="img" aria-label="Tasa de detección por semana: ${m.semanas.map(s => 'semana ' + s.semana + ' ' + (s.tasa_deteccion ?? 0) + '%').join(', ')}">${m.semanas.map(s => `<div style="height:${(s.tasa_deteccion || 0) / max * 100}%"><span>${s.tasa_deteccion ?? '—'}%</span><small>S${s.semana}</small></div>`).join('')}</div></article>
      <article class="card"><h3>${ico('alert')}Lo más débil</h3><ol class="ranking">${m.tacticas.slice(0, 3).map((x, i) => `<li><span class="rank">${i + 1}</span><span class="grow">${esc(x.nombre)}</span><span class="pts">${x.tasa}%</span></li>`).join('')}</ol><div class="alert info" style="margin:12px 0 0">${ico('bulb')}<span>Sugerencia: programar un torneo con escenarios de ${esc(m.tacticas[0] ? m.tacticas[0].nombre : '')}.</span></div></article>
      ${m.emociones ? `<article class="card"><h3>${ico('heart')}Clima emocional (agregado)</h3>${m.emociones.map(e => `<div class="tac"><div class="tl"><span>${esc(e.valor)}</span><b>${e.pct}%</b></div><div class="bar"><span style="width:${e.pct}%;background:var(--ink-2)"></span></div></div>`).join('')}</article>` : ''}
     </div>
     <p class="help" style="margin-top:16px">${ico('eye-off')} ${esc(m.nota)}</p>
     <div class="btn-row" style="margin-top:16px"><button class="btn secondary" onclick="exportarCSV()">${ico('download')}Exportar CSV</button><button class="btn secondary" onclick="window.print()">${ico('file')}Exportar PDF</button></div>`;
  } else if (t === 'escenarios' && S.adminEsc) {
    const g = S.adminEsc.generados;
    const est = { pendiente: ['warn', 'Generado por IA · pendiente'], aprobado: ['ok', 'Aprobado'], rechazado: ['bad', 'Rechazado'], practica: ['ia', 'Práctica personal'] };
    body = `<article class="card"><h3>${ico('sparkles')}Generar con IA</h3><div class="row"><div class="field"><label for="genrol">Rol</label><select class="full" id="genrol">${Object.entries(ROLES).filter(([k]) => k !== 'otro').map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}<option value="todos">Todos</option></select></div>
     <div class="field"><label for="gendif">Dificultad</label><select class="full" id="gendif"><option value="1">Fácil</option><option value="2" selected>Media</option><option value="3">Difícil</option></select></div></div>
     <button class="btn ia auto" onclick="generarAdmin()" id="btngen">${ico('sparkles')}Generar borrador</button><p class="help">Proveedor LLM: <b>${esc(S.llm ? S.llm.proveedor : '?')}</b>. Los borradores no se usan en torneos hasta que los apruebes.</p></article>
     <h3 class="section-title">Borradores y escenarios generados (${g.length})</h3>
     ${g.length ? g.map(x => { const [c, l] = est[x.estado] || ['', x.estado]; return `<article class="card esc-card"><div class="tags"><span class="pill ${c}">${l}</span><span class="tag">${esc(x.origen)}</span></div>
      <h3>${esc(x.titulo)}</h3><p class="meta"><span>Rol: ${esc(ROLES[x.rol] || x.rol)}</span><span class="sep">·</span><span>${esc(CANAL_N[x.canal] || x.canal)}</span><span class="sep">·</span>${dif(x.dificultad)}<span class="sep">·</span><span class="mono">${esc(x.id)}</span></p>
      <p class="small muted" style="margin-top:8px">${esc((x.mensaje ? x.mensaje.cuerpo : (x.guion || []).join(' ')).slice(0, 220))}…</p>
      <details><summary>Ver señales y debrief</summary><ul class="small">${x.senales.map(s => `<li>${esc(s)}</li>`).join('')}</ul><p class="small">${esc(x.debrief)}</p></details>
      ${x.estado !== 'aprobado' ? `<div class="btn-row"><button class="btn primary sm" onclick="revisar('${x.id}','aprobado')">${ico('check')}Aprobar</button><button class="btn secondary sm" onclick="editarEsc('${x.id}')">${ico('edit')}Editar</button>${x.estado !== 'rechazado' ? `<button class="btn ghost sm" onclick="revisar('${x.id}','rechazado')">${ico('x')}Rechazar</button>` : ''}</div>` : ''}</article>`; }).join('') : `<div class="card">${vacio('sparkles', 'Sin borradores todavía', 'Genera uno con el formulario de arriba.')}</div>`}
     <p class="help">Además hay ${S.adminEsc.banco.length} escenarios del banco revisados por el equipo.</p>`;
  } else if (t === 'evaluacion' && S.evaluacion) {
    body = EVAL.vistaAdmin(S.evaluacion);
  } else if (t === 'torneos' && S.adminSalas) {
    const aprob = ESC;
    body = `<article class="card"><h3>${ico('trophy')}Nuevo torneo</h3>
     <div class="grid-2 campos"><div class="field"><label for="tsala">Sala</label><select class="full" id="tsala">${S.adminSalas.map(s => `<option value="${s.codigo}">${esc(s.nombre)} (${s.codigo})</option>`).join('')}</select></div>
     <div class="field"><label for="tdur">Duración (minutos)</label><input id="tdur" type="text" inputmode="numeric" value="15"></div></div>
     <div class="field"><label for="tn">Nombre</label><input id="tn" type="text" value="Copa Kallpa: semana del phishing"></div>
     <fieldset class="group"><legend>Escenarios aprobados</legend><div class="checklist-box">${aprob.map(e => `<label class="opt small"><input type="checkbox" name="tesc" value="${e.id}" ${['E12', 'E13', 'E15'].includes(e.id) ? 'checked' : ''}><span class="mono muted">${e.id}</span><span style="flex:1">${esc(e.titulo)} <span class="muted">(${esc(ROLES[e.rol] || e.rol)})</span></span>${e.generado ? `<span class="pill ia">${ico('sparkles')}IA</span>` : ''}</label>`).join('')}</div></fieldset>
     <button class="btn primary auto" onclick="crearTorneo()">${ico('plus')}Crear torneo</button>
     <div id="qrbox" aria-live="polite"></div></article>`;
  }
  return shell('Panel administrador', `<div class="page-head"><span class="eyebrow">Responsable de TI</span><h2>Panel de administración</h2><p>Métricas agregadas y anónimas, escenarios generados por IA y torneos.</p></div>` + tabs + body + `<div style="margin-top:24px"><button class="btn ghost sm auto" onclick="API.LS.del('cyberdojo_token_admin');render()">${ico('logout')}Salir del modo administrador</button></div>`, { back: 'P05', ancho: 'wide' });
},
P16() {
  const e = S.senseiEsc && buscarEsc(S.senseiEsc);
  const stt = VOZ.disponibleSTT();
  const sugs = ['¿Cómo reconozco un correo falso?', '¿Qué hago si me llaman del banco pidiendo un código?', 'Dame un consejo para mi rol', ...(e ? ['¿Por qué el último combate era así?'] : [])];
  return shell('Sensei', `
   ${sensei(`Pregúntame lo que quieras sobre ataques, señales o tu progreso. ${stt ? 'Toca el micrófono y habla.' : 'Escribe tu pregunta (tu navegador no reconoce voz).'}${e ? `<br><span class="pill" style="margin-top:8px">${ico('target')}Contexto: ${esc(e.titulo)}</span>` : ''}`, 'ok', 52)}
   <div class="chat" id="chat" aria-live="polite">${S.chat.map(m => `<div class="msg ${m.de}">${esc(m.t)}${m.origen ? `<small>${m.origen === 'reglas' ? 'Respuesta sin IA' : ico('sparkles') + 'IA: ' + esc(m.origen)}</small>` : ''}</div>`).join('')}
   ${S.cargando.sensei ? '<div class="msg sensei cargando-msg" role="status"><span class="cargando" aria-hidden="true"></span>Pensando…</div>' : ''}${S.parcial && S.screen === 'P16' ? `<div class="msg yo" style="opacity:.6">${esc(S.parcial)}…</div>` : ''}</div>
   <p class="eyebrow">Sugerencias</p>
   <div class="sugs">${sugs.map(q => `<button onclick="preguntar(this.textContent)">${esc(q)}</button>`).join('')}</div>`,
  { back: 'P05', nav: true, footer: `<div class="composer"><div class="composer-in">
   <form onsubmit="event.preventDefault();preguntar(this.q.value);this.q.value=''"><button type="button" class="micgrande micvoz" id="micsensei" onclick="preguntarVoz()" aria-label="Micrófono: tócalo para preguntar al sensei o para detener" ${stt ? '' : 'disabled'}>${ico('mic')}</button>
   <input name="q" type="text" placeholder="Escribe tu pregunta" aria-label="Escribe tu pregunta" autocomplete="off"><button class="send" aria-label="Enviar">${ico('send')}</button></form>
   ${stt ? `<p class="estadovoz claro" aria-live="polite">${VOZ.textoEstado()}</p>` : ''}</div></div>` });
},
};

R.PEV = () => shell('Tu opinión', EVAL.cuerpoFinal()); // cuestionario final del modo evaluación (no está en el selector «Ir a»)

function humorSeg() { return `<div class="seg" role="group" aria-label="Tono del sensei">${['Serio', 'Algo de humor', 'Chistoso'].map((x, i) => `<button aria-pressed="${U.humor === i}" onclick="guardarPrefs({humor:${i}});render()">${x}</button>`).join('')}</div>`; }
function prefs() {
  const tg = (icono, texto, campo, on) => `<label class="toggle"><span class="t-ico" aria-hidden="true">${ico(icono)}</span><span class="grow">${texto}</span><input type="checkbox" role="switch" ${on ? 'checked' : ''} onchange="guardarPrefs({${campo}:this.checked})"><span class="switch" aria-hidden="true"></span></label>`;
  return `
  <div class="toggles">
  ${tg('mic', 'Usar voz (llamadas y sensei)', 'voz', U.voz)}
  ${tg('captions', 'Subtítulos en llamadas', 'subs', U.subs)}
  ${tg('bell', 'Sonidos y vibración', 'sonidos', U.sonidos !== false)}
  ${tg('eye-off', 'Aparecer con alias en el tablero', 'useAlias', U.useAlias)}
  </div>
  <div class="field" style="margin-top:14px"><label for="alias">Alias</label><input id="alias" type="text" placeholder="Ej. Guardián" value="${esc(U.alias)}" maxlength="24" onchange="guardarPrefs({alias:this.value})"></div>
  <div class="field" style="margin:0"><span class="label">Tamaño de letra</span><div class="seg" role="group" aria-label="Tamaño de letra">${[[1, 'A'], [1.15, 'A+'], [1.3, 'A++']].map(([v, l]) => `<button aria-pressed="${U.fs === v}" onclick="guardarPrefs({fs:${v}});render()">${l}</button>`).join('')}</div></div>`;
}
function checkin() {
  modal('¿Cómo llegas hoy?', `<p class="small muted">Opcional. Solo lo usa el sensei para ajustar el ritmo y el tono. Tu administrador nunca lo ve de forma individual.</p>
   <div class="emo">${['con ganas', 'normal', 'cansado', 'estresado'].map(l => `<button onclick="emocionAntes('${l}')">${cara(l)}<span>${l}</span></button>`).join('')}</div>`,
  [{ t: 'Saltar', ghost: true, fn: () => API.LS.set('cyberdojo_checkin', hoy()) }]);
}
function callerName(e) { return { E03: 'Banco Andino - Seguridad', E07: 'Mesa de ayuda (?)', E10: 'Número desconocido', E15: 'Recursos Humanos (?)' }[e.id] || 'Número desconocido'; }
function actionText(e) {
  const m = { reportar_y_verificar: 'Reporta el mensaje con el botón Reportar y confirma con la persona por un canal que ya conozcas (su anexo o celular de siempre).',
    verificar_por_otro_canal: 'Llama al proveedor al número que ya tenías registrado antes de cambiar cualquier dato bancario.',
    colgar_y_llamar_oficial: 'Cuelga y llama tú al número oficial que está en la tarjeta o en la web.',
    reportar: 'Repórtalo con el botón Reportar sin abrir enlaces ni adjuntos.', reportar_y_no_fusionar: 'No apruebes el cambio; revisa el nombre exacto del paquete y repórtalo.',
    reportar_e_ir_directo_al_sitio: 'Repórtalo y entra al sitio escribiendo la dirección tú mismo.', negar_y_reportar: 'No compartas el código, termina la llamada y repórtala a seguridad.',
    verificar_con_jefatura: 'Pídele que solicite acceso por el canal formal y confirma con la jefatura.', registrar_y_confirmar: 'Pide identificación, registra la visita y confirma con el contacto interno.',
    negar_y_derivar: 'No des datos de otras personas; deriva a RR.HH. y devuelve la llamada al anexo oficial.', entregar_a_ti_sin_conectar: 'No lo conectes; entrégalo a TI.',
    eliminar_y_reportar: 'Bórralo y repórtalo; no abras el enlace.', marcar_legitimo: 'Puedes seguir normalmente. Si dudas, igual puedes verificar por el anexo indicado.',
    negar_y_verificar: 'No des datos por teléfono; acércate o llama al anexo oficial de RR.HH.' };
  return m[e.accion_correcta] || 'Verifica por un canal conocido y reporta.';
}
function hintText() { const e = S.esc; return S.hints === 1 ? `Mira con calma ${e.canal === 'presencial' ? 'quién lo pide y cómo' : 'el remitente'}.` : `Pista 2: ${esc(e.senales[1] || e.senales[0])}.`; }
function torneoActual() {
  if (!S.torneo || !S.sala) return null;
  return S.sala.torneos.find(t => t.id === S.torneo.id) || null;
}

/* ---------------- navegación y datos por pantalla ---------------- */
window.go = id => {
  if (S.screen === 'P08' && id !== 'P08') { EMO.timbreLlamada(false); VOZ.detener(); VOZ.callar(); }
  S.screen = id; S.parcial = '';
  EVAL.alNavegar(id, S);
  render(); window.scrollTo(0, 0);
  const h = $('#vista h1, #vista h2'); h && h.focus({ preventScroll: true });
  cargarDatos(id);
};

async function cargarDatos(id) {
  if (!['P11', 'P12', 'P13'].includes(id)) { cerrarSSE(); cerrarSSE = () => {}; }
  if (id === 'P05' && (API.tieneSesion() || U.email) && API.LS.get('cyberdojo_checkin') !== hoy() && !S.modal) checkin();
  if (!API.enLinea) return;
  try {
    if (id === 'P05' && API.tieneSesion()) { const r = await API.siguiente(false); S.sugerido = r.escenario.id; if (!buscarEsc(r.escenario.id)) EXTRA[r.escenario.id] = r.escenario; if (S.screen === 'P05' && !S.modal) render(); }
    if (id === 'P11') { const r = await API.salas(); S.salas = r.salas; if (S.salas[0]) suscribir(S.salas[0].codigo); if (S.screen === 'P11') render(); }
    if ((id === 'P12' || id === 'P13') && !S.sala) {
      const r = await API.salas(); S.salas = r.salas;
      const s = S.salas.find(x => x.torneos.some(t => t.estado === 'en_curso')) || S.salas[0];
      if (s) { S.sala = s; suscribir(s.codigo); }
    }
    if (id === 'P12' && !torneoActual() && S.sala) {
      const t = S.sala.torneos.find(x => x.estado === 'en_curso');
      if (t) return entrarTorneo(S.sala.codigo, t.id);
      if (S.screen === 'P12') render();
    }
    if (id === 'P13' && S.sala) { S.tablero = await API.tablero(S.sala.codigo); if (S.screen === 'P13') render(); }
    if (id === 'P15' && API.tieneAdmin()) await adminTab(S.adminTab, true);
  } catch (e) { if (!e.offline) toast(e.message, 'warn'); }
}

function suscribir(codigo) {
  cerrarSSE();
  cerrarSSE = API.eventos(codigo, {
    sala: info => {
      S.sala = info;
      if (S.salas) S.salas = S.salas.map(s => s.codigo === info.codigo ? info : s);
      if (['P11', 'P12'].includes(S.screen) && !S.modal) render();
    },
    marcador: d => {
      if (!S.sala) return;
      const t = S.sala.torneos.find(x => x.id === d.torneo); if (t) t.marcador = d.marcador;
      S.ultimoPunto = `+${d.ultimo.puntos} para ${d.ultimo.equipo} (${d.ultimo.quien})`;
      if (S.screen === 'P12' && !S.modal) render();
    },
  });
}

/* ---------------- acciones ---------------- */
window.doLogin = async () => {
  const em = $('#em').value.trim(), org = $('#org').value.trim();
  const b = $('#btnlogin'); b.disabled = true; b.innerHTML = '<span class="cargando"></span>';
  try {
    if (API.enLinea || location.protocol.startsWith('http')) {
      const r = await API.login(em, org);
      aplicarPerfil(r.usuario);
      await sincronizarAhora(true);
      if (pendienteSala) { const c = pendienteSala; pendienteSala = null; return unirse(c); }
      return go(r.nuevo || !U.calibrado ? 'P03' : 'P05');
    }
    throw Object.assign(new Error('offline'), { offline: true });
  } catch (e) {
    if (e.offline) {
      if (org && org.toUpperCase() !== 'KALLPA') { $('#err').textContent = 'No encontramos ese código. Pídeselo al área de TI o deja el campo vacío.'; return; }
      U.email = em; guardarLocal(); toast('Sin conexión: entrenas en modo local y sincronizamos después.', 'warn'); go(U.calibrado ? 'P05' : 'P03');
    } else { $('#err').textContent = e.message; }
  } finally { const bb = $('#btnlogin'); if (bb) { bb.disabled = false; bb.textContent = 'Continuar'; } }
};
window.loginAdmin = async email => {
  try {
    const r = await API.login(email, '', { admin: true });
    if (!r.usuario.esAdmin) { API.LS.del('cyberdojo_token_admin'); $('#erradm').textContent = 'Ese correo no tiene permisos de administrador.'; return; }
    render(); cargarDatos('P15');
  } catch (e) { $('#erradm').textContent = e.message; }
};
window.salir = () => { API.salir(); U = RG.perfilVacio(); guardarLocal(); S.salas = null; S.sala = null; go('P01'); };
window.calib = ok => { if (ok) S.calibOk++; S.calib++; EMO.clic(); render(); };
window.emocionAntes = valor => {
  API.LS.set('cyberdojo_checkin', hoy());
  U.emociones.push({ fecha: new Date().toISOString(), momento: 'antes', valor }); guardarLocal();
  API.emocion('antes', valor);
  cerrarModal(); render();
  if (RG.EMOCIONES_BAJAS.includes(valor)) hablar('Gracias por contarme. Hoy vamos con calma.');
};
window.emocionPost = valor => {
  U.emociones.push({ fecha: new Date().toISOString(), momento: 'despues', valor }); guardarLocal();
  API.emocion('despues', valor);
  const box = $('#emopost');
  if (valor === 'confundido' || valor === 'frustrado') {
    box.outerHTML = `<div>${sensei('Gracias por decírmelo. El siguiente combate será un poco más sencillo. ¿Quieres que te lo explique con calma?', 'ok')}<button class="btn secondary auto" style="margin-top:12px" onclick="S.senseiEsc='${S.esc.id}';go('P16')">${ico('sensei')}Sí, explícame</button></div>`;
  } else box.outerHTML = `<div class="alert ok" role="status" style="margin:0">${ico('check-circle')}<span>Gracias, lo tomo en cuenta para el siguiente combate.</span></div>`;
};

window.start = id => {
  const e = buscarEsc(id); if (!e) return toast('Ese combate no está disponible', 'warn');
  S.esc = e; S.ins = new Set(); S.hints = 0; S.turn = -1; S.lastReply = ''; S.t0 = Date.now(); S.usoVoz = false; S.result = null;
  VOZ.callar();
  go(e.canal === 'llamada' ? 'P08' : 'P07');
  if (e.canal === 'llamada') EMO.timbreLlamada(true);
};
window.siguienteCombate = () => { const e = RG.sugerir(U, ESC); start(e.id); };
window.combateIA = async () => {
  const b = $('#btnia'); if (b) { b.disabled = true; b.innerHTML = '<span class="cargando"></span> El sensei prepara un combate para ti…'; }
  try {
    const r = await API.siguiente(true);
    const e = r.escenario;
    if (!buscarEsc(e.id)) EXTRA[e.id] = e;
    if (!e.generado) toast('La IA no respondió (' + (r.motivo || 'sin LLM configurado') + '). Te doy un combate del banco.', 'warn');
    if (!e.generado) toast('La IA no está disponible ahora; te doy un combate del banco que encaja contigo.', 'warn');
    start(e.id);
  } catch (e) { toast(e.message, 'warn'); render(); }
};
window.inspect = k => { S.ins.add(k); EMO.clic(); render(); say('Elemento inspeccionado'); };
window.hint = () => { if (S.hints < 2) { S.hints++; render(); hablar(document.querySelector('#hintbox .bubble').innerText); } };
window.confirmarRiesgo = () => modal('¿Seguro?', '<p>Esto haría lo que pide el mensaje. En la vida real podría ser irreversible.</p>',
  [{ t: 'Sí, hacerlo', fn: () => { setTimeout(() => decide('responder'), 0); } }, { t: 'Mejor no', primary: true }]);

async function registrar(base, calculo) {
  const c = { idLocal: uid(), escenarioId: S.esc.id, ms: Date.now() - S.t0, fecha: new Date().toISOString(),
    ...(S.torneo ? { torneo: S.torneo } : {}), ...base };
  const antes = belt();
  let r = null;
  try { r = await API.combate(c); } catch (e) { toast(e.message, 'warn'); } // sin conexión: queda en la cola
  if (r) {
    aplicarPerfil(r.perfil);
    return { ok: r.ok, pts: r.puntos, subio: r.subioCinturon, logros: r.logrosNuevos || [], offline: false };
  }
  const out = RG.aplicarCombate(U, { ...c, tacticas: S.esc.tacticas, titulo: S.esc.titulo, canal: S.esc.canal, ok: calculo.ok, puntos: calculo.pts, inspeccionados: base.inspeccionados });
  guardarLocal();
  return { ok: calculo.ok, pts: calculo.pts, subio: belt() > antes, logros: out.logrosNuevos, offline: true };
}

function celebrar(r) {
  if (r.ok) { EMO.gong(); EMO.vibrar(60); } else { EMO.suave(); }
  if (r.logros && r.logros.length) setTimeout(() => toast('Logro: ' + r.logros.map(l => RG.LOGROS[l]).join(', '), 'ok'), 600);
  if (r.subio) {
    setTimeout(() => {
      EMO.subida(); EMO.confeti($('#phone'));
      modal('¡Nuevo cinturón!', `<div style="text-align:center;margin:6px 0 10px" class="stamp">${cinturonSVG(BELTS[belt()].c, 'xl')}</div><p style="text-align:center;font-size:1.125rem;font-weight:650">Cinturón ${BELTS[belt()].n}</p><p class="small muted" style="text-align:center">Tu sala lo verá en el tablero de cinturones.</p>`, [{ t: 'Seguir entrenando', primary: true }]);
      hablar(`¡Felicitaciones! Ahora eres cinturón ${BELTS[belt()].n}.`);
    }, 700);
  }
  if (S.usoVoz) setTimeout(() => hablar(RG.fraseSensei(r.ok, tono().humor) + ' ' + S.esc.debrief), 400);
}

window.decide = async a => {
  const e = S.esc;
  const calc = RG.puntosMensaje(e, a, S.ins.size, S.hints);
  const r = await registrar({ accion: a, inspeccionados: S.ins.size, pistas: S.hints }, calc);
  const seen = Math.min(e.senales.length, S.ins.size + (r.ok ? 1 : 0));
  S.result = { ...r, seen, detail: r.ok ? `Elegiste: ${({ reportar: 'reportar', verificar: 'verificar por otro canal', legitimo: 'marcar como legítimo' })[a]}.`
    : (e.es_ataque ? 'Seguiste la indicación del mensaje. Los +10 son por animarte: así se aprende.' : 'Lo marcaste como sospechoso. Mejor prevenir, pero aprende a reconocer lo legítimo para no saturar a seguridad.') };
  if (a === 'reportar') EMO.sello();
  go('P09'); celebrar(r);
};

window.answer = () => { EMO.timbreLlamada(false); S.turn = 0; render(); decirLinea(); };
async function decirLinea() {
  const e = S.esc;
  await hablar(e.guion[S.turn], { pitch: 0.9 });
  // HU06: al terminar la voz del atacante se activa el micrófono con indicador visible
  if (S.screen === 'P08' && S.turn >= 0 && U.voz && VOZ.disponibleSTT()) talk(true);
}
window.repetirLinea = () => { VOZ.detener(); decirLinea(); };
window.reply = async t => {
  if (!t || S.cargando.evaluar) return;
  S.lastReply = t; S.parcial = '';
  const e = S.esc;
  let ev = RG.evaluarRespuesta(e, t);
  if (!ev.decidido && API.enLinea) {
    S.cargando.evaluar = true; render();
    try { ev = await API.evaluar(e.id, t); } catch (x) { /* se sigue con reglas */ }
    S.cargando.evaluar = false;
    if (S.screen !== 'P08') return;
  }
  if (ev.decidido) return endCall(ev.seguro ? 'ok' : 'cayo', ev.comentario);
  if (S.turn < e.guion.length - 1) { S.turn++; render(); decirLinea(); } else endCall('corte');
};
// Traduce el error del reconocimiento de voz a un mensaje que diga qué hacer.
function msgVoz(codigo) {
  console.warn('[voz] error de reconocimiento:', codigo);
  const m = {
    'sin-stt': 'Tu navegador no reconoce voz: responde con los botones o escribiendo.',
    'not-allowed': 'El micrófono está bloqueado. Toca el candado junto a la dirección y permite el micrófono.',
    'service-not-allowed': 'El navegador no permite el reconocimiento de voz en este sitio. Revisa los permisos del micrófono.',
    'audio-capture': 'No encuentro un micrófono. Conéctalo o elige otro en la configuración de Windows.',
    'network': 'El reconocimiento de voz de Chrome no pudo conectarse a internet (usa los servidores de Google). Revisa tu conexión o usa Edge.',
    'language-not-supported': 'El navegador no soporta el idioma de voz. Responde con botones o escribiendo.',
    'no-speech': 'No te escuché nada. Revisa que el micrófono correcto esté activo y habla de nuevo.',
  }[codigo];
  return m || `No te escuché bien (${codigo}). Habla de nuevo o escribe tu respuesta.`;
}
window.talk = auto => {
  if (VOZ.escuchando()) { VOZ.detener(); render(); return; }
  S.usoVoz = true;
  VOZ.escuchar({ onParcial: p => { S.parcial = p; const y = $('#you'); if (y) y.innerHTML = `<span class="parcial">${ico('mic')} ${esc(p)}</span>`; } })
    .then(txt => { S.parcial = ''; const cmd = VOZ.interpretar(txt); if (cmd.tipo === 'accion' && cmd.accion === 'colgar') return endCall('colgar'); if (cmd.tipo === 'accion' && cmd.accion === 'repetir') return repetirLinea(); reply(txt); })
    .catch(err => { S.parcial = ''; if (S.screen === 'P08') render(); if (!auto && err.message !== 'aborted') toast(msgVoz(err.message), 'warn'); });
  render();
};
window.endCall = async (how, comentario) => {
  EMO.timbreLlamada(false); VOZ.detener(); VOZ.callar();
  const e = S.esc, turno = Math.max(0, S.turn);
  const calc = RG.puntosLlamada(e, how, turno);
  const r = await registrar({ final: how, turno, accion: how }, calc);
  S.result = { ...r, seen: r.ok ? Math.min(e.senales.length, turno + 2) : turno, comentario,
    detail: { ok: 'Te negaste y propusiste verificar por un canal oficial. Perfecto.', colgar: 'Colgaste a tiempo. Válido y seguro.', rechazar: 'No contestaste un número que no conocías. Válido, pero practica también contestar y negarte.', corte: 'El atacante se cansó, pero no llegaste a cortar la conversación tú.', cayo: 'Le diste el dato al atacante. Los +10 son por intentarlo.' }[how] };
  go('P09'); celebrar(r);
};

/* ---- sensei por voz ---- */
window.preguntar = async q => {
  q = String(q || '').trim(); if (!q) return;
  S.chat.push({ de: 'yo', t: q }); S.cargando.sensei = true; render();
  let resp;
  try { resp = await API.sensei(q, S.senseiEsc); } catch (e) {
    const ctx = S.senseiEsc && buscarEsc(S.senseiEsc);
    resp = { respuesta: ctx ? `${ctx.es_ataque ? 'Era un ataque' : 'Era legítimo'}. Señales: ${ctx.senales.slice(0, 2).join('; ')}. ${ctx.debrief}` : 'Sin conexión no puedo pensar mucho, pero la regla de oro siempre sirve: frena, revisa quién te escribe y qué te pide, y verifica por un canal que ya conozcas.', origen: 'reglas' };
  }
  S.cargando.sensei = false;
  S.chat.push({ de: 'sensei', t: resp.respuesta, origen: resp.origen });
  S.chat = S.chat.slice(-12);
  if (S.screen === 'P16') { render(); const c = $('#main'); c && (c.scrollTop = c.scrollHeight); }
  hablar(resp.respuesta);
};
window.preguntarVoz = () => {
  if (VOZ.escuchando()) { VOZ.detener(); render(); return; }
  VOZ.escuchar({ onParcial: p => { S.parcial = p; render(); } })
    .then(t => { S.parcial = ''; const c = VOZ.interpretar(t); if (c.tipo === 'nav' && c.destino !== 'P16') return go(c.destino); preguntar(t); })
    .catch(err => { S.parcial = ''; render(); if (err.message !== 'aborted') toast(msgVoz(err.message), 'warn'); });
  render();
};

/* ---- salas y torneos ---- */
let pendienteSala = null;
window.unirse = async codigo => {
  codigo = String(codigo || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(codigo)) return toast('El código tiene 6 letras o números.', 'warn');
  try {
    const r = await API.unirse(codigo);
    toast(`Te uniste a ${r.nombre} en el equipo ${r.miEquipo}`, 'ok'); EMO.gong();
    S.salas = null; go('P11');
  } catch (e) { toast(e.message, 'warn'); }
};
window.crearSala = async (nombre, equipos) => {
  try {
    const s = await API.crearSala(nombre, equipos.split(',').map(x => x.trim()).filter(Boolean));
    await API.unirse(s.codigo);
    toast(`Sala creada. Código: ${s.codigo}`, 'ok'); S.salas = null; go('P11'); setTimeout(() => verQR(s.codigo), 400);
  } catch (e) { toast(e.message, 'warn'); }
};
window.verQR = codigo => modal(`Código ${codigo}`, `<img class="qrimg" src="${API.qrURL(codigo)}" alt="Código QR para unirse a la sala ${codigo}"><p class="small muted" style="text-align:center">Escanéalo con la cámara del celular o comparte el código <b>${codigo}</b>.</p>`);
window.explicarQR = () => modal('Escanear QR', '<p>Abre la cámara de tu celular y apunta al QR que te comparta tu responsable. Se abrirá CyberDojo y te unirá a la sala automáticamente.</p><p class="small muted">Si no tienes cámara, escribe el código de 6 caracteres.</p>');
window.entrarTorneo = (codigo, id) => {
  S.torneo = { sala: codigo, id };
  S.sala = (S.salas || []).find(s => s.codigo === codigo) || S.sala;
  clearInterval(relojTorneo);
  relojTorneo = setInterval(() => {
    const t = torneoActual(); if (!t) return;
    t.restante_s = Math.max(0, t.restante_s - 1);
    if (t.restante_s === 0 && t.estado === 'en_curso') { t.estado = 'finalizado'; if (S.screen === 'P12') render(); }
    const el = $('#tleft') || $('#tleft2'); if (el && t.estado !== 'finalizado') el.textContent = fmt(t.restante_s);
  }, 1000);
  go('P12');
};
window.verTablero = codigo => { S.sala = (S.salas || []).find(s => s.codigo === codigo) || S.sala; S.tablero = null; go('P13'); };

/* ---- administrador ---- */
window.adminTab = async (tab, silencioso) => {
  S.adminTab = tab; if (!silencioso) render();
  try {
    if (tab === 'metricas') S.metricas = await API.admin.metricas();
    if (tab === 'escenarios') S.adminEsc = await API.admin.escenarios();
    if (tab === 'torneos') S.adminSalas = (await API.admin.salas()).salas;
    if (tab === 'evaluacion') S.evaluacion = await API.admin.evaluacion();
    if (S.screen === 'P15') render();
  } catch (e) { if (e.status === 401 || e.status === 403) API.LS.del('cyberdojo_token_admin'); toast(e.message, 'warn'); render(); }
};
window.exportarCSV = async () => {
  try {
    const b = await API.admin.csv();
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'cyberdojo_metricas.csv'; a.click();
    toast('CSV descargado', 'ok');
  } catch (e) { toast(e.message, 'warn'); }
};
window.revisar = async (id, estado) => {
  try { await API.admin.actualizar(id, { estado }); toast(estado === 'aprobado' ? 'Escenario aprobado: ya se puede usar en torneos' : 'Escenario ' + estado, 'ok'); await refrescarEscenarios(); adminTab('escenarios', true); } catch (e) { toast(e.message, 'warn'); }
};
window.editarEsc = id => {
  const g = S.adminEsc.generados.find(x => x.id === id);
  modal('Editar escenario', `<label class="small" for="ed-t">Título</label><input id="ed-t" type="text" value="${esc(g.titulo)}">
    ${g.mensaje ? `<p></p><label class="small" for="ed-c">Mensaje</label><textarea id="ed-c">${esc(g.mensaje.cuerpo)}</textarea>` : ''}
    <p></p><label class="small" for="ed-d">Debrief del sensei</label><textarea id="ed-d">${esc(g.debrief)}</textarea>`,
  [{ t: 'Guardar y aprobar', primary: true, fn: m => { const d = { titulo: m.querySelector('#ed-t').value, debrief: m.querySelector('#ed-d').value, estado: 'aprobado' }; const c = m.querySelector('#ed-c'); if (c) d.cuerpo = c.value; API.admin.actualizar(id, d).then(async () => { toast('Guardado y aprobado', 'ok'); await refrescarEscenarios(); adminTab('escenarios', true); }).catch(e => toast(e.message, 'warn')); } },
    { t: 'Cancelar', ghost: true }]);
};
window.generarAdmin = async () => {
  const b = $('#btngen'); b.disabled = true; b.innerHTML = '<span class="cargando"></span> Generando…';
  try {
    const r = await API.admin.generar({ rol: $('#genrol').value, dificultad: Number($('#gendif').value) });
    toast(r.generado ? 'Borrador generado: revísalo abajo' : r.mensaje, r.generado ? 'ok' : 'warn');
    adminTab('escenarios', true);
  } catch (e) { toast(e.message, 'warn'); render(); }
};
window.crearTorneo = async () => {
  const ids = [...document.querySelectorAll('input[name=tesc]:checked')].map(x => x.value);
  const codigo = $('#tsala').value;
  try {
    const t = await API.crearTorneo(codigo, { nombre: $('#tn').value, duracion_min: Number($('#tdur').value) || 15, escenarios: ids }, true);
    $('#qrbox').innerHTML = `<p style="text-align:center">Torneo <b>${esc(t.nombre)}</b> creado en la sala <b>${codigo}</b>. Empieza ahora y dura ${t.duracion_min} min.</p><img class="qrimg" src="${API.qrURL(codigo)}" alt="QR de la sala ${codigo}"><p class="small muted" style="text-align:center">Comparte el código o el QR con los equipos.</p>`;
    toast('Torneo creado', 'ok');
  } catch (e) { toast(e.message, 'warn'); }
};
async function refrescarEscenarios() {
  try { const r = await API.escenarios(); ESC = r.escenarios; } catch (e) { /* se queda el banco local */ }
}

/* ---- varios ---- */
window.sincronizarAhora = async silencioso => {
  const r = await API.sincronizar();
  if (r) { aplicarPerfil(r.perfil); if (r.sincronizados) toast(`Se sincronizaron ${r.sincronizados} combate(s) hechos sin conexión`, 'ok'); }
  else if (!silencioso) toast(API.pendientes() ? 'Aún sin conexión: lo intento de nuevo al reconectar' : 'Todo está al día', API.pendientes() ? 'warn' : 'ok');
  if (!silencioso) render();
};
window.comandosVoz = () => modal('Comandos de voz', `<p class="small">Toca el botón del micrófono (o la tecla <kbd>V</kbd>) y di:</p>
  <ul class="small"><li><b>Navegar:</b> "dojo", "progreso", "salas", "torneo", "tablero", "ajustes", "sensei"</li>
  <li><b>En combate:</b> "reportar", "verificar", "es legítimo", "pista", "siguiente"</li>
  <li><b>En llamadas:</b> "contestar", "colgar", "repetir"</li>
  <li><b>Accesibilidad:</b> "letra más grande", "silencio", "volver"</li></ul>
  <p class="small muted">Cualquier otra frase se la paso al sensei como pregunta.</p>`);

/* ---- voz global (RF19) ---- */
function ejecutarComando(c) {
  const pantalla = S.screen;
  if (c.tipo === 'nav') return go(c.destino);
  if (c.tipo === 'pregunta') { if (pantalla !== 'P16') go('P16'); return preguntar(c.texto); }
  const a = c.accion;
  const enCombate = pantalla === 'P07';
  if (enCombate && ['reportar', 'verificar', 'legitimo'].includes(a)) { S.usoVoz = true; return decide(a); }
  if (a === 'pista' && enCombate) return hint();
  if (a === 'siguiente') return siguienteCombate();
  if (a === 'empezar') return pantalla === 'P05' ? start((S.sugerido && buscarEsc(S.sugerido) || RG.sugerir(U, ESC)).id) : siguienteCombate();
  if (a === 'contestar' && pantalla === 'P08' && S.turn === -1) return answer();
  if (a === 'colgar' && pantalla === 'P08') return endCall(S.turn === -1 ? 'rechazar' : 'colgar');
  if (a === 'repetir') return VOZ.ultimo ? hablar(VOZ.ultimo) : toast('No hay nada que repetir todavía');
  if (a === 'callar') return VOZ.callar();
  if (a === 'letra+') { guardarPrefs({ fs: Math.min(1.3, +(U.fs + 0.15).toFixed(2)) }); return render(); }
  if (a === 'letra-') { guardarPrefs({ fs: Math.max(1, +(U.fs - 0.15).toFixed(2)) }); return render(); }
  if (a === 'volver') { const b = $('.back'); return b ? b.click() : go('P05'); }
  if (a === 'comandos') return comandosVoz();
  if (a === 'pista') return toast('Las pistas se piden dentro de un combate');
  toast(`Escuché "${c.texto}", pero aquí no aplica. Di "comandos" para ver opciones.`);
}
function escucharGlobal() {
  const fab = $('#fab'), oido = $('#oido');
  if (VOZ.escuchando()) { VOZ.detener(); fab.classList.remove('on'); oido.hidden = true; return; }
  if (!VOZ.disponibleSTT()) return modal('Voz no disponible', '<p>Tu navegador no tiene reconocimiento de voz. Usa Chrome o Edge (en celular necesita HTTPS). Todo se puede hacer también con botones y texto.</p>');
  const oir = (icono, t) => { oido.innerHTML = ico(icono) + `<span>${esc(t)}</span>`; };
  fab.classList.add('on'); oido.hidden = false; oir('mic', 'Te escucho… di un comando o una pregunta');
  VOZ.escuchar({ onParcial: p => oir('mic', p) })
    .then(t => { oir('check', t); setTimeout(() => { oido.hidden = true; }, 1500); ejecutarComando(VOZ.interpretar(t)); })
    .catch(() => { oir('alert', 'No te escuché. Toca el micrófono e inténtalo otra vez.'); setTimeout(() => { oido.hidden = true; }, 2000); })
    .finally(() => fab.classList.remove('on'));
}

/* ---------------- render ---------------- */
function render() {
  document.documentElement.style.setProperty('--fs', U.fs || 1);
  if (['P07', 'P08', 'P09'].includes(S.screen) && !S.esc) { S.esc = ESC[S.screen === 'P08' ? 2 : 0]; S.turn = -1; S.result = { ok: true, pts: 80, seen: 2, detail: '(vista directa de la pantalla)', logros: [] }; }
  if (S.screen === 'P09' && !S.result) S.result = { ok: true, pts: 0, seen: 0, detail: '', logros: [] };
  $('#vista').innerHTML = R[S.screen]();
  $('#jump').value = S.screen;
  const h = $('#vista h1, #vista h2'); h && h.setAttribute('tabindex', '-1');
  const fab = $('#fab');
  fab.hidden = S.screen === 'P08' || S.screen === 'P16' || S.screen === 'PEV';
  fab.classList.toggle('sinnav', SIN_NAV.includes(S.screen));
  fab.classList.toggle('confooter', S.screen === 'P07');  $('#oido').classList.toggle('sinnav', SIN_NAV.includes(S.screen));
  pintarModal();
  EVAL.alRenderizar();
}

function pintarEstado(salud) {
  const e = $('#estado');
  const on = API.enLinea;
  e.className = 'estado ' + (on ? 'on' : 'off');
  e.querySelector('span').textContent = on ? `Servidor conectado · LLM: ${salud ? salud.llm.proveedor : (S.llm ? S.llm.proveedor : '?')}` : (location.protocol.startsWith('http') ? 'Sin conexión: modo local' : 'Archivo local: sin servidor');
}

/* ---------------- arranque ---------------- */
$('#jump').innerHTML = SCREENS.map(([id, n]) => `<option value="${id}">${id} · ${n}</option>`).join('');
$('#jump').onchange = e => go(e.target.value);
$('#reset').onclick = () => modal('Reiniciar demo', '<p>Se borra el perfil de este navegador y se cierra la sesión. Los datos del servidor se mantienen (usa <code>npm run reset</code> para reiniciarlos).</p>',
  [{ t: 'Reiniciar', primary: true, fn: () => { API.salir(); ['cyberdojo_perfil', 'cyberdojo_checkin'].forEach(API.LS.del); U = RG.perfilVacio(); S.chat = []; S.torneo = null; S.esc = null; S.salas = null; setTimeout(() => go('P01'), 0); } }, { t: 'Cancelar', ghost: true }]);
$('#fab').onclick = escucharGlobal;
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.modal) { cerrarModal(); return; }
  const tag = (e.target.tagName || '').toLowerCase();
  if ((e.key === 'v' || e.key === 'V') && !['input', 'textarea', 'select'].includes(tag) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); S.screen === 'P16' ? preguntarVoz() : escucharGlobal(); }
});
API.alCambiar(async on => {
  pintarEstado();
  if (on) { const r = await API.sincronizar(); if (r) { aplicarPerfil(r.perfil); if (r.sincronizados) toast(`Conexión recuperada: ${r.sincronizados} combate(s) sincronizados`, 'ok'); if (!S.modal) render(); } }
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
EMO.activo = U.sonidos !== false;

EVAL.conectar({ S, modal, cerrarModal, go: id => window.go(id), render, esc, toast });
(async function iniciar() {
  EVAL.iniciar(); // lee ?eval de la URL; sin él, la app no cambia en nada
  const hash = location.hash.slice(1);
  const mSala = hash.match(/sala=([A-Z0-9]{6})/i);
  if (/^P\d\d$/.test(hash)) S.screen = hash;
  else if (API.tieneSesion() || U.email) S.screen = 'P05';
  render();
  const salud = await API.salud();
  S.llm = salud ? salud.llm : null;
  pintarEstado(salud);
  if (salud && API.tieneSesion()) {
    try { aplicarPerfil(await API.perfil()); } catch (e) { /* se queda el perfil local */ }
    await sincronizarAhora(true);
  }
  if (salud) await refrescarEscenarios();
  if (mSala) {
    history.replaceState(null, '', location.pathname);
    if (API.tieneSesion()) return unirse(mSala[1].toUpperCase());
    pendienteSala = mSala[1].toUpperCase(); toast('Ingresa para unirte a la sala ' + pendienteSala); return go('P02');
  }
  render(); cargarDatos(S.screen);
})();
