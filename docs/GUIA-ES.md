# Guía de Hoysí

[English](GUIA.md)

## Primer día
0. **Crea la tienda:** toca **Continuar con Google** y ponle nombre. Sin Google: nombre y tu nombre. Después crea tu PIN de 6 cifras. Guarda el código de recuperación fuera del equipo: no se vuelve a mostrar.
1. **Ajustes** (en el círculo con tu inicial): nombre, NIT, dirección, teléfono y ancho del papel (58 u 80 mm).
2. **Productos → Nuevo:** nombre, código (opcional), precio **con IVA incluido**, tasa de IVA (0, 5 o 19 %), existencias (vacío = no controlar) y aviso de mínimo.
3. **Fiado → Cliente** para quienes compran a crédito.

## Turnos
| | Administra | Vende |
|---|---|---|
| Cobrar, fiar, recibir abonos, ver recibos | Sí | Sí |
| Resumen del día | Toda la tienda | Solo sus ventas |
| Crear y cambiar productos, anular, exportar | Sí | No |
| Ajustes, equipo y copias | Sí | No |

- **Agregar a alguien:** Ajustes → Equipo → Agregar persona, con su PIN. Al terminar el turno, cada quien cierra sesión desde su inicial.
- **Bloqueo:** a los 2 minutos sin tocar la app se pide el PIN; la cuenta a medias sigue ahí.
- **PIN olvidado:** quien administra usa «Olvidé mi PIN» con el código de recuperación. A quien vende se lo cambia en Ajustes → Equipo → Cambiar PIN.
- **Equipos, redes y entradas:** [ACCESO-ES.md](ACCESO-ES.md).
- **Sin PIN, código ni cuenta de Google no hay forma de entrar** desde la app. Los datos siguen en el navegador, y la copia de seguridad se puede restaurar en una tienda nueva.
- El PIN separa turnos; no cifra el equipo. Alguien con conocimientos y el equipo desbloqueado puede leer los datos.

## Vender
- Toca el producto, búscalo por nombre o lee su código. Un lector USB o Bluetooth funciona esté donde esté el cursor, en **Vender** y en **Productos**.
- Primero aparece lo más vendido de los últimos 30 días (el orden no cambia durante el día) y cada tecla dice cuánto lleva la cuenta.
- **Escanear** abre la cámara. La primera vez el navegador pide permiso; después eliges cuál usar en **Cámara** y queda recordada en ese equipo. El mismo código solo se suma de nuevo si se retira 1,5 s.
- Un código desconocido se busca en el catálogo. Si está, solo falta el precio; si otras tiendas lo registraron, eliges cuál es o creas el tuyo.
- **Cantidad:** toca el número y escríbela. **Cobrar un valor** suma algo que no está en el inventario («Varios»).
- **Por peso:** se pide en gramos, libras (500 g), kilos o plata («$2.000 de queso»).
- Si no alcanzan las existencias, avisa; se puede vender igual y aparece en **Hoy → Existencias por revisar**.
- **Varias cuentas:** el **+** de arriba abre otra sin perder la actual. Siguen ahí al recargar y toman el precio de hoy.
- **Cobrar:** elige la forma de pago; **Mixto** reparte el total entre varias. En efectivo, toca cada billete o moneda que recibes y la app sugiere con cuáles dar el vuelto. Para fiar hay que elegir cliente, o crearlo ahí mismo.

## Fiado
En la ficha del cliente se anota **Promete pagar el**: los vencidos salen primero. **Recordar por WhatsApp** abre un mensaje con el saldo, la fecha y la llave Bre-B de la tienda (Ajustes → Tienda).

## Inventario y ganancia
- **Productos → Entra mercancía:** producto, cantidad, costo total, proveedor y si se pagó de la caja. Suma existencias y promedia el costo.
- Con el costo anotado, quien administra ve la ganancia de hoy y del mes en **Hoy**. Quien vende no ve costos.
- **Archivar** un producto lo saca de Vender y del buscador, sin borrarlo de los reportes.

## Catálogo
Trae 51.950 productos de Latinoamérica con su código. No trae precios: los pones al agregarlo. Al crear un producto que no está, la casilla **Compartir con otras tiendas** publica código, nombre, foto y tu nombre; nunca el precio ni las existencias. Pide haber entrado con Google.

## Caja
**Abrir la caja** pide contar billetes y monedas. Desde ahí se suman las ventas y abonos en efectivo y se restan vueltos, devoluciones y salidas. **Contar** compara lo que hay con lo que debería haber y guarda la diferencia. Quien vende cuenta a ciegas: ve si cuadra solo después de guardar.

## Transferencias al instante
Quien administra: **Ajustes → Transferencias al instante**, marca sus bancos y configura el lector del dueño (recomendado) o conecta Gmail en ese equipo. Active antes en el banco los avisos por correo. Pasos, respuestas y límites en [PAGOS-ES.md](PAGOS-ES.md).

