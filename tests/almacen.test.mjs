import test from 'node:test';
import assert from 'node:assert/strict';
import { crear } from '../app/almacen.js';
import { PRUEBA_VACIA, anular, validarCopia, vender } from '../app/logica.js';

// localStorage con tope e IndexedDB de mentira.
function disco(tope = Infinity) {
  const d = new Map(), meses = new Map();
  const local = { getItem: k => d.get(k) ?? null, removeItem: k => d.delete(k), setItem(k, v) { if (String(v).length > tope) throw Object.assign(new Error('lleno'), { name: 'QuotaExceededError' }); d.set(k, String(v)); } };
  const idb = {
    falla: false,
    async leer(k) { if (this.falla) throw new Error('roto'); return structuredClone(meses.get(k)); },
    async cambiar(k, fn) { if (this.falla) throw new Error('roto'); meses.set(k, structuredClone(fn(structuredClone(meses.get(k))))); },
    async quitar(p) { for (const k of [...meses.keys()]) if (k.startsWith(p)) meses.delete(k); },
    async borrar() { meses.clear(); },
  };
  return { d, meses, local, idb, abrir: () => crear('t', local, idb) };
}
const corte = new Date(2026, 4, 1).getTime();
const venta = (n, fecha) => ({ id: 'v' + n, n, fecha, total: 100, vuelto: 0, clienteId: null, anulada: false, items: [], pago: { efectivo: 100, tarjeta: 0, transferencia: 0, fiado: 0 } });
const datos = () => {
  const db = PRUEBA_VACIA();
  db.ventas = [venta(1, new Date(2026, 0, 5).getTime()), venta(2, new Date(2026, 2, 5).getTime()), venta(3, new Date(2026, 4, 5).getTime())];
  db.abonos = [{ id: 'a1', clienteId: 'c', valor: 1, fecha: new Date(2026, 0, 6).getTime() }];
  return db;
};
const reabrir = async x => {
  const alm = x.abrir(), crudo = x.local.getItem('t');
  const { base, ...parte } = JSON.parse(crudo);
  return { alm, db: await alm.completar(validarCopia(parte)), local: parte };
};

test('lo viejo pasa a IndexedDB y al reabrir está todo', async () => {
  const x = disco(), alm = x.abrir(), db = datos();
  alm.persistir(db, null, corte);
  assert.equal(JSON.parse(x.local.getItem('t')).ventas.length, 3, 'aún no está a salvo: sigue en localStorage');
  assert.ok(await alm.archivar(db, corte));
  alm.persistir(db, { b: 1 }, corte);
  const r = await reabrir(x);
  assert.equal(r.local.ventas.length, 1);
  assert.deepEqual(r.db.ventas, db.ventas);
  assert.deepEqual(r.db.abonos, db.abonos);
  assert.equal(await r.alm.archivar(r.db, corte), false, 'no se reescribe lo que ya está');
});

test('una venta archivada que se anula vuelve a escribirse en su mes', async () => {
  const x = disco(), alm = x.abrir(), db = datos();
  await alm.archivar(db, corte);
  anular(db, 'v1', 5);
  alm.persistir(db, null, corte);
  assert.equal((await reabrir(x)).db.ventas[0].anulada, true, 'anulada aunque se cierre antes de archivar');
  await alm.archivar(db, corte);
  alm.persistir(db, null, corte);
  const r = await reabrir(x);
  assert.equal(r.local.ventas.length, 1);
  assert.equal(r.db.ventas[0].anulada, true);
});

test('si IndexedDB falla, nada sale de localStorage', async () => {
  const x = disco(), alm = x.abrir(), db = datos();
  x.idb.falla = true;
  await assert.rejects(alm.archivar(db, corte));
  alm.persistir(db, null, corte);
  assert.equal(JSON.parse(x.local.getItem('t')).ventas.length, 3);
});

test('con el historial ilegible o incompleto se avisa', async () => {
  const x = disco(), alm = x.abrir(), db = datos();
  await alm.archivar(db, corte);
  alm.persistir(db, null, corte);
  x.meses.delete([...x.meses.keys()][0]);
  await assert.rejects(reabrir(x), /Falta el historial/);
});

test('deshacer lo que no cabe, también sobre una venta archivada', async () => {
  const x = disco(2000), alm = x.abrir();
  let db = datos();
  await alm.archivar(db, corte);
  alm.persistir(db, null, corte);
  anular(db, 'v2', 9);
  db.ventas.push({ ...venta(4, new Date(2026, 4, 9).getTime()), vendedor: { id: 'u', nombre: 'x'.repeat(3000) } });
  assert.throws(() => alm.persistir(db, null, corte), /lleno/);
  db = alm.revertir(db, PRUEBA_VACIA(), corte);
  assert.deepEqual(db.ventas.map(v => [v.n, v.anulada]), [[1, false], [2, false], [3, false]]);
  assert.ok(!('anuladaEn' in db.ventas[1]));
});

