// Invitar y quitar equipos, en Chrome de verdad y contra las reglas de Firestore.
// Uso: node scripts/prueba-negocios.mjs   (necesita internet, `firebase` y Java en el PATH; FOTOS=carpeta guarda capturas)
import assert from 'node:assert/strict';
import { preparar, vuelta } from './equipos.mjs';

const t = await preparar();
try {
  const dueno = await t.equipo(), ana = await t.equipo();
  await dueno.n.ir(t.url + 'entrar');
  await dueno.ve('Tengo una invitación');
  await dueno.foto('01-bienvenida');
  await dueno.google('Sol');
  await dueno.hasta(`document.querySelector('[name=tienda]')`, 'crear tienda');
  await dueno.llena({ tienda: 'La Prueba' });
  await dueno.ve('Hola, Sol');
  await dueno.producto('Pan', 1000);
  await dueno.alDia();
  const { nid } = await dueno.nube();

  const { enlace, codigo } = await dueno.invitar('Ana');
  await dueno.foto('02-invitacion');
  await dueno.js(`document.querySelector('dialog').close()`);
  await dueno.ve('Invitación pendiente');

  // Ana abre el enlace en su celular y entra con su propia cuenta
  await ana.n.ir(enlace);
  await ana.ve('Le invitaron a La Prueba');
  assert.equal(await ana.js('location.hash'), '', 'el código se quita de la barra');
  await ana.foto('03-le-invitaron');
  await ana.google('Ana');
  await ana.ve('Cerrar sesión').catch(async () => { await ana.hasta(`!document.querySelector('#app').hidden`, 'dentro'); });
  await ana.hasta(`!document.querySelector('#app').hidden && document.querySelector('#lista [data-id]')`, 'Ana vendiendo');
  const n = await ana.nube();
  assert.deepEqual([n.nid, n.rol, n.equipo], [nid, 'miembro', 'B']);
  assert.equal((await ana.db()).productos[0].nombre, 'Pan', 'bajó la tienda');
  assert.ok(!(await ana.js(`document.body.innerText`)).includes('Ajustes'));
  await ana.n.ir(t.url + 'ajustes');
  await ana.hasta(`location.pathname === '/vender'`, 'Ajustes cerrado a quien vende');
  await ana.vender();
  assert.equal((await ana.db()).ventas[0].equipo, 'B', 'numera con su letra');
  await ana.alDia();
  await ana.foto('04-vendiendo');
  await dueno.volver();
  await dueno.hasta(`JSON.parse(localStorage.checkout).ventas.length === 1`, 'el dueño ve la venta');
  await dueno.hasta(`JSON.parse(localStorage['checkout-cuenta']).usuarios.some(u => u.nombre === 'Ana' && u.rol === 'vendedor' && u.google)`, 'Ana quedó como vendedora');

  // En el equipo de Ana no se puede entrar como quien administra
  await ana.toca('[data-yo]'); await ana.toca('#c-salir');
  await ana.hasta(`document.querySelector('.entrada h1')?.textContent === 'Hola, Ana'`, 'solo su usuario');
  assert.equal(await ana.js(`document.querySelectorAll('[data-u]').length`), 0);
  await ana.ve('Cobrar');

  // La misma invitación ya no le sirve a nadie
  const beto = await t.equipo();
  await beto.n.ir(enlace);
  await beto.ve('La invitación ya no sirve');
  await beto.foto('05-gastada');

  // Beto escribe el código a mano y le toca otra letra
  const otra = await dueno.invitar('Beto');
  await dueno.js(`document.querySelector('dialog').close()`);
  await beto.toca('#otro');
  await beto.toca('#invitado');
  await beto.llena({ codigo: otra.codigo.toLowerCase() });
  await beto.ve('Le invitaron a La Prueba');
  await beto.google('Beto');
  await beto.hasta(`!document.querySelector('#app').hidden && document.querySelector('#lista [data-id]')`, 'Beto dentro');
  assert.equal((await beto.nube()).equipo, 'C');
  assert.notEqual(codigo, otra.codigo);

  await dueno.n.ir(t.url + 'ajustes');
  await dueno.ve('Equipo C');
  await dueno.js(`document.querySelector('#equipos').scrollIntoView()`);
  await dueno.foto('06-equipos');

  // Ana vende sin internet, la quitan y vuelve: se le ofrece descargar y su equipo olvida la tienda
  await ana.sinInternet(true);
  await ana.vender();
  assert.ok((await ana.nube()).pendiente, 'sin internet sigue vendiendo');
  await dueno.toca(`[data-fuera="${await dueno.js(`[...document.querySelectorAll('[data-fuera]')].find(b => b.getAttribute('aria-label') === 'Quitar Ana').dataset.fuera`)}"]`);
  await dueno.llena({}, 'dialog form');
  await dueno.hasta(`!document.querySelector('#equipos')?.innerText.includes('Equipo B')`, 'Ana fuera de la lista');
  await ana.sinInternet(false);
  await ana.volver();
  await ana.ve('Ya no tiene acceso');
  await ana.ve('Descargar lo que no se subió');
  await ana.foto('07-sin-acceso');
  assert.equal((await ana.db()).ventas.length, 2, 'lo suyo sigue hasta que decida');
  await ana.js(`document.querySelector('#olvidar').click()`);
  await ana.ve('Tengo una invitación');
  assert.deepEqual(await ana.js(`Object.keys(localStorage).filter(k => /^checkout(:\\w+)?(-cuenta|-nube|-sesion)?$/.test(k))`), []);
  assert.equal((await t.documentos(`negocios/${nid}/miembros`)).documents.length, 1);

  // Quitado sin nada pendiente: se olvida solo
  await dueno.toca('[data-fuera]'); await dueno.llena({}, 'dialog form');
  await dueno.hasta(`document.querySelector('#equipos')?.innerText.includes('Todavía no')`, 'sin equipos');
  await beto.volver();
  await beto.ve('Ya no tiene acceso');
  await beto.hasta(`!localStorage.checkout && !localStorage['checkout-nube']`, 'olvidada');

  assert.deepEqual(t.errores(), []);
  console.log(`Negocios: invitar, unirse por enlace y por código, reuso rechazado, permisos y quitar (${vuelta}). Sin fallos`);
} finally { await t.cerrar(); }
