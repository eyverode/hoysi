import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../app/acceso.js';

test('la clave se guarda derivada, con sal propia, y solo abre la correcta', async () => {
  const a = await A.guardarClave('tienda-ñandú', 1000);
  const b = await A.guardarClave('tienda-ñandú', 1000);
  assert.notEqual(a.hash, b.hash);
  assert.ok(!JSON.stringify(a).includes('tienda'));
  assert.ok(await A.esClave('tienda-ñandú', a));
  assert.ok(!await A.esClave('tienda-nandu', a));
  assert.ok(!await A.esClave('', a));
});

test('PIN nuevo: seis cifras, repetido igual y nada obvio', () => {
  for (const p of ['12345', '4829157', 'abcdef', '482 91', '123456', '987654', '777777', '121212', '123123']) assert.throws(() => A.revisarPin(p, p), undefined, p);
  assert.throws(() => A.revisarPin('482915', '482916'));
  assert.equal(A.revisarPin('482915', '482915'), '482915');
});

test('código de recuperación: formato y tolerancia al escribirlo', () => {
  const c = A.nuevoCodigo();
  assert.match(c, /^([A-HJKMNP-Z2-9]{4}-){3}[A-HJKMNP-Z2-9]{4}$/);
  assert.equal(A.limpiarCodigo(` ${c.toLowerCase().replaceAll('-', ' ')} `), c.replaceAll('-', ''));
});

test('cinco fallos bloquean, y cada tanda espera el doble', () => {
  const cuenta = {};
  for (let i = 0; i < 4; i++) A.anotarFallo(cuenta, 0);
  assert.equal(A.espera(cuenta, 0), 0);
  A.anotarFallo(cuenta, 0);
  assert.equal(A.espera(cuenta, 0), 30);
  for (let i = 0; i < 5; i++) A.anotarFallo(cuenta, 0);
  assert.equal(A.espera(cuenta, 0), 60);
  A.olvidarFallos(cuenta);
  assert.equal(A.espera(cuenta, 0), 0);
});
