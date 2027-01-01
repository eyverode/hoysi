<div align="center">
  <img src="app/icono.svg" alt="Hoysí" width="96">
  <h1>Hoysí</h1>
  <p><strong>Die Kasse für Läden, die anschreiben lassen.</strong></p>
  <p>Verkaufen, anschreiben und Kasse machen, auf dem Handy, das der Laden schon hat, ohne Internet und ohne Monatsgebühr. Früher Checkout.</p>

  <p>
    <img src="https://img.shields.io/badge/PWA-offline-1b2cff?style=flat-square" alt="PWA, offline">
    <img src="https://img.shields.io/badge/dependencies-none-333?style=flat-square" alt="No dependencies">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-333?style=flat-square" alt="License: MIT"></a>
  </p>

  <p>
    <a href="https://hoysipro.web.app/">Hoysí öffnen</a> ·
    <a href="https://hoysipro.web.app/demo">Demo ausprobieren</a> ·
    <a href="#funktionen">Funktionen</a> ·
    <a href="#installation">Installation</a> ·
    <a href="#benutzung">Benutzung</a>
  </p>

  <p><sub><a href="README.md">English</a> · <a href="README-ZH.md">简体中文</a> · Deutsch · <a href="README-ES.md">Español</a> · <a href="README-FR.md">français</a> · <a href="README-JA.md">日本語</a> · <a href="README-KO.md">한국어</a> · <a href="README-PT.md">Português</a> · <a href="README-RU.md">Русский</a></sub></p>
</div>

<p align="center">
  <img src=".github/banner-en.webp" alt="Hoysí" width="100%">
</p>

## Warum Hoysí

In ganz Lateinamerika lassen kleine Läden anschreiben und führen darüber ein Heft. Zusammenzurechnen, wer was schuldet, dauert, und eine Überweisung wird auf einen Screenshot hin geglaubt. Hoysí rechnet beides und sagt, ob das Geld da ist.

| | Hoysí | Das Heft | Eine Registrierkasse |
| --- | --- | --- | --- |
| Sagt, was jeder Kunde schuldet und wie viel er schon bezahlt hat | **Ja** | Wenn man es zusammenrechnet | Nein |
| Sagt, ob eine Überweisung angekommen ist | **Ja, wenn die Bank per E-Mail benachrichtigt** | Nein | Nein |
| Sagt, welche Scheine zurückzugeben sind | **Ja** | Nein | Nur den Betrag |
| Funktioniert ohne Internet | Ja, nach dem ersten Besuch | **Ja** | Ja |
| Stellt elektronische Rechnungen aus | Nein | Nein | Einige Modelle |
| Braucht weder Handy noch Strom | Nein | **Ja** | Nein |
| Kosten pro Monat | **$0** | $0 | Je nach Marke |

<sub>Verglichen wird, was jede Sache kann, nicht bestimmte Produkte.</sub>

## Inhalt

