// Recorre la app de verdad en Chrome: cuenta, PIN, espera, recuperación, permisos, venta y persistencia.
// Uso: node scripts/prueba.mjs
import assert from 'node:assert/strict';
import { abrir } from './navegador.mjs';
import { servir } from './servidor.mjs';

const s = await servir((ruta, c) => ruta === 'firebase.js' ? 'export default null' : c); // sin nube: cuentas locales
const n = await abrir({ ancho: 390, alto: 844, movil: true });
const js = n.evaluar;
const hasta = async (cond, que) => {
  for (const fin = Date.now() + 25000; Date.now() < fin;) { if (await js(`Boolean(${cond})`)) return; await new Promise(r => setTimeout(r, 50)); }
  throw new Error('No ocurrió: ' + que + '\n' + await js('document.body.innerText'));
};
const texto = t => `document.body.innerText.includes(${JSON.stringify(t)})`;
const llenar = (datos, raiz = '.entrada form') => js(`(() => { const f = document.querySelector(${JSON.stringify(raiz)}); for (const [k, v] of Object.entries(${JSON.stringify(datos)})) f.elements[k].value = v; f.requestSubmit(); })()`);
const tocar = sel => js(`document.querySelector(${JSON.stringify(sel)}).click()`);
const error = () => js(`document.querySelector('.entrada .error').textContent`);
const pin = '482915';
try {
  // Los datos de cuando la app se llamaba Cuadra pasan a las claves nuevas
  await n.ir(s.url);
  await js(`localStorage.setItem('cuadra', '{"vieja":1}')`);
  await n.ir(s.url + 'app.html');
  assert.equal(await js(`localStorage.getItem('cuadra') === null && Object.keys(localStorage).some(k => k.startsWith('checkout'))`), true, 'migra las claves');
  await js('localStorage.clear()');
  // Los créditos tienen dirección propia; los enlaces viejos llevan #creditos
  for (const d of ['creditos', '#creditos']) {
    await n.ir('about:blank');
    await n.ir(s.url + d);
    await hasta(`location.pathname + location.hash === '/creditos' && document.querySelector('#creditos').open`, 'abrir ' + d);
    await tocar('#creditos button');
    await hasta(`location.pathname === '/' && !document.querySelector('#creditos').open`, 'cerrar ' + d);
  }
  await n.ir('about:blank');
  await n.ir(s.url + 'inicio');
  await llenar({ tienda: 'La <b>Prueba</b>', nombre: 'Sol', pin, repite: '482916' });
  await hasta(texto('no coinciden'), 'aviso de PIN distintos');
  await llenar({ pin, repite: pin });
  await hasta(`document.querySelector('.codigo')`, 'código de recuperación');
  const codigo = await js(`document.querySelector('.codigo').textContent`);
  await llenar({});
  await hasta(texto('Hola, Sol'), 'entrada tras crear la tienda');
  assert.ok(!(await js('JSON.stringify(localStorage)')).includes(`"${pin}`), 'el PIN no queda en claro');

  // Producto y persona nueva
  await n.ir(s.url + 'app.html#productos'); // dirección de antes
  assert.equal(await js('location.pathname + location.hash'), '/productos');
  await tocar('[data-nuevo]');
  await llenar({ nombre: 'Pan', codigo: '770123456', precio: 1000, stock: 5 }, 'dialog form');
  await hasta(texto('5 disponibles'), 'producto creado');
  await n.ir(s.url + 'ajustes');
  await hasta(`document.querySelector('#vendedor')`, 'ajustes');
  await tocar('#vendedor');
  await llenar({ nombre: 'Mar', pin: '739164', repite: '739164' }, 'dialog form');
  await hasta(texto('Vende: cobra y fía'), 'persona creada');

  // PIN malo cinco veces, espera, y código de recuperación
  await tocar('.cab [data-yo]'); await tocar('#c-salir');
  await hasta(texto('¿Quién atiende?'), 'cerrar sesión');
  await tocar('[data-u]');
  for (let i = 0; i < 5; i++) { await llenar({ pin: '10203' + i }); await hasta(`document.querySelector('.entrada .error').textContent && !document.querySelector('.entrada form .p').disabled`, 'rechazo'); }
  await llenar({ pin });
  await hasta(texto('Demasiados intentos'), 'espera');
  await js(`(() => { const c = JSON.parse(localStorage['checkout-cuenta']); c.bloqueo = 0; localStorage['checkout-cuenta'] = JSON.stringify(c); })()`);
  await n.ir(s.url + 'entrar');
  await tocar('[data-u]'); await tocar('#olvido');
  await llenar({ codigo: 'AAAA-AAAA-AAAA-AAAA', pin: '605172', repite: '605172' });
  await hasta(texto('El código no es correcto'), 'código malo');
  await llenar({ codigo: codigo.toLowerCase() });
  await hasta(`document.querySelector('.codigo') && document.querySelector('.codigo').textContent !== ${JSON.stringify(codigo)}`, 'código renovado');
  await llenar({});
  await hasta(texto('Hola, Sol'), 'entrada con PIN nuevo');

  // Quien vende: cobra, pero no administra
  await tocar('.cab [data-yo]'); await tocar('#c-salir');
  await js(`document.querySelectorAll('[data-u]')[1].click()`);
  await llenar({ pin: '739164' });
  await hasta(`location.pathname === '/vender' && document.querySelector('#lista button')`, 'turno de venta');
  await tocar('#lista button'); await tocar('#lista button'); await tocar('#cobrar'); await tocar('[data-b="5000"]');
  await llenar({}, 'dialog form');
  await hasta(texto('Venta registrada'), 'venta');
  assert.equal(await js(`document.querySelector('.vuelto strong').textContent.replace(/\\s/g, '')`), '$3.000');
  assert.equal(await js(`Boolean(document.querySelector('#r-anular'))`), false);
  await n.ir(s.url + 'ajustes');
  await hasta(`location.pathname === '/vender'`, 'ajustes cerrados a quien vende');
  await n.ir(s.url + 'productos');
  await hasta(texto('Quedan 3'), 'inventario descontado');
  assert.equal(await js(`document.querySelectorAll('#vista .fila, #vista [data-nuevo]').length`), 0);

  // Pestañas y botón atrás, sin recargar
  await js('window.misma = 1');
  await tocar('nav a[href="/ventas"]');
  await hasta(`location.pathname === '/ventas' && document.querySelector('h1').textContent === 'Ventas'`, 'pestaña');
  await js('history.back()');
  await hasta(`window.misma && location.pathname === '/productos' && ${texto('Quedan 3')}`, 'atrás');

  // Recargar conserva la sesión y la venta
  await n.cdp('Page.reload'); await new Promise(r => setTimeout(r, 600));
  await hasta(texto('Quedan 3'), 'datos tras recargar');
  const v = JSON.parse(await js(`localStorage['checkout']`)).ventas[0];
  assert.deepEqual([v.total, v.vendedor.nombre], [2000, 'Mar']);

  // Cerrar y volver a abrir el navegador (se pierde sessionStorage) no pide entrar otra vez
  await js('sessionStorage.clear()');
  await n.cdp('Page.reload'); await new Promise(r => setTimeout(r, 600));
  await hasta(texto('Quedan 3'), 'sesión tras cerrar el navegador');

  // Sin red
  await hasta('navigator.serviceWorker.controller', 'service worker activo');
  s.cerrar();
  await n.cdp('Page.reload'); await new Promise(r => setTimeout(r, 800));
  await hasta(texto('Quedan 3'), 'app sin servidor');
  const raros = n.errores.filter(e => !/ERR_CONNECTION_REFUSED|Failed to fetch/.test(e));
  assert.deepEqual(raros, []);
  console.log('Recorrido completo: sin fallos');
} finally { await n.cerrar(); s.cerrar(); }
