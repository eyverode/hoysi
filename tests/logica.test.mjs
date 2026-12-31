import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../app/logica.js';
import { mover } from '../app/caja.js';
import { nombreCamara } from '../app/camara.js';
import { demo } from '../app/demo.js';

const pago = p => ({ efectivo: 0, tarjeta: 0, transferencia: 0, fiado: 0, ...p });
const base = () => {
  const db = L.PRUEBA_VACIA();
  db.productos.push({ id: 'a', nombre: 'Gaseosa', codigo: '1', precio: 1190, iva: 19, stock: 10, minimo: 2 });
  db.clientes.push({ id: 'c', nombre: 'Ana', telefono: '3001112233' });
  return db;
};
const items = (db, cant) => [{ ...db.productos[0], cant }];

test('el mismo UPC con 12 cifras o con 0 delante', () => {
  assert.equal(L.codigoLimpio(' 0036000291452 '), '036000291452');
  assert.equal(L.codigoLimpio('036000291452'), '036000291452');
  assert.equal(L.codigoLimpio('7702004003508'), '7702004003508');
});
test('nombres de cámara legibles', () => {
  assert.equal(nombreCamara('camera2 0, facing back', 0), 'Trasera 1');
  assert.equal(nombreCamara('HD Webcam (046d:0825)', 1), 'HD Webcam');
  assert.equal(nombreCamara('', 1), 'Cámara 2');
});

test('venta: total, vuelto, IVA incluido y stock', () => {
  const db = base();
  const v = L.vender(db, items(db, 2), pago({ efectivo: 5000 }));
  assert.equal(v.total, 2380);
  assert.equal(v.vuelto, 2620);
  assert.equal(v.pago.efectivo, 2380);
  assert.deepEqual(L.ivaDe(v.items), { 19: 380 });
  assert.equal(db.productos[0].stock, 8);
});

test('pagos inválidos no cambian nada', () => {
  const db = base();
  for (const p of [pago({ efectivo: 100 }), pago({ tarjeta: 5000 }), pago({ efectivo: -1, tarjeta: 1190 }), pago({ fiado: 1190 }), pago({ efectivo: 1190.5 })])
    assert.throws(() => L.vender(db, items(db, 1), p));
  assert.throws(() => L.vender(db, [], pago({})));
  assert.throws(() => L.vender(db, items(db, 0), pago({})));
  assert.equal(db.ventas.length, 0);
  assert.equal(db.productos[0].stock, 10);
});

test('la í se llena con lo pagado desde la última vez que quedó al día', () => {
  const db = base(), fiar = (n, fecha) => L.vender(db, items(db, n), pago({ fiado: L.totalDe(items(db, n)) }), 'c', fecha);
  assert.equal(L.pagadoDe(db, 'c'), 1, 'sin deuda, llena');
  fiar(1, 10);
  const uno = L.saldoDe(db, 'c');
  assert.equal(L.pagadoDe(db, 'c'), 0);
  L.abonar(db, 'c', uno / 2, 20);
  assert.equal(L.pagadoDe(db, 'c'), .5);
  L.abonar(db, 'c', uno / 2, 30);
  assert.equal(L.pagadoDe(db, 'c'), 1);
  fiar(1, 40);
  assert.equal(L.pagadoDe(db, 'c'), 0, 'lo pagado antes no cuenta para la deuda nueva');
});

test('fiado, abono y anulación', () => {
  const db = base();
  L.vender(db, items(db, 3), pago({ efectivo: 1000, fiado: 2570 }), 'c');
  assert.equal(L.saldoDe(db, 'c'), 2570);
  assert.throws(() => L.abonar(db, 'c', 3000));
  L.abonar(db, 'c', 2000);
  assert.equal(L.saldoDe(db, 'c'), 570);
  L.anular(db, 'v1');
  L.anular(db, 'v1');
  assert.equal(db.productos[0].stock, 10);
  assert.equal(L.saldoDe(db, 'c'), -2000);
  assert.equal(L.resumen(db, 0).total, 0);
});

test('copia de seguridad: la demo pasa, la basura no', () => {
  assert.doesNotThrow(() => L.validarCopia(JSON.parse(JSON.stringify(demo()))));
  assert.throws(() => L.validarCopia({ v: 1 }));
  const mala = demo();
  mala.productos[0].precio = '<img>';
  assert.throws(() => L.validarCopia(mala));
});

test('CSV neutraliza fórmulas y teléfono para WhatsApp', () => {
  assert.equal(L.csv([['=1+1', 'a;b', -5]]), "'=1+1;\"a;b\";-5");
  assert.equal(L.telefonoWa('300 111 2233'), '573001112233');
});

test('ESC/POS: cabecera, un punto negro y franjas', () => {
  const rgba = new Uint8ClampedArray(16 * 130 * 4).fill(255);
  rgba[0] = 0;
  const b = L.escpos(rgba, 16, 130);
  assert.deepEqual([...b.slice(0, 11)], [0x1b, 0x40, 0x1d, 0x76, 0x30, 0, 2, 0, 128, 0, 0x80]);
  assert.equal(b.length, 2 + 8 + 256 + 8 + 4 + 3);
});

