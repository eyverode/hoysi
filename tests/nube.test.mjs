import test from 'node:test';
import assert from 'node:assert/strict';
import CONFIG from '../app/firebase.js';
import { desempacar, empacar } from '../app/nube.js';

test('la configuración publicada es la web y no la del emulador', () => assert.deepEqual(Object.keys(CONFIG), ['apiKey', 'authDomain', 'projectId', 'acceso']));

test('la tienda vuelve igual y 5 MB caben en un documento', async () => {
  const db = { ventas: Array.from({ length: 12000 }, (_, n) => ({ n, fecha: 1.7e12 + n * 61803, total: (n * 7919) % 90000, vendedor: { id: 'u1', nombre: 'Doña Ñata' }, items: Array.from({ length: 3 }, (_, i) => ({ id: 'p' + ((n * 31 + i) % 300), nombre: 'Producto ' + ((n * 31 + i) % 300), precio: 1000 + (n * i * 13) % 9000, iva: 19, cant: 1 + n % 4 })) })) };
  assert.ok(JSON.stringify(db).length > 3e6);
  const t = await empacar(db);
  assert.ok(t.length * .75 < 1e6, `${t.length * .75} bytes`);
  assert.deepEqual(await desempacar(t), db);
});

test('lo que no cabe avisa en vez de subir a medias', async () => {
  await assert.rejects(empacar({ x: Buffer.from(crypto.getRandomValues(new Uint8Array(65536))).toString('hex') + Array.from({ length: 40 }, () => Buffer.from(crypto.getRandomValues(new Uint8Array(65536))).toString('base64')).join('') }), /no cabe/);
});
