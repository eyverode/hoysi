// Firestore (y el correo de Gmail) de mentira para las pruebas en Chrome: respeta las condiciones de versión.
// El token trae quién es en { user_id }; cada quien solo abre lo suyo.
import { createServer } from 'node:http';
import { equiposFalsos } from './firestore-equipos.mjs';

export async function firestoreFalso() {
  const nubes = new Map(), meses = new Map();
  const catalogo = new Map(), avisos = new Map();
  const estado = { nubes, meses, catalogo, avisos, escrituras: 0, correos: [] };
  let reloj = 0;
  const equipos = equiposFalsos();
  const datos = createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    const responder = (codigo, cuerpo = {}) => res.writeHead(codigo, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }).end(JSON.stringify(cuerpo));
    if (req.method === 'OPTIONS') return responder(200);
    let cuerpo = ''; for await (const t of req) cuerpo += t;
    if (u.pathname.startsWith('/gmail/')) {
      const id = /messages\/(.+)/.exec(u.pathname)?.[1];
      return responder(200, id ? estado.correos.find(c => c.id === id) : { messages: estado.correos.map(({ id }) => ({ id })) });
    }
    const quien = JSON.parse(Buffer.from(req.headers.authorization.split('.')[1], 'base64url')).user_id;
    const documento = decodeURIComponent(u.pathname.split('/documents')[1]);
    if (documento === ':runQuery') {
      const f = JSON.parse(cuerpo).structuredQuery.where.fieldFilter;
      return responder(200, [...catalogo.values()].filter(d => d.fields[f.field.fieldPath].stringValue === f.value.stringValue).map(document => ({ document })));
    }
    if (equipos(documento, req.method, cuerpo, responder)) return;
    const [, coleccion, uid, sub, mes] = documento.split('/'), otra = coleccion === 'catalogo' ? catalogo : sub === 'avisos' && avisos;
    if (!(coleccion === 'catalogo' ? uid.endsWith('_' + quien) : quien === uid)) return responder(403);
    if (sub === 'meses' && !mes) return responder(200, { documents: [...meses.keys()].filter(k => k.startsWith(uid + '/')).map(k => ({ name: 'x/' + k.split('/')[1] })) });
    if (otra) {
      if (req.method === 'PATCH') otra.set(uid, JSON.parse(cuerpo));
      if (req.method === 'DELETE') { otra.delete(uid); return responder(200); }
      return otra.has(uid) ? responder(200, otra.get(uid)) : responder(404);
    }
    const donde = sub === 'meses' ? meses : nubes, clave = sub === 'meses' ? `${uid}/${mes}` : uid;
    const doc = donde.get(clave);
    if (req.method === 'GET') return doc ? responder(200, u.searchParams.has('mask.fieldPaths') ? { updateTime: doc.updateTime } : doc) : responder(404);
    if (req.method === 'DELETE') { donde.delete(clave); return responder(200); }
    const antes = u.searchParams.get('currentDocument.updateTime');
    if (!antes && doc) return responder(409, { error: { status: 'ALREADY_EXISTS' } });
    if (antes && antes !== doc?.updateTime) return responder(400, { error: { status: 'FAILED_PRECONDITION' } });
    estado.escrituras++;
    donde.set(clave, { ...JSON.parse(cuerpo), updateTime: `2026-01-01T00:00:00.${String(++reloj).padStart(6, '0')}Z` });
    responder(200, donde.get(clave));
  });
  await new Promise(r => datos.listen(0, '127.0.0.1', r));
  return Object.assign(estado, { datos, url: `http://127.0.0.1:${datos.address().port}` });
}
