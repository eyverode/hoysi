<div align="center">
  <img src="app/icono.svg" alt="Hoysí" width="96">
  <h1>Hoysí</h1>
  <p><strong>La caja de la tienda que sí fía.</strong></p>
  <p>Venda, fíe y cuadre la caja desde el celular que ya hay en la tienda, sin internet y sin mensualidad. Antes se llamaba Checkout.</p>

  <p>
    <img src="https://img.shields.io/badge/PWA-offline-1b2cff?style=flat-square" alt="PWA, offline">
    <img src="https://img.shields.io/badge/dependencies-none-333?style=flat-square" alt="No dependencies">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-333?style=flat-square" alt="License: MIT"></a>
  </p>

  <p>
    <a href="https://hoysipro.web.app/">Abrir Hoysí</a> ·
    <a href="https://hoysipro.web.app/demo">Probar la demostración</a> ·
    <a href="#funciones">Funciones</a> ·
    <a href="#instalación">Instalación</a> ·
    <a href="#uso">Uso</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · Español · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Hoysí" width="100%">
</p>

## Por qué Hoysí

Las tiendas de barrio de toda Latinoamérica fían y lo anotan en un cuaderno. Sumar quién debe qué lleva su rato, y una transferencia se da por buena con una captura. Hoysí hace las dos cuentas y dice si la plata llegó.

| | Hoysí | El cuaderno | Una caja registradora |
| --- | --- | --- | --- |
| Dice cuánto debe cada cliente y cuánto lleva pagado | **Sí** | Si usted lo suma | No |
| Dice si la transferencia llegó | **Sí, si su banco avisa por correo** | No | No |
| Dice qué billetes devolver | **Sí** | No | Solo el valor |
| Funciona sin internet | Sí, tras la primera visita | **Sí** | Sí |
| Hace factura electrónica | No | No | Algunos modelos |
| No necesita celular ni luz | No | **Sí** | No |
| Costo mensual | **$0** | $0 | Según la marca |

<sub>Compara lo que hace cada cosa, no productos concretos.</sub>

## Contenido

