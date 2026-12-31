// Catálogo, varias cuentas, cobro con billetes, caja y ventas del día, en Chrome de verdad.
// Uso: node scripts/prueba-caja.mjs [carpeta de capturas]
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { abrir } from './navegador.mjs';
import { servir } from './servidor.mjs';

const s = await servir((ruta, c) => ruta === 'firebase.js' ? 'export default null' : c);
const carpeta = process.argv[2];
const n = await abrir({ ancho: 390, alto: 844, escala: 2, movil: true, oscuro: process.argv[3] === 'oscuro' });
const js = n.evaluar;
const hasta = async (cond, que) => { for (let i = 0; i < 160; i++) { if (await js(`Boolean(${cond})`)) return; await new Promise(r => setTimeout(r, 50)); } throw new Error(`No ocurrió: ${que}\n${await js('document.body.innerText')}\n${n.errores.join('\n')}`); };
const ve = t => hasta(`document.body.innerText.includes(${JSON.stringify(t)})`, t);
const toca = async sel => { await hasta(`document.querySelector(${JSON.stringify(sel)})`, sel); await js(`document.querySelector(${JSON.stringify(sel)}).click()`, true); };
const llena = (d, raiz = 'dialog form') => js(`(() => { const f = document.querySelector(${JSON.stringify(raiz)}); for (const [k, v] of Object.entries(${JSON.stringify(d)})) { f.elements[k].value = v; f.elements[k].dispatchEvent(new Event('input', { bubbles: true })); } f.requestSubmit(); })()`);
const buscar = t => js(`(() => { const b = document.querySelector('#buscar'); b.value = ${JSON.stringify(t)}; b.dispatchEvent(new Event('input', { bubbles: true })); })()`);
const foto = async nombre => { if (!carpeta) return; await new Promise(r => setTimeout(r, 900)); writeFileSync(`${carpeta}/${nombre}.png`, await n.foto()); };
const db = () => js(`JSON.parse(localStorage['checkout'])`);
try {
  await n.ir(s.url + 'inicio');
  await hasta(`document.querySelector('.entrada form')`, 'formulario');
  await llena({ tienda: 'La Prueba', nombre: 'Sol', pin: '482915', repite: '482915' }, '.entrada form');
  await hasta(`document.querySelector('.codigo')`, 'código de recuperación');
  await llena({}, '.entrada form');
  await ve('Hola, Sol');

  // La tienda nueva ya encuentra productos en el catálogo y solo pone el precio
  await n.ir(s.url + 'vender');
  await ve('Del catálogo');
  await buscar('detodito');
  await hasta(`document.querySelector('#catalogo [data-codigo] b')?.textContent.toLowerCase().includes('detodito')`, 'mecato en el catálogo');
  await foto('catalogo');
  await toca('#catalogo [data-codigo]');
  await hasta(`document.querySelector('dialog [name=nombre]')?.value && document.activeElement.name === 'precio'`, 'nombre puesto, falta el precio');
  await foto('producto');
  await llena({ precio: 3500, stock: 10 });
  await hasta(`document.querySelector('#suma').textContent.includes('3.500') && !document.querySelector('#cobrar').disabled`, 'producto en la cuenta');
  let d = await db();
  assert.match(d.productos[0].codigo, /^\d{8,14}$/);
  assert.equal(d.productos[0].precio, 3500);

  // Dos cuentas a la vez; siguen al recargar
  await toca('#otra');
  await buscar('');
  await toca('#lista [data-id]'); await toca('#lista [data-id]');
  await ve('Cuenta 2');
  await foto('cuentas');
  await n.cdp('Page.reload'); await new Promise(r => setTimeout(r, 600));
  await hasta(`document.querySelectorAll('[data-cual]').length === 2 && document.querySelector('#suma').textContent.includes('7.000')`, 'cuentas tras recargar');

  // Caja abierta contando billetes; el vuelto sale de lo que hay
  await toca('nav a[href="/caja"]'); await toca('[data-mover="conteo"]');
  await js(`(() => { const f = document.querySelector('dialog form'); for (const [k, v] of [['p_2000', 3], ['p_1000', 4], ['p_10000', 1]]) { f.elements[k].value = v; f.elements[k].dispatchEvent(new Event('input', { bubbles: true })); } })()`);
  assert.equal(await js(`document.querySelector('dialog [name=valor]').value`), '20000');
  await foto('abrir-caja');
  await llena({});
  await ve('Debe haber');
  await toca('nav a[href="/vender"]'); await toca('#cobrar'); await toca('[data-b="10000"]');
  await ve('Entrega 1 × $2.000, 1 × Moneda de $1.000.');
  await foto('cobrar');
  await llena({});
  await ve('Venta registrada');
  await js(`document.querySelector('dialog').close()`);
  await toca('nav a[href="/caja"]');
  await hasta(`document.querySelector('.dia strong').textContent.includes('27.000')`, 'la venta entra a la caja');
  await toca('[data-mover="sale"]'); await llena({ motivo: 'Pan', valor: 5000 });
  await hasta(`document.querySelector('.dia strong').textContent.includes('22.000')`, 'retiro');
  await foto('caja');
  await toca('[data-mover="conteo"]'); await llena({ valor: 21000 });
  await ve('Faltan $1.000');
  await js(`document.querySelector('dialog').close()`);
  d = await db();
  assert.deepEqual(d.ventas[0].piezas, { entra: { 10000: 1 }, sale: { 2000: 1, 1000: 1 } });
  assert.equal(await js(`JSON.parse(localStorage['checkout-abiertas']).abiertas.length`), 1, 'la cuenta cobrada se cierra');

  // Ventas del día, por forma de pago y por fecha
  await toca('nav a[href="/ventas"]');
  await hasta(`document.querySelectorAll('[data-ver]').length === 1`, 'venta de hoy');
  await foto('ventas');
  await toca('[data-filtro="tarjeta"]'); await ve('Ninguna venta así este día');
  await toca('[data-filtro=""]'); await toca('[data-salto="-1"]'); await ve('Sin ventas este día');
  for (const p of ['vender', 'caja', 'ventas', 'productos', 'ajustes']) {
    await n.ir(s.url + p); await hasta(`document.querySelector('h1')`, p);
    assert.ok(await js('document.documentElement.scrollWidth <= innerWidth'), `${p} se sale de lado`);
    assert.equal(await js(`[...document.querySelectorAll('[href*="{raiz}"]')].length`), 0);
  }
  // Las fotos de otros sitios pueden faltar; lo demás no debe fallar
  assert.deepEqual(n.errores.filter(e => !/open(food|beauty|products)facts/.test(e)), []);
  console.log('Catálogo, cuentas, caja y ventas: sin fallos');
} finally { await n.cerrar(); s.cerrar(); }
