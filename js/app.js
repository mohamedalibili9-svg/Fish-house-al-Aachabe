/* FISH HOUSE AL AACHABE · GUELIZ — site logic + opening bootstrap */
const FH = window.FH, TR = window.FH_T, MENU = window.FH_MENU;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
let lang = "en", intro = null, siteReady = false;
try { const s = localStorage.getItem("fh_lang"); if (TR[s]) lang = s; } catch (e) {}
const hadSaved = (() => { try { return !!TR[localStorage.getItem("fh_lang")]; } catch (e) { return false; } })();
const t = (k) => (TR[lang] && TR[lang][k] != null ? TR[lang][k] : TR.en[k] || "");

/* ---------- viewport unit fix (mobile address bar) ---------- */
function setVh() { document.documentElement.style.setProperty("--vh", innerHeight * 0.01 + "px"); }
setVh(); addEventListener("resize", setVh);

/* ---------- language ---------- */
function applyLang(l, persist = true) {
  if (!TR[l]) l = "en";
  lang = l;
  const d = TR[l];
  document.documentElement.lang = l; document.documentElement.dir = d.dir;
  $$("[data-i]").forEach(el => { const v = d[el.dataset.i]; if (v != null) el.textContent = v; });
  $$("[data-label]").forEach(el => el.setAttribute("aria-label", d[el.dataset.label] || ""));
  $$("[data-pick]").forEach(b => b.classList.toggle("on", b.dataset.pick === l));
  $("#locMaj").setAttribute("aria-label", "MAJORELLE — " + d.card_maj_sub);
  $("#locGue").setAttribute("aria-label", "GUELIZ — " + d.card_gue_sub);
  $("#sendBtn .lbl").textContent = $("#sendBtn").classList.contains("busy") ? d.sending : d.btn_send;
  renderMenu(); renderErrors(); renderSummary();
  const mb = $("#mapBox iframe"); if (mb) mb.title = d.map_title;
  if (persist) { try { localStorage.setItem("fh_lang", l); } catch (e) {} }
  if (intro && intro.setLang) intro.setLang(l, d);
}

