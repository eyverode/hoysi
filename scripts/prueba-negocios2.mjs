// Varios negocios: segundo equipo del dueño, crear otro, cambiar (también sin internet), y borrar.
// El invitado con dos equipos está en prueba-negocios3.mjs.
// Uso: node scripts/prueba-negocios2.mjs   (necesita internet, `firebase` y Java en el PATH; FOTOS=carpeta guarda capturas)
import assert from 'node:assert/strict';
import { preparar, vuelta } from './equipos.mjs';

const t = await preparar();
try {
  const a = await t.equipo(), b = await t.equipo();
  await a.n.ir(t.url + 'entrar');
  await a.google('Luz');
  await a.hasta(`document.querySelector('[name=tienda]')`, 'crear tienda');
  await a.llena({ tienda: 'La Primera' });
  await a.ve('Hola, Luz');
  await a.producto('Pan', 1000);
  await a.alDia();
  const primero = (await a.nube()).nid;

  // El segundo equipo de la dueña numera con otra letra
  await b.n.ir(t.url + 'entrar');
  await b.google('Luz');
  await b.ve('Hola, Luz');
  await b.hasta(`!document.querySelector('#app').hidden`, 'dentro');
  assert.equal((await b.nube()).equipo, 'B');
  assert.equal((await a.nube()).equipo, '');
  await b.vender();
  assert.equal((await b.db()).ventas[0].equipo, 'B');
  await b.alDia();

  // Crea otro negocio desde la cabecera
  await a.ir('inicio');
  await a.toca('.negocio');
  await a.toca('#nuevo-negocio');
  await a.llena({ tienda: 'La Segunda' }, 'dialog form');
  await a.hasta(`localStorage['checkout-activo'] && document.querySelector('.negocio')?.innerText.includes('La Segunda')`, 'segundo negocio');
  await a.alDia();
  const segundo = (await a.nube()).nid;
  assert.match(segundo, new RegExp(`^${primero}_[a-z0-9]{4}$`));
  assert.equal((await a.db()).productos.length, 0, 'empieza vacío');
  assert.equal(await a.js(`JSON.parse(localStorage.checkout).productos.length`), 1, 'el primero no se movió');
  await a.producto('Tornillo', 200);
  await a.alDia();

  // Sin internet también cambia a lo que ya está en el equipo
  await a.sinInternet(true);
  await a.ir('inicio');
  await a.toca('.negocio');
  await a.hasta(`document.querySelectorAll('dialog [data-nid]').length === 2`, 'los dos negocios');
  await a.foto('08-mis-negocios');
  await a.toca(`[data-nid="${primero}"]`);
  await a.hasta(`!localStorage['checkout-activo'] && document.querySelector('.negocio')?.innerText.includes('La Primera')`, 'volvió al primero');
  assert.equal((await a.db()).productos[0].nombre, 'Pan');
  await a.foto('09-selector');

  // El otro equipo de la dueña abre el segundo desde Mi cuenta
  await b.ir('inicio');
  await b.toca('[data-yo]'); await b.toca('#c-negocio');
  await b.toca(`[data-nid="${segundo}"]`);
  await b.hasta(`localStorage['checkout-activo'] && !document.querySelector('#app').hidden && document.querySelector('.negocio')?.innerText.includes('La Segunda')`, 'b en el segundo');
  await b.ir('productos'); await b.ve('Tornillo');
  assert.equal((await b.nube()).equipo, 'B', 'en el segundo negocio también es el segundo equipo');

  // Borrar el segundo negocio no toca el primero
  await a.ir('inicio'); await a.toca('.negocio'); await a.toca(`[data-nid="${segundo}"]`);
  await a.hasta(`localStorage['checkout-activo'] && !document.querySelector('#app').hidden`, 'a en el segundo');
  await a.n.ir(t.url + 'ajustes');
  await a.toca('#borrar');
  await a.js(`document.querySelector('dialog').insertAdjacentHTML('beforeend', '<button type="button" id="google">g</button>'); document.querySelector('#google').onclick = () => {}`);
  await a.js(`import('/nube.js').then(N => { document.querySelector('#google').onclick = () => document.querySelector('dialog form').requestSubmit(); })`);
  await a.google('Luz');
  await a.hasta(`!localStorage['checkout-activo'] && !Object.keys(localStorage).some(k => k.startsWith('checkout:${segundo}'))`, 'borrado del equipo');
  assert.equal(await t.documentos(`negocios/${segundo}`), null, 'borrado de la nube');
  assert.equal((await t.documentos(`negocios/${segundo}/letras`)).documents, undefined);
  assert.ok(await t.documentos(`negocios/${primero}`), 'el primero sigue');

  assert.deepEqual(t.errores(), []);
  console.log(`Negocios: segundo equipo, otro negocio, cambio sin internet y borrar (${vuelta}). Sin fallos`);
} finally { await t.cerrar(); }
