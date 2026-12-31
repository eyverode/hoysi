// Entrar con Google y sincronizar dos equipos, en Chrome de verdad. Google es el emulador de Firebase;
// Firestore y Gmail, un servidor de aquí que respeta las condiciones de versión (las reglas se prueban en prueba-reglas.mjs y prueba-negocios*.mjs).
// Uso: node scripts/prueba-nube.mjs   (necesita internet y `firebase` en el PATH)
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { firestoreFalso } from './firestore-falso.mjs';
import { abrir } from './navegador.mjs';
import { servir } from './servidor.mjs';
import { emuladores } from './firestore.mjs';
import { porteria } from './porteria.mjs';
import { PASAR } from './equipos.mjs';

const pausa = ms => new Promise(r => setTimeout(r, ms));
const falso = await firestoreFalso();
const { nubes, catalogo, avisos, datos } = falso, D = falso.url;
const emu = await emuladores('auth');
const portero = await porteria({ firestore: D });

const CONFIG = { apiKey: 'demo', authDomain: 'demo-checkout.firebaseapp.com', projectId: 'demo-checkout', acceso: portero.url, emulador: { auth: emu.auth, datos: D, gmail: D } };
const s = await servir((ruta, c) => ruta === 'firebase.js' ? `export default ${JSON.stringify(CONFIG)}`
  : ruta === 'app.html' ? String(c).replace("connect-src 'self'", "connect-src 'self' http://127.0.0.1:*").replace('frame-src', `frame-src ${emu.auth}`) : c);

async function equipo() {
  const n = await abrir({ ancho: 390, alto: 844 });
  const js = n.evaluar;
  const e = {
    n, js,
    async hasta(cond, que) { for (const fin = Date.now() + 25000; Date.now() < fin;) { if (await js(`Boolean(${cond})`).catch(() => false)) return; if (pasa && await js(PASAR).catch(() => '') === 'aprobar') portero.aprobar(); await pausa(50); /* puede estar cambiando de página */ } throw new Error(`No ocurrió: ${que}\n${await js('document.body.innerText')}\n${n.errores.join('\n')}`); },
    ve: t => e.hasta(`document.body.innerText.includes(${JSON.stringify(t)})`, t),
    toca: sel => js(`document.querySelector(${JSON.stringify(sel)}).click()`, true),
    llena: (d, raiz = '.entrada form') => js(`(() => { const f = document.querySelector(${JSON.stringify(raiz)}); for (const [k, v] of Object.entries(${JSON.stringify(d)})) f.elements[k].value = v; f.requestSubmit(); })()`),
    async google(correo, nombre) {
      await pausa(1500); // deja cargar el SDK, como haría una persona
      await e.toca('#google');
      await n.enVentana('/emulator/auth/handler', `(async () => {
        const espera = async f => { for (let i = 0; i < 100; i++) { const x = f(); if (x) return x; await new Promise(r => setTimeout(r, 50)); } throw new Error('falta'); };
        await espera(() => document.readyState === 'complete' && document.querySelector('#add-account-button'));
        const ya = [...document.querySelectorAll('.js-reuse-account')].find(x => x.innerText.includes(${JSON.stringify(correo)}));
        if (ya) return ya.click();
        document.querySelector('#add-account-button').click();
        (await espera(() => document.querySelector('#email-input'))).value = ${JSON.stringify(correo)};
        document.querySelector('#display-name-input').value = ${JSON.stringify(nombre)};
        document.querySelector('#email-input').dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('#sign-in').click();
      })()`);
    },
    nube: () => js(`JSON.parse(localStorage['checkout-nube'] || 'null')`),
    db: () => js(`JSON.parse(localStorage['checkout'])`),
    alDia: () => e.hasta(`JSON.parse(localStorage['checkout-nube']).version && !JSON.parse(localStorage['checkout-nube']).pendiente`, 'subida a la nube'),
    async producto(nombre, precio) { await e.toca('nav a[href="/productos"]'); await e.hasta(`document.querySelector('[data-nuevo]')`, 'productos'); await e.toca('[data-nuevo]'); await e.llena({ nombre, precio, stock: 5 }, 'dialog form'); await e.ve(nombre); },
    volver: () => js(`dispatchEvent(new Event('online'))`),
  };
  return e;
}

