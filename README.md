<div align="center">
  <img src="app/icono.svg" alt="Hoysí" width="96">
  <h1>Hoysí</h1>
  <p><strong>The till for shops that do give credit.</strong></p>
  <p>Sell, keep customer tabs and balance the till from the phone the shop already has, with no internet and no monthly fee. Formerly Checkout.</p>

  <p>
    <img src="https://img.shields.io/badge/PWA-offline-1b2cff?style=flat-square" alt="PWA, offline">
    <img src="https://img.shields.io/badge/dependencies-none-333?style=flat-square" alt="No dependencies">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-333?style=flat-square" alt="License: MIT"></a>
  </p>

  <p>
    <a href="https://hoysipro.web.app/">Open Hoysí</a> ·
    <a href="https://hoysipro.web.app/demo">Try the demo</a> ·
    <a href="#features">Features</a> ·
    <a href="#installation">Installation</a> ·
    <a href="#usage">Usage</a>
  </p>

  <p><sub>English · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Hoysí" width="100%">
</p>

## Why Hoysí

Corner shops all over Latin America sell on credit and keep it in a notebook. Adding up who owes what takes a while, and a transfer is taken on trust from a screenshot. Hoysí does both sums and says whether the money arrived.

| | Hoysí | The notebook | A cash register |
| --- | --- | --- | --- |
| Says what each customer owes and how much they have paid | **Yes** | If you add it up | No |
| Says whether a transfer arrived | **Yes, if your bank emails its alerts** | No | No |
| Says which notes to hand back | **Yes** | No | Only the amount |
| Works with no internet | Yes, after the first visit | **Yes** | Yes |
| Issues electronic invoices | No | No | Some models |
| Needs no phone and no power | No | **Yes** | No |
| Monthly cost | **$0** | $0 | Depends on the brand |

<sub>A comparison of what each thing does, not of particular products.</sub>

## Table of contents

