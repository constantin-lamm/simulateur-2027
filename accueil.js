/* ==========================================================================
   Page d'accueil (WebGL 2 sans bibliothèque).
   0 : l'Élysée, dont la grille s'ouvre au défilement (palais3d.js)
   1 : les deux jeux côte à côte. À gauche, les bulletins tombent en piles (dernier sondage de data.js) ;
       à droite, quatre penseurs répondent au même dilemme et s'allument tour à tour.
   Sans WebGL 2, la page reste lisible : panneaux empilés (voir accueil.css).
   ========================================================================== */
(function () {
  "use strict";
  var U = globalThis.P27U, D = globalThis.P27;
  var ecran = document.querySelector('[data-screen="accueil"]'), stage = document.getElementById("stage");
  if (!ecran || !stage || !U) return;
  var $ = function (s) { return stage.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(stage.querySelectorAll(s)); };
  var canvas = $("#scene"), pin = $(".stage-pin"), panels = $$(".panel");
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------- Piles : données et repères */
  var silence = U.inSilence(), poll = D.lastPoll, hyp = poll.hyps[0];
  var ids = U.MAIN.filter(function (id) { return hyp.scores[id] != null; });
  U.ORDER.forEach(function (id) { if (hyp.scores[id] != null && ids.indexOf(id) < 0) ids.push(id); });
  var valeurs = ids.map(function (id) { return silence ? 1 : Math.max(hyp.scores[id], 0.3); });
  var f = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
  $("#piles").innerHTML = ids.map(function (id) {
    var c = U.C[id];
    return '<li style="--c:' + U.col(id) + ";--v:" + (silence ? 6 : hyp.scores[id]) + '"><span class="qui">' + U.face(id, "sm") + '<span class="nom">' + U.esc(c.short || c.name).replace(/-/g, "-<wbr>") + '</span></span><span class="pct">' + (silence ? "" : f.format(hyp.scores[id]) + "&nbsp;%") + "</span></li>";
  }).join("");
  $("#pilesSource").innerHTML = silence ? "" : "Au départ, les piles suivent le dernier sondage publié : " + U.esc(poll.org) + " pour " + U.esc(poll.for) + ", " + U.esc(poll.field) + ", " + U.esc(poll.n) + ", marge d’erreur de " + U.esc(poll.margin) + ". " + U.esc(hyp.label) + '. <a href="' + U.esc(poll.url) + '" target="_blank" rel="noopener">Notice</a>';
  var lis = $$("#piles li");

  /* ----------------------------------------------- Quatre penseurs, une question */
  (function () {
    var l = $$(".lampe"), t = $$("#reponse p"), ici = 0, choisi = false;
    function allume(i) {
      ici = i; l.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      t.forEach(function (p, k) { p.classList.toggle("on", k === i); if (k === i) p.removeAttribute("aria-hidden"); else p.setAttribute("aria-hidden", "true"); });
    }
    l.forEach(function (b, i) { b.addEventListener("click", function () { choisi = true; allume(i); }); });
    if (!calme.matches) setInterval(function () { if (!choisi && !document.hidden && ecran.classList.contains("active") && panels[1].classList.contains("on")) allume((ici + 1) % l.length); }, 4200);
  })();

  var gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) { document.documentElement.classList.remove("is-3d"); return; }
  document.documentElement.classList.add("is-3d");

  /* --------------------------------------------------------------- Outils */
  var graine = 7;
  function rnd() { graine = (graine * 1664525 + 1013904223) >>> 0; return graine / 4294967296; }
  function rs() { return rnd() * 2 - 1; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function lisse(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function lisse2(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
  function qAxe(x, y, z, a) { var l = Math.hypot(x, y, z) || 1, s = Math.sin(a / 2) / l; return [x * s, y * s, z * s, Math.cos(a / 2)]; }
  function qMul(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
  /* Feuille (normale +Z) tournée vers n, puis roulis */
  function qVers(nx, ny, nz, roulis) {
    var l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    var q = nz < -0.999 ? [0, 1, 0, 0] : (function () { var w = 1 + nz, k = Math.hypot(-ny, nx, w); return [-ny / k, nx / k, 0, w / k]; })();
    return qMul(q, qAxe(0, 0, 1, roulis || 0));
  }
  function rgb(css) {
    var c = rgb.c || (rgb.c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }));
    c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1);
    return c.getImageData(0, 0, 1, 1).data;
  }
  function m4mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
  function vue(ex, ey, ez, cx, cy, cz) {
    var fx = cx - ex, fy = cy - ey, fz = cz - ez, l = Math.hypot(fx, fy, fz); fx /= l; fy /= l; fz /= l;
    var sx = -fz, sz = fx; l = Math.hypot(sx, sz) || 1; sx /= l; sz /= l;
    var ux = -sz * fy, uy = sz * fx - sx * fz, uz = sx * fy;
    return new Float32Array([sx, ux, -fx, 0, 0, uy, -fy, 0, sz, uz, -fz, 0, -(sx * ex + sz * ez), -(ux * ex + uy * ey + uz * ez), fx * ex + fy * ey + fz * ez, 1]);
  }
  function perspective(fov, asp, n, fa, dx, dy) { var t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, -dx, -dy, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]); }
  function ortho(r, n, fa) { return new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (fa - n), 0, 0, 0, -(fa + n) / (fa - n), 1]); }

  /* --------------------------------------------------------------- Shaders */
  var VS_COMMUN = `#version 300 es
precision highp float;
layout(location=0) in vec2 aV;
layout(location=1) in vec4 aSeed;
layout(location=2) in vec4 aPA; layout(location=3) in vec4 aRA; layout(location=4) in vec4 aCA;
layout(location=5) in vec4 aPB; layout(location=6) in vec4 aRB; layout(location=7) in vec4 aCB;
uniform mat4 uVP, uCam; uniform float uQ, uT, uArc, uAsp, uVent, uVie; uniform vec2 uPlatAB, uSouris;
out vec3 vN, vW, vCol; out vec2 vUV; out float vPlat, vHaut, vTon;
vec4 qm(vec4 a, vec4 b){ return vec4(a.w*b.xyz + b.w*a.xyz + cross(a.xyz,b.xyz), a.w*b.w - dot(a.xyz,b.xyz)); }
vec3 qr(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
vec4 qa(vec3 a, float t){ return vec4(normalize(a)*sin(t*.5), cos(t*.5)); }
float h1(float x){ return fract(sin(x*127.1)*43758.5453); }
void main(){
  float d = .46*(.42*aSeed.x + .36*aCB.a + .22*(1.-aCA.a));
  float t = clamp((uQ-d)/.54, 0., 1.);
  float e = t*t*t*(t*(t*6.-15.)+10.);
  float vol = sin(3.14159*e);
  float plat = mix(uPlatAB.x, uPlatAB.y, e);
  vec3 p = mix(aPA.xyz, aPB.xyz, e);
  float s = mix(aPA.w, aPB.w, e);
  vec3 ax = vec3(aSeed.y-.5, aSeed.z-.5, aSeed.w-.5) + vec3(.01,.02,.0);
  float ph = aSeed.y*6.2832;
  p += vol*uArc*vec3(sin(ph+e*4.)*1.3, .25+aSeed.z*1.5+.5*sin(ph*2.+e*5.), cos(ph+e*3.5)*1.2+.5);
  s *= 1. + vol*(1.-smoothstep(.0,.5,s))*.9;
  vec4 r = normalize(mix(aRA, dot(aRA,aRB)<0. ? -aRB : aRB, e));
  r = qm(r, qa(ax, e*6.28318*floor(1.+aSeed.w*2.2)*step(.0001,uArc)));
  float libre = 1.-plat, haut = mix(aCA.a, aCB.a, e);
  p += libre*uVie*.03*vec3(sin(uT*.7+ph), sin(uT*.9+ph*3.), cos(uT*.8+ph*2.));
  r = qm(r, qa(ax, libre*uVie*.12*sin(uT*1.1+ph*4.)));
  vec4 c0 = uCam*vec4(p,1.);
  vec2 dm = (c0.xy/c0.w - uSouris)*vec2(uAsp,1.);
  float g = exp(-dot(dm,dm)*11.)*uVent*mix(1., smoothstep(.93,1.,haut), plat);
  p += g*(.35+aSeed.x)*vec3(normalize(dm+vec2(.0001))*1.1, .9+aSeed.z);
  p.y += g*plat*.5*aSeed.z;
  r = qm(r, qa(ax, g*3.4*(aSeed.w+.2)));
  float courbe = (vol*.9 + g*.6)*(aSeed.z-.5)*1.6 + libre*(aSeed.x-.4)*.35;
  vec3 l = vec3(aV.x, aV.y*.707, courbe*aV.x*aV.x)*s;
  vec3 w = p + qr(r, l);
  vN = qr(r, normalize(vec3(-2.*courbe*aV.x, 0., 1.)));
  vW = w; vUV = aV+.5; vPlat = plat; vHaut = haut;
  vCol = mix(aCA.rgb, aCB.rgb, e);
  vTon = mix(aSeed.w, h1(floor(p.y*13.)+floor(p.x*2.)*7.), plat);
  gl_Position = uVP*vec4(w,1.);
}`;
  var OMBRE = `
uniform mat4 uSol; uniform highp sampler2DShadow uOmbre; uniform float uTexel;
float ombre(vec3 w, float biais){
  vec4 c = uSol*vec4(w,1.); vec3 q = c.xyz*.5+.5;
  if (any(lessThan(q, vec3(.0))) || any(greaterThan(q, vec3(1.)))) return 1.;
  float s = 0.;
  for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++) s += texture(uOmbre, vec3(q.xy+vec2(i,j)*uTexel*1.7, q.z-biais));
  return s/9.;
}`;
  var FS = `#version 300 es
precision highp float;
in vec3 vN, vW, vCol; in vec2 vUV; in float vPlat, vHaut, vTon; out vec4 o;
uniform vec3 uL, uOeil, uFond; uniform float uEncre;` + OMBRE + `
float trait(vec2 u, float x0, float x1, float y, float h){ vec2 f = fwidth(u); return smoothstep(x0-f.x,x0+f.x,u.x)*(1.-smoothstep(x1-f.x,x1+f.x,u.x))*smoothstep(y-h-f.y,y-h+f.y,u.y)*(1.-smoothstep(y+h-f.y,y+h+f.y,u.y)); }
void main(){
  vec3 n = normalize(vN), v = normalize(uOeil-vW); bool avant = dot(n,v) > 0.; if (!avant) n = -n;
  float dl = dot(n,uL), sh = ombre(vW+n*.03, .0016);
  vec3 a = vCol*(.93+.09*vTon);
  if (avant && uEncre > 0.) {
    float k = trait(vUV,.2,.8,.56,.07) + trait(vUV,.32,.68,.38,.022) + trait(vUV,.38,.62,.28,.018);
    a = mix(a, a*vec3(.12,.16,.36), clamp(k,0.,1.)*.86*uEncre*(1.-vPlat));
  }
  vec3 ciel = mix(vec3(1.), uFond, .22)*.68, bas = mix(uFond, vec3(1.), .25)*.62;
  vec3 c = a*(mix(bas, ciel, n.y*.5+.5) + vec3(1.,.975,.93)*(max(dl,0.)*.62*sh + max(-dl,0.)*.2*sh));
  float bord = min(min(vUV.x,1.-vUV.x), min(vUV.y,1.-vUV.y));
  float creux = mix(1., .42+.58*(1.-smoothstep(.0,.16,bord)), smoothstep(.8,1.,vPlat)*(1.-smoothstep(.992,.997,vHaut)));
  o = vec4(c*creux, 1.);
}`;
  var FS_PROF = "#version 300 es\nprecision highp float;\nin vec3 vN,vW,vCol; in vec2 vUV; in float vPlat,vHaut,vTon;\nvoid main(){}";
  var VS_PLAN = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; uniform mat4 uVP; uniform vec2 uPlans; out vec3 vW;