let pasa = true; // los PIN se escriben solos, salvo donde se prueban
const A = await equipo(), B = await equipo();
try {
  // A crea el negocio con Google
  await A.n.ir(s.url + 'entrar');
  await A.ve('Continuar con Google');
  if (process.argv[2]) (await import('node:fs')).writeFileSync(process.argv[2] + '/entrar.png', await A.n.foto());
  await A.google('sol@example.com', 'Sol');
  await A.ve('sol@example.com');
  assert.equal(await A.js(`document.querySelector('[name=nombre]').value`), 'Sol');
  assert.equal(await A.js(`document.querySelectorAll('[type=password]').length`), 0, 'primero la tienda, después el PIN');
  await A.llena({ tienda: 'La Prueba' });
  await A.ve('Hola, Sol');
  await A.alDia();
  await A.producto('Pan', 1000);
  await A.alDia();

  // B entra con la misma cuenta y recibe el negocio; administra y A lo ve
  await B.n.ir(s.url + 'entrar');
  await B.google('sol@example.com', 'Sol');
  await B.ve('Hola, Sol');
  assert.equal((await B.db()).productos[0].nombre, 'Pan');
  await B.producto('Leche', 4300);
  await B.alDia();
  await A.volver();
  await A.ve('Leche');
  if (process.argv[2]) { await A.n.ir(s.url + 'ajustes'); await A.ve('sol@example.com'); await A.js(`document.querySelector('#nube-estado').scrollIntoView({block:'center'})`); (await import('node:fs')).writeFileSync(process.argv[2] + '/ajustes.png', await A.n.foto()); }

  // Quien administra conecta su correo en A; al cobrar en B aparece la transferencia y queda en la venta
  const aviso = (id, monto, firma) => ({ id, internalDate: String(Date.now()), payload: { mimeType: 'text/plain',
    headers: [{ name: 'From', value: 'Nequi <avisos@nequi.com.co>' }, { name: 'To', value: 'sol@example.com' }, { name: 'Authentication-Results', value: `mx.google.com; dkim=pass header.i=@${firma}; dmarc=pass header.from=${firma}` }],
    body: { data: Buffer.from(`Recibiste $${monto} de ANA PEREZ en tu Nequi`).toString('base64url') } } });
  await A.n.ir(s.url + 'ajustes'); await A.hasta(`document.querySelector('#bancos')`, 'bancos');
  await A.js(`document.querySelector('[name=b_nequi]').checked = true; document.querySelector('#bancos').requestSubmit()`);
  await A.hasta(`document.querySelector('[data-reconectar]')`, 'conectar el correo');
  await A.js(`document.querySelector('[data-reconectar]').id = 'google'`);
  await A.google('sol@example.com', 'Sol');
  await A.ve('Conectado en este equipo');
  await A.toca('nav a[href="/pagos"]'); await A.ve('Atento a los pagos'); // en Pagos revisa cada 6 s
  await A.alDia();
  await B.volver(); await B.hasta(`JSON.parse(localStorage['checkout']).avisos`, 'bancos en el otro equipo');
  await B.toca('nav a[href="/vender"]'); await B.hasta(`document.querySelector('#lista [data-id]')`, 'productos');
  await B.toca('#lista [data-id]'); await B.toca('#cobrar');
  await B.hasta(`document.querySelector('dialog[open] [value=transferencia]')`, 'cobrar'); // antes mira la nube
  await B.js(`(() => { const r = document.querySelector('[value=transferencia]'); r.checked = true; r.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  // B se fía cuando ve cambiar la hora que comparte A: hasta unos 25 s recién abierto
  for (let i = 0; i < 3; i++) if (await B.ve('Aún no llega el aviso del banco').then(() => true, () => false)) break;
  await B.ve('Aún no llega el aviso del banco');
  const vale = await B.js(`Number(document.querySelector('dialog form').dataset.total)`);
  falso.correos = [aviso('falso', 99999, 'otro.com'), aviso('bueno', vale, 'nequi.com.co')];
  for (const t of ['ANA PEREZ', 'Valor exacto']) await B.ve(t).catch(() => B.ve(t)); // hasta 5 s del correo y 4 s de este equipo
  assert.ok(!(await B.js('document.body.innerText')).includes('99.999'), 'un correo sin la firma del banco no cuenta');
  if (process.argv[2]) (await import('node:fs')).writeFileSync(process.argv[2] + '/transferencia.png', await B.n.foto());
  await B.js(`document.querySelector('[name=aviso]').click(); document.querySelector('dialog form').requestSubmit()`);
  await B.ve('Venta registrada');
  assert.equal((await B.db()).ventas[0].aviso.id, 'bueno');
  await B.js(`document.querySelector('dialog').close()`);
  await B.alDia(); await A.volver(); await A.hasta(`JSON.parse(localStorage['checkout']).ventas.length`, 'venta en A');

  // Cambios a la vez: se juntan solos, sin preguntar
  await A.js(`Object.defineProperty(navigator, 'onLine', { get: () => false, configurable: true })`);
  await A.producto('Queso', 9000);
  assert.ok((await A.nube()).pendiente > 0, 'sin internet queda pendiente');
  await B.producto('Café', 8000);
  await B.alDia();
  await A.js(`Object.defineProperty(navigator, 'onLine', { get: () => true, configurable: true })`);
  await A.volver();
  await A.ve('Café'); await A.alDia();
  assert.deepEqual((await A.db()).productos.map(p => p.nombre).sort(), ['Café', 'Leche', 'Pan', 'Queso']);
  await B.volver(); await B.hasta(`localStorage['checkout'].includes('Queso')`, 'el queso en B');
  assert.ok(!(await A.js('document.body.innerText')).includes('¿Con cuál tienda sigues?'));

  // Otra cuenta de Google no abre esta tienda; la correcta sí
  await A.toca('[data-yo]'); await A.toca('#c-salir');
  pasa = false;
  await A.ve('Escribe tu PIN'); // con una sola persona no se pregunta quién atiende
  await A.js(`import('/nube.js').then(N => N.salirDeGoogle())`);
  await A.n.ir(s.url + 'entrar'); await A.ve('Se cerró la cuenta');
  await A.google('intruso@example.com', 'Otro');
  await A.ve('Entra con la cuenta sol@example.com');
  await A.google('sol@example.com', 'Sol');
  await A.hasta(`!document.querySelector('.entrada #google')`, 'cuenta correcta');
  pasa = true;
  await A.hasta(`!document.querySelector('#app').hidden`, 'turno abierto');

  // Quitar de un equipo conserva la nube; borrar la tienda la elimina de los dos lados
  await B.n.ir(s.url + 'ajustes'); await B.hasta(`document.querySelector('#quitar-equipo')`, 'ajustes');
  await B.toca('#quitar-equipo'); await B.llena({}, 'dialog form');
  await B.hasta(`!localStorage['checkout']`, 'equipo limpio');
  assert.equal(nubes.size, 1);

  // Otra tienda lee un código que Sol ya registró: ve su nombre, lo elige y pone su precio
  await A.toca('nav a[href="/productos"]'); await A.hasta(`document.querySelector('[data-nuevo]')`, 'productos'); await A.toca('[data-nuevo]');
  await A.llena({ nombre: 'Chicha de la casa', codigo: '7799999999990', precio: 2500 }, 'dialog form');
  await A.ve('Chicha de la casa'); await A.alDia();
  for (let i = 0; i < 60 && !catalogo.size; i++) await pausa(50);
  assert.equal(catalogo.size, 1);
  await B.n.ir(s.url + 'entrar'); await B.google('luz@example.com', 'Luz');
  await B.hasta(`document.querySelector('[name=tienda]')`, 'tienda nueva'); await B.llena({ tienda: 'La Otra' }); await B.ve('Hola, Luz'); await B.alDia();
  await B.toca('nav a[href="/vender"]');
  await B.hasta(`document.querySelector('#buscar')`, 'buscador');
  await B.js(`(() => { const b = document.querySelector('#buscar'); b.value = '7799999999990'; b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); })()`);
  await B.ve('Registrado por Sol');
  if (process.argv[2]) (await import('node:fs')).writeFileSync(process.argv[2] + '/comunidad.png', await B.n.foto());
  await B.toca('[data-o]');
  await B.hasta(`document.querySelector('dialog [name=nombre]')?.value === 'Chicha de la casa'`, 'nombre puesto');
  await B.llena({ precio: 3000 }, 'dialog form');
  await B.ve('1 producto');
  assert.equal(catalogo.size, 1, 'elegir lo ya registrado no lo duplica');
  const total = falso.escrituras;
  await A.volver(); await pausa(600);
  assert.equal(falso.escrituras, total, 'sin cambios no se escribe');
  await A.n.ir(s.url + 'ajustes'); await A.hasta(`document.querySelector('#borrar')`, 'ajustes');
  await A.toca('#borrar');
  await A.js(`document.querySelector('dialog form').id = 'x'; document.querySelector('#google')?.remove(); document.body.insertAdjacentHTML('beforeend', '<button id="google">')
    ; document.querySelector('#google').onclick = () => document.querySelector('dialog form').requestSubmit()`);
  await A.google('sol@example.com', 'Sol');
  await A.hasta(`!localStorage['checkout'] && !localStorage['checkout-nube']`, 'tienda borrada');
  assert.equal(nubes.size, 1, 'borrada también de la nube; la otra tienda sigue');
  assert.equal(catalogo.size + avisos.size, 0, 'y lo que compartió');
  const raros = [...A.n.errores, ...B.n.errores].filter(e => !/status of (400|409|404)/.test(e));
  assert.deepEqual(raros, []);
  console.log('Nube: crear con Google, dos equipos a la vez, cuenta ajena, quitar y borrar, transferencias y productos compartidos. Sin fallos');
} finally {
  await A.n.cerrar(); await B.n.cerrar(); s.cerrar(); datos.close(); datos.closeAllConnections();
  emu.cerrar(); portero.cerrar();
}
