(function () {
  var calm0 = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm0 && "IntersectionObserver" in window) document.documentElement.classList.add("js");
  var S = window.SALON, page = document.body.dataset.page;
  var nav = [["index.html","Home"],["services.html","Services"],["gallery.html","Gallery"],["about.html","About"],["visit.html","Visit"]];
  function esc(t){var d=document.createElement("div");d.textContent=t;return d.innerHTML;}
  // Owner-only draft bar: add ?preview to any page link. It sticks for the tab; ?preview=off clears it.
  function isPreview(){
    try {
      var q = /[?&]preview(=([^&]*))?/.exec(location.search);
      if (q) { if (q[2] === "off") sessionStorage.removeItem("lgPreview"); else sessionStorage.setItem("lgPreview", "1"); }
      return sessionStorage.getItem("lgPreview") === "1";
    } catch (e) { return !!/[?&]preview(?!=off)/.test(location.search); }
  }
  var tbc = '<span class="tbc">To be confirmed</span>';

  document.getElementById("site-header").innerHTML =
    '<a class="skip" href="#main">Skip to content</a>' +
    '<div class="bar"><a class="brand" href="index.html"><img class="brand-mark" src="assets/logo.svg" alt="" width="30" height="46"><span class="brand-text">' + esc(S.name) + '<span class="brand-by">by ' + esc(S.owner.name) + '</span></span></a>' +
    '<button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>' +
    '<nav id="nav" aria-label="Main">' + nav.map(function(n){
      return '<a href="'+n[0]+'"'+(n[0].indexOf(page)===0?' aria-current="page"':'')+'>'+n[1]+'</a>';
    }).join("") + '</nav>' +
    '<a class="btn" href="'+S.bookingUrl+'">Book now</a></div>' +
    (isPreview() ? '<p class="review-banner">OWNER PREVIEW: content from the public GlossGenius page, awaiting owner review. Clients do not see this bar.</p>' : '');

  document.getElementById("site-footer").innerHTML =
    '<p><strong>' + esc(S.name) + '</strong> · ' + esc(S.owner.name) + ', ' + esc(S.owner.role.toLowerCase()) + ' · ' + (S.location.city ? esc(S.location.city) : tbc) + '</p>' +
    '<p>' + (S.phone ? '<a href="tel:' + esc(S.phone.tel) + '">' + esc(S.phone.display) + '</a>' : '') +
      (S.social.instagram ? ' · <a href="https://www.instagram.com/' + esc(S.social.instagram) + '/" target="_blank" rel="noopener">Instagram</a>' : '') +
      (S.social.tiktok ? ' · <a href="https://www.tiktok.com/@' + esc(S.social.tiktok) + '" target="_blank" rel="noopener">TikTok</a>' : '') + '</p>' +
    '<p class="ft-where">' + esc(S.location.address) + ' · <a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(S.location.address) + '" target="_blank" rel="noopener">Directions</a></p>' +
    '<p class="ft-hours">' + S.hours.filter(function (h) { return h.open !== null; }).map(function (h) { return esc(h.day.slice(0, 3)) + ' ' + esc(h.text); }).join(" · ") + '</p>' +
    '<p><a class="btn ft-book" href="'+S.bookingUrl+'">Book an appointment</a> <a class="old-site" href="'+S.oldSiteUrl+'" target="_blank" rel="noopener">Old website <span aria-hidden="true">\u2197</span></a></p>';

  // the bar stays pinned; it gets slimmer once the page is scrolled
  var bar = document.querySelector(".bar");
  function onBar() { bar.classList.toggle("is-scrolled", (window.scrollY || 0) > 30); }
  window.addEventListener("scroll", onBar, { passive: true }); onBar();
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.getElementById("nav").classList.contains("open")) { setMenu(false); document.querySelector(".menu-btn").focus(); } });

  var btn = document.querySelector(".menu-btn"), n = document.getElementById("nav");
  function setMenu(open) { n.classList.toggle("open", open); btn.setAttribute("aria-expanded", open); btn.textContent = open ? "Close" : "Menu"; }
  btn.addEventListener("click", function(){ setMenu(!n.classList.contains("open")); });
  // tapping anywhere else, or a link in the menu, closes it
  document.addEventListener("click", function (e) {
    if (n.classList.contains("open") && !n.contains(e.target) && !btn.contains(e.target)) setMenu(false);
  });
  n.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });

  document.querySelectorAll("[data-book]").forEach(function(a){
    a.href = S.bookingUrl;
  });

  // home fact strip: built from content.js so prices and place stay in one spot
  var fx = document.querySelector("[data-facts]");
  if (fx) {
    var flat = []; window.SERVICES.forEach(function (g) { g.items.forEach(function (i) { flat.push({ n: i.name, p: i.price, c: g.cat, d: i.duration }); }); });
    var num = function (p) { return p ? parseFloat(String(p).replace(/[^0-9.]/g, "")) : NaN; };
    var consult = flat.filter(function (i) { return /^Consultation$/i.test(i.n); })[0];
    var cut = flat.filter(function (i) { return /Women's Haircut/i.test(i.n); })[0];
    var bits = [];
    if (consult && num(consult.p) === 0) bits.push("Free " + (consult.d ? consult.d + "-min " : "") + "consult");
    if (cut && cut.p) bits.push("Cuts from $" + num(cut.p));
    var color = flat.filter(function (i) { return /^Color Retouch & Style$/i.test(i.n); })[0];
    if (color && num(color.p) > 0) bits.push("Color from $" + num(color.p));
    bits.push("Blue Salon Suites, " + S.location.city.replace(/,.*/, ""));
    fx.textContent = bits.join(" \u00b7 ");
  }

  var el = document.getElementById("services");
  if (el) {
    var chips = document.getElementById("chips");
    function card(s) {
      return '<article class="svc-card"><h3>' + esc(s.name) + '</h3>' +
        '<div class="svc-top"><span class="svc-price">' + esc(s.price || "") + '</span>' +
        (s.duration ? '<span class="svc-time">' + s.duration + ' min</span>' : '') +
        '<a class="svc-book" href="book.html?s=' + all.indexOf(s) + '" aria-label="Book ' + esc(s.name) + '">Book <span aria-hidden="true">\u2192</span></a></div>' +
        (s.desc ? '<p class="svc-desc">' + esc(s.desc) + '</p>' : '') + '</article>';
    }
    var all = [];
    window.SERVICES.forEach(function (g) { g.items.forEach(function (i) { i.cat = g.cat; all.push(i); }); });
    function show(cat, first) {
      el.innerHTML = '<div class="svc-grid">' + all.filter(function (i) { return cat === "All" || i.cat === cat; }).map(card).join("") + '</div>';
      if (!first) el.querySelectorAll(".rv").forEach(function (c) { c.classList.add("in", "done"); });
      if (chips) chips.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cat === cat); });
    }
    if (chips) {
      chips.innerHTML = ["All"].concat(window.SERVICES.map(function (g) { return g.cat; })).map(function (c) {
        return '<button type="button" data-cat="' + esc(c) + '" aria-pressed="false">' + esc(c) + '</button>';
      }).join("");
      chips.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) show(b.dataset.cat); });
    }
    var want = (/[?&]cat=([^&]*)/.exec(location.search) || [])[1];
    want = want ? decodeURIComponent(want.replace(/\+/g, " ")) : "";
    var hasCat = window.SERVICES.some(function (g) { return g.cat === want; });
    show(hasCat ? want : "All", true);
    el.addEventListener("keydown", function () {});
  }

  var gal = document.getElementById("gallery");
  if (gal) {
    var gchips = document.getElementById("gchips");
    var items = window.GALLERY;
    var tags = [];
    items.forEach(function (g) { (g.tags || []).forEach(function (t) { if (tags.indexOf(t) < 0) tags.push(t); }); });
    var order = ["Blonde", "Brunette", "Red", "Highlights", "Bobs", "Extensions", "Process", "Before & After", "Braids", "Vivid color", "Kids"];
    tags.sort(function (a, b) { var x = order.indexOf(a), y = order.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    var dlg = document.getElementById("lightbox"), cur = [], at = 0;
    function tile(g, i) {
      var cap = g.caption ? '<figcaption>' + esc(g.caption) + '</figcaption>' : '';
      var tg = esc((g.tags || []).join("|"));
      if (!g.src) {
        return '<figure class="rv" data-tags="' + tg + '"><div class="ph" role="img" aria-label="Photo coming soon"><strong>' + esc((g.tags || ["Photo"])[0]) + '</strong><span>Photo coming soon</span></div>' + cap + '</figure>';
      }
      return '<figure class="rv" data-tags="' + tg + '"><button type="button" class="tile" data-i="' + i + '" aria-label="Enlarge photo' +
        (g.caption ? ': ' + esc(g.caption.slice(0, 60)) : '') + '"><img src="' + esc(g.thumb || g.src) + '" alt="' + esc(g.alt) + '" loading="lazy" decoding="async"' + (g.pos ? ' style="object-position:' + esc(g.pos) + '"' : '') + '></button>' + cap + '</figure>';
    }
    function showGallery(tag) {
      cur = items.filter(function (g) { return tag === "All" || (g.tags || []).indexOf(tag) >= 0; });
      gal.innerHTML = cur.map(function (g) { return tile(g, items.indexOf(g)); }).join("");
      gal.querySelectorAll(".rv").forEach(function (f) { f.classList.add("in", "done"); });
      if (gchips) gchips.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.tag === tag); });
    }
    if (gchips) {
      gchips.innerHTML = ["All"].concat(tags).map(function (t) {
        return '<button type="button" data-tag="' + esc(t) + '" aria-pressed="false">' + esc(t) + '</button>';
      }).join("");
      gchips.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) showGallery(b.dataset.tag); });
    }
    showGallery("All");
    window.__galleryFilter = showGallery;

    // tap to enlarge: native dialog, Esc closes, arrow keys and buttons move between the photos shown
    function open(i) {
      var shown = cur.filter(function (g) { return g.src; });
      var g = items[i]; at = shown.indexOf(g);
      paint(shown);
      if (!dlg.open) dlg.showModal();
    }
    function paint(shown) {
      var g = shown[at];
      dlg.querySelector("img").src = g.src; dlg.querySelector("img").alt = g.alt || "";
      dlg.querySelector("figcaption").textContent = g.caption || "";
      dlg.querySelector(".nav").hidden = shown.length < 2;
    }
    function step(d) {
      var shown = cur.filter(function (g) { return g.src; });
      at = (at + d + shown.length) % shown.length; paint(shown);
    }
    gal.addEventListener("click", function (e) { var b = e.target.closest(".tile"); if (b) open(+b.dataset.i); });
    if (dlg) {
      dlg.querySelector(".close").addEventListener("click", function () { dlg.close(); });
      dlg.querySelector(".prev").addEventListener("click", function () { step(-1); });
      dlg.querySelector(".next").addEventListener("click", function () { step(1); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") step(-1); else if (e.key === "ArrowRight") step(1);
      });
    }
  }

  // gold mirror emblem above the footer: stacked gold layers spin in real 3D
  var foot = document.getElementById("site-footer");
  if (foot) {
    var em = document.createElement("div"); em.className = "emblem"; em.setAttribute("aria-hidden", "true");
    var layers = "";
    for (var li = -4; li <= 4; li++) layers += '<i class="rim" style="transform:translateZ(' + li * 1.6 + 'px)"></i>';
    for (var lj = -3; lj <= 3; lj++) layers += '<i class="grip" style="transform:translateZ(' + lj * 1.4 + 'px)"></i>';
    em.innerHTML = '<div class="emb"><div class="emb-in">' + layers +
      '<i class="face" style="transform:translateZ(1px)"></i><i class="face" style="transform:rotateY(180deg) translateZ(1px)"></i></div></div>';
    foot.parentNode.insertBefore(em, foot);
  }

  // (the hover tilt on cards and photos was removed on purpose: calmer, less busy)

  // how each fact is written on the page; anything not listed here is plain text
  function linkOut(href, text) { return '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(text) + '</a>'; }
  var FACT = {
    "location.address": function (v) { return esc(v) + '<br>' + linkOut("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(v), "Get directions"); },
    "phone": function (v) { return '<a href="tel:' + esc(v.tel) + '">' + esc(v.display) + '</a> · <a href="sms:' + esc(v.tel) + '">Text us</a>'; },
    "email": function (v) { return '<a href="mailto:' + esc(v) + '">' + esc(v) + '</a>'; },
    "hours": function (v) {
      return '<ul class="hours">' + v.map(function (h) { return '<li><span>' + esc(h.day) + '</span><span>' + esc(h.text) + '</span></li>'; }).join("") + '</ul>';
    },
    "social": function (v) {
      var out = [];
      if (v.instagram) out.push(linkOut("https://www.instagram.com/" + v.instagram + "/", "Instagram @" + v.instagram));
      if (v.tiktok) out.push(linkOut("https://www.tiktok.com/@" + v.tiktok, "TikTok @" + v.tiktok));
      if (v.facebook) out.push(linkOut(v.facebook, "Facebook"));
      return out.join(" · ");
    },
    "owner.bio": function (v) { return v.split("\n\n").map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(""); },
    "owner.products": function (v) { return esc(v) + ' ' + linkOut(S.owner.storeUrl, "Shop her online store"); }
  };
  document.querySelectorAll("[data-fact]").forEach(function(e){
    var key = e.dataset.fact;
    var v = key.split(".").reduce(function(o,k){return o && o[k];}, S);
    e.innerHTML = v ? (FACT[key] ? FACT[key](v) : esc(v)) : tbc;
  });


  // before/after slider: an invisible range input sits over the photos, so touch, mouse and keyboard all work
  document.querySelectorAll(".ba").forEach(function (b) {
    var r = b.querySelector("input[type=range]");
    var cur = +r.value, raf = 0, calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function paint() { b.style.setProperty("--pos", cur.toFixed(2) + "%"); var v = Math.round(+r.value); r.setAttribute("aria-valuetext", v <= 2 ? "Showing the after photo" : v >= 98 ? "Showing the before photo" : v + " percent before, the rest after"); }
    // the line eases toward the pointer instead of jumping, so it glides
    function step() {
      var t = +r.value, d = t - cur;
      if (Math.abs(d) < 0.05) { cur = t; raf = 0; } else { cur += d * 0.14; raf = requestAnimationFrame(step); }
      paint();
    }
    function set() { if (calm) { cur = +r.value; paint(); } else if (!raf) raf = requestAnimationFrame(step); }
    r.step = "0.1"; r.addEventListener("input", set); paint();
  });

  // video loops: load and play only near the screen, pause when far away; reduced-motion users keep the poster
  var calmVideo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vids = Array.prototype.slice.call(document.querySelectorAll("video[data-src]:not([data-tap])"));
  document.querySelectorAll("video[data-tap]").forEach(function (v) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "loop-play"; b.setAttribute("aria-label", "Play: " + (v.getAttribute("aria-label") || "video"));
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>';
    v.insertAdjacentElement("afterend", b);
    b.addEventListener("click", function () {
      if (!v.getAttribute("src")) v.setAttribute("src", v.dataset.src);
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); b.classList.add("is-on"); b.setAttribute("aria-label", "Pause: " + (v.getAttribute("aria-label") || "video")); }
      else { v.pause(); b.classList.remove("is-on"); b.setAttribute("aria-label", "Play: " + (v.getAttribute("aria-label") || "video")); }
    });
  });
  var vidsHeld = false;
  var loopsBox = document.querySelector(".loops");
  if (loopsBox && !calmVideo) {
    var vbtn = document.createElement("button");
    vbtn.type = "button"; vbtn.className = "btn alt vid-toggle"; vbtn.textContent = "Pause videos"; vbtn.setAttribute("aria-pressed", "false");
    vbtn.addEventListener("click", function () {
      vidsHeld = !vidsHeld; vbtn.setAttribute("aria-pressed", vidsHeld); vbtn.textContent = vidsHeld ? "Play videos" : "Pause videos";
      if (vidsHeld) vids.forEach(function (v) { v.pause(); }); else checkVideos();
    });
    var lh = loopsBox.parentNode.querySelector("h2");
    if (lh) { var row = document.createElement("div"); row.className = "sec-row"; lh.parentNode.insertBefore(row, lh); row.appendChild(lh); row.appendChild(vbtn); }
    else loopsBox.insertAdjacentElement("afterend", vbtn);
  }
  function checkVideos() {
    var vh = window.innerHeight || 800;
    vids.forEach(function (v) {
      if (calmVideo || vidsHeld) return;
      var r = v.getBoundingClientRect(), near = r.bottom > -vh * 0.3 && r.top < vh * 1.3;
      if (near) {
        if (!v.getAttribute("src")) v.setAttribute("src", v.dataset.src);
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (v.getAttribute("src") && !v.paused) { v.pause(); }
    });
  }
  if (vids.length) {
    window.addEventListener("scroll", checkVideos, { passive: true });
    window.addEventListener("resize", checkVideos);
    window.addEventListener("load", checkVideos);
    setInterval(checkVideos, 600);
    checkVideos();
  }

  // entrance: rise and fade once, staggered inside each parent. Checked on scroll, so it never depends on observers.
  var pending = [];
  function show1(t) {
    var sib = Array.prototype.indexOf.call(t.parentNode.children, t);
    t.style.transitionDelay = Math.min(sib, 8) * 70 + "ms";
    t.classList.add("in");
    setTimeout(function () { t.style.transitionDelay = ""; t.classList.add("done"); }, 1100 + Math.min(sib, 8) * 70);
  }
  function check() {
    var vh = window.innerHeight || 800;
    pending = pending.filter(function (t) {
      var r = t.getBoundingClientRect();
      if (r.top < vh * 1.5) { show1(t); return false; }
      return true;
    });
  }
  function reveal(root) {
    var els = Array.prototype.slice.call(root.querySelectorAll(".rv:not(.in)"));
    if (!document.documentElement.classList.contains("js")) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    pending = pending.concat(els);
    check();
  }
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; check(); }); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", check);
  setInterval(check, 400); // catches layout shifts as images load
  window.__reveal = reveal;
  reveal(document);
})();