## Registrar productos con su código
En **Productos** toca **Escanear** y apunta al código. Si es nuevo, se abre el formulario con el código puesto y el cursor en el nombre; si ya existe, se abre para corregirlo. Al guardar, la cámara sigue encendida: pasa al siguiente. El lector USB o Bluetooth no necesita que el cursor esté en el buscador.

## Recibo
| Botón | Qué hace |
|---|---|
| Bluetooth | Imprime directo en una impresora térmica BLE (ESC/POS) |
| Imprimir | Diálogo de impresión del sistema (cualquier impresora instalada) |
| WhatsApp | En el celular comparte el PDF; en PC lo descarga y abre el chat para adjuntarlo |
| PDF | Descarga el recibo |
| Anular | Marca la venta, devuelve inventario y quita la deuda. Si ya había abonos, queda saldo a favor |

## Cierre del día
En **Hoy**, el recibo separa cada forma de pago. «Efectivo» es lo cobrado en efectivo por ventas. Los abonos se muestran aparte. La base inicial y los gastos van en **Caja**.

En **Ventas** eliges el día y la forma de pago; cada fila abre su factura. **Exportar** baja un CSV con peso, costo, ganancia, comprobante y si quedó sin confirmar.

## ¿Debo facturar?
**Ajustes → ¿Debo facturar a la DIAN?** hace unas preguntas y orienta, con los enlaces oficiales y la fecha en que se consultaron. No es asesoría tributaria.

## Copias de seguridad
**Ajustes → Descargar copia** guarda un `.json` con todo, incluidos nombres y teléfonos de clientes: guárdalo como dato personal (Ley 1581 de 2012). **Restaurar** reemplaza los datos actuales tras confirmar.

## En el celular
La cámara, el Bluetooth y la instalación solo funcionan con HTTPS o `localhost`.
- **Publicada:** sube la carpeta `app/` a un hosting estático con HTTPS que envíe `/inicio`, `/vender`, `/demo` y demás rutas a `app.html` (en Firebase ya está en `firebase.json`); en Chrome, menú → «Instalar app». Después funciona sin internet.
- **Para probar con cable:** activa la depuración USB, abre `start.bat` en el PC y en `chrome://inspect` → *Port forwarding* reenvía el puerto 8080. En el celular abre `http://localhost:8080`.

Cada dirección guarda sus propios datos: pasa de una a otra con la copia de seguridad.

## Desarrollo
| Archivo | Contenido |
|---|---|
| `app/logica.js` | Reglas sin DOM: venta, IVA, fiado, copia, recibo, ESC/POS y PDF |
| `app/nube.js`, `app/firebase.js` | Entrar con Google y guardar en la nube ([GOOGLE.md](GOOGLE.md)) |
| `app/caja.js` | Billetes, vuelto y cuentas de la caja, sin DOM |
| `app/catalogo.js`, `app/catalogo/latam.tsv` | Búsqueda en el catálogo. Los datos se rehacen con `python scripts/catalogo.py` |
| `app/correo.js` | Lee los avisos de los bancos en Gmail |
| `app/acceso.js` | PIN, código de recuperación y espera por fallos, sin DOM |
| `app/porteria.js`, `nube/acceso/` | Servicio de accesos y la app hablando con él ([ACCESO-ES.md](ACCESO-ES.md)) |
| `app/index.html`, `portada.css`, `portada.js` | Portada comercial |
| `app/base.css` | Colores, botones y el recibo; lo usan portada y app |
| `app/app.js` | Pantallas, guardado y dispositivos |
| `app/demo.js` | Tienda de ejemplo: `/demo` entra directo, `/demo/entrar` muestra el acceso, `/demo/crear` crear tienda. No guarda nada |
| `app/camara.js`, `app/zxing/` | Cámara y lector de códigos. `zxing/` (zxing-wasm 3.1.9, sin cambios) se usa donde el navegador no lee códigos por su cuenta |
| `app/sw.js` | Uso sin internet. Si agregas un archivo, súmalo a `ARCHIVOS` |

`node --test` corre las pruebas, `node scripts/prueba.mjs` recorre la app en Chrome, `node scripts/prueba-camara.mjs` prueba el escáner con una cámara simulada, `node scripts/prueba-caja.mjs` prueba catálogo, cuentas y caja, `node scripts/prueba-venta.mjs` y `prueba-venta-inventario.mjs` prueban vender, fiado, inventario y la guía de la DIAN, `node scripts/prueba-nube.mjs` prueba Google, dos equipos, transferencias y productos compartidos, y `node scripts/capturas.mjs` rehace las imágenes. La seguridad del contenido (CSP) bloquea los atributos `style`: usa clases.
