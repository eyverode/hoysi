import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { crear, pinValido, redDe, verificar } from '../nube/acceso/worker.js';
import { objetos } from '../scripts/porteria.mjs';

const D = 'dueno1', A = 'ana', ORIGEN = 'https://eyver.top';
const hex = c => c.repeat(64);
const CAJA = hex('a'), CEL = hex('b'), OTRO = hex('c');
const URL_L = `https://script.google.com/macros/s/${'A'.repeat(40)}/exec`;
const pago = { id: 'p1', banco: 'Nequi', monto: 2000, quien: 'ANA', fecha: 1, duda: false };

function montar({ miembros = [A] } = {}) {
  const m = { pedidos: [], clave: null, ip: '190.0.0.1', edad: 0 };
  const env = { PROYECTO: 'p', ORIGEN, FIRESTORE: 'https://fs.example', buscar: async u => {
    m.pedidos.push(u);
    const k = new URL(u).searchParams.get('k');
    return Response.json(m.clave && k !== m.clave ? { ok: false, error: 'Clave incorrecta' } : { ok: true, pagos: [pago], revisado: 1 });
  } };
  env.TIENDA = objetos(env);
  const w = crear(async t => t === 'malo' ? null : { uid: t, desde: Date.now() - m.edad });
  globalThis.fetch = async u => { const uid = String(u).split('/').pop(); return miembros.includes(uid) ? Response.json({ fields: { nombre: { stringValue: 'Ana' } } }) : new Response('{}', { status: 403 }); };
  m.pide = async (quien, aparato, op, datos = {}, extra = {}) => {
    const r = await w.fetch(new Request('https://x/', { method: 'POST', headers: { Origin: ORIGEN, Authorization: 'Bearer ' + quien, 'CF-Connecting-IP': m.ip, ...extra }, body: JSON.stringify({ nid: m.nid || D, op, aparato, ...datos }) }), env);
    return { estado: r.status, ...await r.json() };
  };
  m.sql = (q, ...p) => env.TIENDA.get(m.nid || D).exec(q, ...p).toArray();
  m.objeto = () => env.TIENDA.get(m.nid || D).t;
  return m;
}
const viejo = m => m.edad = 36e5; // entró con Google hace una hora
async function conDueno() {
  const m = montar();
  const d = await m.pide(D, CAJA, 'crear', { pin: '482915', nombre: 'Sol', equipo: 'Caja' });
  m.sol = d.sesion;
  m.codigo = d.codigo;
  viejo(m);
  m.dueno = (op, datos) => m.pide(D, CAJA, op, { sesion: m.sol, ...datos });
  await m.dueno('pin', { persona: 'v1', nombre: 'Mar', pin: '739164' });
  m.mar = (await m.pide(D, CAJA, 'entrar', { persona: 'v1', pin: '739164' })).sesion;
  m.sol = (await m.pide(D, CAJA, 'entrar', { persona: D, pin: '482915' })).sesion;
  return m;
}

test('sin token válido, de otro sitio o de otra tienda no se pasa', async () => {
  const m = montar();
  assert.equal((await m.pide('malo', CAJA, 'mira', { persona: D })).estado, 401);
  assert.equal((await m.pide('intruso', CAJA, 'mira', { persona: 'intruso' })).codigo, 'fuera');
  assert.equal((await m.pide(D, CAJA, 'mira', { persona: D }, { Origin: 'https://malo.example' })).estado, 404);
  assert.equal((await m.pide(D, 'corto', 'mira', { persona: D })).codigo, 'nada');
  assert.equal((await m.pide(D, CAJA, 'constructor', {})).codigo, 'nada');
  assert.equal((await m.pide(D, CAJA, 'panel', {})).codigo, 'sesion');
});

test('el token se comprueba de verdad: firma, proyecto, vencimiento', async () => {
  const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', publicKey), ahora = Math.floor(Date.now() / 1000);
  const b = x => Buffer.from(JSON.stringify(x)).toString('base64url');
  const firmar = async (c = {}, h = {}) => {
    const t = b({ alg: 'RS256', kid: 'k', ...h }) + '.' + b({ aud: 'p', iss: 'https://securetoken.google.com/p', sub: 'ana', iat: ahora, auth_time: ahora - 5, exp: ahora + 3600, ...c });
    return t + '.' + Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, Buffer.from(t))).toString('base64url');
  };
  const ve = t => verificar(t, { PROYECTO: 'p' }, async kid => kid === 'k' ? jwk : undefined);
  const bueno = await firmar();
  assert.deepEqual(await ve(bueno), { uid: 'ana', desde: (ahora - 5) * 1000 });
  for (const malo of [await firmar({ exp: ahora - 1 }), await firmar({ aud: 'otro' }), await firmar({ iss: 'https://malo' }), await firmar({ sub: '' }), await firmar({}, { alg: 'none' }), await firmar({}, { kid: 'z' }),
    bueno.slice(0, -6) + 'AAAAAA', bueno.split('.').slice(0, 2).join('.') + '.', bueno.replace(/\.[^.]+\./, '.' + b({ sub: 'jefe' }) + '.'), 'x', '']) assert.equal(await ve(malo), null);
  assert.equal(typeof worker.fetch, 'function');
});

