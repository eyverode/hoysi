// Lo que un Firestore de mentira necesita para los equipos: :commit, letras y la lista de negocios de cada cuenta.
// Devuelve false si el documento no es de estos, para que lo atienda quien llama. Las reglas se prueban aparte.
export function equiposFalsos() {
  const docs = new Map();
  return (documento, metodo, cuerpo, responder) => {
    const corta = n => n.split('/documents')[1];
    if (documento === ':commit') {
      const { writes } = JSON.parse(cuerpo);
      if (writes.some(w => w.update && docs.has(corta(w.update.name)))) responder(409, { error: { status: 'ALREADY_EXISTS' } });
      else { for (const w of writes) w.update ? docs.set(corta(w.update.name), w.update) : docs.delete(corta(w.delete)); responder(200); }
      return true;
    }
    if (!/^\/cuentas\/|\/(letras|miembros|invitaciones)(\/|$)/.test(documento)) return false;
    if (metodo === 'PATCH') docs.set(documento, JSON.parse(cuerpo));
    if (metodo === 'DELETE') docs.delete(documento);
    const coleccion = /\/(letras|miembros|invitaciones)$/.test(documento);
    if (coleccion) responder(200, { documents: [...docs].filter(([r]) => r.startsWith(documento + '/')).map(([r, d]) => ({ ...d, name: r })) });
    else if (metodo === 'DELETE' || docs.has(documento)) responder(200, docs.get(documento));
    else responder(404);
    return true;
  };
}