void main(){ vec3 w = aP.z > .5 ? vec3(aP.x*40., uPlans.x+(aP.y*.5+.5)*40., uPlans.y) : vec3(aP.x*40., uPlans.x, uPlans.y+(aP.y*.5+.5)*40.); vW = w; gl_Position = uVP*vec4(w,1.); }`;
  var FS_PLAN = `#version 300 es
precision highp float; in vec3 vW; out vec4 o; uniform vec3 uFond, uCentre; uniform float uRayon, uForce;` + OMBRE + `
void main(){ float k = (1.-ombre(vW, .002))*uForce*(1.-smoothstep(uRayon*.75, uRayon*1.15, length(vW-uCentre))); o = vec4(uFond*.16*k, k); }`;
  function prog(vs, fs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (d) { var s = gl.createShader(d[0]); gl.shaderSource(s, d[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var nom = gl.getActiveUniform(p, i).name; u[nom] = gl.getUniformLocation(p, nom); }
    return { p: p, u: u };
  }
  var P, PO, PP;
  try { P = prog(VS_COMMUN, FS); PO = prog(VS_COMMUN, FS_PROF); PP = prog(VS_PLAN, FS_PLAN); }
  catch (e) { document.documentElement.classList.remove("is-3d"); if (window.console) console.error(e); return; }

  /* ------------------------------------------------------------- Géométrie */
  var mobile = Math.min(window.innerWidth, window.innerHeight) < 600;
  var N = mobile ? 4200 : 9000;
  function tampon(cible, data, usage) { var b = gl.createBuffer(); gl.bindBuffer(cible, b); gl.bufferData(cible, data, usage || gl.STATIC_DRAW); return b; }
  var gv = [], gi = [], NX = 4;
  for (var y = 0; y < 2; y++) for (var x = 0; x <= NX; x++) gv.push(x / NX - 0.5, y - 0.5);
  for (x = 0; x < NX; x++) gi.push(x, x + 1, x + NX + 1, x + 1, x + NX + 2, x + NX + 1);
  var bV = tampon(gl.ARRAY_BUFFER, new Float32Array(gv)), graines = new Float32Array(N * 4);
  for (var i = 0; i < N * 4; i++) graines[i] = rnd();
  var bG = tampon(gl.ARRAY_BUFFER, graines), vao = gl.createVertexArray(), bI;
  gl.bindVertexArray(vao);
  bI = tampon(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(gi));
  function attr(loc, buf, n, type, norm, div) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, type, norm, 0, 0); gl.vertexAttribDivisor(loc, div); }
  attr(0, bV, 2, gl.FLOAT, false, 0); attr(1, bG, 4, gl.FLOAT, false, 1);
  gl.bindVertexArray(null);
  var vaoPlan = gl.createVertexArray(); gl.bindVertexArray(vaoPlan);
  attr(0, tampon(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 1, 1, -1, 1, -1, 1, 1, -1, 1, 1, 1, -1, 1, 1, 1, 1])), 3, gl.FLOAT, false, 0);
  gl.bindVertexArray(null);

  var TO = mobile ? 1024 : 2048, texO = gl.createTexture(), fbO = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, texO);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, TO, TO);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbO);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texO, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  function Forme() { this.p = new Float32Array(N * 4); this.r = new Float32Array(N * 4); this.c = new Uint8Array(N * 4).fill(255); this.b = null; }
  Forme.prototype.met = function (i, x, y, z, s, q, c, ordre) {
    var k = i * 4; this.p[k] = x; this.p[k + 1] = y; this.p[k + 2] = z; this.p[k + 3] = s;
    this.r[k] = q[0]; this.r[k + 1] = q[1]; this.r[k + 2] = q[2]; this.r[k + 3] = q[3];
    if (c) { this.c[k] = c[0]; this.c[k + 1] = c[1]; this.c[k + 2] = c[2]; }
    this.c[k + 3] = Math.round(clamp(ordre == null ? rnd() : ordre, 0, 1) * 255);
  };
  Forme.prototype.envoie = function () {
    if (!this.b) this.b = { p: gl.createBuffer(), r: gl.createBuffer(), c: gl.createBuffer() };
    var self = this; ["p", "r", "c"].forEach(function (k) { gl.bindBuffer(gl.ARRAY_BUFFER, self.b[k]); gl.bufferData(gl.ARRAY_BUFFER, self[k], gl.STATIC_DRAW); });
    return this;
  };

  /* ---------------------------------------------------------------- Formes */
  var portrait = false, scenes = [], pluie, L = 1, H = 1;
  function formePluie() {
    var o = new Forme();
    for (var i = 0; i < N; i++) o.met(i, rs() * 9, 9 + rnd() * 9, rs() * 4, 0.3, qAxe(rs(), rs(), rs(), rnd() * 6), [255, 255, 255], 1);
    return o.envoie();
  }
  function formePiles(rangs, ratio) {
    var o = new Forme(), n = ids.length, par = Math.ceil(n / rangs), max = Math.max.apply(null, valeurs), som = valeurs.reduce(function (a, b) { return a + b; }, 0);
    var HM = clamp((ratio * par * 0.9 - (rangs - 1) * 1.7) / rangs, par * 0.3, par * 0.72), k = 0, cumul = 0, pas = HM + 1.7; o.piles = [];
    /* La place de chaque pile suit la longueur du nom, pour que deux noms ne se touchent jamais */
    var larg = ids.map(function (id) { return clamp(Math.max.apply(null, (D.candidates.filter(function (c) { return c.id === id; })[0] || { short: id }).short.split(/[ -]/).map(function (m) { return m.length; })) / 7.4, 0.96, 1.5); });
    function place(i, d, m) { var t = 0, x = 0; for (var j = d; j < d + m; j++) { t += larg[j]; if (j < i) x += larg[j]; } return ((x + larg[i] / 2) / t - 0.5) * m; }
    ids.forEach(function (id, i) {
      var rang = Math.floor(i / par), enRang = rang < rangs - 1 ? par : n - par * (rangs - 1), cx = place(i, rang * par, enRang), by = (rangs - 1 - rang) * pas, bz = -(rangs - 1 - rang) * 1.1;
      cumul += valeurs[i]; var fin = i === n - 1 ? N : Math.round(N * cumul / som), nb = fin - k, h = silence ? HM * 0.45 : HM * valeurs[i] / max, c = rgb(U.col(id));
      for (var j = 0; j < nb; j++, k++) o.met(k, cx + rs() * 0.022, by + 0.01 + h * (j + 1) / nb, bz + rs() * 0.022, 0.8, qMul(qAxe(0, 1, 0, rs() * 0.055), qAxe(1, 0, 0, -Math.PI / 2)), c, (j + 1) / nb);
      o.piles.push({ x: cx, y: by, z: bz + 0.3, h: h });
    });
    var ht = (rangs - 1) * pas + HM; o.boite = { c: [0, ht / 2, 0], d: [par / 2, ht / 2, 0.4] }; o.rangs = rangs;
    return o.envoie();
  }
  /* --------------------------------------------- Caméra : cadrage sur la page */
  function boiteTexte(sel) { var e = $(sel), t = 0, l = 0, n = e; while (n && n !== pin) { t += n.offsetTop; l += n.offsetLeft; n = n.offsetParent; } return { h: t, b: t + e.offsetHeight, g: l, d: l + e.offsetWidth }; }
  function cadre(bo, yaw, tang, fov, z) {
    var asp = L / H, coins = [], d, a = 2, b = 90, r;
    for (var i = 0; i < 8; i++) coins.push([bo.c[0] + bo.d[0] * (i & 1 ? 1 : -1), bo.c[1] + bo.d[1] * (i & 2 ? 1 : -1), bo.c[2] + bo.d[2] * (i & 4 ? 1 : -1)]);
    var essai = function (d) {
      var m = m4mul(perspective(fov, asp, 0.5, 200, 0, 0), vueDe(bo.c, yaw, tang, d)), x0 = 9, x1 = -9, y0 = 9, y1 = -9, ok = true;
      coins.forEach(function (c) { var q = projette(m, c); if (q[2] <= 0.6) ok = false; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
      return { ok: ok && x1 - x0 <= (z.d - z.g) / L * 2 && y1 - y0 <= (z.b - z.h) / H * 2, x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
    };
    for (i = 0; i < 26; i++) { d = (a + b) / 2; if (essai(d).ok) b = d; else a = d; }
    r = essai(b);
    return { c: bo.c, yaw: yaw, tang: tang, fov: fov, d: b, dx: (z.g + z.d) / L - 1 - r.x, dy: 1 - (z.h + z.b) / H - r.y };
  }
  function oeil(c, yaw, tang, d) { return [c[0] + Math.sin(yaw) * Math.cos(tang) * d, c[1] + Math.sin(tang) * d, c[2] + Math.cos(yaw) * Math.cos(tang) * d]; }
  function vueDe(c, yaw, tang, d) { var o = oeil(c, yaw, tang, d); return vue(o[0], o[1], o[2], c[0], c[1], c[2]); }
  function projette(m, p) { var w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, w]; }
  function px(m, x, y, z) { var q = projette(m, [x, y, z]); return [(q[0] * 0.5 + 0.5) * L, (0.5 - q[1] * 0.5) * H]; }

  var couleurs = [];
  function construit() {
    L = pin.clientWidth; H = pin.clientHeight; if (!L || !H) return false;
    portrait = L / H <= 1 || L <= 760;
    var cs = getComputedStyle(document.documentElement), lit = function (n) { var c = rgb(cs.getPropertyValue(n).trim()); return [c[0] / 255, c[1] / 255, c[2] / 255]; };
    couleurs = [lit("--f-bleu"), lit("--f-blanc")];
    lis.forEach(function (li, i) { li.style.setProperty("--c", U.col(ids[i])); });
    var t0 = boiteTexte(".hero-copy"), t1 = boiteTexte(".m-sim .copy"), bas = boiteTexte(".m-sim .bas");
    var z = portrait ? H <= 760 ? { g: 12, d: L - 12, h: t1.b + 14, b: bas.h - 28 } : { g: 12, d: L - 12, h: t1.b + 26, b: bas.h - 44 } : { g: 26, d: L / 2 - 26, h: t1.b + 44, b: bas.h - 92 };
    $("#piles").classList.toggle("serre", (z.d - z.g) / ids.length < 42);
    if (scenes[1]) ["p", "r", "c"].forEach(function (k) { gl.deleteBuffer(scenes[1].f.b[k]); });
    if (!pluie) pluie = formePluie();
    var b = formePiles(1, (z.b - z.h) / (z.d - z.g)), cp = cadre(b.boite, portrait ? 0 : 0.03, 0.17, 0.5, z);
    scenes = [{ f: pluie, cam: cp, plat: 0, encre: 0, plans: [0, -1.7], r: 9.5, ombre: 0 }, { f: b, cam: cp, plat: 1, encre: 0, plans: [0, -1.7], r: 9.5, ombre: 0.3 }];
    if (voile) { var tr = document.getElementById("trait"); voile.taille(L, H, Math.min(window.devicePixelRatio || 1, 2), { x: tr.offsetLeft, y: tr.offsetTop, l: tr.offsetWidth }, portrait ? { g: -30, d: L + 30, h: 128, b: t0.h - 26 } : { g: L * 0.16, d: L * 0.84, h: 132, b: t0.h + 34 }, [t0.g, t0.h, t0.d, t0.b]); }
    return true;
  }

  /* ----------------------------------------------------------------- Rendu */
  var dprMax = mobile ? 1.75 : 2, dpr = Math.min(window.devicePixelRatio || 1, dprMax), ombres = true;
  function lie(A, B) {
    gl.bindVertexArray(vao);
    attr(2, A.b.p, 4, gl.FLOAT, false, 1); attr(3, A.b.r, 4, gl.FLOAT, false, 1); attr(4, A.b.c, 4, gl.UNSIGNED_BYTE, true, 1);
    attr(5, B.b.p, 4, gl.FLOAT, false, 1); attr(6, B.b.r, 4, gl.FLOAT, false, 1); attr(7, B.b.c, 4, gl.UNSIGNED_BYTE, true, 1);
  }
  var LUM = (function () { var v = [-0.5, 0.86, 0.62], l = Math.hypot(v[0], v[1], v[2]); return v.map(function (x) { return x / l; }); })();
  function dessine(A, B, q, arc, plat, s, t) {
    var w = Math.round(L * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    var cam = s.cam, V = vueDe(cam.c, cam.yaw, cam.tang, cam.d), VP = m4mul(perspective(cam.fov, L / H, 0.5, 120, cam.dx, cam.dy), V), o = oeil(cam.c, cam.yaw, cam.tang, cam.d);
    var c = cam.c, R = s.r, S = m4mul(ortho(R, 1, 46), vue(c[0] + LUM[0] * 23, c[1] + LUM[1] * 23, c[2] + LUM[2] * 23, c[0], c[1], c[2]));
    lie(A, B);
    function commun(p, vp) {
      gl.useProgram(p.p); var u = p.u;
      gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uCam, false, VP);
      gl.uniform1f(u.uQ, q); gl.uniform1f(u.uT, t); gl.uniform1f(u.uArc, arc); gl.uniform1f(u.uAsp, L / H); gl.uniform1f(u.uVent, vent); gl.uniform1f(u.uVie, calme.matches ? 0 : 1);
      gl.uniform2f(u.uPlatAB, plat[0], plat[1]); gl.uniform2f(u.uSouris, souris[0], souris[1]);
    }
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbO); gl.viewport(0, 0, TO, TO); gl.clear(gl.DEPTH_BUFFER_BIT);
    if (ombres) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); commun(PO, S); gl.drawElementsInstanced(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0, N); gl.disable(gl.POLYGON_OFFSET_FILL); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texO);
    commun(P, VP); var u = P.u;
    gl.uniformMatrix4fv(u.uSol, false, S); gl.uniform1i(u.uOmbre, 0); gl.uniform1f(u.uTexel, 1 / TO);
    gl.uniform3fv(u.uL, LUM); gl.uniform3fv(u.uOeil, o); gl.uniform3fv(u.uFond, s.fond); gl.uniform1f(u.uEncre, s.encre);
    gl.drawElementsInstanced(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0, N);
    if (ombres) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.useProgram(PP.p); u = PP.u; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uSol, false, S); gl.uniform1i(u.uOmbre, 0); gl.uniform1f(u.uTexel, 1 / TO);
      gl.uniform2fv(u.uPlans, s.plans); gl.uniform3fv(u.uFond, s.fond); gl.uniform3fv(u.uCentre, c); gl.uniform1f(u.uRayon, R); gl.uniform1f(u.uForce, s.ombre);
      gl.bindVertexArray(vaoPlan); gl.drawArrays(gl.TRIANGLES, 0, 12); gl.depthMask(true);
    }
    gl.bindVertexArray(null);
    return VP;
  }
  function melange(a, b, e) {
    var m = function (x, y) { return mix(x, y, e); }, v = function (x, y) { return x.map(function (n, i) { return mix(n, y[i], e); }); }, A = a.cam, B = b.cam;
    return { cam: { c: v(A.c, B.c), yaw: m(A.yaw, B.yaw), tang: m(A.tang, B.tang), fov: m(A.fov, B.fov), d: m(A.d, B.d), dx: m(A.dx, B.dx), dy: m(A.dy, B.dy) }, encre: m(a.encre, b.encre), plans: v(a.plans, b.plans), r: m(a.r, b.r), ombre: m(a.ombre, b.ombre) };
  }

  /* ------------------------------------------------ Page : bandes et textes */
  var bandes = $$(".band"), vus = {}, moities = $$(".moitie"), titre = $(".duo-titre"), copie = $(".m-sim .copy"), basS = $(".m-sim .bas");
  function pose(cle, el, prop, val) { if (vus[cle] !== val) { vus[cle] = val; el.style[prop] = val; } }
  function texte(i, clip, op, dy) {
    pose("c" + i, panels[i], "clipPath", clip); pose("o" + i, panels[i], "opacity", op.toFixed(3));
    pose("t" + i, panels[i], "transform", dy ? "translate3d(0," + dy.toFixed(1) + "px,0)" : "none");
  }
  /* w : les deux moitiés se referment sur l'Élysée, comme un drapeau qu'on déploie (haut et bas sur téléphone) */
  function habille(ici, w, a1, a2, VP) {
    var x = ((1 - w) * 100).toFixed(3) + "%", g = portrait ? "translate3d(0,-" + x + ",0)" : "translate3d(-" + x + ",0,0)", d = portrait ? "translate3d(0," + x + ",0)" : "translate3d(" + x + ",0,0)";
    pose("b1", bandes[1], "transform", g); pose("m1", moities[0], "transform", g); pose("b2", bandes[2], "transform", d); pose("m2", moities[1], "transform", d);
    pose("vis", panels[1], "visibility", w > 0 ? "visible" : "hidden"); pose("hv", panels[0], "visibility", w < 1 ? "visible" : "hidden");
    pose("cl", canvas, "clipPath", portrait ? "inset(0 0 " + (100 - 50 * w).toFixed(3) + "% 0)" : "inset(0 " + (100 - 50 * w).toFixed(3) + "% 0 0)");
    pose("tt", titre, "transform", "translate3d(-50%,0,0) scale(" + mix(0.96, 1, lisse((w - 0.8) / 0.2)).toFixed(4) + ")"); pose("to", titre, "opacity", lisse((w - 0.8) / 0.2).toFixed(3));
    var bord = portrait ? (50 * w).toFixed(3) + "% 0 " + (50 * w).toFixed(3) + "% 0" : "0 " + (50 * w).toFixed(3) + "%"; pose("hc", panels[0], "clipPath", w > 0 ? "inset(" + bord + ")" : "none"); pose("sc", copie, "opacity", a2.toFixed(3)); pose("sb", basS, "opacity", a2.toFixed(3));
    panels.forEach(function (e, i) { if (vus["on" + i] !== (i === ici)) { vus["on" + i] = i === ici; e.classList.toggle("on", i === ici); } });
    var e0 = px(VP, 0, 0, 0.3), e1 = px(VP, 1, 0, 0.3); pose("piles", $("#piles"), "cssText", "opacity:" + a1.toFixed(3) + ";--col:" + Math.round((e1[0] - e0[0]) * 1.06) + "px");
    if (a1 > 0) scenes[1].f.piles.forEach(function (b, i) { var u = px(VP, b.x, b.y, b.z + 0.32), v = px(VP, b.x, b.y + b.h, b.z); lis[i].style.transform = "translate3d(" + u[0].toFixed(1) + "px," + (u[1] + 7).toFixed(1) + "px,0)"; lis[i].lastChild.style.transform = "translate(-50%," + (v[1] - u[1] - 9).toFixed(1) + "px)"; });
  }

  /* ---------------------------------------------------------------- Boucle */
  var essai = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? new URLSearchParams(location.search).get("p3d") : null;
  var palais = document.getElementById("palais"), voile = null, vide = false, essaiV = null; if (essai != null) { canvas.style.transition = "none"; var pe = new URLSearchParams(location.search); if (pe.get("voile")) essaiV = +pe.get("voile"); }
  var souris = [9, 9], cible = [0, 0], par = [0, 0], vent = 0, elan = 0, p = 0, avant = 0, t0 = 0, intro = 1, pretes = false, visible = true, tourne = false;
  var mesures = [], barre = document.getElementById("topbar");
  /* Le premier tiers du défilement ouvre la grille et fait entrer dans la cour ; ensuite viennent les deux jeux */
  var PV = 0.46, FIN = 0.9;
  function brute() { var r = stage.getBoundingClientRect(), k = r.height - H; return k > 0 ? clamp(-r.top / k, 0, 1) : 0; }
  function progression() { return clamp((brute() - PV) / (FIN - PV), 0, 1); }
  function levee() { return clamp(brute() / (PV * 0.86), 0, 1); }
  function yScene(i) { return stage.getBoundingClientRect().top + window.scrollY + (stage.offsetHeight - H) * (i ? (FIN + 1) / 2 : 0); }
  function image(now) {
    if (!tourne) return;
    requestAnimationFrame(image);
    var dt = clamp((now - avant) / 1000, 0, 0.05); avant = now; if (!t0) t0 = now;
    var but = essai != null ? +essai : progression();
    p = calme.matches ? Math.round(but) : essai != null ? but : p + (but - p) * (1 - Math.exp(-dt * 8)); if (Math.abs(but - p) < 0.0004) p = but; p = clamp(p, 0, 1);
    elan *= Math.exp(-dt * 3.2); vent += (Math.min(elan, 1) - vent) * (1 - Math.exp(-dt * 7));
    par[0] += (cible[0] - par[0]) * (1 - Math.exp(-dt * 4)); par[1] += (cible[1] - par[1]) * (1 - Math.exp(-dt * 4));
    var q = clamp((p - 0.1) / 0.86, 0, 1), A = scenes[0], B = scenes[1], e = lisse2(q), s = melange(A, B, e), t = (now - t0) / 1000;
    s.fond = couleurs[0].map(function (x, i) { return mix(x, couleurs[1][i], e); });
    if (!calme.matches) { s.cam.yaw += par[0] * 0.09 + Math.sin(t * 0.32) * 0.018; s.cam.tang = Math.max(-0.05, s.cam.tang + par[1] * 0.045 + Math.sin(t * 0.25) * 0.007); }
    /* Ouverture : le palais. Il n'est plus dessiné une fois la bande blanche passée. */
    var cache = p >= 0.96;
    if (voile && !cache && voile.rend(essaiV != null ? essaiV : levee(), dt, t, par, calme.matches || essaiV != null) && !palais.classList.contains("pret")) { palais.classList.add("pret"); document.getElementById("trait").classList.add("vu"); }
    var VP = null; if (p > 0) { VP = dessine(A.f, B.f, q, calme.matches ? 0 : 1, [A.plat, B.plat], s, t); vide = false; }
    else { if (!vide) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); vide = true; } VP = m4mul(perspective(s.cam.fov, L / H, 0.5, 120, s.cam.dx, s.cam.dy), vueDe(s.cam.c, s.cam.yaw, s.cam.tang, s.cam.d)); }
    habille(Math.round(p), lisse2(q / 0.62), lisse((q - 0.78) / 0.2), lisse((q - 0.6) / 0.26), VP);
    if (!canvas.classList.contains("pret")) { canvas.classList.add("pret"); stage.classList.add("pose"); }
    /* Appareil lent : moins de pixels d'abord, puis plus d'ombres */
    if (essai == null && dt > 0) { mesures.push(dt); if (mesures.length >= 50) { mesures.sort(function (a, b) { return a - b; }); if (mesures[25] > 0.024) { if (dpr > 1) dpr = Math.max(1, dpr * 0.75); else ombres = false; } mesures = []; } }
  }
  function anime() {
    var doit = pretes && visible && ecran.classList.contains("active") && !document.hidden;
    if (doit && !tourne) { tourne = true; avant = performance.now(); mesures = []; requestAnimationFrame(image); } else if (!doit) tourne = false;
  }

  if ("PointerEvent" in window) {
    stage.addEventListener("pointermove", function (e) {
      var r = pin.getBoundingClientRect(), x = (e.clientX - r.left) / L * 2 - 1, y = 1 - (e.clientY - r.top) / H * 2;
      if (souris[0] < 5 && !calme.matches) elan = Math.min(1.1, elan + Math.hypot(x - souris[0], y - souris[1]) * 2.2);
      souris[0] = x; souris[1] = y; if (e.pointerType === "mouse") { cible[0] = x; cible[1] = -y; }
    }, { passive: true });
    stage.addEventListener("pointerleave", function () { souris[0] = souris[1] = 9; cible[0] = cible[1] = 0; });
  }
  /* Au clavier, un lien d'une scène suivante amène la page jusqu'à elle */
  stage.addEventListener("focusin", function (e) {
    var s = e.target.closest(".panel"); if (!s || !e.target.matches(":focus-visible")) return;
    var i = +s.getAttribute("data-scene"); if (i ? Math.abs(progression() - i) < 0.2 : progression() < 0.2) return;
    window.scrollTo({ top: yScene(i), behavior: calme.matches ? "auto" : "smooth" });
  });
  /* Pages suivantes préparées au survol */
  $$('a[href="philosophie"], a[href="penseurs"]').forEach(function (a) { a.addEventListener("pointerenter", function () { if (a.dataset.vu) return; a.dataset.vu = 1; var l = document.createElement("link"); l.rel = "prefetch"; l.href = a.href; document.head.appendChild(l); }, { once: true }); });

  function refait() { vus = {}; if (construit()) { pretes = true; anime(); } }
  var minuterie, tL = 0, tH = 0;
  new ResizeObserver(function () { if (pin.clientWidth === tL && pin.clientHeight === tH) return; tL = pin.clientWidth; tH = pin.clientHeight; if (!pretes) return; clearTimeout(minuterie); minuterie = setTimeout(refait, 140); }).observe(pin);
  U.initTheme(function () { if (pretes) refait(); });
  new MutationObserver(function () { if (ecran.classList.contains("active") && pin.clientWidth) refait(); else anime(); }).observe(ecran, { attributes: true, attributeFilter: ["class"] });
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; anime(); }).observe(pin);
  document.addEventListener("visibilitychange", anime);
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); tourne = false; pretes = false; document.documentElement.classList.remove("is-3d"); });

  var police = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('800 200px "Newsreader"', "2027"), new Promise(function (ok) { setTimeout(ok, 1500); })]) : Promise.resolve();
  /* Si la scène ne démarre pas, retour à la page simple */
  setTimeout(function () { if (!stage.classList.contains("pose") && ecran.classList.contains("active") && !document.hidden && window.scrollY < 5) document.documentElement.classList.remove("is-3d"); }, 6000);
  function ouvre() { try { voile = window.Entree ? Entree(palais, document.querySelector("#trait svg")) : null; } catch (e) { voile = null; if (window.console) console.warn("palais", e.message); } if (voile) { if (essaiV != null) voile.fixe(essaiV); } }
  police.then(function () {
    ouvre(); refait();
  });
})();