test('PIN: 6 cifras, nada obvio, y nunca guardado en claro', async () => {
  for (const p of ['12345', '1234567', 'abcdef', '123456', '654321', '000000', '121212', '123123', 482915, undefined]) assert.throws(() => pinValido(p), undefined, String(p));
  const m = await conDueno();
  const todo = JSON.stringify(['personas', 'equipos', 'redes', 'sesiones', 'entradas', 'ajustes'].map(t => m.sql('SELECT * FROM ' + t)));
  for (const s of ['482915', '739164', m.codigo, m.codigo.replaceAll('-', ''), m.sol, CAJA]) assert.ok(!todo.includes(s));
});

test('cinco fallos obligan a esperar, también si llegan a la vez', async () => {
  const m = await conDueno();
  const r = await Promise.all(Array.from({ length: 20 }, () => m.pide(D, CAJA, 'entrar', { persona: 'v1', pin: '000001' })));
  assert.equal(r.filter(x => x.codigo === 'pin').length, 5);
  assert.equal(r.filter(x => x.codigo === 'espera').length, 15);
  assert.equal((await m.pide(D, CAJA, 'entrar', { persona: 'v1', pin: '739164' })).codigo, 'espera', 'ni con el bueno');
  m.sql('UPDATE personas SET hasta = 0');
  assert.ok((await m.pide(D, CAJA, 'entrar', { persona: 'v1', pin: '739164' })).sesion);
  assert.equal(m.sql("SELECT COUNT(*) AS n FROM entradas WHERE que = 'fallo'")[0].n, 5);
});

test('un equipo desconocido no entra aunque sepa el PIN, ni averigua si acertó', async () => {
  const m = await conDueno();
  assert.deepEqual(await m.pide(D, CEL, 'entrar', { persona: 'v1', pin: '739164', equipo: 'Celular' }), { estado: 200, espera: true });
  assert.deepEqual(await m.pide(D, CEL, 'entrar', { persona: 'v1', pin: '111119' }), { estado: 200, espera: true });
  assert.deepEqual(await m.pide(D, CEL, 'entrar', { persona: D, pin: '482915' }), { estado: 200, espera: true }, 'ni el dueño sin entrar con Google');
  assert.equal((await m.dueno('estado')).pendientes, 1);
  const { id, quien, estado } = (await m.dueno('panel')).equipos.find(e => !e.este);
  assert.deepEqual([quien, estado], ['Sol', 'espera']);
  assert.equal((await m.pide(D, CAJA, 'equipo', { sesion: m.mar, id, estado: 'ok' })).codigo, 'sesion', 'quien vende no aprueba: su sesión ya no vale en esta caja');
  await m.dueno('equipo', { id, estado: 'ok' });
  const { sesion } = await m.pide(D, CEL, 'entrar', { persona: 'v1', pin: '739164' });
  assert.ok(sesion);
  for (const op of ['panel', 'lector', 'cerrar', 'equipo', 'red', 'quitar', 'compartir', 'borrar']) assert.equal((await m.pide(D, CEL, op, { sesion, id: 'x', estado: 'ok' })).codigo, 'dueno', op);
  assert.equal((await m.pide(D, CEL, 'pin', { sesion, persona: D, pin: '904817' })).codigo, 'dueno', 'ni cambia el PIN de otro');
  assert.equal((await m.pide(D, OTRO, 'pagos', { sesion, desde: 1, firma: 'f' })).codigo, 'sesion', 'la sesión no sirve en otro equipo');
  await m.dueno('equipo', { id, estado: 'bloqueado' });
  assert.equal((await m.pide(D, CEL, 'estado', { sesion })).codigo, 'bloqueado');
  assert.equal((await m.pide(D, CEL, 'entrar', { persona: 'v1', pin: '739164' })).codigo, 'bloqueado');
  assert.equal((await m.dueno('equipo', { id: m.sql("SELECT id FROM equipos WHERE nombre = 'Caja'")[0].id, estado: 'bloqueado' })).codigo, 'nada', 'no se bloquea a sí mismo');
});

