import test from 'node:test';
import assert from 'node:assert/strict';
import { unir, corteDe, huella, llave, mezclar, partir, resumen, sobre } from '../app/mezcla.js';
import { PRUEBA_VACIA, anular, validarCopia, vender } from '../app/logica.js';

const cuenta = () => ({ v: 1, usuarios: [{ id: 'u1', nombre: 'Sol', rol: 'dueno' }] });
const copia = structuredClone;
const AHORA = new Date(2026, 5, 15).getTime();
let azar;
const semilla = s => azar = () => (s = (s * 48271) % 2147483647) / 2147483647;
const uno = n => Math.floor(azar() * n);
let nid = 0;

function tienda() {
  const db = PRUEBA_VACIA();
  db.productos = Array.from({ length: 6 }, (_, i) => ({ id: 'p' + i, nombre: 'P' + i, codigo: '', precio: 100 * (i + 1), iva: 0, stock: i ? 500 : null, minimo: 1 }));
  db.clientes = [{ id: 'c1', nombre: 'Ana', telefono: '1' }];
  return db;
}
const venta = (db, fecha, equipo = '', extra = {}) => {
  const p = db.productos[uno(db.productos.length)], cant = 1 + uno(3);
  return vender(db, [{ ...p, cant }], { efectivo: p.precio * cant, tarjeta: 0, transferencia: 0, fiado: 0 }, null, fecha, null, { id: 'v' + ++nid, equipo, ...extra });
};
function mover(db, equipo, desde, n) {
  for (let i = 0; i < n; i++) {
    const t = uno(10);
    if (t === 0) db.abonos.push({ id: 'a' + ++nid, clienteId: 'c1', valor: 50, fecha: desde + i });
    else if (t === 1) (db.compras ||= []).push({ id: 'k' + ++nid, fecha: desde + i, productoId: 'p1', nombre: 'P1', cant: 7, costo: 1, proveedor: '', quien: null }), db.productos[1].stock += 7;
    else if (t === 2 && db.ventas.length) anular(db, db.ventas[uno(db.ventas.length)].id, desde + i);
    else venta(db, desde + i, equipo);
  }
}
// Existencias que salen de las ventas y compras, partiendo de las iniciales.
function existencias(db) {
  return tienda().productos.map(p => p.stock === null ? null : p.stock
    - db.ventas.filter(v => !v.anulada).reduce((s, v) => s + v.items.filter(i => i.id === p.id).reduce((a, i) => a + i.cant, 0), 0)
    + (db.compras || []).filter(c => c.productoId === p.id).reduce((s, c) => s + c.cant, 0));
}
const juntar = (base, a, b) => mezclar(base, { db: a, cuenta: cuenta() }, { db: b, cuenta: cuenta() });
const ids = db => ['ventas', 'abonos', 'compras'].flatMap(k => (db[k] || []).map(x => x.id)).sort();

test('propiedades con datos al azar', () => {
  for (let s = 1; s <= 300; s++) {
    semilla(s);
    const x = tienda();
    mover(x, '', AHORA - 100000, 8);
    const base = resumen(x, cuenta(), AHORA);
    const igual = juntar(base, copia(x), copia(x));
    assert.deepEqual(igual.db, x, 'mezclar(x,x,x)=x, semilla ' + s);
    assert.equal(igual.cambio, false);

    const a = copia(x), b = copia(x);
    mover(a, '', AHORA, uno(10));
    mover(b, 'B', AHORA + 5, uno(10));
    const r = juntar(base, a, b);
    assert.deepEqual(ids(r.db), [...new Set([...ids(a), ...ids(b)])].sort(), 'nada se pierde ni se duplica, semilla ' + s);
    for (const v of [...a.ventas, ...b.ventas]) if (v.anulada) assert.ok(r.db.ventas.find(w => w.id === v.id).anulada);
    const nuevas = db => db.ventas.filter(v => !x.ventas.some(w => w.id === v.id)).reduce((t, v) => t + v.total, 0);
    assert.equal(r.db.ventas.reduce((t, v) => t + v.total, 0), x.ventas.reduce((t, v) => t + v.total, 0) + nuevas(a) + nuevas(b));
    assert.deepEqual(r.db.productos.map(p => p.stock), existencias(r.db), 'existencias, semilla ' + s);

    // Aplicar otra vez la misma nube no cambia nada.
    const base2 = resumen(b, cuenta(), AHORA);
    assert.deepEqual(juntar(base2, r.db, b).db, r.db, 'dos veces, semilla ' + s);
    // El otro equipo trae lo que este subió y quedan iguales.
    const otro = juntar(resumen(b, cuenta(), AHORA), b, copia(r.db));
    assert.deepEqual(otro.db, r.db, 'convergen, semilla ' + s);
    assert.doesNotThrow(() => validarCopia(copia(r.db)));
  }
});

