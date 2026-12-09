// Navegador para un usuario. Abre CyberDojo en un navegador de verdad (Playwright, 420 x 880),
// describe la pantalla como texto con los elementos numerados y acepta acciones por HTTP local. El usuario solo ve lo que vería una
// persona (títulos, textos, botones, campos); no ve el código ni los identificadores internos de pantalla.
//
// Uso:  node scripts/usuario-simulado.mjs --codigo USUARIO-1 --puerto 9101 [--base http://127.0.0.1:8098] [--video]
// Con --video (o VIDEO=1) graba la sesión completa en docs/evaluacion-usabilidad/usuarios/<codigo>/sesion.webm (se escribe al llamar a /fin).
// Variables: PLAYWRIGHT_DIR (node_modules con playwright-core, si no está en el repo), CHROME_PATH (ejecutable de Chrome/Chromium).
//
// Acciones (todas devuelven la pantalla resultante):
//   GET  /ver                       pantalla actual
//   POST /clic?n=3                  pulsa el elemento 3
//   POST /escribir?n=5  texto=...   escribe en el campo 5 (cuerpo de formulario, UTF-8)
//   POST /escala?n=2&v=4            marca el valor 4 en la escala 2
//   POST /fin                       guarda la última captura y cierra
// Guarda, en docs/evaluacion-usabilidad/usuarios/<codigo>/: capturas de cada cambio de pantalla y registro.jsonl con cada acción.
import { createRequire } from 'node:module';
import http from 'node:http';
import { mkdirSync, rmSync, appendFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR.replace(/\/?$/, '/') : import.meta.url);
const { chromium } = require('playwright-core');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const CODIGO = arg('codigo', 'USUARIO-1').toUpperCase(), PUERTO = Number(arg('puerto', '9101')), BASE = arg('base', 'http://127.0.0.1:8098');
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = join(RAIZ, 'docs', 'evaluacion-usabilidad', 'usuarios', CODIGO);
rmSync(SALIDA, { recursive: true, force: true }); mkdirSync(SALIDA, { recursive: true });

const GRABAR = process.argv.includes('--video') || !!process.env.VIDEO; // graba la sesión completa en sesion.webm
const nav = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
const contexto = await nav.newContext({ viewport: { width: 420, height: 880 },
  ...(GRABAR ? { recordVideo: { dir: join(SALIDA, '_video'), size: { width: 420, height: 880 } } } : {}) });
const page = await contexto.newPage();
page.setDefaultTimeout(6000);
await page.goto(`${BASE}/app/?eval=${CODIGO}`); await page.waitForTimeout(1500);