test('un invitado crea su PIN con su cuenta y espera la aprobación', async () => {
  const m = await conDueno();
  assert.equal((await m.pide(A, CEL, 'crear', { pin: '615283' })).codigo, 'google', 'hay que haber entrado con Google hace poco');
  m.edad = 0;
  assert.deepEqual(await m.pide(A, CEL, 'crear', { pin: '615283', nombre: 'La Jefa' }), { estado: 200, espera: true });
  assert.deepEqual(m.sql('SELECT nombre, rol FROM personas WHERE id = ?', A), [{ nombre: 'Ana', rol: 'vendedor' }], 'el nombre es el de la invitación');
  assert.equal((await m.pide(A, CEL, 'crear', { pin: '615283' })).codigo, 'ya');
  assert.equal((await m.pide(A, CEL, 'entrar', { persona: D, pin: '482915' })).codigo, 'fuera', 'no entra como el dueño');
  assert.equal((await m.pide(D, CAJA, 'entrar', { persona: A, pin: '615283' })).codigo, 'fuera', 'ni otro como Ana');
  assert.equal((await m.pide(A, CEL, 'recuperar', { pin: '615284' })).codigo, 'dueno');
  viejo(m);
  await m.dueno('equipo', { id: (await m.dueno('panel')).equipos.find(e => !e.este).id, estado: 'ok' });
  const { sesion } = await m.pide(A, CEL, 'entrar', { persona: A, pin: '615283' });
  assert.ok(sesion);
  await m.dueno('pin', { persona: A, nombre: 'Ana', propia: true, pin: '208356' });
  assert.equal((await m.pide(A, CEL, 'estado', { sesion })).codigo, 'sesion', 'cambiar el PIN cierra su sesión');
  await m.dueno('quitar', { persona: A });
  assert.equal((await m.pide(A, CEL, 'entrar', { persona: A, pin: '208356' })).codigo, 'sin-pin');
});

test('los pagos piden sesión, y desde otra red esperan al dueño', async () => {
  const m = await conDueno();
  assert.equal((await m.dueno('lector', { url: URL_L, firma: 'f' })).codigo, 'lector', 'primero la clave');
  await m.dueno('lector', { clave: hex('1') });
  m.clave = hex('1');
  assert.equal((await m.dueno('lector', { url: 'https://malo.example/exec', firma: 'f' })).codigo, 'lector');
  assert.equal((await m.dueno('lector', { url: URL_L, firma: 'f' })).pagos, 1);
  assert.equal((await m.pide(D, CAJA, 'pagos', { desde: 1, firma: 'f' })).codigo, 'sesion');
  const { sesion } = await m.pide(D, CAJA, 'entrar', { persona: 'v1', pin: '739164' });
  const pagos = () => m.pide(D, CAJA, 'pagos', { sesion, desde: 1, firma: 'f' });
  const r = await pagos();
  assert.deepEqual([r.red, r.pagos], [true, [pago]]);
  assert.ok(!JSON.stringify(r).includes(hex('1')) && !JSON.stringify(r).includes('script.google'), 'la clave no sale');
  const desde = Number(new URL(m.pedidos.at(-1)).searchParams.get('desde'));
  assert.ok(desde > Date.now() - 2 * 864e5 - 36e5 - 5000, 'solo ayer y hoy');
  const antes = m.pedidos.length;
  await Promise.all([pagos(), pagos(), pagos()]);
  assert.equal(m.pedidos.length, antes, 'varios celulares comparten la lectura');
  m.ip = '181.5.5.5';
  assert.deepEqual(await pagos(), { estado: 200, red: false });
  await pagos();
  assert.equal(m.sql("SELECT COUNT(*) AS n FROM entradas WHERE que = 'red'")[0].n, 1, 'se avisa una vez');
  // El dueño aprueba desde otro lado, sin que su propia red cuente
  m.sql("UPDATE redes SET estado = 'ok' WHERE id = '181.5.5.5'");
  assert.equal((await pagos()).red, true);
  // Un código nuevo sin publicar no corta el lector; al publicarlo se estrena solo
  const d = await m.pide(D, CAJA, 'entrar', { persona: D, pin: '482915' });
  m.sol = d.sesion;
  await m.dueno('lector', { clave: hex('2') });
  assert.equal((await m.dueno('pagos', { desde: 1, firma: 'f' })).pagos.length, 1);
  m.clave = hex('2'); m.objeto().leido = null;
  assert.equal((await m.dueno('pagos', { desde: 1, firma: 'f' })).pagos.length, 1);
  assert.deepEqual(m.sql("SELECT valor FROM ajustes WHERE clave IN ('clave', 'nueva')"), [{ valor: hex('2') }]);
  await m.dueno('lector', { quitar: true });
  assert.deepEqual((await m.dueno('pagos', { desde: 1, firma: 'f' })).compartido, {});
});

