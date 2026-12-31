// Lo común de los dos recorridos de «venta»: la tienda de ejemplo guardada de verdad en el navegador.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { abrir } from './navegador.mjs';
import { servir } from './servidor.mjs';
import { cuentaDemo, demo } from '../app/demo.js';

export async function tienda(carpeta) {
  if (carpeta) mkdirSync(carpeta, { recursive: true });
  let config = 'null';
  const s = await servir((ruta, c) => ruta === 'firebase.js' ? `export default ${config}` : c);
  const n = await abrir({ ancho: 390, alto: 844, movil: true });
  const js = n.evaluar;
  const q = JSON.stringify;
  const hasta = async (cond, que) => { for (let i = 0; i < 200; i++) { if (await js(`Boolean(${cond})`)) return; await new Promise(r => setTimeout(r, 50)); } throw new Error(`No ocurrió: ${que}\n${await js(`(document.querySelector('dialog[open]') || document.body).innerText`)}\n${n.errores.join('\n')}`); };
  const ve = t => hasta(`document.body.innerText.includes(${q(t)})`, t);
  const toca = async sel => { await hasta(`document.querySelector(${q(sel)})`, sel); await js(`document.querySelector(${q(sel)}).click()`, true); };
  const llena = (d, raiz = 'dialog form', enviar = true) => js(`(() => { const f = document.querySelector(${q(raiz)}); for (const [k, v] of Object.entries(${q(d)})) { const e = f.elements[k]; if (e.type === 'checkbox') e.checked = v; else e.value = v; for (const t of ['input', 'change']) (e.dispatchEvent ? e : f).dispatchEvent(new Event(t, { bubbles: true })); } ${enviar ? 'f.requestSubmit();' : ''} })()`);
  const cerrado = () => hasta(`!document.querySelector('dialog').open`, 'diálogo cerrado');
  const cierra = async () => { await js(`document.querySelector('dialog').close()`); await cerrado(); };
  const ir = async ruta => { await toca(`nav a[href="/${ruta}"]`); await hasta(`location.pathname === '/${ruta}' && !document.querySelector('dialog').open`, ruta); };
  const db = () => js(`JSON.parse(localStorage.checkout)`);
  const tamano = (width, height, mobile = width < 600) => n.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  const foto = async nombre => { if (!carpeta) return; await new Promise(r => setTimeout(r, 700)); writeFileSync(`${carpeta}/${nombre}.png`, await n.foto()); };
  // Entra quien se diga (u0 administra, u1 vende), con la página recién cargada.
  const como = async (u, ruta) => { await js(`localStorage['checkout-sesion'] = ${q(u)}; localStorage['checkout-actividad'] = Date.now()`); await n.ir(s.url + ruta); await hasta(`document.querySelector('#vista h1')`, ruta); };
  // El pie del diálogo queda a la vista y nada lo tapa
  const pieVisible = async que => assert.ok(await js(`(() => { const b = document.querySelector('dialog .pie button:last-child'), r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0 && b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); })()`), `el pie se ve: ${que}`);

  await n.ir(s.url + 'inicio');
  const datos = demo(), { demo: _, ...cuenta } = cuentaDemo();
  delete datos.demo;
  await js(`localStorage.clear(); localStorage.checkout = ${q(q(datos))}; localStorage['checkout-cuenta'] = ${q(q(cuenta))}`);
  const sinFallos = () => assert.deepEqual(n.errores.filter(e => !/open(food|beauty|products)facts/.test(e)), []);
  // Hace de segundo equipo: con nube pero sin internet, así no se pide nada a Google
  const equipo = async (letra, ruta) => {
    config = '{}';
    await n.cdp('Network.enable');
    await n.cdp('Network.setBypassServiceWorker', { bypass: true });
    await n.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(Navigator.prototype, 'onLine', { get: () => false })` });
    await js(`localStorage['checkout-nube'] = JSON.stringify({ nid: 'x', uid: 'x', correo: 'equipo@ejemplo.test', version: null, pendiente: 0, rol: 'dueno', equipo: ${q(letra)} })`);
    await como('u0', ruta);
  };
  return { equipo, n, s, js, hasta, ve, toca, llena, cerrado, cierra, ir, db, tamano, foto, como, pieVisible, sinFallos, fin: async () => { await n.cerrar(); s.cerrar(); } };
}
