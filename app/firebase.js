// Configuración web de tu proyecto de Firebase. No es secreta: los datos los protegen las reglas de firestore.rules.
// null = sin nube: la app no muestra Google y todo queda en el equipo. Pasos en docs/GOOGLE.md.
// { apiKey: '…', authDomain: 'tu-proyecto.firebaseapp.com', projectId: 'tu-proyecto', acceso: 'https://…workers.dev' }
// acceso: el servicio de nube/acceso (PIN, equipos y lector de pagos). Sin él, el PIN vive en cada equipo y no hay lector. Pasos en docs/ACCESO-ES.md.
export default { apiKey: 'AIzaSyBtCBSxD5lYyDn_sthUFPFyi7z61Gs7W4s', authDomain: 'hoysipro.firebaseapp.com', projectId: 'hoysipro', acceso: 'https://hoysi-acceso.eyverode.workers.dev/' };