test('subió pero la respuesta se perdió: las existencias no se descuentan dos veces', () => {
  semilla(7);
  const x = tienda(), base = resumen(x, cuenta(), AHORA);
  const a = copia(x);
  for (let i = 0; i < 5; i++) venta(a, AHORA + i);
  const r = juntar(base, a, copia(a));
  assert.deepEqual(r.db.productos.map(p => p.stock), existencias(a));
});

test('la misma venta anulada en los dos equipos devuelve el inventario una sola vez', () => {
  semilla(3);
  const x = tienda();
  const v = venta(x, AHORA);
  const base = resumen(x, cuenta(), AHORA), a = copia(x), b = copia(x);
  anular(a, v.id, AHORA + 50);
  anular(b, v.id, AHORA + 20);
  const r = juntar(base, a, b);
  assert.equal(r.db.ventas[0].anuladaEn, AHORA + 20);
  assert.deepEqual(r.db.productos.map(p => p.stock), tienda().productos.map(p => p.stock));
});

test('la misma transferencia en dos ventas: se queda la más antigua', () => {
  semilla(4);
  const x = tienda(), base = resumen(x, cuenta(), AHORA);
  const aviso = { id: 't1', banco: 'Nequi', quien: 'Ana', monto: 9999, fecha: AHORA };
  const a = copia(x), b = copia(x);
  venta(a, AHORA + 100, '', { aviso });
  venta(b, AHORA + 10, 'B', { aviso });
  const r = juntar(base, a, b);
  assert.deepEqual(r.db.ventas.map(v => [Boolean(v.aviso), Boolean(v.sinConfirmar)]), [[true, false], [false, true]]);
  assert.equal(r.avisos.length, 1);
  assert.ok(r.renombradas, 'hay que reescribir el historial');
});

test('«cobrada aparte» marcada en un solo equipo no se pierde al juntar', () => {
  const v = { id: 'v1', n: 1, fecha: 5, total: 100, anulada: false, sinConfirmar: true };
  for (const [a, b] of [[{ ...v, aparte: true }, v], [v, { ...v, aparte: true }]]) assert.equal(unir([a], [b])[0].aparte, true);
});

test('el aviso del banco gana a «sin confirmar»', () => {
  semilla(5);
  const x = tienda(), v = venta(x, AHORA, '', { sinConfirmar: true }), a = copia(x), b = copia(x);
  delete b.ventas[0].sinConfirmar;
  b.ventas[0].aviso = { id: 't', banco: 'N', quien: '', monto: 1, fecha: 1 };
  const r = juntar(resumen(x, cuenta(), AHORA), a, b).db.ventas[0];
  assert.equal(r.aviso.id, 't');
  assert.ok(!r.sinConfirmar);
  assert.ok(v.sinConfirmar);
});

test('mismo número y mismo id sin letra de equipo: no se pierde ninguna', () => {
  const x = tienda(), base = resumen(x, cuenta(), AHORA);
  const a = copia(x), b = copia(x);
  semilla(6);
  venta(a, AHORA + 1, '', { id: 'v1' });
  venta(b, AHORA + 2, '', { id: 'v1' });
  const r = juntar(base, a, b);
  assert.equal(r.db.ventas.length, 2);
  assert.equal(new Set(r.db.ventas.map(v => v.id)).size, 2);
  assert.deepEqual(r.db.ventas.map(v => v.n).sort(), [1, 2]);
  assert.equal(r.db.ventas.find(v => v.fecha === AHORA + 2).n, 1, 'la de la nube conserva su número');
  assert.ok(r.renombradas && r.avisos.length);
});

