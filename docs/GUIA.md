# Hoysí guide

[Español](GUIA-ES.md)

## First day
0. **Create the store:** tap **Continue with Google** and name it. Without Google: store name and your name. Then create your 6-digit PIN. Keep the recovery code somewhere off the device: it is not shown again.
1. **Settings** (in the circle with your initial): name, tax ID, address, phone and paper width (58 or 80 mm).
2. **Products → New:** name, barcode (optional), price **with VAT included**, VAT rate (0, 5 or 19%), stock (empty = not tracked) and low-stock alert.
3. **Credit → Customer** for people who buy on credit.

## Shifts
| | Admin | Seller |
|---|---|---|
| Charge, sell on credit, take payments, see receipts | Yes | Yes |
| Day summary | Whole store | Own sales only |
| Create and edit products, void, export | Yes | No |
| Settings, team and backups | Yes | No |

- **Add someone:** Settings → Team → Add person, with their PIN. At the end of the shift, each person signs out from their initial.
- **Lock:** after 2 minutes without touching the app it asks for the PIN; the bill in progress is still there.
- **Forgotten PIN:** the admin uses "Olvidé mi PIN" with the recovery code. For a seller, the admin changes it in Settings → Team → Cambiar PIN.
- **Devices, networks and sign-ins:** [ACCESO.md](ACCESO.md).
- **Without a PIN, code or Google account there is no way in** from the app. The data stays in the browser, and the backup can be restored into a new store.
- The PIN separates shifts; it does not encrypt the device. Someone skilled with the device unlocked can read the data.

## Selling
- Tap the product, search it by name or scan its barcode. A USB or Bluetooth scanner works wherever the focus is, in **Sell** and in **Products**.
- The best sellers of the last 30 days come first (the order stays put during the day), and each key shows how much of it is on the bill.
- **Scan** opens the camera. The first time, the browser asks for permission; then pick which one to use in **Camera** and it is remembered on that device. The same code is only added again after it leaves the frame for 1.5 s.
- An unknown code is looked up in the catalog. If it is there, only the price is missing; if other stores registered it, you pick the right one or create your own.
- **Quantity:** tap the number and type it. **Charge an amount** adds something that is not in the inventory.
- **By weight:** ordered in grams, pounds (500 g), kilos or money ("$2,000 of cheese").
- Short stock raises a warning; you can sell anyway and it shows up in **Today** to be checked.
- **Several tabs:** the **+** at the top opens another without losing the current one. They survive a reload and follow today's prices.
- **Charge:** pick the payment method; **Mixed** splits the total across several. For cash, tap each note or coin you receive and the app suggests which ones to give as change. Credit needs a customer, which can be created right there.

## Customer tabs
The customer's card records the promised payment date: overdue ones come first. The WhatsApp reminder carries the balance, the date and the store's Bre-B key (Settings → Store).

## Inventory and profit
- **Products → incoming goods:** product, quantity, total cost, supplier and whether it was paid from the drawer. Adds stock and averages the cost.
- With costs entered, the admin sees today's and the month's profit in **Today**. Sellers never see costs.
- **Archiving** a product removes it from Sell and search, not from reports.

## Catalog
It ships 51,950 Latin American products with their barcodes. It has no prices: you set them when adding a product. When creating a product that is missing, the **Share with other stores** box publishes barcode, name, photo and your name; never the price or stock. It requires signing in with Google.

## Cash drawer
**Open the drawer** asks you to count notes and coins. From then on, cash sales and payments are added and change, refunds and withdrawals are subtracted. **Count** compares what is there with what should be and records the difference. Sellers count blind: they see whether it matches only after saving.

## Instant transfers
Admin: **Settings → Instant transfers**, tick your banks and set up the owner's reader (recommended) or connect Gmail on that device. Turn on email notifications at the bank first. Steps, answers and limits in [PAGOS.md](PAGOS.md).

