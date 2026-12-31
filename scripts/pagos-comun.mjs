// Lo común de las pruebas de pagos: la app en Chrome con una tienda en la nube, un producto y el lector del dueño imitado detrás de la portería.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { pausa, preparar as montar } from './equipos.mjs';

export const fotos = process.argv[2];
const t = await montar();
export const s = { url: t.url }, portero = t.portero, errores = t.errores;
const equipo = await t.equipo();
export const n = equipo.n, js = equipo.js, hasta = equipo.hasta;
await n.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
export const ve = t => hasta(`document.body.innerText.includes(${JSON.stringify(t)})`, t);
export const toca = async sel => { await hasta(`document.querySelector(${JSON.stringify(sel)})`, sel); return js(`document.querySelector(${JSON.stringify(sel)}).click()`, true); };
export const llena = (d, raiz) => js(`(() => { const f = document.querySelector(${JSON.stringify(raiz)}); for (const [k, v] of Object.entries(${JSON.stringify(d)})) { f.elements[k].value = v; f.elements[k].dispatchEvent(new Event('input', { bubbles: true })); } })()`);
export const envia = raiz => js(`document.querySelector(${JSON.stringify(raiz)}).requestSubmit()`, true);
export const db = () => js(`JSON.parse(localStorage['checkout'])`);
export const foto = async nombre => fotos && writeFileSync(`${fotos}/${nombre}.png`, await n.foto());

export const ancha = () => n.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
export const movil = () => n.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
export const busca = q => js(`(() => { const b = document.querySelector('#busca-pago'); b.value = ${JSON.stringify(q)}; b.dispatchEvent(new Event('input')); })()`);
export const a = sel => js(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView()`);
export const pago = (id, monto, ref) => portero.pagos.push({ id, banco: 'Nequi', monto, quien: 'ANA PEREZ', ref, fecha: Date.now(), duda: false });

export async function cobrarTransferencia() {
  await toca('nav a[href="/vender"]');
  await hasta(`document.querySelector('#lista [data-id]')`, 'productos');
  await toca('#lista [data-id]'); await hasta(`document.querySelector('#cobrar')?.disabled === false`, 'cuenta con el producto');
  await toca('#cobrar'); await hasta(`document.querySelector('dialog [value=transferencia]')`, 'ventana de cobro');
  await js(`(() => { const r = document.querySelector('[value=transferencia]'); r.checked = true; r.dispatchEvent(new Event('input', { bubbles: true })); })()`);
}

// Cuenta, producto y lector configurado.
export async function preparar() {
  await n.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `navigator.clipboard.writeText = async t => { window.copiado = t; };` });
  await n.ir(s.url + 'entrar'); await equipo.google('sol');
  await ve('Crea tu tienda'); await llena({ tienda: 'La Prueba', nombre: 'Sol' }, '.entrada form'); await envia('.entrada form');
  await ve('Hola, Sol'); // el PIN y el código los pasa equipos.mjs
  await toca('nav a[href="/productos"]'); await hasta(`document.querySelector('[data-nuevo]')`, 'productos'); await toca('[data-nuevo]');
  await llena({ nombre: 'Pan', precio: 2000, stock: 9 }, 'dialog form'); await envia('dialog form'); await ve('Pan');

  // Ajustes: bancos, código, manifiesto y URL
  await n.ir(s.url + 'ajustes'); await hasta(`document.querySelector('#bancos')`, 'ajustes');
  await js(`document.querySelector('[name=b_nequi]').checked = true`); await envia('#bancos');
  await hasta(`document.querySelector('#copiar-codigo')`, 'pasos');
  await pausa(300);
  await toca('#copiar-codigo'); await hasta('window.copiado', 'código copiado');
  await equipo.alDia();
  const clave = portero.clave = portero.tienda((await equipo.nube()).nid).exec("SELECT valor FROM ajustes WHERE clave = 'nueva'").toArray()[0].valor;
  assert.equal(clave.length, 64);
  assert.ok(await js(`copiado.includes(${JSON.stringify(clave)}) && !/^export /m.test(copiado) && Boolean(new Function(copiado))`), 'el código copiado compila');
  await llena({ url: 'https://ejemplo.com/exec' }, '#lector'); await envia('#lector'); await ve('termina en /exec');
  await llena({ url: `https://script.google.com/macros/s/${'A'.repeat(40)}/exec` }, '#lector'); await envia('#lector'); await ve('Funciona: el lector respondió');
  await a('.pasos-lector'); await foto('ajustes-390');
  await ancha(); await a('.pasos-lector'); await foto('ajustes-1280'); await movil();
}
export const cerrar = () => t.cerrar();