test('campo por campo, existencias por diferencias y borrados', () => {
  const x = tienda();
  x.productos[2].foto = 'data:image/jpeg;base64,' + 'A'.repeat(5000);
  x.clientes.push({ id: 'c2', nombre: 'Beto', telefono: '2' }, { id: 'c3', nombre: 'Caro', telefono: '3' });
  const c = cuenta();
  c.usuarios.push({ id: 'u2', nombre: 'Lu', rol: 'vendedor' });
  const base = resumen(x, c, AHORA);
  assert.ok(JSON.stringify(base).length < 3000, 'la base no carga las fotos');
  const a = copia(x), b = copia(x), ca = copia(c), cb = copia(c);
  a.productos[1].precio = 111; a.productos[1].stock -= 3; a.productos[1].nombre = 'mío';
  b.productos[1].minimo = 9; b.productos[1].stock += 10; b.productos[1].nombre = 'suyo';
  b.productos[2].foto = 'data:image/jpeg;base64,' + 'B'.repeat(5000);
  a.productos[3].stock = null;
  a.clientes = a.clientes.filter(k => k.id !== 'c2' && k.id !== 'c3');
  b.clientes[2].telefono = '999';
  a.tienda.nombre = 'La mía'; b.tienda.nit = '900';
  b.avisos = { bancos: ['nequi'], otros: [] };
  ca.usuarios.pop(); cb.usuarios.push({ id: 'u3', nombre: 'Ed', rol: 'vendedor' });
  const r = mezclar(base, { db: a, cuenta: ca }, { db: b, cuenta: cb });
  assert.deepEqual(r.db.productos[1], { ...x.productos[1], precio: 111, stock: 507, minimo: 9, nombre: 'mío' });
  assert.match(r.db.productos[2].foto, /BBB/);
  assert.equal(r.db.productos[3].stock, null);
  assert.deepEqual(r.db.clientes.map(k => k.id), ['c1', 'c3'], 'c2 se borra; c3 la editó el otro');
  assert.deepEqual([r.db.tienda.nombre, r.db.tienda.nit], ['La mía', '900']);
  assert.deepEqual(r.db.avisos.bancos, ['nequi']);
  assert.deepEqual(r.cuenta.usuarios.map(u => u.id), ['u1', 'u3']);
  assert.equal(a.productos[1].stock, 497, 'no cambia lo que recibe');
});

test('un formulario abierto no pisa lo que llegó mientras tanto', () => {
  const antes = { id: 'p', nombre: 'Pan', precio: 100, stock: 5 };
  const actual = { ...antes, stock: 2 };
  assert.deepEqual(sobre(antes, { ...antes, precio: 200 }, actual), { ...antes, precio: 200, stock: 2 });
});

test('partir por meses y huella sin importar el orden', () => {
  const corte = corteDe(AHORA);
  assert.equal(corte, new Date(2026, 4, 1).getTime());
  semilla(8);
  const x = tienda();
  for (const f of [new Date(2026, 1, 3), new Date(2026, 3, 30), new Date(2026, 4, 1), new Date(2026, 5, 2)]) venta(x, f.getTime());
  const { reciente, meses } = partir(x, corte);
  assert.equal(reciente.ventas.length, 2);
  assert.deepEqual(Object.keys(meses), ['2026-02', '2026-04']);
  assert.equal(huella({ ventas: x.ventas }), huella({ ventas: [...x.ventas].reverse() }));
  const antes = huella({ ventas: x.ventas });
  anular(x, x.ventas[0].id);
  assert.notEqual(huella({ ventas: x.ventas }), antes);
  assert.equal(llave(x.ventas[0]).split('|').length, 3);
});

