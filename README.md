# Fish House Al Aachabe

One website, one link, two restaurants. A plain static site (no build step): upload this folder as it is.

| Address | What |
|---|---|
| `/` | Choose your restaurant: Majorelle or Gueliz (and the language) |
| `/majorelle/` | Majorelle, Marrakech |
| `/gueliz/` | Gueliz, Marrakech |

Shared by both restaurants: `assets/` (pictures and the hero videos), `css/`, and `js/` (shared texts in English, French and Arabic, and the page logic).

Specific to one restaurant: `majorelle/site.js` or `gueliz/site.js` (phone, email, WhatsApp, Formspree address, Google Maps link, opening hours, texts and menu).

To show a real photo of a restaurant, replace `assets/loc-majorelle.jpg` or `assets/loc-gueliz.jpg` with a photo of the same name. It appears on the choice page and on that restaurant's Location card.

Vercel: Framework **Other**, empty build settings, Root Directory empty.