test('PDF: la tabla xref apunta a cada objeto', () => {
  const texto = Buffer.from(L.pdfDeJpeg(new Uint8Array([1, 2, 3]), 384, 500, 58)).toString('latin1');
  const filas = [...texto.matchAll(/^(\d{10}) 00000 n /gm)];
  assert.equal(filas.length, 5);
  filas.forEach((m, i) => assert.ok(texto.slice(+m[1]).startsWith(`${i + 1} 0 obj`)));
  assert.ok(texto.slice(+texto.match(/startxref\n(\d+)/)[1]).startsWith('xref'));
});

test('resumen por vendedor y ventas por día', () => {
  const db = base();
  const hoy = new Date(2026, 5, 15, 12);
  const ana = { id: 'u1', nombre: 'Ana' };
  const [p] = db.productos;
  const una = cant => [{ ...p, cant }];
  const pagar = (metodo, valor) => ({ efectivo: 0, tarjeta: 0, transferencia: 0, fiado: 0, [metodo]: valor });
  L.vender(db, una(1), pagar('efectivo', p.precio), null, hoy.getTime(), ana);
  L.vender(db, una(2), pagar('tarjeta', p.precio * 2), null, new Date(2026, 5, 14, 23, 59).getTime());
  assert.equal(L.resumen(db, 0, 'u1').total, p.precio);
  assert.deepEqual(L.porDia(db, 3, hoy).map(d => d.total), [0, p.precio * 2, p.precio]);
  assert.ok(L.recibo(db, db.ventas[0]).some(l => l.t === 'Atendió: Ana'));
});

test('lector: una ráfaga con Enter es un código; lo escrito a mano, no', () => {
  const leer = L.rafaga();
  let t = 0;
  const escribir = (texto, paso) => [...texto].map(k => leer(k, t += paso));
  escribir('7700001', 10);
  assert.equal(leer('Enter', t += 10), '7700001');
  escribir('7700001', 120); // a mano
  assert.equal(leer('Enter', t += 120), null);
  escribir('ab', 90); t += 200; escribir('7700002', 8); // lo de antes no se cuela
  assert.equal(leer('Enter', t += 8), '7700002');
  escribir('123', 10);
  assert.equal(leer('Enter', t += 200), null); // el Enter llegó tarde
});

test('por peso: gramos, libras, kilos y «deme $2.000» cobran lo justo', () => {
  assert.equal(L.gramos('lb', 1, 0), 500);
  assert.equal(L.gramos('kg', 1.25, 0), 1250);
  assert.equal(L.gramos('plata', 2000, 30000), 67);
  assert.throws(() => L.gramos('g', 0, 1000));
  assert.throws(() => L.gramos('plata', 2000, 0));
  const db = base();
  db.productos.push({ id: 'q', nombre: 'Queso', codigo: '', precio: 30000, iva: 0, stock: 1000, minimo: 0, peso: true });
  const v = L.vender(db, [{ ...db.productos[1], cant: 67, valor: 2000 }], pago({ efectivo: 2000 }));
  assert.equal(v.total, 2000);
  assert.equal(db.productos[1].stock, 933);
  assert.equal(L.existencias(db.productos[1]), '0,933 kg');
  assert.ok(L.recibo(db, v).some(l => l.t === '  67 g x $30.000/kg' && l.d === '$2.000'));
  assert.doesNotThrow(() => L.validarCopia(JSON.parse(JSON.stringify(db))));
});

test('la cuenta abierta toma el precio de hoy; archivado o borrado queda igual', () => {
  const db = base();
  const cuenta = [{ id: 'a', nombre: 'Gaseosa', precio: 1000, iva: 19, cant: 2 }, { id: 'x', nombre: 'Borrado', precio: 500, iva: 0, cant: 1 }];
  L.alPrecio(cuenta, db.productos);
  assert.deepEqual([cuenta[0].precio, cuenta[0].antes, cuenta[1].precio], [1190, 1000, 500]);
  db.productos[0].precio = 1000; L.alPrecio(cuenta, db.productos);
  assert.equal(cuenta[0].antes, undefined);
  Object.assign(db.productos[0], { precio: 9999, archivado: true }); L.alPrecio(cuenta, db.productos);
  assert.equal(cuenta[0].precio, 1000);
});

test('en Vender va primero lo más vendido de antes de hoy', () => {
  const db = base();
  db.productos.push({ id: 'b', nombre: 'Pan', codigo: '', precio: 1, iva: 0, stock: null, minimo: 0 });
  const hoy = new Date(2026, 5, 15, 12);
  L.vender(db, [{ ...db.productos[1], cant: 1 }], pago({ efectivo: 1 }), null, new Date(2026, 5, 10).getTime());
  L.vender(db, items(db, 1), pago({ efectivo: 1190 }), null, hoy.getTime()); // lo de hoy no mueve las teclas
  assert.deepEqual(L.ordenVenta(db, db.productos, hoy).map(p => p.id), ['b', 'a']);
});

