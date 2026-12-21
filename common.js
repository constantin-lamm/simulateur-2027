/* Simulateur 2027 — fonctions communes (simulateur, fiches candidats, méthode) */
(function () {
  "use strict";
  var D = globalThis.P27;
  var C = {};
  D.candidates.forEach(function (c) { C[c.id] = c; });
  var MAIN = D.spectrum.slice();
  var OTHERS = D.candidates.filter(function (c) { return !c.main && !c.withdrawn; }).map(function (c) { return c.id; });
  var ORDER = MAIN.concat(OTHERS);
  var ALPHA = (D.alpha || MAIN).slice();

  var f1 = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var f0 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]; }); }
  function pct1(x) { return f1.format(x); }
  function isDark() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t === "dark";
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function col(id) { var c = C[id]; return isDark() ? (c.colorDark || c.color) : c.color; }
  function initials(name) { return name.split(/[\s-]+/).filter(Boolean).map(function (w) { return w[0]; }).join("").slice(0, 3).toUpperCase(); }

  /* Portrait en noir et blanc, anneau à la couleur du candidat */
  function face(id, size, ring) {
    var c = C[id];
    var cls = "face" + (size ? " " + size : "") + (ring ? " ring" : "");
    var inner = '<span class="ini">' + esc(initials(c.name)) + "</span>" +
      (c.photo ? '<img src="' + esc(c.photo.src) + "?v=" + (D.assetVersion || "1") + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : "");
    return '<span class="' + cls + '" data-cand="' + esc(id) + '" style="--c:' + col(id) + '" aria-hidden="true">' + inner + "</span>";
  }

  /* Moyenne glissante sur 21 jours, aux dates des sondages */
  var DAY = 86400000;
  function t(d) { return new Date(d + "T12:00:00Z").getTime(); }
  function seriesFor(id) {
    var pts = [];
    D.series.forEach(function (p) { if (p[2][id] != null) pts.push([t(p[1]), p[2][id]]); });
    var sm = pts.map(function (p) {
      var w = pts.filter(function (q) { return q[0] <= p[0] && q[0] > p[0] - 21 * DAY; });
      return [p[0], w.reduce(function (s, q) { return s + q[1]; }, 0) / w.length];
    });
    return { pts: pts, sm: sm };
  }
  function lastTrend(id) { var s = seriesFor(id).sm; return s.length ? s[s.length - 1][1] : null; }

  /* Graphique d'évolution des intentions de vote (SVG), avec projections facultatives */
  function chart(ids, opts) {
    opts = opts || {};
    var W = Math.max(300, Math.round(opts.width || 680)), H = W < 500 ? 230 : 280, L = 26, R = W < 500 ? 96 : 104, T = 14, B = 24;
    var x0 = t("2026-07-01"), x1 = t(D.electionDay);
    var tToday = t(D.updated);
    var series = ids.filter(function (id) { return C[id]; }).map(function (id) { return { id: id, s: seriesFor(id) }; }).filter(function (o) { return o.s.pts.length; });
    var maxY = 40;
    series.forEach(function (o) { o.s.pts.forEach(function (p) { if (p[1] + 4 > maxY) maxY = Math.ceil((p[1] + 4) / 10) * 10; }); });
    Object.keys(opts.proj || {}).forEach(function (id) { if (opts.proj[id] + 4 > maxY) maxY = Math.min(100, Math.ceil((opts.proj[id] + 4) / 10) * 10); });
    function X(v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return T + (1 - v / maxY) * (H - T - B); }
    var g = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Évolution des intentions de vote au premier tour depuis juillet 2026">';
    for (var y = 0; y <= maxY; y += 10) {
      g += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(y) + '" y2="' + Y(y) + '"/>';
      g += '<text class="ax" x="' + (L - 6) + '" y="' + (Y(y) + 4) + '" text-anchor="end">' + y + "</text>";
    }
    [["2026-07-01", "juil."], ["2026-09-01", "sept."], ["2026-11-01", "nov."], ["2027-01-01", "janv."], ["2027-03-01", "mars"]].forEach(function (m) {
      g += '<text class="ax" x="' + X(t(m[0])) + '" y="' + (H - 8) + '" text-anchor="middle">' + m[1] + "</text>";
    });
    g += '<line class="mark" x1="' + X(tToday) + '" x2="' + X(tToday) + '" y1="' + T + '" y2="' + (H - B) + '"/>';
    g += '<text class="ax strong" x="' + (X(tToday) + 4) + '" y="' + (T + 10) + '">Aujourd’hui</text>';
    var tp = t(D.primaryWindow);
    g += '<line class="mark soft" x1="' + X(tp) + '" x2="' + X(tp) + '" y1="' + T + '" y2="' + (H - B) + '"/>';
    g += '<text class="ax" x="' + (X(tp) + 4) + '" y="' + (T + 24) + '">Primaire ?</text>';
    g += '<line class="mark" x1="' + X(x1) + '" x2="' + X(x1) + '" y1="' + T + '" y2="' + (H - B) + '"/>';
    g += '<text class="ax strong" x="' + (X(x1) - 4) + '" y="' + (T + 10) + '" text-anchor="end">18 avril</text>';
    var labels = [];
    series.forEach(function (o) {
      var id = o.id, c = col(id), dim = opts.hl && opts.hl !== id;
      var op = dim ? 0.16 : 1;
      g += '<g style="opacity:' + op + '">';
      o.s.pts.forEach(function (p) { g += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="2.2" fill="' + c + '" opacity=".35"/>'; });
      var d = o.s.sm.map(function (p, i) { return (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join("");
      g += '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (opts.hl === id ? 3 : 2) + '" stroke-linecap="round" stroke-linejoin="round"/>';
      var last = o.s.sm[o.s.sm.length - 1];
      var pv = opts.proj && opts.proj[id] != null ? opts.proj[id] : null;
      if (pv != null) {
        g += '<path d="M' + X(last[0]).toFixed(1) + " " + Y(last[1]).toFixed(1) + "L" + X(x1).toFixed(1) + " " + Y(pv).toFixed(1) + '" stroke="' + c + '" stroke-width="2" stroke-dasharray="4 5" fill="none"/>';
        g += '<circle cx="' + X(x1).toFixed(1) + '" cy="' + Y(pv).toFixed(1) + '" r="4.5" fill="' + c + '" stroke="var(--card)" stroke-width="2"/>';
        labels.push({ y: Y(pv), txt: C[id].short + " " + pct1(pv), c: c, op: op, x: X(x1) + 8 });
      } else {
        labels.push({ y: Y(last[1]), txt: C[id].short, c: c, op: op, x: X(last[0]) + 6 });
      }
      g += "</g>";
    });
    labels.sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 11) labels[i].y = labels[i - 1].y + 11;
    labels.forEach(function (l) { g += '<text class="lbl" x="' + l.x.toFixed(1) + '" y="' + (l.y + 4).toFixed(1) + '" fill="' + l.c + '" style="opacity:' + l.op + '">' + esc(l.txt) + "</text>"; });
    return g + "</svg>";
  }

  function sparkline(id) {
    var s = seriesFor(id).sm;
    if (s.length < 2) return "";
    var W = 300, H = 60, mn = Infinity, mx = -Infinity;
    s.forEach(function (p) { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); });
    if (mx - mn < 4) { mx += 2; mn = Math.max(0, mn - 2); }
    var a = s[0][0], b = s[s.length - 1][0];
    var d = s.map(function (p, i) { return (i ? "L" : "M") + ((p[0] - a) / (b - a) * W).toFixed(1) + " " + (H - 4 - (p[1] - mn) / (mx - mn) * (H - 8)).toFixed(1); }).join("");
    return '<svg class="spark" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true"><path d="' + d + '" fill="none" stroke="' + col(id) + '" stroke-width="2.5" stroke-linecap="round"/></svg>';
  }

  /* Fiche candidat, aux couleurs du candidat */
  function ficheHTML(id) {
    var c = C[id], trend = lastTrend(id);
    var date = new Date(D.updated + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
    var h = '<div class="fiche" style="--cc:' + col(id) + '">' +
      '<div class="fiche-hero">' + face(id, "xl", true) +
      '<div><p class="fiche-party">' + esc(c.party) + '</p><h2 class="fiche-name">' + esc(c.name) + "</h2>" +
      (c.main && D.lastPoll && D.lastPoll.hyps[0].scores[id] != null ? '<p class="fiche-poll"><b class="num">' + new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(D.lastPoll.hyps[0].scores[id]) + " %</b> au dernier sondage</p>" : "") + "</div></div>";
    if (c.bio) h += '<p class="fiche-bio">' + esc(c.bio) + "</p>";
    h += '<section class="fiche-sec"><h3>Mesures phares</h3>';
    if (c.measures && c.measures.length) {
      h += '<ol class="measures">' + c.measures.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ol>";
    } else h += '<p class="fiche-text">' + esc(c.themes || "Pas encore de mesures détaillées.") + "</p>";
    if (c.measuresSource) h += '<p class="credit">Relevé dans la presse au ' + date + ', liste non exhaustive. Source : <a href="' + esc(c.measuresSource[1]) + '" target="_blank" rel="noopener">' + esc(c.measuresSource[0]) + "</a>.</p>";
    h += "</section>";
    h += '<section class="fiche-sec"><h3>Programme</h3><p class="fiche-text">' + (c.program ? '<a class="prog-link" href="' + esc(c.program[1]) + '" target="_blank" rel="noopener">' + esc(c.program[0]) + " ↗</a>" : "Pas encore publié au " + date + ".") + "</p></section>";
    if (trend != null) h += '<section class="fiche-sec"><h3>Dans les sondages depuis juillet</h3>' + sparkline(id) + '<p class="credit">Moyenne glissante des hypothèses testées par chaque sondage.</p></section>';
    h += '<section class="fiche-sec"><h3>Candidature</h3><p class="fiche-text">' + esc(c.status) + "</p></section>";
    if (c.meetings && c.meetings.length) h += '<section class="fiche-sec"><h3>Meetings</h3>' + c.meetings.map(function (m) { return '<p class="fiche-text">' + esc(m.lieu) + ", " + esc(m.date) + " : " + esc(m.n) + " personnes" + (m.note ? " (" + esc(m.note) + ")" : "") + ' · <a href="' + esc(m.url) + '" target="_blank" rel="noopener">' + esc(m.src) + "</a></p>"; }).join("") + "</section>";
    var links = [];
    if (c.site) links.push('<a href="' + esc(c.site) + '" target="_blank" rel="noopener">Site officiel ↗</a>');
    (c.socials || []).forEach(function (s) { links.push('<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + " ↗</a>"); });
    if (links.length) h += '<section class="fiche-sec"><h3>Liens</h3><div class="links">' + links.join("") + "</div></section>";
    if (c.photo && c.photo.page) h += '<p class="credit">Photo : ' + esc(c.photo.credit || "auteur inconnu") + " · " + esc(c.photo.license) + ' · <a href="' + esc(c.photo.page) + '" target="_blank" rel="noopener">Wikimedia Commons</a>, recadrée et passée en noir et blanc.</p>';
    return h + "</div>";
  }

  /* Volet fiche (dialog) */
  var sheet;
  function openSheet(id) {
    if (!sheet) {
      sheet = document.createElement("dialog");
      sheet.className = "sheet";
      sheet.innerHTML = '<button class="sheet-close" type="button" aria-label="Fermer">×</button><div class="sheet-body"></div>';
      document.body.appendChild(sheet);
      sheet.querySelector(".sheet-close").addEventListener("click", function () { closeSheet(); });
      sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
      sheet.addEventListener("cancel", function (e) { e.preventDefault(); closeSheet(); });
      dragToClose();
    }
    var more = C[id].joke ? '<a href="durif.html">Ouvrir sa page cosmique →</a>' : '<a href="candidats.html?id=' + encodeURIComponent(id) + '">Ouvrir la page de ' + esc(C[id].short) + " →</a>";
    sheet.querySelector(".sheet-body").innerHTML = ficheHTML(id) + '<p class="sheet-more">' + more + "</p>";
    sheet.classList.remove("closing", "fading"); sheet.style.transform = ""; sheet.style.transition = ""; sheetY = 0; delete sheet.dataset.closing;
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
  }

  /* Fermeture : le volet repart par où il est venu. Après un geste, il garde la vitesse du doigt. */
  var sheetY = 0;
  function closeSheet(fromDrag, v) {
    if (!sheet || !sheet.open || sheet.dataset.closing) return;
    sheet.dataset.closing = "1";
    var done = function () { sheet.close(); sheet.classList.remove("closing", "fading"); sheet.style.transform = ""; sheet.style.transition = ""; sheetY = 0; delete sheet.dataset.closing; };
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { done(); return; }
    sheet.classList.add("fading");
    if (fromDrag) {
      var h = sheet.offsetHeight, dur = Math.max(0.14, Math.min(0.32, (h - sheetY) / Math.max(v || 0, 700)));
      sheet.style.transition = "transform " + dur + "s cubic-bezier(.25, .6, .35, 1)";
      sheet.style.transform = "translateY(" + h + "px)";
      setTimeout(done, dur * 1000);
    } else { sheet.classList.add("closing"); setTimeout(done, 260); }
  }
  /* Sur téléphone, on ferme la fiche en la tirant vers le bas : elle suit le doigt, résiste vers le haut,
     et se ferme si le geste l'emmène assez loin (projection de l'élan, comme sur iPhone). */
  function dragToClose() {
    var mq = window.matchMedia ? matchMedia("(max-width: 699px)") : null, y0 = null, drag = null, hist = [];
    function rubber(o, dim) { return (o * dim * 0.55) / (dim + 0.55 * Math.abs(o)); }
    function release() {
      if (!drag) { y0 = null; drag = null; return; }
      var b = hist[hist.length - 1], recent = hist.filter(function (p) { return p.t >= b.t - 100; }), a = recent[0];
      var v = b.t > a.t ? (b.y - a.y) / (b.t - a.t) * 1000 : 0;
      var proj = sheetY + (v / 1000) * 0.998 / (1 - 0.998);
      y0 = null; drag = null;
      if (proj > sheet.offsetHeight * 0.5 && v > -50) closeSheet(true, Math.max(v, 0));
      else { sheet.style.transition = "transform .4s cubic-bezier(.2, .8, .2, 1)"; sheet.style.transform = ""; sheetY = 0; }
    }
    sheet.addEventListener("touchstart", function (e) {
      if (!mq || !mq.matches || sheet.scrollTop > 0 || e.touches.length > 1 || sheet.dataset.closing) { y0 = null; return; }
      y0 = e.touches[0].clientY; drag = null; hist = [{ y: y0, t: e.timeStamp }];
    }, { passive: true });
    sheet.addEventListener("touchmove", function (e) {
      if (y0 === null) return;
      var y = e.touches[0].clientY, d = y - y0;
      if (drag === null) {
        if (Math.abs(d) < 10) return;
        drag = d > 0 && sheet.scrollTop <= 0;
        if (!drag) { y0 = null; return; }
        y0 += 10; d -= 10; sheet.style.transition = "none";
      }
      e.preventDefault();
      sheetY = d >= 0 ? d : rubber(d, sheet.offsetHeight);
      sheet.style.transform = "translateY(" + sheetY + "px)";
      hist.push({ y: y, t: e.timeStamp }); if (hist.length > 8) hist.shift();
    }, { passive: false });
    sheet.addEventListener("touchend", release);
    sheet.addEventListener("touchcancel", release);
  }

  function inSilence(now) {
    now = now || Date.now();
    return (D.silence || []).some(function (w) { return now >= Date.parse(w.from) && now < Date.parse(w.to); });
  }

  /* Thème */
  // Bouton jour / nuit : branché une seule fois sur chaque page, même si aucun script de la page ne l'appelle
  var themeCbs = [], themeBound = false;
  function initTheme(onChange) {
    if (onChange) themeCbs.push(onChange);
    if (themeBound) return;
    var btn = document.getElementById("themeBtn");
    if (!btn) return;
    themeBound = true;
    function sync() {
      var dark = isDark();
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.setAttribute("content", dark ? "#12110e" : "#f4f1ea"); m.removeAttribute("media"); });
      btn.setAttribute("aria-label", dark ? "Passer en thème clair" : "Passer en thème sombre");
    }
    function changed() { sync(); themeCbs.forEach(function (fn) { fn(); }); }
    btn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark", root = document.documentElement;
      if (!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { root.classList.add("theme-anim"); setTimeout(function () { root.classList.remove("theme-anim"); }, 400); }
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("p27-theme", next); } catch (e) { /* stockage indisponible */ }
      changed();
    });
    if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", changed);
    sync();
  }
  /* iPhone : Safari n'affiche l'état « appuyé » (:active) que si la page écoute le toucher */
  document.addEventListener("touchstart", function () {}, { passive: true });
  /* Barre du haut : dégradé sous la barre dès que le contenu passe dessous (toutes les pages) */
  window.addEventListener("scroll", function () { var tb = document.getElementById("topbar"); if (tb) tb.classList.toggle("scrolled", window.scrollY > 4); }, { passive: true });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { initTheme(); });
  else setTimeout(function () { initTheme(); }, 0);

  /* Application installable : service worker (en ligne seulement), bandeau « Installer l'appli » (Android : installation directe ; iPhone : guide pas à pas) */
  if ("serviceWorker" in navigator && location.protocol === "https:") window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
  var installEvt = null, UA = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|LinkedInApp|Twitter|Line\//.test(UA);
  var standalone = navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var ICS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  var ICP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  function iosGuide() {
    var d = document.createElement("div");
    d.className = "inst-sheet"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Installer l’appli");
    d.innerHTML = '<div class="inst-box"><button class="inst-x" type="button" aria-label="Fermer">×</button>' +
      '<img src="/apple-touch-icon.png?v=2" alt="" width="56" height="56"><h3>Simulateur 2027 sur votre écran d’accueil</h3>' +
      (inApp ? '<p class="inst-warn">Ouvrez d’abord cette page dans <b>Safari</b> : touchez <b>•••</b> en haut, puis « Ouvrir dans le navigateur ».</p>' : "") +
      '<ol><li><span class="inst-i">' + ICS + '</span><span>Touchez <b>Partager</b>. Sur les iPhone récents, il est dans le menu <b>≡</b> ou <b>•••</b>, à côté de l’adresse.</span></li>' +
      '<li><span class="inst-i">' + ICP + '</span><span>Choisissez <b>Sur l’écran d’accueil</b>. S’il n’apparaît pas, touchez <b>En voir plus</b> ou faites défiler.</span></li>' +
      '<li><span class="inst-i"><img src="/img/favicon-32.png?v=2" alt="" width="22" height="22"></span><span>Touchez <b>Ajouter</b> : l’appli apparaît avec l’icône 27.</span></li></ol>' +
      '<button class="btn btn-primary inst-ok" type="button">J’ai compris</button></div>';
    document.body.appendChild(d);
    var close = function () { d.remove(); };
    d.querySelector(".inst-x").onclick = close; d.querySelector(".inst-ok").onclick = close;
    d.addEventListener("click", function (e) { if (e.target === d) close(); });
  }
  function doInstall() {
    if (installEvt) { installEvt.prompt(); installEvt.userChoice.then(function () { installEvt = null; hideAll(); }); }
    else if (isIOS) iosGuide();
  }
  function hideAll() { document.querySelectorAll("[data-install], .inst-bar").forEach(function (x) { if (x.classList.contains("inst-bar")) x.remove(); else x.hidden = true; }); }
  function showButtons() { document.querySelectorAll("[data-install]").forEach(function (b) { b.hidden = false; b.onclick = doInstall; }); }
  function showBar() {
    if (standalone || lsGet("p27-inst-off") || document.querySelector(".inst-bar") || document.querySelector(".cosmos")) return;
    var b = document.createElement("div"); b.className = "inst-bar";
    b.innerHTML = '<img src="/apple-touch-icon.png?v=2" alt="" width="40" height="40"><span><b>Simulateur 2027 en appli</b><small>Sur votre écran d’accueil, gratuit</small></span>' +
      '<button class="inst-go" type="button">Installer</button><button class="inst-x" type="button" aria-label="Fermer">×</button>';
    document.body.appendChild(b);
    b.querySelector(".inst-go").onclick = doInstall;
    b.querySelector(".inst-x").onclick = function () { lsSet("p27-inst-off", "1"); b.remove(); };
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; showButtons(); setTimeout(showBar, 4000); });
  window.addEventListener("appinstalled", hideAll);
  if (isIOS && !standalone) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showButtons); else showButtons();
    setTimeout(showBar, 4000);
  }

  /* Historique gardé uniquement sur cet appareil (aucun compte, rien n'est envoyé) */
  var hist = {
    get: function (k) { try { var v = JSON.parse(localStorage.getItem("p27-hist-" + k) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } },
    add: function (k, entry, same) {
      var l = hist.get(k).filter(function (x) { return !same(x); });
      l.unshift(entry); try { localStorage.setItem("p27-hist-" + k, JSON.stringify(l.slice(0, 30))); } catch (e) {}
    },
    clear: function (k) { try { localStorage.removeItem("p27-hist-" + k); } catch (e) {} },
    when: function (t) { var d = new Date(t); return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); }
  };

  // Un clic sur un portrait ouvre la page de la personne (nouvel onglet pendant un jeu, pour ne pas perdre la partie)
  var PAGES = ["arthaud", "attal", "dupontaignan", "glucksmann", "lepen", "lisnard", "melenchon", "philippe", "retailleau", "riner", "roussel", "tondelier", "villepin", "zemmour"];
  function slugOf(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  document.addEventListener("click", function (e) {
    var f = e.target.closest ? e.target.closest("[data-cand], [data-pz]") : null;
    if (!f || f.closest("a, button, .slot, [data-nolink]")) return;
    var url = f.getAttribute("data-pz") ? "/penseurs/" + f.getAttribute("data-pz") :
      (PAGES.indexOf(f.getAttribute("data-cand")) >= 0 && C[f.getAttribute("data-cand")] ? "/candidats/" + slugOf(C[f.getAttribute("data-cand")].name) : null);
    if (!url) return;
    e.preventDefault(); e.stopPropagation();
    if (f.closest("#app")) window.open(url, "_blank", "noopener"); else location.href = url;
  }, true);

  globalThis.P27U = {
    D: D, C: C, MAIN: MAIN, OTHERS: OTHERS, ORDER: ORDER, ALPHA: ALPHA, esc: esc, pct1: pct1, f1: f1, f0: f0,
    col: col, face: face, chart: chart, sparkline: sparkline, ficheHTML: ficheHTML, openSheet: openSheet,
    lastTrend: lastTrend, inSilence: inSilence, initTheme: initTheme, isDark: isDark, hist: hist
  };
})();
