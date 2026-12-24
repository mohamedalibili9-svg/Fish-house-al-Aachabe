/* GUELIZ — everything that is specific to this restaurant (contact, texts, menu). Edit and redeploy. */
window.FH_SITE = {
  key: "gueliz", label: "Gueliz", restaurant: "Fish House Al Aachabe – Gueliz",
  config: {
    whatsapp: "212664553381", email: "alaachabefish2@gmail.com", address: "", paymentLink: "",
    formEndpoint: "https://formspree.io/f/mrpkoogr",
    mapsLink: "https://www.google.com/maps/place/Fish+House+Al+Aachabe+-+Gueliz/@31.6425591,-8.0159599,16z/data=!4m16!1m9!3m8!1s0xdafefee922461e7:0x2230a37a29deb3fc!2sFish+house+Al+Aachabe!8m2!3d31.6407506!4d-7.9995448!9m1!1b1!16s%2Fg%2F11qs_c93ps!3m5!1s0xdafef06bdbfba8f:0xb91feca51fb78077!8m2!3d31.6401786!4d-8.018292!16s%2Fg%2F11y_x0tyk5?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D"
  },
  strings: {
    en: { eyebrow: "GUELIZ · MARRAKECH · SEAFOOD", menu_h: "Our Menu", menu_p: "Fresh Seafood · Cuisine Marocaine · Saveurs de la Mer", menu_sig: "Signature menu",
      menu_note: "The menu is shown in its original wording, exactly as printed.",
      loc_p: "Visit us in Gueliz, Marrakech, Morocco.", hours_days: "", hours_t: "8:00 AM – 1:30 AM",
      other_btn: "Our other restaurant: Majorelle", foot: "Gueliz, Marrakech · Fresh From The Sea. Crafted With Tradition." },
    fr: { eyebrow: "GUÉLIZ · MARRAKECH · FRUITS DE MER", menu_h: "Notre menu", menu_p: "Fresh Seafood · Cuisine Marocaine · Saveurs de la Mer", menu_sig: "Menu signature",
      menu_note: "Le menu est présenté dans sa formulation d’origine, exactement comme imprimé.",
      loc_p: "Retrouvez-nous à Guéliz, Marrakech, Maroc.", hours_days: "", hours_t: "8h00 – 1h30",
      other_btn: "Notre autre restaurant : Majorelle", foot: "Guéliz, Marrakech · Frais de la mer. Préparé avec tradition." },
    ar: { eyebrow: "جليز · مراكش · مأكولات بحرية", menu_h: "قائمتنا", menu_p: "Fresh Seafood · Cuisine Marocaine · Saveurs de la Mer", menu_sig: "القائمة الخاصة",
      menu_note: "القائمة معروضة بصياغتها الأصلية (بالفرنسية) كما هي مطبوعة تماماً.",
      loc_p: "زورونا في جليز، مراكش، المغرب.", hours_days: "", hours_t: "من 8:00 صباحاً حتى 1:30 بعد منتصف الليل",
      other_btn: "مطعمنا الآخر: ماجوريل", foot: "جليز، مراكش · طازج من البحر. بتحضير تقليدي." }
  },
  /* printed menu, shown as printed (French), in tabs */
  menu: function (l, t, $, esc) {
    var M = window.FH_MENU, tabs = $("gtabs"), body = $("gb"), title = $("gt");
    var TABS = [["sig", t.menu_sig], ["breakfast", "Petits déjeuners"], ["sweet", "Pancakes · Mkila · Extra"], ["moroccan", "Cuisine Marocaines"], ["bar", "Bar Marocain"]];
    var cur = this.tab || "sig", self = this;
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    function item(it) {
      var m = el("div", "gi"), r = el("div", "gi-r"), n = el("span", "gi-n", it.name);
      if (it.note) n.appendChild(el("i", "", " " + it.note));
      r.appendChild(n); r.appendChild(el("span", "gi-l")); r.appendChild(el("span", "gi-p", it.price)); m.appendChild(r);
      if (it.desc) m.appendChild(el("p", "gi-d", it.desc.join(" ")));
      return m;
    }
    tabs.textContent = "";
    TABS.forEach(function (x, i) {
      var b = el("button", "gtab", x[1]); b.type = "button"; b.id = "gtab-" + x[0];
      b.setAttribute("role", "tab"); b.setAttribute("aria-selected", x[0] === cur); b.tabIndex = x[0] === cur ? 0 : -1;
      if (x[0] !== "sig") b.lang = "fr";
      b.addEventListener("click", function () { self.tab = x[0]; self.menu(l, t, $, esc); });
      b.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var n = (i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length; self.tab = TABS[n][0]; self.menu(l, t, $, esc); $("gtab-" + self.tab).focus();
      });
      tabs.appendChild(b);
    });
    var sel = $("gtab-" + cur); if (sel && tabs.scrollTo) tabs.scrollTo({ left: sel.offsetLeft - (tabs.clientWidth - sel.clientWidth) / 2 });
    $("gcard").setAttribute("aria-labelledby", "gtab-" + cur);
    body.textContent = ""; body.lang = "fr"; body.dir = "ltr"; title.lang = "fr";
    if (cur === "sig") {
      var s = M.signature; title.textContent = s.title;
      var bl = el("div", "g-brand"); bl.appendChild(el("span", "", s.brand)); var ar = el("span", "ar", s.ar); ar.lang = "ar"; bl.appendChild(ar); body.appendChild(bl);
      body.appendChild(el("div", "g-price", s.price));
      s.sections.forEach(function (sec) { var d = el("div", "g-sec"); d.appendChild(el("h4", "", sec.title)); d.appendChild(el("p", "", sec.lines.join(" "))); body.appendChild(d); });
    } else {
      var tab = M.tabs.filter(function (x) { return x.id === cur; })[0];
      title.textContent = ({ breakfast: "Petits déjeuners", moroccan: "Cuisine Marocaines", bar: "Bar Marocain", sweet: "Pancakes · Viennoiserie · Tost · Mkila · Extra" })[cur];
      tab.sections.forEach(function (sec) {
        var box = el("div", "g-blk");
        if (sec.title && !(cur === "breakfast" && sec.title === "Petits déjeuners")) { var h = el("h4", "g-h", sec.title); if (sec.note) h.appendChild(el("small", "", " " + sec.note)); box.appendChild(h); }
        (sec.items || []).forEach(function (it) { box.appendChild(item(it)); });
        (sec.sub || []).forEach(function (sub) { box.appendChild(el("h5", "g-sub", sub.title)); sub.items.forEach(function (it) { box.appendChild(item(it)); }); });
        body.appendChild(box);
      });
    }
  }
};
