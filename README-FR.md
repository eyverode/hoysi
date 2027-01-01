<div align="center">
  <img src="app/icono.svg" alt="Hoysí" width="96">
  <h1>Hoysí</h1>
  <p><strong>La caisse des commerces qui font crédit.</strong></p>
  <p>Vendez, tenez les ardoises et bouclez la caisse depuis le téléphone que la boutique possède déjà, sans internet ni abonnement. Anciennement Checkout.</p>

  <p>
    <img src="https://img.shields.io/badge/PWA-offline-1b2cff?style=flat-square" alt="PWA, offline">
    <img src="https://img.shields.io/badge/dependencies-none-333?style=flat-square" alt="No dependencies">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-333?style=flat-square" alt="License: MIT"></a>
  </p>

  <p>
    <a href="https://hoysipro.web.app/">Ouvrir Hoysí</a> ·
    <a href="https://hoysipro.web.app/demo">Essayer la démo</a> ·
    <a href="#fonctions">Fonctions</a> ·
    <a href="#installation">Installation</a> ·
    <a href="#utilisation">Utilisation</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · <a href="README-DE.md">Deutsch</a> · <a href="README-ES.md">Español</a> · français · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Hoysí" width="100%">
</p>

## Pourquoi Hoysí

Dans toute l’Amérique latine, les épiceries de quartier font crédit et le notent dans un cahier. Additionner qui doit quoi prend du temps, et un virement est accepté sur la foi d’une capture d’écran. Hoysí fait les deux comptes et dit si l’argent est arrivé.

| | Hoysí | Le cahier | Une caisse enregistreuse |
| --- | --- | --- | --- |
| Dit ce que chaque client doit et ce qu’il a déjà payé | **Oui** | Si vous faites l’addition | Non |
| Dit si un virement est arrivé | **Oui, si votre banque envoie ses avis par e-mail** | Non | Non |
| Dit quels billets rendre | **Oui** | Non | Le montant seulement |
| Fonctionne sans internet | Oui, après la première visite | **Oui** | Oui |
| Émet des factures électroniques | Non | Non | Certains modèles |
| Ne demande ni téléphone ni courant | Non | **Oui** | Non |
| Coût mensuel | **$0** | $0 | Selon la marque |

<sub>On compare ce que fait chaque chose, pas des produits précis.</sub>

## Sommaire

