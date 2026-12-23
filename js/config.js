/* ============================================================
   FISH HOUSE AL AACHABE — GUELIZ · single place for every setting
   ============================================================ */
window.FH = {
  // contact (Gueliz)
  phoneDisplay: "+212 (0) 6 64 55 33 81",
  phoneTel: "+212664553381",            // used in tel: links
  whatsapp: "212664553381",             // used in wa.me links (digits only)
  email: "alaachabefish2@gmail.com",

  // reservations -> Formspree (delivers to the email above)
  formEndpoint: "https://formspree.io/f/mrpkoogr",

  // the two locations
  majorelleUrl: "majorelle/",   // the Majorelle website lives in this same project, in /majorelle
  majorelleMaps: "https://www.google.com/maps/place/Fish+house+Al+Aachabe/@31.6416457,-8.0035788,16z/data=!4m8!3m7!1s0xdafefee922461e7:0x2230a37a29deb3fc!8m2!3d31.6407506!4d-7.9995448!9m1!1b1!16s%2Fg%2F11qs_c93ps",
  guelizMaps: "https://www.google.com/maps/place/Fish+House+Al+Aachabe+-+Gueliz/@31.6403104,-8.0181752,17.15z/data=!4m16!1m9!3m8!1s0xdafefee922461e7:0x2230a37a29deb3fc!8m2!3d31.6407506!4d-7.9995448!9m1!1b1!16s%2Fg%2F11qs_c93ps!3m5!1m2!1s0xdafef06bdbfba8f:0xb91feca51fb78077!8m2!3d31.6401786!4d-8.018292!16s%2Fg%2F11y_x0tyk5",
  guelizLat: 31.6401786, guelizLng: -8.018292,   // taken from the Gueliz Google Maps link (!3d / !4d of the Gueliz place)

  // same social accounts as the Majorelle website
  socials: [
    ["Instagram", "https://www.instagram.com/fish_house_al_aachabe?xtok=ZDNlZDc0MzIxNw=="],
    ["Facebook", "https://web.facebook.com/profile.php?id=100036867236016"],
    ["TikTok", "https://www.tiktok.com/@fish_house_al_aachabe"],
    ["WhatsApp", "https://wa.me/212664553381"],
    ["Google Maps", "GUELIZ_MAPS"]
  ],

  // images used on the two location cards of the opening (swap for real photos of each venue any time)
  cardImages: { majorelle: "img/card-majorelle.jpg", gueliz: "img/card-gueliz.jpg" }
};
