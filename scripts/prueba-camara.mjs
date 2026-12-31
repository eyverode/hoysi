// El escáner con una cámara simulada que enfoca un código EAN-13: crear, no repetir, elegir cámara y vender.
// Uso: node scripts/prueba-camara.mjs [carpeta para capturas]   (necesita ffmpeg)
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrir, ffmpeg } from './navegador.mjs';
import { servir } from './servidor.mjs';

const CODIGO = '7702004003508';
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const PARIDAD = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
const R = d => L[d].replace(/./g, b => 1 - b);
const G = d => [...R(d)].reverse().join('');
const barras = '101' + [...CODIGO.slice(1, 7)].map((d, i) => PARIDAD[CODIGO[0]][i] === 'L' ? L[d] : G(d)).join('') + '01010' + [...CODIGO.slice(7)].map(R).join('') + '101';
const [W, H, M] = [1280, 720, 6];
const x0 = (W - 95 * M) / 2;
const gris = Buffer.alloc(W * H, 205);
for (let y = 180; y < 540; y++) for (let x = x0 - 60; x < W - x0 + 60; x++) gris[y * W + x] = y > 210 && y < 510 && barras[Math.floor((x - x0) / M)] === '1' ? 25 : 240;

const dir = mkdtempSync(join(tmpdir(), 'codigo-'));
writeFileSync(join(dir, 'c.pgm'), Buffer.concat([Buffer.from(`P5 ${W} ${H} 255\n`), gris]));
const f = spawnSync(ffmpeg(), ['-y', '-loop', '1', '-i', join(dir, 'c.pgm'), '-t', '1', '-r', '10', '-pix_fmt', 'yuvj420p', join(dir, 'c.mjpeg')]);
assert.equal(f.status, 0, String(f.stderr));

const s = await servir((ruta, c) => ruta === 'firebase.js' ? 'export default null' : c);
const pantalla = (...banderas) => abrir({ ancho: 390, alto: 844, movil: true, banderas: ['--use-fake-ui-for-media-stream', ...banderas] });
// Chrome no combina el video de archivo con dos cámaras: primero se lee, luego se elige.
let n = await pantalla('--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${join(dir, 'c.mjpeg')}`);
const js = (...a) => n.evaluar(...a);
const hasta = async (cond, que) => {
  for (let i = 0; i < 160; i++) { if (await js(`Boolean(${cond})`)) return; await new Promise(r => setTimeout(r, 50)); }
  throw new Error('No ocurrió: ' + que + '\n' + await js('document.body.innerText') + '\n' + n.errores.join('\n'));
};
const tocar = sel => js(`document.querySelector(${JSON.stringify(sel)}).click()`, true);
const foto = async nombre => { if (process.argv[2]) { await new Promise(r => setTimeout(r, 500)); writeFileSync(join(process.argv[2], nombre + '.png'), await n.foto()); } };
const enVivo = `document.querySelector('.escaner video')?.srcObject?.active && !document.querySelector('.escaner video').paused`;
try {
  await n.ir(s.url + 'demo/productos');
  await tocar('#camara');
  await hasta(`document.querySelector('dialog[open] [name=codigo]')`, 'formulario con el código');
  assert.equal(await js(`document.querySelector('[name=codigo]').value`), CODIGO);
  assert.equal(await js('document.activeElement.name'), 'nombre');
  await foto('formulario');
  await js(`(() => { const f = document.querySelector('dialog form'); f.elements.nombre.value = 'Chocolatina'; f.elements.precio.value = 1500; f.requestSubmit(); })()`);
  await hasta(`!document.querySelector('dialog[open]') && document.body.innerText.includes('Chocolatina')`, 'guardar');
  await new Promise(r => setTimeout(r, 2500));
  assert.equal(await js(enVivo), true, 'la cámara sigue tras guardar');
  assert.equal(await js(`Boolean(document.querySelector('dialog[open]'))`), false, 'el mismo código quieto no reabre el formulario');
  await foto('productos');

  await tocar('.escaner button'); await tocar('#camara');
  await hasta(`document.querySelector('dialog[open] [name=nombre]')?.value === 'Chocolatina'`, 'un código conocido abre su producto');
  await tocar('dialog [data-cerrar]');

  await js(`window.pista = document.querySelector('.escaner video').srcObject.getVideoTracks()[0]`);
  await tocar('nav a[href="/demo/vender"]');
  assert.equal(await js('pista.readyState'), 'ended', 'al cambiar de pantalla se apaga');
  await tocar('#camara');
  await hasta(`document.querySelector('#cuenta').innerText.includes('Chocolatina')`, 'escanear para vender');
  await new Promise(r => setTimeout(r, 2000));
  assert.equal(await js(`document.querySelector('#cuenta .pasos .cant').textContent`), '1', 'quieto suma una vez');
  await foto('vender');
  await tocar('.escaner button');
  assert.equal(await js(`Boolean(document.querySelector('.escaner'))`), false);

  // Sin permiso se explica qué hacer
  await js(`navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('', 'NotAllowedError'); }`);
  await tocar('#camara');
  await hasta(`document.querySelector('#aviso').textContent.includes('permiso')`, 'aviso de permiso');
  assert.deepEqual(n.errores, []);
  await n.cerrar();

  // Dos cámaras: elegir la otra y que quede recordada
  n = await pantalla('--use-fake-device-for-media-stream=device-count=2');
  const usada = `document.querySelector('.escaner video').srcObject?.getVideoTracks()[0].getSettings().deviceId`;
  await n.ir(s.url + 'demo/vender');
  await tocar('#camara');
  await hasta(`document.querySelectorAll('.escaner option').length === 2`, 'lista de cámaras');
  const otra = await js(`[...document.querySelectorAll('.escaner option')].find(o => !o.selected).value`);
  await js(`(() => { const s = document.querySelector('.escaner select'); s.value = ${JSON.stringify(otra)}; s.dispatchEvent(new Event('change')); })()`);
  await hasta(`${usada} === ${JSON.stringify(otra)}`, 'cambia de cámara');
  await n.ir(s.url + 'demo/productos');
  await tocar('#camara');
  await hasta(`${usada} === ${JSON.stringify(otra)} && document.querySelector('.escaner select').value === ${JSON.stringify(otra)}`, 'recuerda la cámara');
  assert.deepEqual(n.errores, []);
  console.log('Escáner: sin fallos');
} finally { await n.cerrar(); s.cerrar(); rmSync(dir, { recursive: true, force: true }); }
