// Regenera los PNG del ícono y las capturas de la portada y del README. Uso: node scripts/capturas.mjs [pantalla… banner iconos]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { abrir } from './navegador.mjs';
import { servir } from './servidor.mjs';

const ruta = r => fileURLToPath(new URL('../' + r, import.meta.url));
const QUIETO = 'document.fonts.ready.then(() => Promise.allSettled(document.getAnimations().map(a => a.finished)))';
const PASOS = {
  inicio: ['demo/inicio'],
  vender: ['demo/vender', `for (const i of [2, 2, 0, 6]) document.querySelectorAll('#lista button')[i].click()`],
  cobrar: ['demo/vender', `for (const i of [2, 2, 0, 6]) document.querySelectorAll('#lista button')[i].click(); document.querySelector('#cobrar').click(); document.querySelector('[data-b="50000"]').click()`],
  recibo: ['demo/ventas', `document.querySelector('.fila').click(); new Promise(r => setTimeout(r, 300))`],
  productos: ['demo/productos'],
  fiado: ['demo/fiado'],
  ventas: ['demo/ventas'],
  caja: ['demo/caja'],
  catalogo: ['demo/vender', `const b = document.querySelector('#buscar'); b.value = 'margarita'; b.dispatchEvent(new Event('input', { bubbles: true })); new Promise(r => setTimeout(r, 2500))`],
  ajustes: ['demo/ajustes'],
  ...(readFileSync(ruta('app/app.js'), 'utf8').includes('function pagos(') && { pagos: ['demo/pagos'] }),
  acceso: ['demo/entrar'],
};

// Banners de los README, desde marca/banner.html: una ventana para los tres
const banners = async () => {
  const n = await abrir({ ancho: 1280, alto: 400 });
  for (const l of ['es', 'en', 'zh']) {
    await n.ir(new URL('../marca/banner.html?' + l, import.meta.url).href);
    await n.evaluar('document.fonts.ready.then(() => 1)');
    writeFileSync(ruta(`.github/banner-${l}.png`), await n.foto());
  }
  await n.cerrar();
};
const iconos = async () => {
  const svg = readFileSync(ruta('marca/icono-app.svg'), 'utf8'); // a sangre: cada sistema recorta a su forma
  for (const lado of [180, 512]) {
    const n = await abrir({ ancho: lado, alto: lado });
    await n.ir('data:text/html,' + encodeURIComponent(`<style>body{margin:0}svg{display:block;width:100vw}</style>${svg}`));
    writeFileSync(ruta(`app/icono-${lado}.png`), await n.foto());
    await n.cerrar();
  }
};
const pide = process.argv.slice(2); // nombres de pantallas, «banner» o «iconos»; sin nada, todo
await Promise.all([(!pide.length || pide.includes('banner')) && banners(), (!pide.length || pide.includes('iconos')) && iconos()]);

mkdirSync(ruta('app/portada'), { recursive: true });
const s = await servir();
try {
  const tandas = Object.entries({ movil: { ancho: 390, alto: 844, escala: 2, movil: true }, escritorio: { ancho: 1280, alto: 800, escala: 1.5 } });
  const elegidas = Object.entries(PASOS).filter(([n]) => !pide.length || pide.includes(n));
  if (elegidas.length) for (const oscuro of [false, true]) await Promise.all(tandas.map(async ([tipo, medidas]) => { // de a dos ventanas
    const n = await abrir({ ...medidas, oscuro });
    for (const [nombre, [direccion, accion]] of elegidas) {
      await n.ir('about:blank');
      await n.ir(`${s.url}${direccion}`);
      if (accion) await n.evaluar(accion);
      await n.evaluar(`document.querySelector('#demo').hidden = true`);
      await n.evaluar(QUIETO + '.then(() => 1)');
      writeFileSync(ruta(`app/portada/${nombre}-${tipo}${oscuro ? '-oscuro' : ''}.webp`), await n.foto('webp', 86));
    }
    if (n.errores.length) { console.error(n.errores); process.exitCode = 1; }
    await n.cerrar();
  }));
} finally { s.cerrar(); }
