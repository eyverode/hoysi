// Servidor local mínimo para capturas y pruebas en el navegador.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../app', import.meta.url));
const TIPOS = { '.vtt': 'text/vtt; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.tsv': 'text/tab-separated-values; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };

// cambia(ruta, cuerpo): deja que una prueba ajuste un archivo antes de servirlo.
export const servir = (cambia = (_, cuerpo) => cuerpo) => new Promise(ok => {
  const s = createServer(async (req, res) => {
    let ruta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^[\\/]+/, '') || 'index.html';
    if (!extname(ruta)) ruta = ruta === 'creditos' ? 'index.html' : 'app.html'; // rutas limpias, como en firebase.json
    try {
      const cuerpo = cambia(ruta, await readFile(join(RAIZ, ruta)));
      res.writeHead(200, { 'content-type': TIPOS[extname(ruta)] || 'application/octet-stream' }).end(cuerpo);
    } catch { res.writeHead(404).end(); }
  }).listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, cerrar: () => { s.closeAllConnections(); s.close(); } }));
});
