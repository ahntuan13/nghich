// The ink painting (Ahn 31/12: thủy mặc hết, không dùng pixel nữa). The game goes on drawing its small canvases as before; the graphics
// card lays them on rice paper once a frame: what is darker than its surroundings becomes a wash, edges become brush lines, and strong
// colour stays as a thin pigment, so elements, robes and kings can still be told apart. One shader does the land, the people and beasts,
// the blows and (through MUC.pic) the pictures in the panels. Without WebGL2, or where it would run without a graphics card (many seconds a frame), the old picture is shown.
'use strict';
const MUC = (() => {
  const VS = `#version 300 es
  in vec2 a; out vec2 v; void main(){ v = a * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(a, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 v; out vec4 o;
  uniform sampler2D S, P, N, F; uniform vec2 view, psz, cam; uniform vec3 tint; uniform float mode;
  const vec3 LM = vec3(.3, .59, .11), INKC = vec3(.095, .1, .125);
  float lum(vec3 c){ return dot(c, LM); }
  float nz(vec2 p, float s){ return texture(N, p / (s * 64.)).r; }          // brush noise, one grain every s px of the land
  vec3 pigment(vec3 c, float keep){                                           // a thin mineral colour of the same hue; greens and browns go grey
    float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), ch = hi - lo; if (ch < .02) return vec3(1.);
    vec3 h = (c - lo) / ch; float leaf = h.g * (1. - h.b) * smoothstep(1., .5, h.r) + smoothstep(.5, .95, h.g) * h.r * (1. - h.b) * .55;
    vec3 m = mix(vec3(.62, .2, .15), vec3(1.), h); m = mix(m, vec3(lum(m)), .18);
    return mix(vec3(1.), m, clamp(smoothstep(.1, .62, ch) * (1. - .75 * leaf) * keep, 0., 1.)); }
  void main(){
    vec2 w = cam + v * view, px = 1. / view;                                 // w: where on the land, so the brush marks stay with it
    float n1 = nz(w, 5.), n2 = nz(w, 1.6), n3 = nz(w, 26.), grain = nz(w * 1.7, .9);
    vec3 paper = vec3(.935, .9, .815) * (1. - .055 * (n3 - .4) - .045 * (grain - .5));
    vec3 col = paper; float al = 1.;
    if (mode < .5) {
      vec2 uv = v + (vec2(nz(w, 3.), nz(w + 91., 3.)) - .5) * 2.2 * px;       // the hand is never quite straight
      vec3 c = texture(S, uv).rgb * .28, far = vec3(0.);
      for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; vec2 d = vec2(cos(a), sin(a)); c += texture(S, uv + d * px * .95).rgb * .12; far += texture(S, uv + d.yx * px * 3.2).rgb / 6.; }
      vec3 mean = (textureLod(S, uv + px * 9., 5.).rgb + textureLod(S, uv - px * 9., 5.).rgb) * .5;
      float L = lum(c), Lf = lum(far), Lm = lum(mean) * .75 + .07, r = L / Lm;
      float water = smoothstep(.1, .22, c.b - c.r) * smoothstep(.02, .1, c.b - c.g) ;
      float d = 0., q = n1 - .5;
      d = 1. - (1. - d) * (1. - smoothstep(1.02, .82, r + q * .3) * .17 * (.5 + n1));
      d = 1. - (1. - d) * (1. - smoothstep(.72, .52, r + q * .22) * .4 * (.55 + .9 * n1));
      d = 1. - (1. - d) * (1. - smoothstep(.42, .24, r + q * .14) * .52 * (.6 + .7 * n1));
      float line = smoothstep(.1, .34, (Lf - L) / (Lf + .1) + (n2 - .5) * .1);
      d = 1. - (1. - d) * (1. - line * .85 * (.55 + .6 * n2));
      d *= 1. - .6 * water; d *= .8 + .25 * n3;
      col = paper * mix(vec3(1.), pigment(c, .14 + .6 * smoothstep(.05, .3, distance(c / (L + .05), mean / (lum(mean) + .05)))), 1. - water);
      col = mix(col, paper * vec3(.6, .72, .77), water * (.42 + .5 * (n1 - .3) + .22 * (1. - r)));
      col = mix(col, INKC, clamp(d, 0., .93));
      vec3 hot = max(c - vec3(.8), 0.); col = mix(col, paper * 1.05, clamp(lum(hot) * 3., 0., .8));
    }
    // people, beasts, or one picture: paper laid under them, drawn darker than the land
    { vec2 pp = 1. / psz, uv = v + (vec2(nz(w, 2.4), nz(w + 47., 2.4)) - .5) * (mode < .5 ? 1.1 : .7) * pp;
      vec4 c = texture(P, uv) * .3; vec4 far = vec4(0.); float a0 = c.a / .3, a1 = a0;
      for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; vec2 d = vec2(cos(a), sin(a)); vec4 s = texture(P, uv + d * pp * .8); c += s * .11666; a0 = min(a0, s.a); a1 = max(a1, s.a); far += texture(P, uv + d.yx * pp * 2.3) / 6.; }
      float A = max(c.a, far.a);
      if (A > .02) {
        vec3 k = c.rgb / max(c.a, .02), kf = far.rgb / max(far.a, .02); float L = lum(k), Lf = lum(kf), q = n1 - .5, edge = smoothstep(.15, .5, a1 - a0), in0 = mix(c.a, smoothstep(.36, .62, c.a), edge);
        float d = smoothstep(.86, .66, L + q * .14) * .1;
        d = 1. - (1. - d) * (1. - smoothstep(.64, .46, L + q * .12) * .24 * (.55 + .9 * n1));
        d = 1. - (1. - d) * (1. - smoothstep(.42, .26, L + q * .1) * .4 * (.6 + .8 * n1));
        d = 1. - (1. - d) * (1. - smoothstep(.17, .1, L) * .82);
        d = 1. - (1. - d) * (1. - smoothstep(.12, .34, (Lf - L) / (Lf + .12)) * smoothstep(.75, .98, far.a) * .7 * (.6 + .5 * n2));
        float rim = smoothstep(.42, .1, abs(c.a - .52) - .1 * (n1 - .3)) * smoothstep(.18, .34, n2) * edge;
        vec3 body = mix(paper * 1.045 * mix(vec3(1.), pigment(k, 1.), .85), INKC, clamp(d, 0., .95));
        float a = in0; vec3 res = mix(col, body, a); res = mix(res, INKC, rim * .86); col = res; al = max(a, rim * .86);
      } else al = 0.; }
    if (mode > .5) { o = vec4(col * al, al); return; }
    // blows, spells, rain: light in the old picture, here a loaded brush in the colour of the element, thin at the rim, dry inside
    { vec2 uv = v + (vec2(nz(w, 2.), nz(w + 33., 2.)) - .5) * 2.4 * px; vec4 c = texture(F, uv) * .3, far = vec4(0.);
      for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; vec2 d = vec2(cos(a), sin(a)); c += texture(F, uv + d * px * .8) * .11666; far += texture(F, uv + d.yx * px * 3.) / 6.; }
      float a = max(c.a, max(c.r, max(c.g, c.b)));
      if (a > .015) { vec3 h = far.rgb + c.rgb * .6; float hi = max(h.r, max(h.g, h.b)), lo = min(h.r, min(h.g, h.b)), ch = (hi - lo) / max(hi, .02); h = hi > .02 ? h / hi : vec3(0.);
        vec3 ink = mix(vec3(.16, .17, .2), pow(clamp((h - (1. - ch)) / max(ch, .05), 0., 1.) * .72 + .1, vec3(1.15)), smoothstep(.1, .42, ch)); ink.g *= 1. - .3 * smoothstep(.55, .95, h.r) * smoothstep(.5, .95, h.g) * (1. - h.b); ink = mix(ink, vec3(lum(ink) * .8), .3) * mix(1., clamp(max(c.r, max(c.g, c.b)) / max(c.a, .05) + .15, .45, 1.), smoothstep(.3, .7, c.a));   // white light turns to grey ink, coloured light to its pigment
        float edge = clamp(abs(a - max(far.a, max(far.r, max(far.g, far.b)))) * 1.6, 0., 1.), dark = 1. - lum(c.rgb / max(c.a, .05));
        float k = smoothstep(.04, .75, a) * (.5 + .34 * clamp(dark, 0., 1.)) * (.6 + .75 * n1) + edge * .5 * (.5 + n2);
        col = mix(col, ink, clamp(k, 0., .92)); } }
    vec2 e = abs(v - .5) * 2.; col = mix(col, paper, .5 * smoothstep(.72, 1.25, length(e * vec2(.95, .9)) + .12 * (n3 - .5)));  // the edges of the sheet run out into mist
    vec3 t = mix(vec3(1.), tint, .72); col *= t;                              // dusk and night tone the paper
    o = vec4(col, 1.); }`;
  const mkNoise = () => { // four octaves of value noise in one tile that repeats
    const n = 256, d = new Uint8Array(n * n), R = [4, 2, 1].map(s => Array.from({ length: (n / s) ** 2 }, (_, i) => hash(i, s * 977) * 2));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; [4, 2, 1].forEach((s, k) => { const m = n / s, X = x / s, Y = y / s, i = X | 0, j = Y | 0, u = X - i, w = Y - j, at = (a, b) => R[k][(b % m) * m + a % m]; v += [.6, .28, .12][k] * ((at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w); }); d[y * n + x] = Math.max(0, Math.min(255, (v - .5) * 1.5 * 255 + 128)); }
    return d; };
  function make(cv, keep) {
    const gl = cv.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: keep, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error('ink: ' + gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = {}; for (const k of ['S', 'P', 'N', 'F', 'view', 'psz', 'cam', 'tint', 'mode']) u[k] = gl.getUniformLocation(pr, k);
    const tex = (i, wrap, min) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [p, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, p, v); };
    tex(0, gl.CLAMP_TO_EDGE, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.generateMipmap(gl.TEXTURE_2D);
    tex(1, gl.CLAMP_TO_EDGE, gl.LINEAR); tex(3, gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    tex(2, gl.REPEAT, gl.LINEAR); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, mkNoise()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.uniform1i(u.S, 0); gl.uniform1i(u.P, 1); gl.uniform1i(u.N, 2); gl.uniform1i(u.F, 3);
    return { gl, u, load(i, src) { gl.activeTexture(gl.TEXTURE0 + i); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i > 0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (!i) gl.generateMipmap(gl.TEXTURE_2D); } };
  }
  let main = null, small = null, cv = null; const pics = new WeakMap();
  const I = { on: false,
    init(before) { try { cv = document.createElement('canvas'); cv.id = 'inkCv'; main = make(cv, false); if (!main) return; before.parentNode.insertBefore(cv, before); I.cv = cv; I.on = true; addEventListener('load', inkPage);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); I.on = false; cv.hidden = true; }); cv.addEventListener('webglcontextrestored', () => { main = make(cv, false); I.on = !!main; cv.hidden = !main; }); } catch (e) { console.error(e); I.on = false; } },
    // scene: the frame's ImageData; ppl: the people canvas; fx: the canvas of blows and lights
    draw(scene, ppl, fx, cx, cy, tint, lite) {
      const { gl, u } = main, W = Math.min(lite ? 960 : 1600, Math.max(640, Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)))), H = Math.round(W * scene.height / scene.width); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      main.load(0, scene); main.load(1, ppl); main.load(3, fx); gl.viewport(0, 0, W, H);
      gl.uniform2f(u.view, scene.width, scene.height); gl.uniform2f(u.psz, ppl.width, ppl.height); gl.uniform2f(u.cam, cx, cy); gl.uniform3f(u.tint, ...tint); gl.uniform1f(u.mode, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    // one picture as a brush drawing k times its size. pic: a figure or a thing cut out, kept; a picture already drawn is given back as it is.
    // land: a full picture of a place, painted like the land; the caller keeps it
    pic(c, k = 2) { if (!I.on || !c || !c.width || c.inked) return c; let m = pics.get(c); if (!m && (m = brush(c, k, 0)) !== c) pics.set(c, m); return m; },
    land(c, k = 1) { return I.on ? brush(c, k, 1) : c; } };
  function brush(c, k, land) {
    try { if (!small || small.gl.isContextLost()) small = make(document.createElement('canvas'), true); if (!small) return c; const { gl, u } = small, w = c.naturalWidth || c.width, h = c.naturalHeight || c.height, W = Math.round(w * k), H = Math.round(h * k), none = document.createElement('canvas'); none.width = none.height = 1; gl.canvas.width = W; gl.canvas.height = H;
      if (land) small.load(0, c); small.load(1, land ? none : c); small.load(3, none); gl.viewport(0, 0, W, H); gl.uniform2f(u.view, w, h); gl.uniform2f(u.psz, land ? 1 : w, land ? 1 : h); gl.uniform2f(u.cam, 0, 0); gl.uniform3f(u.tint, 1, 1, 1); gl.uniform1f(u.mode, land ? 0 : 1); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const m = document.createElement('canvas'); m.width = W; m.height = H; m.getContext('2d').drawImage(gl.canvas, 0, 0); m.inked = true; return m; } catch (e) { console.error(e); return c; } }
  // the small pictures of the panels (items, weapons, robes, arts, faces) are painted by many hands: whoever puts one on the page or draws it anew gets it inked here
  const SKIP = '#scene,#ppl,#over,#inkCv,#pixiCv,#mini,#wmC,#crC,#amC,#stBg,#mBg,.live';
  function inkPage() {
    const one = c => { if (!I.on || c.matches(SKIP) || !c.width || c.width > 200 || c.height > 260 || c.inkW === c.width) return; const st = getComputedStyle(c); if (!c.style.width && !c.inkW && c.isConnected && (st.width === c.width + 'px')) { c.style.width = c.width + 'px'; c.style.height = c.height + 'px'; }
      const cp = document.createElement('canvas'); cp.width = c.width; cp.height = c.height; cp.getContext('2d').drawImage(c, 0, 0); const m = brush(cp, 3, 0); if (m === cp) return; c.width = c.inkW = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); };
    document.body.classList.toggle('ink', I.on);
    new MutationObserver(l => { const S = new Set(); for (const m of l) if (m.type === 'attributes') { if (m.target.nodeName === 'CANVAS') S.add(m.target); } else for (const n of m.addedNodes) if (n.nodeName === 'CANVAS') S.add(n); else if (n.querySelectorAll) n.querySelectorAll('canvas').forEach(c => S.add(c)); S.forEach(one); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['width'] });
    document.querySelectorAll('canvas').forEach(one);
  }
  return I;
})();