test('fiado: vencidos primero, mensaje con saldo, fecha y llave; saldar borra la promesa', () => {
  const db = base();
  db.clientes = ['al-dia', 'sin-fecha', 'promete', 'vencido'].map(id => ({ id, nombre: id, telefono: '' }));
  for (const id of ['sin-fecha', 'promete', 'vencido']) L.vender(db, items(db, 1), pago({ fiado: 1190 }), id);
  db.clientes[2].promesa = 200; db.clientes[3].promesa = 50;
  assert.deepEqual(L.porCobrar(db, 100).map(x => [x.c.id, x.vencido]), [['vencido', true], ['promete', false], ['sin-fecha', false], ['al-dia', false]]);
  const m = L.mensajeCobro({ nombre: 'La Esquina', llave: '@esquina' }, db.clientes[3], 1190, 100);
  assert.match(m, /Su saldo es de \$1\.190\.\nHabíamos quedado para el .+\n.+llave Bre-B: @esquina/);
  L.abonar(db, 'vencido', 1190);
  assert.equal(db.clientes[3].promesa, undefined);
});

test('compra: existencias, costo promedio y salida de caja; el costo se congela en la venta', () => {
  const db = base();
  Object.assign(db.productos[0], { costo: 600, stock: 10 });
  mover(db, { tipo: 'conteo', valor: 50000, fecha: 1 });
  L.comprar(db, { productoId: 'a', cant: 10, costo: 8000, deCaja: true, fecha: 2 });
  assert.deepEqual([db.productos[0].stock, db.productos[0].costo, db.caja.at(-1).valor, db.compras.length], [20, 700, 8000, 1]);
  assert.throws(() => L.comprar(db, { productoId: 'a', cant: 1, costo: 90000, deCaja: true }), /no hay tanto/);
  assert.equal(db.productos[0].stock, 20);
  const v = L.vender(db, items(db, 2), pago({ efectivo: 2380 }));
  db.productos[0].costo = 999;
  assert.equal(v.items[0].costo, 700);
  L.vender(db, [{ id: 'x', nombre: 'Varios', precio: 100, iva: 0, cant: 1 }], pago({ efectivo: 100 }));
  assert.deepEqual(L.ganancia(db.ventas), { valor: 980, sinCosto: 1 });
  assert.doesNotThrow(() => L.validarCopia(JSON.parse(JSON.stringify(db))));
});

test('guía de la DIAN: solo orienta a «no responsable» si todo se cumple; la duda va al contador', () => {
  const todo = Object.fromEntries(L.DIAN.preguntas.map(([k]) => [k, k === 'simple' ? 'no' : 'si']));
  assert.equal(L.orientarDian(todo), 'noResponsable');
  for (const [k] of L.DIAN.preguntas) assert.notEqual(L.orientarDian({ ...todo, [k]: 'nose' }), 'noResponsable');
  assert.equal(L.orientarDian({ ...todo, local: 'no' }), 'contador');
  assert.equal(L.orientarDian({ simple: 'si' }), 'simple');
  assert.equal(L.DIAN.tope, 183309000);
});

test('CSV de ventas: peso, costo y ganancia solo para quien administra, comprobante y sin confirmar', () => {
  const db = base();
  Object.assign(db.productos[0], { costo: 700 });
  db.productos.push({ id: 'q', nombre: 'Queso', codigo: '', precio: 20000, costo: 10000, iva: 0, stock: null, minimo: 0, peso: true });
  const aviso = { id: 't', banco: 'Nequi', quien: 'Pedro', monto: 6190, fecha: 1, ref: 'M1' };
  L.vender(db, [...items(db, 1), { ...db.productos[1], cant: 250 }], pago({ transferencia: 6190 }), null, 1, null, { aviso });
  L.vender(db, [{ id: 'x', nombre: 'Varios', precio: 100, iva: 0, cant: 1 }], pago({ transferencia: 100 }), null, 2, null, { sinConfirmar: true });
  const [cab, a, b] = L.filasVentas(db.ventas, true);
  const col = (f, n) => f[cab.indexOf(n)];
  assert.deepEqual(['productos', 'gramos por peso', 'costo', 'ganancia', 'comprobante', 'sin confirmar'].map(n => col(a, n)),
    ['1 Gaseosa, 250 g Queso', 250, 3200, 2990, 'Nequi · Pedro · M1', 'no']);
  assert.deepEqual([col(b, 'costo'), col(b, 'ganancia'), col(b, 'sin confirmar')], ['', '', 'sí']);
  const ciego = L.filasVentas(db.ventas, false);
  assert.ok(!ciego[0].includes('costo') && !ciego[0].includes('ganancia'));
  assert.ok(ciego.every(f => f.length === ciego[0].length));
});

test('la demo trae lo nuevo', () => {
  const db = demo();
  assert.ok(db.productos.some(p => p.peso) && db.productos.some(p => p.costo) && db.compras.length && db.pagos.length);
  assert.ok(db.clientes.every(c => c.promesa) && db.ventas.some(v => v.aviso?.ref));
});
