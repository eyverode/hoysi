# PINs, devices and networks

[Español](ACCESO-ES.md)

Each person signs in with a 6-digit PIN. When the store is linked to Google, a small service ([`nube/acceso`](../nube/acceso)) checks the PIN, approves devices, logs sign-ins and keeps the payment reader's key off the phones.

## How it works
| What happens | What the app does |
|---|---|
| Signing in | Asks for the PIN and logs person, device, network (IP), time and whether it was right |
| 2 minutes without touching the app | Asks for the PIN again. The bill in progress is still there |
| 5 wrong PINs in a row | Waits 30 seconds, doubling each round up to 15 minutes |
| New device | Stays out, even with the right PIN, until the admin approves it |
| New network | Can sell, but cannot see payments until it is approved |
| Offline | Opens with the PIN already used on that device; the entry is logged when the network returns |

A session lasts 12 hours at most.

## What the admin can do
In **Ajustes → Equipo** (Settings → Team; the app is in Spanish):
- **Cambiar PIN** (change PIN), person by person. The old one stops working and their sessions close.
- **Accesos** (access): approve or block devices, approve or remove networks, see the latest entries and **close every session**.
- **Ver pagos desde cualquier red:** see payments from any network, for a phone on mobile data, whose network keeps changing.

A leaked PIN? Check who, where and when under **Últimas entradas**, change that PIN and block the device you do not know. When you remove someone who knew another person's PIN, change that one too.

## Forgotten PIN
- **Sellers:** the admin sets a new one.
- **Admin:** signs in with Google and types the recovery code, shown only once when the PIN is created. Without the code it can be changed after 24 hours, and that is cancelled if someone signs in first with the current PIN. Google alone is not enough, because that account is usually left open at the counter.

## Personal data
The log keeps name, device, IP and time. It is deleted after 90 days and only the admin sees it. The sign-in screen says so; tell your team too.

## Limits
- The PIN separates shifts; it does not encrypt the device. Set a screen lock too.
- **Blocking a device** closes the app there and cuts off payments. The store's data in the cloud is opened by the Google account: to take that away from a guest as well, use **Quitar** (remove). At the counter, sign out of Google.
- A device is recognised by a key stored in the browser. Clearing the browser's data makes it new; copying it elsewhere makes that copy pass as the same device.
- Payments an approved device already saw can stay in its memory until the app closes, and the ones charged stay in the sale.
- A changed PIN still works on an offline device until it reconnects. Someone technical holding that unlocked device could work it out by trying: change the PIN if a device is lost.
- Without a Google account the PIN lives on that device only: no log, no approval and no payments.

## Hosting your own service
It is a Cloudflare Worker with one Durable Object per store. It fits the free plan, which allows 100,000 requests a day across all stores.

1. In `nube/acceso/wrangler.toml`, set your Firebase project in `PROYECTO` and your addresses in `ORIGEN`.
2. `cd nube/acceso` and `npx wrangler deploy`.
3. Put the address it prints in `acceso`, inside `app/firebase.js`, and in `connect-src`, inside `app/app.html`.

Order: the service first, then the Firestore rules, and the app last. Without `acceso`, the app uses one PIN per device and has no payment reader.

`node --test` tests the service; `node scripts/prueba-acceso.mjs` and `prueba-acceso2.mjs` test the whole app with it.
