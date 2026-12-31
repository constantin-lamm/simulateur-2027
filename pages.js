/* ==========================================================================
   Simulateur 2027 — pages de référencement : candidats, seconds tours, sondages
   Tout est calculé à partir de data.js : les pages restent à jour toutes seules.
   ========================================================================== */
(function () {
  "use strict";
  var U = globalThis.P27U, D = U.D, C = U.C, esc = U.esc, pct1 = U.pct1;
  var LP = D.lastPoll, LPH = LP.hyps[0];
  var fp = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
  function pp(x) { return fp.format(x); }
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
  function setMeta(title, desc, path, img) {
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
    if (img) [["property", "og:image"], ["name", "twitter:image"]].forEach(function (p) {
      var m = document.querySelector("meta[" + p[0] + '="' + p[1] + '"]');
      if (!m) { m = document.createElement("meta"); m.setAttribute(p[0], p[1]); document.head.appendChild(m); }
      m.setAttribute("content", SITE + img);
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
    setMeta(c.name + " 2027 : sondages, programme et pronostic",
      c.name + " (" + c.party + ") dans les sondages de la présidentielle 2027" + (t != null ? " : " + pp(t) + " % au dernier sondage" : "") + ". Mesures phares, programme, courbe des sondages et simulateur de second tour.",
      candURL(id), "/img/og/" + candURL(id).split("/").pop() + ".jpg");
    var h = '<a class="back-link" href="/candidats.html">← Tous les candidats</a>' +
      '<p class="section-label">Présidentielle 2027</p><h1 class="seo-h1">' + esc(c.name) + " : sondages, programme et pronostic</h1>";
    if (t != null) h += '<p class="seo-lead">' + esc(c.name) + " (" + esc(c.party) + ") est crédité" + (c.feminine ? "e" : "") + " de <b>" + pp(t) + " %</b> des intentions de vote au premier tour dans le dernier sondage publié" +
      (pos > -1 ? ", soit la <b>" + (pos === 0 ? "1re" : (pos + 1) + "e") + " place</b>" : "") + " (" + esc(lpSrc) + ").</p>";
    h += U.ficheHTML(id);
    h += plus(id);
    var duels = DUELS.filter(function (d) { return d.indexOf(id) !== -1; });
    h += '<section class="seo-sec"><h2>Simuler un second tour avec ' + esc(c.name) + "</h2>";
    if (duels.length) h += '<ul class="seo-links">' + duels.map(function (d) { return '<li><a href="' + duelURL(d[0], d[1]) + '">' + esc(C[d[0]].name) + " contre " + esc(C[d[1]].name) + "</a></li>"; }).join("") + "</ul>";
    h += '<p><a class="btn btn-primary" href="/">Faire mon pronostic complet</a></p></section>';
    h += '<section class="seo-sec"><h2>Les autres candidats</h2><ul class="seo-links cols">' + rk.filter(function (k) { return k !== id; }).map(function (k) {
      return '<li><a href="' + candURL(k) + '">' + esc(C[k].name) + "</a> <span class=\"muted num\">" + pp(trendOf(k)) + " %</span></li>";
    }).join("") + '</ul><p><a href="/sondages-presidentielle-2027">Le dernier sondage de la présidentielle 2027 →</a></p></section>';
    h += faq(id);
    page.innerHTML = h;
    if (window.P27Monte) P27Monte.candidat(page, id);
  }

  /* ------------------------------------------- Compléments des pages candidats */
  var PX = globalThis.PHILO, PLUS = globalThis.P27_PLUS || {}, PZ = globalThis.P27_PZ || {};
  var AXK = PX ? Object.keys(PX.axes) : [], AXN = { IMP: "Impôts", BUD: "Dépense publique", ECH: "Commerce", SEC: "Sécurité et justice", SOC: "Société", NAT: "Europe", RUP: "Méthode" };
  function il(id) { return C[id].feminine ? "elle" : "il"; }
  function e(id, m, f) { return C[id].feminine ? f : m; }
  function pos(id) { return PX && PX.cands[id]; }
  function others() { return Object.keys(C).filter(function (k) { return k !== "durif" && (C[k].main || C[k].withdrawn) && pos(k); }); }
  function candDist(a, b) { var d = 0; AXK.forEach(function (x) { d += Math.pow(pos(a)[x] - pos(b)[x], 2); }); return Math.sqrt(d); }
  function thinkers() {
    if (!PX) return {};
    var s = {}, n = {};
    PX.questions.forEach(function (q) { q.answers.forEach(function (a) { if (!PZ[a.p]) return; Object.keys(a.ax || {}).forEach(function (x) { s[a.p] = s[a.p] || {}; n[a.p] = n[a.p] || {}; s[a.p][x] = (s[a.p][x] || 0) + a.ax[x]; n[a.p][x] = (n[a.p][x] || 0) + 1; }); }); });
    var out = {}; Object.keys(s).forEach(function (k) { out[k] = {}; Object.keys(s[k]).forEach(function (x) { out[k][x] = s[k][x] / n[k][x]; }); });
    return out;
  }
  function pollStats(id) {
    var pts = (D.series || []).filter(function (p) { return p[2][id] != null; }).map(function (p) { return { org: p[0], d: p[1], v: p[2][id] }; });
    if (!pts.length) return null;
    var last = pts[pts.length - 1].d, t = function (d) { return new Date(d + "T12:00:00").getTime(); }, day = 864e5;
    var cur = pts.filter(function (p) { return t(last) - t(p.d) <= 30 * day; }), prev = pts.filter(function (p) { var g = t(last) - t(p.d); return g > 30 * day && g <= 60 * day; });
    var avg = function (a) { return a.length ? a.reduce(function (s, p) { return s + p.v; }, 0) / a.length : null; };
    var mn = pts.reduce(function (a, p) { return p.v < a.v ? p : a; }), mx = pts.reduce(function (a, p) { return p.v > a.v ? p : a; });
    return { n: pts.length, first: pts[0].d, mn: mn, mx: mx, cur: avg(cur), prev: avg(prev), ncur: cur.length };
  }
  function dmy(d) { return new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); }
  function plus(id) {
    var h = "", c = C[id], P = PLUS[id];
    if (P) {
      h += '<section class="seo-sec"><h2>Le parcours ' + esc(de(id)) + "</h2><p>" + esc(P.ne) + ". " + esc(c.bio || "") + '</p><ol class="cp-time">' +
        P.parcours.map(function (r) { return "<li><b>" + esc(r[0]) + "</b><span>" + esc(r[1]) + "</span></li>"; }).join("") + "</ol></section>";
    }
    var st = pollStats(id);
    if (st) {
      var trend = st.cur != null && st.prev != null ? (st.cur - st.prev >= 0.8 ? "en hausse" : st.prev - st.cur >= 0.8 ? "en baisse" : "stable") : null;
      h += '<section class="seo-sec"><h2>' + esc(c.name) + " dans les sondages</h2><p>Depuis le " + esc(dmy(st.first)) + ", " + esc(c.name) + " a été testé" + e(id, "", "e") + " dans <b>" + st.n + " sondages</b> d’intentions de vote recensés par le site. " +
        e(id, "Son", "Son") + " score le plus haut : <b>" + pp(st.mx.v) + " %</b> (" + esc(st.mx.org) + ", " + esc(dmy(st.mx.d)) + ") ; le plus bas : <b>" + pp(st.mn.v) + " %</b> (" + esc(st.mn.org) + ", " + esc(dmy(st.mn.d)) + ").";
      if (st.cur != null) h += " Sur le dernier mois, " + il(id) + " obtient en moyenne <b>" + U.f1.format(st.cur) + " %</b> dans " + st.ncur + " sondage" + (st.ncur > 1 ? "s" : "") + (trend ? ", une tendance <b>" + trend + "</b> par rapport au mois précédent (" + U.f1.format(st.prev) + " %)" : "") + ".";
      h += ' <a href="/sondages-presidentielle-2027">Voir le dernier sondage en détail →</a></p></section>';
    }
    if (pos(id)) {
      var ids = others();
      h += '<section class="seo-sec"><h2>Ses idées sur sept grands sujets</h2><p>Pour notre jeu des penseurs, chaque candidat est placé sur sept axes, d’après son programme et ses déclarations. Voici où se situe ' + esc(c.name) + ", comparé" + e(id, "", "e") + " aux autres candidats.</p>";
      AXK.forEach(function (x) {
        var v = pos(id)[x], L = PX.axes[x], a = Math.abs(v);
        var sorted = ids.slice().sort(function (p, q) { return pos(p)[x] - pos(q)[x]; });
        var side = a < 0.15 ? "au centre, entre « " + L[0] + " » et « " + L[1] + " »" : (a >= 0.6 ? "nettement" : a >= 0.3 ? "plutôt" : "légèrement") + " du côté « " + (v < 0 ? L[0] : L[1]) + " »";
        var ext = sorted[0] === id && a >= 0.3 ? " C’est l’un des candidats les plus marqués de ce côté." : sorted[sorted.length - 1] === id && a >= 0.3 ? " C’est l’un des candidats les plus marqués de ce côté." : "";
        var near = ids.filter(function (k) { return k !== id; }).sort(function (p, q) { return Math.abs(pos(p)[x] - v) - Math.abs(pos(q)[x] - v); })[0];
        h += '<div class="cp-ax"><div class="cp-ax-h"><b>' + AXN[x] + "</b><span>" + esc(L[0]) + " ↔ " + esc(L[1]) + '</span></div><div class="cp-bar">' +
          ids.map(function (k) { return '<i class="' + (k === id ? "me" : "") + '" style="left:' + (2 + (pos(k)[x] + 1) / 2 * 96) + "%" + (k === id ? ";--cc:" + U.col(k) : "") + '" title="' + esc(C[k].name) + '"></i>'; }).join("") +
          "</div><p>" + esc(c.name) + " est " + side + "." + ext + " Le plus proche sur ce sujet : " + esc(C[near].name) + ".</p></div>";
      });
      var close = ids.filter(function (k) { return k !== id; }).sort(function (p, q) { return candDist(id, p) - candDist(id, q); });
      h += "<p>Sur l’ensemble des sept sujets, les candidats les plus proches " + esc(de(id)) + " sont " + close.slice(0, 3).map(function (k) { return '<a href="' + candURL(k) + '">' + esc(C[k].name) + "</a>"; }).join(", ").replace(/, ([^,]*)$/, " et $1") +
        ". Le plus éloigné : " + esc(C[close[close.length - 1]].name) + '.</p><p class="credit">Placement établi par la rédaction du site, le même pour tous les candidats. Ce sont des repères, pas des mesures.</p></section>';
      var TH = thinkers(), tk = Object.keys(TH).filter(function (k) { return Object.keys(TH[k]).length >= 2; }).map(function (k) {
        var xs = Object.keys(TH[k]), d = Math.sqrt(xs.reduce(function (s, x) { return s + Math.pow(TH[k][x] - pos(id)[x], 2); }, 0));
        return { k: k, sim: Math.round(100 * (1 - d / (2 * Math.sqrt(xs.length)))) };
      }).sort(function (p, q) { return q.sim - p.sim; }).slice(0, 5);
      if (tk.length) h += '<section class="seo-sec"><h2>Les penseurs les plus proches de ses idées</h2><p>D’après les réponses que notre jeu attribue à chaque penseur, voici ceux dont la pensée ressemble le plus aux positions ' + esc(de(id)) + '.</p><div class="pz-grid">' +
        tk.map(function (t) { return '<a class="pz-card" href="/penseurs/' + PZ[t.k] + '"><img src="img/philo/' + t.k + '.jpg?v=3" alt="" width="72" height="72" loading="lazy"><b>' + esc(PX.philos[t.k].name) + "</b><small>" + t.sim + " % de proximité</small></a>"; }).join("") +
        '</div><p><a class="btn btn-primary" href="/philosophie">Et vous, de qui êtes-vous le plus proche ?</a></p></section>';
    }
    return h;
  }
  function faqHTML(qa) {
    var ld = { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": qa.map(function (x) { var d = document.createElement("div"); d.innerHTML = x[0]; var q = d.textContent; d.innerHTML = x[1]; return { "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": d.textContent } }; }) };
    var old = document.getElementById("ld-faq"); if (old) old.remove();
    var sc = document.createElement("script"); sc.type = "application/ld+json"; sc.id = "ld-faq"; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);
    return '<section class="seo-sec cp-faq"><h2>Questions fréquentes</h2>' + qa.map(function (x) { return "<details><summary>" + x[0] + "</summary><p>" + x[1] + "</p></details>"; }).join("") + "</section>";
  }
  function faq(id) {
    var c = C[id], t = trendOf(id), rk = ranked(), p = rk.indexOf(id), qa = [];
    qa.push([esc(c.name) + " est-" + il(id) + " candidat" + e(id, "", "e") + " à la présidentielle 2027 ?", esc(c.status || "")]);
    qa.push(["À quel parti appartient " + esc(c.name) + " ?", esc(c.name) + " représente " + esc(c.party) + ". " + esc(c.bio || "")]);
    if (t != null) qa.push(["Combien " + esc(c.name) + " fait-" + il(id) + " dans les sondages ?", "Dans le dernier sondage publié (" + esc(lpSrc) + "), " + esc(c.name) + " obtient " + pp(t) + " % des intentions de vote au premier tour" + (p > -1 ? ", à la " + (p === 0 ? "1re" : (p + 1) + "e") + " place" : "") + "."]);
    if (c.measures && c.measures.length) qa.push(["Quelles sont les principales propositions " + esc(de(id)) + " ?", c.measures.map(esc).join(" ; ") + "."]);
    else if (c.themes) qa.push(["Quelles sont les principales propositions " + esc(de(id)) + " ?", esc(c.themes)]);
    if (pos(id)) { var close = others().filter(function (k) { return k !== id; }).sort(function (a, b) { return candDist(id, a) - candDist(id, b); }); qa.push(["De quels candidats " + esc(c.name) + " est-" + il(id) + " le plus proche ?", "Sur nos sept axes (impôts, dépense publique, commerce, sécurité, société, Europe, méthode), les plus proches sont " + esc(C[close[0]].name) + " et " + esc(C[close[1]].name) + "."]); }
    return faqHTML(qa);
  }

  /* --------------------------------------------------------- Second tour */
  function renderDuel(page) {
    var s = fromPath("second-tour", "d"), duel = null;
    DUELS.forEach(function (d) { if (duelSlug(d[0], d[1]) === s) duel = d; });
    if (!duel) { location.replace("/"); return; }
    var a = duel[0], b = duel[1], A = C[a], B = C[b];
    setMeta("Second tour " + A.short + " – " + B.short + " 2027 : sondages et simulateur",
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
      return '<tr><td><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.org) + "</a> pour " + esc(p.for) + "</td><td>" + esc(p.field) + '</td><td class="num">' + pp(pa) + ' %</td><td class="num">' + pp(pb) + " %</td></tr>";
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
    var mois = (String(LP.field).match(/([a-zéèûô]+ \d{4})\s*$/i) || ["", ""])[1];
    setMeta("Sondage présidentielle 2027 : le dernier sondage" + (mois ? " (" + mois + ")" : ""),
      "Dernier sondage de la présidentielle 2027 (" + LP.org + ", " + LP.field + ") : " + rk.slice(0, 3).map(function (id) { return C[id].short + " " + pp(H[0].scores[id]) + " %"; }).join(", ") + ". Toutes les hypothèses, l’évolution, le second tour et la tendance depuis l’été.",
      "/sondages-presidentielle-2027");
    var r2a = (D.r2Polls || [])[0];
    var top = rk.slice(0, 5).map(function (id) { return { id: id, v: H[0].scores[id] }; });
    function nm(o) { return esc(C[o.id].name) + " (" + pp(o.v) + " %)"; }
    var bref = "Dans le dernier sondage publié (" + esc(LP.org) + ", terrain du " + esc(LP.field).replace(/^(\d+)-(\d+)/, "$1 au $2") + "), <b>" + esc(C[top[0].id].name) + "</b> arrive en tête du premier tour avec <b>" + pp(top[0].v) + " %</b>, devant " + nm(top[1]) + ". " +
      "Suivent " + top.slice(2).map(nm).join(", ").replace(/, ([^,]*)$/, " et $1") + "." +
      (r2a ? " Au second tour, l’institut mesure " + esc(C[r2a.a].name) + " à " + pp(r2a.pa) + " % face à " + esc(C[r2a.b].name) + " (" + pp(r2a.pb) + " %)." : "") +
      " Le premier tour aura lieu le 11 avril 2027, le second le 25 avril.";
    var h = '<p class="section-label">Publié le ' + esc(LP.published) + " · mis à jour le " + esc(dateMaj) + '</p><h1 class="seo-h1">Le dernier sondage de la présidentielle 2027</h1>' +
      '<section class="seo-sec"><h2>En bref</h2><p>' + bref + "</p></section>" +
      '<p class="seo-lead">' + esc(LP.org) + " pour " + esc(LP.for) + ", terrain : " + esc(LP.field) + ", " + esc(LP.n) + ". Intentions de vote au premier tour, en % des exprimés. C’est ce sondage qui donne les scores de départ du simulateur.</p>" +
      '<div class="table-scroll"><table class="seo-avg"><thead><tr><th>#</th><th>Candidat</th><th class="num">' + esc(H[0].label) + '</th><th class="num">Évolution</th>' +
      H.slice(1).map(function (x) { return '<th class="num">' + esc(x.label) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rk.map(function (id, i) {
        return '<tr><td class="num">' + (i + 1) + '</td><td><a href="' + candURL(id) + '">' + U.face(id, "xs") + " " + esc(C[id].name) + '</a><br><span class="muted">' + esc(C[id].party) + '</span></td><td class="num"><b>' + pp(H[0].scores[id]) + " %</b></td>" + ev(id) +
          H.slice(1).map(function (x) { return cell(x, id); }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="muted">Évolution : par rapport à la vague précédente du même institut' + (LP.evoRef ? ", la " + esc(LP.evoRef) : "") + ' (— : pas testé alors). Marge d’erreur : ' + esc(LP.margin) + '. <a href="' + esc(LP.url) + '" target="_blank" rel="noopener">Rapport complet de l’institut</a>.</p>';
    var r2 = D.r2Polls || [];
    if (r2.length) h += '<section class="seo-sec"><h2>Second tour</h2><ul class="seo-links">' + r2.map(function (p) {
      return '<li><a href="' + duelURL(p.a, p.b) + '">' + esc(C[p.a].name) + " " + pp(p.pa) + " % – " + pp(p.pb) + " % " + esc(C[p.b].name) + '</a> <span class="muted">(' + esc(p.org) + ", " + esc(p.field) + ")</span></li>";
    }).join("") + "</ul></section>";
    h += '<section class="seo-sec"><h2>L’évolution depuis l’été, tous instituts</h2><div class="chart-card"><div id="seoChart"></div></div><p class="muted">Moyenne glissante sur trois semaines des sondages publiés par tous les instituts.</p></section>' +
      (D.pollsNote ? '<p class="muted">' + esc(D.pollsNote) + "</p>" : "") +
      '<section class="seo-sec"><h2>Et vous, qui gagnera ?</h2><p>Les sondages mesurent un rapport de force à un moment donné, pas le résultat. Faites votre propre pronostic : premier tour, reports de voix, participation.</p><p><a class="btn btn-primary" href="/">Faire mon pronostic</a></p>' +
      '<ul class="seo-links">' + DUELS.map(function (d) { return '<li><a href="' + duelURL(d[0], d[1]) + '">Second tour ' + esc(C[d[0]].short) + " – " + esc(C[d[1]].short) + "</a></li>"; }).join("") + "</ul></section>";
    var qa = [
      ["Qui est en tête des sondages pour la présidentielle 2027 ?", esc(C[top[0].id].name) + " (" + esc(C[top[0].id].party) + ") est en tête du dernier sondage publié avec " + pp(top[0].v) + " % des intentions de vote au premier tour, devant " + nm(top[1]) + " et " + nm(top[2]) + "."],
      ["Quel est le dernier sondage de la présidentielle 2027 ?", "Le dernier sondage publié est celui de " + esc(LP.org) + " pour " + esc(LP.for) + ", réalisé du " + esc(LP.field).replace(/^(\d+)-(\d+)/, "$1 au $2") + " auprès de " + esc(LP.n) + " et publié le " + esc(LP.published) + "."],
      ["Quand a lieu l’élection présidentielle 2027 ?", "Le premier tour est prévu le 11 avril 2027 et le second tour le 25 avril 2027."],
      ["Les sondages sont-ils fiables ?", "Un sondage mesure un rapport de force à un moment donné, avec une marge d’erreur (ici " + esc(LP.margin) + "). Il ne prédit pas le résultat, surtout plusieurs mois avant le vote."]
    ];
    h += faqHTML(qa);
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