/** Describe la pantalla y marca los elementos con data-ag="n". */
const leerPantalla = () => page.evaluate(() => {
  const visible = e => !!(e.offsetParent || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  const limpio = s => String(s || '').replace(/\s+/g, ' ').trim();
  document.querySelectorAll('[data-ag]').forEach(e => e.removeAttribute('data-ag'));
  const modal = document.querySelector('#modal'), hayModal = !!(modal && visible(modal));
  const raiz = hayModal ? modal : document.body;
  const etiqueta = e => limpio(e.getAttribute('aria-label') || (e.id && document.querySelector(`label[for="${e.id}"]`)?.innerText) || e.placeholder || e.innerText || e.value || e.title);
  const elems = []; let n = 0;
  for (const e of raiz.querySelectorAll('button, a[href], input:not([type=radio]):not([type=hidden]):not([type=checkbox]), textarea, select, fieldset.likert, [role=tab]')) {
    if (!visible(e) || e.disabled) continue;
    if (hayModal === false && e.closest('#modal')) continue;
    n++; e.setAttribute('data-ag', String(n));
    if (e.matches('fieldset.likert')) {
      const vals = [...e.querySelectorAll('input[type=radio]')].map(r => Number(r.value)), marcado = e.querySelector('input:checked');
      const ext = limpio(e.querySelector('.extremos')?.innerText).replace(/ /g, ' / ');
      elems.push(`[${n}] escala «${limpio(e.querySelector('legend')?.innerText)}»: elige de ${Math.min(...vals)} a ${Math.max(...vals)} (${ext})${marcado ? ` — marcado: ${marcado.value}` : ''}`);
    } else if (e.matches('textarea, input')) elems.push(`[${n}] campo de texto «${etiqueta(e)}»${e.value ? ` — contiene: «${limpio(e.value).slice(0, 60)}»` : ''}`);
    else if (e.matches('select')) elems.push(`[${n}] lista desplegable «${etiqueta(e)}»: ${[...e.options].map(o => limpio(o.text)).join(' | ')}`);
    else elems.push(`[${n}] ${e.matches('a') ? 'enlace' : 'botón'}: ${etiqueta(e).slice(0, 90)}`);
  }
  const titulo = limpio(document.querySelector('#vista h1, #vista h2, main h1, main h2, h1, h2')?.innerText);
  const barra = limpio(document.querySelector('#evbar')?.innerText);
  const aviso = hayModal ? limpio(modal.innerText).slice(0, 700) : '';
  const texto = limpio((document.querySelector('#vista') || document.body).innerText).slice(0, 1400);
  return { titulo, barra, aviso, texto, elems, id: (typeof S !== 'undefined' && S.screen) || '', firma: [titulo, barra, hayModal ? limpio(modal.querySelector('h2,h3,[id=modal-t]')?.innerText) : ''].join('|') };
});

let nCaptura = 0, ultimaFirma = '', nAcciones = 0;
const registrar = o => appendFileSync(join(SALIDA, 'registro.jsonl'), JSON.stringify({ t: new Date().toISOString(), ...o }) + '\n');
async function mostrar(extra = '') {
  await page.waitForTimeout(900);
  const p = await leerPantalla();
  if (p.firma !== ultimaFirma && nCaptura < 60) {
    ultimaFirma = p.firma; nCaptura++;
    const slug = (p.aviso ? 'aviso-' : '') + (p.titulo || 'pantalla').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
    await page.screenshot({ path: join(SALIDA, `${String(nCaptura).padStart(2, '0')}-${slug}.png`) });
  }
  const sal = [extra, `PANTALLA: ${p.titulo || '(sin título)'}`, p.barra ? `BARRA DE LA EVALUACIÓN: ${p.barra}` : '', p.aviso ? `AVISO ABIERTO (hay que atenderlo): ${p.aviso}` : '',
    `TEXTO EN PANTALLA: ${p.texto}`, 'ELEMENTOS:', ...p.elems].filter(Boolean).join('\n');
  return { sal, id: p.id };
}

const cuerpo = req => new Promise(r => { let d = ''; req.on('data', c => (d += c)); req.on('end', () => r(d)); });
const servidor = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), n = u.searchParams.get('n'), v = u.searchParams.get('v');
  const responder = (txt, cod = 200) => { res.writeHead(cod, { 'content-type': 'text/plain; charset=utf-8' }); res.end(txt + '\n'); };
  try {
    if (u.pathname === '/ver') { const m = await mostrar(); return responder(m.sal); }
    if (u.pathname === '/fin') {
      await page.screenshot({ path: join(SALIDA, `${String(++nCaptura).padStart(2, '0')}-final.png`) });
      if (GRABAR) { // el video se termina de escribir al cerrar el contexto; se guarda con un nombre fijo
        const video = page.video(); await contexto.close(); await video.saveAs(join(SALIDA, 'sesion.webm')); rmSync(join(SALIDA, '_video'), { recursive: true, force: true });
      }
      responder('Sesión cerrada.'); setTimeout(async () => { await nav.close(); servidor.close(); process.exit(0); }, 300); return undefined;
    }
    const el = page.locator(`[data-ag="${n}"]`);
    if (!n || !(await el.count())) return responder(`No existe el elemento ${n}. Usa /ver para ver los elementos actuales.`, 400);
    const etiq = (await el.first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, 60);
    if (u.pathname === '/clic') { registrar({ accion: 'clic', n: Number(n), etiqueta: etiq, pantalla: (await leerPantalla().catch(() => ({}))).id }); nAcciones++; await el.first().click(); }
    else if (u.pathname === '/escribir') {
      const texto = new URLSearchParams(await cuerpo(req)).get('texto') ?? u.searchParams.get('texto') ?? '';
      registrar({ accion: 'escribir', n: Number(n), texto: texto.slice(0, 200) }); nAcciones++; await el.first().fill(texto);
    } else if (u.pathname === '/escala') {
      registrar({ accion: 'escala', n: Number(n), valor: Number(v), pregunta: (await el.first().locator('legend').innerText().catch(() => '')).slice(0, 80) }); nAcciones++;
      await el.first().locator(`label:has(input[value="${Number(v)}"])`).click();
    } else return responder('Acción desconocida', 404);
    const m = await mostrar(`(acción hecha: ${u.pathname.slice(1)} ${n}${v ? ' = ' + v : ''}; llevas ${nAcciones} acciones)`);
    return responder(m.sal);
  } catch (e) {
    const m = await mostrar(`NO SE PUDO HACER LA ACCIÓN: ${String(e.message).split('\n')[0]}`).catch(() => ({ sal: String(e.message) }));
    return responder(m.sal);
  }
});
servidor.listen(PUERTO, '127.0.0.1', () => console.log(`usuario simulado ${CODIGO} listo en http://127.0.0.1:${PUERTO}`));
