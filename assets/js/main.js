(function () {
  "use strict";

  /* ---------- Settings ---------- */
  var BOOKING_EMAIL = "harmony.makarska@gmail.com";
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/" + BOOKING_EMAIL;

  var PHOTOS = [
    [50, "sunset"], [6, "terrace"], [10, "living"], [27, "bedroom"], [45, "sunset"],
    [3, "terrace"], [43, "living"], [30, "bedroom"], [37, "sunset"], [13, "living"],
    [2, "terrace"], [34, "bathroom"], [39, "sunset"], [15, "living"], [41, "bedroom"],
    [9, "terrace"], [47, "sunset"], [19, "living"], [38, "bedroom"], [1, "terrace"],
    [42, "living"], [36, "sunset"], [29, "bedroom"], [33, "bathroom"], [8, "terrace"],
    [49, "sunset"], [14, "living"], [5, "terrace"], [44, "sunset"], [18, "living"],
    [46, "sunset"], [40, "living"], [12, "living"], [35, "sunset"]
  ];

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Language ---------- */
  var EN = {};
  $$("[data-i18n]").forEach(function (el) { EN[el.getAttribute("data-i18n")] = el.textContent; });
  $$("[data-i18n-alt]").forEach(function (el) { EN[el.getAttribute("data-i18n-alt")] = el.alt; });
  $$("[data-i18n-aria]").forEach(function (el) { EN[el.getAttribute("data-i18n-aria")] = el.getAttribute("aria-label"); });
  EN["meta.title"] = document.title;
  EN["meta.desc"] = $('meta[name="description"]').content;
  Object.assign(I18N.en, EN, I18N.en);

  var lang = "en";
  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }

  function setLang(l) {
    if (!I18N[l]) l = "en";
    lang = l;
    document.documentElement.lang = l;
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-alt]").forEach(function (el) { el.alt = t(el.getAttribute("data-i18n-alt")); });
    $$("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    document.title = t("meta.title");
    $('meta[name="description"]').content = t("meta.desc");
    $$(".lang button").forEach(function (b) { b.setAttribute("aria-current", b.dataset.lang === l ? "true" : "false"); });
    $$(".grid img").forEach(function (img) { img.alt = t("alt.cat." + img.dataset.cat); });
    updateNights();
    if (sunsetEl) renderSunset();
    try { localStorage.setItem("hv-lang", l); } catch (e) {}
  }

  $$(".lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });

  /* ---------- Header ---------- */
  var header = $(".site-header");
  var hero = $(".hero");
  function onScroll() { header.classList.toggle("is-solid", window.scrollY > hero.offsetHeight - 80); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Noon / Sunset ---------- */
  $$(".daytime-switch button").forEach(function (b) {
    b.addEventListener("click", function () {
      hero.dataset.mode = b.dataset.time;
      $$(".daytime-switch button").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
    });
  });

  /* ---------- Gallery ---------- */
  var grid = $("#grid");
  PHOTOS.forEach(function (p, i) {
    var li = document.createElement("li");
    li.dataset.cat = p[1] === "sunset" ? "terrace" : p[1];
    var btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.index = i;
    var img = document.createElement("img");
    img.src = "assets/img/h-" + p[0] + "-960.webp";
    img.loading = "lazy";
    img.decoding = "async";
    img.dataset.cat = p[1];
    img.dataset.full = "assets/img/h-" + p[0] + "-1920.webp";
    img.alt = "";
    btn.appendChild(img);
    li.appendChild(btn);
    if (i >= 9) li.classList.add("extra");
    grid.appendChild(li);
  });
  var more = $("#more");
  function expand() { grid.classList.remove("is-collapsed"); more.parentNode.hidden = true; }
  more.addEventListener("click", expand);
  $(".m-all").addEventListener("click", expand);


  $$(".filters button").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.filter;
      if (f !== "all") expand();
      $$(".filters button").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      $$("li", grid).forEach(function (li) { li.hidden = !(f === "all" || li.dataset.cat === f); });
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = $("#lightbox"), lbImg = $("img", lb), lbCount = $(".lb-count", lb);
  var current = 0, lastFocus = null;
  function visibleItems() { return $$("li:not([hidden]) img", grid).filter(function (img) { return !(grid.classList.contains("is-collapsed") && img.closest(".extra")); }); }
  function show(i) {
    var items = visibleItems();
    current = (i + items.length) % items.length;
    lbImg.src = items[current].dataset.full;
    lbImg.alt = items[current].alt;
    lbCount.textContent = (current + 1) + " / " + items.length;
  }
  function openLb(img) {
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    show(visibleItems().indexOf(img));
    $(".lb-close", lb).focus();
  }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  grid.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) openLb($("img", b)); });
  $(".lb-close", lb).addEventListener("click", closeLb);
  $(".lb-prev", lb).addEventListener("click", function () { show(current - 1); });
  $(".lb-next", lb).addEventListener("click", function () { show(current + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "Tab") {
      var f = $$("button", lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var touchX = null;
  lb.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Mosaic opens the viewer ---------- */
  $$(".mosaic [data-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      $('.filters [data-filter="all"]').click();
      expand();
      openLb($$("img", grid)[+b.dataset.open]);
    });
  });

  /* ---------- Map (loads only when asked) ---------- */
  var map = $(".map");
  $(".map-consent").addEventListener("click", function () {
    var f = $("iframe", map);
    f.src = f.dataset.src;
    map.classList.add("is-loaded");
  });

  /* ---------- Booking form ---------- */
  var form = $("#booking-form");
  var cin = $("#checkin"), cout = $("#checkout"), nightsEl = $("#nights"), errEl = $("#form-error");
  var guests = $("#guests");

  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var today = new Date();
  cin.min = iso(today);
  cout.min = iso(new Date(today.getTime() + 86400000));

  function nights() {
    if (!cin.value || !cout.value) return 0;
    return Math.round((new Date(cout.value) - new Date(cin.value)) / 86400000);
  }
  function nightsLabel(n) {
    if (lang === "hr") {
      var m10 = n % 10, m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return t("js.nights1", { n: n });
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return t("js.nights234", { n: n });
      return t("js.nights", { n: n });
    }
    return t(n === 1 ? "js.nights1" : "js.nights", { n: n });
  }
  function updateNights() {
    var n = nights();
    nightsEl.textContent = n > 0 ? nightsLabel(n) : "";
  }
  cin.addEventListener("change", function () {
    if (cin.value) {
      var next = new Date(cin.value); next.setDate(next.getDate() + 1);
      cout.min = iso(next);
      if (!cout.value || cout.value <= cin.value) cout.value = iso(next);
    }
    updateNights();
  });
  cout.addEventListener("change", updateNights);

  // Both apartments allow up to 4 adults
  function syncGuests() {
    var both = form.apartment.value === "Both";
    var max = both ? 4 : 2, val = Math.min(+guests.value || 2, max);
    guests.innerHTML = "";
    for (var i = 1; i <= max; i++) { var o = document.createElement("option"); o.textContent = i; if (i === val) o.selected = true; guests.appendChild(o); }
  }
  $$('input[name="apartment"]').forEach(function (r) { r.addEventListener("change", syncGuests); });

  function fail(msg, el) {
    errEl.textContent = msg;
    if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); }
    return false;
  }
  function validate() {
    $$("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
    errEl.textContent = "";
    var req = [cin, cout, $("#name"), $("#email")];
    var empty = req.filter(function (el) { return !el.value.trim(); });
    if (empty.length) { empty.forEach(function (el) { el.setAttribute("aria-invalid", "true"); }); return fail(t("js.err.required"), empty[0]); }
    if (cin.value < iso(today)) return fail(t("js.err.past"), cin);
    if (nights() < 1) return fail(t("js.err.dates"), cout);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("#email").value.trim())) return fail(t("js.err.email"), $("#email"));
    if (!form.consent.checked) return fail(t("js.err.consent"), form.consent);
    return true;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;
    var btn = $('button[type="submit"]', form);
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = t("js.sending");

    var name = $("#name").value.trim(), email = $("#email").value.trim();
    var payload = {
      _subject: "Booking request: " + cin.value + " to " + cout.value + " (" + nights() + " nights), " + name,
      _template: "table",
      _captcha: "false",
      _replyto: email,
      Apartment: form.apartment.value,
      "Check-in": cin.value,
      "Check-out": cout.value,
      Nights: nights(),
      Adults: guests.value,
      Name: name,
      Email: email,
      Phone: $("#phone").value.trim() || "-",
      Message: $("#message").value.trim() || "-",
      "Site language": lang.toUpperCase()
    };

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== "true") throw new Error(j.message || "send failed"); }); })
      .then(function () {
        var done = document.createElement("div");
        done.className = "form-done";
        done.setAttribute("role", "status");
        done.tabIndex = -1;
        var h = document.createElement("h3"); h.textContent = t("js.done.title");
        var p = document.createElement("p"); p.textContent = t("js.done.text", { name: name.split(" ")[0], email: email });
        done.appendChild(h); done.appendChild(p);
        form.replaceWith(done);
        done.focus();
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = label;
        errEl.textContent = t("js.err.send");
      });
  });

  /* ---------- Sunset time in Makarska (NOAA approximation) ---------- */
  function sunsetUTC(date) {
    var lat = 43.2967, lng = 17.0178, rad = Math.PI / 180;
    var y = date.getUTCFullYear();
    var day = Math.floor((Date.UTC(y, date.getUTCMonth(), date.getUTCDate()) - Date.UTC(y, 0, 0)) / 86400000);
    var g = 2 * Math.PI / 365 * (day - 1 + .5);
    var eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)) / rad;
    var mins = 720 - 4 * (lng - ha) - eqt;
    return new Date(Date.UTC(y, date.getUTCMonth(), date.getUTCDate()) + mins * 60000);
  }
  var sunsetEl = $("#sunset-line");
  function renderSunset() {
    var now = new Date(), s = sunsetUTC(now), key = "sun.today";
    if (s < now) { s = sunsetUTC(new Date(now.getTime() + 86400000)); key = "sun.tomorrow"; }
    var time;
    try { time = s.toLocaleTimeString(lang === "en" ? "en-GB" : lang, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Zagreb" }); }
    catch (e) { time = String(s.getUTCHours() + 1).padStart(2, "0") + ":" + String(s.getUTCMinutes()).padStart(2, "0"); }
    sunsetEl.textContent = "";
    var dot = document.createElement("span"); dot.className = "sun-dot"; dot.setAttribute("aria-hidden", "true");
    var txt = document.createElement("span"); txt.textContent = t(key) + " ";
    var b = document.createElement("b"); b.textContent = time; txt.appendChild(b);
    sunsetEl.appendChild(dot); sunsetEl.appendChild(txt);
  }
  renderSunset();

  /* ---------- Booking card fills the form ---------- */
  var bcIn = $("#bc-in"), bcOut = $("#bc-out"), bcGuests = $("#bc-guests");
  bcIn.min = cin.min; bcOut.min = cout.min;
  bcIn.addEventListener("change", function () {
    if (bcIn.value) {
      var next = new Date(bcIn.value); next.setDate(next.getDate() + 1);
      bcOut.min = iso(next);
      if (!bcOut.value || bcOut.value <= bcIn.value) bcOut.value = iso(next);
    }
  });
  $("#bc-go").addEventListener("click", function () {
    if (bcIn.value) { cin.value = bcIn.value; cin.dispatchEvent(new Event("change")); }
    if (bcOut.value) { cout.value = bcOut.value; cout.dispatchEvent(new Event("change")); }
    guests.value = bcGuests.value;
    $("#book").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setTimeout(function () { (cin.value ? $("#name") : cin).focus({ preventScroll: true }); }, 700);
  });

  /* ---------- Mobile booking bar ---------- */
  var mbar = $("#mbar"), bookSec = $("#book");
  function onBar() {
    var pastHero = window.scrollY > hero.offsetHeight * .8;
    var r = bookSec.getBoundingClientRect(), atBook = r.top < window.innerHeight && r.bottom > 0;
    mbar.classList.toggle("is-on", pastHero && !atBook);
  }
  window.addEventListener("scroll", onBar, { passive: true });

  /* ---------- Start ---------- */
  var saved = null;
  try { saved = localStorage.getItem("hv-lang"); } catch (e) {}
  var browser = (navigator.language || "en").slice(0, 2).toLowerCase();
  var params = new URLSearchParams(location.search);
  setLang(params.get("lang") || saved || (["hr", "bs", "sr"].indexOf(browser) > -1 ? "hr" : browser === "de" ? "de" : "en"));
  $("#year").textContent = new Date().getFullYear();
})();
