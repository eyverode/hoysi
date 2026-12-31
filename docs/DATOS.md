# Data contract

[Español](DATOS-ES.md)

The backup is this JSON with every month. Where it lives on the device is under [On the device](#on-the-device). Money in whole pesos, dates in milliseconds.

```text
{ v: 1,
  tienda:    { nombre, nit, direccion, telefono, papel: 58|80 },
  productos: [{ id, nombre, codigo, precio, iva: 0|5|19, stock: integer|null, minimo, foto? }],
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

- `vendedor` (seller) is optional: backups from before accounts existed lack it and remain valid.
- Fields marked `?` are missing in older backups, which remain valid.
- `piezas` counts notes and coins: `{ '20000': 2, '1000b': 1 }`. `1000b` is the thousand-peso note; `1000`, the coin.
- `foto` is the image key in the catalog or a 200 px JPEG as a `data:` URL (up to 100 of your own).
- `aviso` is the email transfer notice used to collect payment; one notice never pays two sales.
- `items` is a snapshot of the product at sale time: changing a price does not alter past sales.
- `pago.efectivo` already subtracts the change (`vuelto`); `pago` adds up to `total`.
- A customer's balance = credit (`fiado`) on their non-voided sales − their payments (`abonos`).
- VAT included = `gross − gross / (1 + rate/100)`, rounded per rate.
- Every sale, payment on account, cash movement, purchase and bank payment has an `id`. Older records get one when opened.
- If the saved JSON fails `validarCopia`, it is set aside in `checkout-danada-<date>` (or in IndexedDB when there is no room) and can be downloaded from Settings. With the cloud, the store is pulled again and merged. If there is nowhere to set it aside, nothing is written over it.
- `avisos.lector` is just `true`: the reader's key and address live in the [access service](ACCESO.md).

## On the device
- `localStorage`, key `checkout`: everything except closed months, plus `base` (a summary of the last sync). Written immediately.
- IndexedDB `checkout`, store `meses`: sales, payments on account, purchases and bank payments older than last month, one record per `<generation>/YYYY-MM`.
- `checkout-archivo` = `{ gen, meses, sig? }`: which generation and months are current.
- An old record only leaves `localStorage` once it has been read back from IndexedDB. Replacing the whole store (restore, pulling another one) writes a new generation and switches to it with a single write of `checkout`.
- Everything is read into memory at start. If the history cannot be read, the app says so and writes nothing.

## Accounts

A separate key, `checkout-cuenta`, so the backup never carries it. The open session is the person's `id` in `checkout-sesion`, valid while `checkout-actividad` is under 2 minutes old.

```text
{ v: 1,
  usuarios: [{ id, nombre, rol: 'dueno'|'vendedor', google: uid }],
  recuperacion: { sal, vueltas, hash },
  fallos, bloqueo }
```

- `hash` = 256-bit PBKDF2-SHA256 with 600,000 iterations and a 16-byte salt.
- The recovery code works once: using it generates a new one.
- Restoring a backup does not change the accounts.
- PINs are kept apart, in `checkout-pines` = `{ id: { sal, vueltas, hash } }`: they belong to each device and never go to the cloud. With Google the service's PIN rules and this one is for signing in offline.
- `clave` (the 1.x password) is asked one last time to create the PIN, then deleted.
- `google` is set for whoever signs in with their own account. With it, `recuperacion` is not used: the service keeps the code.

## Cloud

Key `checkout-nube`, only when the store is linked to Google: `{ uid, correo, version, pendiente }` (`nid` when the business is not the owner's first). `version` is the Firestore time of the last thing this device uploaded or pulled; `pendiente`, the changes not yet uploaded.

In Firestore (all gzip-compressed JSON):
- `negocios/{nid}` = `{ v: 2, datos }`, where `datos` = `{ reciente, cuenta, meses: { 'YYYY-MM': { h, t } }, marcas }`. `reciente` is the store without closed months; `meses`, the index with each month's fingerprint and version; `marcas` recognises an upload whose response was lost.
- `negocios/{nid}/meses/{YYYY-MM}` = `{ v: 1, datos }`: that month's sales, payments on account, purchases and bank payments.

Each document is only written if its version is still current. Months first, the main one last. Only months that changed or are missing get downloaded.

The old format (`v: 1`, `{ db, cuenta }`) is read and converted on its own. App 1.1.1 cannot open a `v: 2` store: it shows an error, and the rules do not let it write `v: 1` over it. Publish the rules before the app.

How changes are merged: [Google and the cloud](GOOGLE.md#how-it-syncs).

`negocios/{nid}/avisos/hoy` is no longer used: the access service delivers the transfers. The rules only allow deleting what 1.x left.

`catalogo/{codigo}_{uid}` = `{ codigo, nombre, foto, quien, uid }`: a shared product. Anyone with an account can read it; only its creator can change it.

## Other device keys
- `checkout-llave`: how the service recognises this device. `checkout-pase`: its open session. `checkout-entradas`: offline sign-ins waiting to be logged.
- `checkout-abiertas`: open tabs not yet charged.
- `checkout-compartir`: products waiting to be published when online.
- `checkout-camara`: the chosen camera.
- `checkout-equipo` and `checkout-intento`: which device this is and the upload in progress.
- `checkout-copia` and `checkout-copia-luego`: when the last backup was downloaded and until when not to remind.

## Catalog
`app/catalogo/latam.tsv`: barcode, name, brand, size and photo, tab-separated. It is downloaded once and kept for offline use.
