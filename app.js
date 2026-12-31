/* ==========================================================================
   Simulateur 2027 — simulateur (mode pronostic et mode express)
   ========================================================================== */
(function () {
  "use strict";
  var U = globalThis.P27U, D = U.D, C = U.C, esc = U.esc, pct1 = U.pct1, f1 = U.f1, f0 = U.f0;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function sessGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sessSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* indisponible */ } }
  function fem(id, m, f) { return C[id].feminine ? f : m; }

  var ICON = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>'
  };

  /* ------------------------------------------------------------------ État */
  function fresh(mode) {
    var running = {};
    U.ORDER.forEach(function (id) { running[id] = !!C[id].main; });
    return {
      v: 2, mode: mode || "manual",
      prim: { on: null, parts: ["lisnard", "retailleau", "attal"], winner: null },
      running: running, turnout: D.turnoutDefault,
      r1: {}, r1x: {}, set: {}, order: [], def: {}, key: "", locks: {}, active: null, hl: null,
      tr: {}, b1: D.blank1Default, b2: D.blank2Default, showSmall: false, showOthers: false, chartOpen: true
    };
  }
  var S = fresh();
  var step = 0;
  function steps() { return S.mode === "express" ? ["candidats"] : ["primaire", "candidats", "participation", "tour1", "tour2", "finalistes"]; }
  function primParts() { return S.prim.on ? U.ORDER.filter(function (id) { return S.prim.parts.indexOf(id) !== -1; }) : []; }
  function runningIds() {
    var parts = primParts();
    return U.ORDER.filter(function (id) { return parts.indexOf(id) !== -1 ? id === S.prim.winner : !!S.running[id]; });
  }
  function aff(from, to) { return D.affinity[C[from].family][C[to].family]; }

  /* Arrondi au demi-point par la méthode des plus forts restes (total exact) */
  function roundHalf(exact, ids, target) {
    var r = {}, sum = 0;
    function fl(id) { return Math.floor(exact[id] * 2 + 1e-9) / 2; }
    ids.forEach(function (id) { r[id] = fl(id); sum += r[id]; });
    var units = Math.round((target - sum) * 2);
    var order = ids.slice().sort(function (a, b) {
      return ((exact[b] - fl(b)) - (exact[a] - fl(a))) || (exact[b] - exact[a]) || U.ORDER.indexOf(a) - U.ORDER.indexOf(b);
    });
    for (var i = 0; i < units && order.length; i++) r[order[i % order.length]] += 0.5;
    return r;
  }

  /* Hypothèse du dernier sondage la plus proche des candidats en lice : coût = intentions à redistribuer (testés mais absents)
     + scores à ajouter (en lice mais non testés, pris dans l'hypothèse 0). À égalité, l'hypothèse 0 (la plus large). */
  function pickHyp(ids) {
    var H = D.lastPoll.hyps, best = 0, bc = Infinity;
    H.forEach(function (h, i) {
      var c = 0;
      Object.keys(h.scores).forEach(function (id) { if (ids.indexOf(id) === -1) c += h.scores[id]; });
      ids.forEach(function (id) { if (h.scores[id] == null) c += C[id].baseline || 0; });
      if (c < bc - 1e-9) { bc = c; best = i; }
    });
    return best;
  }
  function pollRef(id) { var h = D.lastPoll.hyps[S.hypI || 0], v = h.scores[id]; return v != null ? v : C[id].baseline > 0 ? C[id].baseline : null; }

  /* Scores de départ : hypothèse la plus proche du dernier sondage publié, puis redistribution des absents (voir la méthode) */
  function defaultR1() {
    var ids = runningIds(), base = {}, out = {};
    var hi = pickHyp(ids), hs = D.lastPoll.hyps[hi].scores; S.hypI = hi;
    U.ORDER.forEach(function (id) { base[id] = hs[id] != null ? hs[id] : (hi && ids.indexOf(id) === -1 ? 0 : C[id].baseline || 0); });
    ids.forEach(function (id) { out[id] = base[id]; });
    function prorata(amount, pool, w) {
      var ws = pool.map(w), tot = ws.reduce(function (s, x) { return s + x; }, 0);
      pool.forEach(function (id, i) { out[id] += tot > 0 ? amount * ws[i] / tot : amount / pool.length; });
    }
    function spread(from, amount) { prorata(amount, ids, function (id) { return Math.max(base[id], 0.3) * aff(from, id); }); }
    function give(from, amount) {
      if (amount <= 0 || !ids.length) return;
      var tab = D.firstRoundTransfers[from];
      if (tab) {
        var used = 0;
        Object.keys(tab).forEach(function (r) { if (ids.indexOf(r) !== -1) { out[r] += amount * tab[r] / 100; used += tab[r]; } });
        spread(from, amount * (100 - used) / 100);
        return;
      }
      var fam = ids.filter(function (x) { return C[x].family === C[from].family; });
      if (fam.length) { prorata(amount * 0.7, fam, function (id) { return Math.max(base[id], 0.3); }); spread(from, amount * 0.3); }
      else spread(from, amount);
    }
    var parts = primParts();
    parts.forEach(function (id) {
      if (id === S.prim.winner || !S.prim.winner) return;
      var toW = base[id] * 0.5 * Math.min(1, aff(id, S.prim.winner) / 2.4);
      out[S.prim.winner] += toW;
      give(id, base[id] - toW);
    });
    U.ORDER.forEach(function (id) { if (ids.indexOf(id) === -1 && parts.indexOf(id) === -1) give(id, base[id]); });
    var tot = ids.reduce(function (s, id) { return s + out[id]; }, 0);
    ids.forEach(function (id) { out[id] = tot > 0 ? out[id] * 100 / tot : 100 / ids.length; });
    return out;
  }

  function ensureR1() {
    var ids = runningIds();
    var key = S.mode + "|" + ids.join(",") + "|" + S.prim.winner;
    if (key === S.key) return;
    S.key = key; S.def = defaultR1(); S.locks = {}; S.set = {}; S.r1 = {}; S.r1x = {}; S.active = null; S.hl = null; S.editing = null;
    S.order = ids.slice().sort(function (a, b) { return ((C[b].joke ? 1 : 0) - (C[a].joke ? 1 : 0)) || (S.def[b] - S.def[a]) || U.ORDER.indexOf(a) - U.ORDER.indexOf(b); });
    if (S.mode === "express") fillFromDefaults(ids, 100);
  }
  function fillFromDefaults(ids, target) {
    var r = roundHalf(scaleTo(S.def, ids, target), ids, target);
    ids.forEach(function (id) { S.r1[id] = r[id]; S.set[id] = true; });
    if (allSet()) enterPhaseB();
  }
  function scaleTo(src, ids, target) {
    var tot = ids.reduce(function (s, id) { return s + src[id]; }, 0), o = {};
    ids.forEach(function (id) { o[id] = tot > 0 ? src[id] * target / tot : target / ids.length; });
    return o;
  }
  function allSet() { return runningIds().every(function (id) { return S.set[id]; }); }
  function pendingIds() { return S.order.filter(function (id) { return !S.set[id]; }); }
  function setTotal(except) { return runningIds().reduce(function (s, id) { return s + (S.set[id] && id !== except ? S.r1[id] : 0); }, 0); }
  function remaining(except) { return Math.max(0, Math.round((100 - setTotal(except)) * 2) / 2); }
  function enterPhaseB() { runningIds().forEach(function (id) { S.r1x[id] = S.r1[id]; }); }

  function setShare(id, v) {
    var ids = runningIds();
    var free = ids.filter(function (x) { return x !== id && !S.locks[x]; });
    if (!free.length) return;
    var lockedSum = ids.reduce(function (s, x) { return s + (x !== id && S.locks[x] ? S.r1[x] : 0); }, 0);
    v = clamp(Math.round(v * 2) / 2, 0, 100 - lockedSum);
    var target = 100 - lockedSum - v;
    var cur = free.reduce(function (s, x) { return s + S.r1x[x]; }, 0);
    free.forEach(function (x) { S.r1x[x] = cur > 0 ? S.r1x[x] * target / cur : target / free.length; });
    S.r1x[id] = v; S.r1[id] = v;
    ids.forEach(function (x) { if (S.locks[x]) S.r1x[x] = S.r1[x]; });
    var r = roundHalf(S.r1x, free, target);
    free.forEach(function (x) { S.r1[x] = r[x]; });
  }
  function rankCmp(a, b) {
    return (S.r1[b] - S.r1[a]) || ((S.r1x[b] || 0) - (S.r1x[a] || 0)) || U.ORDER.indexOf(a) - U.ORDER.indexOf(b);
  }
  function ranking() { return runningIds().slice().sort(rankCmp); }
  function finalists() { var r = ranking(); return [r[0], r[1]]; }

  /* Reports : mémorisés par duel (paire triée), donc conservés si les finalistes échangent leur rang */
  function pairKey(a, b) { return [a, b].sort().join("|"); }
  var ABST = "_abst";
  function defT(from, a, b) {
    if (from === ABST) return { vote: D.r2AbstVote, toA: splitR1(a, b) };
    if (from === a || from === b) {
      var L = D.r2Loyal[from] || D.r2Loyal._;
      return { vote: L.vote, toA: from === a ? L.own : 100 - L.own };
    }
    var aa = aff(from, a), ab = aff(from, b);
    return { vote: Math.round((aa + ab) / (aa + ab + 1) * 100), toA: Math.round(aa / (aa + ab) * 100) };
  }
  function getT(from, a, b) {
    var m = S.tr[pairKey(a, b)] && S.tr[pairKey(a, b)][from];
    if (!m) return defT(from, a, b);
    var first = [a, b].sort()[0];
    return { vote: m.vote, toA: a === first ? m.first : 100 - m.first };
  }
  function setT(from, a, b, vote, toA) {
    var k = pairKey(a, b), first = [a, b].sort()[0];
    S.tr[k] = S.tr[k] || {};
    S.tr[k][from] = { vote: vote, first: a === first ? toA : 100 - toA };
  }

  /* Électeurs du 1er tour (finalistes compris), en points de suffrages exprimés du 1er tour */
  function votesFrom(a, b) {
    var va = 0, vb = 0, rows = [];
    runningIds().forEach(function (id) {
      if (!S.r1[id]) return;
      var t = getT(id, a, b);
      var ga = S.r1[id] * t.vote / 100 * t.toA / 100, gb = S.r1[id] * t.vote / 100 * (100 - t.toA) / 100;
      va += ga; vb += gb;
      rows.push({ id: id, fin: id === a || id === b ? 1 : 0, share: S.r1[id], vote: t.vote, toA: t.toA, ga: ga, gb: gb });
    });
    return { va: va, vb: vb, rows: rows };
  }
  /* Par défaut, les abstentionnistes qui reviennent votent comme les autres électeurs du second tour */
  function splitR1(a, b) { var v = votesFrom(a, b), t = v.va + v.vb; return t > 0 ? Math.round(v.va / t * 100) : 50; }
  function exRatio() { return 1 - S.b1 / 100; }
  /* Abstentionnistes, blancs et nuls du 1er tour : part des inscrits, puis en points d'exprimés du 1er tour */
  function poolShare() { return 1 - S.turnout * exRatio(); }
  function poolUnits() { return poolShare() / (S.turnout * exRatio()) * 100; }
  function secondRound() {
    var f = finalists(), a = f[0], b = f[1], v = votesFrom(a, b), va = v.va, vb = v.vb, rows = v.rows;
    rows.sort(function (x, y) { return (y.fin - x.fin) || y.share - x.share; });
    var ta = getT(ABST, a, b), au = poolUnits();
    var aa = au * ta.vote / 100 * ta.toA / 100, ab = au * ta.vote / 100 * (100 - ta.toA) / 100;
    va += aa; vb += ab;
    rows.push({ id: ABST, abst: true, fin: 0, share: poolShare() * 100, vote: ta.vote, toA: ta.toA, ga: aa, gb: ab });
    var tot = va + vb, pa = tot > 0 ? va / tot * 100 : 50;
    var ex = D.inscrits * S.turnout * exRatio(), ex2 = S.turnout * exRatio() * tot / 100;
    return { a: a, b: b, pa: pa, pb: 100 - pa, va: va, vb: vb, votesA: ex * va / 100, votesB: ex * vb / 100,
      turnout2: Math.min(1, ex2 / (1 - S.b2 / 100)), rows: rows };
  }

  /* ------------------------------------------------------- Lien partagé */
  function encodeState() {
    var f = finalists(), o = { v: 2, m: S.mode, p: S.prim.on ? [primParts(), S.prim.winner] : 0, t: Math.round(S.turnout * 1000), r: {}, x: {} };
    runningIds().forEach(function (id) { o.r[id] = S.r1[id]; });
    runningIds().forEach(function (id) { var t = getT(id, f[0], f[1]); o.x[id] = [t.vote, t.toA]; });
    var ta = getT(ABST, f[0], f[1]); o.ab = [ta.vote, ta.toA]; o.b = [Math.round(S.b1 * 10), Math.round(S.b2 * 10)];
    return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function has(id) { return Object.prototype.hasOwnProperty.call(C, id); }
  function decodeState(s) {
    try {
      var o = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));
      if (!o || o.v !== 2 || !o.r) return null;
      var st = fresh(o.m === "express" ? "express" : "manual");
      U.ORDER.forEach(function (id) { st.running[id] = false; });
      if (Array.isArray(o.p)) {
        var parts = (o.p[0] || []).filter(has);
        if (parts.length < 2 || parts.indexOf(o.p[1]) === -1) return null;
        st.prim = { on: true, parts: parts, winner: o.p[1] };
      } else st.prim = { on: false, parts: [], winner: null };
      st.turnout = Number.isFinite(Number(o.t)) ? clamp(Number(o.t) / 1000, 0.5, 0.9) : D.turnoutDefault;
      var exact = {};
      Object.keys(o.r).forEach(function (id) { if (has(id)) { st.running[id] = true; exact[id] = clamp(Number(o.r[id]) || 0, 0, 100); } });
      S = st;
      var ids = runningIds();
      if (ids.length < 2) return null;
      ids.forEach(function (id) { if (exact[id] == null) exact[id] = 0; });
      var r = roundHalf(scaleTo(exact, ids, 100), ids, 100);
      S.key = S.mode + "|" + ids.join(",") + "|" + S.prim.winner;
      S.def = exact; S.order = ids.slice();
      ids.forEach(function (id) { S.r1[id] = r[id]; S.set[id] = true; S.r1x[id] = r[id]; });
      var f = finalists();
      Object.keys(o.x || {}).forEach(function (id) {
        if (has(id) && Array.isArray(o.x[id])) setT(id, f[0], f[1], clamp(Number(o.x[id][0]) || 0, 0, 100), clamp(Number(o.x[id][1]) || 0, 0, 100));
      });
      if (Array.isArray(o.ab)) setT(ABST, f[0], f[1], clamp(Number(o.ab[0]) || 0, 0, 100), clamp(Number(o.ab[1]) || 0, 0, 100));
      else if (o.n) { /* liens des pages « second tour » : hypothèses par défaut du simulateur */ }
      else {
        /* Anciens liens (sans o.ab) : ancien modèle, finalistes fidèles à 100 %, abstentionnistes absents */
        setT(ABST, f[0], f[1], 0, 50);
        if (!o.x || !o.x[f[0]]) setT(f[0], f[0], f[1], 100, 100);
        if (!o.x || !o.x[f[1]]) setT(f[1], f[0], f[1], 100, 0);
      }
      if (Array.isArray(o.b)) { S.b1 = clamp(Number(o.b[0]) / 10 || 0, 0, 10); S.b2 = clamp(Number(o.b[1]) / 10 || 0, 0, 20); }
      return S;
    } catch (e) { return null; }
  }

  function save() { sessSet("p27-s", JSON.stringify(S)); }
  function restore() {
    try {
      var o = JSON.parse(sessGet("p27-s") || "null");
      if (!o || o.v !== 2) return false;
      if (!Object.keys(o.running || {}).every(has)) return false;
      var st = fresh(o.mode);
      Object.keys(st).forEach(function (k) { if (o[k] !== undefined) st[k] = o[k]; });
      S = st; return true;
    } catch (e) { return false; }
  }

  /* ------------------------------------------------------------ Navigation */
  var screens = $$(".screen");
  function showScreen(name) {
    screens.forEach(function (s) { s.classList.toggle("active", s.getAttribute("data-screen") === name); });
    $("#dock").classList.toggle("show", name === "flow");
    window.scrollTo(0, 0);
  }
  function validAt(name) {
    if (name === "primaire") return S.prim.on === false || (S.prim.on === true && primParts().length >= 2 && primParts().indexOf(S.prim.winner) !== -1);
    if (name === "candidats") return runningIds().length >= 2;
    if (name === "tour1") { ensureR1(); return allSet(); }
    return true;
  }
  function go(to, opts) {
    opts = opts || {};
    if (U.inSilence() && to !== "accueil") to = "accueil";
    var st = steps();
    if (to !== "accueil") {
      var idx = to === "resultat" ? st.length : st.indexOf(to);
      if (idx === -1) { to = st[0]; idx = 0; }
      for (var j = 0; j < idx; j++) if (!validAt(st[j])) { to = st[j]; opts.replace = true; break; }
    }
    try { render(to); }
    catch (e) { if (window.console) console.error(e); S = fresh(S.mode); to = steps()[0]; opts.replace = true; render(to); }
    if (opts.push !== false) {
      var url = to === "accueil" ? location.pathname : location.pathname + "#" + to;
      try { history[opts.replace ? "replaceState" : "pushState"]({ v: to, app: 1 }, "", url); } catch (e) { /* file:// */ }
    }
    save();
  }
  function render(to) {
    if (to === "accueil") { showScreen("accueil"); return; }
    if (to === "resultat") { renderResult(false); showScreen("resultat"); return; }
    step = steps().indexOf(to);
    showScreen("flow");
    renderStep();
  }
  window.addEventListener("popstate", function (e) {
    var v = (e.state && e.state.v) || (location.hash || "").slice(1) || "accueil";
    if (e.state && e.state.shared) { var st = decodeState(new URLSearchParams(location.search).get("s") || ""); if (st) { renderResult(true); showScreen("resultat"); return; } }
    go(v, { push: false });
  });
  $$("[data-start]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (U.inSilence()) return;
      S = fresh(b.getAttribute("data-start"));
      try { history.replaceState({ v: "accueil", app: 1 }, "", location.pathname); } catch (e) { /* */ }
      go(steps()[0]);
    });
  });
  $("#backBtn").addEventListener("click", function () {
    if (history.state && history.state.app && history.state.v === steps()[step]) history.back();
    else go(step === 0 ? "accueil" : steps()[step - 1], { replace: true });
  });
  $("#nextBtn").addEventListener("click", function () {
    var s = steps()[step];
    if (!validAt(s)) { nudge(s); return; }
    if (step < steps().length - 1) go(steps()[step + 1]);
    else go("resultat");
  });
  function nudge(s) {
    if (s === "primaire") {
      if (S.prim.on == null) toast("Répondez d’abord : primaire ou pas ?");
      else if (primParts().length < 2) toast("Il faut au moins deux participants.");
      else { toast("Choisissez le vainqueur de la primaire."); var w = $("#optWin"); if (w) w.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" }); }
    } else if (s === "candidats") toast("Il faut au moins deux candidats.");
    else if (s === "tour1") {
      var n = pendingIds().length;
      toast(n === 1 ? "Il reste un candidat à régler." : "Il reste " + n + " candidats à régler.");
      var a = $(".row.active"); if (a) a.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }
  function updateDock() {
    var s = steps()[step], btn = $("#nextBtn"), ok = validAt(s);
    btn.setAttribute("aria-disabled", ok ? "false" : "true");
    var label = { primaire: "Choisir les candidats", candidats: "Régler la participation", participation: "Passer au premier tour", tour1: "Passer aux reports de voix", tour2: "Régler la mobilisation" }[s] || "Continuer";
    if (S.mode === "express") label = "Lancer la simulation";
    else if (s === "finalistes") label = "Voir le résultat";
    else if (s === "tour1" && !ok) { var n = pendingIds().length; label = "Encore " + n + " à régler"; }
    btn.textContent = label;
    var p = ((step + 1) / steps().length) * 100;
    $("#progressFill").style.width = p + "%";
    $("#progressTrack").setAttribute("aria-valuenow", Math.round(p));
    $("#progressTrack").setAttribute("aria-valuetext", "Étape " + (step + 1) + " sur " + steps().length);
    $("#progressCount").textContent = (step + 1) + "/" + steps().length;
    $(".progress").classList.toggle("hidden", S.mode === "express");
  }

  /* ----------------------------------------------------------- Étapes */
  var host = $("#stepHost");
  /* Grand écran : l’intitulé de l’étape à gauche, les choix à droite */
  function wrapHead() {
    var kids = [].slice.call(host.children), head = document.createElement("div"), body = document.createElement("div");
    head.className = "step-head"; body.className = "step-body";
    kids.forEach(function (k) { ((!body.firstChild && /(^| )step-(kicker|title|help)( |$)/.test(k.className)) || /(^| )(podium|total-bar|duel)( |$)/.test(k.className) ? head : body).appendChild(k); });
    host.appendChild(head); host.appendChild(body);
  }
  function renderStep() {
    var s = steps()[step];
    if (s === "primaire") renderPrimaire();
    if (s === "candidats") renderCandidats();
    if (s === "participation") renderParticipation();
    if (s === "tour1") renderTour1();
    if (s === "tour2") renderTour2();
    if (s === "finalistes") renderFinalistes();
    updateDock();
    var h = $(".step-title", host);
    if (h) { h.setAttribute("tabindex", "-1"); try { h.focus({ preventScroll: true }); } catch (e) { /* */ } }
    $("#srStatus").textContent = "Étape " + (step + 1) + " sur " + steps().length + " : " + (h ? h.textContent : "");
  }

  function radios(group) {
    var opts = $$(".option", group);
    opts.forEach(function (o, i) {
      o.setAttribute("tabindex", o.getAttribute("aria-checked") === "true" || (i === 0 && !opts.some(function (x) { return x.getAttribute("aria-checked") === "true"; })) ? "0" : "-1");
      o.addEventListener("keydown", function (e) {
        var k = e.key, d = k === "ArrowDown" || k === "ArrowRight" ? 1 : k === "ArrowUp" || k === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = opts[(i + d + opts.length) % opts.length];
        n.focus(); n.click();
      });
    });
  }

  function renderPrimaire() {
    var on = S.prim.on;
    var h = '<p class="step-kicker">Étape 1 · La droite et le centre</p>' +
      '<h2 class="step-title">Une primaire de la droite et du centre&nbsp;?</h2>' +
      '<p class="step-help">' + esc(D.primaryContext) + "</p>" +
      '<div class="options two" role="radiogroup" aria-label="Primaire de la droite et du centre" id="optOn">' +
      opt("yes", "Oui, une primaire", "Vous choisissez qui y participe.", on === true) +
      opt("no", "Non, pas de primaire", "Chacun décide seul.", on === false) + "</div>";
    if (on) {
      h += '<div class="subq"><h3>Qui y participe&nbsp;?</h3><div class="chips" id="parts">';
      D.primaryPool.forEach(function (id) {
        var p = S.prim.parts.indexOf(id) !== -1;
        h += '<button type="button" class="chip" aria-pressed="' + p + '" data-id="' + id + '">' + U.face(id, "sm") + "<span>" + esc(C[id].short) + "</span></button>";
      });
      h += "</div></div>";
      var parts = primParts();
      h += '<div class="subq"><h3>Qui la gagne&nbsp;?</h3>';
      if (parts.length < 2) h += '<p class="hint">' + ICON.info + "<span>Choisissez au moins deux participants.</span></p>";
      else {
        h += '<div class="options faces" role="radiogroup" aria-label="Vainqueur de la primaire" id="optWin">';
        parts.forEach(function (id) {
          h += '<button type="button" class="option face-opt" role="radio" aria-checked="' + (S.prim.winner === id) + '" data-value="' + id + '">' +
            U.face(id, "lg", true) + '<span class="t">' + esc(C[id].name) + '</span><span class="d">' + esc(C[id].party) + '</span><span class="check">' + ICON.check + "</span></button>";
        });
        h += "</div>";
      }
      h += "</div>";
    }
    host.innerHTML = h; wrapHead();
    radios($("#optOn"));
    $$("#optOn .option").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-value") === "yes";
        if (S.prim.on === v) return;
        S.prim.on = v; renderPrimaire(); updateDock(); save();
        var f = $('#optOn .option[data-value="' + (v ? "yes" : "no") + '"]'); if (f) f.focus({ preventScroll: true });
        if (v) { var sq = $(".subq"); if (sq) sq.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" }); }
      });
    });
    $$("#parts .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-id"), i = S.prim.parts.indexOf(id);
        if (i === -1) S.prim.parts.push(id); else S.prim.parts.splice(i, 1);
        if (S.prim.parts.indexOf(S.prim.winner) === -1) S.prim.winner = null;
        var y = window.scrollY; renderPrimaire(); window.scrollTo(0, y); updateDock(); save();
        var f = $('#parts .chip[data-id="' + id + '"]'); if (f) f.focus({ preventScroll: true });
      });
    });
    var ow = $("#optWin");
    if (ow) {
      radios(ow);
      $$("#optWin .option").forEach(function (b) {
        b.addEventListener("click", function () {
          S.prim.winner = b.getAttribute("data-value");
          $$("#optWin .option").forEach(function (o) { o.setAttribute("aria-checked", o === b ? "true" : "false"); o.setAttribute("tabindex", o === b ? "0" : "-1"); });
          updateDock(); save();
        });
      });
    }
  }
  function opt(value, title, desc, checked) {
    return '<button type="button" class="option" role="radio" aria-checked="' + (checked ? "true" : "false") + '" data-value="' + value + '">' +
      '<span><span class="t">' + title + '</span><span class="d">' + desc + '</span></span><span class="check">' + ICON.check + "</span></button>";
  }

  function tileState(id) {
    var parts = primParts();
    if (parts.indexOf(id) !== -1) return id === S.prim.winner ? { on: true, lock: true, label: "Primaire" } : { on: false, lock: true, label: fem(id, "Battu", "Battue") };
    return { on: !!S.running[id], lock: false, label: S.running[id] ? fem(id, "Candidat", "Candidate") : fem(id, "Absent", "Absente") };
  }
  function renderCandidats() {
    var express = S.mode === "express";
    var h = '<p class="step-kicker">' + (express ? "Simulation express" : "Étape 2 · Les candidatures") + "</p>" +
      '<h2 class="step-title">Qui se présente au premier tour&nbsp;?</h2>' +
      (express ? '<p class="step-help">Le simulateur estime les deux tours à partir du dernier sondage publié. Ce n’est pas un sondage.</p>' : "") +
      '<div class="cand-grid" id="grid">';
    U.ALPHA.concat(U.OTHERS).forEach(function (id) {
      var t = tileState(id), joke = C[id].joke;
      h += '<div class="cand-tile' + (joke ? " joke" : "") + '" data-id="' + id + '" data-on="' + t.on + '"' + (t.lock ? ' data-lock="1"' : "") + ' style="--cc:' + U.col(id) + '">' +
        '<button type="button" class="tile-hit" aria-pressed="' + t.on + '"' + (t.lock ? ' aria-disabled="true"' : "") + ' aria-label="' + esc(C[id].name) + " : " + esc(t.label) + '"></button>' +
        U.face(id, "lg", t.on) + '<span class="state">' + esc(joke && !t.on ? "Bonus" : t.label) + "</span>" +
        '<span class="name">' + esc(C[id].name) + '</span><span class="party">' + esc(joke ? "Le « Christ cosmique »" : C[id].party) + "</span>" +
        '<button type="button" class="info-btn" data-info="' + id + '" aria-label="Fiche de ' + esc(C[id].name) + '">' + ICON.info + "</button></div>";
    });
    h += "</div>";
    host.innerHTML = h; wrapHead();
    $$("#grid .tile-hit").forEach(function (b) {
      b.addEventListener("click", function () {
        var tile = b.parentNode, id = tile.getAttribute("data-id");
        if (tile.hasAttribute("data-lock")) { toast(S.prim.winner === id ? "Désigné par la primaire." : "Éliminé à la primaire."); return; }
        if (S.running[id] && runningIds().length <= 2) { toast("Il faut au moins deux candidats."); return; }
        S.running[id] = !S.running[id];
        var t = tileState(id);
        tile.setAttribute("data-on", t.on); b.setAttribute("aria-pressed", t.on);
        $(".state", tile).textContent = C[id].joke && !t.on ? "Bonus" : t.label; $(".face", tile).classList.toggle("ring", t.on);
        b.setAttribute("aria-label", C[id].name + " : " + t.label);
        updateDock(); save();
      });
    });
    $$("[data-info]").forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); U.openSheet(b.getAttribute("data-info")); }); });
  }

  function renderParticipation() {
    var v = Math.round(S.turnout * 1000) / 10;
    function at(x) { return ((x - 50) / 40 * 100).toFixed(2) + "%"; }
    var h = '<p class="step-kicker">Étape 3 · La participation</p>' +
      '<h2 class="step-title">Combien de Français iront voter au premier tour&nbsp;?</h2>' +
      '<p class="step-help">' + esc(D.turnoutHelp) + "</p>" +
      '<div class="slider-wrap"><p class="big-value num"><span id="tv">' + pct1(v) + '</span><small>&nbsp;%</small></p>' +
      '<p class="big-sub">soit environ <span class="num" id="tvv">' + mill(D.inscrits * S.turnout) + "</span> de votants sur " + mill(D.inscrits) + " d’inscrits</p>" +
      '<label class="sr-only" for="turnout">Participation au premier tour</label>' +
      '<input type="range" id="turnout" min="50" max="90" step="0.5" value="' + v + '">' +
      '<div class="ticks"><span style="left:' + at(D.turnout2022) + '">2022 · 73,7 %</span><span style="left:' + at(84.8) + '">Record · 84,8 %</span></div>' +
      '<div class="scale-labels"><span>50 %</span><span>90 %</span></div></div>';
    host.innerHTML = h; wrapHead();
    var r = $("#turnout"); paint(r, 50, 90);
    r.addEventListener("input", function () {
      S.turnout = Number(r.value) / 100;
      $("#tv").textContent = pct1(Number(r.value)); $("#tvv").textContent = mill(D.inscrits * S.turnout); paint(r, 50, 90);
    });
    r.addEventListener("change", save);
  }
  function mill(n) { return f1.format(n / 1e6) + " millions"; }
  function paint(r, min, max, color, color2) {
    r.style.setProperty("--fill", ((Number(r.value) - min) / (max - min) * 100) + "%");
    if (color) r.style.setProperty("--track", color);
    if (color2) r.style.setProperty("--track2", color2);
  }

  /* --------------------------------------------- Étape 4 : premier tour */
  function r1Max() {
    var m = 0; runningIds().forEach(function (id) { m = Math.max(m, S.r1[id] || 0, S.def[id] || 0); });
    return Math.max(60, Math.ceil(m / 10) * 10);
  }
  function renderTour1() {
    ensureR1();
    if (!S.active || S.set[S.active]) S.active = pendingIds()[0] || null;
    var h = '<p class="step-kicker">Étape 4 · Le premier tour</p>' +
      '<h2 class="step-title">Classez-les, du premier au dernier.</h2>' +
      '<div class="podium" id="podium" aria-hidden="true"></div>' +
      '<div class="total-bar" id="totalBar"></div>' +
      '<div class="rows" id="rows">';
    S.order.forEach(function (id) {
      h += '<div class="row" data-id="' + id + '">' +
        '<span class="rank num" data-rank></span>' + U.face(id, "sm") +
        '<div class="who"><div class="nm"><b>' + esc(C[id].name) + '</b></div><span class="sub" data-sub></span></div>' +
        '<div class="val"><input class="numin num" type="number" inputmode="decimal" min="0" max="100" step="0.5" aria-label="Score de ' + esc(C[id].name) + ' en %"><span class="pc">%</span>' +
        '<button type="button" class="lock" aria-pressed="false" aria-label="Figer le score de ' + esc(C[id].name) + '">' + ICON.unlock + "</button></div>" +
        '<label class="sr-only" for="r-' + id + '">Score de ' + esc(C[id].name) + "</label>" +
        '<input type="range" id="r-' + id + '" min="0" max="60" step="0.5"></div>';
    });
    h += '</div><div class="chart-card" id="chartBox"><p class="chart-title" id="chartTitle">Tendance des sondages</p><div id="chartHost"></div></div><div class="tour1-actions"><button type="button" class="btn btn-ghost btn-small" id="fillBtn">Compléter avec les sondages</button>' +
      '<button type="button" class="linklike" id="resetR1">Tout recommencer</button></div><p class="hint" id="tieNote" hidden></p>' +
      '<div class="transfer transfer-abst blank-card" id="blankWrap" hidden><div class="ctrl"><label for="b1"><span>Votes blancs et nuls au 1er tour <span class="muted">· 2022&nbsp;: 2,2&nbsp;%</span></span><output class="num" id="b1o"></output></label>' +
      '<input type="range" id="b1" min="0" max="10" step="0.1" value="' + S.b1 + '"><div class="ends"><span>0 %</span><span>10 %</span></div></div></div>';
    host.innerHTML = h; wrapHead();
    (function () {
      var r = $("#b1");
      function up() { S.b1 = Number(r.value); $("#b1o").textContent = pct1(S.b1) + " % des votants"; paint(r, 0, 10, "var(--ink-2)"); }
      r.addEventListener("input", up); r.addEventListener("change", save); up();
    })();

    $$("#rows .row").forEach(function (row) {
      var id = row.getAttribute("data-id"), r = $("input[type=range]", row);
      function activate() { if (!allSet() && !S.set[id]) { S.active = id; } S.hl = id; S.editing = id; syncTour1(false); }
      row.addEventListener("pointerdown", activate);
      r.addEventListener("focus", activate);
      r.addEventListener("input", function () {
        if (allSet() && S.r1x[id] != null) setShare(id, Number(r.value));
        else {
          var v = clamp(Math.round(Number(r.value) * 2) / 2, 0, remaining(id));
          S.r1[id] = v; S.set[id] = true;
          if (Number(r.value) !== v) r.value = v;
        }
        S.hl = id; S.editing = id;
        syncTour1(false);
      });
      r.addEventListener("change", function () { afterSet(); });
      var ni = $(".numin", row);
      ni.addEventListener("focus", activate);
      /* Aperçu pendant la frappe : le graphique et le curseur suivent, sans réordonner */
      ni.addEventListener("input", function () {
        var v = parseFloat(String(ni.value).replace(",", "."));
        if (!isFinite(v)) { S.preview = null; drawChartSoon(); return; }
        v = clamp(Math.round(v * 2) / 2, 0, allSet() ? 100 : remaining(id));
        S.preview = { id: id, v: v }; S.hl = id;
        r.value = v; paint(r, 0, Number(r.max), U.col(id));
        drawChartSoon();
      });
      var commit = function () {
        var v = parseFloat(String(ni.value).replace(",", "."));
        S.preview = null;
        if (!isFinite(v)) { syncTour1(false); return false; }
        var cur = S.set[id] ? S.r1[id] : null;
        if (cur != null && Math.round(v * 2) / 2 === cur) return true;
        var next = nextRowAfter(id);
        if (allSet() && S.r1x[id] != null) setShare(id, v);
        else { S.r1[id] = clamp(Math.round(v * 2) / 2, 0, remaining(id)); S.set[id] = true; }
        S.hl = next && !allSet() ? next : id; afterSet(next);
        return true;
      };
      ni.addEventListener("change", commit);
      ni.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        var next = nextRowAfter(id);
        commit();
        var target = next && $('#rows [data-id="' + next + '"] .numin');
        if (target && !target.disabled) {
          try { target.focus({ preventScroll: true }); } catch (er) { target.focus(); }
          var rc = target.getBoundingClientRect();
          if (rc.bottom > window.innerHeight - 110 || rc.top < 150) target.closest(".row").scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
        } else ni.blur();
      });
      $(".lock", row).addEventListener("click", function () {
        if (!allSet()) return;
        S.locks[id] = !S.locks[id];
        if (runningIds().filter(function (x) { return !S.locks[x]; }).length < 2) { S.locks[id] = false; toast("Gardez au moins deux scores libres."); }
        syncTour1(false); save();
      });
    });
    $("#fillBtn").addEventListener("click", function () {
      var p = pendingIds(); if (!p.length) return;
      var rem = remaining();
      var r = roundHalf(scaleTo(S.def, p, rem), p, rem);
      p.forEach(function (id) { S.r1[id] = r[id]; S.set[id] = true; });
      enterPhaseB(); reorder(); syncTour1(true); updateDock(); save();
    });
    $("#resetR1").addEventListener("click", function () { S.key = ""; renderTour1(); updateDock(); save(); });
    syncTour1(true);
  }
  /* Le candidat suivant dans l'ordre affiché (en phase de saisie : le prochain non réglé en dessous) */
  function nextRowAfter(id) {
    var order = S.order.slice(), i = order.indexOf(id), pend = pendingIds();
    for (var k = 1; k <= order.length; k++) {
      var c = order[(i + k) % order.length];
      if (c === id) continue;
      if (!allSet()) { if (pend.indexOf(c) !== -1) return c; }
      else if (i + k < order.length) return c;
    }
    return null;
  }
  function afterSet(next) {
    S.editing = null;
    if (!allSet()) {
      var p = pendingIds(), rem = remaining();
      if (p.length === 1) { S.r1[p[0]] = rem; S.set[p[0]] = true; }
      else if (rem <= 0) p.forEach(function (id) { S.r1[id] = 0; S.set[id] = true; });
      if (allSet()) enterPhaseB();
      var pend = pendingIds();
      S.active = next && pend.indexOf(next) !== -1 ? next : pend[0] || null;
    }
    reorder(); syncTour1(true); updateDock(); save();
    var a = $(".row.active");
    if (a && !reduceMotion) { var rc = a.getBoundingClientRect(); if (rc.bottom > window.innerHeight - 100 || rc.top < 140) a.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }
  function reorder() {
    var setIds = S.order.filter(function (id) { return S.set[id]; }).sort(rankCmp);
    S.order = setIds.concat(S.order.filter(function (id) { return !S.set[id]; }));
    var rowsHost = $("#rows"); if (!rowsHost) return;
    var ae = document.activeElement;
    var first = {};
    $$(".row", rowsHost).forEach(function (r) { first[r.getAttribute("data-id")] = r.getBoundingClientRect().top; });
    S.order.forEach(function (id) { rowsHost.appendChild(rowsHost.querySelector('[data-id="' + id + '"]')); });
    placeChart();
    if (ae && rowsHost.contains(ae)) try { ae.focus({ preventScroll: true }); } catch (e) { /* */ }
    if (reduceMotion) return;
    $$(".row", rowsHost).forEach(function (r) {
      var dy = first[r.getAttribute("data-id")] - r.getBoundingClientRect().top;
      if (!dy) return;
      r.style.transition = "none"; r.style.transform = "translateY(" + dy + "px)";
      requestAnimationFrame(function () { requestAnimationFrame(function () { r.style.transition = ""; r.style.transform = ""; }); });
    });
  }
  function syncTour1(full) {
    var bw = $("#blankWrap"); if (bw) bw.hidden = !allSet();
    var ids = runningIds(), done = allSet(), max = r1Max(), rk = ranking().filter(function (id) { return S.set[id]; });
    $$("#rows .row").forEach(function (row) {
      var id = row.getAttribute("data-id"), r = $("input[type=range]", row), set = !!S.set[id];
      var isActive = !done && id === S.active;
      row.classList.toggle("pending", !set && !isActive);
      row.classList.toggle("active", isActive);
      row.classList.toggle("locked", !!S.locks[id]);
      var rmax = C[id].joke ? 100 : max; /* Bonus Durif : on peut lui donner jusqu’à 100 % */
      r.max = rmax;
      var val = set ? S.r1[id] : Math.min(roundHalfOne(S.def[id] * remaining() / Math.max(1, sumDefPending())), remaining());
      if (document.activeElement !== r || !set) r.value = val;
      paint(r, 0, rmax, set || isActive ? U.col(id) : "var(--line-2)");
      var ni = $(".numin", row);
      if (document.activeElement !== ni) ni.value = set ? String(S.r1[id]) : "";
      ni.placeholder = set ? "" : "—"; ni.disabled = !!S.locks[id];
      var pos = rk.indexOf(id);
      $("[data-rank]", row).textContent = set ? String(pos + 1) : "";
      row.classList.toggle("qualif", set && pos > -1 && pos < 2);
      $("[data-sub]", row).innerHTML = set ? esc(C[id].party) + (pos > -1 && pos < 2 ? ' <span class="q">qualifi' + fem(id, "é", "ée") + "</span>" : "")
        : (isActive ? '<span class="you">À vous</span> · sondages ≈ ' + pct1(S.def[id]) + " %" : "sondages ≈ " + pct1(S.def[id]) + " %");
      var lk = $(".lock", row);
      lk.hidden = !done; lk.setAttribute("aria-pressed", S.locks[id] ? "true" : "false"); lk.innerHTML = S.locks[id] ? ICON.lock : ICON.unlock;
      r.disabled = !!S.locks[id];
    });
    var tb = $("#totalBar"), tot = setTotal();
    var stack = '<div class="stack">' + rk.map(function (id) { return '<i style="width:' + S.r1[id] + "%;background:" + U.col(id) + '"></i>'; }).join("") + "</div>";
    tb.innerHTML = done ? '<span class="ok">' + ICON.check + " Total 100 %</span>" + stack
      : '<span>Réparti <b class="num">' + pct1(tot) + ' %</b> · reste <b class="num">' + pct1(100 - tot) + " %</b></span>" + stack;
    $("#fillBtn").hidden = done;
    renderPodium(rk);
    var tn = $("#tieNote"), r3 = ranking();
    if (done && r3.length > 2 && S.r1[r3[1]] === S.r1[r3[2]]) {
      tn.hidden = false; tn.innerHTML = ICON.info + "<span>Égalité affichée pour la 2e place : " + esc(C[r3[1]].short) + " passe au départage (score non arrondi). Bougez d’un demi-point pour trancher.</span>";
    } else tn.hidden = true;
    placeChart();
    drawChartSoon();
    void ids;
  }
  function roundHalfOne(x) { return Math.round(x * 2) / 2; }
  function sumDefPending() { return pendingIds().reduce(function (s, id) { return s + S.def[id]; }, 0); }
  function renderPodium(rk) {
    var p = $("#podium"); if (!p) return;
    var slots = [rk[1], rk[0], rk[2]], cls = ["p2", "p1", "p3"], lab = ["2", "1", "3"];
    p.innerHTML = slots.map(function (id, i) {
      if (!id) return '<div class="pod ' + cls[i] + ' empty"><span class="face lg"></span><span class="step-block">' + lab[i] + "</span></div>";
      return '<div class="pod ' + cls[i] + '" data-id="' + id + '">' + U.face(id, i === 1 ? "xl" : "lg", true) +
        '<span class="pod-name">' + esc(C[id].short) + '</span><span class="pod-val num">' + pct1(S.r1[id]) + ' %</span><span class="step-block">' + lab[i] + "</span></div>";
    }).join("");
  }
  function placeChart() {
    var box = $("#chartBox"), rowsHost = $("#rows"); if (!box || !rowsHost) return;
    var target = chartTarget();
    var row = target && rowsHost.querySelector('[data-id="' + target + '"]');
    if (!row) row = rowsHost.querySelector(".row");
    if (row && box.nextSibling !== row) {
      // le graphique s'insère au-dessus de la ligne réglée sans la faire sauter sous le doigt
      var before = row.getBoundingClientRect().top;
      rowsHost.insertBefore(box, row);
      var dy = row.getBoundingClientRect().top - before;
      if (S.editing && dy) window.scrollBy(0, dy);
      box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
    }
    var id = row && row.getAttribute("data-id");
    $("#chartTitle").innerHTML = id ? 'Tendance des sondages · <b style="color:' + U.col(id) + '">' + esc(C[id].name) + "</b>" : "Tendance des sondages";
  }
  function chartTarget() { return S.editing || S.hl || S.active || S.order[0]; }
  var chartRaf = 0;
  function drawChartSoon() { cancelAnimationFrame(chartRaf); chartRaf = requestAnimationFrame(drawChart); }
  function drawChart() {
    var hostEl = $("#chartHost"); if (!hostEl) return;
    var ids = runningIds().filter(function (id) { return U.lastTrend(id) != null; });
    var proj = {}; ids.forEach(function (id) { if (S.set[id]) proj[id] = S.r1[id]; });
    if (S.preview && ids.indexOf(S.preview.id) !== -1) proj[S.preview.id] = S.preview.v;
    var focus = S.preview ? S.preview.id : chartTarget();
    if (ids.indexOf(focus) === -1) focus = null;
    hostEl.innerHTML = U.chart(ids, { proj: proj, width: hostEl.clientWidth, hl: focus });
  }

  /* --------------------------------------------- Étape 5 : reports */
  function renderTour2() {
    ensureR1();
    var f = finalists(), a = f[0], b = f[1];
    var others = runningIds().filter(function (id) { return id !== a && id !== b && S.r1[id] > 0; }).sort(function (x, y) { return S.r1[y] - S.r1[x]; });
    var big = others.filter(function (id) { return S.r1[id] >= 3; }), small = others.filter(function (id) { return S.r1[id] < 3; });
    var h = '<p class="step-kicker">Étape 5 · Les reports</p>' +
      '<h2 class="step-title">Où vont les voix des éliminés&nbsp;?</h2>' +
      '<p class="step-help">Le résultat reste secret jusqu’au dépouillement.</p>' +
      '<div class="duel">' + side(a) + '<span class="vs">contre</span>' + side(b) + "</div>";
    h += big.map(function (id) { return transferHTML(id, a, b); }).join("");
    if (small.length) {
      h += '<div id="smallWrap"' + (S.showSmall ? "" : " hidden") + ">" + small.map(function (id) { return transferHTML(id, a, b); }).join("") + "</div>" +
        '<button type="button" class="more-btn" id="moreBtn" aria-expanded="' + S.showSmall + '">' + ICON.chev + "<span>Électorats de moins de 3 % (" + small.length + ")</span></button>";
    }
    if (!others.length) h += '<p class="hint">' + ICON.info + "<span>Aucun autre électorat à répartir.</span></p>";
    host.innerHTML = h; wrapHead();
    bindTransfers(a, b);
    var mb = $("#moreBtn");
    if (mb) mb.addEventListener("click", function () { S.showSmall = !S.showSmall; $("#smallWrap").hidden = !S.showSmall; mb.setAttribute("aria-expanded", S.showSmall); });
  }
  function light(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return false;
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, bl = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * bl) > 150;
  }
  function side(id) { return '<div class="side">' + U.face(id, "xl", true) + "<b>" + esc(C[id].name) + "</b></div>"; }
  function bindTransfers(a, b, after) {
    $$(".transfer[data-id]").forEach(function (el) {
      var id = el.getAttribute("data-id"), rv = $("[data-k=vote]", el), ra = $("[data-k=toA]", el);
      function up() { setT(id, a, b, Number(rv.value), Number(ra.value)); syncTransfer(el, id, a, b); if (after) after(); }
      rv.addEventListener("input", up); ra.addEventListener("input", up);
      rv.addEventListener("change", save); ra.addEventListener("change", save);
      syncTransfer(el, id, a, b);
    });
  }

  /* --------------------------------------------- Étape 6 : mobilisation */
  function renderFinalistes() {
    ensureR1();
    var f = finalists(), a = f[0], b = f[1];
    var h = '<p class="step-kicker">Étape 6 · La mobilisation</p>' +
      '<h2 class="step-title">Qui se déplace au second tour&nbsp;?</h2>' +
      '<div class="duel">' + side(a) + '<span class="vs">contre</span>' + side(b) + "</div>" +
      transferHTML(a, a, b) + transferHTML(b, a, b) + transferHTML(ABST, a, b) +
      '<div class="transfer transfer-abst"><div class="ctrl"><label for="b2"><span>Votes blancs et nuls au second tour <span class="muted">· 2022&nbsp;: 8,6&nbsp;%</span></span><output class="num" id="b2o"></output></label>' +
      '<input type="range" id="b2" min="0" max="20" step="0.1" value="' + S.b2 + '"><div class="ends"><span>0 %</span><span>20 %</span></div></div>' +
      '<p class="turnout2">Participation au second tour&nbsp;: <b class="num" id="t2o"></b> <span class="muted">(1er tour&nbsp;: ' + pct1(S.turnout * 100) + " %)</span></p></div>";
    host.innerHTML = h; wrapHead();
    function t2() { $("#t2o").textContent = pct1(secondRound().turnout2 * 100) + " %"; }
    bindTransfers(a, b, t2);
    var r = $("#b2");
    function up() { S.b2 = Number(r.value); $("#b2o").textContent = pct1(S.b2) + " % des votants"; paint(r, 0, 20, "var(--ink-2)"); t2(); }
    r.addEventListener("input", up); r.addEventListener("change", save); up();
  }
  function transferHTML(id, a, b) {
    var t = getT(id, a, b), ab = id === ABST;
    var head = ab
      ? '<span class="abst-ico" aria-hidden="true">' + ICON.info + "</span><div><b>Abstentionnistes, blancs et nuls du 1er tour</b><span>" + mill(D.inscrits * poolShare()) + ' d’inscrits</span></div><span class="share num">' + pct1(poolShare() * 100) + " %</span>"
      : U.face(id, "sm") + "<div><b>Électeurs " + esc(C[id].de) + "</b><span>" + esc(C[id].party) + '</span></div><span class="share num">' + pct1(S.r1[id]) + " %</span>";
    return '<div class="transfer' + (ab ? " transfer-abst" : "") + '" data-id="' + id + '">' +
      '<div class="transfer-head">' + head + "</div>" +
      '<div class="split" aria-hidden="true"><i data-s="a" style="background:' + U.col(a) + '"></i><i data-s="n" class="abst"></i><i data-s="b" style="background:' + U.col(b) + '"></i>' +
      '<span class="sl" data-l="a"></span><span class="sl" data-l="n"></span><span class="sl" data-l="b"></span></div>' +
      '<div class="ctrl"><label for="tv-' + id + '"><span>Vont voter au second tour</span><output class="num" data-o="vote"></output></label>' +
      '<input type="range" id="tv-' + id + '" data-k="vote" min="0" max="100" step="1" value="' + t.vote + '"></div>' +
      '<div class="ctrl"><label for="ta-' + id + '"><span>Parmi eux</span></label>' +
      '<input type="range" id="ta-' + id + '" data-k="toA" min="0" max="100" step="1" value="' + t.toA + '">' +
      '<div class="ends"><span data-o="a"></span><span data-o="b"></span></div></div></div>';
  }
  function syncTransfer(el, id, a, b) {
    var t = getT(id, a, b), seg = { a: t.vote * t.toA / 100, n: 100 - t.vote, b: t.vote * (100 - t.toA) / 100 };
    $$(".split i", el).forEach(function (i) { var k = i.getAttribute("data-s"); i.style.width = seg[k] + "%"; });
    $$(".split .sl", el).forEach(function (l) {
      var k = l.getAttribute("data-l"), v = seg[k];
      l.textContent = v >= 6 ? Math.round(v) + " %" : "";
      l.classList.remove("narrow");
      if (k !== "n") l.style.color = light(U.col(k === "a" ? a : b)) ? "#0b0d24" : "#fff";
      if (k === "n") l.style.left = (seg.a + seg.n / 2) + "%";
    });
    $("[data-o=vote]", el).textContent = t.vote + " %";
    $("[data-o=a]", el).textContent = C[a].short + " " + t.toA + " %";
    $("[data-o=b]", el).textContent = (100 - t.toA) + " % " + C[b].short;
    var rv = $("[data-k=vote]", el), ra = $("[data-k=toA]", el);
    paint(rv, 0, 100, "var(--ink-2)");
    paint(ra, 0, 100, U.col(a), U.col(b));
    rv.setAttribute("aria-valuetext", t.vote + " % vont voter");
    ra.setAttribute("aria-valuetext", t.toA + " % pour " + C[a].short + ", " + (100 - t.toA) + " % pour " + C[b].short);
  }

  /* ----------------------------------------------------------- Résultat */
  var resultHost = $("#resultHost"), cardBlob = null, sharedView = false;

  function renderResult(isShared) {
    sharedView = !!isShared;
    ensureR1();
    if (!allSet()) throw new Error("premier tour incomplet");
    var r = secondRound(), win = r.pa >= r.pb ? r.a : r.b, lose = win === r.a ? r.b : r.a;
    var wp = win === r.a ? r.pa : r.pb, lp = 100 - wp, tie = pct1(r.pa) === pct1(r.pb);
    var rk = ranking(), gap = Math.abs(r.votesA - r.votesB), gm = Math.round(gap / 1e5) / 10;
    cardBlob = null;

    var h = "";
    var mine = sharedView && /[?&]mine=1/.test(location.search);
    if (sharedView) h += '<div class="shared-banner"><span>' + (mine ? "Un de vos pronostics enregistrés." : "Pronostic partagé avec vous.") + "</span></div>";
    // 1. Dépouillement : l'aiguille
    h += '<section class="count" id="count" aria-live="polite">' +
      '<p class="count-k">Dépouillement du second tour</p>' +
      '<div class="needle-faces">' + U.face(r.a, "xl", true) + '<span class="vs">contre</span>' + U.face(r.b, "xl", true) + "</div>" +
      '<div class="needle-nums num"><span id="nA">50,0</span><span id="nB">50,0</span></div>' +
      '<div class="needle-names"><span>' + esc(C[r.a].short) + "</span><span>" + esc(C[r.b].short) + "</span></div>" +
      '<div class="gauge"><i class="ga" style="background:' + U.col(r.a) + '"></i><i class="gb" style="background:' + U.col(r.b) + '"></i><b class="mid"></b></div>' +
      '<p class="count-sub" id="cSub">Les bulletins arrivent…</p>' +
      '<button type="button" class="linklike" id="skipBtn">Passer l’animation</button></section>';
    // 2. Révélation
    h += '<section class="reveal-hero" id="hero" hidden>' +
      '<div class="hero-face" style="--c:' + U.col(win) + '">' + U.face(win, "hero", true) + "</div>" +
      '<p class="hero-k">' + (sharedView && !mine ? "Pronostic partagé" : S.mode === "express" ? "Simulation express" : "Votre pronostic") + " · présidentielle 2027</p>" +
      '<h2 id="h-result">' + (tie ? "Égalité parfaite." : "<em>" + esc(C[win].name) + "</em> " + fem(win, "est élu.", "est élue.")) + "</h2>" +
      '<div class="final">' +
      '<div class="final-sides">' + finalSide(r.a, r.pa, "l", win === r.a && !tie) + finalSide(r.b, r.pb, "r", win === r.b && !tie) + "</div>" +
      '<div class="final-bar"><i style="width:' + r.pa + "%;background:" + U.col(r.a) + '"></i><i style="width:' + r.pb + "%;background:" + U.col(r.b) + '"></i></div>' +
      '<div class="final-meta"><span>Écart : <b class="num">' + f1.format(gm) + " million" + (gm >= 2 ? "s" : "") + "</b> de voix</span>" +
      '<span>Participation : <b class="num">' + pct1(r.turnout2 * 100) + " %</b> (1er tour : " + pct1(S.turnout * 100) + " %)</span></div></div>";
    h += '<div class="share-row">';
    if (sharedView) h += '<button class="btn btn-primary" type="button" id="ownBtn">Faire mon pronostic</button><button class="btn btn-ghost" type="button" id="forkBtn">Partir de ce scénario</button>';
    else h += '<button class="btn btn-primary" type="button" id="cardBtn">Partager ma carte</button><button class="btn btn-ghost" type="button" id="linkBtn">Copier mon lien</button>';
    h += "</div></section>";

    // 3. Détails
    h += '<div class="details" id="details" hidden>';
    h += '<section class="block reveal"><h3>Premier tour</h3><div class="bars">';
    var maxv = S.r1[rk[0]] || 1;
    rk.forEach(function (id, i) {
      var q = id === r.a || id === r.b, tr = pollRef(id), dv = tr != null ? S.r1[id] - tr : null;
      h += '<div class="bar-row' + (q ? "" : " out") + '"><span class="lbl">' + U.face(id, "sm") + "<span>" + esc(C[id].name) + "</span></span>" +
        '<span class="v num">' + pct1(S.r1[id]) + " %" + (dv != null && Math.abs(dv) >= 0.5 ? ' <small class="' + (dv > 0 ? "up" : "down") + '">' + (dv > 0 ? "+" : "−") + pct1(Math.abs(dv)) + "</small>" : "") + "</span>" +
        '<span class="track"><i data-w="' + (S.r1[id] / maxv * 100) + '" style="background:' + U.col(id) + '"></i></span></div>';
      if (i === 1 && rk.length > 2) h += '<div class="cut"><span>qualifiés</span></div>';
    });
    h += '</div><p class="note">Les petits chiffres comparent votre score au dernier sondage publié (' + esc(D.lastPoll.org) + ', ' + esc(D.lastPoll.field) + (S.hypI ? ", " + esc(D.lastPoll.hyps[S.hypI].label.replace(/^./, function (x) { return x.toLowerCase(); })) : "") + ').</p></section>';
    h += '<section class="block reveal"><h3>Votre premier tour face à la tendance des sondages</h3><div id="resChart"></div></section>';

    if (r.rows.length) {
      h += '<section class="block reveal"><h3>Reports de voix</h3><div class="table-scroll"><table class="tr-table"><thead><tr><th>Électorat</th><th class="num">Votent</th><th class="num">' + esc(C[r.a].short) + '</th><th class="num">' + esc(C[r.b].short) + "</th></tr></thead><tbody>";
      r.rows.forEach(function (x) {
        var lbl = x.abst ? 'Abstention, blancs et nuls <span class="muted num">' + pct1(x.share) + " % des inscrits</span>" : U.face(x.id, "xs") + esc(C[x.id].short) + ' <span class="muted num">' + pct1(x.share) + " %</span>";
        h += "<tr><td>" + lbl + '</td><td class="num">' + x.vote + ' %</td><td class="num">' + x.toA + ' %</td><td class="num">' + (100 - x.toA) + " %</td></tr>";
      });
      h += "</tbody></table></div>";
      var best = null, bv = 0;
      r.rows.forEach(function (x) { if (x.fin || x.abst) return; var v = win === r.a ? x.ga - x.gb : x.gb - x.ga; if (v > bv) { bv = v; best = x; } });
      if (best && !tie) {
        var margin = Math.abs(r.va - r.vb);
        h += '<p class="hint">' + ICON.info + "<span>" + (bv >= margin
          ? "Sans les reports des électeurs " + esc(C[best.id].de) + ", " + esc(C[win].short) + " n’aurait pas gagné dans votre scénario."
          : "Le report le plus favorable à " + esc(C[win].short) + " vient des électeurs " + esc(C[best.id].de) + " (+" + pct1(bv) + " points).") + "</span></p>";
      }
      h += "</section>";
    }

    h += '<section class="block reveal"><h3>Votre scénario</h3><dl class="facts">';
    h += "<div><dt>Primaire</dt><dd>" + (S.mode === "express" ? "—" : S.prim.on ? esc(C[S.prim.winner].short) + '<small class="muted">parmi ' + primParts().map(function (id) { return esc(C[id].short); }).join(", ") + "</span>" : "Aucune") + "</dd></div>";
    h += '<div><dt>Participation au 1er tour</dt><dd class="num">' + pct1(S.turnout * 100) + " %</dd></div>";
    h += '<div><dt>Participation au 2nd tour</dt><dd class="num">' + pct1(r.turnout2 * 100) + " %</dd></div>";
    h += '<div><dt>Candidats</dt><dd class="num">' + runningIds().length + "</dd></div>";
    h += '<div><dt>Voix ' + esc(C[win].de) + '</dt><dd class="num">' + f1.format((win === r.a ? r.votesA : r.votesB) / 1e6) + " M</dd></div>";
    h += "</dl></section>";

    h += '<section class="block reveal crowd"><h3>Ce que pronostiquent les participants</h3><div id="crowdBody"><p class="muted">Chargement…</p></div>' +
      '<p class="note">' + ICON.info + "<span>Part des pronostics faits sur ce site. Ce n’est pas un sondage : les participants ne sont pas représentatifs des électeurs.</span></p></section>";

    h += '<a class="bridge big reveal" href="/philosophie"><span class="br-top"><span class="gt-faces" aria-hidden="true"><img src="img/philo/rousseau.jpg?v=3" alt=""><img src="img/philo/marx.jpg?v=3" alt=""><img src="img/philo/hayek.jpg?v=3" alt=""></span>' +
      '<span><small>Et vos idées&nbsp;?</small><b>Quel candidat pense comme vous&nbsp;?</b></span></span>' +
      '<span class="d">' + (sharedView ? "Dans ce scénario, " : "Dans votre scénario, ") + esc(C[win].name) + " gagne. Mais est-ce " + (C[win].feminine ? "la candidate la plus proche" : "le candidat le plus proche") + " de vos idées&nbsp;? 24 questions de philo, d’éco et d’histoire, de Hobbes à Piketty, pour le découvrir.</span>" +
      '<span class="br-go">Jouer au jeu des penseurs <span aria-hidden="true">→</span></span></a>';
    h += '<p class="legal reveal">Ce simulateur n’est pas un sondage : vos réglages ne mesurent rien. Ses valeurs de départ viennent du dernier sondage publié (institut, commanditaire, dates et effectif dans la <a href="methode.html">méthode</a>).</p>';
    h += '<div class="again reveal">' + (sharedView ? "" : '<button class="linklike" type="button" id="againBtn">Modifier mon scénario</button> · ') + '<button class="linklike" type="button" id="resetBtn">Recommencer à zéro</button></div>';
    h += "</div>";
    resultHost.innerHTML = h;
    var sc3 = window.P27Monte ? P27Monte.resultat(resultHost, r.a, r.b) : null;

    playCount(r, win, function () {
      $("#count").hidden = true;
      var hero = $("#hero"); hero.hidden = false; hero.classList.add("in");
      $("#details").hidden = false;
      var rc = $("#resChart");
      if (rc) {
        var ids = runningIds().filter(function (id) { return U.lastTrend(id) != null; }), proj = {};
        ids.forEach(function (id) { proj[id] = S.r1[id]; });
        rc.innerHTML = U.chart(ids, { proj: proj, width: rc.clientWidth || 340 });
      }
      observeReveals();
      if (sc3) sc3.fin(tie ? null : win);
      else if (!reduceMotion && !sharedView) burst();
      $$(".final-side").forEach(function (s) { if (s.getAttribute("data-id") === win && !tie) s.classList.add("won"); });
      try { $("#h-result").focus({ preventScroll: true }); } catch (e) { /* */ }
    });

    var cb = $("#cardBtn"); if (cb) { cb.addEventListener("click", function () { shareCard(r, win, wp); }); prepareCard(r, win, wp, rk); }
    var lb = $("#linkBtn"); if (lb) lb.addEventListener("click", copyLink);
    var ab = $("#againBtn"); if (ab) ab.addEventListener("click", function () { go(S.mode === "express" ? "candidats" : "tour1"); });
    $("#resetBtn").addEventListener("click", function () { var m = S.mode; S = fresh(m); go(steps()[0]); });
    var ob = $("#ownBtn"); if (ob) ob.addEventListener("click", function () { S = fresh("manual"); try { history.replaceState(null, "", location.pathname); } catch (e) { /* */ } go("primaire"); });
    var fb = $("#forkBtn"); if (fb) fb.addEventListener("click", function () { S.mode = "manual"; try { history.replaceState(null, "", location.pathname); } catch (e) { /* */ } go("tour1"); });
    if (!sharedView) {
      submitPronostic(r, win); try { localStorage.setItem("p27-mon-elu", JSON.stringify({ win: win, a: r.a, b: r.b, pa: Math.round(r.pa * 10) / 10 })); } catch (e) { /* */ }
      var code = encodeState();
      U.hist.add("sim", { t: new Date().getTime(), code: code, win: win, a: r.a, b: r.b, pa: Math.round(r.pa * 10) / 10, mode: S.mode }, function (x) { return x.code === code; });
    }
    loadCrowd();
    void lose; void lp;
  }
  function countRow(id, k) {
    return '<div class="count-row">' + U.face(id, "md", true) + '<div class="cr-main"><b>' + esc(C[id].name) + '</b><span class="cr-votes num" id="cv' + k + '">0 voix</span></div><span class="cr-pct num" id="cp' + k + '">—</span></div>';
  }
  function finalSide(id, p, side, won) {
    return '<div class="final-side ' + side + (won ? " won" : "") + '" data-id="' + id + '">' + U.face(id, "md", true) +
      '<span class="pct num">' + pct1(p).replace(",", '<small>,') + ' %</small></span><span class="nm">' + esc(C[id].name) + "</span>" +
      "</div>";
  }
  /* Animation de dépouillement : l'aiguille part au hasard à gauche et à droite, puis ralentit sur le vrai score */
  function playCount(r, win, done) {
    var ended = false, target = r.pa;
    function finish() { if (ended) return; ended = true; done(); }
    var sk = $("#skipBtn"); if (sk) sk.addEventListener("click", finish);
    if (reduceMotion) { finish(); return; }
    var seed = Math.round(r.pa * 1000) % 2147483647 || 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var lose = target >= 50 ? -1 : 1;   // côté du perdant (gauche = A)
    var amps = sharedView ? [16, 10] : [22, 17, 12, 8], durs = sharedView ? [520, 700] : [420, 520, 640, 780];
    var pts = [50], sign = rnd() < 0.5 ? -1 : 1;
    amps.forEach(function (a) { sign = -sign; pts.push(clamp(50 + sign * a * (0.75 + rnd() * 0.5), 6, 94)); });
    // le perdant semble l'emporter…
    pts.push(50 + lose * (4 + rnd() * 3)); durs.push(900);
    pts.push(50 + lose * (2.5 + rnd() * 2)); durs.push(1100);
    // …puis bascule au dernier moment, en ralentissant
    pts.push(target); durs.push(1900);
    var seg = 0, t0 = null, needle = $("#needle"), subs = ["Les bulletins arrivent…", "Dépouillement des grandes villes…", "Les derniers bureaux…", "Résultat définitif"];
    function ease(k) { return seg === pts.length - 2 ? 1 - Math.pow(1 - k, 4) : (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); }
    function show(v) {
      if (needle) needle.style.left = v + "%";
      if (window.P27Scene) P27Scene.score(v);
      $("#nA").textContent = pct1(v); $("#nB").textContent = pct1(100 - v);
      $(".ga").style.width = v + "%"; $(".gb").style.width = (100 - v) + "%";
    }
    function frame(ts) {
      if (ended) return;
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / durs[seg]);
      var v = pts[seg] + (pts[seg + 1] - pts[seg]) * ease(k);
      var jitter = seg < pts.length - 2 ? (rnd() - 0.5) * 1.2 : 0;
      show(clamp(v + jitter, 1, 99));
      if (k >= 1) {
        seg++; t0 = ts;
        $("#cSub").textContent = subs[Math.min(subs.length - 1, Math.floor(seg / pts.length * subs.length))];
        if (seg >= pts.length - 1) { show(target); $("#cSub").textContent = subs[subs.length - 1]; setTimeout(finish, 900); return; }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function observeReveals() {
    var els = $$(".details .reveal");
    function show(el) { el.classList.add("in"); $$(".track i", el).forEach(function (i, n) { setTimeout(function () { i.style.width = i.getAttribute("data-w") + "%"; }, 120 + n * 50); }); }
    if (!("IntersectionObserver" in window) || reduceMotion) { els.forEach(show); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }
  function burst() {
    var b = document.createElement("div"); b.className = "burst";
    var cols = ["var(--blue)", "var(--red)", "var(--paper-3)"];
    for (var i = 0; i < 36; i++) {
      var s = document.createElement("i");
      s.style.left = (3 + (i * 37) % 94) + "%"; s.style.background = cols[i % 3];
      s.style.setProperty("--r", ((i % 2 ? 1 : -1) * (160 + (i * 53) % 360)) + "deg");
      s.style.animationDelay = ((i * 41) % 500) + "ms";
      b.appendChild(s);
    }
    document.body.appendChild(b); setTimeout(function () { b.remove(); }, 2600);
  }

  /* ------------------------------------------------------ Carte et lien */
  function shareURL() { return location.origin + location.pathname + "?s=" + encodeState(); }
  function copyLink() {
    var url = shareURL();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast("Lien copié."); }, function () { window.prompt("Copiez ce lien :", url); });
    else window.prompt("Copiez ce lien :", url);
  }
  function prepareCard(r, win, wp, rk) {
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("400 92px Newsreader"), document.fonts.load("italic 400 60px Newsreader"), document.fonts.load("600 32px 'Schibsted Grotesk'"), document.fonts.load("700 40px 'Schibsted Grotesk'")]).catch(function () {}) : Promise.resolve();
    var img = new Image(), photo = C[win].photo;
    var imgReady = new Promise(function (res) {
      if (!photo) return res(null);
      img.crossOrigin = "anonymous"; img.onload = function () { res(img); }; img.onerror = function () { res(null); }; img.src = photo.src + "?v=" + (D.assetVersion || "1");
      setTimeout(function () { res(null); }, 4000);
    });
    Promise.all([fonts, imgReady]).then(function (v) {
      var cv = drawCard(r, win, wp, rk, v[1]);
      try { cv.toBlob(function (b) { cardBlob = b; }, "image/png"); }
      catch (e) { drawCard(r, win, wp, rk, null).toBlob(function (b) { cardBlob = b; }, "image/png"); }
    });
  }
  function drawCard(r, win, wp, rk, img) {
    /* Carte longue : toute la page résultat (1er tour complet, reports, participation) */
    var rows2 = (r.rows || []).filter(function (x) { return x.fin || x.abst || x.share >= 2; });
    var W = 1080, H = 900 + 110 + rk.length * 62 + 130 + rows2.length * 60 + 300 + 170, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var g = cv.getContext("2d"), ink = "#0b0d24", muted = "#5a5e7a", paper = "#f1f3f8";
    g.fillStyle = paper; g.fillRect(0, 0, W, H);
    g.fillStyle = "#e5402f"; g.fillRect(0, 0, W, 14);
    g.fillStyle = ink; g.font = "700 40px 'Schibsted Grotesk', Arial"; g.fillText("Pronostic", 80, 110);
    var w1 = g.measureText("Pronostic ").width; g.fillStyle = "#1d3fd0"; g.font = "italic 500 46px Newsreader, Georgia"; g.fillText("2027", 80 + w1, 110);
    g.fillStyle = muted; g.font = "500 30px 'Schibsted Grotesk', Arial"; g.fillText("Mon pronostic pour la présidentielle", 80, 162);
    var y0 = 230;
    if (img) {
      try {
        g.save(); g.beginPath(); g.arc(W - 230, y0 + 150, 150, 0, Math.PI * 2); g.clip();
        if ("filter" in g) g.filter = "grayscale(1) contrast(1.06)";
        var s = Math.max(300 / img.width, 300 / img.height); var iw = img.width * s, ih = img.height * s;
        g.drawImage(img, W - 380 + (300 - iw) / 2, y0, iw, ih); g.restore();
        g.filter = "none"; g.strokeStyle = U.D.candidates.filter(function (c) { return c.id === win; })[0].color; g.lineWidth = 10;
        g.beginPath(); g.arc(W - 230, y0 + 150, 152, 0, Math.PI * 2); g.stroke();
      } catch (e) { /* image non utilisable */ }
    }
    var maxW = img ? W - 520 : W - 160, fs = 92; g.fillStyle = ink;
    var parts = C[win].name.split(" "), l1 = parts.slice(0, -1).join(" ") || parts[0], l2 = parts.length > 1 ? parts[parts.length - 1] : "";
    if (C[win].name.indexOf("de ") !== -1) { l1 = parts.slice(0, -2).join(" "); l2 = parts.slice(-2).join(" "); }
    function fit(t) { fs = 92; g.font = "400 " + fs + "px Newsreader, Georgia"; while (g.measureText(t).width > maxW && fs > 50) { fs -= 4; g.font = "400 " + fs + "px Newsreader, Georgia"; } }
    fit(l1); g.fillText(l1, 80, y0 + 100); fit(l2); g.fillText(l2, 80, y0 + 200);
    g.font = "italic 400 60px Newsreader, Georgia"; g.fillStyle = muted; g.fillText(fem(win, "est élu", "est élue"), 80, y0 + 280);
    var y = 620, wa = r.pa / 100 * (W - 160);
    g.fillStyle = "#e2e6f0"; g.fillRect(80, y, W - 160, 34);
    g.fillStyle = C[r.a].color; g.fillRect(80, y, wa, 34); g.fillStyle = C[r.b].color; g.fillRect(80 + wa, y, W - 160 - wa, 34);
    g.fillStyle = ink; g.fillRect(W / 2 - 2, y - 10, 4, 54);
    g.font = "600 86px 'Schibsted Grotesk', Arial"; g.textAlign = "left"; g.fillText(pct1(r.pa) + " %", 80, y + 135);
    g.textAlign = "right"; g.fillText(pct1(r.pb) + " %", W - 80, y + 135);
    g.font = "500 30px 'Schibsted Grotesk', Arial"; g.fillStyle = muted; g.textAlign = "left"; g.fillText(C[r.a].name, 80, y + 182);
    g.textAlign = "right"; g.fillText(C[r.b].name, W - 80, y + 182); g.textAlign = "left";
    function section(title, yy) { g.fillStyle = "#dcd6c9"; g.fillRect(80, yy - 44, W - 160, 2); g.fillStyle = muted; g.font = "600 26px 'Schibsted Grotesk', Arial"; g.fillText(title, 80, yy); }
    y = 900; section("PREMIER TOUR", y);
    var mx = S.r1[rk[0]] || 1;
    rk.forEach(function (id, i) {
      var yy = y + 56 + i * 62, q = id === r.a || id === r.b;
      g.fillStyle = q ? ink : muted; g.font = (q ? "600" : "500") + " 30px 'Schibsted Grotesk', Arial"; g.fillText(C[id].name, 80, yy);
      g.textAlign = "right"; g.font = "600 30px 'Schibsted Grotesk', Arial"; g.fillText(pct1(S.r1[id]) + " %", W - 80, yy); g.textAlign = "left";
      g.fillStyle = "#e2e6f0"; g.fillRect(80, yy + 14, W - 160, 9); g.fillStyle = C[id].color; g.fillRect(80, yy + 14, (W - 160) * S.r1[id] / mx, 9);
    });
    y += 56 + rk.length * 62 + 80; section("REPORTS DE VOIX AU SECOND TOUR", y);
    g.font = "600 24px 'Schibsted Grotesk', Arial"; g.fillStyle = muted; g.textAlign = "right";
    g.fillText("votent", 700, y + 50); g.fillText(C[r.a].short, 850, y + 50); g.fillText(C[r.b].short, W - 80, y + 50); g.textAlign = "left";
    rows2.forEach(function (x, i) {
      var yy = y + 106 + i * 60;
      g.fillStyle = ink; g.font = "500 28px 'Schibsted Grotesk', Arial";
      g.fillText(x.abst ? "Abstention, blancs, nuls" : "Électeurs " + C[x.id].de, 80, yy);
      g.textAlign = "right"; g.font = "600 28px 'Schibsted Grotesk', Arial";
      g.fillText(x.vote + " %", 700, yy); g.fillStyle = C[r.a].color; g.fillText(x.toA + " %", 850, yy); g.fillStyle = C[r.b].color; g.fillText((100 - x.toA) + " %", W - 80, yy); g.textAlign = "left";
    });
    y += 106 + rows2.length * 60 + 50; section("MON SCÉNARIO", y);
    var facts = [["Participation au 1er tour", pct1(S.turnout * 100) + " %"], ["Participation au 2nd tour", pct1(r.turnout2 * 100) + " %"],
      ["Primaire", S.prim.on ? C[S.prim.winner].short : "Aucune"], ["Écart au second tour", (function (m) { return m < 1 ? f0.format(Math.abs(r.votesA - r.votesB) / 1000) + " 000 voix" : f1.format(m) + (m >= 2 ? " millions" : " million") + " de voix"; })(Math.round(Math.abs(r.votesA - r.votesB) / 1e5) / 10)]];
    facts.forEach(function (f, i) {
      var yy = y + 56 + i * 52;
      g.fillStyle = muted; g.font = "500 28px 'Schibsted Grotesk', Arial"; g.fillText(f[0], 80, yy);
      g.fillStyle = ink; g.textAlign = "right"; g.font = "600 28px 'Schibsted Grotesk', Arial"; g.fillText(f[1], W - 80, yy); g.textAlign = "left";
    });
    g.fillStyle = "#e5402f"; g.fillRect(0, H - 14, W, 14);
    g.fillStyle = muted; g.font = "500 26px 'Schibsted Grotesk', Arial";
    g.fillText("Faites le vôtre : " + location.host.replace(/^www\./, ""), 80, H - 92);
    g.fillText("Simulation, pas un sondage", 80, H - 54);
    return cv;
  }
  function shareCard(r, win, wp) {
    if (!cardBlob) { toast("La carte se prépare, réessayez dans une seconde."); return; }
    var file = new File([cardBlob], "mon-pronostic-2027.png", { type: "image/png" });
    var text = C[win].name + " " + fem(win, "élu", "élue") + " avec " + pct1(wp) + " % dans mon scénario. Et vous ? " + shareURL();
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: "Mon pronostic 2027", text: text }).catch(function (e) { if (e && e.name !== "AbortError") download(cardBlob); });
    } else download(cardBlob);
  }
  function download(blob) {
    var a = document.createElement("a"), u = URL.createObjectURL(blob);
    a.href = u; a.download = "mon-pronostic-2027.png"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 2000); toast("Carte téléchargée.");
  }

  /* ------------------------------------------- Moyenne des participants */
  function submitPronostic(r, win) {
    var payload = { v: 2, winner: win, finalists: [r.a, r.b], r1: runningIds().reduce(function (o, id) { o[id] = S.r1[id]; return o; }, {}) };
    var sig = JSON.stringify(payload);
    if (sessGet("p27-last") === sig || location.protocol === "file:" || /^(localhost|127\.)/.test(location.hostname)) return;
    sessSet("p27-last", sig);
    try { fetch("/api/pronostics", { method: "POST", headers: { "Content-Type": "application/json" }, body: sig, keepalive: true }).catch(function () {}); } catch (e) { /* */ }
  }
  function loadCrowd() {
    var body = $("#crowdBody"), MIN = 100;
    function msg(t) { body.innerHTML = '<p class="muted">' + t + "</p>"; }
    if (location.protocol === "file:" || /^(localhost|127\.)/.test(location.hostname)) { msg("La moyenne des participants s’affichera ici une fois le site en ligne."); return; }
    fetch("/api/pronostics", { headers: { Accept: "application/json" } })
      .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then(function (d) {
        if (!d || (d.count || 0) < MIN) { msg("Pas encore assez de pronostics pour une moyenne (" + f0.format((d && d.count) || 0) + " sur " + MIN + ")."); return; }
        var w = Object.keys(d.winners || {}).filter(has).map(function (id) { return [id, d.winners[id] / d.count * 100]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
        var h = '<p class="muted"><b class="num">' + f0.format(d.count) + "</b> pronostics · vainqueur pronostiqué :</p><div class=\"bars\">";
        w.forEach(function (x) { h += '<div class="bar-row"><span class="lbl">' + U.face(x[0], "sm") + "<span>" + esc(C[x[0]].name) + '</span></span><span class="v num">' + pct1(x[1]) + ' %</span><span class="track"><i style="width:' + x[1] + "%;background:" + U.col(x[0]) + '"></i></span></div>'; });
        h += "</div>";
        if (d.topDuel && has(d.topDuel.pair[0]) && has(d.topDuel.pair[1])) h += '<p class="note">Duel le plus pronostiqué : <b>' + esc(C[d.topDuel.pair[0]].short) + " – " + esc(C[d.topDuel.pair[1]].short) + "</b> (" + pct1(d.topDuel.pct) + " % des pronostics).</p>";
        body.innerHTML = h;
      })
      .catch(function () { msg("Moyenne indisponible pour le moment."); });
  }

  /* --------------------------------------------------------------- Divers */
  var toastT;
  function toast(m) { var t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 2400); }

  U.initTheme(function () {
    if ($('[data-screen="flow"]').classList.contains("active")) renderStep();
  });
  window.addEventListener("scroll", function () { $("#topbar").classList.toggle("scrolled", window.scrollY > 4); }, { passive: true });
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.15 });
    $$("main > .screen .reveal").forEach(function (el) { io.observe(el); });
  } else $$(".reveal").forEach(function (el) { el.classList.add("in"); });

  (function countdown() {
    D.countdown.forEach(function (c, i) {
      var start = Date.parse(c.date + "T08:00:00+02:00"), end = Date.parse(c.date + "T20:00:00+02:00"), now = Date.now();
      var n = Math.ceil((start - now) / 86400000);
      $("#cd" + (i + 1) + "Label").textContent = c.label;
      $("#cd" + (i + 1)).innerHTML = now < start ? f0.format(n) + "<small>" + (n > 1 ? "jours" : "jour") + "</small>" : now < end ? "Aujourd’hui" : "Passé";
    });
  })();

  (function heroFaces() {
    var el = $("#heroFaces"); if (!el) return;
    el.innerHTML = U.MAIN.map(function (id, i) { return '<span style="--i:' + i + '">' + U.face(id, "sm") + "</span>"; }).join("");
  })();

  /* ----------------------------------------------------------- Démarrage */
  (function boot() {
    if (U.inSilence()) {
      $("#silence").hidden = false; $$("[data-start]").forEach(function (b) { b.disabled = true; });
      return;
    }
    var s = new URLSearchParams(location.search).get("s");
    if (s) {
      var st = decodeState(s);
      if (st) {
        var m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m);
        try { history.replaceState({ v: "resultat", shared: true }, ""); } catch (e) { /* */ }
        try { renderResult(true); showScreen("resultat"); return; } catch (e) { if (window.console) console.error(e); S = fresh(); }
      }
      toast("Ce lien de pronostic n’est plus valide.");
    }
    var h = (location.hash || "").slice(1);
    if (h && (h === "resultat" || ["primaire", "candidats", "participation", "tour1", "tour2", "finalistes"].indexOf(h) !== -1) && restore()) go(h, { replace: true });
    else try { history.replaceState({ v: "accueil", app: 0 }, ""); } catch (e) { /* */ }
    renderHist();
  })();

  /* Mes pronostics : la liste, gardée sur cet appareil */
  function renderHist() {
    var box = document.getElementById("myHist"); if (!box) return;
    var l = U.hist.get("sim");
    if (!l.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = '<p class="section-label">Mes pronostics</p><ul class="hist-list">' + l.slice(0, 8).map(function (x) {
      if (!C[x.win] || !C[x.a] || !C[x.b]) return "";
      var lose = x.win === x.a ? x.b : x.a, pw = x.win === x.a ? x.pa : Math.round((100 - x.pa) * 10) / 10;
      return '<li><a href="/?s=' + encodeURIComponent(x.code) + '&mine=1">' + U.face(x.win, "sm", true) + "<span><b>" + esc(C[x.win].name) + " élu" + (C[x.win].feminine ? "e" : "") + "</b><small>" + U.pct1(pw) + " % face à " + esc(C[lose].short) + " · " + esc(U.hist.when(x.t)) + '</small></span><i aria-hidden="true">→</i></a></li>';
    }).join("") + '</ul><p class="hist-note">Gardés uniquement sur cet appareil, sans compte. <button class="linklike" type="button" id="histClear">Effacer</button></p>';
    document.getElementById("histClear").onclick = function () { if (confirm("Effacer tous vos pronostics enregistrés sur cet appareil ?")) { U.hist.clear("sim"); renderHist(); } };
  }
})();
