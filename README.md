# Fish House Al Aachabe

One project, two restaurants.

- `/` opens with the underwater language screen and the dive, then two cards: **Majorelle** and **Gueliz**.
- **Gueliz** card enters the Gueliz website (this root folder).
- **Majorelle** card opens the Majorelle website, which lives in the `majorelle/` folder (`/majorelle/`).

Plain static site, no build step. Deploy on Vercel as **Framework: Other**, leave build settings empty, Root Directory empty.

## Where things are
| What | Where |
|---|---|
| Gueliz settings: phone, email, Formspree, Maps links, socials, card photos | `js/config.js` |
| Texts EN / FR / AR | `js/i18n.js` |
| Gueliz menu (from the supplied PDF) | `js/menu-data.js`, `menu.pdf` |
| Opening animation | `js/intro.js` |
| Gueliz site logic and form | `js/app.js` |
| Design | `css/style.css` |
| Majorelle website (its own page and assets) | `majorelle/` |

## Run locally
```
python3 -m http.server 8000
```
Test links: `/?locations` (skip the dive), `/?skip` (straight to Gueliz), `/?nogl` (no-WebGL fallback).

## Reservations
Gueliz posts to Formspree `https://formspree.io/f/mrpkoogr`; success shows only after Formspree confirms. No keys or secrets are stored here.