- [Pourquoi Hoysí](#pourquoi-hoysí)
- [Fonctions](#fonctions)
- [Démo](#démo)
- [Captures d’écran](#captures-décran)
- [Connexion](#connexion)
- [Installation](#installation)
- [Utilisation](#utilisation)
- [Compiler depuis le code](#compiler-depuis-le-code)
- [Marque](#marque)
- [Remarques](#remarques)
- [Contribuer](#contribuer)
- [Licence](#licence)
- [Remerciements](#remerciements)
- [Historique des étoiles](#historique-des-étoiles)

## Fonctions

**Pour qui tient la boutique**
- **Aujourd’hui :** ventes par moyen de paiement sur un ticket de clôture, les 7 derniers jours, la TVA du mois, le bénéfice et ce qui va manquer.
- **Produits :** prix TVA comprise, code-barres, photo, coût, stock et alerte de stock bas. Aussi au poids.
- **Catalogue :** 51 950 produits d’Amérique latine déjà enregistrés avec leur code-barres. Vous n’ajoutez que le prix.
- **Caisse :** fond de départ, entrées et sorties d’espèces, et l’écart à la clôture, billet par billet et pièce par pièce.
- **Équipe :** chacun entre avec un code PIN à 6 chiffres, redemandé après 2 minutes sans activité, et chaque vente garde le nom de son auteur.
- **Accès :** avec Google, voyez chaque connexion avec son appareil, son réseau et son heure, approuvez les nouveaux appareils et bloquez-les. [Fonctionnement](docs/ACCESO.md).
- **Registres :** les ventes s’annulent, elles ne s’effacent jamais. Export CSV, sauvegarde complète et restauration.

**Pour qui vend**
- **Vendre :** avec l’appareil photo, un lecteur de codes USB ou Bluetooth, ou par recherche. Plusieurs additions peuvent rester ouvertes.
- **Encaisser :** espèces, carte, virement, crédit ou un mélange. Touchez les billets reçus et l’app dit lesquels rendre.
- **Virements :** l’avis que la banque envoie par e-mail au propriétaire s’affiche au comptoir avec le montant, la banque, le payeur et la référence. Un même reçu ne peut pas payer deux ventes. [Configuration](docs/PAGOS.md).
- **Reçus :** imprimantes thermiques Bluetooth de 58 et 80 mm, impression du système, PDF et WhatsApp.
- **Crédit :** solde, acomptes, date promise et rappel par WhatsApp. Le *í* à côté de chaque client se remplit avec ce qu’il a payé.

## Démo

https://github.com/user-attachments/assets/99f608a5-e7f5-4a3b-8430-c17192a2a147

<sub>26 secondes, en anglais. La vidéo démarre sans le son : activez-le. Aussi sur [le site](https://eyver.top/hoysi/#film).</sub>

## Captures d’écran

<table>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/fiado-escritorio.webp" alt="Les ardoises : le í se remplit avec ce que chacun a payé" width="100%"><br>Les ardoises : le í se remplit avec ce que chacun a payé</td>
    <td width="50%" valign="top"><img src="app/portada/inicio-escritorio.webp" alt="Le résumé du jour et son ticket de clôture" width="100%"><br>Le résumé du jour et son ticket de clôture</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/vender-escritorio.webp" alt="La vente, avec l’addition à droite" width="100%"><br>La vente, avec l’addition à droite</td>
    <td width="50%" valign="top"><img src="app/portada/caja-escritorio-oscuro.webp" alt="La caisse en mode sombre" width="100%"><br>La caisse en mode sombre</td>
  </tr>
</table>

<p align="center">
  <img src="app/portada/vender-movil.webp" alt="La vente, avec l’addition à droite" width="32%">
  <img src="app/portada/fiado-movil.webp" alt="Les ardoises : le í se remplit avec ce que chacun a payé" width="32%">
  <img src="app/portada/recibo-movil.webp" alt="Reçu prêt à imprimer ou à envoyer" width="32%">
</p>

## Connexion

- **Avec Google :** le propriétaire crée la boutique et l’ouvre sur n’importe quel appareil. Les vendeurs entrent avec leur propre compte et une invitation valable une seule fois, pendant un jour. Pour votre propre copie, [configurez Firebase](docs/GOOGLE.md).
- **Sans compte :** la boutique reste sur l’appareil et donne un code de récupération affiché une seule fois. Le propriétaire ajoute et retire les vendeurs, qui ne peuvent ni annuler une vente, ni changer un prix, ni ouvrir les réglages.
- **Les codes PIN** sont conservés avec PBKDF2-SHA256 (600 000 itérations, un sel chacun), jamais en clair ni dans les sauvegardes. Cinq erreurs lancent une attente qui double. Ils séparent les services ; ils ne chiffrent pas l’appareil, gardez donc un verrouillage d’écran.

## Installation

<details open>
<summary><b>Sur un téléphone</b></summary>

1. Ouvrez [hoysipro.web.app](https://hoysipro.web.app/) dans Chrome ou Safari.
2. Choisissez **Ajouter à l’écran d’accueil** dans le menu du navigateur. Elle s’ouvre ensuite comme n’importe quelle app, même sans internet.

</details>

<details>
<summary><b>Sur un ordinateur</b></summary>

Ouvrez la même adresse dans Chrome ou Edge et cliquez sur l’icône d’installation de la barre d’adresse. Un lecteur USB marche sans aucun réglage.

</details>

## Utilisation

| Pour… | Faites ceci |
| --- | --- |
| **Vendre** | **Vender**, touchez ou scannez les produits, puis **Cobrar**. |
| **Faire crédit** | À l’encaissement, choisissez **Fiado** et le client. |
| **Recevoir un acompte** | **Fiado**, ouvrez le client et notez ce qu’il paie. |
| **Vérifier un virement** | À l’encaissement, choisissez **Transferencia** et touchez le paiement qui correspond. |
| **Clôturer la journée** | **Caja**, comptez billets et pièces et comparez. |
| **Regarder d’abord** | Ouvrez la [démo](https://hoysipro.web.app/demo). Elle ne demande pas de compte et n’enregistre rien. |

L’app est en espagnol : ce sont les noms que vous verrez. Le [guide](docs/GUIA.md) couvre le reste.

## Compiler depuis le code

Il n’y a rien à compiler. Avec [Python 3](https://www.python.org), elle s’ouvre sur `http://127.0.0.1:8080` ; sous Windows, `start.bat` fait la même chose.

```sh
git clone https://github.com/eyverode/hoysi.git
cd hoysi
python scripts/servir.py
```

Les tests demandent Node.js 22 ou plus récent, Chrome et, pour les images, ffmpeg. [Contribuer](CONTRIBUTING.md) donne la liste des autres.

```sh
node --test                  # money, tabs, stock and payments
node scripts/prueba.mjs      # the real app in Chrome
node scripts/capturas.mjs    # draws every image on this page again
```

<details>
<summary><b>Comment c’est fait</b></summary>

- **App :** HTML, CSS et modules JavaScript, sans framework ni paquet.
- **Données :** `localStorage` et IndexedDB sur l’appareil ([contrat de données](docs/DATOS.md)).
- **Nuage, facultatif :** Firebase Authentication et Firestore, plus un petit [service d’accès](docs/ACCESO.md) sur Cloudflare Workers.
- **Appareils :** BarcodeDetector ou zxing-wasm pour l’appareil photo, Web Bluetooth (ESC/POS) pour l’imprimante et Web Share pour le PDF.

</details>

## Marque

Dans toute l’Amérique latine, des boutiques accrochent un écriteau : *Hoy no fío, mañana sí*, « aujourd’hui pas de crédit, demain oui ». Enlevez le milieu et il reste le nom : *Hoysí*, « aujourd’hui, oui ».

- **Symbole :** le *í* du nom, une personne avec son ardoise à l’intérieur. Rempli jusqu’en haut, tout est payé. [Fichiers SVG](marca).
- **Couleur :** un bleu d’un bord à l’autre, `#1B2CFF`, avec du blanc dessus ; bleu pâle `#D3D8FF` pour ce qui se compte. En mode sombre, bleu marine.
- **Caractères :** Dela Gothic One pour les noms et les chiffres, Atkinson Hyperlegible Next pour le reste. Les deux sont fournis avec l’app.

## Remarques

- L’app n’existe qu’en espagnol, avec le peso et la TVA de Colombie. Le site est en espagnol et en anglais.
- Le reçu **n’est pas** une facture électronique de la DIAN.
- L’impression Bluetooth demande Chrome sur Android ou sur ordinateur et une imprimante Bluetooth Low Energy. Safari ne le permet pas.
- L’avis de virement aide, mais ce n’est pas une preuve de paiement. En cas de doute, regardez le compte bancaire.
- Pas encore testée avec une imprimante, un lecteur, des e-mails de banque ou un téléphone réels, ni dans Safari ou Firefox.
- Les photos de produits appartiennent aux magasins d’où elles viennent : elles ne sont pas dans ce dépôt. Sans elles, l’app montre un dessin de chaque type de produit.

## Contribuer

Idées et corrections sont les bienvenues. [Contribuer](CONTRIBUTING.md) explique comment, et la [politique de sécurité](SECURITY.md) comment signaler une faille en privé.

## Licence

Le code est sous licence [MIT](LICENSE). Le catalogue, `app/catalogo/latam.tsv`, est une base dérivée sous [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).

## Remerciements

- [Dela Gothic One](app/fuentes/OFL-DelaGothicOne.txt) et [Atkinson Hyperlegible Next](app/fuentes/OFL-Atkinson.txt) sont des polices libres (SIL OFL).
- Le lecteur de codes est zxing-wasm ([MIT](app/zxing/LICENSE-zxing-wasm.txt)), basé sur zxing-cpp ([Apache 2.0](app/zxing/LICENSE-zxing-cpp.txt)).
- Données du catalogue : [Open Food Facts](https://world.openfoodfacts.org), Open Beauty Facts et Open Products Facts. [L’origine de chaque photo](docs/fotos-tiendas.tsv) est notée, pour pouvoir en retirer n’importe laquelle.
- Musique du film : « No Frills Cumbia » de [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), raccourcie et mixée avec voix et effets. Narration réalisée avec ElevenLabs.

## Historique des étoiles

<a href="https://www.star-history.com/?repos=eyverode%2Fhoysi&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
 </picture>
</a>