/* ---------- contact data (single source: config.js) ---------- */
function fillContact() {
  $$("[data-phone]").forEach(a => a.href = "tel:" + FH.phoneTel);
  $$("[data-phone-text]").forEach(s => s.textContent = FH.phoneDisplay);
  $$("[data-mail]").forEach(a => a.href = "mailto:" + FH.email);
  $$("[data-mail-text]").forEach(s => s.textContent = FH.email);
  $$("[data-wa]").forEach(a => a.href = "https://wa.me/" + FH.whatsapp);
  $("#mapsBtn").href = FH.guelizMaps; $("#fab").href = FH.guelizMaps;
  $("#locMaj").href = FH.majorelleUrl;
  const ICON = {
    Instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2"/>',
    Facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z"/>',
    WhatsApp: '<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3zm0 1.8a7.2 7.2 0 1 1-3.7 13.4l-.3-.2-2.4.6.7-2.3-.2-.3A7.2 7.2 0 0 1 12 4.8zm-3 3.4c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.5 1 2.6c.1.2 1.8 2.8 4.4 3.8 2.200.9 2.200.6 2.600.5.5 0 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.2-.2-.5-.3l-1.500-.7c-.2-.1-.4-.1-.5.100l-.7.9c-.1.200-.3.200-.5.100-.3-.1-1-.4-1.900-1.200-.7-.6-1.200-1.400-1.300-1.600-.1-.2 0-.4.100-.5l.4-.4.200-.4v-.4l-.7-1.700c-.2-.4-.4-.4-.5-.4z"/>',
    "Google Maps": '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.500A2.500 2.500 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5z"/>',
    TikTok: '<path d="M16 3a5 5 0 0 0 4 4v3a8 8 0 0 1-4-1v6.5A5.5 5.5 0 1 1 10.5 10c.3 0 .7 0 1 .1V13a2.5 2.5 0 1 0 1.5 2.3V3h3z"/>'
  };
  $$("[data-soc]").forEach(box => {
    box.textContent = "";
    FH.socials.forEach(([n, u]) => { const a = document.createElement("a"); a.href = (u === "GUELIZ_MAPS" ? FH.guelizMaps : u); a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", n); a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + "</svg>"; box.appendChild(a); });
  });
}

/* ---------- menu (data comes from the supplied PDF, shown as printed) ---------- */
let curTab = "sig";
const TABS = [["sig", null], ["breakfast", "Petits déjeuners"], ["sweet", "Pancakes · Mkila · Extra"], ["moroccan", "Cuisine Marocaines"], ["bar", "Bar Marocain"]];
const H1 = { breakfast: "Petits déjeuners", moroccan: "Cuisine Marocaines", bar: "Bar Marocain" };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
function renderMenu() {
  const tabs = $("#menuTabs"), body = $("#menuBody");
  tabs.textContent = "";
  TABS.forEach(([id, label]) => {
    const b = el("button", "tab", id === "sig" ? t("menu_sig") : label);
    b.type = "button"; b.setAttribute("role", "tab"); b.id = "tab-" + id; b.setAttribute("aria-selected", id === curTab);
    b.setAttribute("aria-controls", "menuBody"); b.tabIndex = id === curTab ? 0 : -1;
    b.addEventListener("click", () => { curTab = id; renderMenu(); b.scrollIntoView && 0; });
    b.addEventListener("keydown", e => { const i = TABS.findIndex(x => x[0] === curTab); if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = (i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length; curTab = TABS[n][0]; renderMenu(); $("#tab-" + curTab).focus(); } });
    tabs.appendChild(b);
  });
  const sel = $("#tab-" + curTab); if (sel && sel.scrollIntoView) { const c = tabs; c.scrollLeft = sel.offsetLeft - (c.clientWidth - sel.clientWidth) / 2; }
  body.textContent = ""; body.setAttribute("aria-labelledby", "tab-" + curTab);
  ["tl", "tr", "bl", "br"].forEach(p => body.appendChild(el("i", "cn " + p)));
  const wrap = el("div", "m-in");
  if (curTab === "sig") {
    const s = MENU.signature, box = el("div", "sig");
    box.appendChild(el("h3", "m-h1", s.title));
    const bl = el("div", "brandline"); bl.appendChild(el("span", "", s.brand)); const ar = el("span", "ar", s.ar); ar.lang = "ar"; bl.appendChild(ar); box.appendChild(bl);
    box.appendChild(el("div", "price", s.price));
    s.sections.forEach(sec => { const d = el("div", "ss"); d.appendChild(el("h4", "", sec.title)); d.appendChild(el("p", "", sec.lines.join(" "))); box.appendChild(d); });
    wrap.appendChild(box);
  } else {
    const tab = MENU.tabs.find(x => x.id === curTab);
    if (H1[curTab]) wrap.appendChild(el("h3", "m-h1", H1[curTab]));
    const grid = el("div", "msecs" + (tab.sections.length > 1 ? " cols2" : ""));
    tab.sections.forEach(sec => {
      if (curTab === "breakfast" && sec.title === "Petits déjeuners") sec = Object.assign({}, sec, { title: "" });
      const box = el("div", "msec");
      if (sec.title) { const h = el("h4", curTab === "sweet" ? "m-h1" : "m-h2", sec.title); if (sec.note) h.appendChild(el("small", "", sec.note)); h.style.fontSize = curTab === "sweet" ? "26px" : ""; box.appendChild(h); }
      (sec.items || []).forEach(it => box.appendChild(itemEl(it)));
      (sec.sub || []).forEach(sub => { box.appendChild(el("h5", "m-sub", sub.title)); sub.items.forEach(it => box.appendChild(itemEl(it))); });
      grid.appendChild(box);
    });
    wrap.appendChild(grid);
  }
  body.appendChild(wrap);
}
function itemEl(it) {
  const m = el("div", "mi"), r = el("div", "mi-r"), n = el("span", "mi-n", it.name);
  if (it.note) n.appendChild(el("i", "", it.note));
  r.appendChild(n); r.appendChild(el("span", "mi-l")); r.appendChild(el("span", "mi-p", it.price)); m.appendChild(r);
  if (it.desc) m.appendChild(el("p", "mi-d", it.desc.join(" ")));
  return m;
}

/* ---------- reservation form (real Formspree submission) ---------- */
const form = $("#rf"), msgBox = $("#formMsg"), sendBtn = $("#sendBtn");
let errState = {}, submitting = false, lastSummary = null;
const val = id => $("#" + id).value.trim();
(function initFields() {
  const today = new Date(); const iso = new Date(today.getTime() - today.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  $("#f_date").min = iso;
  const g = $("#f_guests");
  // digits only, any size, no maximum; the value is never altered beyond stripping non-digits / leading zeros
  g.addEventListener("input", () => { const c = g.value.replace(/\D+/g, "").replace(/^0+(?=\d)/, ""); if (c !== g.value) g.value = c; });
  g.addEventListener("beforeinput", e => { if (e.data && /\D/.test(e.data) && e.inputType === "insertText") e.preventDefault(); });
  $$("input,textarea", form).forEach(i => i.addEventListener("input", () => { if (errState[i.name]) { delete errState[i.name]; renderErrors(); } }));
})();
function validate() {
  const e = {};
  if (val("f_name").length < 2) e.name = "e_name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("f_email"))) e.email = "e_email";
  const ph = val("f_phone"); if (!/^\+?[\d\s().\-]{7,}$/.test(ph) || ph.replace(/\D/g, "").length < 7) e.phone = "e_phone";
  if (!$("#f_date").value) e.date = "e_date"; else if ($("#f_date").value < $("#f_date").min) e.date = "e_date";
  if (!$("#f_time").value) e.time = "e_time";
  if (!/^[1-9]\d*$/.test(val("f_guests"))) e.guests = "e_guests";
  if (!$("#f_ok").checked) e.confirmed = "e_ok";
  return e;
}
const FIELD_OF = { name: "f_name", email: "f_email", phone: "f_phone", date: "f_date", time: "f_time", guests: "f_guests", confirmed: "f_ok" };
const ERR_SLOT = { name: "name", email: "email", phone: "phone", date: "date", time: "time", guests: "guests", confirmed: "ok" };
function renderErrors() {
  $$("[data-e]", form).forEach(s => s.textContent = "");
  $$("[aria-invalid]", form).forEach(i => i.removeAttribute("aria-invalid"));
  Object.entries(errState).forEach(([f, key]) => {
    const s = $('[data-e="' + ERR_SLOT[f] + '"]', form); if (s) s.textContent = t(key);
    const inp = $("#" + FIELD_OF[f]); if (inp) inp.setAttribute("aria-invalid", "true");
  });
}
function showMsg(kind, html) { msgBox.className = "form-msg" + (kind ? " " + kind : ""); msgBox.textContent = ""; if (html) { msgBox.appendChild(html); } }
function errMsg(key) {
  const f = document.createDocumentFragment(); f.appendChild(document.createTextNode(t(key) + " "));
  if (key === "e_send") { const a = el("a", "", FH.phoneDisplay); a.href = "tel:" + FH.phoneTel; f.appendChild(a); f.appendChild(document.createTextNode(" · ")); const b = el("a", "", FH.email); b.href = "mailto:" + FH.email; f.appendChild(b); }
  return f;
}
form.addEventListener("submit", async ev => {
  ev.preventDefault();
  if (submitting) return;                       // no duplicate submissions
  showMsg("", null);
  errState = validate(); renderErrors();
  const first = Object.keys(errState)[0];
  if (first) { $("#" + FIELD_OF[first]).focus({ preventScroll: false }); return; }
  submitting = true; sendBtn.classList.add("busy"); sendBtn.disabled = true; $("#sendBtn .lbl").textContent = t("sending");
  const data = {
    name: val("f_name"), email: val("f_email"), phone: val("f_phone"), date: $("#f_date").value, time: $("#f_time").value,
    guests: val("f_guests"), message: $("#f_msg").value.trim(), payment: form.payment.value
  };
  const fd = new FormData();
  fd.set("name", data.name); fd.set("email", data.email); fd.set("phone", data.phone);
  fd.set("date", data.date); fd.set("time", data.time); fd.set("guests", data.guests);   // exact number, as typed
  fd.set("message", data.message || "(none)"); fd.set("payment_preference", data.payment);
  fd.set("location", "Fish House Al Aachabe – Gueliz"); fd.set("site_language", lang);
  fd.set("_subject", "New reservation · Gueliz · " + data.name + " · " + data.guests + " guest(s) · " + data.date + " " + data.time);
  fd.set("_gotcha", form._gotcha.value);
  try {
    const res = await fetch(FH.formEndpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
    if (res.ok) { lastSummary = data; showSuccess(); }
    else { showMsg("err", errMsg("e_send")); }
  } catch (err) { showMsg("err", errMsg("e_net")); }
  finally { submitting = false; sendBtn.classList.remove("busy"); sendBtn.disabled = false; $("#sendBtn .lbl").textContent = t("btn_send"); }
});
function showSuccess() {
  form.hidden = true; $("#done").hidden = false; renderSummary(); $("#done").focus();
  $("#done").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "center" });
}
function renderSummary() {
  const dl = $("#sum"); dl.textContent = "";
  if (!lastSummary) return;
  const d = lastSummary, pay = d.payment === "Deposit via WhatsApp" ? t("p_wa") : t("p_rest");
  [["l_name", d.name], ["l_date", d.date], ["l_time", d.time], ["l_guests", d.guests], ["l_phone", d.phone], ["l_email", d.email], ["l_pay", pay], d.message ? ["l_msg", d.message] : null].filter(Boolean).forEach(([k, v]) => { dl.appendChild(el("dt", "", t(k))); dl.appendChild(el("dd", "", v)); });
}
$("#again").addEventListener("click", () => { form.reset(); errState = {}; renderErrors(); lastSummary = null; $("#done").hidden = true; form.hidden = false; $("#f_name").focus(); });

/* ---------- site chrome: nav, tilt, ambient water, map ---------- */
function initSite() {
  if (siteReady) return; siteReady = true;
  const burger = $("#burger"), links = $("#navlinks");
  burger.addEventListener("click", () => { const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
  $$("a", links).forEach(a => a.addEventListener("click", () => { links.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));
  $$("#site [data-pick]").forEach(b => b.addEventListener("click", () => applyLang(b.dataset.pick)));
  // hero entrance stagger
  $$(".rise").forEach((e, i) => e.style.setProperty("--d", 120 + i * 110));
  // story cards tilt
  const stage = $(".stage");
  if (stage && !RM) {
    stage.addEventListener("pointermove", e => { const r = stage.getBoundingClientRect(); stage.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 14 + "deg"); stage.style.setProperty("--rx", -((e.clientY - r.top) / r.height - .5) * 10 + "deg"); });
    stage.addEventListener("pointerleave", () => { stage.style.setProperty("--ry", "0deg"); stage.style.setProperty("--rx", "0deg"); });
  }
  // lazy Google map (coordinates of the Gueliz place from the supplied Maps link)
  const mb = $("#mapBox");
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); const f = document.createElement("iframe"); f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade"; f.title = t("map_title"); f.src = "https://www.google.com/maps?q=" + FH.guelizLat + "," + FH.guelizLng + "&z=17&output=embed"; mb.appendChild(f); } }, { rootMargin: "400px" });
  io.observe(mb);
  initAmbient();
}
function initAmbient() {
  const wrap = $(".ambient"), cv = $("#amb"); if (!cv || RM) return;
  const ctx = cv.getContext("2d"); let W = 0, H = 0, run = false, last = 0, parts = [];
  const mobile = innerWidth < 760 || navigator.hardwareConcurrency <= 4;
  const N = mobile ? 22 : 46, dpr = Math.min(devicePixelRatio || 1, 1.5);
  function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function mk(i) { const b = Math.random() < .55; return { x: Math.random() * W, y: Math.random() * H, r: b ? 2 + Math.random() * 7 : .6 + Math.random() * 1.1, v: b ? 14 + Math.random() * 30 : 3 + Math.random() * 7, w: Math.random() * 6.28, b }; }
  size(); parts = Array.from({ length: N }, mk);
  addEventListener("resize", () => { size(); });
  function frame(ts) {
    if (!run) return; requestAnimationFrame(frame);
    if (ts - last < 33) return; const dt = Math.min((ts - last) / 1000, .1); last = ts;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.v * dt * (p.b ? 1 : -.4); p.w += dt; p.x += Math.sin(p.w) * (p.b ? 8 : 4) * dt;
      if (p.y < -12) { p.y = H + 10; p.x = Math.random() * W; } if (p.y > H + 12) p.y = -8;
      if (p.b) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.strokeStyle = "rgba(200,232,255,.38)"; ctx.lineWidth = 1; ctx.stroke(); ctx.beginPath(); ctx.arc(p.x - p.r * .3, p.y - p.r * .3, p.r * .22, 0, 6.283); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill(); }
      else { ctx.fillStyle = "rgba(190,225,255,.35)"; ctx.fillRect(p.x, p.y, p.r, p.r); }
    }
  }
  const hero = $(".hero");
  function check() {
    const under = scrollY > hero.offsetHeight * .55; wrap.classList.toggle("on", under);
    const should = under && !document.hidden;
    if (should && !run) { run = true; last = performance.now(); requestAnimationFrame(frame); } else if (!should) run = false;
  }
  addEventListener("scroll", check, { passive: true }); document.addEventListener("visibilitychange", check); check();
}

/* ---------- opening: language → journey → cards → enter ---------- */
const introEl = $("#intro"), siteEl = $("#site"), portal = $("#portal");
function showSite() {
  siteEl.hidden = false; document.body.classList.remove("intro-on");
  initSite(); scrollTo(0, 0);
}
function enterGueliz(rect) {
  if (introEl.dataset.leaving) return; introEl.dataset.leaving = "1";
  try { history.replaceState(null, "", "#gueliz"); } catch (e) {}
  const cx = rect ? rect.left + rect.width / 2 : innerWidth / 2, cy = rect ? rect.top + rect.height / 2 : innerHeight / 2;
  portal.style.setProperty("--px", cx + "px"); portal.style.setProperty("--py", cy + "px");
  const go = () => {
    portal.classList.add("go");
    setTimeout(() => { showSite(); if (intro) { intro.dispose(); intro = null; } introEl.classList.add("gone"); portal.classList.add("fade"); setTimeout(() => { portal.className = ""; portal.removeAttribute("style"); introEl.hidden = true; }, 800); $("#top h1").focus && 0; }, 920);
  };
  if (intro && intro.diveTo) { intro.diveTo("gueliz"); setTimeout(go, 650); } else go();
}
function enterMajorelle(rect) {
  if (introEl.dataset.leaving) return; introEl.dataset.leaving = "1";
  const cx = rect ? rect.left + rect.width / 2 : innerWidth / 2, cy = rect ? rect.top + rect.height / 2 : innerHeight / 2;
  portal.style.setProperty("--px", cx + "px"); portal.style.setProperty("--py", cy + "px");
  const go = () => { portal.classList.add("go"); setTimeout(() => { location.href = FH.majorelleUrl; }, 760); };
  if (intro && intro.diveTo) { intro.diveTo("majorelle"); setTimeout(go, 550); } else go();
}
addEventListener("pageshow", e => { if (e.persisted && introEl.dataset.leaving) location.reload(); });

function bindCard(a, fn) {
  a.addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); fn(a.getBoundingClientRect()); });
}
bindCard($("#locGue"), enterGueliz); bindCard($("#locMaj"), enterMajorelle);

