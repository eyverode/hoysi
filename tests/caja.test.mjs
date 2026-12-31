import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../app/logica.js';
import * as K from '../app/caja.js';

test('vuelto con las menos piezas y solo con las que hay', () => {
  assert.deepEqual(K.darVuelto(13700), { 10000: 1, 2000: 1, '1000b': 1, 500: 1, 200: 1 });
  assert.deepEqual(K.darVuelto(6000, { 5000: 1, 2000: 3 }), { 2000: 3 }); // la voraz tomaría el de 5.000 y fallaría
  assert.equal(K.darVuelto(3000, { 5000: 4 }), null);
  assert.deepEqual(K.darVuelto(0), {});
  assert.deepEqual(K.darVuelto(10), { 50: 1 }); // redondea a favor del cliente
  for (let v = 50; v < 100000; v += 50) assert.equal(K.sumar(K.darVuelto(v)), v);
});

test('la caja sigue cada billete: venta, retiro, anulación y conteo', () => {
  const db = L.PRUEBA_VACIA();
  db.productos.push({ id: 'a', nombre: 'Pan', codigo: '', precio: 12000, iva: 0, stock: null, minimo: 0 });
  assert.equal(K.estado(db), null);
  const quien = { id: 'u', nombre: 'Sol' };
  K.mover(db, { tipo: 'conteo', piezas: { 5000: 2, 2000: 5, 500: 4 }, quien, fecha: 10 });
  assert.equal(K.estado(db).total, 22000);
  const pago = { efectivo: 20000, tarjeta: 0, transferencia: 0, fiado: 0 };
  const v = L.vender(db, [{ ...db.productos[0], cant: 1 }], pago, null, 20, quien, { piezas: { entra: { 20000: 1 }, sale: { 5000: 1, 2000: 1, 500: 2 } } });
  assert.equal(v.vuelto, 8000);
  assert.deepEqual(K.estado(db), { desde: 10, total: 34000, piezas: { 20000: 1, 5000: 1, 2000: 4, 500: 2 }, suelto: 0 });
  K.mover(db, { tipo: 'sale', valor: 4000, motivo: 'Hielo', quien, fecha: 30 });
  assert.equal(K.estado(db).suelto, -4000);
  assert.throws(() => K.mover(db, { tipo: 'sale', valor: 90000, motivo: 'x', quien }), /no hay tanto/);
  assert.throws(() => K.mover(db, { tipo: 'entra', valor: 100, motivo: '', quien }), /motivo/);
  L.anular(db, v.id, 40);
  assert.equal(K.estado(db).total, 18000);
  const c = K.mover(db, { tipo: 'conteo', piezas: { 10000: 1 }, quien, fecha: 50 });
  assert.equal(c.esperado, 18000);
  assert.deepEqual(K.estado(db), { desde: 50, total: 10000, piezas: { 10000: 1 }, suelto: 0 });
  assert.doesNotThrow(() => L.validarCopia(JSON.parse(JSON.stringify(db))));
});

test('los billetes anotados tienen que cuadrar con la venta', () => {
  const db = L.PRUEBA_VACIA();
  const items = [{ id: 'a', nombre: 'Pan', precio: 3990, iva: 0, cant: 1 }];
  const pago = { efectivo: 5000, tarjeta: 0, transferencia: 0, fiado: 0 };
  assert.throws(() => L.vender(db, items, pago, null, 1, null, { piezas: { entra: { 2000: 1 }, sale: {} } }), /billetes/);
  assert.throws(() => L.vender(db, items, pago, null, 1, null, { piezas: { entra: { 5000: 1 }, sale: { 500: 1 } } }), /vuelto/);
  L.vender(db, items, pago, null, 1, null, { piezas: { entra: { 5000: 1 }, sale: { 1000: 1, 50: 1 } } }); // 1.010 → se entregan 1.050
  assert.equal(K.movimientos(db)[0].valor, 3950);
});

test('anular devuelve lo recibido y recupera el vuelto, billete por billete', () => {
  const db = L.PRUEBA_VACIA();
  K.mover(db, { tipo: 'conteo', piezas: { 2000: 1, 1000: 1 }, fecha: 1 });
  const items = [{ id: 'a', nombre: 'Pan', precio: 7000, iva: 0, cant: 1 }];
  const v = L.vender(db, items, { efectivo: 10000, tarjeta: 0, transferencia: 0, fiado: 0 }, null, 2, null, { piezas: { entra: { 10000: 1 }, sale: { 2000: 1, 1000: 1 } } });
  L.anular(db, v.id, 3);
  assert.deepEqual(K.estado(db), { desde: 1, total: 3000, piezas: { 2000: 1, 1000: 1 }, suelto: 0 });
});