test('tres equipos vendiendo y sincronizando a su ritmo, durante meses: nada se pierde y todos llegan a lo mismo', () => {
  const conectar = x => ({ db: copia(x), cuenta: cuenta(), base: resumen(x, cuenta(), AHORA), v: 0, pendiente: false });
  for (let s = 1; s <= 150; s++) {
    semilla(s);
    const inicial = tienda();
    let nube = { db: copia(inicial), cuenta: cuenta(), v: 0 }, reloj = AHORA;
    const equipos = ['', 'B', 'C'].map(letra => ({ letra, ...conectar(inicial) }));
    const creados = new Set(), anuladas = new Set();
    const sincronizar = e => {
      if (e.v !== nube.v) {
        const r = mezclar(e.base, e, copia(nube));
        Object.assign(e, { db: r.db, cuenta: r.cuenta, base: resumen(nube.db, nube.cuenta, reloj), v: nube.v });
      }
      if (e.pendiente) {
        nube = { db: copia(e.db), cuenta: copia(e.cuenta), v: nube.v + 1 };
        Object.assign(e, { base: resumen(e.db, e.cuenta, reloj), v: nube.v, pendiente: false });
      }
    };
    for (let paso = 0; paso < 60; paso++) {
      const e = equipos[uno(3)];
      reloj += uno(10) ? 1000 + uno(100000) : 20 * 864e5; // a veces pasan semanas
      if (uno(3)) {
        mover(e.db, e.letra, reloj, 1);
        e.pendiente = true;
      } else sincronizar(e);
      for (const v of e.db.ventas) { creados.add(v.id); if (v.anulada) anuladas.add(v.id); }
    }
    for (const e of [...equipos, ...equipos]) sincronizar(e);
    assert.deepEqual(nube.db.ventas.map(v => v.id).sort(), [...creados].sort(), 'ventas, semilla ' + s);
    assert.deepEqual(new Set(nube.db.ventas.filter(v => v.anulada).map(v => v.id)), anuladas, 'anuladas, semilla ' + s);
    assert.deepEqual(nube.db.productos.map(p => p.stock), existencias(nube.db), 'existencias, semilla ' + s);
    for (const e of equipos) assert.deepEqual(e.db, nube.db, `convergen ${e.letra}, semilla ${s}`);
  }
});

test('anulación subida en el mes pero sin llegar al documento principal: la existencia vuelve una sola vez', () => {
  const x = tienda();
  const v = vender(x, [{ ...x.productos[1], cant: 2 }], { efectivo: 400, tarjeta: 0, transferencia: 0, fiado: 0 }, null, AHORA - 100 * 864e5, null, { id: 'vieja' });
  const base = resumen(x, cuenta(), AHORA), a = copia(x), nube = copia(x);
  anular(a, v.id, AHORA);
  Object.assign(nube.ventas[0], { anulada: true, anuladaEn: AHORA }); // el mes llegó, las existencias no
  const sinContar = [llave(nube.ventas[0])];
  const uno_ = mezclar(base, { db: a, cuenta: cuenta() }, { db: nube, cuenta: cuenta(), sinContar });
  assert.equal(uno_.db.productos[1].stock, 500);
  // Si la subida vuelve a chocar, la segunda mezcla tampoco suma de más.
  const dos = mezclar(resumen(nube, cuenta(), AHORA), { db: uno_.db, cuenta: cuenta() }, { db: nube, cuenta: cuenta(), sinContar });
  assert.equal(dos.db.productos[1].stock, 500);
});

test('una tienda de la 1.3.0, sin ids, abierta en dos equipos no se duplica', () => {
  const x = tienda();
  vender(x, [{ ...x.productos[1], cant: 1 }], { efectivo: 200, tarjeta: 0, transferencia: 0, fiado: 0 }, null, AHORA - 100 * 864e5);
  vender(x, [{ ...x.productos[1], cant: 1 }], { efectivo: 200, tarjeta: 0, transferencia: 0, fiado: 0 }, null, AHORA);
  x.abonos.push({ clienteId: 'c1', valor: 50, fecha: AHORA, metodo: 'efectivo' });
  x.ventas.forEach(v => delete v.id);
  const a = validarCopia(copia(x)), b = validarCopia(copia(x));
  venta(a, AHORA + 10);
  const r = mezclar(null, { db: a, cuenta: cuenta() }, { db: b, cuenta: cuenta() });
  assert.deepEqual([r.db.ventas.length, r.db.abonos.length], [3, 1]);
});
