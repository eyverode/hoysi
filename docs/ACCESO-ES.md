# PIN, equipos y redes

[English](ACCESO.md)

Cada persona entra con un PIN de 6 cifras. Con la tienda unida a Google, un servicio pequeño ([`nube/acceso`](../nube/acceso)) comprueba el PIN, aprueba equipos, anota las entradas y guarda la clave del lector de pagos fuera de los celulares.

## Cómo funciona
| Qué pasa | Qué hace la app |
|---|---|
| Entrar | Pide el PIN y anota persona, equipo, red (IP), hora y si acertó |
| 2 minutos sin tocar la app | Pide el PIN otra vez. La cuenta a medias sigue ahí |
| 5 PIN malos seguidos | Espera 30 segundos; se duplica en cada tanda, hasta 15 minutos |
| Equipo nuevo | No entra ni con el PIN correcto hasta que quien administra lo apruebe |
| Red nueva | Se puede vender, pero no ver los pagos hasta que la apruebe |
| Sin internet | Se entra con el PIN ya usado en ese equipo; la entrada se anota al volver la red |

La sesión dura como mucho 12 horas.

## Lo que hace quien administra
En **Ajustes → Equipo**:
- **Cambiar PIN**, persona por persona. El anterior deja de servir y se cierran sus sesiones.
- **Accesos:** aprobar o bloquear equipos, aprobar o quitar redes, ver las últimas entradas y **Cerrar todas las sesiones**.
- **Ver pagos desde cualquier red:** para un celular con datos móviles, que cambia de red a cada rato.

¿Se filtró un PIN? Mire en **Últimas entradas** quién, dónde y cuándo; cambie ese PIN y bloquee el equipo que no conozca. Al quitar a alguien que conocía el PIN de otra persona, cambie también ese.

## Si olvida el PIN
- **Quien vende:** quien administra le pone otro.
- **Quien administra:** entra con Google y escribe el código de recuperación, que se muestra una sola vez al crear el PIN. Sin el código puede cambiarlo a las 24 horas; se cancela si alguien entra antes con el PIN actual. Google solo no basta, porque su cuenta suele quedar abierta en el mostrador.

## Datos personales
El registro guarda nombre, equipo, IP y hora. Se borra a los 90 días y solo lo ve quien administra. La pantalla de entrada lo avisa; dígaselo también a su equipo.

## Límites
- El PIN separa turnos; no cifra el equipo. Ponga también bloqueo de pantalla.
- **Bloquear un equipo** cierra la app en él y le corta los pagos. Los datos de la tienda en la nube los abre la cuenta de Google: para quitarle también eso a un invitado, use **Quitar**. En el mostrador, cierre la sesión de Google.
- Un equipo se reconoce por una clave guardada en el navegador. Borrar los datos del navegador lo vuelve nuevo; copiarlos a otro lo hace pasar por el mismo.
- Los pagos que un equipo aprobado ya vio pueden quedar en su memoria hasta cerrar la app, y los cobrados quedan en la venta.
- Un PIN cambiado sigue sirviendo en un equipo sin internet hasta que se conecte. Quien tenga ese equipo desbloqueado y conocimientos técnicos podría averiguarlo probando: cambie el PIN si se pierde un equipo.
- Sin cuenta de Google, el PIN vive solo en ese equipo: no hay registro, aprobación ni pagos.

## Publicar su propio servicio
Es un Worker de Cloudflare con un Durable Object por tienda. Cabe en el plan gratuito, que admite 100.000 peticiones al día entre todas las tiendas.

1. En `nube/acceso/wrangler.toml` ponga su proyecto de Firebase en `PROYECTO` y sus direcciones en `ORIGEN`.
2. `cd nube/acceso` y `npx wrangler deploy`.
3. Ponga la dirección que da en `acceso`, dentro de `app/firebase.js`, y en `connect-src`, dentro de `app/app.html`.

Orden: primero el servicio, después las reglas de Firestore y al final la app. Sin `acceso`, la app funciona con un PIN por equipo y sin lector de pagos.

`node --test` prueba el servicio; `node scripts/prueba-acceso.mjs` y `prueba-acceso2.mjs`, la app entera con él.
