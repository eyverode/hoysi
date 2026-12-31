// Portería de Hoysí (Cloudflare Workers, plan gratis). Contrato: docs/ACCESO-ES.md.
// Aquí viven la clave del lector de pagos, los PIN, los equipos aprobados y el registro de entradas: nada de eso llega a los celulares.
// Quién es cada quien lo dice el token de Firebase; de qué tienda es, su id o las reglas de Firestore. No hay cuenta de servicio.
import { limpiarCodigo, nuevoCodigo, revisarPin } from '../../app/acceso.js';
import { URL_LECTOR, pedir } from '../../app/lector.js';
import { duenoDeNid } from '../../app/negocios.js';

const NID = /^[A-Za-z0-9]{1,128}(_[a-z0-9]{4})?$/;
const DIA = 864e5;
const RECIENTE = 10 * 60000; // cuánto vale haber entrado con Google para crear o recuperar el PIN
const TURNO = 12 * 36e5; // una sesión no pasa de una jornada
const MAX_CUERPO = 32768;

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const azar = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const texto = t => new TextEncoder().encode(t);
const huella = async t => hex(await crypto.subtle.digest('SHA-256', texto(t)));
const igual = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const corta = (t, n) => typeof t === 'string' ? t.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n) : '';
const falla = (codigo, mensaje, extra) => { throw Object.assign(new Error(mensaje), { codigo, extra }); };

// ---------- token de Firebase ----------
const b64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const parte = t => JSON.parse(new TextDecoder().decode(b64(t)));
const CLAVES = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let llaves = { lista: [], vence: 0, pedidas: 0 };
async function llaveDe(kid) {
  const busca = () => llaves.lista.find(k => k.kid === kid);
  // Un kid inventado no obliga a volver a pedirlas más de una vez por minuto.
  if ((!busca() || Date.now() > llaves.vence) && Date.now() - llaves.pedidas > 60000) {
    const r = await fetch(CLAVES);
    if (r.ok) llaves = { lista: (await r.json()).keys, vence: Date.now() + (Number(/max-age=(\d+)/.exec(r.headers.get('cache-control') || '')?.[1]) || 3600) * 1000, pedidas: Date.now() };
  }
  return busca();
}
// Devuelve { uid, desde } (desde: cuándo entró con Google) o null.
export async function verificar(token, env, buscarLlave = llaveDe) {
  try {
    const [cabeza, cuerpo, firma, sobra] = token.split('.');
    const { alg, kid } = parte(cabeza), c = parte(cuerpo), ahora = Date.now() / 1000;
    if (sobra !== undefined || alg !== 'RS256' || c.aud !== env.PROYECTO || c.iss !== 'https://securetoken.google.com/' + env.PROYECTO) return null;
    if (!(c.exp > ahora) || !(c.iat < ahora + 60) || !(c.auth_time < ahora + 60) || typeof c.sub !== 'string' || !c.sub) return null;
    const jwk = await buscarLlave(kid);
    if (!jwk) return null;
    const llave = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', llave, b64(firma), texto(cabeza + '.' + cuerpo)) ? { uid: c.sub, desde: c.auth_time * 1000 } : null;
  } catch { return null; }
}

// ¿Es miembro de la tienda? Se pregunta con su propio token: contestan las reglas de Firestore.
const vistos = new Map();
async function miembroDe(env, nid, uid, token) {
  const k = nid + '/' + uid, ya = vistos.get(k);
  if (ya?.hasta > Date.now()) return ya.nombre;
  vistos.delete(k);
  const r = await fetch(`${env.FIRESTORE || 'https://firestore.googleapis.com'}/v1/projects/${env.PROYECTO}/databases/(default)/documents/negocios/${nid}/miembros/${uid}`, { headers: { Authorization: 'Bearer ' + token } });
  if (r.status === 403 || r.status === 404) return null;
  if (!r.ok) throw new Error('firestore ' + r.status);
  const nombre = (await r.json()).fields?.nombre?.stringValue || 'Vende';
  if (vistos.size > 5000) vistos.clear();
  vistos.set(k, { nombre, hasta: Date.now() + 60000 });
  return nombre;
}