function pickLanguage(l) {
  applyLang(l);
  $("#langScreen").classList.add("out");
  $("#introUI").hidden = false;
  startJourney();
}
$$("#langScreen [data-pick], #introUI [data-pick]").forEach(b => b.addEventListener("click", () => {
  if (b.closest("#langScreen")) pickLanguage(b.dataset.pick); else applyLang(b.dataset.pick);
}));

let journeyStarted = false, sceneState = "loading"; // loading | ready | failed
function showFallbackCards() {
  introEl.classList.remove("gl"); introEl.classList.add("ready"); $("#locs").hidden = false; $("#skipIntro").classList.add("hide");
  $("#langScreen").classList.add("out"); $("#langScreen").classList.remove("loading"); $("#lsLoad").hidden = true; $("#introUI").hidden = false;
}
function startJourney() {
  if (journeyStarted) return; journeyStarted = true;
  if (sceneState === "failed") return showFallbackCards();
  if (sceneState === "loading") { const ld = $("#lsLoad"); ld.hidden = false; ld.textContent = t("intro_loading"); $("#langScreen").classList.remove("out"); $("#langScreen").classList.add("loading"); }
  const go = () => {
    if (sceneState === "failed") return showFallbackCards();
    $("#langScreen").classList.add("out"); $("#langScreen").classList.remove("loading"); $("#lsLoad").hidden = true;
    $("#locs").hidden = false;
    intro.start({ skipJourney: params.has("locations"), scrub: params.get("tl") });
  };
  if (sceneState === "ready") go(); else window.__fhGo = go;
}
$("#skipIntro").addEventListener("click", () => intro && intro.skip());
addEventListener("keydown", e => { if (e.key === "Escape" && intro && !introEl.classList.contains("ready")) intro.skip(); });

