// Copia la portada de app/ a docs/, la web de https://eyver.top/hoysi/ (GitHub Pages). La app vive solo en hoysipro.web.app: así los datos de una tienda no quedan repartidos entre dos direcciones.
// Uso: node scripts/web.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const APP = 'https://hoysipro.web.app', de = r => new URL('../app/' + r, import.meta.url), a = r => new URL('../docs/' + r, import.meta.url);
const html = readFileSync(de('index.html'), 'utf8')
  .replaceAll('href="/', `href="${APP}/`)
  .replace(/<link rel="manifest"[^>]*>\s*/, '')
  .replace('<title>', '<link rel="canonical" href="https://eyver.top/hoysi/">\n<title>');
// Las hojas y los módulos se traen lo suyo; el resto son archivos que la página nombra.
const css = ['base.css', 'portada.css'].map(f => readFileSync(de(f), 'utf8')).join();
const nombra = [...html.matchAll(/(?:src|srcset|href|poster)="([\w-]+(?:\/[\w.-]+)?\.\w+)"/g), ...css.matchAll(/url\(["']?([\w./-]+)["']?\)/g)].map(m => m[1]);
for (const f of new Set(nombra)) if (f !== 'ya-dentro.js' && !f.startsWith('catalogo/')) { mkdirSync(new URL('./', a(f)), { recursive: true }); copyFileSync(de(f), a(f)); }
writeFileSync(a('ya-dentro.js'), readFileSync(de('ya-dentro.js'), 'utf8').split('\n').slice(2).join('\n')); // sin el salto a la tienda: aquí no hay tienda
const pagina = html.replaceAll('href="catalogo/', `href="${APP}/catalogo/`);
for (const f of ['index.html', 'creditos.html']) writeFileSync(a(f), pagina); // creditos.html: GitHub Pages lo sirve en /hoysi/creditos
writeFileSync(a('.nojekyll'), '');
