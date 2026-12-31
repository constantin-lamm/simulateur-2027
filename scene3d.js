/* Scènes 3D des affiches : galerie des candidats, page d'un candidat, dépouillement, tirage du jeu.
   Les photos sont imprimées telles quelles sur l'affiche ; format, lumière et mise en page sont les mêmes pour tous. */
(function () {
  "use strict";
  var TAN = Math.tan(0.21), calme = window.matchMedia("(prefers-reduced-motion: reduce)");
  function mix(a, b, t) { return a + (b - a) * t; }
  function borne(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lisse(x) { x = borne(x, 0, 1); return x * x * (3 - 2 * x); }
  function mul(a, b) { var o = new Float32Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function vue(e, c) { var z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], l = Math.hypot(z[0], z[1], z[2]); z = z.map(function (v) { return v / l; }); var x = [z[2], 0, -z[0]], m = Math.hypot(x[0], x[2]); x = [x[0] / m, 0, x[2] / m]; var y = [z[1] * x[2], z[2] * x[0] - z[0] * x[2], -z[1] * x[0]]; return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]); }
  function persp(t, asp, n, f) { var o = new Float32Array(16); o[0] = 1 / (t * asp); o[5] = 1 / t; o[10] = -(f + n) / (f - n); o[11] = -1; o[14] = -2 * f * n / (f - n); return o; }
  function lin(h) { var c = /^#(..)(..)(..)$/.exec(h) || [0, "30", "30", "50"]; return [1, 2, 3].map(function (i) { return Math.pow(parseInt(c[i], 16) / 255, 2.2); }); }
  var ENT = "#version 300 es\nprecision highp float;\n";
  /* Feuille : vent, puis coin qui s'enroule. uA = position + échelle, uR = rotations, uD = pli, vent, phase, miroir */
  var VF = ENT + "layout(location=0) in vec2 g;uniform mat4 uVP;uniform vec4 uA,uD;uniform vec3 uR;uniform vec2 uF;out vec3 vP,vN;out vec2 vU;\n\
  vec3 plie(vec2 u){vec3 p=vec3((u-.5)*uF,0.);float b=1.-u.y;p.z+=uD.y*b*b*(sin(uD.z*2.1+u.x*3.2+b*2.6)*.05+.02);vec2 n=normalize(vec2(1.,-.82));float s=dot(p.xy,n)-(dot(vec2(.5,-.5)*uF,n)-uD.x*.52),R=.095;if(s>0.){float a=s/R;p.xy+=n*(R*sin(min(a,3.4))-s-(a>3.4?s-3.4*R:0.));p.z+=R*(1.-cos(min(a,3.4)));}return p;}\n\
  vec3 pose(vec3 p){float c=cos(uR.x),s=sin(uR.x);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);c=cos(uR.z);s=sin(uR.z);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);c=cos(uR.y);s=sin(uR.y);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}\n\
  void main(){vec3 p=plie(g),x=plie(g+vec2(.01,0.)),y=plie(g+vec2(0.,.01));vN=pose(normalize(cross(x-p,y-p)));vP=pose(p*uA.w)+uA.xyz;vU=g;vec3 q=vP;q.y*=uD.w;gl_Position=uVP*vec4(q,1.);}";
  var VB = ENT + "layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec3 iP;layout(location=3) in vec3 iS;layout(location=4) in vec2 iR;layout(location=5) in vec4 iC;uniform mat4 uVP;uniform vec4 uD;out vec3 vP,vN;out vec4 vC;\n\
  vec3 t(vec3 p){float c=cos(iR.y),s=sin(iR.y);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);c=cos(iR.x);s=sin(iR.x);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}void main(){vP=t(a*iS)+iP;vN=t(n);vC=iC;vec3 q=vP;q.y*=uD.w;gl_Position=uVP*vec4(q,1.);}";
  var VR = ENT + "layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec2 u;uniform mat4 uVP;uniform vec4 uD;out vec3 vP,vN;out vec4 vC;void main(){vP=a;vN=n;vC=vec4(u,0.,2.);vec3 q=a;q.y*=uD.w;gl_Position=uVP*vec4(q,1.);}";
  var LUM = "uniform mat4 uOM;uniform highp sampler2DShadow uO;uniform vec3 uL,uC,uV;uniform float uPx,uK;in vec3 vP,vN;out vec4 o;\n\
  float ombre(vec3 p,vec3 n){vec4 q=uOM*vec4(p+n*.012,1.);vec3 s=q.xyz/q.w*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 1.;s.z-=.0009;float a=0.,r=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283;for(int i=0;i<12;i++){float f=sqrt((float(i)+.5)/12.),g=float(i)*2.399+r;a+=texture(uO,vec3(s.xy+vec2(cos(g),sin(g))*f*uPx,s.z));}return a/12.;}\n\
  float cone(vec3 p){vec3 d=normalize(p-uL),c=normalize(uC-uL);return smoothstep(.90,.985,dot(d,c));}\n\
  vec3 lumiere(vec3 al,vec3 n,float spec,float pu){vec3 l=normalize(uL-vP),v=normalize(uV-vP);if(dot(n,v)<0.)n=-n;float nl=max(dot(n,l),0.),s=ombre(vP,n)*cone(vP);vec3 h=normalize(l+v);return al*(vec3(.115,.125,.20)*(.75+.25*n.y)+vec3(1.10,1.07,1.02)*nl*s*uK)+vec3(1.,.96,.9)*spec*pow(max(dot(n,h),0.),pu)*s*uK;}\n\
  float miroir(){return uM>0.?.30*exp(-max(vP.y,0.)*1.9):1.;}\n";
  var FF = ENT + "uniform float uM;uniform sampler2D uT;uniform float uEcl;in vec2 vU;\n" + LUM + "void main(){vec3 al=gl_FrontFacing==(uM<=0.)?pow(texture(uT,vU).rgb,vec3(2.2)):vec3(.80,.81,.85);vec3 c=lumiere(al,normalize(vN),.05,28.)*uEcl;float a=miroir();o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*a,a);}";
  var FB = ENT + "uniform float uM;in vec4 vC;uniform vec3 uRub;\n" + LUM + "void main(){vec3 n=normalize(vN),c;if(vC.a>1.5){vec3 v=normalize(uV-vP),l=normalize(uL-vP);if(dot(n,v)<0.)n=-n;vec3 T=normalize(cross(n,vec3(0.,1.,.2)));float th=dot(T,normalize(l+v)),sa=pow(max(0.,1.-th*th),24.);float nd=max(dot(n,l),0.);c=uRub*(.10+1.15*nd*nd*mix(.5,1.,ombre(vP,n)))+(uRub*.75+.06)*sa*.62;float a=miroir()*mix(.13,1.,smoothstep(.18,.60,vC.x))*smoothstep(0.,.10,vC.x);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*a,a);return;}\
  float g=vC.a;c=lumiere(vC.rgb,n,g*.6,60.);if(g>.5){vec3 v=normalize(uV-vP),r=reflect(-v,n);c+=vec3(.25,.35,.9)*smoothstep(.0,1.,r.y)*.035+vec3(.5,.62,1.)*pow(1.-abs(dot(n,v)),4.)*.10;}float a=miroir();o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*a,a);}";
  var VS = ENT + "uniform mat4 uVP;out vec3 vP,vN;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vP=vec3(q.x*16.,0.,q.y*11.-3.);vN=vec3(0.,1.,0.);gl_Position=uVP*vec4(vP,1.);}";
  var FS = ENT + "uniform float uM;uniform vec3 uSol;\n" + LUM + "void main(){vec2 d=(vP.xz-uC.xz)*vec2(.30,.42);float f=exp(-dot(d,d));float s=ombre(vP,vec3(0.,1.,0.));vec3 c=uSol*f*uK*mix(.16,1.,s);float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)/255.;c=pow(c,vec3(1./2.2));o=vec4(c*f+g*f,f*(1.-s)*.42);}";
  var FO = ENT + "void main(){}";

  window.Affiches = function (canvas, choix) {
    choix = choix || {};
    var gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null;
    var U = window.P27U, C = U.C, leger = Math.min(innerWidth, innerHeight) < 600, TO = leger ? 1024 : 2048;
    function prog(v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); while (n--) { var a = gl.getActiveUniform(p, n); u[a.name] = gl.getUniformLocation(p, a.name); } return { p: p, u: u }; }
    var P = { f: prog(VF, FF), b: prog(VB, FB), r: prog(VR, FB), s: prog(VS, FS), of: prog(VF, FO), ob: prog(VB, FO), or: prog(VR, FO) };
    function buf(d, t, u) { var b = gl.createBuffer(); gl.bindBuffer(t || gl.ARRAY_BUFFER, b); gl.bufferData(t || gl.ARRAY_BUFFER, d, u || gl.STATIC_DRAW); return b; }
    function at(i, n, pas, dec, div) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, pas, dec); if (div) gl.vertexAttribDivisor(i, 1); }
    /* Grille de la feuille */
    var NX = 30, NY = 40, g = [], ix = []; for (var j = 0; j <= NY; j++) for (var i = 0; i <= NX; i++) { g.push(i / NX, j / NY); if (i < NX && j < NY) { var k = j * (NX + 1) + i; ix.push(k, k + 1, k + NX + 1, k + 1, k + NX + 2, k + NX + 1); } }
    var vf = gl.createVertexArray(); gl.bindVertexArray(vf); buf(new Float32Array(g)); at(0, 2, 0, 0); buf(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER); var nf = ix.length;
    /* Cube instancié */
    var cu = []; [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(function (a) { [-1, 1].forEach(function (s) { var q = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; (s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).forEach(function (k) { var p = [0, 0, 0], n = [0, 0, 0]; p[a[0]] = s; p[a[1]] = q[k][0]; p[a[2]] = q[k][1]; n[a[0]] = s; cu.push.apply(cu, p.concat(n)); }); }); });
    var vb = gl.createVertexArray(); gl.bindVertexArray(vb); buf(new Float32Array(cu)); at(0, 3, 24, 0); at(1, 3, 24, 12); var ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); at(2, 3, 48, 0, 1); at(3, 3, 48, 12, 1); at(4, 2, 48, 24, 1); at(5, 4, 48, 32, 1);
    /* Ruban */
    var RX = 150, RZ = 7, rd = new Float32Array(RX * RZ * 8), ri = []; for (j = 0; j < RZ - 1; j++) for (i = 0; i < RX - 1; i++) { k = j * RX + i; ri.push(k, k + 1, k + RX, k + 1, k + RX + 1, k + RX); }
    var vr = gl.createVertexArray(); gl.bindVertexArray(vr); var rb = buf(rd, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); at(0, 3, 32, 0); at(1, 3, 32, 12); at(2, 2, 32, 24); buf(new Uint16Array(ri), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null);
    var to = gl.createTexture(), fo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, to); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, TO, TO); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); gl.bindFramebuffer(gl.FRAMEBUFFER, fo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, to, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    var aniso = gl.getExtension("EXT_texture_filter_anisotropic");

    /* L'affiche : marge blanche, photo, bandeau à la couleur du candidat. Même gabarit pour tous. */
    var tex = {}, polices = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("500 90px Newsreader"), document.fonts.load("500 30px 'Schibsted Grotesk'")]).catch(function () {}) : Promise.resolve();
    function texture(id) {
      if (tex[id]) return tex[id]; var t = tex[id] = { t: gl.createTexture(), ok: false }, c = C[id], im = new Image(), ec = leger ? 0.72 : 1;
      function dessine(photo) {
        var a = document.createElement("canvas"), x = a.getContext("2d"); a.width = 768 * ec; a.height = 1024 * ec; x.scale(ec, ec); x.fillStyle = "#f6f7fb"; x.fillRect(0, 0, 768, 1024); x.fillStyle = "#d9dce6"; x.fillRect(24, 24, 720, 720); if (photo) x.drawImage(photo, 24, 24, 720, 720);
        x.fillStyle = c.color; x.fillRect(24, 744, 720, 256); var l = lin(c.color), clair = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] > 0.30, enc = clair ? "#0b0d24" : "#ffffff"; x.fillStyle = enc;
        var mo = c.name.split(" "), nom = c.short && c.name.indexOf(c.short) > 0 ? c.short : mo.slice(1).join(" "), pre = c.name.slice(0, c.name.length - nom.length).trim(); if (/^de$/i.test(pre.split(" ").pop())) { nom = "de " + nom; pre = pre.replace(/ de$/i, ""); }
        var co = 104; do { x.font = "500 " + co + "px Newsreader, Georgia, serif"; co -= 3; } while (x.measureText(nom).width > 650); x.textBaseline = "alphabetic"; x.font = "500 34px 'Schibsted Grotesk', system-ui, sans-serif"; x.fillText(pre, 58, 806); x.font = "500 " + co + "px Newsreader, Georgia, serif"; x.fillText(nom, 55, 806 + Math.max(66, co * 0.86)); x.globalAlpha = 0.86; x.font = "500 25px 'Schibsted Grotesk', system-ui, sans-serif"; var pa = c.party || ""; while (x.measureText(pa).width > 650) pa = pa.slice(0, -2) + "…"; x.fillText(pa, 58, 962);
        gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); t.ok = true; if (api.quand) api.quand(id);
      }
      polices.then(function () { im.onload = function () { dessine(im); }; im.onerror = function () { dessine(null); }; if (c.photo) im.src = "/" + c.photo.src.replace(/^\//, "") + "?v=" + (U.D.assetVersion || "1"); else dessine(null); });
      return t;
    }
    var inst = new Float32Array(48 / 4 * 900), L = 1, H = 1, DPR = 1;
    var api = {
      gl: gl, texture: texture, lin: lin, quand: null,
      taille: function () { DPR = Math.min(window.devicePixelRatio || 1, leger ? 1.75 : 2); L = canvas.clientWidth; H = canvas.clientHeight; var w = Math.round(L * DPR), h = Math.round(H * DPR); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } return [L, H]; },
      /* Caméra droite (verticales verticales) : un point du monde placé en (cx, cy) à l'écran, hp pixels par unité */
      camera: function (pt, cx, cy, hp, par, haut) { var d = H / (2 * TAN * hp), asp = L / H, ex = pt[0] + (par ? par[0] : 0), ey = (haut || 1.25) + (par ? par[1] : 0), p = persp(TAN, asp, 0.1, 60); p[8] = -((2 * cx / L - 1) - (pt[0] - ex) / (d * TAN * asp)); p[9] = -((1 - 2 * cy / H) - (pt[1] - ey) / (d * TAN)); var e = [ex, ey, pt[2] + d]; return { VP: mul(p, vue(e, [e[0], e[1], e[2] - 1])), oeil: e }; },
      projette: function (cam, x, y, z) { var m = cam.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) / 2 * L, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) / 2 * H]; },
      /* s : { cam, feuilles:[{id,p,r,e,pli,vent,ph,ecl}], blocs:[...12 nombres], ruban:{pts(u)->[x,y,z,angle], coul}, vise, lampe, force, sol } */
      rend: function (s) {
        var v = s.vise || [0, 0.95, 0], lam = s.lampe || [v[0] - 1.9, 4.3, v[2] + 4.7], OM = mul(persp(Math.tan(s.cone || 0.46), 1, 1, 16), vue(lam, v)), nb = s.blocs.length / 12, t = s.t || 0;
        if (s.blocs.length > inst.length) inst = new Float32Array(s.blocs.length * 2); inst.set(s.blocs); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst.subarray(0, s.blocs.length), gl.DYNAMIC_DRAW);
        if (s.ruban) { var q = 0, f = s.ruban.pts, lz = s.ruban.large || 0.34; for (var j = 0; j < RZ; j++) for (var i = 0; i < RX; i++) { var u = i / (RX - 1), a = f(u), b = f(u + 0.004), e = (j / (RZ - 1) - 0.5) * lz, T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], B = [0, Math.cos(a[3]), Math.sin(a[3])], n = [T[1] * B[2] - T[2] * B[1], T[2] * B[0] - T[0] * B[2], T[0] * B[1] - T[1] * B[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; rd[q++] = a[0]; rd[q++] = a[1] + e * B[1]; rd[q++] = a[2] + e * B[2]; rd[q++] = n[0] / l; rd[q++] = n[1] / l; rd[q++] = n[2] / l; rd[q++] = u; rd[q++] = j / (RZ - 1); } gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, rd); }
        function tout(ombre, mir) {
          var pf = ombre ? P.of : P.f, pb = ombre ? P.ob : P.b, pr = ombre ? P.or : P.r, VP = ombre ? OM : s.cam.VP;
          function commun(p) { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, VP); if (ombre) return; gl.uniformMatrix4fv(p.u.uOM, false, OM); gl.uniform1i(p.u.uO, 1); gl.uniform3fv(p.u.uL, lam); gl.uniform3fv(p.u.uC, v); gl.uniform3fv(p.u.uV, mir < 0 ? [s.cam.oeil[0], -s.cam.oeil[1], s.cam.oeil[2]] : s.cam.oeil); gl.uniform1f(p.u.uPx, 0.0042); gl.uniform1f(p.u.uK, s.force == null ? 1 : s.force); gl.uniform1f(p.u.uM, mir < 0 ? 1 : 0); }
          if (nb) { commun(pb); gl.uniform4f(pb.u.uD, 0, 0, 0, mir); gl.bindVertexArray(vb); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nb); }
          commun(pf); gl.bindVertexArray(vf); gl.uniform2f(pf.u.uF, 0.75, 1); gl.activeTexture(gl.TEXTURE0); if (!ombre) gl.uniform1i(pf.u.uT, 0);
          s.feuilles.forEach(function (w) { var x = texture(w.id); if (!x.ok) return; if (!ombre) { gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1f(pf.u.uEcl, w.ecl == null ? 1 : w.ecl); } gl.uniform4f(pf.u.uA, w.p[0], w.p[1], w.p[2], w.e || 1); gl.uniform3f(pf.u.uR, w.r[0], w.r[1], w.r[2] || 0); gl.uniform4f(pf.u.uD, w.pli || 0, w.vent || 0, t + (w.ph || 0), mir); gl.drawElements(gl.TRIANGLES, nf, gl.UNSIGNED_SHORT, 0); });
          if (s.ruban) { commun(pr); gl.uniform4f(pr.u.uD, 0, 0, 0, mir); if (!ombre) gl.uniform3fv(pr.u.uRub, s.ruban.coul); gl.bindVertexArray(vr); gl.drawElements(gl.TRIANGLES, ri.length, gl.UNSIGNED_SHORT, 0); }
        }
        gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fo); gl.viewport(0, 0, TO, TO); gl.clear(gl.DEPTH_BUFFER_BIT); tout(true, 1);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, to); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false); gl.useProgram(P.s.p); var u = P.s.u; gl.uniformMatrix4fv(u.uVP, false, s.cam.VP); gl.uniformMatrix4fv(u.uOM, false, OM); gl.uniform1i(u.uO, 1); gl.uniform3fv(u.uL, lam); gl.uniform3fv(u.uC, v); gl.uniform3fv(u.uV, s.cam.oeil); gl.uniform1f(u.uPx, 0.007); gl.uniform1f(u.uK, s.force == null ? 1 : s.force); gl.uniform3fv(u.uSol, s.sol || [0.055, 0.075, 0.30]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
        tout(false, -1); gl.clear(gl.DEPTH_BUFFER_BIT); tout(false, 1);
      }
    };
    return api;
  };

  /* Panneau électoral : plateau laqué, liseré, deux pieds. (x, y, z) = centre de l'affiche */
  var LAQUE = [0.010, 0.015, 0.085, 1], PIED = [0.050, 0.060, 0.190, 1];
  function panneau(B, x, y, z, ry, e) { e = e || 1; function b(dx, dy, dz, sx, sy, sz, c) { B.push(x + dx * Math.cos(ry) + dz * Math.sin(ry), dy, z - dx * Math.sin(ry) + dz * Math.cos(ry), sx, sy, sz, ry, 0, c[0], c[1], c[2], c[3]); } b(0, y, -0.034, 0.425 * e, 0.555 * e, 0.018, LAQUE); b(0, y + 0.566 * e, -0.034, 0.432 * e, 0.010, 0.024, PIED); var h = (y - 0.555 * e) / 2; b(-0.33 * e, h, -0.036, 0.013, h, 0.013, PIED); b(0.33 * e, h, -0.036, 0.013, h, 0.013, PIED); b(-0.33 * e, 0.008, 0.0, 0.03, 0.008, 0.17, PIED); b(0.33 * e, 0.008, 0.0, 0.03, 0.008, 0.17, PIED); }
  /* Ressort amorti critique */
  function Ressort(x, w) { this.x = x; this.v = 0; this.but = x; this.w = w || 11; }
  Ressort.prototype.pas = function (dt) { if (calme.matches) { this.x = this.but; this.v = 0; return this.x; } for (var i = 0; i < 2; i++) { var h = dt / 2; this.v += (this.w * this.w * (this.but - this.x) - 2 * this.w * this.v) * h; this.x += this.v * h; } return this.x; };
  function boucle(el, f) { var on = false, av = 0, der = 0; new IntersectionObserver(function (e) { var a = e[e.length - 1].isIntersecting; if (a && !on) { on = true; av = performance.now(); requestAnimationFrame(b); } else if (!a) on = false; }).observe(el); function b(n) { if (!on || !el.isConnected) { on = false; return; } requestAnimationFrame(b); if (document.hidden) return; f(borne((n - av) / 1000, 0, 0.05), n / 1000, der++); av = n; } }
  function parallaxe(el) { var c = [0, 0], x = [0, 0]; el.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var r = el.getBoundingClientRect(); c = [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; }, { passive: true }); el.addEventListener("pointerleave", function () { c = [0, 0]; }); return function (dt) { for (var i = 0; i < 2; i++) x[i] += (c[i] - x[i]) * (1 - Math.exp(-dt * 5)); return calme.matches ? [0, 0] : x; }; }
  var Y0 = 1.02;

  /* ------------------------------------------------ Galerie : toutes les affiches, de gauche à droite */
  window.Galerie3D = function (sec, ids, href, surFocus) {
    var cv = sec.querySelector("canvas"), A = Affiches(cv); if (!A) return null; var N = ids.length, f = new Ressort((N - 1) / 2 - 3, 7.5), zoom = new Ressort(0, 6), par = parallaxe(sec), liens = [], act = -1, tire = null, bouge = false, plis = ids.map(function () { return new Ressort(0, 12); }), surv = -1; f.but = Math.round((N - 1) / 2);
    if (calme.matches) f.x = f.but;
    ids.forEach(function (id, i) { A.texture(id); var a = document.createElement("a"); a.className = "g3-lien"; a.href = href(id); a.draggable = false; a.setAttribute("aria-label", P27U.C[id].name + ", " + P27U.C[id].party); a.addEventListener("focus", function () { if (!tire && a.matches(":focus-visible")) f.but = i; }); a.addEventListener("pointerenter", function () { surv = i; }); a.addEventListener("pointerleave", function () { if (surv === i) surv = -1; });
      a.addEventListener("click", function (e) { if (bouge) { e.preventDefault(); return; } if (e.metaKey || e.ctrlKey || e.shiftKey) return; if (Math.abs(f.but - i) > 0.5) { e.preventDefault(); f.but = i; return; } if (calme.matches) return; e.preventDefault(); zoom.but = 1; try { sessionStorage.setItem("p27-affiche", id); } catch (x) { /* */ } setTimeout(function () { location.href = a.href; }, 330); }); sec.appendChild(a); liens.push(a); });
    window.addEventListener("pageshow", function () { zoom.but = 0; zoom.x = 0; });
    var ech = 1, dim = [1, 1]; function taille() { dim = A.taille(); } taille(); window.addEventListener("resize", taille);
    sec.addEventListener("pointerdown", function (e) { if (e.button || e.target.closest("button, .g3-ouvre")) return; tire = { x: e.clientX, f: f.x, h: [[e.timeStamp, e.clientX]], id: e.pointerId }; bouge = false; });
    window.addEventListener("pointermove", function (e) { if (!tire || e.pointerId !== tire.id) return; var dx = e.clientX - tire.x; if (!bouge && Math.abs(dx) < 8) return; if (!bouge) { bouge = true; tire.x = e.clientX; tire.f = f.x; dx = 0; sec.classList.add("tire"); } var c = tire.f - dx / ech; if (c < 0) c = c / (1 - c * 0.9) * 0.55; if (c > N - 1) { var o = c - N + 1; c = N - 1 + o / (1 + o * 0.9) * 0.55; } f.x = f.but = c; f.v = 0; tire.h.push([e.timeStamp, e.clientX]); if (tire.h.length > 6) tire.h.shift(); });
    function lache(e) { if (!tire || e.pointerId !== tire.id) return; var h = tire.h, a = h[0], b = h[h.length - 1], v = b[0] > a[0] && e.timeStamp - b[0] < 80 ? -(b[1] - a[1]) / (b[0] - a[0]) * 1000 / ech : 0; tire = null; sec.classList.remove("tire"); if (!bouge) return; f.v = v; f.but = borne(Math.round(f.x + v * 0.22), 0, N - 1); setTimeout(function () { bouge = false; }, 0); }
    window.addEventListener("pointerup", lache); window.addEventListener("pointercancel", lache); sec.addEventListener("dragstart", function (e) { e.preventDefault(); });
    var roue = 0; sec.addEventListener("wheel", function (e) { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); f.but = borne(f.but + e.deltaX / ech * 1.1, 0, N - 1); clearTimeout(roue); roue = setTimeout(function () { f.but = Math.round(f.but); }, 110); }, { passive: false });
    sec.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); f.but = borne(Math.round(f.but) + (e.key === "ArrowLeft" ? -1 : 1), 0, N - 1); } });
    boucle(sec, function (dt, t) {
      var L = dim[0], H = dim[1], et = L < 700, hp = Math.min(H * (et ? 0.58 : 0.565), L * (et ? 0.80 : 0.34)), x = f.pas(dt), z = zoom.pas(dt), p = par(dt), feu = [], B = [], cam = A.camera([0, Y0, 0.5], L / 2, H * (et ? 0.47 : 0.515), hp * (1 + z * 0.55), [p[0] * 0.22, p[1] * -0.08 + 0], 1.32); ech = hp * 1.12;
      ids.forEach(function (id, i) {
        var k = i - x, a = Math.abs(k), li = liens[i]; if (a > (et ? 2.6 : 4.6)) { li.style.visibility = "hidden"; return; } var g = Math.exp(-k * k * 2.6), s = k < 0 ? -1 : 1, m = Math.min(a, 1), px = k * 1.0 + s * 0.20 * m, pz = 0.5 * g - Math.max(0, a - 0.6) * 0.42, ry = -s * 0.42 * lisse(a) + f.v * -0.02, pl = plis[i]; pl.but = i === surv && a < 0.5 ? 0.34 : 0.10 * g; pl.pas(dt);
        panneau(B, px, Y0, pz, ry); feu.push({ id: id, p: [px, Y0, pz], r: [0, ry, 0], pli: Math.max(0, pl.x), vent: 0.12 + Math.min(1.2, Math.abs(f.v) * 0.25), ph: i * 1.7 });
        var c = Math.cos(ry) * 0.375, q = A.projette(cam, px - c, Y0 + 0.5, pz + Math.sin(ry) * 0.375), r = A.projette(cam, px + c, Y0 - 0.5, pz - Math.sin(ry) * 0.375); li.style.visibility = ""; li.style.zIndex = 20 - Math.round(a * 2); li.style.transform = "translate(" + q[0].toFixed(1) + "px," + q[1].toFixed(1) + "px)"; li.style.width = Math.max(1, r[0] - q[0]).toFixed(1) + "px"; li.style.height = (r[1] - q[1]).toFixed(1) + "px";
      });
      A.rend({ cam: cam, feuilles: feu, blocs: B, t: calme.matches ? 0 : t, vise: [0, 0.9, 0.2], force: 1.12 });
      var n = borne(Math.round(f.but), 0, N - 1); if (n !== act) { act = n; liens.forEach(function (l, i) { l.classList.toggle("actif", i === n); }); surFocus(ids[n], n); }
    });
    sec.classList.add("pret");
    return { va: function (d) { f.but = borne(Math.round(f.but) + d, 0, N - 1); } };
  };

  /* ------------------------------------------------ Page d'un candidat : son affiche et le ruban de ses sondages */
  function serie(id) {
    var j = function (d) { return Date.parse(d) / 864e5; }, P = P27.series.filter(function (s) { return s[2][id] != null; }).map(function (s) { return [j(s[1]), s[2][id]]; }).sort(function (a, b) { return a[0] - b[0]; }); if (P.length < 4) return null;
    var v = [], a = P[0][0], b = P[P.length - 1][0]; for (var i = 0; i <= 60; i++) { var t = mix(a, b, i / 60), w = 0, s = 0; P.forEach(function (p) { var g = Math.exp(-Math.pow((p[0] - t) / 9, 2)) + 1e-5 / (1 + Math.abs(p[0] - t)); w += g; s += g * p[1]; }); v.push(s / w); }
    var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), e = Math.max(mx - mn, 4), mi = (mn + mx) / 2; return function (u) { u = borne(u, 0, 1) * 60; var i = Math.min(59, Math.floor(u)), k = u - i; k = k * k * (3 - 2 * k); return (mix(v[i], v[i + 1], k) - mi) / e; };
  }
  window.Affiche3D = function (sec, id) {
    var cv = sec.querySelector("canvas"), A = Affiches(cv); if (!A) return null; var par = parallaxe(sec), vient = false; try { vient = sessionStorage.getItem("p27-affiche") === id; sessionStorage.removeItem("p27-affiche"); } catch (e) { /* */ }
    var ent = new Ressort(0, vient ? 5.5 : 4.2), pli = new Ressort(0.6, 5), dim = [1, 1], se = serie(id), coul = lin(P27U.C[id].color).map(function (c) { return c * 0.92 + 0.012; }); ent.but = 1; pli.but = 0.12; function taille() { dim = A.taille(); } taille(); window.addEventListener("resize", taille); A.texture(id); sec.addEventListener("pointerdown", function () { pli.but = 0.42; }); window.addEventListener("pointerup", function () { pli.but = 0.12; });
    boucle(sec, function (dt, t) {
      var L = dim[0], H = dim[1], et = L < 860, e = ent.pas(A.texture(id).ok ? dt : 0), p = par(dt), hp = et ? Math.min(L * 0.74, H * 0.40) : Math.min(H * 0.70, L * 0.40), T = calme.matches ? 0 : t, B = [], ry = mix(vient ? 0 : -1.1, et ? -0.16 : -0.30, e) + p[0] * 0.20, cam = A.camera([0, Y0, 0], et ? L * 0.5 : L * mix(vient ? 0.5 : 0.72, 0.735, e), et ? H * 0.275 : H * 0.485, hp * mix(vient ? 1.35 : 0.92, 1, e), [p[0] * 0.10, p[1] * -0.06], 1.24), X0 = et ? -1.15 : -3.3, X1 = et ? 1.15 : 1.75;
      panneau(B, 0, Y0, 0, ry);
      A.rend({ cam: cam, t: T, vise: [0, 0.95, 0], force: 1.15 * lisse(e * 1.6), blocs: B, feuilles: [{ id: id, p: [0, Y0, 0], r: [0, ry, 0], pli: Math.max(0, pli.pas(dt)), vent: 0.22 }], ruban: se ? { coul: coul, large: et ? 0.20 : 0.28, pts: function (u) { var x = mix(X0, X1, u), k = u / Math.max(0.02, lisse(e * 1.15)); return [mix(X0, x, 1), Y0 + 0.10 + se(Math.min(1, u)) * (et ? 0.75 : 0.95) + 0.018 * Math.sin(u * 9 - T * 1.1), -0.62 - 0.16 * Math.sin(u * 5.2 + 0.6) + 0.02 * Math.sin(u * 11 - T * 1.4), 0.35 + 0.55 * Math.sin(u * 7.3 + 0.8) + 0.10 * Math.sin(u * 13 - T * 1.2) + (k > 1 ? (k - 1) * 0.6 : 0)]; } } : null });
    });
    sec.classList.add("pret"); return true;
  };
  window.P27S = { panneau: panneau, Ressort: Ressort, boucle: boucle, parallaxe: parallaxe, mix: mix, borne: borne, lisse: lisse, lin: lin, Y0: Y0, calme: calme };
})();

