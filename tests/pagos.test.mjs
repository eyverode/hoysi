import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../app/pagos.js';

const AHORA = 1765500000000;
const pago = (id, x = {}) => ({ id, banco: 'Nequi', monto: 20000, quien: 'Ána Pérez', ref: 'M10482733', fecha: AHORA - 60000, duda: false, ...x });
const base = (pagos, ventas = []) => ({ pagos, ventas });
const venta = (p, x = {}) => ({ id: 'v1', n: 1, anulada: false, aviso: p, ...x });
const dice = (db, q) => P.veredicto(db, { vigilando: true, ahora: AHORA, ...q })?.tipo;

test('unir no duplica, no quita ninguno y va de viejo a nuevo', () => {
  const r = P.unir([pago('a')], [pago('a', { monto: 1 }), pago('b'), pago('b')]);
  assert.deepEqual([r.nuevos.length, r.lista.length, r.lista.find(p => p.id === 'a').monto], [1, 2, 20000]);
  const muchos = P.unir([], Array.from({ length: 2100 }, (_, i) => pago('p' + i, { fecha: 5000 - i }))).lista;
  assert.deepEqual([muchos.length, muchos[0].fecha, P.todos(base(muchos))[0].fecha], [2100, 2901, 5000]);
  assert.equal(P.limpio(pago('a', { duda: undefined })).duda, true);
  for (const x of [{ monto: '5' }, { monto: -1 }, { id: '' }, { quien: null }]) assert.equal(P.limpio(pago('a', x)), null);
});

test('veredicto: ante la duda, nunca «llegó»', () => {
  const p = pago('a');
  assert.equal(dice(base([p]), { ref: '2733', monto: 20000 }), 'llego');
  assert.equal(dice(base([p]), { ref: '2733', monto: 50000 }), 'otro-valor');
  assert.equal(dice(base([p], [venta(p)]), { ref: '2733', monto: 20000 }), 'ya-usado');
  assert.equal(dice(base([p], [venta(p, { anulada: true })]), { ref: '2733', monto: 20000 }), 'llego');
  assert.equal(dice(base([], [venta(p)]), { ref: '2733', monto: 20000 }), 'ya-usado', 'aunque ya no esté en la lista');
  assert.equal(dice(base([p, pago('b', { fecha: AHORA })], [venta(p)]), { ref: '2733', monto: 20000 }), 'ya-usado', 'dos correos del mismo pago');
  assert.equal(dice(base([pago('a', { duda: true })]), { ref: '2733', monto: 20000 }), 'dudoso');
  assert.equal(dice(base([p]), { ref: '9999', monto: 20000 }), 'no-llega');
  assert.equal(dice(base([p]), { ref: '9999', vigilando: false }), 'sin-vigilar');
  assert.equal(dice(base([p]), { ref: '33' }), undefined, 'muy corto para afirmar nada');
  assert.equal(P.veredicto(base([p]), { ref: '2733', monto: 20000, vigilando: true, ahora: AHORA + 3600000 }).viejo, true);
  assert.equal(P.veredicto(base([pago('s', { ref: undefined })]), { ref: '9999', monto: 20000, vigilando: true }).sinRef.id, 's');
});

test('cifras a secas no son un valor, y sin vigilar el «llegó» avisa', () => {
  assert.deepEqual(['2000', '$2000', '20.000', 'M2.0'].map(P.valorEscrito), [0, 2000, 20000, 0]);
  const v = P.veredicto(base([pago('a')]), { ref: '2733', monto: 20000, vigilando: false, ahora: AHORA });
  assert.deepEqual([v.tipo, v.ciego], ['llego', true]);
  assert.equal(P.siguienteDesde({ revisado: AHORA, falta: false }, 7), AHORA - 3600000);
  for (const r of [{ revisado: AHORA, falta: true }, { falta: false }]) assert.equal(P.siguienteDesde(r, 7), 7);
});

test('buscar y saber si está atento', () => {
  const l = [pago('a'), pago('b', { monto: 9800, quien: 'Luis', ref: '55310027' })];
  for (const [q, ids] of [['0027', ['b']], ['$9.800', ['b']], ['20000', ['a']], ['ana per', ['a']], ['27', []], ['', []]]) assert.deepEqual(P.buscar(l, q).map(p => p.id), ids, q);
  assert.equal(P.atento({ ultima: AHORA - 6000, error: '' }, AHORA), true);
  for (const e of [{ ultima: AHORA - 60000 }, { ultima: AHORA, error: 'x' }, { ultima: AHORA, falta: true }, { ultima: 0 }]) assert.equal(P.atento(e, AHORA), false);
});