test('un equipo de confianza ve los pagos en cualquier red', async () => {
  const m = await conDueno();
  await m.pide(D, CEL, 'entrar', { persona: 'v1', pin: '739164' });
  const { id } = (await m.dueno('panel')).equipos.find(e => !e.este);
  await m.dueno('equipo', { id, estado: 'ok', libre: true });
  m.ip = '10.9.8.7';
  const r = await m.pide(D, CEL, 'entrar', { persona: 'v1', pin: '739164' });
  assert.equal(r.red, true);
});

test('cerrar todas las sesiones y registro de entradas', async () => {
  const m = await conDueno();
  const { entradas } = await m.dueno('panel');
  assert.deepEqual(entradas.slice(0, 2).map(e => [e.nombre, e.que, e.ip, e.equipo]), [['Sol', 'entro', '190.0.0.1', 'Caja'], ['Mar', 'entro', '190.0.0.1', 'Caja']]);
  const ayer = Date.now() - 864e5;
  await m.dueno('registrar', { entradas: [{ hora: ayer, persona: 'v1', bien: true }, { hora: Date.now() + 9e6, persona: 'v1', bien: true }, { hora: ayer, persona: 'nadie', bien: true }, null] });
  assert.deepEqual(m.sql("SELECT hora, que FROM entradas WHERE que LIKE 'sin-%'"), [{ hora: ayer, que: 'sin-internet' }]);
  m.sql('UPDATE entradas SET hora = ? WHERE hora = ?', Date.now() - 91 * 864e5, ayer);
  await m.objeto().alarm();
  assert.equal(m.sql("SELECT COUNT(*) AS n FROM entradas WHERE que LIKE 'sin-%'")[0].n, 0, 'a los 90 días se borra');
  await m.dueno('cerrar');
  assert.equal((await m.dueno('estado')).codigo, 'sesion');
});

test('PIN olvidado: con código al momento; solo con Google, espera un día y el dueño lo cancela entrando', async () => {
  const m = await conDueno();
  assert.equal((await m.pide(D, CEL, 'recuperar', { pin: '905172', codigo: m.codigo })).codigo, 'google');
  m.edad = 0;
  assert.equal((await m.pide(D, CEL, 'recuperar', { pin: '905172', codigo: 'AAAA-AAAA-AAAA-AAAA' })).codigo, 'pin');
  assert.ok((await m.pide(D, CEL, 'recuperar', { pin: '905172' })).desde > Date.now() + 864e5 - 5000);
  assert.ok((await m.pide(D, CEL, 'recuperar', { pin: '905172' })).desde, 'insistir no lo adelanta');
  assert.match((await m.pide(D, CAJA, 'entrar', { persona: D, pin: '482915' })).aviso, /se canceló/);
  await m.pide(D, CEL, 'recuperar', { pin: '905172' });
  m.sql('UPDATE personas SET reinicio = 1 WHERE id = ?', D);
  const r = await m.pide(D, CEL, 'recuperar', { pin: '905172' });
  assert.ok(r.sesion && r.codigo);
  assert.equal((await m.dueno('estado')).codigo, 'sesion', 'se cierran las demás');
  const otra = await m.pide(D, CEL, 'recuperar', { pin: '905173', codigo: r.codigo });
  assert.ok(otra.sesion);
  assert.equal((await m.pide(D, CEL, 'recuperar', { pin: '905174', codigo: r.codigo })).codigo, 'pin', 'cada código sirve una vez');
});

test('borrar la tienda lo borra todo', async () => {
  const m = await conDueno();
  await m.dueno('borrar');
  assert.deepEqual(m.sql('SELECT * FROM personas'), []);
  assert.equal((await m.pide(D, CAJA, 'mira', { persona: D })).pin, false);
});

test('la red: IPv4 entera, IPv6 por /64', () => {
  assert.equal(redDe('190.0.0.1'), '190.0.0.1');
  assert.equal(redDe('2800:0484:1:2:aaaa:bbbb:cccc:dddd'), '2800:484:1:2::/64');
  assert.equal(redDe('2800:484:1:2::1'), redDe('2800:484:1:2:9:9:9:9'));
  assert.equal(redDe('::1'), '0:0:0:0::/64');
});
