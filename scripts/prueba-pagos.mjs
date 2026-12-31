// Pagos en Chrome de verdad: configurar el lector del dueño, copia sin clave y cobrar por transferencia.
// Lo que sigue (comprobantes repetidos, sin confirmar, emparejar) está en prueba-pagos2.mjs.
// Uso: node scripts/prueba-pagos.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { s, js, n, hasta, portero, errores, ve, toca, llena, envia, db, foto, ancha, movil, a, pago, cobrarTransferencia, preparar, cerrar } from './pagos-comun.mjs';

try {
  await preparar();
  // La copia descargada no lleva la clave
  await js(`URL.createObjectURL = b => { b.text().then(t => window.copia = t); return 'blob:x'; }; HTMLAnchorElement.prototype.click = function () {}`);
  await toca('#copia'); await hasta('window.copia', 'copia');
  for (const x of [portero.clave, 'macros/s/', 'pagos\":[{']) assert.ok(!await js(`copia.includes(${JSON.stringify(x)}) || JSON.stringify(localStorage).includes(${JSON.stringify(x)})`), 'ni la copia ni el equipo llevan ' + x);
  await n.ir(s.url + 'inicio'); await ve('Hola, Sol');

  // Cobrar: no se registra solo ni sin tocar la transferencia
  await cobrarTransferencia();
  await ve('Esperando $2.000');
  await a('#llegan'); await foto('esperando-390');
  // A los dos minutos sin llegar, lo dice
  await js(`document.querySelector('#llegan').dataset.desde = Date.now() - 125000`); await ve('Todavía no llega. No entregue aún');
  await js(`document.querySelector('#llegan').dataset.desde = Date.now()`);
  await envia('dialog form'); await ve('marque «Entregar sin confirmar»');
  await pago('uno', 2000, 'M111222');
  await ve('Llegaron $2.000 de ANA PEREZ');
  assert.equal((await db()).ventas.length, 0, 'nunca elige solo');
  await llena({ ref: '1222' }, 'dialog form'); await ve('Sí llegó');
  await a('#llegan'); await foto('cobrar-390');
  await ancha(); await foto('cobrar-1280'); await movil();
  await toca('[name=aviso]'); await envia('dialog form'); await ve('Venta registrada');
  assert.equal((await db()).ventas[0].aviso.ref, 'M111222');
  await js(`document.querySelector('dialog').close()`);

  assert.deepEqual(errores(), []);
  console.log('Pagos: lector, copia sin clave y cobrar. Sin fallos');
} finally { await cerrar(); }
