// Pantallas reales de Hoysí (tienda de ejemplo) para el video: las deja en pantallas/.  node capturar.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { abrir, ffmpeg } from '../../scripts/navegador.mjs';
import { servir } from '../../scripts/servidor.mjs';

const USADAS = ['vender', 'cobrar-espera-hoja', 'cobrar-llego-hoja', 'cobrar-no-hoja', 'efectivo-0-hoja', 'efectivo-50-hoja', 'efectivo-50-vuelto-hoja', 'efectivo-50-entera', 'fiado', 'fiado-marta-hoja', 'caja', 'contar-hoja', 'cuadra-hoja'];

const AHORA = '2026-12-31T16:20:00-05:00';
const W = 390, H = 844;
const pausa = ms => new Promise(r => setTimeout(r, ms));
const guardar = (nombre, datos) => {
  const n = nombre.replace(/\.png$/, ''); if (!USADAS.includes(n)) return;
  const r = spawnSync(ffmpeg(), ['-v', 'error', '-y', '-f', 'png_pipe', '-i', '-', '-pix_fmt', 'yuv420p', '-quality', '90', fileURLToPath(new URL(`pantallas/${n}.webp`, import.meta.url))], { input: datos });
  if (r.status !== 0) throw new Error(String(r.error || r.stderr));
};
const medidas = { formato: { ancho: W, alto: H, escala: 3, tema: 'claro', fecha: AHORA }, capturas: {} };

// Al servir app.js se le añade una puerta a sus datos; el archivo del proyecto no cambia.
const s = await servir((ruta, c) => ruta === 'app.js'
  ? c + '\nwindow.__ck = { get db() { return db; }, recibir, pintar, PG, estado, darVuelto };' : c);
