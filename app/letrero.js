// El letrero de la portada: «Hoy no fío, mañana sí» pierde lo de la mitad y queda el nombre. La í se llena con lo que paga doña Rosa.
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const caja = document.querySelector('#letrero'), frase = caja.querySelector('.frase'), nivel = caja.querySelector('.nivel'), tilde = caja.querySelector('.tilde');
const [hoy, si] = [caja.querySelector('.f-hoy'), caja.querySelector('.f-si')], medio = [...caja.querySelectorAll('.f-m')];
const llenar = v => { nivel.style.transform = `scale(1, ${v})`; };

// ---------- sonido: hecho aquí mismo, sin archivos; nada suena antes del primer toque ----------
const boton = document.querySelector('#sonido');
let audio, mudo = localStorage.getItem('hoysi-mudo') === '1';
const nota = (f, cuando, dura, vol, tipo = 'sine') => {
  const t = audio.currentTime + cuando, o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(1e-4, t + dura);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dura);
};
const SONIDOS = {
  toque: () => { nota(190, 0, .07, .12, 'triangle'); nota(1250, 0, .03, .03); },
  tacha: () => { for (let i = 0; i < 6; i++) nota(900 + Math.random() * 700, i * .035, .05, .025, 'triangle'); nota(130, .24, .16, .2, 'triangle'); },
  moneda: () => { const f = 1900 + Math.random() * 250; nota(f, 0, .22, .06); nota(f * 1.51, .06, .3, .05); },
  salda: () => { [784, 988, 1175, 1568].forEach((f, i) => nota(f, i * .075, .34, .07)); nota(2637, .3, .5, .03); },
};
const suena = que => { if (audio && !mudo) SONIDOS[que](); };
const pintar = () => boton.setAttribute('aria-pressed', !mudo);
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { audio ??= new AudioContext(); audio.resume(); }, { capture: true });
boton.onclick = () => { mudo = !mudo; localStorage.setItem('hoysi-mudo', mudo ? '1' : '0'); pintar(); suena('moneda'); };
document.addEventListener('click', e => { if (e.target.closest('a, button, summary') && !e.target.closest('#sonido, #letrero, #deuda')) suena('toque'); });
pintar();

// ---------- de la frase al nombre ----------
const CURVA = 'cubic-bezier(.7, 0, .12, 1)';
function quitar() {
  if (caja.classList.contains('ya')) return;
  const antes = [hoy, si, ...medio].map(e => e.getBoundingClientRect()), f = parseFloat(getComputedStyle(frase).fontSize);
  caja.classList.add('ya');
  if (quieto) return;
  const z = f / parseFloat(getComputedStyle(frase).fontSize);
  [hoy, si].forEach((e, i) => { const b = e.getBoundingClientRect(); e.animate([{ transform: `translate(${antes[i].left - b.left}px, ${antes[i].top - b.top}px) scale(${z})` }, { transform: 'none' }], { duration: 850, easing: CURVA }); });
  medio.forEach((e, i) => { const b = e.getBoundingClientRect(), o = antes[i + 2], x = o.left - b.left, y = o.top - b.top; e.animate([{ transform: `translate(${x}px, ${y}px) scale(${z})`, opacity: 1 }, { transform: `translate(${x + o.width / 3}px, ${y + o.height / 2}px) scale(${z}, 0)`, opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.6, 0, .9, .4)' }); });
  suena('tacha');
}
frase.onclick = () => { caja.classList.remove('ya'); suena('toque'); setTimeout(quitar, quieto ? 0 : 900); };
llenar(0);
document.fonts.ready.then(() => quieto ? quitar() : setTimeout(quitar, 1300));

// ---------- la cuenta de doña Rosa ----------
const deuda = document.querySelector('#deuda'), total = Number(deuda.dataset.debe), cifra = deuda.querySelector('b'), que = deuda.querySelector('.que'), [poco, todo] = deuda.querySelectorAll('button');
const pesos = n => '$' + n.toLocaleString('es-CO'), dos = (es, en) => `<span lang="es">${es}</span><span lang="en">${en}</span>`;
let debe = total;
function pinta() {
  cifra.textContent = debe ? pesos(debe) : '';
  que.innerHTML = debe ? dos('debe', 'owes') : dos('está a paz y salvo', 'is all paid up');
  poco.innerHTML = debe ? `${dos('Abona', 'Pays')} ${pesos(Math.min(debe, 10000))}` : dos('Volver a fiarle', 'Give her credit again');
  todo.hidden = debe <= 10000;
  llenar(1 - debe / total);
}
poco.onclick = () => { debe = debe ? Math.max(0, debe - 10000) : total; cobra(); };
todo.onclick = () => { debe = 0; cobra(); };
function cobra() {
  pinta(); suena(debe ? 'moneda' : 'salda');
  if (!debe && !quieto) tilde.animate([{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-10deg)', offset: .4 }, { transform: 'none' }], { duration: 520, delay: 380, easing: 'cubic-bezier(.3, 1.5, .5, 1)' });
}
