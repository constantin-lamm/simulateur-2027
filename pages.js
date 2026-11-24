/* ==========================================================================
   Pronostic 2027 — pages de référencement : candidats, seconds tours, sondages
   Tout est calculé à partir de data.js : les pages restent à jour toutes seules.
   ========================================================================== */
(function () {
  "use strict";
  var U = globalThis.P27U, D = U.D, C = U.C, esc = U.esc, pct1 = U.pct1;
  var LP = D.lastPoll, LPH = LP.hyps[0];
  function pp(x) { return U.f0.format(x); }
  var lpSrc = LP.org + " pour " + LP.for + ", " + LP.field;
  var SITE = "https://simulateur2027.fr";

  function slug(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function candSlug(id) { return slug(C[id].name); }
  function duelSlug(a, b) { return slug(C[a].short) + "-" + slug(C[b].short); }
  function candURL(id) { return "/candidats/" + candSlug(id); }
  function duelURL(a, b) { return "/second-tour/" + duelSlug(a, b); }
  /* Seconds tours les plus probables d'après les sondages */
  var DUELS = [["lepen", "melenchon"], ["lepen", "philippe"], ["lepen", "glucksmann"], ["lepen", "lisnard"], ["lepen", "retailleau"], ["lepen", "attal"], ["melenchon", "philippe"]];
  var dateMaj = new Date(D.updated + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  function fromPath(prefix, param) {
    var q = new URLSearchParams(location.search).get(param);
    if (q) return q;
    var m = location.pathname.match(new RegExp("^/" + prefix + "/([^/?#]+)"));
    return m ? decodeURIComponent(m[1]) : null;
  }
  function setMeta(title, desc, path) {
    document.title = title;
    var d = document.querySelector('meta[name="description"]'); if (d) d.setAttribute("content", desc);
    var c = document.querySelector('link[rel="canonical"]');
    if (!c) { c = document.createElement("link"); c.rel = "canonical"; document.head.appendChild(c); }
    c.href = SITE + path;
    [["og:title", title], ["og:description", desc], ["og:url", SITE + path]].forEach(function (p) {
      var m = document.querySelector('meta[property="' + p[0] + '"]');
      if (!m) { m = document.createElement("meta"); m.setAttribute("property", p[0]); document.head.appendChild(m); }
      m.setAttribute("content", p[1]);
    });
  }
  function trendOf(id) { var v = LPH.scores[id]; return v != null ? v : null; }
  function ranked() { return U.MAIN.filter(function (id) { return trendOf(id) != null; }).sort(function (a, b) { return trendOf(b) - trendOf(a); }); }

  /* Reports par défaut du simulateur (mêmes formules que app.js) */
  function defT(from, a, b) {
    if (from === a || from === b) {
      var L = (D.r2Loyal && (D.r2Loyal[from] || D.r2Loyal._)) || { vote: 97, own: 98 };
      return { vote: L.vote, toA: from === a ? L.own : 100 - L.own };
    }
    var A = D.affinity[C[from].family][C[a].family], Bv = D.affinity[C[from].family][C[b].family];
    return { vote: Math.round((A + Bv) / (A + Bv + 1) * 100), toA: Math.round(A / (A + Bv) * 100) };
  }
  /* Lien vers le simulateur réglé sur ce duel (scores des sondages, ces deux finalistes) */
  function simLink(a, b) {
    var r = {};
    D.candidates.forEach(function (c) { if (c.main && c.baseline > 0) r[c.id] = c.baseline; });
    var others = Object.keys(r).filter(function (id) { return id !== a && id !== b; });
    var third = Math.max.apply(null, others.map(function (id) { return r[id]; }));
    if (!(r[a] > third)) r[a] = third + 2;
    if (!(r[b] > third)) r[b] = third + 1;
    var o = { v: 2, m: "manual", p: 0, t: Math.round(D.turnoutDefault * 1000), r: r, x: {}, n: 1, b: [Math.round((D.blank1Default || 2.2) * 10), Math.round((D.blank2Default || 8.6) * 10)] };
    return "/?s=" + btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function de(id) { return C[id].de || "de " + C[id].name; }

  /* ------------------------------------------------------------ Candidat */
  function renderCandidat(page) {
    var s = fromPath("candidats", "c"), id = null;
    Object.keys(C).forEach(function (k) { if (candSlug(k) === s) id = k; });
    if (!id) { location.replace("/candidats.html"); return; }
    if (id === "durif") { location.replace("/durif.html"); return; }
    var c = C[id], t = trendOf(id), rk = ranked(), pos = rk.indexOf(id);
    setMeta(c.name + " : sondages, programme et pronostic 2027 · Pronostic 2027",
      c.name + " (" + c.party + ") dans les sondages de la présidentielle 2027" + (t != null ? " : " + pp(t) + " % au dernier sondage" : "") + ". Mesures phares, programme, courbe des sondages et simulateur de second tour.",
      candURL(id));
    var h = '<a class="back-link" href="/candidats.html">← Tous les candidats</a>' +
      '<p class="section-label">Présidentielle 2027</p><h1 class="seo-h1">' + esc(c.name) + " : sondages, programme et pronostic</h1>";
    if (t != null) h += '<p class="seo-lead">' + esc(c.name) + " (" + esc(c.party) + ") est crédité" + (c.feminine ? "e" : "") + " de <b>" + pp(t) + " %</b> des intentions de vote au premier tour dans le dernier sondage publié" +
      (pos > -1 ? ", soit la <b>" + (pos === 0 ? "1re" : (pos + 1) + "e") + " place</b>" : "") + " (" + esc(lpSrc) + ").</p>";
    h += U.ficheHTML(id);
    var duels = DUELS.filter(function (d) { return d.indexOf(id) !== -1; });
    h += '<section class="seo-sec"><h2>Simuler un second tour avec ' + esc(c.name) + "</h2>";
    if (duels.length) h += '<ul class="seo-links">' + duels.map(function (d) { return '<li><a href="' + duelURL(d[0], d[1]) + '">' + esc(C[d[0]].name) + " contre " + esc(C[d[1]].name) + "</a></li>"; }).join("") + "</ul>";
    h += '<p><a class="btn btn-primary" href="/">Faire mon pronostic complet</a></p></section>';
    h += '<section class="seo-sec"><h2>Les autres candidats</h2><ul class="seo-links cols">' + rk.filter(function (k) { return k !== id; }).map(function (k) {
      return '<li><a href="' + candURL(k) + '">' + esc(C[k].name) + "</a> <span class=\"muted num\">" + pp(trendOf(k)) + " %</span></li>";
    }).join("") + '</ul><p><a href="/sondages-presidentielle-2027">Le dernier sondage de la présidentielle 2027 →</a></p></section>';
    page.innerHTML = h;
  }

  /* --------------------------------------------------------- Second tour */
  function renderDuel(page) {
    var s = fromPath("second-tour", "d"), duel = null;
    DUELS.forEach(function (d) { if (duelSlug(d[0], d[1]) === s) duel = d; });
    if (!duel) { location.replace("/"); return; }
    var a = duel[0], b = duel[1], A = C[a], B = C[b];
    setMeta("Second tour " + A.short + " – " + B.short + " 2027 : sondages et simulateur · Pronostic 2027",
      "Que donnerait un second tour " + A.name + " contre " + B.name + " en 2027 ? Sondages publiés, reports de voix des autres électorats et simulateur gratuit pour faire votre propre pronostic.",
      duelURL(a, b));
    var polls = (D.r2Polls || []).filter(function (p) { return (p.a === a && p.b === b) || (p.a === b && p.b === a); });
    var h = '<p class="section-label">Présidentielle 2027 · second tour</p><h1 class="seo-h1">Second tour ' + esc(A.name) + " contre " + esc(B.name) + "</h1>" +
      '<div class="seo-duel">' + '<a href="' + candURL(a) + '">' + U.face(a, "xl", true) + "<b>" + esc(A.name) + '</b><span class="num">' + pp(trendOf(a)) + ' % au 1er tour</span></a><span class="vs">contre</span>' +
      '<a href="' + candURL(b) + '">' + U.face(b, "xl", true) + "<b>" + esc(B.name) + '</b><span class="num">' + pp(trendOf(b)) + " % au 1er tour</span></a></div>" +
      '<p class="seo-lead">Premier tour : dernier sondage publié (' + esc(lpSrc) + "). Réglez vous-même les reports de voix et la participation : le simulateur calcule qui l’emporte.</p>" +
      '<p><a class="btn btn-primary" href="' + simLink(a, b) + '">Simuler ce second tour</a></p>';
    h += '<section class="seo-sec"><h2>Ce que disent les sondages de second tour</h2>';
    if (polls.length) h += '<div class="table-scroll"><table><thead><tr><th>Institut</th><th>Terrain</th><th class="num">' + esc(A.short) + '</th><th class="num">' + esc(B.short) + "</th></tr></thead><tbody>" + polls.map(function (p) {
      var pa = p.a === a ? p.pa : p.pb, pb = 100 - pa;
      return '<tr><td><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.org) + "</a> pour " + esc(p.for) + "</td><td>" + esc(p.field) + '</td><td class="num">' + pa + ' %</td><td class="num">' + pb + " %</td></tr>";
    }).join("") + "</tbody></table></div>";
    else h += "<p>Aucun institut n’a encore publié d’hypothèse de second tour " + esc(A.short) + " – " + esc(B.short) + " parmi les sondages suivis par le site. Le simulateur extrapole à partir des reports mesurés sur d’autres duels.</p>";
    h += "</section>";
    var others = ranked().filter(function (k) { return k !== a && k !== b; });
    h += '<section class="seo-sec"><h2>Où iraient les voix des autres candidats ?</h2><p>Hypothèses de départ du simulateur, que vous pouvez modifier (part qui vote au second tour, puis répartition entre les deux finalistes).</p>' +
      '<div class="table-scroll"><table><thead><tr><th>Électeurs</th><th class="num">Votent</th><th class="num">' + esc(A.short) + '</th><th class="num">' + esc(B.short) + "</th></tr></thead><tbody>" +
      [a, b].concat(others).map(function (k) {
        var tt = defT(k, a, b);
        return "<tr><td>" + esc(C[k].short) + ' <span class="muted num">' + pp(trendOf(k)) + ' %</span></td><td class="num">' + tt.vote + ' %</td><td class="num">' + tt.toA + ' %</td><td class="num">' + (100 - tt.toA) + " %</td></tr>";
      }).join("") + '</tbody></table></div><p class="muted">Méthode et sources : <a href="/methode.html">page Méthode</a>.</p></section>';
    h += '<section class="seo-sec"><h2>Autres seconds tours possibles</h2><ul class="seo-links">' + DUELS.filter(function (d) { return d !== duel; }).map(function (d) {
      return '<li><a href="' + duelURL(d[0], d[1]) + '">' + esc(C[d[0]].name) + " contre " + esc(C[d[1]].name) + "</a></li>";
    }).join("") + "</ul></section>";
    page.innerHTML = h;
  }

  /* ------------------------------------------------------------ Sondages */
  function renderSondages(page) {
    var rk = ranked(), H = LP.hyps;
    function cell(x, id) { var v = x.scores[id]; return v == null ? '<td class="num muted">non testé</td>' : '<td class="num">' + pp(v) + " %</td>"; }
    function ev(id) {
      var e = LPH.evo && LPH.evo[id];
      if (e == null) return '<td class="num muted">—</td>';
      return '<td class="num ' + (e > 0 ? "up" : e < 0 ? "down" : "muted") + '">' + (e > 0 ? "+" + e : e < 0 ? "−" + Math.abs(e) : "=") + "</td>";
    }
    var h = '<p class="section-label">Publié le ' + esc(LP.published) + '</p><h1 class="seo-h1">Le dernier sondage de la présidentielle 2027</h1>' +
      '<p class="seo-lead">' + esc(LP.org) + " pour " + esc(LP.for) + ", terrain : " + esc(LP.field) + ", " + esc(LP.n) + ". Intentions de vote au premier tour, en % des exprimés. C’est ce sondage qui donne les scores de départ du simulateur.</p>" +
      '<div class="table-scroll"><table class="seo-avg"><thead><tr><th>#</th><th>Candidat</th><th class="num">' + esc(H[0].label) + '</th><th class="num">Évolution</th>' +
      H.slice(1).map(function (x) { return '<th class="num">' + esc(x.label) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rk.map(function (id, i) {
        return '<tr><td class="num">' + (i + 1) + '</td><td><a href="' + candURL(id) + '">' + U.face(id, "xs") + " " + esc(C[id].name) + '</a><br><span class="muted">' + esc(C[id].party) + '</span></td><td class="num"><b>' + pp(H[0].scores[id]) + " %</b></td>" + ev(id) +
          H.slice(1).map(function (x) { return cell(x, id); }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="muted">Évolution : par rapport à la vague du 3-5 novembre 2026 du même institut (— : pas testé alors). Marge d’erreur : ' + esc(LP.margin) + '. <a href="' + esc(LP.url) + '" target="_blank" rel="noopener">Rapport complet de l’institut</a>.</p>';
    var r2 = D.r2Polls || [];
    if (r2.length) h += '<section class="seo-sec"><h2>Second tour</h2><ul class="seo-links">' + r2.map(function (p) {
      return '<li><a href="' + duelURL(p.a, p.b) + '">' + esc(C[p.a].name) + " " + p.pa + " % – " + p.pb + " % " + esc(C[p.b].name) + '</a> <span class="muted">(' + esc(p.org) + ", " + esc(p.field) + ")</span></li>";
    }).join("") + "</ul></section>";
    h += '<section class="seo-sec"><h2>L’évolution depuis l’été, tous instituts</h2><div class="chart-card"><div id="seoChart"></div></div><p class="muted">Moyenne glissante sur trois semaines des sondages publiés par tous les instituts.</p></section>' +
      (D.pollsNote ? '<p class="muted">' + esc(D.pollsNote) + "</p>" : "") +
      '<section class="seo-sec"><h2>Et vous, qui gagnera ?</h2><p>Les sondages mesurent un rapport de force à un moment donné, pas le résultat. Faites votre propre pronostic : premier tour, reports de voix, participation.</p><p><a class="btn btn-primary" href="/">Faire mon pronostic</a></p>' +
      '<ul class="seo-links">' + DUELS.map(function (d) { return '<li><a href="' + duelURL(d[0], d[1]) + '">Second tour ' + esc(C[d[0]].short) + " – " + esc(C[d[1]].short) + "</a></li>"; }).join("") + "</ul></section>";
    page.innerHTML = h;
    var ch = document.getElementById("seoChart");
    if (ch) ch.innerHTML = U.chart(rk.slice(0, 8), { proj: {}, width: ch.clientWidth || 640, hl: null });
  }

  globalThis.P27P = { candURL: candURL, duelURL: duelURL, DUELS: DUELS };
  var page = document.getElementById("page"), kind = document.body.getAttribute("data-page");
  function render() {
    if (kind === "candidat") renderCandidat(page);
    else if (kind === "duel") renderDuel(page);
    else if (kind === "sondages") renderSondages(page);
  }
  if (page && kind) { render(); U.initTheme(render); }
})();
