// Corrida guiada del modo evaluación con Playwright: un participante simulado recorre T1 y T2, responde ASQ y SUS,
// entra como administrador y descarga el CSV y el informe. Guarda capturas, CSV, informe y resumen en docs/evaluacion-usabilidad/prueba-del-instrumento/ (aparte de los resultados de los usuarios).
//
// Uso (desde la raíz del repo):   make corrida            (ventana visible: make corrida HEADED=1)
// Variables opcionales:
//   PLAYWRIGHT_DIR  carpeta node_modules donde está playwright-core (si no, se busca desde este repo)
//   CHROME_PATH     ejecutable de Chrome/Chromium (si no, el que trae Playwright)
//   CODIGO          código del participante (por defecto USUARIO-1) · PUERTO (por defecto 8098) · HEADED=1 para ver la ventana
// Es una corrida automatizada: sus tiempos son los de un guion, no los de una persona. No cuenta como usuario externo.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
const require = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR.replace(/\/?$/, '/') : import.meta.url);
const { chromium } = require('playwright-core');
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..'), PUERTO = process.env.PUERTO || '8098', BASE = `http://127.0.0.1:${PUERTO}`;
const CODIGO = (process.env.CODIGO || 'USUARIO-1').toUpperCase(), VISIBLE = !!process.env.HEADED;
const SALIDA = RAIZ + '/docs/evaluacion-usabilidad/prueba-del-instrumento/'; // aparte de los resultados de los usuarios: no se pisan
const CAPT = SALIDA + 'capturas';
rmSync(CAPT, { recursive: true, force: true }); mkdirSync(CAPT, { recursive: true });
// Base temporal propia, siempre nueva: el servidor descarta duplicados por participante y tarea, y una base vieja daría datos viejos.
const DBF = join(tmpdir(), 'cyberdojo_corrida_' + PUERTO + '.json'); rmSync(DBF, { force: true });
const srv = spawn('node', ['src/server/index.js'], { cwd: RAIZ, env: { ...process.env, PORT: PUERTO, DB_FILE: DBF, LLM_PROVIDER: 'mock' }, stdio: 'ignore' });
setTimeout(() => { console.log('TIEMPO AGOTADO'); srv.kill(); process.exit(1); }, 330000);
for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE + '/api/salud')).ok) break; } catch { /* */ } await new Promise(r => setTimeout(r, 200)); }
const nav = await chromium.launch({ headless: !VISIBLE, slowMo: VISIBLE ? 300 : 0, executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox', '--window-size=480,980'] });
const page = await (await nav.newContext({ viewport: { width: 420, height: 880 } })).newPage();
page.setDefaultTimeout(8000);
const errJS = []; page.on('pageerror', e => errJS.push(e.message));
let n = 0; const foto = async nombre => { await page.waitForTimeout(500); n++; const f = `${String(n).padStart(2, '0')}-${nombre}.png`; await page.screenshot({ path: `${CAPT}/${f}` }); console.log('  captura', f); };
const lista = async () => page.evaluate(() => [...document.querySelectorAll('button,a')].filter(e => e.offsetParent !== null).map(e => (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40)).filter(Boolean));
const paso = async (txt, fn) => { console.log('▶', txt); try { await fn(); } catch (e) { console.log('   ✗ FALLÓ:', e.message.split('\n')[0]); await foto('fallo-' + txt.replace(/\W+/g, '-').slice(0, 30)); console.log('   botones:', JSON.stringify(await lista())); } };
const btn = (nom, o = {}) => page.getByRole('button', { name: nom, ...o }).first();
const barra = nom => page.locator('#evbar').getByRole('button', { name: nom });

await paso('bienvenida con ?eval=CODIGO', async () => { await page.goto(BASE + '/app/?eval=' + CODIGO); await foto('bienvenida'); });
await paso('ingreso', async () => { await btn('Empezar', { exact: true }).click(); await page.locator('input[type=email]').fill('rosa.quispe@kallpa.test'); await page.locator('input').nth(1).fill('KALLPA'); await foto('ingreso'); await btn(/continuar/i).click(); await page.waitForTimeout(1000); await foto('dojo-checkin'); });
await paso('saltar check-in', async () => { await btn('Saltar').click(); await page.waitForTimeout(1200); await foto('consentimiento'); });
await paso('aceptar consentimiento', async () => { await btn('Entendido, empezar').click(); await foto('dojo-tarea1-lista'); });
await paso('T1 empezar', async () => { await barra('Empezar').click(); await foto('tarea1-en-curso'); });
await paso('T1 abrir combate', async () => { await btn('Empezar combate').click(); await page.waitForTimeout(800); await foto('combate'); });
await paso('T1 reportar', async () => { if (await page.getByRole('button', { name: 'Reportar' }).count()) await btn('Reportar').click(); else { console.log('   (salió una llamada de vishing: se rechaza)'); await btn('Rechazar llamada').click(); } await page.waitForTimeout(1000); await foto('debrief'); });
// Abre el ASQ cierre lo que cierre falte: «¡Nuevo cinturón!» (botón «Seguir entrenando») y el botón «Responder» de la barra compiten por abrirse.
const abrirASQ = async () => { for (let i = 0; i < 10; i++) {
  if (await page.locator('input[name="a0"]').count()) return;
  const seg = page.getByRole('button', { name: 'Seguir entrenando' });
  if (await seg.count()) { await foto('aviso-nuevo-cinturon'); await seg.click(); await page.waitForTimeout(800); continue; }
  const r = page.locator('#evbar').getByRole('button', { name: 'Responder' });
  if (await r.count()) { await r.click(); await page.waitForTimeout(800); continue; }
  await page.waitForTimeout(800); } };
await paso('T1 ASQ', async () => { await abrirASQ(); await foto('asq-t1'); for (const i of [0, 1, 2]) await page.locator(`label:has(input[name="a${i}"][value="2"])`).click(); await page.locator('#evc').fill('Prueba automática del instrumento.'); await foto('asq-t1-respondido'); await btn('Enviar').click(); await page.waitForTimeout(800); await foto('dojo-tarea2-lista'); });
await paso('T2 empezar', async () => { await barra('Empezar').click(); await foto('tarea2-en-curso'); });
await paso('T2 volver al dojo', async () => { await btn('Volver al dojo').click(); await page.waitForTimeout(800); await foto('dojo-con-tarea2'); });
await paso('T2 ir a Salas', async () => { await btn('Salas', { exact: true }).click(); await page.waitForTimeout(1200); await foto('salas'); console.log('   botones:', JSON.stringify(await lista())); });
await paso('T2 entrar al torneo', async () => { await btn('Entrar al torneo').click(); await page.waitForTimeout(1500); await foto('torneo'); console.log('   botones:', JSON.stringify(await lista())); });
await paso('T2 volver a Salas', async () => { await btn(/volver|salir|abandonar/i).click(); await page.waitForTimeout(1000); if (!(await page.getByRole('button', { name: 'Tablero de cinturones' }).count())) await btn('Salas', { exact: true }).click(); await page.waitForTimeout(1000); await foto('salas-tras-torneo'); console.log('   botones:', JSON.stringify(await lista())); });
await paso('T2 ver tablero', async () => { await btn('Tablero de cinturones').click(); await page.waitForTimeout(1500); await foto('tablero'); console.log('   botones:', JSON.stringify(await lista())); });
await paso('T2 ASQ', async () => { await abrirASQ();
  await foto('asq-t2'); for (const [i, v] of [[0, 2], [1, 3], [2, 2]]) await page.locator(`label:has(input[name="a${i}"][value="${v}"])`).click(); await page.locator('#evc').fill('Prueba automática del instrumento.'); await foto('asq-t2-respondido'); await btn('Enviar').click(); await page.waitForTimeout(1000); await foto('tras-asq-t2'); });
await paso('SUS final', async () => { if (await page.locator('#evbar').count()) await barra('Continuar').click(); await page.waitForTimeout(800); await foto('sus-inicio');
  const sus = [4, 2, 4, 2, 5, 1, 4, 2, 4, 2], ext = [5, 4];
  for (const [i, v] of sus.entries()) await page.locator(`label:has(input[name="s${i}"][value="${v}"])`).click();
  for (const [i, v] of ext.entries()) await page.locator(`label:has(input[name="x${i}"][value="${v}"])`).click();
  await page.locator('#evf').fill('Prueba automática del instrumento.'); await foto('sus-respondido'); await btn(/enviar y terminar/i).click(); await page.waitForTimeout(1200); await foto('gracias'); });
await paso('cerrar gracias e ir al admin', async () => { const m = page.locator('#modal'); if (await m.count()) await m.getByRole('button').first().click().catch(() => {}); await page.waitForTimeout(600); await btn('Soy administrador').click(); await page.waitForTimeout(1000); await foto('login-admin'); await btn(/entrar/i).click(); await page.waitForTimeout(1500); await foto('admin-metricas'); });
await paso('pestaña Evaluación', async () => { await page.getByRole('tab', { name: /evaluaci/i }).click(); await page.waitForTimeout(1500); await foto('admin-evaluacion'); await page.evaluate(() => window.scrollTo(0, 99999)); await page.locator('#vista *').last().scrollIntoViewIfNeeded().catch(() => {}); await foto('admin-evaluacion-final'); });
await paso('descargar CSV e informe', async () => {
  const sal = await page.evaluate(async () => { const t = JSON.parse(localStorage.getItem('cyberdojo_token_admin')); const h = { headers: { authorization: 'Bearer ' + t } };
    const g = u => fetch(u, h).then(r => r.text()); return { csv: await g('/api/admin/evaluacion.csv'), md: await g('/api/admin/evaluacion.md'), json: await g('/api/admin/evaluacion') }; });
  const D = SALIDA;
  writeFileSync(D + 'resultados.csv', sal.csv); writeFileSync(D + 'informe-generado.md', sal.md); writeFileSync(D + 'resumen.json', JSON.stringify(JSON.parse(sal.json), null, 2) + '\n');
  console.log('   CSV', sal.csv.length, 'bytes | informe', sal.md.length, 'bytes'); });
console.log('errores JS en toda la corrida:', errJS.length, errJS[0] || '');
await nav.close(); srv.kill('SIGTERM'); process.exit(0);
