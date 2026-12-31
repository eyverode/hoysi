# Contributing to Hoysí

Bug reports, ideas, fixes and translations are all welcome, above all from people who stand behind a counter.

## Issues and questions

- **Bugs, ideas and questions:** [open an issue](https://github.com/eyverode/hoysi/issues/new). For a bug, say what you did, what you expected and what happened, plus your phone or computer and its browser. Leave out customers' names, phone numbers and bank alerts.
- Search the [open issues](https://github.com/eyverode/hoysi/issues) first: yours may already be there.
- **Vulnerabilities** do not go in an issue. Report them in private, as the [security policy](SECURITY.md) explains.
- English, Spanish and Chinese are all fine.

Reports with a **real Bluetooth printer, a real barcode scanner or real bank emails** are especially useful: those have only been tested with simulated ones.

## Before you start on code

- For anything small (a bug, a typo, a translation), go ahead and open a pull request.
- For anything large (a new screen, a dependency, a change to the stored data), open an issue first.

## Building and checking

There is no build step. `start.bat` serves the app, and `/demo` opens a sample shop that saves nothing.

The rules of the till need Node.js 22 or newer and nothing else:

```sh
node --test
```

The walkthroughs open the real app in Chrome. Run the ones your change touches, and all of them before a release:

```sh
node scripts/prueba.mjs                    # accounts, permissions, a sale, reload and offline
node scripts/prueba-venta.mjs              # selling
node scripts/prueba-venta-inventario.mjs   # credit, stock and export
node scripts/prueba-caja.mjs               # catalog, several bills and the till
node scripts/prueba-camara.mjs             # scanner, with a simulated camera
node scripts/prueba-pagos.mjs              # transfers
node scripts/prueba-nube.mjs               # Google sign-in and two devices
node scripts/prueba-reglas.mjs             # Firestore rules
```

Those that use Firebase start its local emulator, which needs the Firebase CLI and **Java 25** in the `PATH`. They never touch real data.

After changing anything in `app/`, run `node scripts/version.mjs`: it updates the file fingerprints that let the app work offline. If you touched the landing page, run `node scripts/web.mjs` too: it copies it to `docs/`, which is what [eyver.top/hoysi](https://eyver.top/hoysi/) serves.

## Writing the change

- **No packages, no framework.** Plain HTML, CSS and JavaScript modules.
- **Money is whole pesos**, and every calculation goes in `app/logica.js` with a test in `tests/`.
- **It must work with no internet.** Selling, charging and the till never wait for the network.
- **No inline styles or scripts.** The content security policy blocks them, on purpose.
- **Sales are voided, never deleted.**
- **Text people see** is in Spanish, short, polite (*usted*) and without technical words.

## Pull requests

- **One pull request, one change.**
- **Title:** what changes for the person using it, in English. The same goes for commit messages.
- **Description:** what was wrong or missing, what changed, what you checked and what you could not check. Add a picture before and after for anything you can see, taken from the demo shop.
- If it changes what the README says, change `README.md`, `README-ES.md` and `README-ZH.md`. If you do not speak one of them, say so and it will be translated.

## License

By contributing, you agree that your contribution is licensed under the project's [MIT](LICENSE) license. Add only pictures and fonts you may share, with their license and author.