test('restaurar cambia todo; si no cabe, queda lo de antes', async () => {
  const x = disco(3000), alm = x.abrir(), db = datos();
  await alm.archivar(db, corte);
  alm.persistir(db, null, corte);
  const gorda = datos();
  gorda.tienda.nombre = 'x'.repeat(5000);
  await assert.rejects(alm.reemplazar(gorda, null, corte), /lleno/);
  assert.deepEqual((await reabrir(x)).db.ventas, db.ventas);
  const otra = datos();
  otra.ventas = [venta(9, new Date(2026, 1, 1).getTime())];
  otra.abonos = [];
  await alm.reemplazar(otra, null, corte);
  const r = await reabrir(x);
  assert.deepEqual(r.db.ventas.map(v => v.n), [9]);
  assert.deepEqual(r.db.abonos, []);
  assert.deepEqual([...x.meses.keys()].map(k => k.split('/')[1]), ['2026-02']);
});

test('si otra cosa reescribe la clave sin saber del historial, no se pierde', async () => {
  const x = disco(), alm = x.abrir(), db = datos();
  await alm.archivar(db, corte);
  alm.persistir(db, null, corte);
  x.local.setItem('t', x.local.getItem('t')); // la 1.1.1 escribe sin índice: está en otra clave
  assert.equal((await reabrir(x)).db.ventas.length, 3);
});

test('si un mes no se puede escribir, los que sí quedaron no salen de localStorage sin estar anotados', async () => {
  const x = disco(), alm = x.abrir(), db = datos();
  const bien = x.idb.cambiar.bind(x.idb);
  x.idb.cambiar = async (k, fn) => { if (k.endsWith('2026-03')) throw new Error('lleno'); return bien(k, fn); };
  await assert.rejects(alm.archivar(db, corte));
  alm.persistir(db, null, corte);
  assert.deepEqual((await reabrir(x)).db.ventas, db.ventas);
});

test('lo que se anula mientras se archiva sigue pendiente', async () => {
  const x = disco(), alm = x.abrir(), db = datos();
  const bien = x.idb.cambiar.bind(x.idb);
  x.idb.cambiar = async (k, fn) => { await bien(k, fn); anular(db, 'v1', 7); };
  await alm.archivar(db, corte);
  alm.persistir(db, null, corte);
  assert.equal((await reabrir(x)).db.ventas[0].anulada, true);
});

test('un corte en cualquier escritura deja la tienda de antes o la nueva, nunca mezcladas', async () => {
  const nueva = () => { const db = datos(); db.ventas = [venta(7, new Date(2026, 0, 9).getTime()), venta(8, new Date(2026, 4, 9).getTime())]; db.abonos = []; return db; };
  const vieja = datos();
  const vistos = new Set();
  for (let corta = 1; corta < 12; corta++) {
    const x = disco(), alm = x.abrir(), db = datos();
    await alm.archivar(db, corte);
    alm.persistir(db, null, corte);
    let pasos = 0;
    const paso = () => { if (++pasos >= corta) throw new Error('corte'); };
    const { setItem } = x.local, { cambiar, quitar } = x.idb;
    x.local.setItem = (k, v) => { paso(); setItem(k, v); };
    x.idb.cambiar = async (k, fn) => { paso(); return cambiar.call(x.idb, k, fn); };
    x.idb.quitar = async p => { paso(); return quitar.call(x.idb, p); };
    await alm.reemplazar(nueva(), null, corte).catch(() => {});
    Object.assign(x.local, { setItem });
    Object.assign(x.idb, { cambiar, quitar });
    const r = await reabrir(x);
    const nums = r.db.ventas.map(v => v.n).join();
    assert.ok(nums === '7,8' || nums === '1,2,3', `corte ${corta}: ${nums}`);
    assert.deepEqual(r.db.abonos, nums === '7,8' ? [] : vieja.abonos);
    vistos.add(nums);
    // Y lo siguiente que se guarde no rompe nada.
    r.alm.persistir(r.db, null, corte);
    assert.equal((await reabrir(x)).db.ventas.map(v => v.n).join(), nums);
  }
  assert.equal(vistos.size, 2);
});

test('con 40.000 ventas guardar un cambio sigue rápido', async t => {
  const x = disco(), alm = x.abrir(), db = PRUEBA_VACIA();
  db.productos = [{ id: 'p', nombre: 'Pan', codigo: '', precio: 100, iva: 0, stock: 1e6, minimo: 1 }];
  const hasta = new Date(2026, 4, 20).getTime(), item = { id: 'p', nombre: 'Pan', precio: 100, iva: 0, cant: 1 };
  for (let n = 1; n <= 40000; n++) db.ventas.push({ ...venta(n, hasta - (40000 - n) * 2_400_000), items: [item, item, item] }); // unos tres años
  await alm.archivar(db, corte);
  alm.persistir(db, null, corte);
  const tiempos = [];
  for (let i = 0; i < 9; i++) {
    const t0 = performance.now();
    vender(db, [{ ...item }], { efectivo: 100, tarjeta: 0, transferencia: 0, fiado: 0 }, null, hasta + i, null, { id: 'x' + i });
    alm.persistir(db, null, corte);
    tiempos.push(performance.now() - t0);
  }
  const medio = tiempos.sort((a, b) => a - b)[4];
  t.diagnostic(`guardar con 40.000 ventas: ${medio.toFixed(1)} ms; en localStorage, ${Math.round(x.local.getItem('t').length / 1024)} KB`);
  assert.ok(medio < 150, medio + ' ms'); // ~50 ms en un PC libre; holgura para uno cargado
  assert.equal((await reabrir(x)).db.ventas.length, 40009);
});
