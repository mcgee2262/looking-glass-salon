// Booking request: the client picks a service, extras, a preferred time and their details, then can text the
// request to Brandie (sms: link) or go to GlossGenius (SALON.glossGeniusBookUrl) to make the real appointment. Nothing is stored here yet;
// submitLead() is the one place to hand the lead to the looking-glass-crm app once it exists.
(function () {
  var panel = document.getElementById("bk-panel");
  if (!panel) return;
  var sumBody = document.getElementById("bk-sum-body");
  var steps = document.querySelectorAll(".bk-steps li");
  function esc(t) { var d = document.createElement("div"); d.textContent = t == null ? "" : t; return d.innerHTML; }

  // one photo per service: her clients' hair (and a few tool still lifes where no client photo can show the service)
  var D = "assets/book/svc/";
  var SVC_IMG = {
    "Consultation": "consultation", "Women's Haircut & Blow Dry/Style": "womens-cut", "Men's Haircut": "mens-cut",
    "Children's Cut (10 & under)": "childrens-cut", "Shampoo & Blow Dry/Style": "shampoo-blowdry",
    "Color Retouch & Style": "color-retouch", "All-Over Color & Style": "all-over-color", "Gloss/Toner": "gloss-toner",
    "Partial Highlight + Style": "partial-highlight", "Full Highlight & Style": "full-highlight", "Face Frame Highlight & Style": "face-frame", "Balayage + Style": "balayage",
    "Cezanne Keratin Express Treatment": "keratin-express", "Cezanne Keratin Smoothing Treatment": "keratin-smoothing", "Blonde Keratin Treatment": "blonde-keratin",
    "Tape Extension Installation": "tape-install", "Bang Trim": "womens-cut", "Perm + Cut/Style": "womens-cut",
    "Sew-In Micro Weft Removal": "sew-in", "Cezanne Ultimate Blonde Treatment": "blonde-keratin", "Tape Extension Move Up": "tape-moveup", "Sew-In Micro Weft Installation": "sew-in",
    "Add On Full Highlights": "full-highlight", "Add On Face Frame Highlights": "face-frame", "Add On Partial Highlights": "partial-highlight",
    "Add On Color Retouch": "color-retouch", "Extra Product Charge": "add-ons", "Conditioning Treatment": "gloss-toner", "Malibu Treatment": "add-ons"
  };
  var PHOTO = { "Consultation & Cuts": D + "womens-cut.jpg", "Color": D + "all-over-color.jpg", "Highlights & Balayage": D + "balayage.jpg",
    "Add-Ons": D + "add-ons.jpg", "Smoothing Treatments": D + "keratin-express.jpg", "Extensions": D + "tape-install.jpg" };
  var ICON = {
    "Add-Ons": '<path d="M24 6c6 9 12 15 12 22a12 12 0 0 1-24 0c0-7 6-13 12-22z"/>',
    "Smoothing Treatments": '<path d="M8 14c8-6 24 6 32 0M8 24c8-6 24 6 32 0M8 34c8-6 24 6 32 0" fill="none" stroke-width="3" stroke-linecap="round"/>',
    "Extensions": '<path d="M16 6v36M24 6v36M32 6v36" fill="none" stroke-width="3" stroke-linecap="round"/><path d="M12 6h24v6H12z"/>'
  };

  var all = [];
  window.SERVICES.forEach(function (g) { g.items.forEach(function (i) { i.cat = g.cat; all.push(i); }); });
  var addOns = (window.ADDONS || []).map(function (a) { a.cat = "Add-Ons"; return a; });

  var st = { step: 1, cat: "All", svc: null, extras: [], date: null, time: null, who: null };

  function money(p) { var m = /\$(\d+)/.exec(p || ""); return m ? +m[1] : 0; }
  function plus(p) { return /\+/.test(p || ""); }
  function dur(m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + " hr" : "") + (h && r ? " " : "") + (r ? r + " min" : ""); }
  function thumb(s, cls) {
    var src = SVC_IMG[s.name] ? D + SVC_IMG[s.name] + ".jpg" : PHOTO[s.cat];
    if (src) return '<div class="' + cls + '"><img src="' + src + '" alt="" decoding="async"></div>';
    return '<div class="' + cls + ' bk-icon"><svg viewBox="0 0 48 48" aria-hidden="true">' + (ICON[s.cat] || ICON["Add-Ons"]) + '</svg></div>';
  }
  function chosen() { return [st.svc].concat(st.extras).filter(Boolean); }
  function fmtDate(d) { return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }); }

  function summary() {
    var c = chosen();
    if (!c.length) { sumBody.innerHTML = '<p class="bk-muted">Pick a service to start.</p>'; return; }
    var total = 0, mins = 0, from = false;
    var rows = c.map(function (s) {
      total += money(s.price); mins += s.duration || 0; from = from || plus(s.price);
      return '<li><span>' + esc(s.name) + '</span><span>' + esc(s.price) + '</span></li>';
    }).join("");
    var dep = /deposit/i.test(st.svc && st.svc.desc || "") ? '<p class="bk-dep">' + esc((/\$[\d.,]+ deposit[^.]*\./i.exec(st.svc.desc) || [""])[0] || "A deposit is required.") + '</p>' : "";
    sumBody.innerHTML = '<ul class="bk-lines">' + rows + '</ul>' +
      '<p class="bk-total"><span>Estimated total</span><strong>' + (from ? "from " : "") + "$" + total + '</strong></p>' +
      '<p class="bk-muted">About ' + dur(mins) + ' with ' + esc(window.SALON.owner.name) + '</p>' +
      (st.date ? '<p class="bk-when">' + fmtDate(st.date) + (st.time ? ' at ' + st.time : '') + '</p>' : '') + dep;
  }

  function go(n) {
    st.step = n; stopTimer();
    steps.forEach(function (li) {
      var k = +li.dataset.step;
      li.className = k < n ? "done" : k === n ? "now" : "";
      if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    [null, stepService, stepExtras, stepTime, stepDetails, stepDone][n]();
    summary();
    var h = panel.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    if (window.__reveal) window.__reveal(panel);
    var top = document.querySelector(".bk-steps").getBoundingClientRect().top + window.scrollY - 16;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
  }
  function back(n) { return '<button type="button" class="bk-back" data-go="' + n + '">← Back</button>'; }

  function stepService() {
    var cats = ["All"].concat(window.SERVICES.map(function (g) { return g.cat; }));
    var list = all.filter(function (s) { return st.cat === "All" || s.cat === st.cat; });
    panel.innerHTML = '<h2>Choose a service</h2>' +
      '<div class="chips" role="group" aria-label="Filter services">' + cats.map(function (c) {
        return '<button type="button" data-cat="' + esc(c) + '" aria-pressed="' + (c === st.cat) + '">' + esc(c) + '</button>';
      }).join("") + '</div>' +
      '<div class="bk-list">' + list.map(function (s) {
        var i = all.indexOf(s);
        return '<article class="bk-svc' + (st.svc === s ? ' picked' : '') + '">' + thumb(s, "bk-thumb") +
          '<div class="bk-info"><h3>' + esc(s.name) + '</h3>' + (s.desc ? '<p>' + esc(s.desc) + '</p>' : '') +
          '<p class="bk-meta"><strong>' + esc(s.price) + '</strong>' + (s.duration ? '<span>' + dur(s.duration) + '</span>' : '') + '</p></div>' +
          '<button type="button" class="btn bk-select" data-svc="' + i + '" aria-label="Select ' + esc(s.name) + '">Select</button></article>';
      }).join("") + '</div>';
  }

  function stepExtras() {
    var opts = addOns.filter(function (a) { return a !== st.svc; });
    panel.innerHTML = back(1) + '<h2>Add any extras?</h2><p class="bk-muted">Optional. Tap to add or remove.</p>' +
      '<div class="bk-extras">' + opts.map(function (a) {
        var on = st.extras.indexOf(a) >= 0;
        return '<button type="button" class="bk-extra" data-extra="' + addOns.indexOf(a) + '" aria-pressed="' + on + '">' + thumb(a, "bk-mini") +
          '<span class="bk-xname">' + esc(a.name) + '<small>' + esc(a.desc || "") + '</small></span>' +
          '<span class="bk-xprice">' + esc(a.price) + '</span><span class="bk-check" aria-hidden="true">' + (on ? "✓" : "+") + '</span></button>';
      }).join("") + '</div>' +
      '<p class="bk-next"><button type="button" class="btn big" data-go="3">' + (st.extras.length ? "Continue" : "Skip extras") + '</button></p>';
  }

  // Brandie's real hours (SALON.hours runs Monday to Sunday). Times are preferences; GlossGenius confirms what is open.
  function hoursFor(d) { return window.SALON.hours[(d.getDay() + 6) % 7]; }
  function isClosed(d) { return hoursFor(d).open == null; }
  function slots(d) {
    var h = hoursFor(d), out = [];
    for (var m = h.open * 60; m <= h.close * 60 - 60; m += 30) {
      var hr = Math.floor(m / 60), mm = m % 60;
      out.push({ t: (hr > 12 ? hr - 12 : hr) + ":" + (mm ? "30" : "00") + (hr >= 12 ? " PM" : " AM"), open: true });
    }
    return out;
  }
  function stepTime() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var days = [];
    for (var k = 1; days.length < 14; k++) { var d = new Date(today); d.setDate(today.getDate() + k); days.push(d); }
    if (!st.date) st.date = days.filter(function (d) { return !isClosed(d); })[0];
    var open = !isClosed(st.date);
    panel.innerHTML = back(2) + '<h2>Pick your preferred day and time</h2><p class="bk-muted">These are not live openings. Pick what suits you; you will choose a real open time on GlossGenius in the last step.</p>' +
      '<div class="bk-days" role="group" aria-label="Dates">' + days.map(function (d, i) {
        var closed = isClosed(d), on = +d === +st.date;
        return '<button type="button" class="bk-day" data-day="' + i + '" aria-pressed="' + on + '"' + (closed ? ' disabled' : '') +
          ' aria-label="' + fmtDate(d) + (closed ? ', closed' : '') + '"><small>' + d.toLocaleDateString("en-US", { weekday: "short" }) +
          '</small><strong>' + d.getDate() + '</strong><small>' + (closed ? "Closed" : d.toLocaleDateString("en-US", { month: "short" })) + '</small></button>';
      }).join("") + '</div>' +
      '<h3 class="bk-sub">' + fmtDate(st.date) + '</h3>' +
      (open ? '<div class="bk-times" role="group" aria-label="Preferred times">' + slots(st.date).map(function (s) {
        return '<button type="button" class="bk-time" data-time="' + s.t + '" aria-pressed="' + (st.time === s.t) + '"' + (s.open ? '' : ' disabled aria-label="' + s.t + ', taken"') + '>' + s.t + '</button>';
      }).join("") + '</div>' : '<p>Closed this day.</p>') +
      '<p class="bk-next"><button type="button" class="btn big" data-go="4"' + (st.time ? '' : ' disabled') + '>Continue</button></p>';
    panel._days = days;
  }

  function stepDetails() {
    var w = st.who || {};
    function f(id, label, type, ac, req) {
      return '<p class="bk-field"><label for="bk-' + id + '">' + label + (req ? '' : ' <span class="bk-muted">(optional)</span>') + '</label>' +
        '<input id="bk-' + id + '" name="' + id + '" type="' + type + '" autocomplete="' + ac + '"' + (req ? ' required' : '') + ' value="' + esc(w[id] || "") + '"></p>';
    }
    panel.innerHTML = back(3) + '<h2>Your details</h2>' +
      '<form id="bk-form" class="bk-form" novalidate>' +
      f("name", "Full name", "text", "name", true) + f("phone", "Phone", "tel", "tel", true) + f("email", "Email", "email", "email", true) +
      '<p class="bk-field"><label for="bk-notes">Anything we should know? <span class="bk-muted">(optional)</span></label><textarea id="bk-notes" name="notes" rows="3">' + esc(w.notes || "") + '</textarea></p>' +
      '<p class="bk-field bk-err" role="alert"></p>' +
      '<p class="bk-next"><button type="submit" class="btn big">Request appointment</button></p>' +
      '<p class="bk-muted bk-small">' + esc(window.SALON.policies.cancellation) + ' Next you can text this request to Brandie or book on GlossGenius.</p></form>';
    panel.querySelector("#bk-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var fm = e.target, bad = Array.prototype.filter.call(fm.querySelectorAll("[required]"), function (i) { return !i.checkValidity(); });
      fm.querySelectorAll("input").forEach(function (i) { i.setAttribute("aria-invalid", bad.indexOf(i) >= 0); });
      if (bad.length) { fm.querySelector(".bk-err").textContent = "Please fill in your " + bad.map(function (i) { return fm.querySelector('label[for="' + i.id + '"]').firstChild.textContent.trim().toLowerCase(); }).join(", ") + "."; bad[0].focus(); return; }
      st.who = { name: fm.name.value, phone: fm.phone.value, email: fm.email.value, notes: fm.notes.value };
      go(5);
    });
  }

  // CRM hook: when the looking-glass-crm app exists, define window.LG_SUBMIT_LEAD(lead) and it receives each request.
  function submitLead(lead) { if (typeof window.LG_SUBMIT_LEAD === "function") { try { window.LG_SUBMIT_LEAD(lead); } catch (e) {} } }

  var timer = 0;
  function stopTimer() { if (timer) { clearInterval(timer); timer = 0; } }

  // Text the request to Brandie from the guest's own phone (sms: link, no server). Booking itself stays on GlossGenius.
  function smsLink() {
    var w = st.who, x = st.extras.map(function (e) { return e.name; });
    var body = "Hi Brandie! I'd like to book " + st.svc.name + (x.length ? " with " + x.join(", ") : "") +
      ", ideally " + fmtDate(st.date) + " around " + st.time + ". " + w.name + ", " + w.phone + (w.notes ? ". " + w.notes : "");
    return "sms:" + window.SALON.phone.tel + "?&body=" + encodeURIComponent(body);
  }

  function stepDone() {
    var url = window.SALON.glossGeniusBookUrl, first = st.who && st.who.name ? st.who.name.split(" ")[0] : "";
    submitLead({ name: st.who.name, phone: st.who.phone, email: st.who.email, notes: st.who.notes,
      service: st.svc.name, extras: st.extras.map(function (x) { return x.name; }), preferredDate: fmtDate(st.date), preferredTime: st.time });
    panel.innerHTML = '<div class="bk-done"><h2>Almost done' + (first ? ', ' + esc(first) : '') + '</h2>' +
      '<p>You picked <strong>' + esc(st.svc.name) + '</strong>' + (st.extras.length ? ' with ' + st.extras.map(function (x) { return esc(x.name); }).join(", ") : '') +
      ', ideally ' + fmtDate(st.date) + ' around ' + st.time + '.</p>' +
      '<p><strong>You are not booked yet.</strong> Text this request to Brandie, or book the time yourself on her GlossGenius calendar.</p>' +
      '<p class="bk-next bk-done-btns"><a class="btn big" href="' + esc(smsLink()) + '">Text Brandie this request</a>' +
      '<a class="btn alt2" href="' + esc(url) + '">Book on GlossGenius</a></p>' +
      '<p class="bk-muted bk-small">Texting opens your messages app with the request typed in. Her number is <span style="white-space:nowrap">' + esc(window.SALON.phone.display) + '</span>.</p></div>';
  }

  panel.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || b.disabled) return;
    if (b.dataset.cat) { st.cat = b.dataset.cat; stepService(); if (window.__reveal) window.__reveal(panel); return; }
    if (b.dataset.svc) { st.svc = all[+b.dataset.svc]; st.extras = []; go(st.svc.cat === "Add-Ons" ? 3 : 2); return; }
    if (b.dataset.extra) {
      var a = addOns[+b.dataset.extra], at = st.extras.indexOf(a);
      if (at >= 0) st.extras.splice(at, 1); else st.extras.push(a);
      stepExtras(); summary(); panel.querySelector('[data-extra="' + b.dataset.extra + '"]').focus(); return;
    }
    if (b.dataset.day) { st.date = panel._days[+b.dataset.day]; st.time = null; stepTime(); summary(); panel.querySelector('[data-day="' + b.dataset.day + '"]').focus(); return; }
    if (b.dataset.time) { st.time = b.dataset.time; stepTime(); summary(); panel.querySelector('[data-time="' + b.dataset.time + '"]').focus(); return; }
    if (b.dataset.go) { var n = +b.dataset.go; if (n === 2 && st.svc && st.svc.cat === "Add-Ons") n = 1; go(n); return; }
    if (b.hasAttribute("data-stay")) { stopTimer(); var c = document.getElementById("bk-count"); if (c) c.textContent = "You are still here. Use the button above whenever you are ready."; b.outerHTML = '<button type="button" class="btn alt" data-reset>Start over</button>'; return; }
    if (b.hasAttribute("data-reset")) { st = { step: 1, cat: "All", svc: null, extras: [], date: null, time: null, who: null }; go(1); }
  });

  // services page links here with ?s=<index> to start on that service
  var pre = /[?&]s=(\d+)/.exec(location.search);
  if (pre && all[+pre[1]]) { st.svc = all[+pre[1]]; st.cat = st.svc.cat; go(st.svc.cat === "Add-Ons" ? 3 : 2); }
  else go(1);
})();