const n = await abrir({ ancho: W, alto: H, escala: 3, movil: true, banderas: ['--lang=es-CO'] });
const js = n.evaluar;
await n.cdp('Emulation.setTimezoneOverride', { timezoneId: 'America/Bogota' });
await n.cdp('Emulation.setLocaleOverride', { locale: 'es-CO' });
await n.cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
await n.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
  const R = Date, off = new R('${AHORA}').getTime() - R.now();
  window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + off); } static now() { return R.now() + off; } };
})()` });

const hasta = async (cond, que) => { for (let i = 0; i < 200; i++) { if (await js(`Boolean(${cond})`).catch(() => false)) return; await pausa(50); } throw new Error('No ocurrió: ' + que + '\n' + await js('document.body.innerText')); };

async function quieto() {
  await js(`(async () => {
    document.querySelector('#demo').hidden = true;
    document.querySelector('#aviso').textContent = '';
    await document.fonts.ready;
    const fotos = [...document.querySelectorAll('img')];
    for (const i of fotos) i.loading = 'eager';
    await Promise.all(fotos.map(i => i.decode()));
    if (fotos.some(i => !i.complete || !i.naturalWidth)) throw new Error('foto vacía');
  })()`);
  await pausa(600);
  await js(`document.getAnimations().forEach(a => { try { a.finish(); } catch {} })`);
  await pausa(150);
}

async function abrirDemo(pantalla) {
  await n.ir('about:blank');
  await n.ir(s.url + 'demo/' + pantalla);
  await hasta('window.__ck', 'app');
  // Datos de ejemplo: monedas de $100 en el conteo, billetes anotados en las ventas en efectivo de hoy y ningún pago libre todavía.
  await js(`(() => {
    const { db, PG, darVuelto, pintar } = window.__ck;
    db.tienda.papel = 80;
    const conteo = db.caja[0];
    conteo.piezas[100] = 10; conteo.valor += 1000;
    for (const v of db.ventas) if (v.fecha > conteo.fecha && v.pago.efectivo) v.piezas = { entra: darVuelto(v.pago.efectivo), sale: {} };
    const usado = PG.usos(db);
    db.pagos = db.pagos.filter(p => usado(p));
    pintar();
  })()`);
}

// sel: nombre → selector, o [selector, texto contenido]. Un nombre acabado en [] mide todos.
async function medir(sel) {
  return js(`(() => {
    const dlg = document.querySelector('#dlg');
    const uno = e => { const r = e.getBoundingClientRect();
      const x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y);
      return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
        texto: (e.tagName === 'INPUT' ? e.value : e.innerText || e.alt || '').trim(),
        visible: r.width > 0 && r.top >= -1 && r.bottom <= innerHeight + 1 && Boolean(t) && (e.contains(t) || t.contains(e)) }; };
    const o = {};
    for (const [nombre, q] of Object.entries(${JSON.stringify(sel)})) {
      const [css, con] = [].concat(q);
      const hay = [...document.querySelectorAll(css)].filter(e => !con || e.innerText.includes(con)).filter(e => e.getBoundingClientRect().width);
      o[nombre.replace('[]', '')] = nombre.endsWith('[]') ? hay.map(uno) : hay[0] ? uno(hay[0]) : null;
    }
    return o;
  })()`);
}

async function foto(nombre, sel = {}, extra = {}) {
  await quieto();
  guardar(nombre + '.png', await n.foto());
  medidas.capturas[nombre] = { ...await medir(sel), ...extra };
  if (await js(`document.querySelector('#dlg').open`)) await hoja(nombre);
}

// La ventana sola, con fondo transparente, para subirla en el video.
async function hoja(nombre, archivo = nombre + '-hoja') {
  const r = await js(`(() => {
    const css = new CSSStyleSheet();
    css.replaceSync('html, body { background: transparent !important } #app, #aviso { visibility: hidden !important } dialog::backdrop { background: transparent !important }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];
    window.__css = css;
    const r = document.querySelector('#dlg').getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  })()`);
  await n.cdp('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await pausa(100);
  guardar(archivo + '.png', Buffer.from((await n.cdp('Page.captureScreenshot', { format: 'png', clip: { ...r, scale: 1 } })).data, 'base64'));
  await n.cdp('Emulation.setDefaultBackgroundColorOverride', {});
  await js(`document.adoptedStyleSheets = document.adoptedStyleSheets.filter(c => c !== window.__css); 1`);
  medidas.capturas[nombre].hoja = { archivo: archivo + '.png', x: r.x, y: r.y, w: r.width, h: r.height };
}

// La ventana entera, sin desplazamiento (pantalla más alta solo para esta foto).
async function hojaEntera(nombre, sel) {
  const alto = Math.ceil((await js(`document.querySelector('#dlg').scrollHeight + 6`)) / .94) + 4;
  const medida = h => n.cdp('Emulation.setDeviceMetricsOverride', { width: W, height: h, deviceScaleFactor: 3, mobile: true });
  await medida(Math.max(H, alto));
  await quieto();
  medidas.capturas[nombre] = {};
  await hoja(nombre, nombre);
  const top = medidas.capturas[nombre].hoja.y;
  const m = await medir(sel);
  // Rectángulos relativos a la imagen de la hoja entera.
  for (const v of Object.values(m).flat()) if (v) { v.y = +(v.y - top).toFixed(1); delete v.visible; }
  medidas.capturas[nombre] = { ...medidas.capturas[nombre], relativoA: 'la propia imagen', ...m };
  await medida(H);
}

const toca = sel => js(`document.querySelector(${JSON.stringify(sel)}).click()`, true);
const escribe = (sel, v) => js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.value = ${JSON.stringify(v)}; e.dispatchEvent(new Event('input', { bubbles: true })); })()`);

// ---------- Vender ----------
const VENDER = { 'productos[]': '#lista button', 'fotos[]': '#lista img', 'cuenta[]': '#cuenta li', cuantos: '#cuantos', total: '#suma', cobrar: '#cobrar', bloqueTotal: '.total' };
const CUENTA = [2, 2, 0, 6];
async function llenarCuenta(fotos) {
  if (fotos) await foto('vender-vacia', VENDER);
  for (const [k, i] of CUENTA.entries()) {
    const nombre = await js(`(() => { const b = document.querySelectorAll('#lista button')[${i}]; b.click(); return b.querySelector('b').innerText; })()`, true);
    if (fotos) await foto('vender-' + (k + 1), VENDER, { tocado: { indice: i, nombre } });
  }
}
await abrirDemo('vender');
await llenarCuenta(true);
await foto('vender', VENDER);

