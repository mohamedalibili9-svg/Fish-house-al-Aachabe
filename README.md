# Fish House Al Aachabe | Gueliz

Website of Fish House Al Aachabe, Gueliz (Marrakech): underwater 3D opening with a choice between the Majorelle and Gueliz locations, menu, location, and online table reservations (EN / FR / AR).

Plain static site: no build step, no dependencies to install. Three.js is included in `vendor/`.

## Settings (one file)
Everything you may want to change is in `js/config.js`: phone, email, Formspree endpoint, Google Maps links, social links, and the two card photos.

| What | Where |
|---|---|
| Phone / email / Formspree / Maps / socials | `js/config.js` |
| Texts in English, French, Arabic | `js/i18n.js` |
| Menu (taken from the supplied PDF) | `js/menu-data.js`, `menu.pdf` |
| Opening animation | `js/intro.js` |
| Site logic and reservation form | `js/app.js` |
| Design | `css/style.css` |
| Card photos | `img/card-majorelle.jpg`, `img/card-gueliz.jpg` |

## Run locally
```
python3 -m http.server 8000
```
then open http://localhost:8000

Useful test links: `/?locations` (skip the dive), `/?skip` (straight to the site), `/?nogl` (no-WebGL fallback).

## Deploy (Vercel, as a new separate project)
1. Create a new GitHub repository and upload these files to its root.
2. On vercel.com choose **Add New → Project**, import the repository.
3. Framework preset: **Other**. Leave build command and output directory empty. Click **Deploy**.

This does not touch the existing Majorelle project.

## Reservations
The form posts to Formspree (`https://formspree.io/f/mrpkoogr`) and the success message appears only after Formspree confirms. No keys or secrets are stored in this repository.
