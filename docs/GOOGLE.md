# Sign in with Google

[Español](GOOGLE-ES.md)

It is live at [hoysipro.web.app](https://hoysipro.web.app/), with the Firebase project `hoysipro` and the database in `us-east1`.

## Publishing a change
The app and the rules are published separately:
```bash
firebase deploy --only hosting --project hoysipro
firebase deploy --only firestore:rules --project hoysipro
```

## Using your own project
With `export default null` in `app/firebase.js`, the app keeps everything on the device and hides Google. To turn it on in another project (the free plan is enough to start):

1. In [console.firebase.google.com](https://console.firebase.google.com) create a project. The ID cannot be changed later.
2. **Authentication → Sign-in method → Google:** enable it.
3. **Firestore Database → Create database**, in production mode. The region cannot be changed later either.
4. **Project settings → Your apps → Web:** register the app and copy `apiKey`, `authDomain` and `projectId` into [`app/firebase.js`](../app/firebase.js).
5. Publish the rules and the app, after `firebase login`:
   ```bash
   firebase deploy --only firestore,hosting --project YOUR-PROJECT
   ```
6. **Authentication → Settings → Authorized domains:** add your domain. To test on the PC, add `127.0.0.1` and `localhost`.

7. For transfer notices, in [Google Cloud](https://console.cloud.google.com) for the same project: enable the **Gmail API** and add the `gmail.readonly` scope to the consent screen. It is a restricted scope: without Google's verification it only works for 100 accounts and shows a warning. This is only for the "on this device" mode; the [owner's reader](PAGOS.md) uses neither the Firebase project nor that cap: each owner authorizes their own script.

8. Cloud PINs, devices and the payment reader: publish the [access service](ACCESO.md#hosting-your-own-service). Without it the app works, with one PIN per device.

## What happens to the data
- Each store is one document, `negocios/{nid}`, opened by its owner and the devices they invite ([`firestore.rules`](../firestore.rules)).
- It holds the compressed store: the last two months, products, customers and the list of people, without their PINs. Each closed month goes in its own document, so history has no practical limit (each document, up to 1 MiB compressed).
- It is your customers' personal data: Colombian Law 1581 of 2012 applies. Publish a data policy before offering it to other businesses.

## Several stores and invitations
- The first store of an account is `negocios/{uid}`; the rest are `negocios/{uid}_abcd`. The owner is read from the document name. Assumption: Google uids are alphanumeric, with no `_`.
- **Invite:** Settings → Team → “Invitar un equipo”. You get a link (`/entrar#invita=<nid>.<code>`) and a 20-character code. It works **once** and lasts **24 hours**. Whoever holds the link can join: send it to that person only.
- A guest signs in with their own Google account and becomes a seller. They **can** read and save the whole store (selling needs it); they **cannot** delete it, invite or see other members. Their device waits for the admin's [approval](ACCESO.md), and they only see payments from an approved network.
- **Limit:** the rules cannot look inside the compressed store. A technically skilled guest could read, change or empty it. Invite only people you trust and download backups. On their device the app never grants admin rights.
- **Remove:** access ends at once. Their app finds out the next time it talks to the cloud: it offers to download what was not uploaded and forgets the store.
- **Device letter:** the first device has none; the others claim `negocios/{nid}/letras/{B…Z}`. The letter is the document name and can only be created if it does not exist, so two devices never share one. Devices set up before this version keep none.
- `cuentas/{uid}` lists the stores of each account, for picking. It grants nothing.
- **Deploying:** publish the rules first, then the app.

## How it syncs
- Everything is saved on the device first, so you can sell offline. It uploads after 1.5 seconds, or when the network comes back.
- It pulls what is new when the app opens or regains focus, every 20 seconds while visible, and before charging (waiting at most 1.5 seconds).
- Several devices can sell at once: changes are merged on their own. No sale is lost; a void always wins; stock adds up what each device sold or bought; on the rest, the last change wins field by field.
- If two sales end up with the same number, the one not yet uploaded is renumbered. If two devices accepted the same transfer, the later sale is left unconfirmed. Both cases are shown on screen.
- The app only asks which store to keep when a device with its own store is linked to an account that already had another one.
- Restoring a backup with the cloud on keeps the sales already there and adds those in the backup; products, customers and store details go back to the backup.
- Leaving your Google account signed in on a shared device leaves the store open too. The PIN covers the app, not the account: when you finish, sign out of Google in the browser.

## Testing
`node scripts/prueba-datos.mjs` covers two devices selling at once, closed months, damaged data and 40,000 sales. `node scripts/prueba-nube.mjs` walks through sign-in with the Firebase Auth emulator and two browsers; Firestore is simulated there. The rules are tested against the Firestore emulator, which needs Java on the PATH: `node scripts/prueba-reglas.mjs` and, with the whole app, `node scripts/prueba-negocios.mjs` and `prueba-negocios2.mjs`, `prueba-negocios3.mjs`.
