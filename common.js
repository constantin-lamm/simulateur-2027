/* Pronostic 2027 — fonctions communes (simulateur, fiches candidats, méthode) */
(function () {
  "use strict";
  var D = globalThis.P27;
  var C = {};
  D.candidates.forEach(function (c) { C[c.id] = c; });
  var MAIN = D.spectrum.slice();
  var OTHERS = D.candidates.filter(function (c) { return !c.main; }).map(function (c) { return c.id; });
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
    return '<span class="' + cls + '" style="--c:' + col(id) + '" aria-hidden="true">' + inner + "</span>";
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
      (c.main && D.lastPoll && D.lastPoll.hyps[0].scores[id] != null ? '<p class="fiche-poll"><b class="num">' + f0.format(D.lastPoll.hyps[0].scores[id]) + " %</b> au dernier sondage</p>" : "") + "</div></div>";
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
      sheet.querySelector(".sheet-close").addEventListener("click", function () { sheet.close(); });
      sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.close(); });
    }
    var more = C[id].joke ? '<a href="durif.html">Ouvrir sa page cosmique →</a>' : '<a href="candidats.html?id=' + encodeURIComponent(id) + '">Ouvrir la page de ' + esc(C[id].short) + " →</a>";
    sheet.querySelector(".sheet-body").innerHTML = ficheHTML(id) + '<p class="sheet-more">' + more + "</p>";
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
  }

  function inSilence(now) {
    now = now || Date.now();
    return (D.silence || []).some(function (w) { return now >= Date.parse(w.from) && now < Date.parse(w.to); });
  }

  /* Thème */
  function initTheme(onChange) {
    var btn = document.getElementById("themeBtn");
    function sync() {
      var dark = isDark();
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.setAttribute("content", dark ? "#12110e" : "#f4f1ea"); m.removeAttribute("media"); });
      if (btn) btn.setAttribute("aria-label", dark ? "Passer en thème clair" : "Passer en thème sombre");
    }
    if (btn) btn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("p27-theme", next); } catch (e) { /* stockage indisponible */ }
      sync(); if (onChange) onChange();
    });
    if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { sync(); if (onChange) onChange(); });
    sync();
  }

  /* Application installable : service worker (en ligne seulement) et bouton « Installer l'appli » quand le navigateur le propose */
  if ("serviceWorker" in navigator && location.protocol === "https:") window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
  var installEvt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); installEvt = e;
    document.querySelectorAll("[data-install]").forEach(function (b) {
      b.hidden = false;
      b.onclick = function () { if (!installEvt) return; installEvt.prompt(); installEvt.userChoice.then(function () { installEvt = null; document.querySelectorAll("[data-install]").forEach(function (x) { x.hidden = true; }); }); };
    });
  });
  window.addEventListener("appinstalled", function () { document.querySelectorAll("[data-install]").forEach(function (x) { x.hidden = true; }); });

  globalThis.P27U = {
    D: D, C: C, MAIN: MAIN, OTHERS: OTHERS, ORDER: ORDER, ALPHA: ALPHA, esc: esc, pct1: pct1, f1: f1, f0: f0,
    col: col, face: face, chart: chart, sparkline: sparkline, ficheHTML: ficheHTML, openSheet: openSheet,
    lastTrend: lastTrend, inSilence: inSilence, initTheme: initTheme, isDark: isDark
  };
})();
