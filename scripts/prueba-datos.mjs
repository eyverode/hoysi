// Dos equipos vendiendo a la vez, meses viejos en IndexedDB, datos dañados y años de ventas, en Chrome de verdad.
// Sin Google ni internet: la sesión es de mentira y Firestore, el de scripts/firestore-falso.mjs.
// Uso: node scripts/prueba-datos.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { firestoreFalso } from './firestore-falso.mjs';
import { abrir } from './navegador.mjs';
import { servir } from './servidor.mjs';

const pausa = ms => new Promise(r => setTimeout(r, ms));
const falso = await firestoreFalso();
const UID = 'sol';
const token = 'x.' + Buffer.from(JSON.stringify({ user_id: UID })).toString('base64url') + '.x';
// La app, con la sesión de Google ya abierta.
const s = await servir((ruta, c) => {
  if (ruta === 'firebase.js') return `export default ${JSON.stringify({ projectId: 'demo', emulador: { datos: falso.url, gmail: falso.url } })}`;
  if (ruta === 'app.html') return String(c).replace("connect-src 'self'", "connect-src 'self' http://127.0.0.1:*");
  if (ruta !== 'nube.js') return c;
  const nube = String(c).replace('export function preparar() {', `export function preparar() {\n  auth = { currentUser: { uid: '${UID}', getIdToken: async () => '${token}' } };\n  return Promise.resolve();`);
  assert.ok(nube !== String(c), 'no se pudo poner la sesión de mentira');
  return nube;
});

async function equipo(ancho = 390) {
  const n = await abrir({ ancho, alto: ancho < 500 ? 844 : 800 });
  const js = n.evaluar;
  const e = {
    n, js,
    async hasta(cond, que) { for (let i = 0; i < 300; i++) { if (await js(`Boolean(${cond})`).catch(() => false)) return; await pausa(50); } throw new Error(`No ocurrió: ${que}\n${await js('document.body.innerText')}\n${n.errores.join('\n')}`); },
    toca: sel => js(`document.querySelector(${JSON.stringify(sel)}).click()`, true),
    local: () => js(`JSON.parse(localStorage.checkout)`),
    // Todo: lo reciente y lo archivado, como lo abriría la app.
    todo: () => js(`(async () => { const AL = await import('/almacen.js'); const { base, ...p } = JSON.parse(localStorage.checkout); return AL.crear('checkout').completar(p); })()`),
    cloud: () => js(`(async () => { const N = await import('/nube.js'); return N.traer('${UID}'); })()`),
    alDia: () => e.hasta(`(() => { const x = JSON.parse(localStorage['checkout-nube'] || 'null'); return x?.version && !x.pendiente; })()`, 'subida a la nube'),
    volver: () => js(`dispatchEvent(new Event('online'))`),
    red: hay => js(`Object.defineProperty(navigator, 'onLine', { get: () => ${hay}, configurable: true })`),
    async abre(ruta, listo) { await n.ir(s.url + ruta); await e.hasta(listo, ruta); },
    async vender(producto) {
      if (!await js(`location.pathname === '/vender'`)) await e.toca('nav a[href="/vender"]');
      await e.hasta(`document.querySelector('#lista [data-id="${producto}"]')`, 'productos');
      await e.toca(`#lista [data-id="${producto}"]`);
      await e.toca('#cobrar');
      await e.hasta(`document.querySelector('dialog[open] [name=metodo]')`, 'cobrar');
      await js(`document.querySelector('dialog form').requestSubmit()`);
      await e.hasta(`document.querySelector('dialog[open]')?.innerText.includes('Venta registrada')`, 'venta');
      await js(`document.querySelector('dialog').close()`);
    },
    async foto(nombre) { if (process.argv[2]) writeFileSync(`${process.argv[2]}/${nombre}.png`, await n.foto()); },
  };
  return e;
}

const hace = meses => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() - meses, 10, 12).getTime(); };
const producto = (id, nombre) => ({ id, nombre, codigo: '', precio: 1000, iva: 0, stock: 100, minimo: 1 });
const venta = (n, fecha) => ({ id: 'vieja' + n, n, fecha, total: 1000, vuelto: 0, clienteId: null, vendedor: { id: 'u', nombre: 'Sol' }, anulada: false,
  items: [{ id: 'p1', nombre: 'Pan', precio: 1000, iva: 0, cant: 1 }], pago: { efectivo: 1000, tarjeta: 0, transferencia: 0, fiado: 0 } });
const tienda = ventas => ({ v: 1, tienda: { nombre: 'La Prueba', nit: '', direccion: '', telefono: '', papel: 58 },
  productos: [producto('p1', 'Pan'), producto('p2', 'Leche')], clientes: [], ventas, abonos: [], caja: [] });
