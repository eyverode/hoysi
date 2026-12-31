// La portería (nube/acceso/worker.js) en este equipo, con SQLite de Node en lugar del Durable Object.
// Solo cambia quién comprueba el token: el emulador de Firebase los da sin firmar.
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { Tienda, crear } from '../nube/acceso/worker.js';

export function objetos(env) {
  const vivos = new Map();
  return { vivos, idFromName: n => n, get: n => {
    if (!vivos.has(n)) {
      const bd = new DatabaseSync(':memory:');
      let alarma = null;
      const exec = (q, ...p) => { const s = bd.prepare(q); const filas = s.columns().length ? s.all(...p) : (s.run(...p), []); return { toArray: () => filas.map(f => ({ ...f })) }; };
      const storage = { sql: { exec }, getAlarm: async () => alarma, setAlarm: async t => { alarma = t; }, deleteAlarm: async () => { alarma = null; },
        deleteAll: async () => { for (const { name } of bd.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) bd.exec('DROP TABLE ' + name); } };
      const t = new Tienda({ storage }, env);
      vivos.set(n, { t, exec, fetch: (u, o) => t.fetch(new Request(u, o)) });
    }
    return vivos.get(n);
  } };
}
const sinFirma = async token => {
  try { const c = JSON.parse(Buffer.from(token.split('.')[1], 'base64url')); return { uid: c.user_id || c.sub, desde: c.auth_time * 1000 }; } catch { return null; }
};

// estado.ip es la red desde la que llega todo (ips: la de cada equipo); estado.pagos, lo que tiene el lector imitado.
export async function porteria({ firestore, proyecto = 'demo-checkout' }) {
  const estado = { ip: '190.0.0.1', ips: {}, pagos: [], caido: false, clave: null };
  const env = { PROYECTO: proyecto, FIRESTORE: firestore, ORIGEN: '*', buscar: async u => {
    if (estado.caido) throw new TypeError('red');
    const k = new URL(u).searchParams.get('k');
    // El lector de verdad es el código que se copió: responde solo a su clave.
    return Response.json(estado.clave && k !== estado.clave ? { ok: false, error: 'Clave incorrecta' } : { ok: true, pagos: estado.pagos, revisado: Date.now() });
  } };
  env.TIENDA = objetos(env);
  const w = crear(sinFirma);
  const s = createServer(async (req, res) => {
    let cuerpo = ''; for await (const t of req) cuerpo += t;
    env.ORIGEN = req.headers.origin || '*';
    const r = await w.fetch(new Request('http://x' + req.url, { method: req.method, headers: { ...req.headers, 'cf-connecting-ip': estado.ips[(cuerpo && JSON.parse(cuerpo).aparato) || ''] || estado.ip }, ...(cuerpo && { body: cuerpo }) }), env);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(await r.text());
  });
  await new Promise(ok => s.listen(0, '127.0.0.1', ok));
  const aprobar = () => { for (const t of env.TIENDA.vivos.values()) for (const que of ['equipos', 'redes']) t.exec(`UPDATE ${que} SET estado = 'ok'`); };
  return Object.assign(estado, { aprobar, url: `http://127.0.0.1:${s.address().port}/`, tienda: nid => env.TIENDA.get(nid), cerrar: () => { s.closeAllConnections(); s.close(); } });
}