- [Why Hoysí](#why-hoysí)
- [Features](#features)
- [Demo](#demo)
- [Screenshots](#screenshots)
- [Sign-in](#sign-in)
- [Installation](#installation)
- [Usage](#usage)
- [Building from source](#building-from-source)
- [Brand](#brand)
- [Notes](#notes)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgements](#acknowledgements)
- [Star History](#star-history)

## Features

**For whoever runs the shop**
- **Today:** sales by payment method on a closing receipt, the last 7 days, the month's VAT, profit and what is running out.
- **Products:** price with VAT included, barcode, photo, cost, stock and a low-stock warning. Also by weight.
- **Catalog:** 51,950 Latin American products already there with their barcode. You only set the price.
- **Till:** opening count, cash in and out, and the difference at closing, note by note and coin by coin.
- **Team:** each person signs in with a 6-digit PIN, asked again after 2 minutes without use, and every sale records who made it.
- **Access:** with Google, see every sign-in with its device, network and time, approve new devices and block them. [How it works](docs/ACCESO.md).
- **Records:** sales are voided, never deleted. Export to CSV, full backup and restore.

**For whoever sells**
- **Sell:** with the camera, a USB or Bluetooth barcode scanner, or by searching. Several bills can stay open at once.
- **Charge:** cash, card, transfer, credit or a mix. Tap the notes you were given and it says which ones to hand back.
- **Transfers:** the alert the bank emails to the owner shows up at the counter with amount, bank, payer and reference. The same receipt cannot pay for two sales. [Setup](docs/PAGOS.md).
- **Receipts:** 58 and 80 mm Bluetooth thermal printers, system print, PDF and WhatsApp.
- **Credit:** balance, part payments, the promised date and a WhatsApp reminder. The *í* next to each customer fills up with what they have paid.

## Demo

https://github.com/user-attachments/assets/99f608a5-e7f5-4a3b-8430-c17192a2a147

<sub>26 seconds, in English. It starts muted: turn the sound on. Also on [the website](https://eyver.top/hoysi/#film).</sub>

## Screenshots

<table>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/fiado-escritorio.webp" alt="Customer tabs: the í fills up with what each one has paid" width="100%"><br>Customer tabs: the í fills up with what each one has paid</td>
    <td width="50%" valign="top"><img src="app/portada/inicio-escritorio.webp" alt="The day's summary with its closing receipt" width="100%"><br>The day's summary with its closing receipt</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/vender-escritorio.webp" alt="Selling, with the bill on the right" width="100%"><br>Selling, with the bill on the right</td>
    <td width="50%" valign="top"><img src="app/portada/caja-escritorio-oscuro.webp" alt="The till in dark mode" width="100%"><br>The till in dark mode</td>
  </tr>
</table>

<p align="center">
  <img src="app/portada/vender-movil.webp" alt="Selling, with the bill on the right" width="32%">
  <img src="app/portada/fiado-movil.webp" alt="Customer tabs: the í fills up with what each one has paid" width="32%">
  <img src="app/portada/recibo-movil.webp" alt="Receipt ready to print or send" width="32%">
</p>

## Sign-in

- **With Google:** the owner creates the shop and opens it on any device. Sellers join with their own account and an invitation that works once and expires after a day. For your own copy, [set up Firebase](docs/GOOGLE.md).
- **Without an account:** the shop stays on the device and gives a one-time recovery code. The owner adds and removes sellers, who cannot void sales, change prices or open settings.
- **The PINs** are stored as PBKDF2-SHA256 (600,000 rounds, one salt each), never in plain text and never in backups. Five wrong ones start a wait that doubles. They separate shifts; they do not encrypt the device, so keep a screen lock on it.

## Installation

<details open>
<summary><b>On a phone</b></summary>

1. Open [hoysipro.web.app](https://hoysipro.web.app/) in Chrome or Safari.
2. Choose **Add to Home screen** in the browser menu. From then on it opens like any other app, also with no internet.

</details>

<details>
<summary><b>On a computer</b></summary>

Open the same address in Chrome or Edge and press the install icon in the address bar. A USB scanner works without setting anything up.

</details>

## Usage

| To… | Do this |
| --- | --- |
| **Sell** | **Vender**, tap or scan the products, and then **Cobrar**. |
| **Give credit** | When charging, choose **Fiado** and the customer. |
| **Take a part payment** | **Fiado**, open the customer and record what they pay. |
| **Check a transfer** | When charging, choose **Transferencia** and tap the payment that matches. |
| **Close the day** | **Caja**, count notes and coins and compare. |
| **Look around first** | Open the [demo](https://hoysipro.web.app/demo). It needs no account and saves nothing. |

The app is in Spanish, so the names above are the ones you will see. The [guide](docs/GUIA.md) covers everything else.

## Building from source

There is no build step. With [Python 3](https://www.python.org) it opens at `http://127.0.0.1:8080`; on Windows, `start.bat` does the same.

```sh
git clone https://github.com/eyverode/hoysi.git
cd hoysi
python scripts/servir.py
```

The checks need Node.js 22 or newer, Chrome and, for the images, ffmpeg. [Contributing](CONTRIBUTING.md) lists the rest.

```sh
node --test                  # money, tabs, stock and payments
node scripts/prueba.mjs      # the real app in Chrome
node scripts/capturas.mjs    # draws every image on this page again
```

<details>
<summary><b>How it is made</b></summary>

- **App:** HTML, CSS and JavaScript modules, with no framework and no packages.
- **Data:** `localStorage` and IndexedDB on the device ([data contract](docs/DATOS.md)).
- **Cloud, optional:** Firebase Authentication and Firestore, plus a small [access service](docs/ACCESO.md) on Cloudflare Workers.
- **Devices:** BarcodeDetector or zxing-wasm for the camera, Web Bluetooth (ESC/POS) for the printer and Web Share for the PDF.

</details>

## Brand

Shops all over Latin America hang a sign that says *Hoy no fío, mañana sí*: “no credit today, tomorrow yes”. Take out the middle and the name is left: *Hoysí*, “today, yes”.

- **Symbol:** the *í* of the name, a person with their tab inside. Full to the top, they are all paid up. [Files in SVG](marca).
- **Colour:** one blue from edge to edge, `#1B2CFF`, with white on it; pale blue `#D3D8FF` for what is counted. Dark mode is a deep navy.
- **Type:** Dela Gothic One for names and figures, Atkinson Hyperlegible Next for everything else. Both travel with the app.

## Notes

- The app is only in Spanish, with Colombian pesos and VAT rates. The website is in Spanish and English.
- The receipt is **not** a DIAN electronic invoice.
- Bluetooth printing needs Chrome on Android or a computer and a Bluetooth Low Energy printer. Safari does not allow it.
- A transfer alert is a help, not proof of payment. When in doubt, check the bank account.
- Not tested yet with a real printer, a real scanner, real bank emails or a physical phone, nor in Safari or Firefox.
- Product photos belong to the shops they come from, so they are not in this repository. Without them, the app shows a drawing of each type of product.

## Contributing

Ideas and fixes are welcome. [Contributing](CONTRIBUTING.md) explains how, and the [security policy](SECURITY.md) how to report a vulnerability in private.

## License

The code is under the [MIT](LICENSE) license. The catalog, `app/catalogo/latam.tsv`, is a derived database under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).

## Acknowledgements

- [Dela Gothic One](app/fuentes/OFL-DelaGothicOne.txt) and [Atkinson Hyperlegible Next](app/fuentes/OFL-Atkinson.txt) are open fonts (SIL OFL).
- The barcode reader is zxing-wasm ([MIT](app/zxing/LICENSE-zxing-wasm.txt)) over zxing-cpp ([Apache 2.0](app/zxing/LICENSE-zxing-cpp.txt)).
- Catalog data: [Open Food Facts](https://world.openfoodfacts.org), Open Beauty Facts and Open Products Facts. [The source of each photo](docs/fotos-tiendas.tsv) is recorded, so any of them can be taken down.
- Film music: “No Frills Cumbia” by [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), shortened and mixed with voice and sound effects. Narration made with ElevenLabs.

## Star History

<a href="https://www.star-history.com/?repos=eyverode%2Fhoysi&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
 </picture>
</a>
