# Entrar con Google

[English](GOOGLE.md)

Ya está activo en [hoysipro.web.app](https://hoysipro.web.app/), con el proyecto de Firebase `hoysipro` y la base en `us-east1`.

## Publicar un cambio
La app y las reglas se publican por separado:
```bash
firebase deploy --only hosting --project hoysipro
firebase deploy --only firestore:rules --project hoysipro
```

## Usar tu propio proyecto
Con `export default null` en `app/firebase.js`, la app guarda todo en el equipo y no muestra Google. Para activarlo en otro proyecto (el plan gratis alcanza para empezar):

1. En [console.firebase.google.com](https://console.firebase.google.com) crea un proyecto. El identificador no se puede cambiar después.
2. **Authentication → Sign-in method → Google:** actívalo.
3. **Firestore Database → Crear base de datos**, en modo de producción. La región tampoco se puede cambiar después.
4. **Configuración del proyecto → Tus apps → Web:** registra la app y copia `apiKey`, `authDomain` y `projectId` en [`app/firebase.js`](../app/firebase.js).
5. Publica las reglas y la app, con `firebase login` hecho:
   ```bash
   firebase deploy --only firestore,hosting --project TU-PROYECTO
   ```
6. **Authentication → Configuración → Dominios autorizados:** agrega tu dominio. Para probar en el PC, agrega `127.0.0.1` y `localhost`.

7. Para los avisos de transferencias, en [Google Cloud](https://console.cloud.google.com) del mismo proyecto: activa la **API de Gmail** y agrega el permiso `gmail.readonly` en la pantalla de consentimiento. Es un permiso restringido: sin la verificación de Google solo sirve para 100 cuentas y muestra una advertencia. Esto es solo para el modo «en este equipo»; el [lector del dueño](PAGOS-ES.md) no usa el proyecto de Firebase ni ese tope: cada dueño autoriza su propio script.

8. PIN en la nube, equipos y lector de pagos: publica el [servicio de accesos](ACCESO-ES.md#publicar-su-propio-servicio). Sin él la app funciona, con un PIN por equipo.

## Qué pasa con los datos
- Cada negocio es un documento, `negocios/{nid}`, que abren su dueño y los equipos que él invite ([`firestore.rules`](../firestore.rules)).
- Guarda la tienda comprimida: los dos últimos meses, productos, clientes y la lista de personas, sin sus PIN. Cada mes cerrado va en su propio documento, así que la historia no tiene límite práctico (cada documento, hasta 1 MiB comprimido).
- Son datos personales de tus clientes: aplica la Ley 1581 de 2012. Publica una política de datos antes de ofrecerla a otros negocios.

## Varios negocios e invitaciones
- El primer negocio de una cuenta es `negocios/{uid}`; los demás, `negocios/{uid}_abcd`. El dueño sale del propio nombre del documento. Supuesto: los uid que da Google son alfanuméricos, sin `_`.
- **Invitar:** Ajustes → Equipo → «Invitar un equipo». Sale un enlace (`/entrar#invita=<nid>.<código>`) y un código de 20 signos. Sirve **una sola vez** y dura **24 horas**. Quien tenga el enlace puede unirse: envíelo solo a esa persona.
- Quien se une entra con su propia cuenta de Google y queda como vendedor. **Puede** leer y guardar la tienda completa (la app lo necesita para vender); **no puede** borrarla, invitar ni ver a otros miembros. Su equipo espera la [aprobación](ACCESO-ES.md) de quien administra, y los pagos solo los ve desde una red aprobada.
- **Límite:** las reglas no miran dentro de la tienda comprimida. Un invitado con conocimientos técnicos podría leer y cambiar su contenido. Invite solo a gente de confianza. En su equipo la app nunca le da permisos de administrador.
- **Quitar:** pierde el acceso al instante. La app se entera la próxima vez que habla con la nube: ofrece descargar lo que no se subió y olvida la tienda. Lo que ya había bajado lo tuvo en su equipo.
- **Letra de cada equipo:** el primero no lleva; los demás apartan `negocios/{nid}/letras/{B…Z}`. La letra es el nombre del documento y solo se puede crear si no existe, así que dos equipos no quedan con la misma. Los equipos que ya estaban antes de esta versión siguen sin letra.
- `cuentas/{uid}` es la lista de negocios de cada cuenta, para escoger. No da permisos.
- **Publicar:** despliegue primero las reglas y después la app.

## Cómo se sincroniza
- Todo se guarda primero en el equipo, así que se vende sin internet. Sube a los 1,5 segundos, o al volver la red.
- Trae lo nuevo al abrir la app o volver a ella, cada 20 segundos con la app a la vista y antes de cobrar (esperando como mucho 1,5 segundos).
- Se puede cobrar en varios equipos a la vez: los cambios se juntan solos. No se pierde ninguna venta; una anulación gana siempre; las existencias suman lo que cada equipo vendió o compró; en lo demás, gana el último cambio de cada campo.
- Si dos ventas quedan con el mismo número, se renumera la que no se había subido. Si dos equipos aceptaron la misma transferencia, la venta más nueva queda sin confirmar. En ambos casos se avisa en pantalla.
- Solo se pregunta con cuál tienda seguir al unir un equipo que ya tenía una tienda a una cuenta que tenía otra.
- Restaurar una copia con la nube puesta conserva las ventas que ya hay y suma las de la copia; productos, clientes y datos de la tienda vuelven a como estaban en la copia.
- Quien deja su cuenta de Google abierta en un equipo compartido deja también abierta la tienda. El PIN tapa la app, no la cuenta: al terminar, cierra la sesión de Google en el navegador.

## Comprobar
`node scripts/prueba-datos.mjs` prueba dos equipos vendiendo a la vez, los meses cerrados, los datos dañados y 40.000 ventas. `node scripts/prueba-nube.mjs` recorre el acceso con el emulador de Firebase y dos navegadores; ahí Firestore se simula. Las reglas se prueban con el emulador de Firestore, que pide Java en el PATH: `node scripts/prueba-reglas.mjs`, y en la app entera `node scripts/prueba-negocios.mjs` y `prueba-negocios2.mjs`, `prueba-negocios3.mjs`.
