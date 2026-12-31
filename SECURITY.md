# Security Policy

## Supported Versions

Only the version published at [hoysipro.web.app](https://hoysipro.web.app/) and the latest commit on `main` are supported. The app updates itself when it is opened with internet. That includes anything still called Checkout.

## Reporting a Vulnerability

Please don't report security vulnerabilities through public GitHub issues or pull requests.

Instead, report them through GitHub's [private vulnerability reporting](https://github.com/eyverode/hoysi/security/advisories/new). You can find out more about the process [here](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability).

Say the steps to repeat it and what someone could get from it. Try it on a shop of your own or on the local emulator, never on someone else's, and leave out real customers and payments.

You should get a reply within 7 days. If it is accepted, a fix will be released and an advisory published, crediting you unless you ask not to be. If it is declined, you'll be told why. Please don't disclose it publicly until a fix is out.

## What counts

- Reading or changing the data of a shop you do not belong to.
- Joining a shop without a valid invitation, or with one that was used or expired.
- Getting the key of the payment reader, or reading the owner's email beyond the bank alerts.
- Making a transfer show as received when it was not, or using the same receipt for two sales.
- Guessing a PIN faster than the waits allow.
- Code that runs in the app because of what a product, a customer or a bank alert carries.

## What doesn't

- The Firebase key in `app/firebase.js`. It only says which project the app talks to; the [rules](firestore.rules) decide who may read or write.
- Someone with an unlocked, already approved device using the browser's developer tools to skip the roles. The PIN separates shifts; it does not encrypt the device. The README says so under [Sign-in](README.md#sign-in).
- A member of a shop making the owner's PIN wait, up to 15 minutes, by failing it on purpose.
- A computer or phone that is already under someone else's control.
