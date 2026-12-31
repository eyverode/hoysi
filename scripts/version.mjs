// Antes de publicar: pone en sw.js la versión y la huella de cada archivo, para que los teléfonos traigan todo junto y solo de esta versión.
// Uso: node scripts/version.mjs [carpeta]   (sin carpeta, app/)
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const app = process.argv[2] ? pathToFileURL(resolve(process.argv[2]) + '/') : new URL('../app/', import.meta.url);
const sw = readFileSync(new URL('sw.js', app), 'utf8').replaceAll('\r\n', '\n');
const nombres = [...sw.matchAll(/^const (?:ARCHIVOS|APARTE) = \[(.*?)\]/gm)].flatMap(m => [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]));
const sha = t => createHash('sha256').update(t).digest('hex');
const huellas = {};
// Git publica LF: con CRLF en el disco, la huella no sería la del archivo que sirve GitHub Pages.
const leer = n => {
  const u = new URL(n, app), b = readFileSync(u);
  if (!/\.(js|css|html|svg|webmanifest|tsv)$/.test(n) || !b.includes('\r\n')) return b;
  writeFileSync(u, b.toString().replaceAll('\r\n', '\n'));
  return readFileSync(u);
};
for (const n of nombres) { if (!existsSync(new URL(n, app))) throw new Error('sw.js nombra un archivo que no existe: ' + n); huellas[n] = sha(leer(n)).slice(0, 16); }
// Un módulo importado que no esté en la lista dejaría la app en blanco sin internet
for (const n of nombres.filter(n => n.endsWith('.js') && !n.includes('/'))) for (const [, m] of readFileSync(new URL(n, app), 'utf8').matchAll(/^import .*?'\.\/([^']+)'/gm)) if (!nombres.includes(m)) throw new Error(`Falta ${m} en app/sw.js: lo usa ${n}`);
const version = sha(sw.replace(/^const (VERSION|HUELLAS) = .*$/gm, '') + JSON.stringify(huellas)).slice(0, 10);
writeFileSync(new URL('sw.js', app), sw.replace(/^const VERSION.*$/m, `const VERSION = '${version}';`).replace(/^const HUELLAS = .*$/m, `const HUELLAS = ${JSON.stringify(huellas)};`));
console.log('Versión', version);
