// Arranca emuladores de Firebase propios en puertos libres, para que dos copias del proyecto no choquen.
// Firestore necesita Java en el PATH. Devuelve las direcciones y cómo apagarlos.
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

async function libres(n) {
  const s = await Promise.all(Array.from({ length: n }, () => new Promise(ok => { const x = createServer().listen(0, '127.0.0.1', () => ok(x)); })));
  const puertos = s.map(x => x.address().port);
  await Promise.all(s.map(x => new Promise(ok => x.close(ok))));
  return puertos;
}

export async function emuladores(cuales = 'firestore') {
  const [auth, firestore, ws, hub, registro] = await libres(5);
  const en = port => ({ host: '127.0.0.1', port });
  const dir = mkdtempSync(join(tmpdir(), 'emuladores-'));
  copyFileSync(fileURLToPath(new URL('../firestore.rules', import.meta.url)), join(dir, 'firestore.rules'));
  writeFileSync(join(dir, 'firebase.json'), JSON.stringify({ firestore: { rules: 'firestore.rules' }, emulators: { auth: en(auth), firestore: { ...en(firestore), websocketPort: ws }, hub: en(hub), logging: en(registro), ui: { enabled: false } } }));
  const p = spawn(`firebase emulators:start --only ${cuales} --project demo-checkout`, { cwd: dir, shell: true, stdio: 'pipe' });
  const cerrar = () => {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(p.pid), '/t', '/f']); else p.kill();
    try { rmSync(dir, { recursive: true, force: true }); } catch { /* Windows a veces retiene la carpeta temporal */ }
  };
  await new Promise((ok, mal) => {
    let t = '';
    const lee = d => { if (/All emulators ready/.test(t += d)) ok(); };
    p.stdout.on('data', lee); p.stderr.on('data', lee);
    p.on('exit', () => mal(new Error(t)));
    setTimeout(() => mal(new Error('El emulador no arrancó: ' + t)), 180000).unref();
  }).catch(e => { cerrar(); throw e; });
  return { auth: `http://127.0.0.1:${auth}`, firestore: `http://127.0.0.1:${firestore}`, cerrar };
}
