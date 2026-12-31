// Lo común de las pruebas de varios equipos: la app en Chrome contra los emuladores de Firebase, con las reglas de verdad.
import { writeFileSync, mkdirSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { abrir } from './navegador.mjs';
import { servir } from './servidor.mjs';
import { emuladores } from './firestore.mjs';
import { porteria } from './porteria.mjs';

export const pausa = ms => new Promise(r => setTimeout(r, ms));
export const vuelta = Date.now().toString(36); // cuentas nuevas en cada corrida: no hace falta vaciar el emulador
const FOTOS = process.env.FOTOS;

// El emulador no entiende por REST `currentDocument.updateTime=<fecha>` (la nube de verdad sí): aquí se le traduce.
const traductor = firestore => new Promise(ok => {
  const s = createServer((req, res) => {
    const ruta = req.url.replace(/currentDocument\.updateTime=([^&]+)/, (_, f) => {
      const t = decodeURIComponent(f);
      return `currentDocument.updateTime.seconds=${Math.floor(Date.parse(t) / 1000)}&currentDocument.updateTime.nanos=${Number((/\.(\d+)Z/.exec(t)?.[1] || '').padEnd(9, '0'))}`;
    });
    req.pipe(request({ host: '127.0.0.1', port: new URL(firestore).port, method: req.method, path: ruta, headers: req.headers }, r => { res.writeHead(r.statusCode, r.headers); r.pipe(res); }));
  }).listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, cerrar: () => { s.closeAllConnections(); s.close(); } }));
});

// Lo que haría una persona en las pantallas del PIN. Sin `solo`, cada equipo nuevo se aprueba por debajo.
export const PIN = '482915';
export const PASAR = `(() => {
  const f = document.querySelector('#candado form') || document.querySelector('.entrada form'), espera = document.querySelector('.entrada #reintentar');
  if (espera && espera.innerText.includes('aprobó')) return espera.click(), 'aprobar';
  if (!f || f.querySelector('button.p').disabled) return;
  if (f.querySelector('.codigo')) return f.requestSubmit();
  const { pin, repite, tienda, codigo, clave } = f.elements;
  if (!pin || tienda || codigo || clave || f.dataset.puesto === f.querySelector('.error').textContent) return;
  f.dataset.puesto = f.querySelector('.error').textContent;
  pin.value = '${PIN}'; if (repite) repite.value = '${PIN}';
  f.requestSubmit();
})()`;

