// Vender: lector, cantidades, peso, valor suelto, existencias, cliente nuevo, anulación y orden de las teclas.
// Uso: node scripts/prueba-venta.mjs [carpeta de capturas]
import assert from 'node:assert/strict';
import { tienda } from './venta-comun.mjs';

const t = await tienda(process.argv[2]);
const { n, js, hasta, ve, toca, llena, cierra, cerrado, ir, db, tamano, foto, como, pieVisible, equipo } = t;
// Un lector: teclas cada 10 ms (la marca de tiempo va en el evento, así no depende de la carga del equipo)
const lee = async codigo => {
  let cuando = Date.now() / 1000;
  for (const k of [...codigo, 'Enter']) {
    const d = k === 'Enter' ? { key: k, code: k, text: '\r', windowsVirtualKeyCode: 13 } : { key: k, text: k };
    await n.cdp('Input.dispatchKeyEvent', { type: 'keyDown', timestamp: cuando += .01, ...d });
    await n.cdp('Input.dispatchKeyEvent', { type: 'keyUp', timestamp: cuando, key: k });
  }
};
const lineas = () => js(`[...document.querySelectorAll('#cuenta li b')].map(b => b.textContent)`);
const suma = () => js(`document.querySelector('#suma').textContent`);
const tecla = id => `#lista [data-id="${id}"]`;
try {
  await como('u0', 'vender');

  // 16: lo más vendido de antes de hoy, primero; cada tecla dice cuántos van
  assert.equal(await js(`document.querySelector('#lista button').dataset.id`), 'p0');
  await toca(tecla('p0')); await toca(tecla('p0'));
  assert.deepEqual(await js(`[document.querySelector('${tecla('p0')}').dataset.n, document.querySelector('${tecla('p0')} .llevan').textContent]`), ['2', 'Lleva 2']);

  // 2: el lector sirve con el foco en una tecla, sin repetir el producto de la tecla
  await js(`document.querySelector('${tecla('p1')}').focus()`);
  await lee('7700006');
  await ve('Leche 900 ml agregado');
  assert.deepEqual(await lineas(), ['Arroz 500 g', 'Leche 900 ml']);

  // 5: cantidad escrita
  await toca('[data-cant="1"]'); await llena({ cant: 30 }); await cerrado();
  assert.equal(await suma(), '$134.200');

  // 6: valor suelto, sin mover existencias
  await toca('#suelto'); await llena({ precio: 1500 }); await cerrado();
  assert.ok((await lineas()).includes('Varios'));

  // 7: «$2.000 de queso»
  await toca(tecla('p9')); await llena({ modo: 'plata', cuanto: 2000 }, 'dialog form', false);
  await ve('83 g');
  await foto('peso');
  await llena({}); await cerrado();
  assert.ok((await js(`document.querySelector('#cuenta').innerText`)).includes('$2.000'));
  await foto('vender');

  // 2 y 1: con el cobro abierto el lector no hace nada, y el pie queda a la vista también en un celular pequeño
  await toca('#cobrar'); await hasta(`document.querySelector('dialog').open`, 'cobro');
  await lee('7700001');
  assert.equal(await js(`document.querySelector('dialog').open`), true);
  await pieVisible('cobrar 390×844'); await foto('cobrar');
  await tamano(360, 640); await pieVisible('cobrar 360×640'); await foto('cobrar-360');
  await tamano(390, 844);
  await cierra();
  assert.equal(await suma(), '$137.700', 'el lector no sumó nada con el diálogo abierto');

  // 8: más de lo que hay (quedan 2 leches): avisa, deja vender y queda por revisar
  await toca('[data-cant="1"]'); await llena({ cant: 40 }); await cerrado();
  await ve('Quedan 2');
  await toca('#cobrar'); await ve('No alcanzan las existencias'); await foto('falta');

  // 9: el cliente se crea dentro del cobro, sin perder lo escrito
  await llena({ metodo: 'fiado' }, 'dialog form', false);
  await js(`document.querySelector('#nuevo-cliente').open = true; document.querySelector('#nc-nombre').value = 'Rosa Ejemplo'`);
  await toca('#nc-crear');
  await hasta(`document.querySelector('[name=cliente]').selectedOptions[0].text === 'Rosa Ejemplo' && document.querySelector('[name=metodo]:checked').value === 'fiado'`, 'cliente elegido');
  await llena({}); await ve('Venta registrada');
  let d = await db();
  assert.equal(d.ventas.at(-1).clienteId, d.clientes.at(-1).id);
  assert.equal(d.productos.find(p => p.id === 'p9').stock, 3417);
  assert.ok(d.productos.find(p => p.id === 'p5').stock < 0);
  await cierra();
  await ir('inicio'); await ve('Existencias por revisar'); await foto('hoy');

  // 4: anular devuelve los billetes a la caja
  await ir('caja'); const antes = await js(`document.querySelector('.dia strong').textContent`);
  const piezas = await js(`document.querySelector('.dos ul').innerText`);
  await ir('vender'); await toca(tecla('p0')); await toca('#cobrar'); await toca('[data-b="10000"]'); await llena({});
  await ve('Venta registrada');
  await toca('#r-anular'); await hasta(`document.querySelector('dialog .peligro') && document.querySelector('#dlg-t').textContent.startsWith('¿Anular')`, 'confirmar');
  await llena({}); await cerrado();
  await ir('caja');
  assert.equal(await js(`document.querySelector('.dia strong').textContent`), antes);
  assert.equal(await js(`document.querySelector('.dos ul').innerText`), piezas);

  // 3: la cuenta abierta toma el precio nuevo y lo dice
  await ir('vender'); await toca(tecla('p4'));
  await ir('productos'); await toca('.fila[data-id="p4"]'); await llena({ precio: 3500 }); await cerrado();
  await ir('vender'); await ve('Cambió el precio: antes $3.200');

  // Cada registro con su propio id; la venta de este equipo, sin letra
  d = await db();
  assert.doesNotMatch(d.ventas.at(-1).id, /^v\d+$/);
  assert.equal('equipo' in d.ventas.at(-1), false);
  await ir('fiado'); await toca('#vista .fila'); await llena({ valor: 1000 }); await cerrado();
  assert.doesNotMatch((await db()).abonos.at(-1).id, /^a\d+-/);
  await ir('caja'); await toca('[data-mover="entra"]'); await llena({ motivo: 'Cambio', valor: 1000 }); await cerrado();
  assert.doesNotMatch((await db()).caja.at(-1).id, /^c\d+-/);
  await ir('productos'); await toca('#entra'); await llena({ producto: 'p1', cant: 1, costo: 100, caja: true }); await cerrado();
  d = await db();
  assert.equal(d.caja.at(-1).id, 'c' + d.compras.at(-1).id);

  // El segundo equipo numera aparte y con su letra
  await equipo('B', 'vender');
  await toca(tecla('p0')); await toca('#cobrar'); await llena({}); await ve('Venta registrada');
  const b = (await db()).ventas.at(-1);
  assert.deepEqual([b.equipo, b.n], ['B', 1]);
  await cierra();

  await tamano(1280, 800); await como('u0', 'vender');
  await toca(tecla('p2')); await foto('vender-1280');
  t.sinFallos();
  console.log('Vender: sin fallos');
} finally { await t.fin(); }