- [Warum Hoysí](#warum-hoysí)
- [Funktionen](#funktionen)
- [Demo](#demo)
- [Screenshots](#screenshots)
- [Anmeldung](#anmeldung)
- [Installation](#installation)
- [Benutzung](#benutzung)
- [Aus dem Quellcode](#aus-dem-quellcode)
- [Marke](#marke)
- [Hinweise](#hinweise)
- [Mitmachen](#mitmachen)
- [Lizenz](#lizenz)
- [Danksagung](#danksagung)
- [Sternverlauf](#sternverlauf)

## Funktionen

**Für alle, die den Laden führen**
- **Heute:** Umsatz nach Zahlungsart auf einem Kassenabschluss, die letzten 7 Tage, die Mehrwertsteuer des Monats, der Gewinn und was zur Neige geht.
- **Produkte:** Preis inklusive Mehrwertsteuer, Barcode, Foto, Einkaufspreis, Bestand und Warnung bei wenig Bestand. Auch nach Gewicht.
- **Katalog:** 51.950 Produkte aus Lateinamerika sind mit ihrem Barcode schon erfasst. Nur der Preis fehlt noch.
- **Kasse:** Anfangsbestand, Ein- und Auszahlungen und die Differenz beim Abschluss, Schein für Schein und Münze für Münze.
- **Team:** Jede Person meldet sich mit einer 6-stelligen PIN an, die nach 2 Minuten ohne Nutzung wieder verlangt wird, und jeder Verkauf hält fest, wer ihn gemacht hat.
- **Zugänge:** Mit Google sieht man jede Anmeldung mit Gerät, Netz und Uhrzeit, gibt neue Geräte frei und sperrt sie. [So funktioniert es](docs/ACCESO.md).
- **Aufzeichnungen:** Verkäufe werden storniert, nie gelöscht. CSV-Export, vollständige Sicherung und Wiederherstellung.

**Für alle, die verkaufen**
- **Verkaufen:** mit der Kamera, einem USB- oder Bluetooth-Scanner oder über die Suche. Mehrere Rechnungen können gleichzeitig offen bleiben.
- **Kassieren:** bar, Karte, Überweisung, auf Kredit oder gemischt. Die erhaltenen Scheine antippen, und die App sagt, welche zurückgehen.
- **Überweisungen:** Die Nachricht, die die Bank dem Inhaber mailt, erscheint an der Theke mit Betrag, Bank, Absender und Referenz. Ein Beleg kann nicht zwei Verkäufe bezahlen. [Einrichtung](docs/PAGOS.md).
- **Belege:** Bluetooth-Thermodrucker mit 58 und 80 mm, Systemdruck, PDF und WhatsApp.
- **Anschreiben:** Saldo, Teilzahlungen, zugesagtes Datum und eine Erinnerung per WhatsApp. Das *í* neben jedem Kunden füllt sich mit dem, was er bezahlt hat.

## Demo

https://github.com/user-attachments/assets/99f608a5-e7f5-4a3b-8430-c17192a2a147

<sub>26 Sekunden, auf Englisch. Startet stumm: Ton einschalten. Auch auf [der Website](https://eyver.top/hoysi/#film).</sub>

## Screenshots

<table>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/fiado-escritorio.webp" alt="Anschreiben: Das í füllt sich mit dem, was jeder bezahlt hat" width="100%"><br>Anschreiben: Das í füllt sich mit dem, was jeder bezahlt hat</td>
    <td width="50%" valign="top"><img src="app/portada/inicio-escritorio.webp" alt="Die Tagesübersicht mit Kassenabschluss" width="100%"><br>Die Tagesübersicht mit Kassenabschluss</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="app/portada/vender-escritorio.webp" alt="Verkaufen, mit der Rechnung rechts" width="100%"><br>Verkaufen, mit der Rechnung rechts</td>
    <td width="50%" valign="top"><img src="app/portada/caja-escritorio-oscuro.webp" alt="Die Kasse im dunklen Modus" width="100%"><br>Die Kasse im dunklen Modus</td>
  </tr>
</table>

<p align="center">
  <img src="app/portada/vender-movil.webp" alt="Verkaufen, mit der Rechnung rechts" width="32%">
  <img src="app/portada/fiado-movil.webp" alt="Anschreiben: Das í füllt sich mit dem, was jeder bezahlt hat" width="32%">
  <img src="app/portada/recibo-movil.webp" alt="Beleg, bereit zum Drucken oder Senden" width="32%">
</p>

## Anmeldung

- **Mit Google:** Der Inhaber legt den Laden an und öffnet ihn auf jedem Gerät. Verkäufer kommen mit dem eigenen Konto und einer Einladung dazu, die einmal gilt und nach einem Tag abläuft. Für eine eigene Kopie [Firebase einrichten](docs/GOOGLE.md).
- **Ohne Konto:** Der Laden bleibt auf dem Gerät und gibt einmalig einen Wiederherstellungscode aus. Der Inhaber fügt Verkäufer hinzu und entfernt sie; sie können weder stornieren noch Preise ändern noch die Einstellungen öffnen.
- **Die PINs** werden mit PBKDF2-SHA256 gespeichert (600.000 Runden, je ein Salt), nie im Klartext und nie in Sicherungen. Nach fünf Fehlern beginnt eine Wartezeit, die sich verdoppelt. Sie trennen Schichten; das Gerät verschlüsseln sie nicht, also bitte die Bildschirmsperre nutzen.

## Installation

<details open>
<summary><b>Auf dem Handy</b></summary>

1. [hoysipro.web.app](https://hoysipro.web.app/) in Chrome oder Safari öffnen.
2. Im Browsermenü **Zum Startbildschirm** wählen. Danach öffnet sie sich wie jede andere App, auch ohne Internet.

</details>

<details>
<summary><b>Auf dem Computer</b></summary>

Dieselbe Adresse in Chrome oder Edge öffnen und auf das Installationssymbol in der Adressleiste klicken. Ein USB-Scanner funktioniert ohne Einrichtung.

</details>

## Benutzung

| Ziel | So geht es |
| --- | --- |
| **Verkaufen** | **Vender**, die Produkte antippen oder scannen, dann **Cobrar**. |
| **Anschreiben lassen** | Beim Kassieren **Fiado** und den Kunden wählen. |
| **Eine Teilzahlung annehmen** | **Fiado**, den Kunden öffnen und eintragen, was er zahlt. |
| **Eine Überweisung prüfen** | Beim Kassieren **Transferencia** wählen und die passende Zahlung antippen. |
| **Den Tag abschließen** | **Caja**, Scheine und Münzen zählen und vergleichen. |
| **Sich erst umsehen** | Die [Demo](https://hoysipro.web.app/demo) öffnen. Sie braucht kein Konto und speichert nichts. |

Die App ist auf Spanisch; die Namen oben sind die, die dort stehen. Alles Weitere steht im [Handbuch](docs/GUIA.md).

## Aus dem Quellcode

Es gibt keinen Build-Schritt. Mit [Python 3](https://www.python.org) öffnet sie sich unter `http://127.0.0.1:8080`; unter Windows macht `start.bat` dasselbe.

```sh
git clone https://github.com/eyverode/hoysi.git
cd hoysi
python scripts/servir.py
```

Die Prüfungen brauchen Node.js 22 oder neuer, Chrome und für die Bilder ffmpeg. Die übrigen stehen unter [Mitmachen](CONTRIBUTING.md).

```sh
node --test                  # money, tabs, stock and payments
node scripts/prueba.mjs      # the real app in Chrome
node scripts/capturas.mjs    # draws every image on this page again
```

<details>
<summary><b>So ist es gebaut</b></summary>

- **App:** HTML, CSS und JavaScript-Module, ohne Framework und ohne Pakete.
- **Daten:** `localStorage` und IndexedDB auf dem Gerät ([Datenformat](docs/DATOS.md)).
- **Cloud, optional:** Firebase Authentication und Firestore, dazu ein kleiner [Zugangsdienst](docs/ACCESO.md) auf Cloudflare Workers.
- **Geräte:** BarcodeDetector oder zxing-wasm für die Kamera, Web Bluetooth (ESC/POS) für den Drucker und Web Share für das PDF.

</details>

## Marke

In Läden in ganz Lateinamerika hängt ein Schild: *Hoy no fío, mañana sí*, „heute wird nicht angeschrieben, morgen schon“. Ohne die Mitte bleibt der Name: *Hoysí*, „heute ja“.

- **Symbol:** das *í* des Namens, eine Person mit ihrer Rechnung darin. Bis oben gefüllt ist alles bezahlt. [Dateien in SVG](marca).
- **Farbe:** ein Blau von Rand zu Rand, `#1B2CFF`, mit Weiß darauf; Hellblau `#D3D8FF` für das, was gezählt wird. Dunkler Modus in tiefem Marineblau.
- **Schrift:** Dela Gothic One für Namen und Zahlen, Atkinson Hyperlegible Next für alles andere. Beide werden mitgeliefert.

## Hinweise

- Die App gibt es nur auf Spanisch, mit Pesos und Steuersätzen aus Kolumbien. Die Website ist auf Spanisch und Englisch.
- Der Beleg ist **keine** elektronische Rechnung der DIAN.
- Drucken über Bluetooth braucht Chrome auf Android oder am Computer und einen Drucker mit Bluetooth Low Energy. Safari erlaubt es nicht.
- Eine Überweisungsnachricht hilft, ist aber kein Zahlungsnachweis. Im Zweifel auf dem Bankkonto nachsehen.
- Noch nicht mit echtem Drucker, Scanner, Bank-E-Mails oder Handy getestet, auch nicht in Safari oder Firefox.
- Die Produktfotos gehören den Geschäften, von denen sie stammen, und liegen deshalb nicht in diesem Repository. Ohne sie zeigt die App eine Zeichnung der jeweiligen Produktart.

## Mitmachen

Ideen und Korrekturen sind willkommen. [Mitmachen](CONTRIBUTING.md) erklärt, wie, und die [Sicherheitsrichtlinie](SECURITY.md), wie man eine Schwachstelle vertraulich meldet.

## Lizenz

Der Code steht unter der [MIT](LICENSE)-Lizenz. Der Katalog `app/catalogo/latam.tsv` ist eine abgeleitete Datenbank unter der [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).

## Danksagung

- [Dela Gothic One](app/fuentes/OFL-DelaGothicOne.txt) und [Atkinson Hyperlegible Next](app/fuentes/OFL-Atkinson.txt) sind freie Schriften (SIL OFL).
- Der Barcode-Leser ist zxing-wasm ([MIT](app/zxing/LICENSE-zxing-wasm.txt)) auf Basis von zxing-cpp ([Apache 2.0](app/zxing/LICENSE-zxing-cpp.txt)).
- Katalogdaten: [Open Food Facts](https://world.openfoodfacts.org), Open Beauty Facts und Open Products Facts. [Die Quelle jedes Fotos](docs/fotos-tiendas.tsv) ist vermerkt, damit sich jedes entfernen lässt.
- Filmmusik: „No Frills Cumbia“ von [Kevin MacLeod](https://incompetech.com/music/royalty-free/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), gekürzt und mit Stimme und Effekten gemischt. Sprecherstimme mit ElevenLabs erzeugt.

## Sternverlauf

<a href="https://www.star-history.com/?repos=eyverode%2Fhoysi&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&theme=dark&legend=bottom-right" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
   <img alt="Star History" src="https://api.star-history.com/chart?repos=eyverode/hoysi&type=date&legend=bottom-right" />
 </picture>
</a>