// ---------- Transferencia ----------
const COBRAR = { titulo: '#dlg-t', 'metodos[]': '.metodos label', transferencia: ['.metodos label', 'ransferencia'], esperando: '#llegan .esperando', dice: '#llegan .dice', filaMarta: ['#llegan .llegadas label', 'Marta'], campoNumero: '#llegan [name=ref]', veredicto: '#llegan .comprobado', entregarSinConfirmar: '#llegan .casilla', registrar: '#dlg .pie button.p', cancelar: '#dlg [data-cerrar]' };
await toca('#cobrar');
await toca('#dlg [value=transferencia]');
await hasta(`/revisado hace/.test(document.querySelector('#llegan .esperando').innerText)`, 'vigilando');
await pausa(3200);
await foto('cobrar-espera', COBRAR);
await escribe('#dlg [name=ref]', '4821');
await hasta(`document.querySelector('#llegan .comprobado').innerText.includes('No ha llegado')`, 'no ha llegado');
await foto('cobrar-no', COBRAR);
await escribe('#dlg [name=ref]', '');
await js(`window.__ck.recibir([{ id: 'ejemplo-marta', banco: 'Nequi', monto: 18700, quien: 'Marta', ref: 'M20481937', fecha: Date.now(), duda: false }])`);
await hasta(`document.querySelector('#llegan .dice').innerText.includes('Llegaron')`, 'llegaron');
await foto('cobrar-llego', COBRAR);
await toca('#llegan [name=aviso]');
await foto('cobrar-elegida', COBRAR);
await js(`document.querySelector('#dlg form').requestSubmit()`);
await hasta(`document.querySelector('#dlg-t')?.innerText === 'Venta registrada'`, 'venta registrada');
await foto('registrada', { titulo: '#dlg-t', recibo: '#dlg .recibo img', whatsapp: '#r-wa', bluetooth: '#r-bt', imprimir: '#r-imp', pdf: '#r-pdf', cerrar: '#dlg [data-cerrar]' });
guardar('recibo.png', Buffer.from((await js(`document.querySelector('#dlg .recibo img').src`)).split(',')[1], 'base64'));
await js(`document.querySelector('#dlg').close(); const c = document.querySelector('#llego [aria-label="Cerrar el anuncio"]'); c && c.click(); 1`);
await toca('nav a[href="/demo/inicio"]');
await js('scrollTo(0, 0)');
await foto('hoy', { saludo: '.cab h1', ventasHoy: '.dia .monto', monto: '.dia .monto strong', cierre: '.dia .tira', 'cifras[]': '.cifras > div' });

// ---------- Efectivo ----------
const EFECTIVO = { titulo: '#dlg-t', recibido: '#dlg [name=recibido]', exacto: '#exacto', 'billetes[]': '#dlg [data-b]', b50000: '#dlg [data-b="50000"]', vueltoBloque: '#dlg .vuelto', vueltoImporte: '#vuelto', entrega: '#entrega', registrar: '#dlg .pie button.p' };
await abrirDemo('vender');
await llenarCuenta(false);
await toca('#cobrar');
await foto('efectivo-0', EFECTIVO);
await toca('#dlg [data-b="50000"]');
await foto('efectivo-50', EFECTIVO);
medidas.vuelto = await js(`Object.entries(window.__ck.darVuelto(31300, { ...window.__ck.estado(window.__ck.db).piezas, 50000: 1 })).map(([p, c]) => ({ valor: parseInt(p), cantidad: c, pieza: p })).sort((a, b) => b.valor - a.valor)`);
// Desplazada para que se vean el vuelto y la línea «Entrega…» por encima del pie.
await js(`(() => { const d = document.querySelector('#dlg'), pie = d.querySelector('.pie').getBoundingClientRect(), e = document.querySelector('#entrega').getBoundingClientRect(); d.scrollTop += Math.max(0, e.bottom + 12 - pie.top); })()`);
await foto('efectivo-50-vuelto', EFECTIVO);
await js(`document.querySelector('#dlg').scrollTop = 0; 1`);
await hojaEntera('efectivo-50-entera', EFECTIVO);

