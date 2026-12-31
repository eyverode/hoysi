// firestore.rules contra el emulador oficial: sobre todo, lo que debe rechazar.
// Uso: node scripts/prueba-reglas.mjs   (necesita `firebase` y Java en el PATH)
import assert from 'node:assert/strict';
import { emuladores } from './firestore.mjs';

const PROYECTO = 'demo-checkout';
const DOCS = `projects/${PROYECTO}/databases/(default)/documents`;
let BASE; // la da el emulador al arrancar
const b64 = x => Buffer.from(JSON.stringify(x)).toString('base64url');
// El emulador acepta tokens sin firmar.
const token = uid => `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, email: uid + '@example.com', aud: PROYECTO, iss: `https://securetoken.google.com/${PROYECTO}`, iat: 1, exp: 4102444800 })}.`;
const valor = x => x instanceof Date ? { timestampValue: x.toISOString() } : Buffer.isBuffer(x) ? { bytesValue: x.toString('base64') }
  : Number.isInteger(x) ? { integerValue: String(x) } : { stringValue: x };
const campos = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, valor(v)]));

async function pedir(uid, metodo, ruta, cuerpo) {
  const r = await fetch(BASE + ruta, { method: metodo, headers: { ...(uid && { Authorization: `Bearer ${uid === 'owner' ? uid : token(uid)}` }), 'Content-Type': 'application/json' }, body: cuerpo && JSON.stringify(cuerpo) });
  await r.text();
  return r.status;
}
const leer = (uid, ruta) => pedir(uid, 'GET', ruta);
const escribir = (uid, ruta, datos) => pedir(uid, 'PATCH', ruta, { fields: campos(datos) });
const borrar = (uid, ruta) => pedir(uid, 'DELETE', ruta);
const pon = (ruta, datos, sello) => ({ update: { name: `${DOCS}${ruta}`, fields: campos(datos) }, currentDocument: { exists: false }, ...(sello && { updateTransforms: [{ fieldPath: sello, setToServerValue: 'REQUEST_TIME' }] }) });
const quita = ruta => ({ delete: `${DOCS}${ruta}` });
const commit = (uid, ...writes) => pedir(uid, 'POST', ':commit', { writes });

let casos = 0;
const si = async (estado, que) => { casos++; assert.equal(await estado, 200, 'debía permitirse: ' + que); };
const no = async (estado, que) => { casos++; const s = await estado; assert.ok([403, 409].includes(s), `debía rechazarse (${s}): ${que}`); };

const D = 'dueno1', A = 'ana', B = 'beto', X = 'intruso';
const N = `/negocios/${D}`, N2 = `/negocios/${D}_ab12`;
const COD = 'AAAAAAAAAAAAAAAAAAAA', COD2 = 'BBBBBBBBBBBBBBBBBBBB', COD3 = 'CCCCCCCCCCCCCCCCCCCC', VIEJO = 'VVVVVVVVVVVVVVVVVVVV';
const tienda = { v: 1, datos: Buffer.from('x') };
const manana = (horas = 24) => new Date(Date.now() + horas * 36e5);
const invitar = (uid, codigo, persona, negocio = N, vence = manana()) => commit(uid,
  pon(`${negocio}/invitaciones/${codigo}`, { vence, persona }), pon(`/codigos/${codigo}`, { nid: negocio.split('/')[2], vence, tienda: 'La Prueba', persona }));
const miembro = (uid, codigo, equipo, nombre, extra = {}) => ({ nombre, correo: uid + '@example.com', equipo, codigo, ...extra });
// El commit con el que se une un invitado; `cambia` permite romperlo por partes.
const unirse = (uid, codigo, equipo, nombre, { datos, sinGastar, sinLetra, letra = equipo, negocio = N } = {}) => commit(uid,
  pon(`${negocio}/miembros/${uid}`, miembro(uid, codigo, equipo, nombre, datos), 'desde'),
  ...(sinGastar ? [] : [quita(`${negocio}/invitaciones/${codigo}`), quita(`/codigos/${codigo}`)]),
  ...(sinLetra ? [] : [pon(`${negocio}/letras/${letra}`, { uid, aparato: 'ap-' + uid })]));

