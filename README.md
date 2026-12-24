# Fish House Al Aachabe

Two restaurant websites in one repository. Both are plain static sites (no build step) and use the same design.

| Folder | Restaurant | Vercel project | Address |
|---|---|---|---|
| `majorelle/` | Majorelle, Marrakech | `fish_house_al_aachabe` | https://fishhousealaachabe.vercel.app/ |
| `gueliz/` | Gueliz, Marrakech | `fishhousealaachabe-gueliz` | https://fishhousealaachabe-gueliz.vercel.app/ |

Each Vercel project has **Root Directory** set to its own folder (`majorelle` or `gueliz`), Framework **Other**, and empty build settings. A push to `main` redeploys both.

Inside each folder:

- `js/site.js` holds everything specific to that restaurant: phone, email, WhatsApp, Formspree address, Google Maps link, texts, opening hours and menu.
- `js/strings.js` and `js/strings.add.js` hold the shared texts in English, French and Arabic.
- `assets/` holds the pictures and the two hero videos. To use a real photo of the restaurant on the Location card, replace `assets/loc-majorelle.jpg` or `assets/loc-gueliz.jpg` with a photo of the same name.
