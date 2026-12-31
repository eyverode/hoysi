// Un invitado con dos equipos: el mismo usuario y otra letra, sin gastar otra invitación.
// Uso: node scripts/prueba-negocios3.mjs   (necesita internet, `firebase` y Java en el PATH; FOTOS=carpeta guarda capturas)
import assert from 'node:assert/strict';
import { preparar, vuelta } from './equipos.mjs';

const t = await preparar();
try {
  const a = await t.equipo();
  await a.n.ir(t.url + 'entrar');
  await a.google('Luz');
  await a.hasta(`document.querySelector('[name=tienda]')`, 'crear tienda');
  await a.llena({ tienda: 'La Primera' });
  await a.ve('Hola, Luz');
  await a.producto('Pan', 1000);
  await a.alDia();
  const primero = (await a.nube()).nid;


  // Un invitado con dos equipos: el mismo usuario, otra letra, sin gastar otra invitación
  await a.n.ir(t.url + 'ajustes');
  const { enlace } = await a.invitar('Rosa');
  const c = await t.equipo(), d = await t.equipo();
  await c.n.ir(enlace); await c.google('Rosa');
  await c.hasta(`!document.querySelector('#app').hidden`, 'Rosa dentro');
  await c.alDia();
  await d.n.ir(t.url + 'entrar'); await d.google('Rosa');
  await d.ve('¿Cuál negocio abre?');
  await d.foto('10-cual-negocio');
  await d.toca(`[data-nid="${primero}"]`);
  await d.hasta(`!document.querySelector('#app').hidden`, 'segundo equipo de Rosa');
  assert.deepEqual([(await c.nube()).equipo, (await d.nube()).equipo, (await d.nube()).rol], ['B', 'C', 'miembro']);
  await d.alDia();
  assert.equal((await d.db()).productos[0].nombre, 'Pan');
  assert.equal(await d.js(`JSON.parse(localStorage['checkout-cuenta']).usuarios.filter(u => u.nombre.startsWith('Rosa')).length`), 1);

  assert.deepEqual(t.errores(), []);
  console.log(`Negocios: invitado con dos equipos (${vuelta}). Sin fallos`);
} finally { await t.cerrar(); }
