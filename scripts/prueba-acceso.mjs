// PIN, bloqueo por inactividad, venta sin internet, equipo nuevo del dueño y bloqueo de equipos, con la portería y las reglas de verdad.
// Uso: node scripts/prueba-acceso.mjs   (FOTOS=carpeta guarda capturas)
import assert from 'node:assert/strict';
import { PIN, pausa, preparar } from './equipos.mjs';

const p = await preparar({ solo: true });
const inactivo = e => e.js(`localStorage['checkout-actividad'] = 0; document.dispatchEvent(new Event('visibilitychange'))`);
const bloqueado = e => e.hasta(`document.querySelector('#candado').open`, 'pantalla de PIN');
const marca = async (e, pin, raiz) => { await e.hasta(`document.querySelector('${raiz || '.entrada form'} [name=pin]')`, 'campo del PIN'); await e.js(`(() => { const c = document.querySelector('${raiz || '.entrada form'} [name=pin]'); c.value = '${pin}'; c.dispatchEvent(new Event('input', { bubbles: true })); })()`); };
const sale = async e => { await e.toca('[data-yo]'); await e.toca('#c-salir'); await e.ve('¿Quién atiende?'); };
const ponPin = (e, pin, raiz) => e.llena({ pin, repite: pin }, raiz);
try {
  const [A, B] = await Promise.all([p.equipo(), p.equipo()]);
  await A.n.ir(p.url + 'entrar');
  await A.google('sol');
  await A.ve('Crea tu tienda');
  await A.llena({ tienda: 'Kiosco', nombre: 'Sol' });
  await A.ve('Crea tu PIN'); await A.foto('crear-pin');
  await ponPin(A, '123456'); await A.ve('muy fácil de adivinar');
  await ponPin(A, PIN); await A.ve('Guarda este código');
  await A.js(`document.querySelector('.entrada form').requestSubmit()`);
  await A.ve('Hola, Sol');
  await A.alDia();
  await A.producto('Pan', 2000);

  // Quien vende: PIN propio, y la venta a medias sobrevive al bloqueo
  await A.n.ir(p.url + 'ajustes');
  await A.ve('Este equipo'); await A.foto('accesos');
  await A.toca('#vendedor'); await A.llena({ nombre: 'Mar', pin: '739164', repite: '739164' }, 'dialog form');
  await A.ve('Vende: cobra y fía'); await A.alDia();
  await sale(A);
  await A.js(`document.querySelectorAll('[data-u]')[1].click()`);
  await A.ve('hora, equipo y red'); await A.foto('pin');
  await marca(A, '739165'); await A.ve('El PIN no es correcto');
  await marca(A, '739164');
  await A.hasta(`location.pathname === '/vender' && document.querySelector('#lista [data-id]')`, 'turno');
  await A.toca('#lista [data-id]'); await A.toca('#cobrar');
  await A.hasta(`document.querySelector('#dlg').open`, 'cobro');
  await inactivo(A); await bloqueado(A); await A.foto('candado');
  assert.equal(await A.js(`localStorage['checkout-sesion'] || localStorage['checkout-pase'] || ''`), '', 'no queda sesión');
  await A.js(`document.querySelector('#candado').close()`); await pausa(200);
  assert.ok(await A.js(`document.querySelector('#candado').open`), 'cerrarlo a la fuerza lo vuelve a abrir');
  await marca(A, PIN, '#candado form'); await A.ve('El PIN no es correcto');
  await marca(A, '739164', '#candado form');
  await A.hasta(`!document.querySelector('#candado').open && document.querySelector('#dlg').open`, 'el cobro sigue donde iba');
  await A.js(`document.querySelector('#dlg form').requestSubmit()`); await A.ve('Venta registrada');
  await A.js(`document.querySelector('#dlg').close()`);

  // Sin internet se entra con el PIN; al volver, queda registrado sin pedirlo otra vez
  await A.sinInternet(true);
  await inactivo(A); await bloqueado(A);
  await marca(A, '111112', '#candado form'); await A.ve('El PIN no es correcto');
  await marca(A, '739164', '#candado form'); await A.hasta(`!document.querySelector('#candado').open`, 'entra sin internet');
  await A.vender();
  await A.sinInternet(false); await A.volver();
  await A.hasta(`localStorage['checkout-pase'] && localStorage['checkout-entradas'] === '[]'`, 'se confirma solo');
  const nid = (await A.nube()).nid;
  assert.deepEqual(p.portero.tienda(nid).exec("SELECT que FROM entradas WHERE que LIKE 'sin-%' ORDER BY n").toArray().map(x => x.que), ['sin-internet-fallo', 'sin-internet']);
  await A.alDia();

  // El dueño en un equipo nuevo: Google y su PIN bastan, y hasta entonces no se baja nada
  await B.n.ir(p.url + 'entrar');
  await B.google('sol');
  await B.ve('Escribe tu PIN');
  assert.equal(await B.js(`localStorage['checkout-cuenta'] || ''`), '', 'sin PIN no se baja la tienda');
  await marca(B, PIN); await B.ve('Hola, Sol');
  assert.equal((await B.db()).ventas.length, 2);

  // Cambiar el PIN de quien vende, bloquear un equipo y cerrar todas las sesiones
  await B.n.ir(p.url + 'ajustes');
  await B.toca('[data-pin]'); await ponPin(B, '605172', 'dialog form'); await B.ve('PIN guardado');
  await A.volver(); await bloqueado(A);
  await marca(A, '739164', '#candado form'); await A.ve('El PIN no es correcto');
  await A.sinInternet(true);
  await marca(A, '739164', '#candado form'); await pausa(1500);
  assert.ok(await A.js(`document.querySelector('#candado').open`), 'el PIN viejo tampoco vale ya sin internet');
  await A.sinInternet(false);
  await marca(A, '605172', '#candado form'); await A.hasta(`!document.querySelector('#candado').open`, 'PIN nuevo');
  await B.toca('[data-op=bloquea]'); await B.ve('Desbloquear');
  await A.volver(); await A.ve('Este equipo está bloqueado'); await A.foto('bloqueado');
  await A.n.ir(p.url + 'entrar'); await A.toca('[data-u]'); await marca(A, PIN); await A.ve('Este equipo está bloqueado');
  await B.toca('[data-op=ok]'); await B.ve('Bloquear equipo');
  await B.toca('#cerrar-todas'); await B.js(`document.querySelector('#dlg form').requestSubmit()`); await bloqueado(B);
  await marca(B, PIN, '#candado form'); await B.hasta(`!document.querySelector('#candado').open`, 'vuelve a entrar');

  // Nada secreto queda en los equipos ni en la nube
  for (const e of [A, B]) { const t = await e.js('JSON.stringify(localStorage)'); for (const x of [PIN, '605172', '739164']) assert.ok(!t.includes(`"${x}"`) && !t.includes(`\\"${x}\\"`)); }
  assert.ok(!(await A.db()).pagos && !(await A.leer('-cuenta')).usuarios.some(u => u.clave || u.pin));
  assert.deepEqual(p.errores(), []);
  console.log('acceso: sin fallos');
} finally { await p.cerrar(); }
