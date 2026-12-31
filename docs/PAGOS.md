# Transfer payments without screenshots

[Español](PAGOS-ES.md)

When the bank emails that money arrived, Hoysí shows it: payer, amount, bank, time and reference. The seller taps the payment at checkout; no screenshot needed.

## Two modes
| | Owner's reader (recommended) | Quick, on this device |
|---|---|---|
| What it is | An Apps Script in the admin's account | The app reads Gmail with a temporary permission |
| Email permission | Stays in their script; Hoysí never gets it | The browser gets it for one hour |
| Their phone | Can be off | The app must stay open and visible |

In both, Google's permission reads the **whole** inbox (there is none per sender); the code filters by the chosen banks.

## Setting up the reader
1. **Settings → Instant transfers:** tick your banks and save.
2. **Copy code**, open [script.google.com](https://script.google.com/home/projects/create) with the account that receives the notices and paste it.
3. In Project settings, show `appsscript.json`, and paste there what **Copy manifest** gives.
4. **Deploy → New deployment → Web app.** Execute as: **Me**. Access: **Anyone**. Authorize.
5. Paste the URL ending in `/exec` and tap **Test reader**.

The app's screens are in Spanish. If you change banks or account, copy the code again and publish a new version; until then the app says it is not watching. Do not share the code: it carries the key. The app stores it on no phone; it stays in the [access service](ACCESO.md), which hands over only yesterday's and today's payments to approved people, devices and networks. To remove it, delete the project.

## What the app says
| Answer | Meaning |
|---|---|
| It arrived | Amount and reference match and nobody used it |
| Already used | That payment is in another sale (repeated screenshot) |
| Different amount | The reference exists for another amount |
| Doubtful | The notice was forwarded or sent to another address |
| Not arrived | It is watching and it is not there: do not hand over |
| Not watching | It cannot tell: confirm in the bank's app |

Search by amount by typing `$2000`; bare digits are the end of a reference.

## Limits
- It needs a Google sign-in: without an account there are no transfer notices.
- It is a notice, not the bank statement: when in doubt, check the account. If the bank sends no email, nothing shows.
- A device that has not synced does not know which payments another one used.
- Free Google account: 20,000 email reads per day.
