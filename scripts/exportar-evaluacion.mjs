// Descarga los resultados de la evaluación desde un servidor en marcha y los guarda en docs/evaluacion-usabilidad/:
// resultados.csv, informe-generado.md y resumen.json. Entra como el administrador de la demo.
//
// Uso:  node scripts/exportar-evaluacion.mjs [--base http://127.0.0.1:8098] [--admin javier.huaman@kallpa.test] [--org KALLPA]
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('base', 'http://127.0.0.1:8098'), ADMIN = arg('admin', 'javier.huaman@kallpa.test'), ORG = arg('org', 'KALLPA');
const SALIDA = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'docs', 'evaluacion-usabilidad');
mkdirSync(SALIDA, { recursive: true });

const login = await fetch(`${BASE}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: ADMIN, org: ORG }) });
if (!login.ok) throw new Error('No se pudo entrar como administrador: ' + login.status);
const { token } = await login.json();
const pedir = async ruta => { const r = await fetch(BASE + ruta, { headers: { authorization: 'Bearer ' + token } }); if (!r.ok) throw new Error(ruta + ' -> ' + r.status); return r.text(); };

const csv = await pedir('/api/admin/evaluacion.csv'), md = await pedir('/api/admin/evaluacion.md'), json = JSON.parse(await pedir('/api/admin/evaluacion'));
writeFileSync(join(SALIDA, 'resultados.csv'), csv);
writeFileSync(join(SALIDA, 'informe-generado.md'), md);
writeFileSync(join(SALIDA, 'resumen.json'), JSON.stringify(json, null, 2) + '\n');
console.log(`participantes: ${json.participantes} | CSV ${csv.length} bytes | informe ${md.length} bytes`);
