// Un invitado espera la aprobación de su equipo; los pagos salen de la portería y desde otra red esperan al dueño. PIN olvidado.
import assert from 'node:assert/strict';
import { PIN, preparar } from './equipos.mjs';

const p = await preparar({ solo: true });
const entra = async (e, pin = PIN) => { await e.hasta(`document.querySelector('.entrada form [name=pin]')`, 'campo del PIN'); await e.llena({ pin }); };
const envia = e => e.js(`document.querySelector('.entrada form').requestSubmit()`);
const aparato = e => e.js(`localStorage['checkout-llave']`);
try {
  const [A, C] = await Promise.all([p.equipo(), p.equipo()]);
  await A.n.ir(p.url + 'entrar');
  await A.google('sol'); await A.ve('Crea tu tienda');
  await A.llena({ tienda: 'Kiosco', nombre: 'Sol' });
  await A.ve('Crea tu PIN'); await A.llena({ pin: PIN, repite: PIN });
  await A.ve('Guarda este código'); const codigo = await A.js(`document.querySelector('.codigo').textContent`); await envia(A);
  await A.ve('Hola, Sol'); await A.alDia(); await A.producto('Pan', 2000); await A.alDia();
  const nid = (await A.nube()).nid;

  // Lector: la clave va al código y a la portería, nunca queda en el equipo
  await A.n.ir(p.url + 'ajustes');
  await A.js(`navigator.clipboard.writeText = async t => { window.copiado = t; }; document.querySelector('[name=b_nequi]').checked = true; document.querySelector('#bancos').requestSubmit()`);
  await A.hasta(`document.querySelector('#copiar-codigo')`, 'pasos del lector');
  await new Promise(r => setTimeout(r, 400));
  await A.toca('#copiar-codigo'); await A.ve('Código copiado');
  p.portero.clave = p.portero.tienda(nid).exec("SELECT valor FROM ajustes WHERE clave = 'nueva'").toArray()[0].valor;
  assert.ok((await A.js('window.copiado')).includes(p.portero.clave));
  await A.llena({ url: `https://script.google.com/macros/s/${'A'.repeat(40)}/exec` }, '#lector');
  await A.ve('Funciona: el lector respondió'); await A.alDia();

  // Invitado: crea su PIN, pero su equipo espera y no recibe datos
  const { enlace } = await A.invitar('Ana');
  await C.n.ir(enlace.replace(/^http:\/\/[^/]+\//, p.url));
  await C.ve('Le invitaron a Kiosco');
  await C.google('ana');
  await C.hasta(`localStorage['checkout-llave'] || document.body.innerText.includes('Crea tu PIN')`, 'pantalla del PIN');
  await C.ve('Crea tu PIN');
  p.portero.ips[await aparato(C)] = '181.5.5.5';
  await C.llena({ pin: '615283', repite: '615283' });
  await C.ve('Falta aprobar este equipo'); await C.foto('espera');
  assert.equal(await C.js(`Object.keys(localStorage).some(k => k.endsWith('-cuenta'))`), false, 'no se le baja la tienda');
  await A.js(`document.querySelector('#dlg').close()`); await A.volver();
  await A.ve('por aprobar'); await A.n.ir(p.url + 'ajustes'); await A.ve('Equipo nuevo'); await A.js(`document.querySelectorAll('#accesos details').forEach(d => d.open = true); document.querySelector('#accesos-t').scrollIntoView()`); await A.foto('por-aprobar');
  await A.toca('#accesos [data-op=ok]'); await A.ve('Bloquear equipo');
  await C.toca('#reintentar');
  await C.hasta(`location.pathname === '/vender'`, 'entra a vender');

  // Desde otra red vende, pero no ve pagos hasta que el dueño la apruebe
  p.portero.pagos.push({ id: 'p1', banco: 'Nequi', monto: 2000, quien: 'ANA PEREZ', ref: 'M123', fecha: Date.now(), duda: false });
  await A.ir('pagos'); await A.ve('ANA PEREZ');
  await C.toca('nav a[href="/pagos"]'); await C.ve('Esta red no está aprobada'); await C.foto('red');
  assert.ok(!(await C.js('document.body.innerText + JSON.stringify(localStorage)')).includes('ANA PEREZ'));
  await C.vender();
  await A.n.ir(p.url + 'ajustes'); await A.ve('Red 181.5.5.5'); await A.toca('#accesos [data-op=red]'); await A.ve('Redes aprobadas (2)');
  await C.toca('nav a[href="/pagos"]'); await C.volver(); await C.ve('ANA PEREZ');

  // Ni la clave ni la dirección del lector están en un equipo; los pagos no viajan con la tienda
  await C.alDia();
  for (const e of [A, C]) { const t = await e.js('JSON.stringify(localStorage)'); assert.ok(!t.includes(p.portero.clave) && !t.includes('macros/s/')); }
  assert.equal(await p.documentos(`negocios/${nid}/avisos/hoy`), null);

  // PIN olvidado, con el código
  await A.toca('[data-yo]'); await A.toca('#c-salir');
  await A.toca('#olvido'); await A.foto('olvido');
  await A.llena({ codigo: 'AAAA-AAAA-AAAA-AAAA', pin: '905172', repite: '905172' }); await A.ve('El código no es correcto');
  await A.llena({ codigo, pin: '905172', repite: '905172' });
  await A.ve('Guarda este código'); assert.notEqual(await A.js(`document.querySelector('.codigo').textContent`), codigo); await envia(A);
  await A.ve('Hola, Sol');
  await A.toca('[data-yo]'); await A.toca('#c-salir'); await entra(A, PIN); await A.ve('El PIN no es correcto');
  await entra(A, '905172'); await A.ve('Hola, Sol');

  // Quitar a la invitada la saca del todo
  await A.n.ir(p.url + 'ajustes'); await A.toca('#equipos [data-fuera]'); await A.js(`document.querySelector('#dlg form').requestSubmit()`);
  await A.ve('Todavía no ha invitado');
  assert.deepEqual(p.portero.tienda(nid).exec('SELECT rol FROM personas').toArray(), [{ rol: 'dueno' }]);
  assert.deepEqual(p.errores(), []);
  console.log('acceso2: sin fallos');
} finally { await p.cerrar(); }
