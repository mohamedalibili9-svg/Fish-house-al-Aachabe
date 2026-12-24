/* MAJORELLE — everything that is specific to this restaurant (contact, texts, menu). Edit and redeploy. */
window.FH_SITE = {
  key: "majorelle", label: "Majorelle", restaurant: "Fish House Al Aachabe – Majorelle",
  config: {
    whatsapp: "212679359467", email: "alaachabefish@gmail.com", address: "", paymentLink: "",
    formEndpoint: "https://formspree.io/f/xeaaaprg",
    mapsLink: "https://www.google.com/maps/place/Fish+house+Al+Aachabe/@31.6416457,-8.0035788,16z/data=!4m8!3m7!1s0xdafefee922461e7:0x2230a37a29deb3fc!8m2!3d31.6407506!4d-7.9995448!9m1!1b1!16s%2Fg%2F11qs_c93ps"
  },
  strings: {
    en: { eyebrow: "MAJORELLE · MARRAKECH · SEAFOOD", loc_p: "Visit us in Majorelle, Marrakech, Morocco.",
      hours_days: "Open 7 days a week (7/7)", hours_t: "12:00 PM – 11:00 PM",
      other_btn: "Our other restaurant: Gueliz", foot: "Majorelle, Marrakech · Fresh From The Sea. Crafted With Tradition." },
    fr: { eyebrow: "MAJORELLE · MARRAKECH · FRUITS DE MER", loc_p: "Retrouvez-nous à Majorelle, Marrakech, Maroc.",
      hours_days: "Ouvert 7j/7", hours_t: "12h00 – 23h00",
      other_btn: "Notre autre restaurant : Guéliz", foot: "Majorelle, Marrakech · Frais de la mer. Préparé avec tradition." },
    ar: { eyebrow: "ماجوريل · مراكش · مأكولات بحرية", loc_p: "زورونا في ماجوريل، مراكش، المغرب.",
      hours_days: "كل أيام الأسبوع (7/7)", hours_t: "من 12:00 ظهراً حتى 11:00 مساءً",
      other_btn: "مطعمنا الآخر: جليز", foot: "ماجوريل، مراكش · طازج من البحر. بتحضير تقليدي." }
  },
  /* signature menu = the printed card (picture in EN / FR / AR) + the extras card */
  menu: function (l, t, $, esc) {
    var R = window.FH_ROOT || "", SIG = { en: R + "assets/sig-en.jpg", fr: R + "assets/sig-fr.jpg", ar: R + "assets/sig-ar.jpg" };
    $("sigimg").src = SIG[l]; $("sigimg").alt = t.sig_alt; $("mt").textContent = t.mt;
    var m = t.m, h = "";
    function it(x) { return '<div class="it"><div><b>' + esc(x[0]) + '</b>' + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</div><span class="pr">' + esc(x[2]) + '</span></div>'; }
    h += '<div class="cat">' + t.c1 + '</div>' + m.slice(0, 5).map(it).join("") + '<div class="cat">' + t.c2 + '</div>' + m.slice(5, 7).map(it).join("") + '<div class="cat">' + t.c3 + '</div>' + m.slice(7).map(it).join("");
    $("mb").innerHTML = h;
  }
};
