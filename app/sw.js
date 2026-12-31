// Sin internet y rápido: la app se abre desde el teléfono. VERSION la pone scripts/version.mjs al publicar y trae todos los archivos juntos.
const VERSION = '99ef3bb07c';
const HUELLAS = {"app.html":"fe78eacdcc5941b6","base.css":"00e6ea5c402a7ef0","app.css":"7f4c13b507cbb54b","app.js":"08d15b6cd4e4ce6b","logica.js":"1bca50bba5ee5971","mezcla.js":"9bc95e709bc28170","almacen.js":"ec172381ab852abf","caja.js":"eda49883c122f1cd","correo.js":"4e0bf989fc689e5e","pagos.js":"fdc911fa418cf155","lector.js":"e98c44107f4ee890","catalogo.js":"b5969fd65d8ff630","acceso.js":"a088b43c463c1bc4","nube.js":"84d9ef33d921c920","porteria.js":"4d9554c6bd05827e","negocios.js":"0df3d3598f7d5c58","firebase.js":"777024715ab43d26","demo.js":"d5a83a146114595d","iconos.js":"04f877966656c3aa","camara.js":"f7d52f1e67f858c9","icono.svg":"7688c24983d7fb02","simbolo.svg":"0663caee8af571c1","icono-180.png":"c6c5b0b00a394f15","icono-512.png":"51fe5e0ea21e898c","fuentes/dela-gothic-one.woff2":"00ffa61fea9edb12","fuentes/atkinson.woff2":"a08caa5110e0cbd8","manifest.webmanifest":"e0a808377da44663","catalogo/latam.tsv":"0502a869ce7cc892","zxing/reader/index.js":"c22e2ef77f107112","zxing/share.js":"3fda73084acfcc32","zxing/zxing_reader.wasm":"98354cd653ca45dd"};
const CACHE = 'checkout-app-' + VERSION;
const FOTOS = 'checkout-fotos-2'; // la 1 guardaba fotos que ya no se muestran
const ARCHIVOS = ['app.html', 'base.css', 'app.css', 'app.js', 'logica.js', 'mezcla.js', 'almacen.js', 'caja.js', 'correo.js', 'pagos.js', 'lector.js', 'catalogo.js', 'acceso.js', 'nube.js', 'porteria.js', 'negocios.js', 'firebase.js', 'demo.js', 'iconos.js', 'camara.js', 'icono.svg', 'simbolo.svg', 'icono-180.png', 'icono-512.png', 'fuentes/dela-gothic-one.woff2', 'fuentes/atkinson.woff2', 'manifest.webmanifest'];
const APARTE = ['catalogo/latam.tsv', 'zxing/reader/index.js', 'zxing/share.js', 'zxing/zxing_reader.wasm']; // pesados: se guardan al usarlos
const LECTOR = APARTE.slice(1); // 1 MB: solo donde el navegador no lee códigos por su cuenta
const RUTAS = new Set([...ARCHIVOS, ...APARTE].map(a => new URL(a, location).pathname));
const PORTADA = new URL('./', location).pathname; // '/' o, en eyver.top, '/hoysi/'
const PROBANDO = location.hostname === '127.0.0.1'; // al programar, primero lo que hay en el disco

// GitHub Pages puede dar un archivo de la versión anterior hasta 10 minutos después de publicar: si alguno no es de esta, no se instala y se intenta en la próxima visita.
const huella = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
async function bajar(c, a) {
  const r = await fetch(a, { cache: 'reload' });
  if (!r.ok || (!PROBANDO && await huella(r.clone()) !== HUELLAS[a])) throw new Error('No es de esta versión: ' + a);
  await c.put(a, r);
}
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => Promise.all(('BarcodeDetector' in self ? ARCHIVOS : [...ARCHIVOS, ...LECTOR]).map(a => bajar(c, a)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(async ks => {
  const viejas = ks.filter(k => k !== CACHE && k !== FOTOS && /^(cuadra|checkout)-/.test(k));
  await Promise.all(viejas.map(k => caches.delete(k)));
  // Hasta la 2.0.0 la página no sabía renovarse: la vuelve a abrir este archivo. Desde la 2.0.1 lo hace app.js, que sabe si hay algo a medias.
  if (viejas.some(k => !k.startsWith('checkout-app-'))) for (const v of await clients.matchAll({ type: 'window' })) v.navigate?.(v.url)?.catch(() => {});
})));

async function traer(e, clave, cache) {
  const r = await fetch(e.request);
  if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(cache).then(c => c.put(clave, copia))); }
  return r;
}
// Se guardan las últimas 400 fotos del catálogo, para verlas sin internet.
async function foto(e) {
  const c = await caches.open(FOTOS);
  const ya = await c.match(e.request.url);
  if (ya) return ya;
  const r = await fetch(e.request);
  if (r.ok) { const copia = r.clone(); e.waitUntil(c.put(e.request.url, copia).then(() => c.keys()).then(ks => Promise.all(ks.slice(0, -400).map(k => c.delete(k))))); }
  return r;
}
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin && url.pathname.startsWith('/catalogo/fotos/')) return e.respondWith(foto(e));
  // /inicio, /demo/vender y demás son la misma página; /creditos es de la portada, que no se guarda
  const ruta = e.request.mode === 'navigate' && url.pathname !== PORTADA && url.pathname !== PORTADA + 'creditos' && /^\/[a-z/]+$/.test(url.pathname) ? '/app.html' : url.pathname;
  if (url.origin !== location.origin || !RUTAS.has(ruta)) return;
  const guardado = () => caches.open(CACHE).then(c => c.match(ruta));
  e.respondWith(PROBANDO ? traer(e, ruta, CACHE).catch(guardado) : guardado().then(r => r || traer(e, ruta, CACHE)));
});
