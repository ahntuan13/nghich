// The fine scene (Ahn 31/12: game theo kiểu tranh, nét rõ). With ink.js on, the scene is drawn on a canvas twice as fine and every small picture
// put on it is swapped for its fine one: painted by paint.js where hd.js knows what it shows, otherwise the small picture enlarged
// once with clean edges. The ground comes in tiles, painted when first seen. Coordinates stay those of the scene, so the game does not notice.
'use strict';
const HD = (() => {
  const K = 2, H = { K, cv: null, g: null, n: 0 };
  const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const up = new WeakMap();
  // the fine picture of c: { cv, p }: p is the margin the painting takes beyond the small one, in scene pixels
  H.of = c => { if (c.hd) return c.hd; let m = up.get(c); if (m) return m; const w = c.naturalWidth || c.width, h = c.naturalHeight || c.height;
    if (c.hdp) { const p = c.hdp.p == null ? 6 : c.hdp.p; try { m = { cv: painted(c, w, h, p, K), p }; } catch (e) { console.error(e); } }
    if (!m) m = { cv: MUC.pic(c, K), p: 0 }; up.set(c, m); return m; };
  // c.hdp painted k times as large with a margin of p. f: a painter of paint.js or figure.js; vec: the drawing of a small vector picture (vecSprite),
  // done again at this size with a line of ink round it; of: a resized or tinted copy of another
  function painted(c, w, h, p, k) { const o = c.hdp, cv = mkc((w + 2 * p) * k, (h + 2 * p) * k), q = cv.getContext('2d'); if (o.flip) { q.translate(cv.width, 0); q.scale(-1, 1); }
    if (o.of) q.drawImage(painted(o.of, o.of.width, o.of.height, 0, k), p * k, p * k, w * k, h * k);
    else if (o.vec) { const t = mkc(cv.width, cv.height), x = t.getContext('2d'); x.scale(k, k); x.translate(p, p); x.lineJoin = x.lineCap = 'round'; o.vec(x); x.setTransform(1, 0, 0, 1, 0, 0);
      const b = mkc(cv.width, cv.height), y = b.getContext('2d'), r = .42 * k; for (let i = 0; i < 12; i++) y.drawImage(t, Math.cos(i * .5236) * r, Math.sin(i * .5236) * r); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#1e2026'; y.fillRect(0, 0, b.width, b.height);
      if (o.glow) { q.save(); q.shadowColor = o.glow; q.shadowBlur = 5.5 * k; q.drawImage(b, 0, 0); q.drawImage(b, 0, 0); q.restore(); } q.drawImage(b, 0, 0); q.drawImage(t, 0, 0); }
    else { q.translate(cv.width / 2, (h + p) * k); q.scale(k / K, k / K); q.lineJoin = 'round'; BR.on(q, o.s || 11 + w * 31 + h * 7); o.f(w * K, h * K, q); }
    if (o.tint) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = o.a; q.fillStyle = o.tint; q.fillRect(0, 0, cv.width, cv.height); }
    return cv; }
  // the panels show the same pictures: a painted one is painted again at the size they ask for
  const pic0 = MUC.pic, big = new WeakMap(); MUC.pic = (c, k = 2) => { if (!MUC.on || !c || !c.hdp) return pic0(c, k); let m = big.get(c); if (!m || m.k !== k) big.set(c, m = { k, cv: painted(c, c.width, c.height, 0, k) }); return m.cv; };
  const still = c => c.width && !c.live && c !== H.cv && (c.nodeName !== 'IMG' || c.complete && c.naturalWidth) && (c.naturalWidth || c.width) * (c.naturalHeight || c.height) < 4e5;
  H.init = fx => { H.cv = document.createElement('canvas'); const dr = CanvasRenderingContext2D.prototype.drawImage; H.g = H.cv.getContext('2d'); H.raw = (...a) => dr.apply(H.g, a);
    for (const g of [H.g, fx]) g.drawImage = (c, ...a) => { if (!still(c)) return dr.call(g, c, ...a); const m = H.of(c), p = m.p, w = c.naturalWidth || c.width, h = c.naturalHeight || c.height, k = m.cv.width / (w + 2 * p);
      if (a.length < 3) dr.call(g, m.cv, a[0] - p, a[1] - p, w + 2 * p, h + 2 * p);
      else if (a.length < 5) { const u = a[2] / w, v = a[3] / h; dr.call(g, m.cv, a[0] - p * u, a[1] - p * v, (w + 2 * p) * u, (h + 2 * p) * v); }
      else dr.call(g, m.cv, (a[0] + p) * k, (a[1] + p) * k, a[2] * k, a[3] * k, a[4], a[5], a[6], a[7]); }; };
  // the scene's canvas for this frame, k times as fine
  H.begin = (VW, VH, k) => { const w = Math.round(VW * k), h = Math.round(VH * k); if (H.cv.width !== w || H.cv.height !== h) { H.cv.width = w; H.cv.height = h; } H.g.setTransform(w / VW, 0, 0, h / VH, 0, 0); H.g.globalAlpha = 1; H.g.imageSmoothingEnabled = true; H.g.imageSmoothingQuality = 'high'; return H.g; };

  // ---------- the ground ----------
  const TS = 256;
  H.ground = (W, cx, cy, VW, VH) => { const T = W.hdT || (W.hdT = new Map()), i0 = Math.max(0, cx / TS | 0), i1 = Math.min((W.w - 1) / TS | 0, (cx + VW) / TS | 0), j0 = Math.max(0, cy / TS | 0), j1 = Math.min((W.h - 1) / TS | 0, (cy + VH) / TS | 0); let made = 0; H.n++;
    if (W.w < cx + VW || W.h < cy + VH || cx < 0 || cy < 0) { H.g.fillStyle = W.hdOps ? BR.MIST : '#000'; H.g.fillRect(0, 0, VW, VH); }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = i + ',' + j; let t = T.get(k); if (!t) { T.set(k, t = { cv: tile(W, i, j) }); made++; } t.n = H.n; H.raw(t.cv, i * TS - cx, j * TS - cy, TS, TS); }
    if (!made) for (let j = j0 - 1; j <= j1 + 1 && !made; j++) for (let i = i0 - 1; i <= i1 + 1; i++) { const k = i + ',' + j; if (i < 0 || j < 0 || i * TS >= W.w || j * TS >= W.h || T.has(k)) continue; T.set(k, { cv: tile(W, i, j), n: H.n }); made = 1; break; } // one a frame ahead of the walker
    if (T.size > 72) { let o = null, n = 1e9; for (const [k, t] of T) if (t.n < n) { n = t.n; o = k; } T.get(o).cv.width = 0; T.delete(o); } };
  function tile(W, i, j) { const X = i * TS, Y = j * TS;
    if (W.sect === 'hangnhac' && W.Z && !W.hdOps) W.hdOps = sectGround(W);
    if (W.hdOps) { const c = mkc(TS * K, TS * K), q = c.getContext('2d'); q.setTransform(K, 0, 0, K, -X * K, -Y * K); q.lineJoin = 'round'; for (const [x0, y0, x1, y1, f, s] of W.hdOps) if (x1 > X && x0 < X + TS && y1 > Y && y0 < Y + TS) { q.save(); BR.on(q, s); f(q); q.restore(); } return c; }
    const m = 8, s = mkc(TS + 2 * m, TS + 2 * m); s.getContext('2d').drawImage(W.cv, m - X, m - Y); const b = MUC.land(s, K), c = mkc(TS * K, TS * K); c.getContext('2d').drawImage(b, -m * K, -m * K); if (!W.cave) soften(W, c, s, X, Y, m); return c; }

  // grass and water of the other maps: the speckle of the small picture goes under a wash, a line of ink runs where they end, tufts of grass are drawn on
  const LAYER = [[(r, g, b) => g > r * .86 && g > b * 1.22 && g > 40, 'rgba(203,216,172,.5)'], [null, 'rgba(158,202,208,.5)']];
  function soften(W, c, s, X, Y, m) { const n = s.width, d = s.getContext('2d').getImageData(0, 0, n, n).data, q = c.getContext('2d'); let low = mkc(n >> 3, n >> 3); { const l = low.getContext('2d'); l.imageSmoothingQuality = 'high'; l.drawImage(s, 0, 0, low.width, low.height); }
    LAYER.forEach(([is, tint], li) => { const G = n >> 2, M = new Float32Array(G * G); let any = 0; // how much of each 4-px cell is this kind of ground
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { let k = 0; if (is) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const o = ((y * 4 + j) * n + x * 4 + i) * 4; if (is(d[o], d[o + 1], d[o + 2])) k++; } } else if (W.block) { const wx = X - m + x * 4, wy = Y - m + y * 4; if (wx >= 0 && wy >= 0 && wx < W.w && wy < W.h && W.block[(wy >> 2) * (W.w >> 2) + (wx >> 2)] === 2) k = 16; } M[y * G + x] = k / 16; any += k; }
      if (!any) return; const at = (x, y) => M[Math.max(0, Math.min(G - 1, y)) * G + Math.max(0, Math.min(G - 1, x))], V = M.map((_, i) => { const x = i % G, y = i / G | 0; let a = 0; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) a += at(x + k, y + j); return a / 9; });
      const mk = mkc(G, G), mq = mk.getContext('2d'), im = mq.createImageData(G, G); V.forEach((v, i) => { im.data[i * 4 + 3] = Math.max(0, Math.min(1, (v - .35) / .3)) * 255; }); mq.putImageData(im, 0, 0);
      const w = mkc(n * K, n * K), h = w.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(low, 0, 0, w.width, w.height); h.fillStyle = tint; h.fillRect(0, 0, w.width, w.height); h.globalCompositeOperation = 'destination-in'; h.drawImage(mk, 0, 0, w.width, w.height);
      q.globalAlpha = is ? .82 : .7; q.drawImage(w, -m * K, -m * K); q.globalAlpha = 1;
      // the line round it: where V crosses one half, cell by cell
      q.save(); q.setTransform(K, 0, 0, K, -X * K, -Y * K); q.strokeStyle = is ? 'rgba(52,66,48,.5)' : 'rgba(34,58,66,.8)'; q.lineWidth = is ? .8 : 1.3; q.lineCap = 'round'; q.beginPath();
      for (let y = 0; y < G - 1; y++) for (let x = 0; x < G - 1; x++) { const a = V[y * G + x], b = V[y * G + x + 1], e = V[(y + 1) * G + x + 1], f = V[(y + 1) * G + x], P = [], t = (u, v) => (.5 - u) / (v - u); if (a > .5 !== b > .5) P.push([x + t(a, b), y]); if (b > .5 !== e > .5) P.push([x + 1, y + t(b, e)]); if (f > .5 !== e > .5) P.push([x + t(f, e), y + 1]); if (a > .5 !== f > .5) P.push([x, y + t(a, f)]); for (let i = 0; i + 1 < P.length; i += 2) { q.moveTo(X - m + P[i][0] * 4 + 2, Y - m + P[i][1] * 4 + 2); q.lineTo(X - m + P[i + 1][0] * 4 + 2, Y - m + P[i + 1][1] * 4 + 2); } } q.stroke();
      if (is) for (let gy = Math.floor((Y - 10) / 26); gy * 26 < Y + TS + 14; gy++) for (let gx = Math.floor((X - 10) / 34); gx * 34 < X + TS + 10; gx++) { if (hash(gx, gy) > .42) continue; const x = gx * 34 + hash(gx, gy + 7) * 30, y = gy * 26 + hash(gx + 5, gy) * 22, cx = Math.round((x - X + m) / 4), cy = Math.round((y - Y + m) / 4); if (at(cx, cy) < .9 || at(cx, cy - 2) < .9) continue; BR.on(q, (gx * 7919 + gy * 104729) >>> 0); q.save(); q.translate(x, y); q.scale(.5, .5); BR.grass(.8 + hash(gy, gx) * .5); q.restore(); }
      q.restore(); }); }

  // small moving ripples on whatever water is in sight (T.glint marks it)
  H.water = (W, cx, cy, VW, VH, T) => { const L = W.T.glint; if (!L) return; const g = H.g; g.lineWidth = 1; g.lineCap = 'round'; for (const [x, y, ph] of L) { const a = Math.sin(T * 1.3 + ph); if (a < 0 || x < cx - 20 || x > cx + VW + 20 || y < cy || y > cy + VH) continue; const X = x - cx + Math.sin(T * .5 + ph) * 4, Y = y - cy; g.strokeStyle = `rgba(255,255,255,${a * .7})`; g.beginPath(); g.moveTo(X - 5, Y); g.quadraticCurveTo(X, Y - 2, X + 6, Y); g.stroke(); } };

  // Hằng Hà's ground from the same plan the game walks on (HNZ, HN_CURVES): terraces of pale stone and grass on cliffs, among peaks in a sea of mist
  function sectGround(W) {
    const O = [], sn = W.season, snow = sn === 'winter', op = (x0, y0, x1, y1, f, s = O.length * 7919 + 13) => O.push([x0, y0, x1, y1, f, s]), { rr, blob, ink, shape, wash, grad } = BR;
    const h1 = (a, b) => hash(a | 0, b | 0), GR = snow ? ['#eef2f0', '#dfe8e8', '#c9d8da', '#f8faf8'] : sn === 'autumn' ? ['#cfd6ae', '#b9c79c', '#a2b88c', '#e4dcb8'] : sn === 'spring' ? ['#cfe0bc', '#b5cfa4', '#9bbf94', '#e8e6c8'] : ['#c5dab4', '#a9c79c', '#8db48a', '#dfe0bc'];
    op(0, 0, W.w, W.h, q => { q.fillStyle = BR.MIST; q.fillRect(0, 0, W.w, W.h); });
    for (let n = 0; n < 150; n++) { const x = h1(n, 1) * W.w, y = h1(n, 2) * W.h, r = 90 + h1(n, 3) * 190; op(x - r, y - r * .6, x + r, y + r * .6, () => blob(x, y, r, h1(n, 4) < .5 ? '#d5e2dd' : '#fcfbf6', .6, .55)); }
    // peaks stand where the plan leaves room: [x, foot, width, height]
    const pk = (w, h, o) => { const q = BR.g, c = mkc(w * 1.4, h + 60), g = c.getContext('2d'); g.translate(w * .7, h + 30); g.lineJoin = 'round'; BR.on(g, w * 31 + h); BR.peak(w, h, o); BR.on(q, 1); q.drawImage(c, -w * .7, -h - 30); }; // on a sheet of its own: its foot is rubbed out into the mist, which must not rub out the ground
    for (const [x, y, w, h, far] of [[130, 330, 190, 300], [330, 300, 230, 270], [560, 400, 210, 340], [690, 640, 110, 210], [60, 900, 150, 330], [250, 1190, 190, 300], [40, 1260, 120, 240], [1470, 580, 160, 250], [1620, 640, 190, 330], [500, 660, 150, 200, 1], [960, 1990, 150, 330], [1262, 2010, 160, 350], [770, 2020, 120, 150, 1], [120, 2330, 220, 330], [330, 2480, 230, 380], [500, 2300, 150, 170, 1], [1750, 2310, 210, 310], [1950, 2470, 260, 400], [2120, 2200, 180, 380], [1720, 2580, 160, 200], [2130, 1720, 130, 170], [1890, 930, 130, 150, 1], [2060, 940, 150, 170], [1000, 1010, 90, 120, 1], [1220, 1010, 90, 120, 1], [140, 1580, 130, 130, 1], [1470, 120, 110, 100, 1]])
      op(x - w * .6, y - h - 20, x + w * .6, y + 10, q => { q.translate(x, y); q.scale(.5, .5); if (far) q.globalAlpha = .6; pk(w * 2, h * 2, far ? { lw: 1.8, c: ['#a9c9c5', '#d2e0d9', '#f1f0e8'] } : snow ? { c: ['#a9c3cc', '#dbe6ea', '#f4f5f0'] } : {}); }, 40 + x * 3 + y);
    for (let n = 0; n < 90; n++) { const x = h1(n, 11) * W.w, y = h1(n, 12) * W.h, r = 70 + h1(n, 13) * 110; op(x - r, y - r * .4, x + r, y + r * .4, () => blob(x, y, r, '#f8f7f0', .75, .3)); }
    // the outline of each place; ragged ones wander as the plan's edge does
    const edge = ([k, x0, y0, x1, y1, r, rag]) => { const P = [], out = (x, y, nx, ny) => { const o = rag === 1 ? 1 : rag === 2 ? .3 : 0; let d = 0; if (o) for (let i = 0; i < 3; i++) d = rag === 1 ? noise((x + nx * d) / 40, (y + ny * d) / 40) * 16 + noise((x + nx * d) / 11, (y + ny * d) / 11) * 5 : noise((x + nx * d) / 9, (y + ny * d) / 9) * 4; P.push([x + nx * d, y + ny * d]); }, st = 7, r0 = Math.max(r, 2);
      for (let x = x0 + r0; x < x1 - r0; x += st) out(x, y0, 0, -1); for (let a = -90; a < 0; a += 9) out(x1 - r0 + Math.cos(a / 57.3) * r0, y0 + r0 + Math.sin(a / 57.3) * r0, Math.cos(a / 57.3), Math.sin(a / 57.3));
      for (let y = y0 + r0; y < y1 - r0; y += st) out(x1, y, 1, 0); for (let a = 0; a < 90; a += 9) out(x1 - r0 + Math.cos(a / 57.3) * r0, y1 - r0 + Math.sin(a / 57.3) * r0, Math.cos(a / 57.3), Math.sin(a / 57.3));
      for (let x = x1 - r0; x > x0 + r0; x -= st) out(x, y1, 0, 1); for (let a = 90; a < 180; a += 9) out(x0 + r0 + Math.cos(a / 57.3) * r0, y1 - r0 + Math.sin(a / 57.3) * r0, Math.cos(a / 57.3), Math.sin(a / 57.3));
      for (let y = y1 - r0; y > y0 + r0; y -= st) out(x0, y, -1, 0); for (let a = 180; a < 270; a += 9) out(x0 + r0 + Math.cos(a / 57.3) * r0, y0 + r0 + Math.sin(a / 57.3) * r0, Math.cos(a / 57.3), Math.sin(a / 57.3)); return P; };
    const Z = HNZ.map(z => ({ z, P: edge(z) })), wallOf = k => k !== 6 && k !== 4;
    // the cliffs the terraces stand on, running down into mist
    for (const { z, P } of Z) if (wallOf(z[0])) { const [k, x0, , x1, y1] = z, D = k === 8 ? 16 : 64, low = P.filter(p => p[1] > y1 - Math.max(z[5], 8)).sort((a, b) => a[0] - b[0]); if (low.length < 3) continue;
      op(x0 - 26, y1 - 90, x1 + 26, y1 + D + 40, q => { const B = low.map(([x, y], i) => [x, y + D * (.8 + .2 * Math.sin(x * .07)) - 4]), F = [...low, ...B.slice().reverse()];
        wash(F, grad(y1 - 10, y1 + D, snow ? '#c3d0d4' : '#b9c2b4', '#cfd8cf', BR.MIST + '00'), () => { for (let x = x0 - 10; x < x1 + 10; x += 13) { const u = h1(x, y1), a = x + u * 9; q.fillStyle = 'rgba(40,66,68,.2)'; q.beginPath(); q.moveTo(a, y1 - 20); q.lineTo(a + 7, y1 - 20); q.lineTo(a + 4 + u * 5, y1 + D * (.4 + u * .5)); q.closePath(); q.fill(); ink([[a, y1 - 8], [a - 2 + u * 3, y1 + D * .22], [a + 1 + u * 3, y1 + D * (.35 + u * .45)]], 1.1, '#2b3a3c', .7); if (u > .5) ink([[a + 2, y1 + D * .3], [a + 7, y1 + D * .34], [a + 12, y1 + D * .28]], .9, '#2b3a3c', .5); } });
        for (let x = x0; x < x1; x += 60) blob(x + h1(x, 3) * 40, y1 + D + 2, 60, '#f6f5ee', .9, .3); }); }
    // a smooth filled place with its line round it
    const flat = ({ z, P }, f, fn, lw = 1.7) => { const [, x0, y0, x1, y1] = z; op(x0 - 26, y0 - 26, x1 + 26, y1 + 26, q => { wash(P, f(z), () => fn && fn(q, z)); ink([...P, P[0]], lw, '#22302c', .85, 1); }); };
    const inside = (q, z, n, fn, s = 1) => { const [, x0, y0, x1, y1] = z; for (let i = 0; i < n; i++) fn(x0 + h1(i * 3 + x0, y0 + s) * (x1 - x0), y0 + h1(i * 5 + y0, x0 + s) * (y1 - y0), h1(i, x0 + y1 + s)); };
    const slabs = (q, x0, y0, x1, y1, w, h) => { q.strokeStyle = '#6d6552'; q.lineWidth = .75; for (let y = y0, r = 0; y < y1; y += h, r++) { q.globalAlpha = .42; q.beginPath(); for (let x = x0; x < x1; x += 24) { const a = (h1(x, y) - .5) * 1.4; q.moveTo(x + 2 * h1(y, x), y + a); q.quadraticCurveTo(x + 12, y + a + (h1(x, y + 1) - .5) * 1.6, x + 23, y + (h1(x + 24, y) - .5) * 1.4); } for (let x = x0 + (r % 2 ? w / 2 : 0); x < x1; x += w) if (h1(x, y + 7) > .14) { q.moveTo(x + (h1(x, y) - .5) * 2, y + 1.4); q.lineTo(x + (h1(y, x) - .5) * 2, y + h - 1); } q.stroke(); } q.globalAlpha = 1; };
    for (const it of Z) { const { z } = it, [k, x0, y0, x1, y1] = z, A = (x1 - x0) * (y1 - y0);
      if (k === 1 || k === 7 || k === 9) flat(it, () => k === 9 ? GR[2] : GR[1], q => { inside(q, z, A / 5200 | 0, (x, y, u) => blob(x, y, 34 + u * 70, k === 7 ? ['#c4dcd2', '#a9cbc0', '#e2ebdc', '#8fb8ae'][u * 4 | 0] : k === 9 ? ['#8fb08a', '#a9c08e', '#7fa58a', '#c8cfa0'][u * 4 | 0] : GR[u * 4 | 0], .55, .45)); inside(q, z, A / 2100 | 0, (x, y, u) => { q.save(); q.translate(x, y); q.scale(.5, .5); BR.grass(.75 + u * .5, snow ? '#9ab0ac' : null); q.restore(); }, 5); }, 1.9);
      else if (k === 2 || k === 3) flat(it, () => k === 3 ? '#ece6d3' : '#e2d9c0', q => { inside(q, z, A / 4200 | 0, (x, y, u) => blob(x, y, 30 + u * 60, u < .5 ? '#cfc3a2' : '#f7f2e2', .5, .5)); k === 3 ? slabs(q, x0, y0, x1, y1, 44, 22) : slabs(q, x0, y0, x1, y1, 32, 16); if (snow) inside(q, z, A / 5000 | 0, (x, y) => blob(x, y, 60, '#ffffff', .8, .5), 9); }, 2.1);
      else if (k === 6) flat(it, () => '#8fbcc2', q => { inside(q, z, 26, (x, y, u) => blob(x, y, 30 + u * 30, u < .5 ? '#d4e6e4' : '#4f8b98', .55, .4)); inside(q, z, 26, (x, y, u) => { const w = 7 + u * 13; ink([[x - w, y], [x - w * .3, y - 1.6], [x + w * .3, y + 1], [x + w, y - .5]], .9, '#2f5f69', .55); }, 4); }, 2.2);
      else if (k === 5) flat(it, () => '#d9c9a2', q => { inside(q, z, A / 900 | 0, (x, y, u) => blob(x, y, 24, u < .5 ? '#bda67c' : '#efe4c6', .5, .5)); inside(q, z, A / 900 | 0, (x, y, u) => ink([[x - 6, y], [x, y - 1.6 - u], [x + 7, y]], .8, '#7a6a4a', .5), 6); }, 1.4);
      else if (k === 4) op(x0 - 8, y0 - 8, x1 + 8, y1 + 8, q => { q.fillStyle = '#e6e0cf'; q.fillRect(x0, y0, x1 - x0, y1 - y0); for (let y = y0; y < y1; y += 8) { q.fillStyle = 'rgba(70,84,84,.26)'; q.fillRect(x0 + 6, y + 5, x1 - x0 - 12, 3); q.fillStyle = 'rgba(255,255,250,.6)'; q.fillRect(x0 + 6, y, x1 - x0 - 12, 1.4); ink([[x0 + 6, y + 8 + (h1(y, 1) - .5)], [(x0 + x1) / 2, y + 8 + (h1(y, 2) - .5) * 1.4], [x1 - 6, y + 8 + (h1(y, 3) - .5)]], 1, '#4a4f4a', .75); }
        for (const x of [x0, x1 - 7]) { q.fillStyle = '#d3d2c4'; q.fillRect(x, y0 - 3, 7, y1 - y0 + 5); ink([[x, y0 - 3], [x + .5, y1 + 2]], 1.5); ink([[x + 7, y0 - 3], [x + 6.6, y1 + 2]], 1.5); for (let y = y0; y <= y1; y += 32) { BR.box(x - 1, y - 6, 9, 9, '#efece0', 1.1); } } });
      else if (k === 8) op(x0 - 6, y0 - 8, x1 + 6, y1 + 8, q => { q.fillStyle = '#c79a68'; q.fillRect(x0, y0, x1 - x0, y1 - y0); for (let x = x0; x < x1; x += 7) { q.fillStyle = `rgba(80,46,20,${.06 + h1(x, y0) * .2})`; q.fillRect(x, y0, 7, y1 - y0); ink([[x, y0], [x + h1(x, 2), y1]], 1, '#4a3220', .75); } for (const y of [y0, y1 - 4]) { q.fillStyle = '#9b6b42'; q.fillRect(x0, y, x1 - x0, 4); ink([[x0, y], [x1, y]], 1.3); ink([[x0, y + 4], [x1, y + 4]], 1.3); for (let x = x0; x <= x1; x += 26) BR.box(x - 2, y - 6, 5, 11, '#b1804f', 1.1); } });
      if (k === 1 || k === 7) for (const c of k === 1 && y0 === 1690 ? [] : HN_CURVE_PL) { const [bx0, by0, bx1, by1] = c.box; if (bx1 < x0 || bx0 > x1 || by1 < y0 || by0 > y1) continue; // the bending earth paths, under the yards that come later
        op(bx0 - 6, by0 - 6, bx1 + 6, by1 + 6, q => { const l = [], r = []; c.L.forEach((p, i) => { const a = c.L[Math.max(0, i - 1)], b = c.L[Math.min(c.L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = c.w + Math.sin(i * .9) * 1.2; l.push([p[0] - (b[1] - a[1]) / d * w, p[1] + (b[0] - a[0]) / d * w]); r.push([p[0] + (b[1] - a[1]) / d * w, p[1] - (b[0] - a[0]) / d * w]); }); wash([...l, ...r.slice().reverse()], '#dccda8', () => c.L.forEach((p, i) => { if (i % 3 === 0) blob(p[0], p[1], 16, i % 2 ? '#c2ac82' : '#f0e6ca', .5, .6); if (i % 2) ink([[p[0] - 5, p[1] + 3], [p[0], p[1] + 1.6], [p[0] + 6, p[1] + 3]], .8, '#7a6a4a', .5); })); ink(l, 1.3, '#4d4a3c', .75, 1); ink(r, 1.3, '#4d4a3c', .75, 1); }); } }
    // what lies flat on the ground: the soft shade of houses and trees, then the teleport circle and the altar
    for (const L of W.bins.values()) for (const [c, x, y] of L) if (c.height > 34 && zAt(W, x, y)) { const w = Math.min(c.width * .46, 150); op(x - w - 8, y - 16, x + w + 14, y + 16, () => blob(x + 4, y - 1, w + 6, '#2c4a44', .42, c.tree ? .2 : .12)); }
    for (const [c, x, y] of W.decals || []) op(x, y, x + c.width, y + c.height, q => { q.drawImage(H.of(c).cv, x, y, c.width, c.height); });
    return O; }
  const zAt = (W, x, y) => x < 0 || y < 0 || x >= W.w || y >= W.h ? 0 : W.Z[(y | 0) * W.w + (x | 0)];
  // the trees of the slopes: fewer, and each rising out of the mist
  H.sectTrees = W => { for (const [k, L] of W.bins) W.bins.set(k, L.filter(p => { const [c, x, y] = p; if (!c.hdp || !c.hdp.tree) return true; if (zAt(W, x, y)) { if (x < 1740 || y > 730 && y < 980 || c.width < 50 || hash(x, y + 3) > .55) return true; for (let yy = y - 12; yy <= y + 2; yy += 4) for (let xx = x - 12; xx <= x + 12; xx += 4) { const i = (yy >> 2) * (W.w >> 2) + (xx >> 2); if (W.block[i] === 1 && zAt(W, xx, yy)) W.block[i] = 0; } W.T.sakura = (W.T.sakura || []).filter(t => t[0] !== x || t[1] !== y); return false; } const near = [[0, 70], [0, -46], [44, 0], [-44, 0], [0, 40]].some(([a, b]) => zAt(W, x + a, y + b)); if (hash(x, y) > (near ? .62 : .26)) return false;
    let m = c.misty; if (!m) { m = c.misty = mkc(c.width, c.height); m.getContext('2d').drawImage(c, 0, 0); m.tree = c.tree; const f = c.hdp.f; m.hdp = { ...c.hdp, f: (w, h) => { f(w, h); BR.fade(w, -h * .42, -h * .06); } }; } p[0] = m; return true; })); };

  // ---------- what the small pictures show ----------
  const name = (c, f, o) => { if (c && !c.hdp) c.hdp = { f, ...o }; return c; };
  const css = r => r && r.map(v => `rgb(${v.map(Math.round)})`), roofOf = R => { const r = css(R); return r && [r[Math.min(4, r.length - 1)], r[1], r[2]]; }, B = BR, C = B.CROWN;
  H.kinds = () => {
    const t0 = tree; tree = (sn, k, z, v) => { const c = t0(sn, k, z, v), pn = k === 'pine', cr = k === 'bonsai' || pn ? sn === 'winter' ? C.winter : C.pine : k === 'sakura' && sn === 'autumn' ? C.gold : C[sn]; return name(c, (w, h) => pn ? B.fir(w, h, cr) : B.old(h * 1.02, v & 1 ? -1 : 1, cr, k !== 'bonsai', v), { p: pn ? 4 : 14, tree: 1, s: 5 + (v || 0) * 77 + h32(k) }); };
    const h0 = hall; hall = (sn, w, big, R, st) => name(h0(sn, w, big, R, st), (W, HH) => B.hall(W, HH, { fl: big ? 2 : 1, roof: roofOf(R) || ['#66747f', '#333f49', '#333f49'] }), { p: 8 });
    const c0 = cottage; cottage = (...a) => name(c0(...a), (W, HH) => B.hall(W, HH, { roof: ['#7f97a8', '#40566a', '#40566a'], wall: '#e3cfa6', pillar: '#8a5f3e' }), { p: 8 });
    const p0 = pagoda; pagoda = (...a) => name(p0(...a), (W, HH) => B.tower(W, HH, 3), { p: 6 });
    const p1 = BLD.pagoda; BLD.pagoda = (sn, k) => { const c = p1(sn, k); return name(c, (W, HH) => B.tower(W, HH, k === 'hangnhac' ? 7 : 5, k === 'thiam' ? { roof: ['#5e7a78', '#24383a', '#24383a'] } : k === 'huyendao' ? { roof: ['#8a7aa8', '#4a3a6a', '#4a3a6a'] } : {}), { p: 4 }); };
    const p2 = BLD.templeOf; BLD.templeOf = (sn, k) => { const c = p2(sn, k); return name(c, (W, HH) => B.hall(W, HH, { fl: 2, roof: k === 'thiam' ? ['#5e7a78', '#24383a', '#24383a'] : k === 'huyendao' ? ['#8a7aa8', '#4a3a6a', '#4a3a6a'] : ['#5f9a86', '#2f5d50', '#2f5d50'], wall: '#f1ecdd' }), { p: 6 }); };
    const v0 = pavilion; pavilion = (...a) => name(v0(...a), (W, HH) => B.pavilion(W, HH), { p: 4 });
    const g0 = paifangArt; paifangArt = (sn, k) => { const c = g0(sn, k); return name(c, (W, HH) => B.gate(W, HH, k === 'thiam' ? { pillar: '#3c4a4c', beam: '#2f5a58', roof: ['#5e7a78', '#24383a', '#24383a'] } : k === 'huyendao' ? { pillar: '#5a3a6a', beam: '#a8843a', roof: ['#8a7aa8', '#4a3a6a', '#4a3a6a'] } : { pillar: '#a5503e' }), { p: 8 }); };
    const l0 = stoneLantern; stoneLantern = (...a) => name(l0(...a), (W, HH) => B.lantern(W, HH), { p: 4 });
    const b0 = bambooClump; bambooClump = (sn, v) => name(b0(sn, v), (W, HH) => B.bamboo(W, HH), { p: 8, s: 3 + (v || 0) * 41 });
    const o0 = boulder; boulder = n => name(o0(n), (W, HH) => B.rock(W, HH), { p: 2, s: 9 + n });
    const u0 = bush; bush = (sn, n) => name(u0(sn, n), (W, HH) => B.bush(W, HH), { p: 4, s: n });
    const i0 = lupine; lupine = n => name(i0(n), (W, HH) => B.spike(W, HH), { p: 2, s: n });
    const r0 = prop; prop = (k, sn) => { const c = r0(k, sn); return k === 'flowers' ? name(c, (W, HH) => B.flowers(W, HH), { p: 3, s: Math.random() * 1e6 | 0 }) : k === 'rock' ? name(c, (W, HH) => B.rock(W, HH), { p: 2 }) : c; };
    const e0 = pcEnv; pcEnv = k => { const c = e0(k), a = /A$/.test(k) ? 'gold' : /Y$/.test(k) ? 'pine' : 'summer'; return /^(rock|peb)/.test(k) ? name(c, (W, HH) => B.rock(W, HH), { p: 2, s: h32(k) }) : /^(leafy|fern|sprout)/.test(k) ? name(c, (W, HH) => B.fern(W, HH, C[a]), { p: 2, s: h32(k) }) : /^(reeds|cattail)/.test(k) ? name(c, (W, HH) => B.reeds(W, HH, C[a], k[0] === 'c'), { p: 4, s: h32(k) }) : c; };
    const hu = BLD.hut; BLD.hut = (sn, v = 0) => { const c = hu(sn, v), sw = sn === 'winter'; return name(c, (W, HH) => v % 4 === 2 ? B.hall(W, HH, { roof: ['#7f97a8', '#40566a', '#40566a'], wall: '#e8dfc8', pillar: '#8a5f3e' }) : B.hut(W, HH, { wall: ['#e6dcc0', '#ecdcb4', '', '#d9b98c'][v % 4], roof: sw ? ['#f4f6f4', '#c4d2d6', '#a9bcc2'] : null }), { p: 6, s: 5 + v }); };
    const ts = BLD.templeSmall; BLD.templeSmall = (sn, th) => { const c = ts(sn, th); return th ? c : name(c, (W, HH) => B.tower(W * .92, HH, 2, { roof: ['#6f9a8c', '#3a6658', '#3a6658'] }), { p: 6 }); };
    const th0 = BLD.townHouse; BLD.townHouse = (sn, k, ...a) => { const c = th0(sn, k, ...a); return name(c, (W, HH) => B.hall(W, HH, { fl: k === 0 ? 2 : 1, roof: [['#8397a4', '#465c6c', '#465c6c'], ['#7f8f94', '#414f56', '#414f56'], ['#9a8570', '#5a4636', '#5a4636'], ['#8aa39a', '#48665e', '#48665e']][k % 4], wall: k === 2 ? '#ecd9b0' : '#f1ecdf' }), { p: 6, s: 9 + k }); };
    const f0 = flipped; flipped = c => { const m = f0(c); if (c.hdp && !m.hdp) m.hdp = { ...c.hdp, flip: !c.hdp.flip }; return m; };
  };
  const h32 = s => { let h = 7; for (const c of String(s)) h = h * 31 + c.charCodeAt(0) >>> 0; return h; };
  return H;
})();
HD.kinds();