const cuenta = { v: 1, usuarios: [{ id: 'u', nombre: 'Sol', rol: 'dueno', google: UID }] };
// Deja un equipo como si ya hubiera usado la app: se escribe desde una página sin la app abierta.
async function sembrar(e, db, nube) {
  await e.n.ir(s.url + 'icono.svg');
  await e.js(`(() => { localStorage.clear(); ${db ? `localStorage.checkout = ${JSON.stringify(JSON.stringify(db))};` : ''}
    localStorage['checkout-cuenta'] = ${JSON.stringify(JSON.stringify(cuenta))}; localStorage['checkout-sesion'] = 'u'; localStorage['checkout-actividad'] = Date.now();
    ${nube ? `localStorage['checkout-nube'] = ${JSON.stringify(JSON.stringify(nube))};` : ''} })()`);
}

const A = await equipo(), B = await equipo(1280);
try {
  // A tiene ventas de hace meses: pasan a IndexedDB y suben aparte
  await sembrar(A, tienda([venta(1, hace(4)), venta(2, hace(3)), venta(3, hace(0))]), { uid: UID, correo: 'sol@example.com', version: null, pendiente: 1 });
  await A.abre('vender', `document.querySelector('#lista [data-id]')`);
  await A.alDia();
  await A.hasta(`JSON.parse(localStorage.checkout).ventas.length === 1`, 'lo viejo sale de localStorage');
  assert.equal((await A.todo()).ventas.length, 3);
  assert.equal(falso.meses.size, 2, 'un documento por mes cerrado');
  assert.equal(falso.nubes.get(UID).fields.v.integerValue, '2');

  // B entra a la misma tienda sin nada y baja todo
  await sembrar(B, null, { uid: UID, correo: 'sol@example.com', version: null, pendiente: 0 });
  await B.abre('vender', `document.querySelector('#lista [data-id]')`);
  await B.alDia();
  assert.equal((await B.todo()).ventas.length, 3);

  // Los dos venden sin internet; A anula además una venta archivada
  await A.red(false); await B.red(false);
  await A.vender('p1'); await A.vender('p1'); await B.vender('p2');
  await A.toca('nav a[href="/ventas"]');
  const mes = new Date(hace(4)), dia = `${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, '0')}-10`;
  await A.hasta(`document.querySelector('input[type=date]')`, 'ventas');
  await A.js(`(() => { const i = document.querySelector('input[type=date]'); i.value = '${dia}'; i.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await A.hasta(`document.querySelector('[data-ver="vieja1"]')`, 'la venta vieja');
  await A.toca('[data-ver="vieja1"]'); await A.hasta(`document.querySelector('#r-anular')`, 'recibo'); await A.toca('#r-anular');
  await A.hasta(`document.querySelector('dialog[open] form .peligro')`, 'confirmar');
  await A.js(`document.querySelector('dialog form').requestSubmit()`);
  await A.hasta(`!document.querySelector('dialog[open]')`, 'anulada');

  // Vuelven los dos a la vez
  await A.red(true); await B.red(true);
  await Promise.all([A.volver(), B.volver()]);
  await A.alDia(); await B.alDia();
  await A.volver(); await B.volver();
  const esperan = async (e, quien) => {
    await e.hasta(`(async () => true)()`, quien);
    for (let i = 0; i < 100; i++) { if ((await e.todo()).ventas.length === 6 && (await e.todo()).ventas[0].anulada) return; await pausa(100); await e.volver(); }
    assert.fail(`${quien} no se puso al día: ${JSON.stringify((await e.todo()).ventas.map(v => [v.id, v.n, v.anulada]))}`);
  };
  await esperan(A, 'A'); await esperan(B, 'B');
  await A.alDia(); await B.alDia();
  const fin = await A.todo(), otro = await B.todo(), nube = await A.cloud();
  for (const [donde, db] of [['A', fin], ['B', otro], ['nube', nube.db]]) {
    assert.equal(db.ventas.length, 6, donde);
    assert.equal(new Set(db.ventas.map(v => v.id)).size, 6, 'sin repetir en ' + donde);
    assert.equal(new Set(db.ventas.map(v => v.n)).size, 6, 'números distintos en ' + donde);
    assert.equal(db.ventas.filter(v => v.anulada).length, 1, donde);
    // 100 − 2 de A + 1 devuelta por la anulada (la existencia sembrada ya no contaba las viejas)
    assert.deepEqual(db.productos.map(p => p.stock), [99, 99], 'existencias en ' + donde);
  }
  // Alguno tuvo que cambiar un número y lo dice
  const textos = await Promise.all([A, B].map(e => e.js('document.body.innerText')));
  assert.ok(textos.some(t => t.includes('Revise estas ventas')), 'avisa del número repetido');
  await (textos[0].includes('Revise') ? A : B).foto('revise');
  for (const e of [A, B]) await e.js(`document.querySelector('dialog').close()`);

  // Datos dañados en A: no sube una tienda vacía encima; se vuelve a traer lo de la nube
  await A.n.ir(s.url + 'icono.svg');
  await A.js(`localStorage.checkout = '{roto'`);
  await A.abre('inicio', `document.querySelector('#vista h1')`);
  await A.hasta(`JSON.parse(localStorage.checkout).productos?.length === 2`, 'vuelve de la nube');
  await A.alDia();
  assert.equal((await A.todo()).ventas.length, 6);
  assert.equal((await A.cloud()).db.ventas.length, 6, 'la nube sigue completa');
  assert.ok(await A.js(`Object.keys(localStorage).some(k => k.startsWith('checkout-danada-'))`));

  // Sin nube y con 40.000 ventas: abre, vende rápido, recuerda la copia y la copia lo trae todo
  await B.n.ir(s.url + 'icono.svg');
  await B.js(`(async () => { localStorage.clear(); indexedDB.deleteDatabase('checkout');
    const AL = await import('/almacen.js'); const db = ${JSON.stringify({ ...tienda([]), avisos: { bancos: [], otros: [], lector: true } })};
    const v = ${JSON.stringify(venta(0, 0))}, ahora = Date.now();
    for (let n = 1; n <= 40000; n++) db.ventas.push({ ...v, id: 'v' + n, n, fecha: ahora - (40001 - n) * 2400000, items: [v.items[0], v.items[0], v.items[0]] });
    await AL.crear('checkout').reemplazar(db, null);
    localStorage['checkout-cuenta'] = ${JSON.stringify(JSON.stringify(cuenta))}; localStorage['checkout-sesion'] = 'u'; localStorage['checkout-actividad'] = Date.now(); })()`);
  let t = Date.now();
  await B.abre('inicio', `document.querySelector('#recordar-copia')`);
  const abrirMs = Date.now() - t;
  await B.foto('copia-1280');
  await B.n.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await B.foto('copia-390');
  await B.js(`window.bajado = []; URL.createObjectURL = (crear => b => (bajado.push(b), crear(b)))(URL.createObjectURL.bind(URL))`);
  await B.toca('[data-copia="ya"]');
  const copia = await B.js(`bajado[0].text()`);
  assert.equal(JSON.parse(copia).ventas.length, 40000);
  assert.ok(!await B.js(`Boolean(document.querySelector('#recordar-copia'))`));

  await B.toca('nav a[href="/vender"]');
  const tiempos = [];
  for (let i = 0; i < 5; i++) {
    await B.hasta(`document.querySelector('#lista [data-id="p2"]')`, 'productos');
    await B.toca('#lista [data-id="p2"]'); await B.toca('#cobrar');
    await B.hasta(`document.querySelector('dialog[open] [name=metodo]')`, 'cobrar');
    tiempos.push(await B.js(`(() => { const t = performance.now(); document.querySelector('dialog form').requestSubmit(); return performance.now() - t; })()`));
    await B.hasta(`document.querySelector('dialog[open]')?.innerText.includes('Venta registrada')`, 'venta');
    await B.js(`document.querySelector('dialog').close()`);
  }
  const medio = tiempos.sort((a, b) => a - b)[2];
  console.log(`40.000 ventas: abrir ${abrirMs} ms, registrar una venta ${medio.toFixed(0)} ms, en localStorage ${await B.js('Math.round(localStorage.checkout.length / 1024)')} KB`);
  assert.ok(medio < 300, 'registrar tarda ' + medio);
  assert.equal((await B.todo()).ventas.length, 40005);

  // Restaurar una copia de la 1.1.1 (sin ids) reemplaza todo
  const antigua = tienda([venta(1, hace(5)), venta(2, hace(0))].map(({ id, ...v }) => v));
  await B.toca('nav a[href="/inicio"]').catch(() => {});
  await B.n.ir(s.url + 'ajustes');
  await B.hasta(`document.querySelector('#restaurar')`, 'ajustes');
  await B.js(`(() => { const i = document.querySelector('#restaurar'), d = new DataTransfer(); d.items.add(new File([${JSON.stringify(JSON.stringify(antigua))}], 'c.json')); i.files = d.files; i.dispatchEvent(new Event('change')); })()`);
  await B.hasta(`document.querySelector('dialog[open] form .peligro')`, 'confirmar');
  await B.js(`document.querySelector('dialog form').requestSubmit()`);
  await B.hasta(`!document.querySelector('dialog[open]')`, 'restaurada');
  await B.n.ir(s.url + 'vender');
  await B.hasta(`document.querySelector('#lista [data-id]')`, 'productos');
  assert.deepEqual((await B.todo()).ventas.map(v => [v.n, v.id]), [[1, 'v1'], [2, 'v2']]);

  const raros = [...A.n.errores, ...B.n.errores].filter(e => !/status of (400|409|404)/.test(e));
  assert.deepEqual(raros, []);
  console.log('Datos: meses en IndexedDB y en la nube, dos equipos a la vez, datos dañados, copia y restaurar. Sin fallos');
} finally {
  await A.n.cerrar(); await B.n.cerrar(); s.cerrar(); falso.datos.close(); falso.datos.closeAllConnections();
}