// ---------- Fiado ----------
await abrirDemo('fiado');
await foto('fiado', { letrero: '.letrero', 'filas[]': '#vista .fila', marta: ['#vista .fila', 'Marta'] });
await js(`[...document.querySelectorAll('#vista .fila')].find(f => f.innerText.includes('Marta')).click()`, true);
const MARTA = { titulo: '#dlg-t', saldo: '#dlg .vuelto', importe: '#dlg .vuelto strong', abono: '#dlg [name=valor]', promesa: '#promesa', whatsapp: '#cobro-wa', 'movimientos[]': '#dlg .lista li' };
const mensaje = await js(`decodeURIComponent(new URL(document.querySelector('#cobro-wa').href).searchParams.get('text'))`);
await foto('fiado-marta', MARTA, { mensajeWhatsApp: mensaje });

// ---------- Caja ----------
await abrirDemo('caja');
const caja = await js(`(() => { const e = window.__ck.estado(window.__ck.db); return { total: e.total, suelto: e.suelto, piezas: e.piezas }; })()`);
if (caja.suelto) throw new Error('quedó efectivo sin detalle: ' + caja.suelto);
medidas.caja = { total: caja.total, piezas: Object.entries(caja.piezas).map(([p, c]) => ({ valor: parseInt(p), cantidad: c, pieza: p })).sort((a, b) => b.valor - a.valor) };
await foto('caja', { titulo: '.cab h1', debeHaber: '.dia .monto', total: '.dia .monto strong', contar: '[data-mover="conteo"]', 'cifras[]': '.cifras > div', 'filas[]': '.dos section:first-child li' });
const FILAS = { 'filas[]': '.dos section:first-child li', titulo: '.dos section:first-child h2' };
await js(`scrollTo(0, scrollY + document.querySelector('.dos section h2').getBoundingClientRect().top - 16)`);
await foto('caja-billetes', FILAS);
await js('scrollTo(0, 0)');
await toca('[data-mover="conteo"]');
for (const [p, c] of Object.entries(caja.piezas)) await escribe(`#dlg [name="p_${p}"]`, String(c));
const CONTAR = { titulo: '#dlg-t', valor: '#dlg [name=valor]', 'piezas[]': '#dlg .piezas label', guardar: '#dlg .pie button.p' };
await foto('contar', CONTAR);
await js(`document.querySelector('#dlg').scrollTop = 1e4; 1`);
await foto('contar-abajo', CONTAR);
await js(`document.querySelector('#dlg').scrollTop = 0; 1`);
await hojaEntera('contar-entera', CONTAR);
await js(`document.querySelector('#dlg form').requestSubmit()`);
await hasta(`document.querySelector('#dlg [data-cuadre="cuadra"]')`, 'cuadra');
await foto('cuadra', { titulo: '#dlg-t', detalle: '#dlg [data-cuadre]', cerrar: '#dlg [data-cerrar]' });

if (n.errores.length) console.error(n.errores);
await n.cerrar();
s.cerrar();
console.log(JSON.stringify({ caja: medidas.caja, vuelto: medidas.vuelto }));
for (const [k, v] of Object.entries(medidas.capturas)) console.log(k, Object.entries(v).filter(([, x]) => x && !Array.isArray(x) && x.texto !== undefined).map(([a, x]) => `${a}${x.visible === false ? '(!)' : ''}=${x.texto.replace(/\n/g, ' ').slice(0, 90)}`).join(' | '));
