// The ink painting (Ahn 31/12: thủy mặc hết, không dùng pixel nữa). The game goes on drawing its small canvases as before; the graphics
// card repaints them once a frame at the screen's own size: stepped edges become clean slanting ones, shading dots one smooth wash, with thin ink lines (Ahn 31/12: the first brush was too blurred). The colours
// stay full and clear (Ahn 31/12: the first, pale version was wrong). One shader does the land, the people and beasts,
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
  // the small picture made large with clean slanting edges in place of steps (xBR, level 2): where an edge runs through a dot, that corner takes the colour beyond it.
  // premultiplied textures (people) carry their alpha through, so outlines come out as clean as the inside
  float df(vec4 a, vec4 b){ vec4 d = abs(a - b); return dot(d, vec4(.6, 1.18, .22, 1.)); }
  vec4 crisp(sampler2D t, vec2 p, float aa){
    ivec2 sz = textureSize(t, 0), q = ivec2(floor(p * vec2(sz))); vec2 f = fract(p * vec2(sz));
    #define T(x, y) texelFetch(t, clamp(q + ivec2(x) * dx + ivec2(y) * dy, ivec2(0), sz - 1), 0)
    vec4 E = texelFetch(t, clamp(q, ivec2(0), sz - 1), 0), res = E; float top = 0.;
    for (int k = 0; k < 4; k++) {                                          // the four corners; dx, dy point to the one looked at
      ivec2 dx = k == 0 ? ivec2(1, 0) : k == 1 ? ivec2(0, 1) : k == 2 ? ivec2(-1, 0) : ivec2(0, -1), dy = ivec2(-dx.y, dx.x);
      vec4 F = T(1, 0), H = T(0, 1); if (df(E, F) < .02 && df(E, H) < .02) continue;
      vec4 I = T(1, 1), C = T(1, -1), G = T(-1, 1), B = T(0, -1), D = T(-1, 0), F4 = T(2, 0), H5 = T(0, 2), I4 = T(2, 1), I5 = T(1, 2);
      float e = df(E, C) + df(E, G) + df(I, F4) + df(I, H5) + 4. * df(H, F), i = df(H, D) + df(H, I5) + df(F, I4) + df(F, B) + 4. * df(E, I);
      if (e >= i) continue;
      vec2 u = vec2(dot(f - .5, vec2(dx)), dot(f - .5, vec2(dy))) + .5;
      float fg = df(F, G), hc = df(H, C), m = smoothstep(1.5 - aa, 1.5 + aa, u.x + u.y);
      if (2. * fg <= hc && df(E, G) > .02 && df(D, G) > .02) m = max(m, smoothstep(1. - aa, 1. + aa, u.y + .5 * u.x));
      if (fg >= 2. * hc && df(E, C) > .02 && df(B, C) > .02) m = max(m, smoothstep(1. - aa, 1. + aa, u.x + .5 * u.y));
      if (m > top) { top = m; res = mix(E, df(E, F) <= df(E, H) ? F : H, m); } }
    return res; }
  // the colour of the old picture laid on as mineral paint: as deep as it was, a little fuller in hue, pooling darker and paler with the wet
  vec3 paint(vec3 c, float pool){ c = pow(c, vec3(.97)); float l = lum(c); c = max(mix(vec3(l), c, 1.2), 0.); c = c * (1. - pool * .55); return mix(c, vec3(.95, .915, .83), .015 + .08 * max(-pool, 0.)); }
  // a small picture as shapes with smooth edges: the four nearest dots stand, the sixteen round the point vote for the one like them, and the
  // strongest colour is taken; where two are level they blend, which is the soft edge. (No arrays and few turns: some drivers unroll loops for ages)
  vec4 dot4(ivec2 q){ return all(greaterThanEqual(q, ivec2(0))) && all(lessThan(q, ivec2(psz))) ? texelFetch(P, q, 0) : vec4(0.); }
  vec4 shapes(vec2 v){ vec2 t = v * psz - .5; ivec2 b = ivec2(floor(t)); vec4 A = vec4(0.), B = A; float a = -1., z = -1.;
    for (int i = 0; i < 4; i++) { vec4 c = dot4(b + ivec2(i & 1, i >> 1)), m = vec4(0.); float n = 0.;
      for (int j = 0; j < 16; j++) { ivec2 q = b + ivec2(j & 3, j >> 2) - 1; vec2 d = vec2(q) - t; vec4 e = dot4(q), g = c - e; float k = exp(-dot(d, d) * 1.25) * (1. - smoothstep(.02, .07, dot(g, g))); n += k; m += e * k; }
      m /= n; vec4 h = m - A; if (n > a) { if (dot(h, h) > .03) { B = A; z = a; } A = m; a = n; } else if (n > z && dot(h, h) > .03) { B = m; z = n; } }
    return z < 0. ? A : mix(B, A, .5 + .5 * smoothstep(0., .22, (a - z) / a)); }
  void main(){
    vec2 w = cam + v * view, px = 1. / view;                                 // w: where on the land, so the brush marks stay with it
    float n1 = nz(w, 5.), n2 = nz(w, 1.6), n3 = nz(w, 26.), grain = nz(w * 1.7, .9);
    vec3 paper = vec3(.95, .915, .83) * (1. - .055 * (n3 - .4) - .045 * (grain - .5));
    vec3 col = paper; float al = 1., aa = clamp(fwidth(w.x) * .7, .08, .5);
    if (mode > 1.5) col = texture(S, v).rgb * (1. - .035 * (grain - .5) - .03 * (n3 - .5)); // the fine scene, painted already: only the grain of the paper
    else if (mode < .5) {
      vec3 c = crisp(S, v, aa).rgb, far = vec3(0.), flat_ = vec3(0.), lo = vec3(9.), hi = vec3(0.);
      for (int i = 0; i < 9; i++) { vec3 s = texture(S, v + vec2(i % 3 - 1, i / 3 - 1) * px * 1.15).rgb, n = texelFetch(S, clamp(ivec2(w - cam) + ivec2(i % 3 - 1, i / 3 - 1), ivec2(0), ivec2(view) - 1), 0).rgb; flat_ += s / 9.; lo = min(lo, n); hi = max(hi, n); }
      c = mix(flat_, c, smoothstep(.16, .3, dot(hi - lo, vec3(.6, 1.18, .22)))); // where neighbours are near in colour (the dots that shade the ground) it is one smooth wash
      for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; far += texture(S, v + vec2(sin(a), cos(a)) * px * 1.9).rgb / 6.; }
      float L = lum(c), Lf = lum(far), pool = (n1 - .5) * .1 + (n3 - .5) * .16;
      col = paint(c, pool) * (1. - .05 * (grain - .5));
      float line = smoothstep(.14, .36, (Lf - L) / (Lf + .1));
      col = mix(col, INKC, line * .7);
    }
    // people, beasts, or one picture: the same paint, with an ink outline
    if (mode < 1.5) { vec4 c = shapes(v), far = vec4(0.); vec2 pp = 1. / psz;
      if (c.a > .02) {
        for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; far += texture(P, v + vec2(sin(a), cos(a)) * pp * 1.9) / 6.; }
        vec3 k = c.rgb / c.a, kf = far.rgb / max(far.a, .02); float L = lum(k), Lf = lum(kf);
        float d = smoothstep(.14, .4, (Lf - L) / (Lf + .12)) * smoothstep(.75, .98, far.a) * .5;
        col = mix(col, mix(paint(k, (n1 - .5) * .06), INKC, d), c.a); al = c.a;
      } else al = 0.; }
    if (mode > .5 && mode < 1.5) { o = vec4(col * al, al); return; }
    // blows, spells, rain: drawn already (strokes.js), laid over
    { vec4 c = texture(F, v); col = col * (1. - c.a) + c.rgb; }
    vec2 e = abs(v - .5) * 2.; col = mix(col, paper, .28 * smoothstep(.8, 1.3, length(e * vec2(.95, .9)) + .12 * (n3 - .5)));  // the edges of the sheet run out into mist
    vec3 t = mix(vec3(1.), tint, .85); col *= t;                              // dusk and night tone the paper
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
    // scene: the fine canvas (hd.js), fx: the canvas of blows and lights over it; both VW x VH in scene pixels
    draw(scene, fx, VW, VH, cx, cy, tint, lite) {
      const { gl, u } = main, W = Math.min(lite ? 960 : 2560, Math.max(640, Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)))), H = Math.round(W * VH / VW); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      main.load(0, scene); main.load(3, fx); gl.viewport(0, 0, W, H);
      gl.uniform2f(u.view, VW, VH); gl.uniform2f(u.cam, cx, cy); gl.uniform3f(u.tint, ...tint); gl.uniform1f(u.mode, 2); gl.drawArrays(gl.TRIANGLES, 0, 3); },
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
