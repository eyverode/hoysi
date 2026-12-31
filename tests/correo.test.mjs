import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../app/correo.js';

const bancos = M.bancosDe({ bancos: ['bancolombia', 'nequi', 'yape'], otros: ['mibanco.com'] });
const b64 = t => Buffer.from(t).toString('base64url');
const mensaje = ({ de = 'Alertas y Notificaciones <alertas@an.notificacionesbancolombia.com>', auth, para = 'La Tienda <la.tienda@gmail.com>', texto = 'Bancolombia: Recibiste una transferencia por $50,000.00 de JUAN PEREZ en tu cuenta **1234 el 12/12/2026 a las 10:30.', antes = [], html } = {}) => ({
  id: 'm1', internalDate: '1765500000000',
  payload: { mimeType: 'multipart/alternative', headers: [...antes, { name: 'Authentication-Results', value: auth ?? 'mx.google.com; dkim=pass header.i=@an.notificacionesbancolombia.com header.s=x; spf=pass smtp.mailfrom=a@b.c; dmarc=pass (p=REJECT sp=REJECT dis=NONE) header.from=an.notificacionesbancolombia.com' }, { name: 'From', value: de }, { name: 'To', value: para }],
    parts: [html ? { mimeType: 'text/html', body: { data: b64(html) } } : { mimeType: 'text/plain', body: { data: b64(texto) } }] },
});
const leer = m => M.transferenciaDe(mensaje(m), bancos, 'latienda@gmail.com');

test('lee banco, monto y quién de un aviso firmado', () => {
  assert.deepEqual(leer(), { id: 'm1', banco: 'Bancolombia', monto: 50000, quien: 'JUAN PEREZ', fecha: 1765500000000, duda: false });
  assert.equal(leer({ html: '<style>p{}</style><p>Recibiste&nbsp;una transferencia por <b>$1.250.000,00</b> de <i>Doña Ñata</i> en tu cuenta</p>' }).monto, 1250000);
});

test('rechaza lo que no viene firmado por el banco', () => {
  for (const auth of ['', 'mx.google.com; dmarc=fail header.from=an.notificacionesbancolombia.com', 'mx.google.com; dkim=pass header.i=@estafa.com; spf=pass', 'estafa.com; dmarc=pass header.from=an.notificacionesbancolombia.com',
    'mx.google.com; dkim=pass header.i=@x-notificacionesbancolombia.com', 'mx.google.com; spf=pass (dmarc=pass header.from=an.notificacionesbancolombia.com) smtp.mailfrom=x@estafa.com']) assert.equal(leer({ auth }), null, auth);
  assert.equal(leer({ de: '"alertas@bancolombia.com.co" <x@estafa.com>' }), null);
  assert.equal(leer({ de: 'Bancolombia <a@bancolombia.com.co.estafa.com>' }), null);
  assert.equal(leer({ de: 'a@notificacionesbancolombia.com <x@estafa.com>' }), null);
  // una revisión inventada dentro del correo queda debajo de la de Gmail
  assert.equal(leer({ antes: [{ name: 'Authentication-Results', value: 'mx.google.com; dmarc=fail header.from=an.notificacionesbancolombia.com' }] }), null);
  assert.equal(leer({ antes: [{ name: 'From', value: 'x@estafa.com' }] }), null);
});

test('avisa si el correo era para otra persona', () => assert.equal(leer({ para: 'otra@gmail.com' }).duda, true));

test('solo cuenta la plata que entra', () => {
  for (const t of ['Compraste $20.000 en Tienda', 'Transferiste $50.000 a Ana', 'Pagaste $3.000. Si recibiste este correo por error, ignóralo', 'Recibiste un mensaje nuevo']) assert.equal(M.leerAviso(t), null, t);
  assert.deepEqual(M.leerAviso('Carlos Ruiz te envió $ 8.500 a tu Nequi'), { monto: 8500, quien: 'Carlos Ruiz' });
  assert.equal(M.leerAviso('Has recibido COP 12.300 por Bre-B').monto, 12300);
  assert.equal(M.leerAviso('Recibiste $50.000. Ahora puedes usar lo que pagaste').monto, 50000);
});

test('dinero con cualquier separador', () => {
  for (const [t, n] of [['50,000.00', 50000], ['50.000,00', 50000], ['50.000', 50000], ['1,250,000', 1250000], ['800', 800], ['12.50', 12]]) assert.equal(M.dinero(t), n, t);
});

test('el banco propio no puede ser un correo personal', () => {
  assert.equal(M.dominioLimpio(' Avisos@MiBanco.com '), 'mibanco.com');
  for (const t of ['ana@gmail.com', 'x@outlook.es', 'hola', 'a@b OR c']) assert.throws(() => M.dominioLimpio(t), undefined, t);
});

test('saca el número del comprobante y no lo confunde', () => {
  const ref = t => M.leerAviso('Recibiste $50.000 de Ana. ' + t).ref;
  for (const [t, r] of [['Comprobante No. 0000123456', '0000123456'], ['Referencia: M10482733', 'M10482733'], ['Número de la transacción: 998877', '998877'],
    ['Código de aprobación 004512.', '004512'], ['CUS 1234567890', '1234567890'], ['N° de operación: 01234567', '01234567'], ['Autorización #556677', '556677'], ['Ref. 7781-2044', '7781-2044']]) assert.equal(ref(t), r, t);
  for (const t of ['En tu cuenta *1234 el 12/12/2026', 'Referencia: celular 3001234567', 'Referencia 3001234567', 'Transacción 12/12/2026', 'Transacción 2026-12-12', 'Comprobante por $50.000', 'Referencia 50.000', 'Transacción a las 10:30']) assert.equal(ref(t), undefined, t);
});

test('con cuenta puesta, un aviso que no la nombra no cuenta', () => {
  const lee = (t, c = '1234') => M.leerAviso('Recibiste $50.000 de Ana ' + t, c);
  for (const t of ['en tu cuenta **1234', 'en la cuenta de ahorros terminada en 1234', 'en tu Nequi, celular 3009991234', 'en tu cuenta 55501234']) assert.ok(lee(t), t);
  for (const t of ['en tu cuenta *9999', 'comprobante 1234', 'en tu cuenta *12345', 'el 12/12/1234']) assert.equal(lee(t), null, t);
  assert.equal(lee('en tu cuenta *1234', '12.4'), null);
});

test('ataques: asunto, reenvío y destinatario agregado', () => {
  const m = mensaje({ texto: 'Tienes un mensaje nuevo' });
  m.payload.headers.push({ name: 'Subject', value: 'Recibiste $999.000 de Estafa' });
  assert.equal(M.transferenciaDe(m, bancos, 'latienda@gmail.com'), null);
  assert.equal(leer({ de: 'Cliente <cliente@gmail.com>', texto: 'Fwd: Bancolombia: Recibiste $50.000' }), null);
  assert.equal(leer({ antes: [{ name: 'To', value: 'latienda@gmail.com' }], para: 'estafador@gmail.com' }).duda, true);
});
