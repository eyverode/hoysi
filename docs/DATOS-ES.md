# Contrato de datos

[English](DATOS.md)

La copia de seguridad es este JSON con todos los meses. Dónde queda en el equipo está en [En el equipo](#en-el-equipo). Dinero en pesos enteros, fechas en milisegundos.

```text
{ v: 1,
  tienda:    { nombre, nit, direccion, telefono, papel: 58|80 },
  productos: [{ id, nombre, codigo, precio, iva: 0|5|19, stock: entero|null, minimo, foto? }],
  clientes:  [{ id, nombre, telefono }],
  ventas:    [{ n, fecha, total, vuelto, clienteId|null, anulada,
                vendedor: { id, nombre }|null,
                items: [{ id, nombre, precio, iva, cant }],
                pago: { efectivo, tarjeta, transferencia, fiado },
                piezas?: { entra, sale }, anuladaEn?,
                aviso?: { id, banco, quien, monto, fecha } }],
  abonos:    [{ clienteId, valor, fecha, metodo?, vendedor? }],
  caja?:     [{ tipo: 'conteo'|'entra'|'sale', fecha, valor, motivo, quien, piezas?, esperado? }] }
```

- `vendedor` es opcional: las copias anteriores a las cuentas no lo traen y siguen siendo válidas.
- Lo marcado con `?` falta en copias anteriores, que siguen siendo válidas.
- `piezas` cuenta billetes y monedas: `{ '20000': 2, '1000b': 1 }`. `1000b` es el billete de mil; `1000`, la moneda.
- `foto` es la clave de la imagen en el catálogo o un JPEG de 200 px en `data:` (hasta 100 propias).
- `aviso` es la transferencia del correo con la que se cobró; una misma no paga dos ventas.
- `items` es una foto del producto al vender: cambiar un precio no altera ventas pasadas.
- `pago.efectivo` ya descuenta el vuelto; la suma de `pago` es `total`.
- Saldo de un cliente = fiado de sus ventas no anuladas − sus abonos.
- IVA incluido = `bruto − bruto / (1 + tasa/100)`, redondeado por tasa.
- Cada venta, abono, movimiento de caja, compra y pago tiene `id`. A lo guardado antes se le pone al abrir.
- Si el JSON guardado no pasa `validarCopia`, se aparta en `checkout-danada-<fecha>` (o en IndexedDB si no hay espacio) y se puede descargar desde Ajustes. Con la nube, se vuelve a traer y se junta. Si no hay dónde apartarlo, no se escribe nada encima.
- `avisos.lector` solo es `true`: la clave y la dirección del lector están en el [servicio de accesos](ACCESO-ES.md).

## En el equipo
- `localStorage`, clave `checkout`: todo menos lo de meses ya cerrados, más `base` (resumen de lo último sincronizado). Se escribe en el momento.
- IndexedDB `checkout`, almacén `meses`: ventas, abonos, compras y pagos de meses anteriores al pasado, un registro `<generación>/AAAA-MM`.
- `checkout-archivo` = `{ gen, meses, sig? }`: qué generación y qué meses valen.
- Un registro viejo solo sale de `localStorage` cuando ya se leyó de vuelta de IndexedDB. Cambiar la tienda entera (restaurar, traer otra) escribe una generación nueva y pasa a ella con una sola escritura de `checkout`.
- Al abrir se lee todo a memoria. Si el historial no se puede leer, se avisa y no se escribe nada.

## Cuentas

Clave aparte `checkout-cuenta`, para que la copia de seguridad nunca la lleve. La sesión abierta es el `id` de la persona en `checkout-sesion`, y vale mientras `checkout-actividad` tenga menos de 2 minutos.

```text
{ v: 1,
  usuarios: [{ id, nombre, rol: 'dueno'|'vendedor', google: uid }],
  recuperacion: { sal, vueltas, hash },
  fallos, bloqueo }
```

- `hash` = PBKDF2-SHA256 de 256 bits con 600.000 vueltas y sal de 16 bytes.
- El código de recuperación se usa una vez: al usarlo se genera otro.
- Restaurar una copia no cambia las cuentas.
- Los PIN van aparte, en `checkout-pines` = `{ id: { sal, vueltas, hash } }`: son de cada equipo y no suben a la nube. Con Google manda el PIN del servicio y este sirve para entrar sin internet.
- `clave` (la contraseña de la 1.x) se pide por última vez para crear el PIN y se borra.
- `google` lo tiene quien entra con su propia cuenta. Con él, `recuperacion` no se usa: el código lo guarda el servicio.

## Nube

Clave `checkout-nube`, solo si la tienda está unida a Google: `{ uid, correo, version, pendiente }` (`nid` cuando el negocio no es el primero del dueño). `version` es la hora de Firestore de lo último que este equipo subió o trajo; `pendiente`, los cambios sin subir.

En Firestore (todo en JSON comprimido con gzip):
- `negocios/{nid}` = `{ v: 2, datos }`, con `datos` = `{ reciente, cuenta, meses: { 'AAAA-MM': { h, t } }, marcas }`. `reciente` es la tienda sin los meses cerrados; `meses`, el índice con la huella y la versión de cada uno; `marcas` reconoce una subida cuya respuesta se perdió.
- `negocios/{nid}/meses/{AAAA-MM}` = `{ v: 1, datos }`: ventas, abonos, compras y pagos de ese mes.

Cada documento solo se escribe si su versión sigue siendo la vigente. Primero los meses y al final el principal. Solo se bajan los meses que cambiaron o que faltan.

El formato viejo (`v: 1`, `{ db, cuenta }`) se lee y pasa solo al nuevo. La app 1.1.1 no puede abrir una tienda `v: 2`: muestra un error, y las reglas no la dejan escribir `v: 1` encima. Hay que publicar las reglas antes que la app.

Cómo se juntan los cambios: [Google y la nube](GOOGLE-ES.md#cómo-se-sincroniza).

`negocios/{nid}/avisos/hoy` ya no se usa: las transferencias las entrega el servicio de accesos. Las reglas solo dejan borrar lo que quedó de la 1.x.

`catalogo/{codigo}_{uid}` = `{ codigo, nombre, foto, quien, uid }`: un producto compartido. Lo lee cualquiera con cuenta y lo cambia solo quien lo creó.

## Otras claves del equipo
- `checkout-llave`: con qué reconoce el servicio a este equipo. `checkout-pase`: la sesión abierta en él. `checkout-entradas`: entradas sin internet por registrar.
- `checkout-abiertas`: cuentas sin cobrar.
- `checkout-compartir`: productos por publicar cuando haya internet.
- `checkout-camara`: la cámara elegida.
- `checkout-equipo` e `checkout-intento`: quién es este equipo y la subida en curso.
- `checkout-copia` y `checkout-copia-luego`: cuándo se descargó la última copia y hasta cuándo no recordar.

## Catálogo
`app/catalogo/latam.tsv`: código, nombre, marca, cantidad y foto, separados por tabulación. Se descarga una vez y queda para usar sin internet.
