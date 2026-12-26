// Props drawn bigger so they sit right beside a person (a lamp post taller than a man, a cart wheel to the hip).
// A prop is drawn at its usual coordinates; Spr rasterises the shapes at k times the size, so curves and
// slants stay fine instead of turning into fat blocks, and the outline is still one pixel.
let SPK = 1;
const SprBase = Spr;
Spr = function (w0, h0) {
  if (SPK === 1) return SprBase(w0, h0);
  const k = SPK, w = Math.round(w0 * k), h = Math.round(h0 * k), C = new Array(w * h).fill(null), S = v => Math.round(v * k);
  const fp = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h && c) C[y * w + x] = c; };
  const fg = (x, y) => x >= 0 && y >= 0 && x < w && y < h ? C[y * w + x] : null;
  const s = {
    w: w0, h: h0, C, k,
    px(x, y, c) { x |= 0; y |= 0; for (let Y = S(y); Y < Math.max(S(y) + 1, S(y + 1)); Y++) for (let X = S(x); X < Math.max(S(x) + 1, S(x + 1)); X++) fp(X, Y, c); }, // below 1x a pixel still lands somewhere
    get(x, y) { return fg(S(x | 0), S(y | 0)); },
    rect(x, y, a, b, c) { for (let Y = S(y); Y < Math.max(S(y) + 1, S(y + b)); Y++) for (let X = S(x); X < Math.max(S(x) + 1, S(x + a)); X++) fp(X, Y, typeof c === 'function' ? c(Math.floor(X / k), Math.floor(Y / k)) : c); },
    ell(cx, cy, rx, ry, f) {
      for (let Y = Math.floor((cy - ry) * k); Y <= Math.ceil((cy + ry) * k); Y++) for (let X = Math.floor((cx - rx) * k); X <= Math.ceil((cx + rx) * k); X++) {
        const nx = ((X + .5) / k - cx) / rx, ny = ((Y + .5) / k - cy) / ry; if (nx * nx + ny * ny <= 1) fp(X, Y, typeof f === 'function' ? f(nx, ny, Math.floor(X / k), Math.floor(Y / k)) : f);
      }
    },
    poly(P, f) {
      let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const [x, y] of P) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      for (let Y = Math.floor(y0 * k); Y <= Math.ceil(y1 * k); Y++) for (let X = Math.floor(x0 * k); X <= Math.ceil(x1 * k); X++) {
        let ins = false; const px = (X + .5) / k, py = (Y + .5) / k;
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins; }
        if (ins) { const x = Math.floor(px), y = Math.floor(py); fp(X, Y, typeof f === 'function' ? f((x - x0) / Math.max(1, x1 - x0) * 2 - 1, (y - y0) / Math.max(1, y1 - y0) * 2 - 1, x, y) : f); }
      }
    },
    line(x0, y0, x1, y1, c) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * Math.ceil(k), t = Math.max(1, Math.round(k));
      for (let i = 0; i <= n; i++) { const X = Math.round((x0 + (x1 - x0) * i / n) * k), Y = Math.round((y0 + (y1 - y0) * i / n) * k); for (let b = 0; b < t; b++) for (let a = 0; a < t; a++) fp(X + a, Y + b, c); }
    },
    done(out = true) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data, O = C.slice();
      if (out) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (C[y * w + x]) continue;
        const n = fg(x - 1, y) || fg(x + 1, y) || fg(x, y - 1) || fg(x, y + 1);
        if (n) O[y * w + x] = mixv(n, INK, fg(x, y + 1) && !fg(x, y - 1) ? .5 : .66);
      }
      O.forEach((c, i) => { if (!c) return; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; });
      g.putImageData(im, 0, 0); cv.k = k; return cv;
    },
  };
  return s;
};
// how much bigger each prop is drawn; k 1 marks a small thing the hero simply walks past
const PROP_K = { board: 1.9, banner: 1.6, burner: 1.6, stoneLantern: 1.9, signpost: 1.7, cart: 1.6, haystack: 1.7, jars: 1.4, stall: 1.3, cellar: 1.3, logSeat: 1.4, stele: 1.5, firering: 1.3, hangLamp: 1.6, woodpile: 1.4, chopBlock: 1.4, dummy: 1.7, ding: 1.5, flagPole: 1.5, bush: 1, logPile: 1 };
const PROP_KIND_K = { lamp: 2, barrel: 1.8, crate: 1.8, jar: 1.8, well: 1.5, rack: 1.5, wood: 1.5, fence: 1.6, rock: 1, reed: 1 };
const scaled = (f, k) => (...a) => { const o = SPK; SPK = k; try { const c = f(...a); c.k = k; return c; } finally { SPK = o; } };
for (const [n, k] of Object.entries(PROP_K)) if (typeof window[n] === 'function') window[n] = scaled(window[n], k);
{ const p0 = prop; prop = (kind, ...a) => PROP_KIND_K[kind] ? scaled(p0, PROP_KIND_K[kind])(kind, ...a) : p0(kind, ...a); }
{ const f0 = flipped; flipped = c => { const f = f0(c); f.k = c.k; return f; }; }
// a prop's footprint grows with it; one still under 30 px across is small enough to walk past
const propFoot = (spr, foot) => { if (!foot) return null; const k = spr.k; if (!k) return foot; const f = [foot[0] * k, foot[1] * k]; return f[0] >= 30 ? f : null; };
{ const b = board(); console.assert(b.k === 1.9 && b.width === Math.round(24 * 1.9), 'scaled prop size'); console.assert(!propFoot(signpost(), [6, 4]) && propFoot(cart('summer'), [38, 8])[0] > 60, 'prop footprints'); }
