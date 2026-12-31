import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import * as LE from '../app/lector.js';
import { siguienteDesde } from '../app/pagos.js';

const fuente = readFileSync(new URL('../app/correo.js', import.meta.url), 'utf8');
const CLAVE = LE.nuevaClave();
const AHORA = Date.now();
const mensaje = (id, { de = 'Nequi <avisos@nequi.com.co>', firma = 'nequi.com.co', texto = 'Recibiste $20.000 de Ana en tu Nequi. Referencia M123456' } = {}) => ({
  id, internalDate: String(AHORA), snippet: 'SECRETO',
  payload: { mimeType: 'text/plain',
    headers: [{ name: 'From', value: de }, { name: 'To', value: 'dueno@gmail.com' }, { name: 'Subject', value: 'SECRETO' }, { name: 'Authentication-Results', value: `mx.google.com; dkim=pass header.i=@${firma}` }],
    // el servicio avanzado de Apps Script entrega los bytes, no el base64
    body: { data: [...Buffer.from(texto)] } },
});
const base = [mensaje('bueno'), mensaje('falso', { firma: 'estafa.com' }), mensaje('promo', { texto: 'Conoce Nequi. SECRETO' })];

const AVISOS = { bancos: ['nequi'], otros: [] };
function montar(correos = base, tope = Infinity) {
  const cache = new Map(), cuenta = { list: 0, get: 0 };
  const ctx = vm.createContext({
    Gmail: { Users: { getProfile: () => ({ emailAddress: 'dueno@gmail.com' }), Messages: {
      list: (yo, o) => {
        cuenta.list++;
        cuenta.q = o.q;
        const despues = o.q.split('after:')[1] * 1000, i = Number(o.pageToken || 0);
        const suyos = correos.filter(c => Number(c.internalDate) >= despues);
        return { messages: suyos.slice(i, i + 100).map(({ id }) => ({ id })), ...(i + 100 < suyos.length && { nextPageToken: String(i + 100) }) };
      },
      get: (yo, id) => (cuenta.get++, correos.find(c => c.id === id)),
    } } },
    Utilities: { base64DecodeWebSafe: t => [...Buffer.from(t, 'base64url')], newBlob: b => ({ getDataAsString: () => Buffer.from(b).toString() }) },
    CacheService: { getScriptCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v) => { if (v.length > tope) throw new Error('Argument too large'); cache.set(k, v); } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ setMimeType: () => t }) },
  });
  vm.runInContext(LE.codigo(fuente, AVISOS, CLAVE, 'x'), ctx);
  return { cuenta, cache, pedir: parameter => JSON.parse(vm.runInContext('doGet', ctx)({ parameter: { c: LE.firmaDe(AVISOS), ...parameter } })) };
}

test('el script generado solo entrega pagos firmados, y nada más', () => {
  const s = montar();
  const r = s.pedir({ k: CLAVE, desde: String(AHORA - 3600000) });
  assert.deepEqual(r.pagos, [{ id: 'bueno', banco: 'Nequi', monto: 20000, quien: 'Ana', ref: 'M123456', fecha: AHORA, duda: false }]);
  assert.deepEqual(Object.keys(r).sort(), ['falta', 'ok', 'pagos', 'revisado']);
  assert.ok(!JSON.stringify(r).includes('SECRETO'));
  assert.match(s.cuenta.q, /^from:\(nequi\.com\.co OR nequi\.com\) after:\d+$/);
  s.pedir({ k: CLAVE, desde: String(AHORA - 3600000) });
  assert.deepEqual([s.cuenta.list, s.cuenta.get], [1, 3], 'la segunda sale de la memoria');
  s.pedir({ k: CLAVE, desde: '1' });
  assert.ok(Number(s.cuenta.q.split('after:')[1]) * 1000 > AHORA - 2 * 864e5 - 36e5 - 5000, 'solo ayer y hoy');
});

test('sin la clave exacta no se lee el correo', () => {
  const s = montar();
  for (const p of [{}, { k: '' }, { k: CLAVE.slice(1) }, { k: CLAVE + 'a' }, { k: 'x'.repeat(64) }]) assert.equal(s.pedir(p).ok, false, JSON.stringify(p));
  assert.equal(s.pedir({ k: CLAVE, desde: '1 OR 1' }).ok, false);
  assert.equal(s.cuenta.list, 0);
});

test('más de 300 correos: la lista cortada no pasa por completa y luego se pone al día', () => {
  const muchos = Array.from({ length: 350 }, (_, i) => ({ ...mensaje('m' + i), internalDate: String(AHORA - i * 60000) }));
  const s = montar(muchos);
  let r, desde = AHORA - 864e5, vueltas = 0;
  do {
    r = s.pedir({ k: CLAVE, desde: String(desde) });
    assert.equal(r.falta, true);
    s.cache.forEach((v, k) => k.includes('lista') && s.cache.delete(k)); // pasan los 5 s
  } while (!r.sobra && ++vueltas < 9);
  assert.deepEqual([vueltas, r.pagos.length], [4, 300], 'primero termina de leer lo listado');
  desde = siguienteDesde(r, desde);
  r = s.pedir({ k: CLAVE, desde: String(desde) });
  assert.deepEqual([r.falta, r.sobra], [false, undefined]);
});

test('una lista que no cabe en la memoria de Google igual se responde', () => {
  const r = montar(base, 200).pedir({ k: CLAVE });
  assert.equal(r.ok, true);
  assert.equal(r.pagos.length, 1);
});

test('un lector con los bancos de antes no vale', () => {
  const s = montar();
  assert.match(s.pedir({ k: CLAVE, c: LE.firmaDe({ ...AVISOS, cuenta: '1234' }) }).error, /bancos de antes/);
  assert.equal(s.cuenta.list, 0);
});

test('la portería solo pregunta a una URL de Apps Script y revisa lo que responde', async () => {
  const url = `https://script.google.com/macros/s/${'A'.repeat(40)}/exec`;
  const con = j => async (u, o) => { assert.ok(u.startsWith(url + '?k=abc&c=') && u.endsWith('&desde=5') && o.cache === 'no-store'); return { json: async () => j }; };
  const con1 = u => ({ url: u, clave: 'abc' });
  for (const mala of ['https://evil.com/macros/s/' + 'A'.repeat(40) + '/exec', url + '?x=1', url.replace('exec', 'dev')]) await assert.rejects(LE.pedir(con1(mala), 'f', 5), /no es válida/);
  const r = await LE.pedir(con1(url), 'f', 5, con({ ok: true, pagos: [{ id: 'a', banco: 'N', monto: 5, quien: '', fecha: 1, extra: 1 }, { id: 'b' }] }));
  assert.deepEqual(r.pagos, [{ id: 'a', banco: 'N', monto: 5, quien: '', fecha: 1, duda: true }]);
  await assert.rejects(LE.pedir(con1(url), 'f', 5, con({ ok: false, error: 'Clave incorrecta' })), /Clave incorrecta/);
  await assert.rejects(LE.pedir(con1(url), 'f', 5, async () => { throw new TypeError(); }), /no responde/);
});
