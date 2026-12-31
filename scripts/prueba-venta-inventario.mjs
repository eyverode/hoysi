// Fiado, mercancía, ganancia, caja a ciegas, archivo, DIAN, CSV y la demo.
// Uso: node scripts/prueba-venta-inventario.mjs [carpeta de capturas]
import assert from 'node:assert/strict';
import { tienda } from './venta-comun.mjs';

const t = await tienda(process.argv[2]);
const { n, s, js, hasta, ve, toca, llena, cierra, cerrado, ir, db, tamano, foto, como, pieVisible } = t;
const texto = () => js(`document.querySelector('#vista').innerText`);
try {
  // 12: quien administra ve costo y ganancia
  await como('u0', 'inicio');
  await ve('Ganancia de hoy'); await ve('Productos sin costo: 1');

  // 10: llave Bre-B, vencidos primero, fecha y WhatsApp
  await como('u0', 'ajustes');
  await llena({ llave: '@esquina' }, '#f'); await ve('Cambios guardados');
  await foto('ajustes');
  await ir('fiado');
  assert.match(await js(`document.querySelector('#vista .fila').innerText`), /Doña Marta[\s\S]*Vencido/);
  await foto('fiado');
  await toca('#vista .fila'); await hasta(`document.querySelector('#cobro-wa')`, 'ficha');
  const wa = decodeURIComponent(await js(`document.querySelector('#cobro-wa').href`));
  assert.ok(wa.includes('@esquina') && wa.includes('Habíamos quedado'), wa);
  await foto('cliente');
  await cierra();

  // 11: entra mercancía pagada de la caja
  await ir('productos'); await toca('#entra');
  const antes = (await db()).productos.find(p => p.id === 'p0');
  await llena({ producto: 'p0', cant: 10, costo: 30000, caja: true }, 'dialog form', false);
  await pieVisible('entra mercancía'); await foto('entrada');
  await llena({}); await ve('Entraron 10 de Arroz');
  let d = await db();
  assert.equal(d.productos.find(p => p.id === 'p0').stock, antes.stock + 10);
  assert.ok(d.productos.find(p => p.id === 'p0').costo > antes.costo);
  assert.deepEqual([d.caja.at(-1).tipo, d.caja.at(-1).valor], ['sale', 30000]);

  // 14: archivar saca de Vender y del buscador; se puede volver a activar
  await toca('.fila[data-id="p3"]'); await llena({ archivado: true }); await cerrado();
  await ir('vender');
  assert.equal(await js(`Boolean(document.querySelector('#lista [data-id="p3"]'))`), false);
  await ir('productos'); await toca('#archivo-p summary'); await foto('productos');
  await toca('[data-activar="p3"]'); await ve('vuelve a Vender');

  // 17: el CSV trae peso, costo, ganancia y comprobante
  await ir('ventas');
  await js(`URL.createObjectURL = b => { b.text().then(x => window.csv = x); return '#'; }; HTMLAnchorElement.prototype.click = function () {}`);
  await toca('#csv'); await hasta('window.csv', 'CSV');
  const filas = (await js('window.csv')).split('\r\n');
  assert.match(filas[0], /gramos por peso;costo;ganancia;comprobante;sin confirmar$/);
  assert.ok(filas.some(f => /500 g Queso campesino;500;8500;3500;Nequi · Pedro Ejemplo · M0000001;no$/.test(f)), filas.join('\n'));

  // 15: la guía orienta solo con todo respondido
  await como('u0', 'ajustes'); await toca('#dian'); await hasta(`document.querySelector('[name=simple]')`, 'guía');
  const si = { persona: 'si', ingresos: 'si', local: 'si', franquicia: 'si', aduana: 'si', contratos: 'si', bancos: 'si' };
  await llena(si, 'dialog form', false);
  assert.equal(await js(`document.querySelector('#dian-r').textContent`), '');
  await llena({ simple: 'no' }, 'dialog form', false); await ve('Parece no responsable de IVA');
  await js(`document.querySelector('#dian-r').scrollIntoView({ block: 'center' })`); await foto('dian');
  await llena({ local: 'nose' }, 'dialog form', false); await ve('Consulte a su contador');
  assert.equal(await js(`document.querySelectorAll('dialog a[href*="dian.gov.co"]').length`), 3);
  await pieVisible('guía DIAN');
  await tamano(360, 640); await pieVisible('guía DIAN 360×640');
  assert.ok(await js(`document.querySelector('dialog').scrollWidth <= document.querySelector('dialog').clientWidth`), 'la guía no se sale de lado');
  await js(`document.querySelector('dialog').scrollTop = 0`); await foto('dian-360');
  await tamano(390, 844);
  await cierra();

  // 12 y 13: quien vende no ve costos ni «Debe haber» hasta contar
  await como('u1', 'inicio');
  assert.doesNotMatch(await texto(), /Ganancia|costo/i);
  await ir('productos'); assert.doesNotMatch(await texto(), /costo/i);
  await ir('caja'); assert.doesNotMatch(await texto(), /Debe haber/); await foto('caja-ciega');
  await toca('[data-mover="conteo"]'); await llena({ valor: 1000 });
  await ve('Faltan $'); await foto('conteo');
  await cierra();

  await tamano(1280, 800);
  await como('u0', 'inicio'); await foto('hoy-1280');
  await ir('productos'); await foto('productos-1280');
  await ir('fiado'); await foto('fiado-1280');

  // 18: la demo abre con lo nuevo
  await n.ir(s.url + 'demo/inicio'); await ve('Ganancia de hoy'); await foto('demo-1280');
  await ir('demo/fiado'); await ve('Vencido');
  t.sinFallos();
  console.log('Fiado, inventario, caja, DIAN, CSV y demo: sin fallos');
} finally { await t.fin(); }
