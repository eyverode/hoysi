// Pagos en Chrome: comprobante repetido, entregar sin confirmar, emparejar, el anuncio y la demostración.
// Uso: node scripts/prueba-pagos2.mjs [carpeta para capturas]
import assert from 'node:assert/strict';
import { s, n, js, hasta, portero, errores, ve, toca, llena, envia, db, foto, ancha, movil, busca, a, pago, cobrarTransferencia, preparar, cerrar } from './pagos-comun.mjs';
import { pausa } from './equipos.mjs';

try {
  await preparar();
  // Una primera venta pagada con transferencia, para poder repetir su comprobante
  await cobrarTransferencia();
  await pago('uno', 2000, 'M111222'); await ve('Llegaron $2.000 de ANA PEREZ');
  await toca('[name=aviso]'); await envia('dialog form'); await ve('Venta registrada');
  await js(`document.querySelector('dialog').close()`);

  // La misma captura otra vez, y entrega sin confirmar
  await cobrarTransferencia();
  await llena({ ref: 'M111222' }, 'dialog form'); await ve('ya se usó en la venta #1');
  await a('#llegan'); await foto('repetido-390');
  await llena({ ref: '999888' }, 'dialog form'); await ve('No ha llegado');
  portero.caido = true; await ve('No estoy mirando');
  await foto('sin-vigilar-390');
  await js(`document.querySelector('[name=sin]').click()`); await envia('dialog form'); await ve('Venta registrada');
  assert.equal((await db()).ventas[1].sinConfirmar, true);
  portero.caido = false;
  await js(`document.querySelector('dialog').close(); dispatchEvent(new Event('online'))`);

  // Pagos: llega después y se empareja
  await toca('nav a[href="/pagos"]'); await ve('Entregadas sin confirmar');
  await a('#sin-confirmar'); await foto('sin-confirmar-390'); await js('scrollTo(0, 0)');
  await pago('dos', 2000, 'M333444');
  await hasta(`document.querySelector('[data-emparejar]')`, 'pago libre para emparejar');
  // Cifras a secas que son un valor pero no un comprobante no dicen «Sí llegó»
  await busca('2000'); await ve('Ningún comprobante termina en 2000');
  await busca('3444'); await ve('Sí llegó');
  await foto('pagos-390');
  await ancha(); await foto('pagos-1280');
  await toca('[data-emparejar]'); await ve('Pago emparejado');
  const v = (await db()).ventas[1];
  assert.deepEqual([v.aviso.id, v.sinConfirmar], ['dos', undefined]);
  assert.ok(await js('document.documentElement.scrollWidth <= innerWidth'), 'sin desborde');

  // La demostración tiene ejemplos y simula llegadas
  // El anuncio sale también en otra pantalla
  await movil();
  await toca('nav a[href="/vender"]'); await pago('tres', 5000, 'M555666'); await pausa(4500); /* la portería comparte cada lectura 4 s */ await js(`dispatchEvent(new Event('online'))`);
  await hasta(`document.querySelector('#llego').textContent.includes('$5.000')`, 'anuncio en Vender');
  await js('scrollTo(0, 0)'); await foto('anuncio-390');
  await n.ir(s.url + 'demo/pagos'); await ve('Atento a los pagos');
  await toca('#simular'); await hasta(`document.querySelector('#llego').textContent.includes('Llegaron')`, 'anuncio');
  await foto('demo-390');
  assert.ok(await js('document.documentElement.scrollWidth <= innerWidth'), 'sin desborde en el móvil');
  assert.deepEqual(errores(), []);
  console.log('Pagos: comprobante repetido, sin confirmar, emparejar y demostración. Sin fallos');
} finally { await cerrar(); }