const emu = await emuladores();
BASE = `${emu.firestore}/v1/${DOCS}`;
try {
  // ---- tienda y dueño ----
  await si(escribir(D, N, tienda), 'el dueño crea su tienda');
  await si(escribir(D, N2, tienda), 'y un segundo negocio');
  await no(escribir(X, N, tienda), 'otra cuenta escribe la tienda');
  await no(escribir(X, `/negocios/${D}_zz99`, tienda), 'otra cuenta crea un negocio con el prefijo del dueño');
  await no(escribir(D, `/negocios/${D}_largo1`, tienda), 'sufijo con otra forma');
  await no(escribir(D, `/negocios/${D}x`, tienda), 'uid parecido');
  await no(leer(null, N), 'sin sesión');
  await no(leer(X, N), 'no miembro lee');
  await no(borrar(X, N), 'no miembro borra');
  await no(escribir(D, N, { ...tienda, extra: 'a' }), 'campos de más');
  await no(escribir(X, `${N}/meses/2026-01`, tienda), 'no miembro escribe un mes');
  await no(leer(X, `${N}/avisos/hoy`), 'no miembro mira transferencias');
  await no(escribir(X, `${N}/avisos/hoy`, { datos: '[]' }), 'no miembro inventa transferencias');
  await si(escribir(D, `${N}/meses/2026-01`, tienda), 'mes del dueño');
  await no(escribir(D, `${N}/avisos/hoy`, { datos: '[]' }), 'las transferencias ya no pasan por aquí');
  await si(borrar(D, `${N}/avisos/hoy`), 'el dueño borra las de antes');
  await no(leer(X, `${N}/meses/2026-01`), 'no miembro lee un mes');
  await no(leer(X, `${N}/meses`), 'no miembro lista meses');
  await no(leer(null, `${N}/meses/2026-01`), 'sin sesión ni un mes');
  await no(borrar(X, `${N}/meses/2026-01`), 'no miembro borra un mes');
  await no(borrar(X, `${N}/avisos/hoy`), 'no miembro borra avisos');

  // ---- invitaciones ----
  await no(invitar(X, COD, 'Ana'), 'no miembro invita');
  await no(invitar(D, COD, 'Ana', N, manana(48)), 'invitación de más de un día');
  await no(invitar(D, COD, 'Ana', N, manana(-1)), 'invitación ya vencida');
  await no(invitar(D, 'CORTO', 'Ana'), 'código corto');
  await no(commit(X, pon(`/codigos/${COD}`, { nid: D, vence: manana(), tienda: 'T', persona: 'Ana' })), 'índice de código ajeno');
  await no(commit(D, pon(`/codigos/${COD}`, { nid: D, vence: manana(), tienda: 'T', persona: 'Ana' })), 'índice sin invitación');
  await si(invitar(D, COD, 'Ana'), 'el dueño invita');
  await si(leer(null, `/codigos/${COD}`), 'quien tiene el código ve a qué tienda lo invitan');
  await no(leer(X, `${N}/invitaciones/${COD}`), 'no miembro lee la invitación');
  await no(leer(X, `${N}/invitaciones`), 'no miembro lista invitaciones');
  await no(leer(X, '/codigos'), 'nadie lista códigos');
  await no(borrar(X, `${N}/invitaciones/${COD}`), 'anular una invitación ajena');
  await no(borrar(X, `/codigos/${COD}`), 'borrar el índice de una invitación viva');
  await no(commit(X, quita(`${N}/invitaciones/${COD}`)), 'gastar sin unirse');
  await no(unirse(X, 'ZZZZZZZZZZZZZZZZZZZZ', 'B', 'Ana'), 'código adivinado');
  await no(unirse(A, COD, 'B', 'Ana', { sinGastar: true }), 'unirse sin gastar la invitación');
  await no(unirse(A, COD, 'B', 'Ana', { sinLetra: true }), 'unirse sin apartar letra');
  await no(unirse(A, COD, 'B', 'Ana', { letra: 'C' }), 'letra apartada distinta de la anotada');
  await no(unirse(A, COD, 'A', 'Ana'), 'letra reservada');
  await no(unirse(A, COD, '', 'Ana', { sinLetra: true }), 'sin letra');
  await no(unirse(A, COD, 'B', 'La Jefa'), 'otro nombre que el invitado');
  await no(unirse(A, COD, 'B', 'Ana', { datos: { correo: 'jefa@example.com' } }), 'correo que no es el suyo');
  await no(unirse(A, COD, 'B', 'Ana', { datos: { rol: 'dueno' } }), 'ponerse rol');
  await no(commit(A, pon(`${N}/miembros/${B}`, miembro(B, COD, 'B', 'Ana'), 'desde'), quita(`${N}/invitaciones/${COD}`), pon(`${N}/letras/B`, { uid: A, aparato: 'x' })), 'inscribir a otro');
  await no(unirse(D, COD, 'B', 'Ana'), 'el dueño como miembro');
  await no(unirse(A, COD, 'B', 'Ana', { negocio: N2 }), 'código de un negocio en otro');
  await si(unirse(A, COD, 'B', 'Ana'), 'Ana se une');
  await no(unirse(B, COD, 'C', 'Ana'), 'invitación reutilizada');

  await si(invitar(D, COD2, 'Beto'), 'segunda invitación');
  await no(unirse(B, COD2, 'B', 'Beto'), 'dos invitados con la misma letra');
  await si(unirse(B, COD2, 'C', 'Beto'), 'Beto toma la siguiente');

  // Vencida: se siembra saltando las reglas.
  await si(escribir('owner', `${N}/invitaciones/${VIEJO}`, { vence: manana(-1), persona: 'Caro' }), 'sembrar una vencida');
  await no(unirse(X, VIEJO, 'D', 'Caro'), 'invitación vencida');
  // Carrera: dos cuentas con el mismo código a la vez.
  await si(invitar(D, COD3, 'Caro'), 'tercera invitación');
  const carrera = await Promise.all([unirse('caro', COD3, 'D', 'Caro'), unirse('dani', COD3, 'E', 'Caro')]);
  assert.equal(carrera.filter(s => s === 200).length, 1, 'un código, una sola persona: ' + carrera);
  casos++;

  // ---- lo que un miembro puede ----
  await si(leer(A, N), 'miembro lee la tienda');
  await si(escribir(A, N, tienda), 'miembro actualiza la tienda');
  await si(leer(A, `${N}/meses/2026-01`), 'miembro lee meses');
  await si(leer(A, `${N}/meses`), 'miembro lista meses');
  await si(escribir(A, `${N}/meses/2026-02`, tienda), 'miembro crea un mes');
  await no(leer(A, `${N}/avisos/hoy`), 'miembro mira transferencias');
  await no(escribir(A, `${N}/avisos/hoy`, { datos: '{"revisado":1,"lista":[]}' }), 'miembro inventa transferencias');
  await si(leer(A, `${N}/miembros/${A}`), 'miembro se ve');
  await si(leer(A, `${N}/letras/B`), 'miembro ve su letra');
  await si(commit(A, pon(`${N}/letras/F`, { uid: A, aparato: 'celular-2' })), 'su segundo equipo toma otra letra');
  await si(commit(D, pon(`${N}/letras/G`, { uid: D, aparato: 'tablet' })), 'el segundo equipo del dueño también');

  // ---- lo que un miembro no puede ----
  await no(leer(A, N2), 'miembro de un negocio mira otro');
  await no(borrar(A, N), 'miembro borra la tienda');
  await no(borrar(A, `${N}/meses/2026-01`), 'miembro borra un mes');
  await no(borrar(A, `${N}/avisos/hoy`), 'miembro borra avisos');
  await no(invitar(A, 'DDDDDDDDDDDDDDDDDDDD', 'Eva'), 'miembro invita');
  await no(leer(A, `${N}/invitaciones`), 'miembro lista invitaciones');
  await no(leer(A, `${N}/miembros`), 'miembro lista miembros');
  await no(leer(A, `${N}/miembros/${B}`), 'miembro ve a otro');
  await no(leer(A, `${N}/letras`), 'miembro lista letras');
  await no(leer(A, `${N}/letras/C`), 'miembro ve la letra de otro');
  await no(borrar(A, `${N}/miembros/${B}`), 'miembro quita a otro');
  await no(escribir(A, `${N}/miembros/${A}`, { ...miembro(A, COD, 'C', 'Ana'), rol: 'dueno' }), 'miembro sube su rol');
  await no(escribir(A, `${N}/miembros/${A}`, miembro(A, COD, 'Z', 'Ana')), 'miembro cambia su ficha');
  await no(escribir(A, `${N}/letras/C`, { uid: A, aparato: 'x' }), 'miembro pisa la letra de otro');
  await no(commit(A, pon(`${N}/letras/H`, { uid: B, aparato: 'x' })), 'letra a nombre de otro');
  await no(commit(X, pon(`${N}/letras/H`, { uid: X, aparato: 'x' })), 'no miembro aparta letra');
  await no(escribir(A, `${N}/secretos/x`, { datos: 'a' }), 'colección que no existe en las reglas');

  // ---- quitar ----
  await si(borrar(D, `${N}/miembros/${A}`), 'el dueño quita a Ana');
  await no(leer(A, N), 'quitada: ya no lee');
  await no(escribir(A, N, tienda), 'quitada: ya no escribe');
  await no(leer(A, `${N}/meses/2026-01`), 'quitada: ni meses');
  await no(leer(A, `${N}/meses`), 'quitada: ni los lista');
  await no(escribir(A, `${N}/meses/2026-01`, tienda), 'quitada: ni cambia un mes');
  await no(escribir(A, `${N}/meses/2026-03`, tienda), 'quitada: ni crea uno');
  await no(borrar(A, N), 'quitada: no borra la tienda');
  await no(leer(A, `${N}/letras/C`), 'quitada: no ve la letra de otro');
  await no(leer(A, `${N}/avisos/hoy`), 'quitada: ni avisos');
  await no(escribir(A, `${N}/avisos/hoy`, { datos: '[]' }), 'quitada: ni escribe avisos');
  await no(commit(A, pon(`${N}/letras/I`, { uid: A, aparato: 'x' })), 'quitada: ni letras');
  await no(unirse(A, COD, 'I', 'Ana'), 'quitada: su invitación vieja no sirve');
  assert.equal(await leer(A, `${N}/miembros/${A}`), 404, 'puede saber que ya no está');
  casos++;

  // ---- índice por cuenta ----
  await si(escribir(A, `/cuentas/${A}`, { datos: '[]' }), 'cada quien guarda su lista');
  await no(leer(X, `/cuentas/${A}`), 'lista ajena');
  await no(escribir(X, `/cuentas/${A}`, { datos: '[]' }), 'escribir lista ajena');
  await no(leer(X, '/cuentas'), 'listar cuentas');
  await si(borrar(D, `${N}`), 'el dueño borra su tienda');
  console.log(`Reglas: ${casos} casos contra el emulador, todos como se esperaba`);
} finally { emu.cerrar(); }