// ---------- entrada ----------
export const crear = comprobar => ({
  async fetch(req, env) {
    const origen = req.headers.get('Origin') || '';
    const suyo = env.ORIGEN.split(',').includes(origen);
    const cors = { ...(suyo && { 'Access-Control-Allow-Origin': origen }), Vary: 'Origin', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    const responder = (estado, cuerpo) => Response.json(cuerpo, { status: estado, headers: cors });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400' } });
    if (req.method !== 'POST' || !suyo) return responder(404, { codigo: 'nada', error: 'Aquí no hay nada' });
    try {
      const crudo = await req.text();
      if (crudo.length > MAX_CUERPO) return responder(413, { codigo: 'grande', error: 'Petición demasiado grande' });
      const token = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
      const quien = token && await comprobar(token, env);
      if (!quien) return responder(401, { codigo: 'google', error: 'Vuelve a entrar con Google' });
      const { nid, op, ...datos } = JSON.parse(crudo);
      if (typeof nid !== 'string' || !NID.test(nid)) return responder(400, { codigo: 'nada', error: 'Petición inválida' });
      const dueno = duenoDeNid(nid) === quien.uid;
      const nombre = dueno ? '' : await miembroDe(env, nid, quien.uid, token);
      if (!dueno && nombre === null) return responder(403, { codigo: 'fuera', error: 'Esta cuenta no tiene permiso en esa tienda' });
      const r = await env.TIENDA.get(env.TIENDA.idFromName(nid)).fetch('https://tienda/', { method: 'POST', body: JSON.stringify({
        op, datos, yo: { uid: quien.uid, dueno, nombre, reciente: Date.now() - quien.desde < RECIENTE, ip: req.headers.get('CF-Connecting-IP') || '' },
      }) });
      return responder(r.status, await r.json());
    } catch (e) {
      if (e instanceof SyntaxError) return responder(400, { codigo: 'nada', error: 'Petición inválida' });
      console.error(e.message);
      return responder(503, { codigo: 'caido', error: 'El servicio no respondió. Inténtalo de nuevo' });
    }
  },
});
export default crear(verificar);

// En IPv6 cada casa recibe un /64: dentro, el celular cambia de dirección a cada rato.
export function redDe(ip) {
  if (!ip.includes(':')) return ip;
  const [a, b] = ip.split('::').map(x => x ? x.split(':') : []);
  const g = b ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return g.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}
export function pinValido(pin) {
  try { return revisarPin(pin); } catch (e) { falla('pin-malo', e.message); }
}

// ---------- una por tienda ----------
export class Tienda {
  constructor(estado, env) {
    this.s = estado.storage;
    this.env = env;
    this.tablas();
  }
  tablas() {
    for (const t of ['personas (id TEXT PRIMARY KEY, nombre TEXT, rol TEXT, propia INTEGER, sal TEXT, pin TEXT, fallos INTEGER DEFAULT 0, hasta INTEGER DEFAULT 0, codigo TEXT, reinicio INTEGER DEFAULT 0)',
      'equipos (id TEXT PRIMARY KEY, nombre TEXT, estado TEXT, libre INTEGER DEFAULT 0, uid TEXT, visto INTEGER, quien TEXT)',
      'redes (id TEXT PRIMARY KEY, estado TEXT, quien TEXT, visto INTEGER)',
      'sesiones (id TEXT PRIMARY KEY, persona TEXT, equipo TEXT, creada INTEGER)',
      'entradas (n INTEGER PRIMARY KEY AUTOINCREMENT, hora INTEGER, persona TEXT, nombre TEXT, equipo TEXT, ip TEXT, que TEXT)',
      'ajustes (clave TEXT PRIMARY KEY, valor TEXT)']) this.s.sql.exec('CREATE TABLE IF NOT EXISTS ' + t);
  }
  todas(q, ...p) { return this.s.sql.exec(q, ...p).toArray(); }
  una(q, ...p) { return this.todas(q, ...p)[0]; }
  ajuste(k, v) {
    if (v === undefined) return this.una('SELECT valor FROM ajustes WHERE clave = ?', k)?.valor ?? null;
    v === null ? this.todas('DELETE FROM ajustes WHERE clave = ?', k) : this.todas('INSERT INTO ajustes VALUES (?, ?) ON CONFLICT (clave) DO UPDATE SET valor = excluded.valor', k, v);
  }

  async fetch(req) {
    const { op, datos, yo } = await req.json();
    try {
      if (!Object.hasOwn(OPS, op)) falla('nada', 'Petición inválida');
      if (typeof datos.aparato !== 'string' || !/^[0-9a-f]{64}$/.test(datos.aparato)) falla('nada', 'Petición inválida');
      const equipo = await huella(datos.aparato);
      return Response.json(await OPS[op].call(this, datos, { ...yo, red: redDe(yo.ip), equipo }) || {});
    } catch (e) {
      if (!e.codigo) { console.error(op, e.message); return Response.json({ codigo: 'caido', error: 'El servicio no respondió. Inténtalo de nuevo' }, { status: 503 }); }
      return Response.json({ codigo: e.codigo, error: e.message, ...e.extra }, { status: 403 });
    }
  }

  async anotar(yo, persona, que, { hora = Date.now(), ip = yo.ip } = {}) {
    const nombre = this.una('SELECT nombre FROM personas WHERE id = ?', persona)?.nombre || yo.nombre || 'Sin nombre';
    this.todas('INSERT INTO entradas (hora, persona, nombre, equipo, ip, que) VALUES (?, ?, ?, ?, ?, ?)', hora, persona, nombre, yo.equipo, ip, que);
    if (!await this.s.getAlarm()) await this.s.setAlarm(Date.now() + DIA);
  }
  // Cada día: lo personal no se guarda más de 90 días.
  async alarm() {
    const viejo = Date.now() - 90 * DIA;
    this.todas('DELETE FROM entradas WHERE hora < ? OR n <= (SELECT MAX(n) FROM entradas) - 5000', viejo);
    this.todas('DELETE FROM redes WHERE visto < ?', viejo);
    this.todas("DELETE FROM equipos WHERE visto < ? AND estado = 'espera'", viejo);
    this.todas('DELETE FROM sesiones WHERE creada < ?', Date.now() - TURNO);
    await this.s.setAlarm(Date.now() + DIA);
  }

  // La pimienta no sale de aquí: con el PIN de 6 cifras, un hash a secas se adivinaría en segundos.
  async sellar(sal, valor) {
    let p = this.ajuste('pimienta');
    if (!p) this.ajuste('pimienta', p = azar());
    const llave = await crypto.subtle.importKey('raw', texto(p), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return hex(await crypto.subtle.sign('HMAC', llave, texto(sal + '|' + valor)));
  }
  async ponerPin(id, pin) {
    const sal = azar();
    const sello = await this.sellar(sal, pinValido(pin));
    this.todas('UPDATE personas SET sal = ?, pin = ?, fallos = 0, hasta = 0, reinicio = 0 WHERE id = ?', sal, sello, id);
    this.todas('DELETE FROM sesiones WHERE persona = ?', id);
  }
  // De recuperación, para el dueño: 79 bits y un solo uso.
  async nuevoCodigo(id) {
    const codigo = nuevoCodigo();
    this.todas('UPDATE personas SET codigo = ? WHERE id = ?', await this.sellar(id, limpiarCodigo(codigo)), id);
    return codigo;
  }
  // Compara un secreto contando los fallos: cada 5 seguidos, una espera más larga (30 s, 1 min… hasta 15 min).
  // El intento se cuenta antes de comprobar: varias peticiones a la vez no regalan intentos.
  async acertar(p, campo, valor, mensaje) {
    const espera = Math.ceil((p.hasta - Date.now()) / 1000);
    if (espera > 0) falla('espera', `Demasiados intentos. Espera ${espera} s`);
    const { fallos } = this.una('UPDATE personas SET fallos = fallos + 1 WHERE id = ? RETURNING fallos', p.id);
    if (fallos % 5 === 0) this.todas('UPDATE personas SET hasta = ? WHERE id = ?', Date.now() + Math.min(30000 * 2 ** (fallos / 5 - 1), 900000), p.id);
    if (!p[campo] || !igual(await this.sellar(campo === 'pin' ? p.sal : p.id, valor), p[campo])) falla('pin', mensaje);
    this.todas('UPDATE personas SET fallos = 0, hasta = 0 WHERE id = ?', p.id);
  }

  // Con la cuenta del dueño abierta en el mostrador entran varios; con cuenta propia, cada quien solo como sí mismo.
  persona(id, yo) {
    if (typeof id !== 'string' || !id || id.length > 128) falla('nada', 'Petición inválida');
    const p = this.una('SELECT * FROM personas WHERE id = ?', id);
    if (id !== yo.uid && (!yo.dueno || p?.propia)) falla('fuera', 'Esa persona entra con su propia cuenta de Google');
    return p;
  }
  // El dueño aprueba su equipo al entrar en él con Google y su PIN; los demás esperan.
  puerta(datos, yo, quien, aprueba) {
    let e = this.una('SELECT * FROM equipos WHERE id = ?', yo.equipo);
    if (!e) {
      if (this.una("SELECT COUNT(*) AS n FROM equipos WHERE estado = 'espera'").n >= 50) falla('lleno', 'Hay demasiados equipos esperando aprobación');
      this.todas("INSERT INTO equipos VALUES (?, ?, 'espera', 0, ?, ?, ?)", yo.equipo, corta(datos.equipo, 60) || 'Equipo sin nombre', yo.uid, Date.now(), quien);
      e = { estado: 'espera', nuevo: true };
    }
    if (e.estado === 'espera' && aprueba) e.estado = 'ok';
    this.todas('UPDATE equipos SET estado = ?, visto = ?, quien = ? WHERE id = ?', e.estado, Date.now(), quien, yo.equipo);
    return e;
  }
  // ¿Puede ver los pagos desde esta red? El dueño siempre, y la red donde él entra queda aprobada.
  async mirarRed(p, yo) {
    const e = this.una('SELECT libre FROM equipos WHERE id = ?', yo.equipo);
    const r = this.una('SELECT estado, visto FROM redes WHERE id = ?', yo.red);
    const estado = p.rol === 'dueno' ? 'ok' : r?.estado || 'espera';
    // Se pregunta cada pocos segundos: solo se escribe si cambia algo o pasó una hora (el plan gratis cuenta las escrituras).
    if (r?.estado !== estado || Date.now() - r.visto > 36e5) this.todas('INSERT INTO redes VALUES (?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET estado = excluded.estado, visto = excluded.visto', yo.red, estado, p.nombre, Date.now());
    if (!r && estado === 'espera' && !e.libre) await this.anotar(yo, p.id, 'red');
    return estado === 'ok' || Boolean(e.libre);
  }
  async abrir(p, yo, que = 'entro') {
    const sesion = azar();
    this.todas('DELETE FROM sesiones WHERE equipo = ?', yo.equipo);
    this.todas('INSERT INTO sesiones VALUES (?, ?, ?, ?)', await huella(sesion), p.id, yo.equipo, Date.now());
    await this.anotar(yo, p.id, que);
    return { sesion, red: await this.mirarRed(p, yo), ...this.pendientes(p) };
  }
  pendientes(p) {
    if (p.rol !== 'dueno') return {};
    return { pendientes: this.una("SELECT (SELECT COUNT(*) FROM equipos WHERE estado = 'espera') + (SELECT COUNT(*) FROM redes WHERE estado = 'espera') AS n").n };
  }
  async enSesion(datos, yo, soloDueno) {
    const s = typeof datos.sesion === 'string' && datos.sesion && this.una('SELECT * FROM sesiones WHERE id = ? AND equipo = ?', await huella(datos.sesion), yo.equipo);
    const e = this.una('SELECT estado FROM equipos WHERE id = ?', yo.equipo);
    if (e?.estado === 'bloqueado') falla('bloqueado', 'Quien administra bloqueó este equipo');
    if (!s || e?.estado !== 'ok' || Date.now() - s.creada > TURNO) falla('sesion', 'Escribe tu PIN para seguir');
    const p = this.persona(s.persona, yo);
    if (!p) falla('sesion', 'Escribe tu PIN para seguir');
    if (soloDueno && p.rol !== 'dueno') falla('dueno', 'Esto solo lo hace quien administra la tienda');
    return p;
  }

  // La lectura se comparte 4 s: varios celulares mirando a la vez hacen una sola visita al lector.
  leer(desde, firma) {
    const hora = Math.floor(desde / 36e5) * 36e5, cual = hora + firma;
    if (this.leido?.cual === cual && Date.now() < this.leido.hasta) return this.leido.r;
    const lector = clave => pedir({ url: this.ajuste('url'), clave }, firma, hora, this.env.buscar);
    const r = (async () => {
      const nueva = this.ajuste('nueva');
      try { return await lector(this.ajuste('clave')); }
      catch (e) {
        if (!nueva) throw e;
        // Se copió un código más nuevo: vale desde que esté publicado.
        const r = await lector(nueva).catch(() => { throw e; });
        this.estrenar(nueva);
        return r;
      }
    })();
    this.leido = { cual, r, hasta: Date.now() + 4000 };
    r.catch(() => {});
    return r;
  }
  estrenar(clave) { this.ajuste('clave', clave); if (this.ajuste('nueva') === clave) this.ajuste('nueva', null); }
}

const desdeDe = d => Math.min(Math.max(Number(d) || 0, Date.now() - 2 * DIA), Date.now());
const firmaDe = f => typeof f === 'string' && f.length <= 2000 ? f : falla('nada', 'Petición inválida');
const OPS = {
  // Qué pantalla toca: crear el PIN o pedirlo.
  async mira({ persona }, yo) {
    const p = this.persona(persona, yo);
    return { pin: Boolean(p?.pin), equipo: this.una('SELECT estado FROM equipos WHERE id = ?', yo.equipo)?.estado || 'nuevo' };
  },
  // Primer PIN de quien entra con su propia cuenta (el dueño o un invitado).
  async crear(d, yo) {
    if (this.persona(yo.uid, yo)?.pin) falla('ya', 'Ya tienes un PIN: escríbelo');
    if (!yo.reciente) falla('google', 'Entra con Google para crear tu PIN');
    pinValido(d.pin);
    const nombre = corta(yo.dueno ? d.nombre : yo.nombre, 40) || 'Sin nombre';
    const e = this.puerta(d, yo, nombre, yo.dueno);
    if (e.estado === 'bloqueado') falla('bloqueado', 'Quien administra bloqueó este equipo');
    this.todas('INSERT INTO personas (id, nombre, rol, propia) VALUES (?, ?, ?, 1) ON CONFLICT (id) DO NOTHING', yo.uid, nombre, yo.dueno ? 'dueno' : 'vendedor');
    await this.ponerPin(yo.uid, d.pin);
    const p = this.persona(yo.uid, yo);
    if (e.estado !== 'ok') { await this.anotar(yo, p.id, 'equipo'); return { espera: true }; }
    return { ...await this.abrir(p, yo), ...(yo.dueno && { codigo: await this.nuevoCodigo(p.id) }) };
  },
  async entrar(d, yo) {
    const p = this.persona(d.persona, yo);
    if (!p?.pin) falla('sin-pin', 'Todavía no tienes PIN en esta tienda');
    // Un equipo sin aprobar no averigua si el PIN está bien. El del dueño se prueba solo si acaba de entrar con Google.
    const aprueba = p.rol === 'dueno' && yo.reciente;
    const e = this.puerta(d, yo, p.nombre, false);
    if (e.estado === 'bloqueado') { await this.anotar(yo, p.id, 'bloqueado'); falla('bloqueado', 'Quien administra bloqueó este equipo'); }
    if (e.estado === 'espera' && !aprueba) {
      if (e.nuevo) await this.anotar(yo, p.id, 'equipo');
      return { espera: true };
    }
    try { await this.acertar(p, 'pin', String(d.pin), 'El PIN no es correcto'); }
    catch (x) { if (x.codigo === 'pin') await this.anotar(yo, p.id, 'fallo'); throw x; }
    if (e.estado === 'espera') this.puerta(d, yo, p.nombre, true);
    const pidieron = p.reinicio;
    if (pidieron) this.todas('UPDATE personas SET reinicio = 0 WHERE id = ?', p.id);
    return { ...await this.abrir(p, yo), ...(pidieron && { aviso: 'Alguien con tu cuenta de Google pidió cambiar tu PIN. Al entrar tú, se canceló.' }) };
  },
  // El dueño olvidó su PIN: Google y el código. Sin el código espera un día, y se cancela si el dueño entra antes.
  // Google solo no basta: en el mostrador su cuenta queda abierta y quien vende podría hacerse pasar por el dueño.
  async recuperar(d, yo) {
    if (!yo.dueno) falla('dueno', 'Pide a quien administra que te cambie el PIN');
    if (!yo.reciente) falla('google', 'Entra con Google para cambiar tu PIN');
    const p = this.persona(yo.uid, yo);
    if (!p?.pin) falla('sin-pin', 'Todavía no tienes PIN en esta tienda');
    pinValido(d.pin);
    if (this.puerta(d, yo, p.nombre, false).estado === 'bloqueado') falla('bloqueado', 'Este equipo está bloqueado');
    if (d.codigo) await this.acertar(p, 'codigo', limpiarCodigo(String(d.codigo)), 'El código no es correcto');
    else if (!p.reinicio) {
      this.todas('UPDATE personas SET reinicio = ? WHERE id = ?', Date.now() + DIA, p.id);
      await this.anotar(yo, p.id, 'reinicio');
      return { desde: Date.now() + DIA };
    } else if (Date.now() < p.reinicio) return { desde: p.reinicio };
    await this.ponerPin(p.id, d.pin);
    this.todas('DELETE FROM sesiones');
    this.puerta(d, yo, p.nombre, true);
    await this.anotar(yo, p.id, 'pin');
    return { ...await this.abrir(p, yo), codigo: await this.nuevoCodigo(p.id) };
  },
  // El propio, sabiendo el actual; el de otra persona, solo el dueño.
  async pin(d, yo) {
    const p = await this.enSesion(d, yo);
    pinValido(d.pin);
    if (d.persona === p.id) {
      await this.acertar(p, 'pin', String(d.actual), 'El PIN actual no es correcto');
      await this.ponerPin(p.id, d.pin);
      await this.anotar(yo, p.id, 'pin');
      return this.abrir(p, yo);
    }
    if (p.rol !== 'dueno') falla('dueno', 'Esto solo lo hace quien administra la tienda');
    if (typeof d.persona !== 'string' || !d.persona || d.persona.length > 128) falla('nada', 'Petición inválida');
    this.todas("INSERT INTO personas (id, nombre, rol, propia) VALUES (?, ?, 'vendedor', ?) ON CONFLICT (id) DO UPDATE SET nombre = excluded.nombre", d.persona, corta(d.nombre, 40) || 'Sin nombre', d.propia ? 1 : 0);
    await this.ponerPin(d.persona, d.pin);
    await this.anotar(yo, d.persona, 'pin');
  },
  async estado(d, yo) {
    const p = await this.enSesion(d, yo);
    return { red: await this.mirarRed(p, yo), ...this.pendientes(p) };
  },
  async pagos(d, yo) {
    const p = await this.enSesion(d, yo);
    if (!await this.mirarRed(p, yo)) return { red: false };
    if (!this.ajuste('url')) return { red: true, compartido: JSON.parse(this.ajuste('hoy') || '{}'), ...this.pendientes(p) };
    try { return { red: true, ...await this.leer(desdeDe(d.desde), firmaDe(d.firma)), ...this.pendientes(p) }; }
    catch (e) { falla('lector', e.message); }
  },
  // Modo «en este equipo»: el del dueño lee el correo y deja aquí lo de hoy.
  async compartir(d, yo) {
    await this.enSesion(d, yo, true);
    const hoy = JSON.stringify(d.hoy ?? null);
    if (hoy.length > 20000 || !Array.isArray(d.hoy?.lista)) falla('nada', 'Petición inválida');
    this.ajuste('hoy', hoy);
  },
  async lector(d, yo) {
    await this.enSesion(d, yo, true);
    this.leido = null;
    if (d.quitar) { for (const k of ['url', 'clave', 'nueva', 'hoy']) this.ajuste(k, null); return; }
    if (d.clave !== undefined) {
      if (!/^[0-9a-f]{64}$/.test(d.clave)) falla('nada', 'Petición inválida');
      return void this.ajuste('nueva', d.clave);
    }
    if (typeof d.url !== 'string' || !URL_LECTOR.test(d.url)) falla('lector', 'La dirección del lector no es válida');
    const claves = [this.ajuste('nueva'), this.ajuste('clave')].filter(Boolean);
    if (!claves.length) falla('lector', 'Primero copie el código: lleva la clave');
    let error;
    for (const clave of claves) try {
      const { pagos } = await pedir({ url: d.url, clave }, firmaDe(d.firma), Date.now() - 2 * DIA, this.env.buscar);
      this.ajuste('url', d.url);
      this.estrenar(clave);
      return { pagos: pagos.length };
    } catch (e) { error ||= e; }
    falla('lector', error.message);
  },
  async panel(d, yo) {
    await this.enSesion(d, yo, true);
    return {
      personas: this.todas('SELECT id FROM personas WHERE pin IS NOT NULL').map(p => p.id),
      equipos: this.todas('SELECT id, nombre, quien, estado, libre, visto FROM equipos ORDER BY visto DESC LIMIT 100').map(e => ({ ...e, este: e.id === yo.equipo })),
      redes: this.todas('SELECT id, estado, quien, visto FROM redes ORDER BY visto DESC LIMIT 100').map(r => ({ ...r, esta: r.id === yo.red })),
      entradas: this.todas('SELECT e.hora, e.nombre, e.ip, e.que, q.nombre AS equipo FROM entradas e LEFT JOIN equipos q ON q.id = e.equipo ORDER BY e.n DESC LIMIT 200'),
    };
  },
  async equipo(d, yo) {
    await this.enSesion(d, yo, true);
    if (d.id === yo.equipo) falla('nada', 'Este es el equipo que estás usando');
    if (d.quitar) this.todas('DELETE FROM equipos WHERE id = ?', String(d.id));
    else if (['ok', 'bloqueado'].includes(d.estado)) this.todas('UPDATE equipos SET estado = ?, libre = ? WHERE id = ?', d.estado, d.libre ? 1 : 0, String(d.id));
    else falla('nada', 'Petición inválida');
    if (d.quitar || d.estado === 'bloqueado') this.todas('DELETE FROM sesiones WHERE equipo = ?', String(d.id));
  },
  async red(d, yo) {
    await this.enSesion(d, yo, true);
    d.quitar ? this.todas('DELETE FROM redes WHERE id = ?', String(d.id)) : this.todas("UPDATE redes SET estado = 'ok' WHERE id = ?", String(d.id));
  },
  async cerrar(d, yo) { await this.enSesion(d, yo, true); this.todas('DELETE FROM sesiones'); },
  async quitar(d, yo) {
    await this.enSesion(d, yo, true);
    if (d.persona === yo.uid) falla('nada', 'Petición inválida');
    const id = String(d.persona);
    this.todas('DELETE FROM personas WHERE id = ?', id);
    this.todas('DELETE FROM sesiones WHERE persona = ?', id);
    this.todas('DELETE FROM equipos WHERE uid = ?', id);
  },
  // Lo que pasó sin internet. La hora la pone el celular: se marca aparte y no puede ser futura.
  async registrar(d, yo) {
    await this.enSesion(d, yo);
    for (const x of Array.isArray(d.entradas) ? d.entradas.slice(-50) : []) {
      if (!Number.isInteger(x?.hora) || x.hora > Date.now() + 60000 || x.hora < Date.now() - 90 * DIA) continue;
      const p = this.una('SELECT id, propia FROM personas WHERE id = ?', String(x.persona));
      if (p && (p.id === yo.uid || (yo.dueno && !p.propia))) await this.anotar(yo, p.id, x.bien === true ? 'sin-internet' : 'sin-internet-fallo', { hora: x.hora, ip: '' });
    }
  },
  async borrar(d, yo) {
    await this.enSesion(d, yo, true);
    await this.s.deleteAlarm();
    await this.s.deleteAll();
    this.leido = null;
    this.tablas();
  },
};