async function bootIntro() {
  if (RM || params.has("nogl")) { sceneState = "failed"; if (journeyStarted) showFallbackCards(); return; }
  try {
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) throw new Error("no webgl");
    const mod = await import("./intro.js");
    intro = await mod.createIntro({
      fixedDt: params.get("fixed") ? 1 / 30 : 0,
      canvas: $("#gl"), root: introEl, cards: { majorelle: $("#locMaj"), gueliz: $("#locGue") }, config: FH,
      getLang: () => lang, getStrings: () => TR[lang], onReady: () => { introEl.classList.add("ready"); },
      onFail: () => { sceneState = "failed"; introEl.classList.remove("gl"); if (journeyStarted) showFallbackCards(); },
      onSkipAvailable: v => $("#skipIntro").classList.toggle("hide", !v)
    });
    sceneState = "ready"; introEl.classList.add("gl");
    if (window.__fhGo) { const g = window.__fhGo; window.__fhGo = null; g(); }
  } catch (err) {
    console.warn("[intro] falling back to the static opening:", err && err.message);
    sceneState = "failed"; introEl.classList.remove("gl");
    if (journeyStarted) showFallbackCards();
  }
}

/* ---------- boot ---------- */
fillContact(); applyLang(lang, false);
const hash = location.hash;
const direct = ["#gueliz", "#site", "#top", "#about", "#menu", "#location", "#reserve"].includes(hash) || params.has("skip");
if (direct) {
  introEl.hidden = true; showSite();
  if (hash && hash !== "#gueliz" && hash !== "#site") setTimeout(() => { const t0 = document.querySelector(hash); t0 && t0.scrollIntoView(); }, 60);
} else {
  setTimeout(bootIntro, 30);
  if (hadSaved && !params.has("pick")) { $("#introUI").hidden = false; setTimeout(startJourney, 0); }
}
window.__fh = { applyLang, get intro() { return intro; }, enterGueliz };