## Adding products by barcode
In **Products** tap **Scan** and point at the barcode. If it is new, the form opens with the code filled in and the cursor on the name; if it exists, it opens for editing. After saving, the camera stays on: move to the next one. A USB or Bluetooth scanner does not need the cursor in the search box.

## Receipt
| Button | What it does |
|---|---|
| Bluetooth | Prints straight to a BLE thermal printer (ESC/POS) |
| Print | System print dialog (any installed printer) |
| WhatsApp | On a phone it shares the PDF; on a PC it downloads it and opens the chat to attach it |
| PDF | Downloads the receipt |
| Void | Marks the sale, returns the stock and clears the debt. If there were payments, a credit balance remains |

## Closing the day
In **Today**, the receipt splits each payment method. "Cash" is what was collected in cash from sales. Payments on credit are shown separately. The opening float and expenses go in **Cash drawer**.

In **Sales** you pick the day and payment method; each row opens its invoice. **Export** downloads a CSV with weight, cost, profit, payment reference and unconfirmed sales.

## Do I have to invoice?
**Settings → "¿Debo facturar a la DIAN?"** asks a few questions about Colombian rules and points you in a direction, with the official links and the date they were checked. It is not tax advice.

## Backups
**Settings → Download backup** saves a `.json` with everything, including customer names and phones: treat it as personal data (Colombian Law 1581 of 2012). **Restore** replaces the current data after confirming.

## On the phone
Camera, Bluetooth and install only work over HTTPS or `localhost`.
- **Published:** upload the `app/` folder to a static HTTPS host that sends `/inicio`, `/vender`, `/demo` and the other routes to `app.html` (on Firebase it is already in `firebase.json`); in Chrome, menu → "Install app". After that it works offline.
- **To test over a cable:** enable USB debugging, run `start.bat` on the PC and in `chrome://inspect` → *Port forwarding* forward port 8080. On the phone open `http://localhost:8080`.

Each address keeps its own data: move between them with the backup.

## Development
| File | Contents |
|---|---|
| `app/logica.js` | Rules without DOM: sale, VAT, credit, backup, receipt, ESC/POS and PDF |
| `app/nube.js`, `app/firebase.js` | Google sign-in and cloud saving ([GOOGLE.md](GOOGLE.md)) |
| `app/caja.js` | Notes, change and drawer math, without DOM |
| `app/catalogo.js`, `app/catalogo/latam.tsv` | Catalog search. Rebuild the data with `python scripts/catalogo.py` |
| `app/correo.js` | Reads bank notices in Gmail |
| `app/acceso.js` | PIN, recovery code and lockout after failures, without DOM |
| `app/porteria.js`, `nube/acceso/` | Access service and the app talking to it ([ACCESO.md](ACCESO.md)) |
| `app/index.html`, `portada.css`, `portada.js` | Landing page |
| `app/base.css` | Colors, buttons and the receipt; used by landing and app |
| `app/app.js` | Screens, saving and devices |
| `app/demo.js` | Sample store: `/demo` enters directly, `/demo/entrar` shows sign-in, `/demo/crear` creates a store. Saves nothing |
| `app/camara.js`, `app/zxing/` | Camera and barcode reader. `zxing/` (zxing-wasm 3.1.9, unchanged) is used where the browser cannot read codes on its own |
| `app/sw.js` | Offline use. If you add a file, add it to `ARCHIVOS` |

`node --test` runs the tests, `node scripts/prueba.mjs` walks through the app in Chrome, `node scripts/prueba-camara.mjs` tests the scanner with a simulated camera, `node scripts/prueba-caja.mjs` tests catalog, accounts and drawer, `node scripts/prueba-venta.mjs` and `prueba-venta-inventario.mjs` test selling, credit, inventory and the DIAN guide, `node scripts/prueba-nube.mjs` tests Google, two devices, transfers and shared products, and `node scripts/capturas.mjs` regenerates the images. The content security policy (CSP) blocks `style` attributes: use classes.
