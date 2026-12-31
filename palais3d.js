/* Ouverture de l'accueil : la gravure de l'Élysée, remise en volume.
   Chaque trait du dessin d'origine est replacé sur son vrai plan (portail, cour, ailes, façade) :
   au repos on voit exactement le dessin, puis avance(0..1) ouvre la grille et fait entrer dans la cour. */
(function () {
  "use strict";
  var D = 900, FX = 320, FY = 20;
  function lisse(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function mix(a, b, t) { return a + (b - a) * t; }
  /* Échelle s d'un point du dessin sur son plan : 1 au portail, 0,56 sur la façade */
  var PLAN = {
    sol: function (x, y) { return (y - FY) / 450; }, mur: function () { return 1; }, dessus: function (x, y) { return (y - FY) / 372; }, corniche: function (x, y) { return (y - FY) / 194; },
    aileG: function (x) { return (FX - x) / 260; }, aileD: function (x) { return (x - FX) / 260; },
    toitG: function (x, y) { return (40 * (x - FX) + 35 * (y - FY)) / -1125; }, toitD: function (x, y) { return (40 * (FX - x) + 35 * (y - FY)) / -1125; },
    fond: function () { return 0.56; }, avant: function () { return 0.566; }, guerite: function () { return 1.006; }
  };
  function point(pl, x, y, s) { s = s || PLAN[pl](x, y); return [(x - FX) / s, -(y - FY) / s, D - D / s]; }
  /* Tracés SVG -> lignes brisées (M L H V Z A a c h v l suffisent au dessin) */
  function trace(d) {
    var t = d.match(/[a-zA-Z]|-?\d*\.?\d+/g), i = 0, c = "", x = 0, y = 0, L = [], P = null;
    function n() { return +t[i++]; } function va(a, b) { x = a; y = b; P.push([x, y]); }
    function arc(r, X, Y, sw) { var dx = X - x, dy = Y - y, q = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, r * r - q * q / 4)), s = sw ? 1 : -1, cx = (x + X) / 2 - s * h * dy / q, cy = (y + Y) / 2 + s * h * dx / q, a = Math.atan2(y - cy, x - cx), b = Math.atan2(Y - cy, X - cx), m = Math.max(8, Math.round(r / 2.2)); if (sw && b <= a) b += 6.2831853; if (!sw && b >= a) b -= 6.2831853; for (var k = 1; k <= m; k++) { var u = a + (b - a) * k / m; P.push([cx + r * Math.cos(u), cy + r * Math.sin(u)]); } x = X; y = Y; }
    while (i < t.length) {
      if (/[a-zA-Z]/.test(t[i])) c = t[i++];
      if (c === "M") { P = []; L.push(P); va(n(), n()); c = "L"; } else if (c === "L") va(n(), n()); else if (c === "l") va(x + n(), y + n());
      else if (c === "H") va(n(), y); else if (c === "h") va(x + n(), y); else if (c === "V") va(x, n()); else if (c === "v") va(x, y + n());
      else if (c === "A" || c === "a") { var r = n(); i += 3; var sw = n(), X = n(), Y = n(); arc(r, c === "a" ? x + X : X, c === "a" ? y + Y : Y, sw); }
      else if (c === "c") { var a = [x, y], b = [x + n(), y + n()], e = [x + n(), y + n()], f = [x + n(), y + n()]; for (var k = 1; k <= 7; k++) { var u = k / 7, v = 1 - u; P.push([0, 1].map(function (o) { return v * v * v * a[o] + 3 * v * v * u * b[o] + 3 * v * u * u * e[o] + u * u * u * f[o]; })); } x = f[0]; y = f[1]; }
      else if (c === "Z") { var z = P[0]; va(z[0], z[1]); P.ferme = true; } else i++;
    }
    return L;
  }
  var COMMUN = "#version 300 es\nprecision highp float;uniform vec3 uC;uniform vec3 uP;uniform vec2 uE;uniform float uO;const float N=14.;\
  vec3 vantail(vec3 p,float v){if(v!=0.){float h=v*52.,d=abs(p.x-h);p.x=h-v*d*cos(uO);p.z-=d*sin(uO);}return p;}\n";
  var VL = COMMUN + "layout(location=0) in vec2 q;layout(location=1) in vec3 A;layout(location=2) in vec3 B;layout(location=3) in vec4 I;layout(location=4) in vec4 K;uniform float uK;out vec2 vQ;out vec3 vM;out vec4 vK;out float vT;\n\
  void main(){vec3 a=vantail(A,K.a),b=vantail(B,K.a);float da=uC.z-a.z,db=uC.z-b.z,ta=I.y,tb=I.z;if(da<N&&db<N){gl_Position=vec4(2.,2.,2.,1.);return;}\
  if(da<N){float k=(N-da)/(db-da);a=mix(a,b,k);ta=mix(ta,tb,k);da=N;}if(db<N){float k=(N-db)/(da-db);b=mix(b,a,k);tb=mix(tb,ta,k);db=N;}\
  vec2 sa=uP.xy+uP.z*(a.xy-uC.xy)*vec2(1.,-1.)/da,sb=uP.xy+uP.z*(b.xy-uC.xy)*vec2(1.,-1.)/db;vec2 d=sb-sa;float l=max(length(d),1e-3);d/=l;vec2 n=vec2(-d.y,d.x);\
  float da0=900.-A.z,r=mix(da0/da,(900.-B.z)/db,q.x)*uP.z/(900.*uK);float w=I.x*uK*clamp(pow(max(r,.01),.6),.7,3.4);float al=min(1.,w/.85);w=max(w,.85);float h=w*.5+.8;\
  vec2 s=mix(sa,sb,q.x)+n*q.y*h+d*(q.x*2.-1.)*h;vQ=vec2(q.y*h,(q.x*2.-1.)*h+(q.x>.5?l:0.));vM=vec3(w*.5,l,al);vK=K;vT=I.w>0.?mix(ta,tb,q.x):-1.;\
  float dd=mix(da,db,q.x);gl_Position=vec4(s/uE*vec2(2.,-2.)+vec2(-1.,1.),1.-2.*N/(dd*.995-1.2),1.);}";
  var MASQUE = "uniform vec4 uR,uX;uniform float uV,uPx;uniform vec2 uE2;float masque(){vec2 s=vec2(gl_FragCoord.x,uE2.y-gl_FragCoord.y)/uPx;vec2 u=(s-uR.xy)/uR.zw;float m=clamp((1.-u.y)/.45,0.,1.)*clamp(u.x/.38,0.,1.)*clamp((1.02-u.x)/.1,0.,1.);m=mix(m,1.,uV);vec2 e=max(max(uX.xy-s,s-uX.zw),0.);return m*mix(.10,1.,smoothstep(0.,70.,length(e)));}\n";
  var FL = "#version 300 es\nprecision highp float;in vec2 vQ;in vec3 vM;in vec4 vK;in float vT;uniform vec3 uEncre;out vec4 o;\n" + MASQUE + "void main(){float y=vQ.y<0.?-vQ.y:max(0.,vQ.y-vM.y);float d=length(vec2(vQ.x,y))-vM.x;float a=clamp(.5-d,0.,1.)*vM.z;if(vT>=0.){float f=mod(vT,4.2);a*=smoothstep(.0,.25,f)*smoothstep(1.6,1.35,f);}a*=masque()*.94;if(a<.004)discard;vec3 c=vK.r<0.?uEncre:vK.rgb;o=vec4(c*a,a);}";
  var VF = COMMUN + "layout(location=0) in vec3 A;layout(location=1) in vec4 K;layout(location=2) in vec2 U;uniform float uT,uB;out vec4 vK;out vec2 vU;void main(){vec3 p=A;if(U.x>0.){float a=U.x;p.z+=sin(a*6.-uT*4.2)*2.6*a;p.y+=sin(a*5.-uT*4.2+.7)*.9*a-a*a*1.4;p.x-=a*a*1.2;}vK=K;vU=U;float d=uC.z-p.z;vec2 s=uP.xy*d+uP.z*(p.xy-uC.xy)*vec2(1.,-1.);d-=0.;gl_Position=vec4(s/uE*vec2(2.,-2.)+vec2(-1.,1.)*d,d-2.*N-uB*N/300.,d);vU.y=cos(U.x*6.-uT*4.2)*U.x;}";
  var FF = "#version 300 es\nprecision highp float;in vec4 vK;in vec2 vU;uniform float uL;out vec4 o;\n" + MASQUE + "void main(){float a;vec3 c=vK.rgb;if(vK.a>1.5){a=1.;c*=1.+.28*vU.y;}else{a=smoothstep(vK.a,vK.a+.25,uL)*.82;}a*=masque();if(a<.004)discard;o=vec4(c*a,a);}";
  window.Entree = function (canvas, svg) {
    var gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl || !svg) return null;
    function prog(v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); while (n--) { var a = gl.getActiveUniform(p, n); u[a.name] = gl.getUniformLocation(p, a.name); } return { p: p, u: u }; }
    var PL = prog(VL, FL), PF = prog(VF, FF), T = [], opaque = [], lumiere = [], graine = 7;
    function hasard() { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }
    function tri(out, pts, coul, ond) { for (var i = 1; i < pts.length - 1; i++) [0, i, i + 1].forEach(function (k) { out.push.apply(out, pts[k].concat(coul, ond ? ond[k] : [0, 0])); }); }
    function poly(pl, P, s) { return P.map(function (p) { return point(pl, p[0], p[1], s); }); }
    [].forEach.call(svg.querySelectorAll("g[data-p]"), function (g) {
      var pl = g.getAttribute("data-p"), grille = pl === "grille"; if (grille) pl = "mur";
      [].forEach.call(g.children, function (e) {
        var w = +e.getAttribute("stroke-width") || 0, n = e.tagName, L; if (n === "text" || !w) return;
        function at(k) { return +e.getAttribute(k); }
        if (n === "rect") { var x = at("x"), y = at("y"), X = x + at("width"), Y = y + at("height"); L = [[[x, y], [X, y], [X, Y], [x, Y], [x, y]]]; L[0].ferme = true; }
        else if (n === "circle") { L = [[]]; for (var k = 0; k <= 36; k++) L[0].push([at("cx") + at("r") * Math.cos(k * Math.PI / 18), at("cy") + at("r") * Math.sin(k * Math.PI / 18)]); }
        else L = trace(e.getAttribute("d"));
        var rouge = /^#d9/.test(e.getAttribute("stroke") || ""), tir = e.getAttribute("stroke-dasharray") ? 1 : 0;
        L.forEach(function (P) {
          var s = /^toit/.test(pl) && !P.ferme ? PLAN[pl]((P[0][0] + P[P.length - 1][0]) / 2, P[0][1]) : 0, c = 0;
          for (var i = 1; i < P.length; i++) {
            var a = P[i - 1], b = P[i], m = [[a, b]];
            if (grille && (a[0] - 320) * (b[0] - 320) < 0) { var h = [320, mix(a[1], b[1], (320 - a[0]) / (b[0] - a[0]))]; m = [[a, h], [h, b]]; }
            m.forEach(function (q) { var l = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), v = grille ? ((q[0][0] + q[1][0]) / 2 < 320 ? -1 : 1) : 0, av = (q[0][0] + q[1][0]) / 2 === 320; T.push.apply(T, point(pl, q[0][0], q[0][1], s).concat(point(pl, q[1][0], q[1][1], s), [w, c, c + l, tir], rouge ? [0.86, 0.16, 0.25] : [-1, 0, 0], [v])); if (grille && av) T.push.apply(T, point(pl, q[0][0], q[0][1]).concat(point(pl, q[1][0], q[1][1]), [w, 0, 0, 0], [-1, 0, 0], [-1])); c += l; });
          }
          /* Fenêtres : elles s'allument quand on entre */
          var vitre = (pl === "fond" || pl === "avant") && ((n === "rect" && at("height") > 30) || (n === "path" && P.length > 9 && Math.abs(P[0][1] - P[P.length - 1][1]) < 0.2 && P[0][1] > 260)) || (/^aile/.test(pl) && P.ferme && P.length === 5 && w === 0.7);
          if (vitre) tri(lumiere, poly(pl, P.ferme ? P.slice(0, 4) : P), [1, 0.80 + hasard() * 0.07, 0.52 + hasard() * 0.12, hasard() * 0.55]);
        });
      });
    });
    var R = function (x, y, X, Y) { return [[x, y], [X, y], [X, Y], [x, Y]]; }, K0 = [0, 0, 0, 0];
    [["mur", R(214, 214, 268, 470)], ["mur", R(372, 214, 426, 470)], ["mur", R(-900, 392, 214, 470)], ["mur", R(426, 392, 1540, 470)], ["corniche", [[206, 214], [434, 214], [425.1, 205.3], [214.9, 205.3]]], ["dessus", [[-60, 392], [214, 392], [216.7, 382.7], [-50.5, 382.7]]], ["dessus", [[426, 392], [700, 392], [690.5, 382.7], [423.4, 382.7]]],
      ["guerite", [[150, 470], [150, 420], [162, 404], [174, 420], [174, 470]]], ["guerite", [[470, 470], [470, 420], [482, 404], [494, 420], [494, 470]]], ["fond", R(157.6, 148.8, 482.4, 272)], ["fond", [[153.1, 148.8], [486.9, 148.8], [468.5, 116.3], [171.5, 116.3]]], ["avant", R(287.5, 142.1, 352.5, 272)],
      ["aileG", [[174.4, 168.4], [78.2, 266.5], [78.2, 438.5], [174.4, 272]]], ["aileD", [[465.6, 168.4], [561.8, 266.5], [561.8, 438.5], [465.6, 272]]], ["toitG", [[174.4, 168.4], [78.2, 266.5], [110.8, 229.2], [194, 146]]], ["toitD", [[465.6, 168.4], [561.8, 266.5], [529.2, 229.2], [446, 146]]]
    ].forEach(function (o) { tri(opaque, poly(o[0], o[1]), K0); });
    for (var i = 0; i < 24; i++) { var a = Math.PI * (1 - i / 24), b = Math.PI * (1 - (i + 1) / 24), xa = 320 + 52 * Math.cos(a), xb = 320 + 52 * Math.cos(b); tri(opaque, poly("mur", [[xa, 214], [xb, 214], [xb, 300 - 52 * Math.sin(b)], [xa, 300 - 52 * Math.sin(a)]]), K0); }
    /* Drapeau : mêmes place et taille que sur le dessin, il flotte */
    var drap = []; for (i = 0; i < 21; i++) { var u = i / 21, v = (i + 1) / 21, c = i < 7 ? [0.16, 0.27, 0.80, 2] : i < 14 ? [0.95, 0.96, 0.98, 2] : [0.84, 0.13, 0.22, 2]; tri(drap, poly("avant", [[320.5 + u * 21, 89.2], [320.5 + v * 21, 89.2], [320.5 + v * 21, 101.2], [320.5 + u * 21, 101.2]]), c, [[u, 0], [v, 0], [v, 0], [u, 0]]); }
    /* Monogramme : tracé en deux lettres de graveur */
    [[[313.4, 226.2], [313.4, 233]], [[312.2, 226.2], [316.2, 226.2], [317.8, 227.2], [317.8, 228.9], [316.2, 229.8], [313.4, 229.8]], [[315.6, 229.8], [318.4, 233]], [[312.2, 233], [314.8, 233]], [[322.8, 226.2], [322.8, 233]], [[321.6, 226.2], [327.4, 226.2], [327.4, 227.6]], [[322.8, 229.5], [326, 229.5]], [[321.6, 233], [324.2, 233]]].forEach(function (P) { for (var i = 1; i < P.length; i++) T.push.apply(T, point("mur", P[i - 1][0], P[i - 1][1]).concat(point("mur", P[i][0], P[i][1]), [0.95, 0, 0, 0, -1, 0, 0, 0])); });
    var nT = T.length / 14, vl = gl.createVertexArray(); gl.bindVertexArray(vl);
    function tampon(d) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); }
    tampon([0, -1, 1, -1, 0, 1, 1, 1]); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tampon(T); [[1, 3, 0], [2, 3, 12], [3, 4, 24], [4, 4, 40]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 56, a[2]); gl.vertexAttribDivisor(a[0], 1); });
    var F = [opaque, lumiere, drap].map(function (d) { var v = gl.createVertexArray(); gl.bindVertexArray(v); tampon(d); [[0, 3, 0], [1, 4, 12], [2, 2, 28]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 36, a[2]); }); return { v: v, n: d.length / 9 }; });
    var W = 0, H = 0, px = 1, r = null, fin = null, tx = null, k = 0, vk = 0;
    return {
      /* L, H : pixels de page ; repos : cadre du dessin {x,y,l} ; z : zone libre une fois dans la cour ; t : bloc de texte à laisser lisible */
      taille: function (L, Ht, dpr, repos, z, t) {
        W = L; H = Ht; px = dpr; canvas.width = Math.round(L * dpr); canvas.height = Math.round(Ht * dpr); var e = repos.l / 640;
        r = { k: e, x: repos.x + 320 * e, y: repos.y - 10 * e, c: [repos.x, repos.y, repos.l, repos.l * 452 / 640] }; tx = t;
        var s = Math.max(Math.min((z.b - z.h) / 338, (z.d - z.g) / 590), (z.d - z.g) / 760); s = Math.min(s, (z.b - z.h) / 338); fin = { f: s * 707, x: L / 2, y: z.b - s * 112 };
      },
      rend: function (v, dt, t, par, calme) {
        if (!r) return false;
        if (calme) { k = v; vk = 0; } else { vk += (56 * (v - k) - 15 * vk) * dt; k += vk * dt; } k = k < 0 ? 0 : k > 1 ? 1 : k;
        var av = lisse((k - 0.10) / 0.90), av2 = lisse((k - 0.06) / 0.62), im = 1 - av, C = [par[0] * 46 * im + par[0] * 12 * av, par[1] * -26 * im - 338 * av2, mix(900, -6, av)], f = mix(900 * r.k, fin.f, lisse(k)), P = [mix(r.x, fin.x, lisse(k / 0.62)), mix(r.y, fin.y, av2), f];
        /* Le portail reste fixe à l'écran quand la souris déplace le regard : seul l'arrière glisse */
        P[0] += f * par[0] * 46 * im / Math.max(200, C[2]); P[1] -= f * par[1] * -26 * im / Math.max(200, C[2]);
        gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        [PF, PL].forEach(function (p) { gl.useProgram(p.p); var u = p.u; gl.uniform3fv(u.uC, C); gl.uniform3fv(u.uP, P); gl.uniform2f(u.uE, W, H); gl.uniform1f(u.uO, lisse(k / 0.46) * 1.72); gl.uniform4fv(u.uR, r.c); gl.uniform4fv(u.uX, tx); gl.uniform1f(u.uV, lisse(k / 0.22)); gl.uniform1f(u.uPx, px); gl.uniform2f(u.uE2, canvas.width, canvas.height); if (u.uK) gl.uniform1f(u.uK, r.k); });
        gl.useProgram(PF.p); gl.uniform1f(PF.u.uT, calme ? 0.4 : t); gl.uniform1f(PF.u.uL, (k - 0.34) / 0.52 * 0.85);
        gl.colorMask(false, false, false, false); gl.uniform1f(PF.u.uB, 0); gl.bindVertexArray(F[0].v); gl.vertexAttrib4f(1, 0, 0, 0, 2); gl.uniform1f(PF.u.uL, 9); gl.drawArrays(gl.TRIANGLES, 0, F[0].n); gl.colorMask(true, true, true, true); gl.depthMask(false);
        gl.uniform1f(PF.u.uL, (k - 0.34) / 0.52 * 0.85); gl.uniform1f(PF.u.uB, 1); if (k > 0.33) { gl.bindVertexArray(F[1].v); gl.drawArrays(gl.TRIANGLES, 0, F[1].n); }
        gl.disable(gl.CULL_FACE); gl.bindVertexArray(F[2].v); gl.drawArrays(gl.TRIANGLES, 0, F[2].n);
        gl.useProgram(PL.p); gl.uniform3f(PL.u.uEncre, 0.93, 0.945, 1); gl.bindVertexArray(vl); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nT);
        return true;
      },
      etat: function () { return k; }, fixe: function (x) { k = x; vk = 0; }, traits: nT
    };
  };
})();
