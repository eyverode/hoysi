import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../app/negocios.js';

test('un registro viejo sigue siendo el negocio de su dueño, sin letra', () => {
  assert.deepEqual(G.registro({ uid: 'u1', correo: 'a@b.c', version: 'v', pendiente: 2 }), { nid: 'u1', rol: 'dueno', equipo: '', uid: 'u1', correo: 'a@b.c', version: 'v', pendiente: 2 });
  assert.equal(G.registro(null), null);
  assert.equal(G.registro({ uid: 'u2', nid: 'u1', rol: 'miembro', equipo: null }).equipo, null, 'letra por apartar');
});

test('las claves del primer negocio no se mueven; los demás llevan sufijo', () => {
  assert.equal(G.prefijo(null), 'checkout');
  assert.equal(G.prefijo('u1_ab12'), 'checkout:u1_ab12');
  assert.equal(G.prefijo('../x'), 'checkout');
  assert.equal(G.activoDe('u1', { uid: 'u1' }, false), '');
  assert.equal(G.activoDe('u9', { uid: 'u1' }, false), 'u9');
  assert.equal(G.activoDe('u9', null, false), 'u9', 'una tienda sin cuenta no se pisa');
  assert.equal(G.activoDe('u9', null, true), '');
});

test('un negocio nuevo sale del uid de su dueño', () => {
  const nid = G.nuevoNid('abc123');
  assert.match(nid, /^abc123_[a-z0-9]{4}$/);
  assert.equal(G.duenoDeNid(nid), 'abc123');
});

test('la invitación se lee del enlace o del código, y nada más', () => {
  const codigo = 'ABCDEFGHJKMNPQRSTUVW';
  assert.deepEqual(G.leerInvitacion(G.enlaceDe('https://x.co/', 'u1_ab12', codigo)), { nid: 'u1_ab12', codigo });
  assert.deepEqual(G.leerInvitacion(' abcd-efgh-jkmn-pqrs-tuvw '), { codigo });
  assert.equal(G.conGuiones(codigo), 'ABCD-EFGH-JKMN-PQRS-TUVW');
  for (const malo of ['', 'ABCD', codigo + 'X', `#invita=u1/x.${codigo}`, `#invita=u1.${codigo}X`, '#invita=u1.corto', 'https://x.co/entrar']) assert.equal(G.leerInvitacion(malo), null, malo);
});

test('la lista de negocios no repite y manda lo de este equipo', () => {
  assert.deepEqual(G.unirNegocios([{ nid: 'u1', nombre: 'Vieja', rol: 'dueno' }, { nid: 'm/al', nombre: 'x' }], [{ nid: 'u1', nombre: 'Nueva', rol: 'dueno' }]),
    [{ nid: 'u1', nombre: 'Nueva', rol: 'dueno' }]);
});