/* ------------------------------------------------ Montage dans les pages existantes */
(function () {
  "use strict";
  if (!window.WebGL2RenderingContext) return;
  var gardes = {};
  function noeud(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
  function essaie(sec, f) { try { var r = f(); if (!r) { sec.remove(); return null; } document.body.classList.add("a3d"); return r; } catch (e) { if (window.console) console.warn("3d", e.message); sec.remove(); return null; } }
  window.P27Monte = {
    galerie: function (page) {
      var U = P27U, C = U.C, ids = U.MAIN.slice().reverse(), sec = gardes.g, api = gardes.ga;
      if (!sec) {
        sec = noeud('<section class="s3 g3" aria-label="Les candidats, de gauche à droite"><canvas aria-hidden="true"></canvas><div class="g3-tete"><h1>Les candidats</h1><p><a href="/sondages-presidentielle-2027">Le dernier sondage →</a></p></div><div class="g3-axe" aria-hidden="true"><span>Gauche</span><span>Droite</span></div><div class="g3-pied"><button class="g3-fl" type="button" data-d="-1" aria-label="Candidat précédent">←</button><a class="s3-btn g3-ouvre" href="#">Ouvrir sa page</a><button class="g3-fl" type="button" data-d="1" aria-label="Candidat suivant">→</button></div></section>');
        page.insertBefore(sec, page.firstChild); var o = sec.querySelector(".g3-ouvre"), b = sec.querySelectorAll(".g3-fl");
        api = essaie(sec, function () { return Galerie3D(sec, ids, function (id) { return P27P.candURL(id); }, function (id, n) { o.href = P27P.candURL(id); o.textContent = "Page de " + C[id].name; b[0].disabled = n === 0; b[1].disabled = n === ids.length - 1; }); });
        if (!api) return; [].forEach.call(b, function (x) { x.addEventListener("click", function () { api.va(+x.getAttribute("data-d")); }); }); gardes.g = sec; gardes.ga = api;
      } else page.insertBefore(sec, page.firstChild);
      [".section-label", ":scope > h1", ":scope > .seo-lead", ".timeline", ".tl-hint"].forEach(function (s) { var e = page.querySelector(s); if (e) e.remove(); });
    },
    candidat: function (page, id) {
      var c = P27U.C[id], lead = page.querySelector(".seo-lead"), pct = page.querySelector(".fiche-poll b"), sec = gardes.c;
      if (!sec) {
        sec = noeud('<section class="s3 c3"><canvas aria-hidden="true"></canvas><div class="c3-txt"><a class="back-link" href="/candidats.html">← Tous les candidats</a><h1 class="seo-h1">' + P27U.esc(c.name) + '<small> Sondages, programme et pronostic</small></h1>' + (pct ? '<p class="c3-pct"><b class="num">' + pct.textContent + "</b><span>au premier tour, dans le dernier sondage publié</span></p>" : "") + (lead ? '<p class="seo-lead">' + lead.innerHTML + "</p>" : "") + '</div><p class="c3-note">Le ruban suit ses intentions de vote depuis juillet.</p></section>');
        page.insertBefore(sec, page.firstChild); if (!essaie(sec, function () { return Affiche3D(sec, id); })) return; gardes.c = sec;
      } else page.insertBefore(sec, page.firstChild);
      if (!P27.series.some(function (s) { return s[2][id] != null; })) { var n = sec.querySelector(".c3-note"); if (n) n.remove(); }
      [":scope > .back-link", ":scope > .section-label", ":scope > .seo-h1", ":scope > .seo-lead"].forEach(function (s) { var e = page.querySelector(s); if (e) e.remove(); });
    }
  };
})();

/* ------------------------------------------------ Résultats : dépouillement, tirage, portrait en porcelaine */
(function () {
  "use strict";
  if (!window.WebGL2RenderingContext || !window.P27S) return;
  var S = P27S, mix = S.mix, lisse = S.lisse, borne = S.borne, Ressort = S.Ressort, Y0 = S.Y0;
  function hz(i) { var x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }

  /* Deux affiches, deux piles qui montent ; à la fin l'affiche du vainqueur s'avance et les bulletins s'envolent */
  window.Depouille3D = function (sec) {
    var A = Affiches(sec.querySelector("canvas")); if (!A) return null; var vide = sec.querySelector(".r3-vide"), par = S.parallaxe(sec), ids = [], coul = [], v = new Ressort(50, 13), niv = new Ressort(0, 1.5), e = new Ressort(0, 4.2), ent = new Ressort(0, 3.6), gagne = 0, fini = false, tf = -1, dim = [1, 1], quand = 0;
    function taille() { dim = A.taille(); } taille(); new ResizeObserver(taille).observe(sec); var FL = [0.93, 0.94, 0.97], envol = [[0.05, 0.10, 0.52], FL, [0.50, 0.02, 0.05]];
    S.boucle(sec, function (dt, t) {
      if (!ids.length) return; var L = dim[0], H = dim[1], et = L < 760, aire = vide.offsetHeight, T = S.calme.matches ? 0 : t, p = par(dt), k = e.pas(dt), g = lisse(k), n0 = niv.pas(dt), va = v.pas(dt), en = ent.pas(dt), B = [], feu = [], hp = Math.min(aire * 0.555, L / (et ? 2.25 : 4.1)), cam = A.camera([0, Y0, 0], L / 2, aire * 0.955 - Y0 * hp, hp * mix(0.9, 1, en), [p[0] * 0.22, p[1] * -0.08], 1.42), HM = et ? 0.92 : 1.85, ep = HM / 220; quand += dt;
      [-1, 1].forEach(function (s, i) {
        var w = gagne === s, l = gagne === -s, x = s * (et ? 0.57 : 1.30), z = et ? -0.12 : 0, ry = -s * (et ? 0.12 : 0.24); x += s * (1 - en) * 0.9; if (w) { x = mix(x, 0, g); z = mix(z, 0.42, g); ry = mix(ry, 0, g); } if (l) { x = mix(x, s * (et ? 0.74 : 1.66), g); z = mix(z, -1.25, g); ry = mix(ry, -s * 0.34, g); }
        S.panneau(B, x, Y0, z, ry); feu.push({ id: ids[i], p: [x, Y0, z], r: [0, ry, 0], pli: 0.08 + (w ? 0.10 * g : 0), vent: 0.15 + (w ? g * 0.35 : 0), ph: i * 2, ecl: l ? mix(1, 0.42, g) : 1 });
        var bx = s * (et ? 0.57 : 0.47), bz = et ? 0.62 : 0.20; if (w) { bx = mix(bx, s * (et ? 0.66 : 0.86), g); bz = mix(bz, et ? 0.70 : 0.40, g); } if (l) { bx = mix(bx, s * (et ? 0.66 : 1.00), g); bz = mix(bz, et ? 0.30 : -0.55, g); }
        var pc = i ? 100 - va : va, nb = Math.round(n0 * pc * 2.2), c = coul[i], y = 0; for (var q = 0; q < nb; q++) { var h = hz(q + i * 500), h2 = hz(q * 3.1 + i * 77), f = 0.80 + 0.34 * h; B.push(bx + (h - 0.5) * 0.030, y + ep / 2, bz + (h2 - 0.5) * 0.030, 0.165, ep * 0.40, 0.115, s * -0.10 + (h2 - 0.5) * 0.16, 0, c[0] * f + 0.004, c[1] * f + 0.004, c[2] * f + 0.004, 0); y += ep; }
        if (!fini && n0 > 0.02 && !S.calme.matches) for (q = 0; q < 26; q++) { var u = (quand * 0.85 + q / 26 + i * 0.019) % 1, m = et ? Math.pow(u, 7) : lisse(u), fx = Math.sin(q * 7 + u * 9) * 0.10 * (1 - u), yy = mix(2.75, y + 0.02, u * u * 0.55 + u * 0.45); B.push(mix(s * 0.05 + (hz(q) - 0.5) * (et ? 0.10 : 0.35), bx, m) + fx, yy, mix(0.1, bz, m) + (hz(q + 9) - 0.5) * 0.2 * (1 - u), 0.165 * 0.9, 0.0022, 0.115 * 0.9, hz(q) * 6 + u * 3, (1 - m) * Math.sin(u * 11 + q) * 1.2, c[0], c[1], c[2], 0); }
      });
      if (fini && gagne && !S.calme.matches) { if (tf < 0) tf = 0; tf += dt; for (var q = 0; q < 170; q++) { var a = hz(q) * 6.283, r = 0.5 + hz(q + 200) * 1.5, vy = 2.3 + hz(q + 400) * 2.1, tt = Math.max(0, tf - 0.25 - hz(q + 60) * 0.35), fr = (1 - Math.exp(-tt * 1.3)) / 1.3, x = Math.cos(a) * r * fr * 1.6 + Math.sin(tt * 3 + q) * 0.05, z = Math.sin(a) * r * fr * 0.55 - 0.55, y = 0.7 + (vy + 1.0) * fr - 0.95 * tt; if (!tt) continue; var pose = y <= 0.004, rot = pose ? 0 : Math.sin(tt * (3 + hz(q + 7) * 4) + q) * 1.5, c = envol[q % 3]; if (pose) y = 0.004 + (q % 9) * 0.0006; B.push(x, y, z, 0.085, 0.0018, 0.06, a + (pose ? 0 : tt * 1.4), rot, c[0], c[1], c[2], 0); } }
      A.rend({ cam: cam, t: T, feuilles: feu, blocs: B, vise: [0, mix(0.85, 0.98, g), mix(0.1, 0.42, g)], force: 1.12 * lisse(en * 1.8), cone: 0.52 });
    });
    return {
      nouveau: function (a, b) { ids = [a, b]; coul = ids.map(function (i) { A.texture(i); return S.lin(P27U.C[i].color); }); v.x = v.but = 50; v.v = 0; niv.x = 0; niv.v = 0; niv.but = 1; e.x = e.but = 0; e.v = 0; ent.x = 0; ent.v = 0; ent.but = 1; gagne = 0; fini = false; tf = -1; },
      score: function (x) { v.but = x; }, fin: function (id) { fini = true; niv.w = 9; if (id) { gagne = id === ids[0] ? -1 : 1; e.but = 1; } }
    };
  };

  /* Tirage du jeu : un panneau à deux faces tourne, ralentit et s'arrête sur le candidat le plus proche */
  window.Tirage3D = function (slot, ids, cible) {
    var A = Affiches(slot.querySelector("canvas")); if (!A) return false; var suite = ids.slice(0, 13).sort(function (a, b) { return hz(a.length * 7 + a.charCodeAt(1)) - hz(b.length * 7 + b.charCodeAt(1)); }), N = 20, t0 = 0, dim, po = new Ressort(0, 9); suite.concat(cible).forEach(function (i) { A.texture(i); }); function taille() { dim = A.taille(); } taille(); new ResizeObserver(taille).observe(slot);
    S.boucle(slot, function (dt, t) {
      if (!t0) t0 = t; var u = borne((t - t0) / 2.75, 0, 1), th = N * Math.PI * (1 - Math.pow(1 - u, 2.6)), k = Math.floor(th / Math.PI + 0.5), ry = th - k * Math.PI, B = [], hp = Math.min(dim[1] * 0.64, dim[0] * 0.9), id = k >= N ? cible : suite[k % suite.length]; if (u >= 1) po.but = 1; po.pas(dt);
      S.panneau(B, 0, Y0, 0, ry); A.rend({ cam: A.camera([0, Y0, 0], dim[0] / 2, dim[1] * 0.46, hp * (1 + po.x * 0.12), [0, 0], 1.3), t: t, blocs: B, vise: [0, 0.95, 0], force: 1.12, feuilles: [{ id: id, p: [Math.sin(ry) * 0.004, Y0, Math.cos(ry) * 0.004], r: [0, ry, 0], pli: 0.10 * po.x, vent: 0.1 + (1 - u) * 0.5 }] });
    });
    return true;
  };

  /* Le portrait du penseur dans une plaque de porcelaine : elle est blanche, puis la lumière passe derrière */
  window.Litho3D = function (boite, zone, src) {
    var cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { antialias: true, alpha: true }); if (!gl) return false;
    var V = '#version 300 es\nprecision highp float;uniform mat4 uVP;uniform vec4 uP;uniform vec2 uR;out vec2 vU;out vec3 vP,vX,vY,vN;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vU=q*.5+.5;float c=cos(uR.x),s=sin(uR.x),d=cos(uR.y),e=sin(uR.y);vX=vec3(c,0.,-s);vY=vec3(s*e,d,c*e);vN=cross(vX,vY);vP=uP.xyz+(vX*q.x*.8+vY*q.y)*uP.w;gl_Position=uVP*vec4(vP,1.);}';
    var F = '#version 300 es\nprecision highp float;in vec2 vU;in vec3 vP,vX,vY,vN;uniform sampler2D uI;uniform vec3 uL,uO;uniform float uA;out vec4 o;\n\
  float lum(vec2 u){vec2 g=vec2((u.x-.5)*.8+.5,1.-u.y);float a=0.;for(int i=0;i<9;i++){vec2 d=vec2(i%3-1,i/3-1)*.0042;a+=textureLod(uI,g+d,0.).r;}return a/9.;}\n\
  float bord(vec2 u){vec2 q=abs(u-.5)*vec2(1.6,2.)-vec2(.8,1.)+.07;return length(max(q,0.))+min(max(q.x,q.y),0.)-.07;}\n\
  float haut(vec2 u){float b=bord(u),c=smoothstep(-.085,-.10,b);return mix(1.,.15+.75*(1.-lum(u)),c)-smoothstep(-.03,0.,b)*.5;}\n\
  void main(){float b=bord(vU);if(b>0.)discard;float e=.0032,h=haut(vU),hx=haut(vU+vec2(e,0.))-haut(vU-vec2(e,0.)),hy=haut(vU+vec2(0.,e))-haut(vU-vec2(0.,e));vec3 n=normalize(vN-vX*hx*2.1-vY*hy*2.1);\n\
    vec3 l=uL-vP;float d2=dot(l,l);l=normalize(l);vec3 v=normalize(uO-vP);float nl=max(dot(n,l),0.);vec3 al=vec3(.80,.81,.86);\n\
    vec3 c=al*(vec3(.030,.036,.075)+vec3(.62,.70,1.)*nl*.62*mix(1.,.10,uA)*8./(4.+d2));vec3 r=reflect(-v,n);c+=vec3(.75,.82,1.)*pow(max(dot(r,l),0.),46.)*.16;c+=vec3(.5,.6,1.)*pow(1.-max(dot(n,v),0.),4.)*.14;\n\
    float ep=mix(.35,2.7,pow(clamp(h,0.,1.),1.15));vec2 p=vU-vec2(.5)-vec2(uL.x-vP.x,uL.y-vP.y)*.06;float foyer=exp(-dot(p,p)*1.5);vec3 tr=vec3(exp(-ep*1.25),exp(-ep*1.62),exp(-ep*2.35))*vec3(2.5,1.62,.86)*foyer;c=mix(c,c*.6,uA)+tr*uA*1.05;\n\
    c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;float a=smoothstep(0.,-fwidth(b)*1.5,b);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))+g/255.,1.)*a;}';
    var pr = gl.createProgram(), mal = false; [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) mal = true; gl.attachShader(pr, s); }); if (mal) return false; gl.linkProgram(pr);
    var u = {}, x = gl.createTexture(), im = new Image(), ok = false, a = new Ressort(0, 2.4), l = [new Ressort(-1.2, 6), new Ressort(0.5, 6)], pt = null, deb = 0; ["uVP", "uP", "uR", "uI", "uL", "uO", "uA"].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
    im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ok = true; }; im.src = src;
    boite.textContent = ""; boite.classList.add("l3"); boite.appendChild(cv); var D = 11, hy = Math.tan(0.21) * D, W, H;
    function taille() { var d = Math.min(devicePixelRatio || 1, 2); W = boite.clientWidth; H = boite.clientHeight; cv.width = W * d; cv.height = H * d; } taille(); new ResizeObserver(taille).observe(boite);
    zone.addEventListener("pointermove", function (e) { var r = boite.getBoundingClientRect(); pt = [borne((e.clientX - r.left - r.width / 2) / r.width * 2, -1.6, 1.6), borne(-(e.clientY - r.top - r.height / 2) / r.height * 2, -1.4, 1.4)]; }, { passive: true }); zone.addEventListener("pointerleave", function () { pt = null; });
    S.boucle(boite, function (dt, t) {
      if (!ok) return; if (!deb) deb = t; var asp = W / H, hx = hy * asp, k = Math.min(hy * 0.90, hx * 1.12); a.but = t - deb > 0.7 || S.calme.matches ? 1 : 0; l[0].but = pt ? pt[0] * k * 0.8 : S.calme.matches ? 0 : Math.sin(t * 0.6) * k * 0.4; l[1].but = pt ? pt[1] * k : 0.15 * k; var X = l[0].pas(dt), Y = l[1].pas(dt);
      var f = 1 / Math.tan(0.21), P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, -61 / 59, -1, 0, 0, -120 / 59 + D * 61 / 59, D]); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(pr); gl.uniformMatrix4fv(u.uVP, false, P); gl.uniform3f(u.uO, 0, 0, D); gl.uniform3f(u.uL, X, Y, 2.4); gl.uniform1i(u.uI, 0); gl.uniform4f(u.uP, 0, 0, 0, k); gl.uniform2f(u.uR, borne(X / k * 0.30, -0.34, 0.34), borne(-Y / k * 0.18, -0.22, 0.22)); gl.uniform1f(u.uA, a.pas(dt)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    return true;
  };

  var res = null; function noeud(h) { var d = document.createElement("div"); d.innerHTML = h; return d.firstElementChild; } function garde(f) { try { return f(); } catch (e) { if (window.console) console.warn("3d", e.message); return null; } }
  P27Monte.resultat = function (hote, a, b) {
    if (!res) { var sec = noeud('<section class="s3 r3"><canvas aria-hidden="true"></canvas><div class="r3-vide" aria-hidden="true"></div><div class="r3-txt"></div></section>'); hote.insertBefore(sec, hote.firstChild); var api = garde(function () { return Depouille3D(sec); }); if (!api) { sec.remove(); return null; } res = { s: sec, a: api }; sec.classList.add("pret"); window.P27Scene = api; }
    var x = res.s.querySelector(".r3-txt"), c = document.getElementById("count"), h = document.getElementById("hero"), ba = hote.querySelector(".shared-banner"); x.textContent = ""; hote.insertBefore(res.s, ba ? ba.nextSibling : hote.firstChild); x.appendChild(c); x.appendChild(h); hote.classList.add("avec3d"); res.a.nouveau(a, b); return res.a;
  };
  P27Monte.tirage = function (slot, ids, cible) { slot.classList.add("t3"); slot.innerHTML = '<canvas aria-hidden="true"></canvas>'; var ok = garde(function () { return Tirage3D(slot, ids, cible); }), sec = slot.closest(".calc-screen"); if (!ok) { slot.classList.remove("t3"); return false; } if (sec) sec.classList.add("s3", "pret"); return true; };
  P27Monte.penseur = function (boite, k) { if (!boite || !boite.querySelector("img")) return; var src = boite.querySelector("img").getAttribute("src"), av = boite.innerHTML; if (!garde(function () { return Litho3D(boite, boite.closest(".ph-head") || boite, src); })) { boite.classList.remove("l3"); boite.innerHTML = av; } };
})();