- [Por qué Hoysí](#por-qué-hoysí)
- [Funciones](#funciones)
- [Demo](#demo)
- [Capturas](#capturas)
- [Entrada](#entrada)
- [Instalación](#instalación)
- [Uso](#uso)
- [Compilar desde el código](#compilar-desde-el-código)
- [Marca](#marca)
- [Notas](#notas)
- [Contribuir](#contribuir)
- [Licencia](#licencia)
- [Agradecimientos](#agradecimientos)
- [Historial de estrellas](#historial-de-estrellas)

## Funciones

**Para quien lleva la tienda**
- **Hoy:** ventas por forma de pago en una tira de cierre, los últimos 7 días, el IVA del mes, la ganancia y lo que se está acabando.
- **Productos:** precio con IVA incluido, código de barras, foto, costo, existencias y aviso de que queda poco. También por peso.
- **Catálogo:** 51.950 productos de Latinoamérica ya registrados con su código. Usted solo pone el precio.
- **Caja:** conteo inicial, entradas y salidas de efectivo, y la diferencia al cerrar, billete a billete y moneda a moneda.
- **Equipo:** cada persona entra con un PIN de 6 cifras, que se vuelve a pedir a los 2 minutos sin uso, y cada venta guarda quién la hizo.
- **Accesos:** con Google, vea cada entrada con su equipo, red y hora, apruebe equipos nuevos y bloquéelos. [Cómo funciona](docs/ACCESO.md).
- **Registros:** las ventas se anulan, nunca se borran. Exportar a CSV, copia completa y restaurar.

**Para quien vende**
- **Vender:** con la cámara, un lector de códigos USB o Bluetooth, o buscando. Puede tener varias cuentas abiertas a la vez.
- **Cobrar:** efectivo, tarjeta, transferencia, fiado o mixto. Toque los billetes que recibió y le dice cuáles devolver.
- **Transferencias:** el aviso que el banco manda al correo del dueño aparece en el mostrador con valor, banco, quién envía y número. El mismo comprobante no paga dos ventas. [Configurarlo](docs/PAGOS.md).
- **Recibos:** impresoras térmicas Bluetooth de 58 y 80 mm, impresión del sistema, PDF y WhatsApp.
- **Fiado:** saldo, abonos, la fecha prometida y un recordatorio por WhatsApp. La *í* junto a cada cliente se llena con lo que ha pagado.

## Demo

https://github.com/user-attachments/assets/99f608a5-e7f5-4a3b-8430-c17192a2a147

<sub>26 segundos, en inglés. Empieza sin sonido: actívalo. También en [la web](https://eyver.top/hoysi/#film).</sub>

## Capturas

<table>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/fiado-escritorio.webp" alt="El fiado: la í se llena con lo que cada uno ha pagado" width="100%"><br>El fiado: la í se llena con lo que cada uno ha pagado</td>
    <td width="50%" valign="top"><img src="app/portada/inicio-escritorio.webp" alt="El resumen del día con su tira de cierre" width="100%"><br>El resumen del día con su tira de cierre</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/vender-escritorio.webp" alt="Vender, con la cuenta a la derecha" width="100%"><br>Vender, con la cuenta a la derecha</td>
    <td width="50%" valign="top"><img src="app/portada/caja-escritorio-oscuro.webp" alt="La caja en modo oscuro" width="100%"><br>La caja en modo oscuro</td>
  </tr>
</table>

<p align="center">
  <img src="app/portada/vender-movil.webp" alt="Vender, con la cuenta a la derecha" width="32%">
  <img src="app/portada/fiado-movil.webp" alt="El fiado: la í se llena con lo que cada uno ha pagado" width="32%">
  <img src="app/portada/recibo-movil.webp" alt="Recibo listo para imprimir o enviar" width="32%">
</p>

## Entrada

- **Con Google:** el dueño crea la tienda y la abre en cualquier equipo. Quienes venden entran con su propia cuenta y una invitación que sirve una vez y vence en un día. Para su propia copia, [configure Firebase](docs/GOOGLE.md).
- **Sin cuenta:** la tienda queda en el equipo y da un código de recuperación que se muestra una vez. El dueño agrega y quita vendedores, que no pueden anular ventas, cambiar precios ni abrir los ajustes.
- **Los PIN** se guardan con PBKDF2-SHA256 (600.000 vueltas, una sal cada uno), nunca en claro ni en las copias. Cinco errores abren una espera que se duplica. Separan turnos; no cifran el equipo, así que póngale bloqueo de pantalla.

## Instalación

<details open>
<summary><b>En el celular</b></summary>

1. Abra [hoysipro.web.app](https://hoysipro.web.app/) en Chrome o Safari.
2. Elija **Agregar a la pantalla de inicio** en el menú del navegador. Desde entonces abre como cualquier app, también sin internet.

</details>

<details>
<summary><b>En el computador</b></summary>

Abra la misma dirección en Chrome o Edge y pulse el icono de instalar de la barra de direcciones. Un lector USB funciona sin configurar nada.

</details>

## Uso

| Para… | Haga esto |
| --- | --- |
| **Vender** | **Vender**, toque o escanee los productos y luego **Cobrar**. |
| **Fiar** | Al cobrar, elija **Fiado** y el cliente. |
| **Recibir un abono** | **Fiado**, abra el cliente y anote lo que paga. |
| **Comprobar una transferencia** | Al cobrar, elija **Transferencia** y toque el pago que coincide. |
| **Cerrar el día** | **Caja**, cuente billetes y monedas y compare. |
| **Mirar antes de empezar** | Abra la [demostración](https://hoysipro.web.app/demo). No pide cuenta ni guarda nada. |

La app está en español: esos son los nombres que verá. La [guía](docs/GUIA.md) explica lo demás.

## Compilar desde el código

No hay que compilar nada. Con [Python 3](https://www.python.org) abre en `http://127.0.0.1:8080`; en Windows, `start.bat` hace lo mismo.

```sh
git clone https://github.com/eyverode/hoysi.git
cd hoysi
python scripts/servir.py
```

Las pruebas necesitan Node.js 22 o posterior, Chrome y, para las imágenes, ffmpeg. En [Contribuir](CONTRIBUTING.md) están las demás.

```sh
node --test                  # money, tabs, stock and payments
node scripts/prueba.mjs      # the real app in Chrome
node scripts/capturas.mjs    # draws every image on this page again
```

<details>
<summary><b>Cómo está hecha</b></summary>

- **App:** HTML, CSS y módulos de JavaScript, sin framework ni paquetes.
- **Datos:** `localStorage` e IndexedDB en el equipo ([contrato de datos](docs/DATOS.md)).
- **Nube, opcional:** Firebase Authentication y Firestore, más un pequeño [servicio de acceso](docs/ACCESO.md) en Cloudflare Workers.
- **Aparatos:** BarcodeDetector o zxing-wasm para la cámara, Web Bluetooth (ESC/POS) para la impresora y Web Share para el PDF.

</details>

## Marca

En tiendas de toda Latinoamérica cuelga un letrero: *Hoy no fío, mañana sí*. Quite lo de la mitad y queda el nombre: *Hoysí*.

- **Símbolo:** la *í* del nombre, una persona con su cuenta adentro. Llena hasta arriba, está a paz y salvo. [Archivos en SVG](marca).
- **Color:** un azul de borde a borde, `#1B2CFF`, con blanco encima; azul claro `#D3D8FF` para lo que se cuenta. De noche, azul marino.
- **Letra:** Dela Gothic One para nombres y cifras, Atkinson Hyperlegible Next para lo demás. Las dos viajan con la app.

## Notas

- La app está solo en español, con pesos e IVA de Colombia. La web está en español e inglés.
- El recibo **no** es factura electrónica de la DIAN.
- Imprimir por Bluetooth necesita Chrome en Android o en computador y una impresora Bluetooth de bajo consumo. Safari no lo permite.
- El aviso de una transferencia ayuda, pero no es prueba de pago. Ante la duda, mire la cuenta del banco.
- Sin probar todavía con impresora, lector, correos del banco ni teléfono reales, ni en Safari ni Firefox.
- Las fotos de productos son de las tiendas de donde vienen, así que no están en este repositorio. Sin ellas, la app muestra un dibujo de cada tipo de producto.

## Contribuir

Las ideas y los arreglos son bienvenidos. [Contribuir](CONTRIBUTING.md) explica cómo, y la [política de seguridad](SECURITY.md), cómo avisar en privado de una vulnerabilidad.

## Licencia

El código tiene licencia [MIT](LICENSE). El catálogo, `app/catalogo/latam.tsv`, es una base derivada con [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).

## Agradecimientos

- [Dela Gothic One](app/fuentes/OFL-DelaGothicOne.txt) y [Atkinson Hyperlegible Next](app/fuentes/OFL-Atkinson.txt) son letras abiertas (SIL OFL).
- El lector de códigos es zxing-wasm ([MIT](app/zxing/LICENSE-zxing-wasm.txt)) sobre zxing-cpp ([Apache 2.0](app/zxing/LICENSE-zxing-cpp.txt)).
- Datos del catálogo: [Open Food Facts](https://world.openfoodfacts.org), Open Beauty Facts y Open Products Facts. [El origen de cada foto](docs/fotos-tiendas.tsv) está anotado, por si hay que retirar alguna.
- Música de la película: «No Frills Cumbia», de [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recortada y mezclada con voz y efectos. Narración hecha con ElevenLabs.

## Historial de estrellas

<a href="https://www.star-history.com/?repos=eyverode%2Fhoysi&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
 </picture>
</a>
