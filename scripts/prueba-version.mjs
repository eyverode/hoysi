// Publicar con la versión anterior guardada en el teléfono: la página se renueva sola, espera si hay algo a medias y no mezcla archivos de dos versiones.
// Uso: node scripts/prueba-version.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrir } from './navegador.mjs';

const APP = fileURLToPath(new URL('../app', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'checkout-version-'));
const crear = (nombre, cambios = {}) => {
  const d = join(tmp, nombre);
  cpSync(APP, d, { recursive: true, filter: s => !/[\\/](fotos|portada)$/.test(s) });
  const todos = { 'firebase.js': () => 'export default null', 'app.js': s => s + `\ndocument.documentElement.dataset.version = '${nombre}';`, ...cambios };
  for (const [f, fn] of Object.entries(todos)) writeFileSync(join(d, f), fn(readFileSync(join(d, f), 'utf8')));
  execFileSync(process.execPath, [fileURLToPath(new URL('version.mjs', import.meta.url)), d]);
};
crear('antes', { // como hasta la 2.0.0: la página no sabe renovarse
  'app.js': s => s.replace(/^.*'controllerchange'.*$/m, '') + `\ndocument.documentElement.dataset.version = 'antes';`,
  'sw.js': s => s.replace("'checkout-app-' + VERSION", "'checkout-' + VERSION"),
});
for (const v of ['una', 'dos', 'tres']) crear(v);

const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
let publicada = 'antes', atrasado = {}; // atrasado: archivos que la red todavía da de otra versión
const s = createServer(async (req, res) => {
  let f = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
  if (!extname(f)) f = 'app.html';
  try { const c = await readFile(join(tmp, atrasado[f] || publicada, f)); res.writeHead(200, { 'content-type': TIPOS[extname(f)] || 'application/octet-stream' }).end(c); } catch { res.writeHead(404).end(); }
});
await new Promise(ok => s.listen(0, 'localhost', ok)); // no 127.0.0.1: ahí sw.js lee primero del disco
const url = `http://localhost:${s.address().port}/`;
const n = await abrir({ ancho: 390, alto: 844, movil: true });
const js = n.evaluar;
const pausa = ms => new Promise(ok => setTimeout(ok, ms));
const version = () => js('document.documentElement.dataset.version').catch(() => ''); // mientras recarga no hay página
const hasta = async (v, que) => { for (const fin = Date.now() + 25000; Date.now() < fin; await pausa(100)) if (await version() === v) return; throw new Error(`${que}: sigue en ${await version()}`); };
try {
  await n.ir(url + 'entrar');
  await js('navigator.serviceWorker.ready.then(() => 1)');
  await n.ir(url + 'entrar');
  await hasta('antes', 'la versión de antes queda guardada');

  publicada = 'una';
  await n.ir(url + 'entrar');
  await hasta('una', 'una página de antes de la 2.0.1 se abre de nuevo sola');

  publicada = 'dos'; atrasado = { 'app.js': 'una' };
  await n.ir(url + 'entrar');
  await pausa(5000);
  assert.equal(await version(), 'una', 'con un archivo atrasado no se instala');
  atrasado = {};
  await n.ir(url + 'entrar');
  await hasta('dos', 'se instala en cuanto la red da todo de la misma versión');

  await n.ir(url + 'demo/vender');
  await js(`document.querySelector('#dlg').showModal()`);
  publicada = 'tres';
  await js('navigator.serviceWorker.getRegistration().then(r => r.update()).then(() => 1)');
  await pausa(6000);
  assert.equal(await version(), 'dos', 'con un diálogo abierto espera');
  await js(`document.querySelector('#dlg').close()`);
  await hasta('tres', 'se renueva al cerrar el diálogo');
  console.log('Renovación de versión: bien');
} finally {
  await n.cerrar();
  s.closeAllConnections(); s.close();
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