export async function preparar({ solo = false } = {}) {
  const emu = await emuladores('auth,firestore');
  const nube = await traductor(emu.firestore);
  const portero = await porteria({ firestore: emu.firestore });
  const CONFIG = { apiKey: 'demo', authDomain: 'demo-checkout.firebaseapp.com', projectId: 'demo-checkout', acceso: portero.url, emulador: { auth: emu.auth, datos: nube.url } };
  const s = await servir((ruta, c) => ruta === 'firebase.js' ? `export default ${JSON.stringify(CONFIG)}`
    : ruta === 'app.html' ? String(c).replace("connect-src 'self'", "connect-src 'self' http://127.0.0.1:*").replace('frame-src', `frame-src ${emu.auth}`) : c);
  const abiertos = [];
  return {
    url: s.url, portero,
    async equipo() {
      const n = await abrir({ ancho: 390, alto: 844 });
      abiertos.push(n);
      const js = n.evaluar;
      const e = {
        n, js,
        async hasta(cond, que) { for (const fin = Date.now() + 25000; Date.now() < fin;) { if (await js(`Boolean(${cond})`).catch(() => false)) return; if (!solo && await js(PASAR).catch(() => '') === 'aprobar') portero.aprobar(); await pausa(50); } throw new Error(`No ocurrió: ${que}\n${await js('document.body.innerText')}\n${n.errores.join('\n')}`); },
        ve: t => e.hasta(`document.body.innerText.includes(${JSON.stringify(t)})`, t),
        async toca(sel) { await e.hasta(`document.querySelector(${JSON.stringify(sel)})`, sel); await js(`document.querySelector(${JSON.stringify(sel)}).click()`, true); },
        llena: (d, raiz = '.entrada form') => js(`(() => { const f = document.querySelector(${JSON.stringify(raiz)}); for (const [k, v] of Object.entries(${JSON.stringify(d)})) f.elements[k].value = v; f.requestSubmit(); })()`),
        async google(quien) {
          await e.hasta(`document.querySelector('#google')`, 'botón de Google');
          await pausa(1200); // deja cargar el SDK, como haría una persona
          await e.toca('#google');
          const correo = `${quien}.${vuelta}@example.com`;
          await n.enVentana('/emulator/auth/handler', `(async () => {
            const espera = async f => { for (let i = 0; i < 100; i++) { const x = f(); if (x) return x; await new Promise(r => setTimeout(r, 50)); } throw new Error('falta'); };
            await espera(() => document.readyState === 'complete' && document.querySelector('#add-account-button'));
            const ya = [...document.querySelectorAll('.js-reuse-account')].find(x => x.innerText.includes(${JSON.stringify(correo)}));
            if (ya) return ya.click();
            document.querySelector('#add-account-button').click();
            (await espera(() => document.querySelector('#email-input'))).value = ${JSON.stringify(correo)};
            document.querySelector('#display-name-input').value = ${JSON.stringify(quien)};
            document.querySelector('#email-input').dispatchEvent(new Event('input', { bubbles: true }));
            document.querySelector('#sign-in').click();
          })()`);
        },
        // Las claves del negocio abierto.
        clave: (que = '') => js(`(localStorage['checkout-activo'] ? 'checkout:' + localStorage['checkout-activo'] : 'checkout') + ${JSON.stringify(que)}`),
        leer: async (que = '') => js(`JSON.parse(localStorage[${JSON.stringify(await e.clave(que))}] || 'null')`),
        nube: () => e.leer('-nube'),
        db: () => e.leer(),
        alDia: () => e.hasta(`(n => n && n.version && !n.pendiente)(JSON.parse(localStorage[(localStorage['checkout-activo'] ? 'checkout:' + localStorage['checkout-activo'] : 'checkout') + '-nube'] || 'null'))`, 'subida a la nube'),
        async ir(a) { await e.toca(`nav a[href="/${a}"]`); },
        async producto(nombre, precio) { await e.ir('productos'); await e.toca('[data-nuevo]'); await e.llena({ nombre, precio, stock: 9 }, 'dialog form'); await e.ve(nombre); },
        async vender() {
          await e.ir('vender'); await e.toca('#lista [data-id]'); await e.toca('#cobrar');
          await e.hasta(`document.querySelector('dialog[open] [name=metodo]')`, 'cobro');
          await js(`document.querySelector('dialog form').requestSubmit()`);
          await e.ve('Venta registrada'); await js(`document.querySelector('dialog').close()`);
        },
        volver: () => js(`dispatchEvent(new Event('online'))`),
        sinInternet: si => js(`Object.defineProperty(navigator, 'onLine', { get: () => ${!si}, configurable: true })`),
        async foto(nombre) {
          if (!FOTOS) return;
          mkdirSync(FOTOS, { recursive: true });
          await pausa(400);
          writeFileSync(`${FOTOS}/${nombre}-390.png`, await n.foto());
          await n.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
          await pausa(300);
          writeFileSync(`${FOTOS}/${nombre}-1280.png`, await n.foto());
          await n.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
        },
        // Invita desde Ajustes y devuelve el enlace que se enviaría.
        async invitar(persona) {
          await e.ir('inicio').catch(() => {});
          await n.ir(s.url + 'ajustes');
          await e.toca('#invitar'); await e.llena({ persona }, 'dialog form');
          await e.ve('Enviar por WhatsApp');
          const texto = await js(`decodeURIComponent(document.querySelector('dialog a[href^="https://wa.me"]').href)`);
          return { enlace: /(http\S+#invita=\S+)/.exec(texto)[1], codigo: /código ([A-Z0-9-]+)/.exec(texto)[1] };
        },
      };
      return e;
    },
    // Los documentos, saltando las reglas, para mirar qué quedó.
    async documentos(ruta) {
      const r = await fetch(`${emu.firestore}/v1/projects/demo-checkout/databases/(default)/documents/${ruta}`, { headers: { Authorization: 'Bearer owner' } });
      return r.status === 404 ? null : r.json();
    },
    errores: () => abiertos.flatMap(n => n.errores).filter(e => !/status of (400|403|404|409)|cleardot\.gif/.test(e)), // cleardot: el SDK de Google prueba la red cuando va lenta y la CSP lo corta
    async cerrar() { for (const n of abiertos) await n.cerrar(); s.cerrar(); nube.cerrar(); portero.cerrar(); emu.cerrar(); },
  };
}
