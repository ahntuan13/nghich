// Pixel art for the draft, all drawn here: people, beasts, weapons, scenery. Light comes from the upper left.
'use strict';
const INK = [24, 16, 30];
const hexv = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixv = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ramp = (...h) => h.map(hexv);
let SEED = 7; const rnd = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1), su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return (a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv) * 2 - 1; }

// A sprite under construction: a colour per pixel, then a soft outline made from darker neighbours.
function Spr(w, h) {
  const C = new Array(w * h).fill(null);
  const s = {
    w, h, C,
    px(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h && c) C[y * w + x] = c; },
    get(x, y) { return x >= 0 && y >= 0 && x < w && y < h ? C[y * w + x] : null; },
    rect(x, y, a, b, c) { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) s.px(x + i, y + j, typeof c === 'function' ? c(x + i, y + j) : c); },
    // filled ellipse; f(nx, ny, x, y) picks the colour from the position inside it (-1..1)
    ell(cx, cy, rx, ry, f) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny <= 1) s.px(x, y, typeof f === 'function' ? f(nx, ny, x, y) : f); } },
    poly(P, f) {
      let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const [x, y] of P) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let ins = false; const px = x + .5, py = y + .5;
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins; }
        if (ins) s.px(x, y, typeof f === 'function' ? f((x - x0) / Math.max(1, x1 - x0) * 2 - 1, (y - y0) / Math.max(1, y1 - y0) * 2 - 1, x, y) : f);
      }
    },
    line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) s.px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); },
    // the finished canvas, with an outline: dark ink, tinted by the colour it borders
    done(out = true) {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data;
      const O = C.slice();
      if (out) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (C[y * w + x]) continue;
        const n = s.get(x - 1, y) || s.get(x + 1, y) || s.get(x, y - 1) || s.get(x, y + 1);
        if (n) O[y * w + x] = mixv(n, INK, s.dark ? .88 : s.get(x, y + 1) && !s.get(x, y - 1) ? .5 : .66); // dark: people get a firm dark outline (Ahn's ColorMe rules)
      }
      O.forEach((c, i) => { if (!c) return; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; });
      g.putImageData(im, 0, 0); return cv;
    },
  };
  return s;
}
// light from the upper left: pick a step of a dark-to-light ramp
const lit = (R, nx, ny, bias = 0) => R[clamp(Math.round((R.length - 1) * (.55 - nx * .35 - ny * .45 + bias)), 0, R.length - 1)];

// ===================== people =====================
const SKIN = ramp('#9c5e4c', '#cf8f72', '#f0bb98', '#ffdcc0');
const HAIR = { bald: ramp('#8a5240', '#b87a60', '#d9a07e', '#f0bb98', '#ffdcc0'), black: ramp('#0e0a14', '#1c1628', '#2e2642', '#463c62', '#6a6094'), white: ramp('#6c6a78', '#9c9aa8', '#c8c6d2', '#e8e6ee', '#ffffff'), brown: ramp('#1e120c', '#3a2416', '#5a3a22', '#7c5434', '#a8784c'), green: ramp('#1a3a34', '#2a5a4e', '#3e8070', '#62a890', '#9ad0b8'), pink: ramp('#6a2a44', '#a04868', '#d07090', '#f0a0b8', '#ffd0dc') };
const STRAW = ramp('#6a5434', '#9c8058', '#c8ac7c', '#e6d2a4', '#f8ecc8');
const R5 = (...h) => ramp(...h);
const LOOK = {
  hero: { hair: 'black', long: 2, hat: 1, robe: R5('#0c0c12', '#16161e', '#22222e', '#323242', '#484860'), inner: R5('#9a9ca4', '#d6d8de', '#f6f6f8'), trim: R5('#0c3424', '#165238', '#22784e', '#3aa46c'), sash: R5('#0c3424', '#165238', '#22784e'), lower: R5('#08080c', '#121218', '#1c1c24', '#282832'), collar: '#2a8a5a', tassel: '#2a8a5a', tie: '#eef0f2', sheath: ['#101014', '#26262e'], strap: 1, sword: 1 },
  mother: { g: 'nu', hair: 'black', bun: 1, pin: '#d8b04a', robe: R5('#3a2220', '#5a3430', '#7c4c44', '#9e6a5c', '#c08c78'), inner: R5('#b8b2a4', '#e8e2d2', '#ffffff'), trim: R5('#6a5020', '#a07c30', '#d0aa50', '#f0d080'), sash: R5('#6a5020', '#a07c30', '#d0aa50'), skirt: 1 },
  father: { hair: 'brown', band: '#8c2a24', beard: 1, robe: R5('#2a2418', '#443a26', '#5e5034', '#7a6a46', '#9a8a60'), inner: R5('#8a826e', '#b0a68c', '#d0c8ae'), trim: R5('#2a2418', '#3a3224', '#4e4430', '#665a40'), sash: R5('#2a1c12', '#4a3422', '#6a4c32'), wide: 1 },
  elder: { hair: 'white', knot: 1, pin: '#8a6a4a', beard: 2, robe: R5('#1e2a20', '#2e4030', '#425a42', '#5a765a', '#7c9a78'), inner: R5('#a8a492', '#d0ccb8', '#f0ecd8'), trim: R5('#4a3a1a', '#7a6030', '#a88848', '#d0b070'), sash: R5('#4a3a1a', '#7a6030', '#a88848') },
  disciple: { hair: 'black', knot: 1, pin: '#c8d0d8', long: 1, robe: R5('#7c8694', '#a4aebb', '#c8d0da', '#e4eaf0', '#ffffff'), inner: R5('#9aa4b0', '#d0d8e0', '#ffffff'), trim: R5('#1c3c64', '#2a5a90', '#3c7ac0', '#68a4e0'), sash: R5('#1c3c64', '#2a5a90', '#3c7ac0') },
  scholar: { hair: 'black', knot: 1, pin: '#e0e0e0', long: 1, robe: R5('#2a4a4a', '#3a6462', '#52807c', '#72a09a', '#9cc4bc'), inner: R5('#b8b2a4', '#e8e2d2', '#ffffff'), trim: R5('#1a3030', '#264646', '#365e5c', '#4e7a76'), sash: R5('#1a3030', '#264646', '#365e5c') },
  maiden: { g: 'nu', hair: 'pink', bun: 1, long: 1, pin: '#ffe080', robe: R5('#8a5a6a', '#b07a8a', '#d0a0ae', '#ecc8d0', '#fff0f4'), inner: R5('#d0b0b8', '#f0e0e4', '#ffffff'), trim: R5('#8a2a4a', '#b8406a', '#e06890', '#f8a0c0'), sash: R5('#8a2a4a', '#b8406a', '#e06890'), skirt: 1 },
  nun: { g: 'nu', hair: 'green', knot: 1, long: 2, pin: '#c8d8a0', robe: R5('#4a5a3a', '#6a7c52', '#8ca06e', '#b0c490', '#d8e8b8'), inner: R5('#b8b2a4', '#e8e2d2', '#ffffff'), trim: R5('#2a3a1a', '#3e5228', '#566e3a', '#74904e'), sash: R5('#2a3a1a', '#3e5228', '#566e3a'), skirt: 1 },
  hunter: { hair: 'brown', band: '#3a5a2a', long: 1, robe: R5('#2a1e12', '#463220', '#644a30', '#846444', '#a8865c'), inner: R5('#6a5a40', '#8a7a5a', '#aa9a78'), trim: R5('#1a3a1a', '#2a5a2a', '#3e7a3a', '#5a9a50'), sash: R5('#4a2a14', '#6a4022', '#8a5a32') },
};
const EYE = [hexv('#14101c'), hexv('#6a2a3a'), hexv('#ffffff')];

// head and hair, drawn at scale k round (hx, hy): shared by the walking sprite and the portraits
function drawHead(s, L, hx, hy, k, look = 'side', blink = 0, layer = 'all') {
  const H = HAIR[L.hair], P = (x, y) => [hx + x * k, hy + y * k], E = (x, y, rx, ry, f) => s.ell(hx + x * k, hy + y * k, rx * k, ry * k, f), Q = (pts, f) => s.poly(pts.map(([x, y]) => P(x, y)), f);
  // long hair behind the head, falling past the shoulders in locks
  if (L.long && layer !== 'front') for (let i = 0; i < 5; i++) { const x0 = -6.4 + i * 3, len = (L.long === 2 ? 22 : 14) - Math.abs(i - 2) * 2; Q([[x0, -2], [x0 + 3.2, -2], [x0 + 2.8 + (i - 2) * .4, len * .7], [x0 + 1.6 + (i - 2) * .8, len], [x0 + .2 + (i - 2) * .4, len * .8]], (nx, ny, x, y) => { const h = hash(Math.round(x / 1.5), i); return h > .78 ? H[2] : h > .35 ? H[1] : H[0]; }); }
  if (layer === 'back') return;
  s.rect(...P(-1.6, 4.6), Math.ceil(3.4 * k), Math.ceil(2.4 * k), SKIN[1]);
  E(0, 0, 5.4, 5.6, (nx, ny) => nx > .5 || (ny > .5 && nx > .1) ? SKIN[1] : SKIN[2]);
  // cap of hair with soft highlights, bangs that fall in points
  E(-.3, -2.4, 6.4, 5.2, (nx, ny) => { const t = -nx * .5 - ny * .7; return ny > .2 ? null : t > .62 ? H[4] : t > .3 ? H[3] : t > -.1 ? H[2] : H[1]; });
  for (const [bx, len, w] of [[-4.8, 3.4, 1.4], [-2.8, 2.4, 1.2], [-.6, 3, 1.4], [1.6, 2.2, 1.2], [3.6, 3.4, 1.3]]) Q([[bx, -3], [bx + w * 2, -3], [bx + w, -3 + len]], (nx, ny) => ny < -.3 ? H[3] : H[2]);
  Q([[-6.2, -3], [-4.4, -3], [-4.6, 5], [-5.8, 6.2]], H[1]); Q([[4.4, -3], [6.2, -2.4], [5.8, 5], [4.6, 4]], H[0]);
  if (L.knot) { E(-.8, -7.6, 2.4, 1.9, (nx, ny) => lit(H, nx, ny)); s.line(...P(-3.6, -8), ...P(2, -7.2), hexv(L.pin)); }
  if (L.bun) { E(-2.6, -6, 3.2, 2.7, (nx, ny) => lit(H, nx, ny)); s.px(...P(-2.6, -8.8), hexv(L.pin)); s.px(...P(-1.6, -8.6), hexv(L.pin)); }
  if (L.band) { Q([[-6, -3.4], [6, -3.4], [6, -2], [-6, -2]], hexv(L.band)); s.px(...P(-6.8, -2.6), hexv(L.band)); s.px(...P(-7.6, -1.6), hexv(L.band)); }
  // eyes: solid 2-px blocks with one glint, mouth a short dark line; nothing 1 px wide that a non-integer zoom could smear
  const ex = look === 'side' ? [-3, 1.6] : [-3.2, 1.4];
  for (const x of ex) {
    if (blink) { s.rect(...P(x, 2), Math.max(2, Math.round(2 * k)), 1, EYE[0]); continue; }
    s.rect(...P(x, .4), Math.max(2, Math.round(2 * k)), Math.max(3, Math.round(3 * k)), EYE[0]);
    s.px(...P(x + 1, .4), EYE[2]);
  }
  s.rect(...P(-.6, 4.2), Math.max(2, Math.round(2 * k)), 1, SKIN[0]);
  if (L.beard === 1) { Q([[-3, 3.6], [4, 3.6], [3.4, 6.6], [-2.4, 6.6]], H[2]); s.px(...P(.6, 4.4), H[0]); }
  if (L.beard === 2) { Q([[-3.2, 3.4], [4, 3.4], [2.6, 11], [.6, 13], [-1.4, 10]], (nx, ny) => lit(H, nx, ny, .2)); s.px(...P(.6, 4.4), H[0]); }
  // straw hat: wide cone with woven rings; the face under it in shade
  if (L.hat) {
    s.ell(hx, hy - .6 * k, 5.4 * k, 2.2 * k, (nx, ny) => ny < .2 ? mixv(SKIN[1], INK, .35) : null);
    Q([[-10.4, -3.2], [0, -12.6], [10.4, -3.2], [7, -1.6], [0, -1], [-7, -1.6]], (nx, ny, x, y) => { const r = Math.round(Math.hypot((x - hx) / k, (y - hy + 12.6 * k) / k * 1.3)); let c = lit(STRAW, nx, ny * .6, .05); if (r % 3 === 0) c = mixv(c, STRAW[0], .35); return c; });
    s.line(...P(-10, -3), ...P(10, -3), STRAW[1]); s.px(...P(0, -12.4), STRAW[4]);
  }
}

// pose: stand | walk | cast | strike | fly; f: frame. Seen from the front, turned a little to the right.
// 32 x 58, feet at (16, 56). An outer robe open over an inner one, wide sleeves, a sash with a pendant, boots.
function person(who, pose = 'stand', f = 0, view = 'front') {
  if (view === 'back') return personBack(who, pose, f);
  if (view === 'side') return personSide(who, pose, f);
  const L = LOOK[who], R = L.robe, T = L.trim, I = L.inner, s = Spr(32, 58), W = L.wide ? 1.2 : 0;
  const ph = pose === 'walk' ? f % 4 : 0, bob = (pose === 'walk' && ph % 2) || (pose === 'stand' && f % 2) ? 1 : 0, sw = pose === 'walk' ? [1, 0, -1, 0][ph] : 0;
  const sit = pose === 'sit', fl = pose === 'fly' ? Math.sin(f * 1.05) : 0, y0 = sit ? 9 : bob, S = 20 + y0, Wy = 31 + y0, H = L.skirt ? 55 : 54, sk = sw * .7 - (pose === 'fly' ? 1.5 + fl : 0);
  if (L.long) drawHead(s, L, 16.5, 12 + y0, 1, 'front', 0, 'back');
  // the sword on the back: its hilt over the far shoulder
  if (L.sword) { s.line(7, S - 6, 11, S + 1, hexv('#3a1a10')); s.line(8, S - 6, 12, S + 1, hexv('#6a2a1a')); s.rect(10, S, 4, 1, hexv('#d0a040')); s.px(7, S - 7, hexv('#d0a040')); }
  // boots, stepping
  const boot = (x, y, near) => { s.rect(x, y, 4, 3, near ? hexv('#2a1e1c') : hexv('#1a1214')); s.px(x + 3, y, hexv('#4a3a34')); s.rect(x, y + 2, 5, 1, hexv('#0e0a0a')); };
  if (sit) { /* legs crossed under the robe: drawn with the lap below */ } else if (pose === 'fly') { boot(12, 54, 0); boot(16, 54, 1); } else { boot(11.5 + sw * 1.5, 54 - (sw > 0 ? 1 : 0), 0); boot(16.5 - sw * 1.5, 54 - (sw < 0 ? 1 : 0), 1); }
  // sitting: the robe spreads over crossed legs in a wide lap
  if (sit) s.ell(16.5, 51, 12.5 + W, 5.2, (nx, ny, x, y) => { let c = lit(R, nx * .7, ny, .1); if ((x + 40) % 4 === 0 && ny > -.2) c = mixv(c, R[0], .4); if (ny > .7) c = T[1]; return c; });
  // the outer robe below the sash: folds, a hem trim, the inner robe showing down the front
  if (!sit) s.poly([[11 - W, Wy], [21 + W, Wy], [24.5 + W + sk, H], [7.5 - W + sk, H]], (nx, ny, x, y) => {
    const u = (y - Wy) / (H - Wy), cxx = 16.8 + sk * u, half = .5 + u * 1.7;
    if (Math.abs(x + .5 - cxx) < half) return y >= H - 1 ? I[0] : lit(I, nx * .4, 0, .25 - u * .3);
    if (Math.abs(x + .5 - cxx) < half + 1) return T[2];
    let c = lit(R, nx, ny * .35, .08);
    if ((x - Math.round(sk * u) + 40) % 4 === 0 && u > .15) c = mixv(c, R[0], .5);
    if (nx < -.82) c = R[4];
    if (y === H - 4 || y === H - 5) c = (x + y) % 3 === 0 ? T[3] : T[1];
    if (y >= H - 2) c = y === H - 1 ? T[0] : T[2];
    return c;
  });
  // torso: the robe across the chest, crossed collars, the sash and its knot
  s.poly([[9.5 - W, S + 1.5], [12, S], [20, S], [22.5 + W, S + 1.5], [21 + W * .6, Wy], [11 - W * .6, Wy]], (nx, ny) => lit(R, nx, ny * .5, .12));
  for (let k = 0; k <= 7; k++) { s.px(12.5 + k * .65, S + k, T[3]); s.px(13.3 + k * .65, S + k, T[2]); s.px(20 - k * .6, S + k * .8, I[2]); s.px(19.2 - k * .6, S + k * .8, I[1]); }
  s.px(16, S, SKIN[1]); s.px(17, S, SKIN[1]); s.px(16.5, S + 1, SKIN[0]);
  s.line(20, S + 5, 18, Wy - 3, R[1]); s.line(11 - W * .6, S + 3, 11 - W * .6, Wy - 3, R[4]);
  s.rect(10.5 - W * .6, Wy - 2, 11 + W * 1.2, 3, (x, y) => y === Wy - 2 ? L.sash[2] : L.sash[1]);
  s.rect(15, Wy - 2, 3, 3, hexv('#c89a3a')); s.px(16, Wy - 1, hexv('#f0d070'));
  if (L.strap) for (let k = 0; k < 12; k++) { s.px(11 + k * .85, S + k * .95, L.sash[2]); s.px(11 + k * .85, S + 1 + k * .95, L.sash[0]); }
  // the pendant at the hip: a jade disc on a red cord
  s.px(19.5, Wy + 1, hexv('#a02020')); s.px(19.5, Wy + 2, hexv('#a02020')); s.ell(19.5, Wy + 4, 1.4, 1.4, (nx, ny) => ny < 0 ? hexv('#9ae0b0') : hexv('#3a9a6a')); s.line(19, Wy + 6, 18.5, Wy + 9, hexv('#c03030'));
  // wide sleeves with trimmed cuffs, hands peeking out
  const sleeve = (pts, near, hand, cuff) => { s.poly(pts, (nx, ny) => near ? lit(R, nx, ny * .6, .2) : mixv(R[1], R[2], .4)); s.line(cuff[0], cuff[1] - 1, cuff[2], cuff[3] - 1, T[near ? 3 : 2]); s.line(cuff[0], cuff[1], cuff[2], cuff[3], T[near ? 2 : 1]); if (hand) s.ell(hand[0], hand[1], 1.3, 1.3, SKIN[near ? 2 : 1]); };
  if (sit) {
    sleeve([[9.5 - W, S + 2], [12.5, S + 2], [15.5, S + 11], [14, S + 13], [8.5 - W, S + 10]], 0, null, [14, S + 13, 9, S + 10]);
    sleeve([[20, S + 1.5], [22.5 + W, S + 2], [24 + W, S + 10], [19, S + 13], [17.5, S + 11]], 1, null, [19, S + 13, 24, S + 10]);
    s.ell(16.5, S + 12, 2.2, 1.4, SKIN[2]);
  } else if (pose === 'cast') {
    sleeve([[9.5 - W, S + 2], [12.5, S + 2], [17, S + 8], [16, S + 11], [10, S + 9]], 0, [16.5, S + 10], [16, S + 11, 11, S + 9]);
    sleeve([[19.5, S + 1], [22.5 + W, S + 2], [28, S + 5], [27, S + 9], [21, S + 9]], 1, [28.5, S + 6.5], [27, S + 9, 28, S + 5]);
  } else if (pose === 'strike') {
    sleeve([[9.5 - W, S + 2], [12, S + 2], [11.5, S + 12], [7.5 - W, S + 14], [7, S + 10]], 0, [9, S + 14], [7.5, S + 14, 11.5, S + 12]);
    sleeve([[19.5, S + 1], [22.5 + W, S + 2], [28.5, S + 4], [28, S + 8], [21, S + 8]], 1, [28.5, S + 5.5], [28, S + 8, 28.5, S + 4]);
  } else {
    const a = pose === 'walk' ? sw * 1.4 : pose === 'fly' ? -1.5 : 0;
    sleeve([[9.5 - W, S + 2], [12, S + 2], [11.6 - a, S + 13], [7 - W - a, S + 15], [6.8 - W - a, S + 10]], 0, [9 - W - a, S + 15], [7 - W - a, S + 15, 11.6 - a, S + 13]);
    sleeve([[20, S + 1.5], [22.5 + W, S + 2], [25.5 + W + a, S + 11], [25 + W + a, S + 15], [20.4 + a, S + 13]], 1, [23.5 + W + a, S + 15], [20.4 + a, S + 13, 25 + W + a, S + 15]);
  }
  drawHead(s, L, 16.5, 12 + y0, 1, 'front', pose === 'cast', 'front');
  // two locks over the shoulders in front
  if (L.long) { const Hh = HAIR[L.hair]; for (const x of [10.5, 21.5]) for (let k = 0; k < (L.long === 2 ? 9 : 6); k++) { s.px(x + (x < 16 ? -k * .1 : k * .1), 17 + y0 + k, Hh[k % 3 ? 1 : 2]); s.px(x + (x < 16 ? 1 : -1), 17 + y0 + k, Hh[0]); } }
  return s.done();
}
// the same person seen from behind, for walking away up the screen: hair and hat, the sword across the back
function personBack(who, pose, f) {
  const L = LOOK[who], R = L.robe, T = L.trim, s = Spr(32, 58), W = L.wide ? 1.2 : 0, Hh = HAIR[L.hair];
  const ph = pose === 'walk' ? f % 4 : 0, bob = (pose === 'walk' && ph % 2) || (pose === 'stand' && f % 2) ? 1 : 0, sw = pose === 'walk' ? [1, 0, -1, 0][ph] : 0;
  const y0 = bob, S = 20 + y0, Wy = 31 + y0, H = L.skirt ? 55 : 54, sk = sw * .7, hx = 16, hy = 12 + y0;
  const boot = (x, y) => { s.rect(x, y, 4, 3, hexv('#1a1214')); s.rect(x, y + 2, 4, 1, hexv('#0e0a0a')); };
  boot(11.5 - sw * 1.5, 54 - (sw < 0 ? 1 : 0)); boot(16.5 + sw * 1.5, 54 - (sw > 0 ? 1 : 0));
  s.poly([[11 - W, Wy], [21 + W, Wy], [24.5 + W + sk, H], [7.5 - W + sk, H]], (nx, ny, x, y) => { const u = (y - Wy) / (H - Wy); let c = lit(R, -nx, ny * .35, .02); if (Math.abs(x + .5 - 16 - sk * u) < .6) c = R[0]; else if ((x - Math.round(sk * u) + 40) % 4 === 0 && u > .15) c = mixv(c, R[0], .5); if (y === H - 4 || y === H - 5) c = (x + y) % 3 === 0 ? T[3] : T[1]; if (y >= H - 2) c = y === H - 1 ? T[0] : T[2]; return c; });
  s.poly([[9.5 - W, S + 1.5], [12, S], [20, S], [22.5 + W, S + 1.5], [21 + W * .6, Wy], [11 - W * .6, Wy]], (nx, ny) => lit(R, -nx * .6, ny * .5, .06));
  s.rect(10.5 - W * .6, Wy - 2, 11 + W * 1.2, 3, (x, y) => y === Wy - 2 ? L.sash[2] : L.sash[1]);
  // the sash tied in a bow at the back, its ends hanging
  s.ell(14, Wy - 1, 2, 1.5, L.sash[2]); s.ell(18, Wy - 1, 2, 1.5, L.sash[2]); s.rect(15.5, Wy - 2, 2, 3, L.sash[0]); s.line(15, Wy + 1, 14, Wy + 7, L.sash[1]); s.line(17, Wy + 1, 18, Wy + 6, L.sash[1]);
  const a = pose === 'walk' ? -sw * 1.4 : 0;
  for (const [x0, x1, x2, sd] of [[9.5 - W, 12, 7 - W, -1], [20, 22.5 + W, 25.5 + W, 1]]) { const dx = sd < 0 ? a : -a; s.poly([[x0, S + 2], [x1, S + 2], [sd < 0 ? 11.6 + dx : x2 + dx, S + 13], [sd < 0 ? x2 + dx : 20.4 + dx, S + 14], [sd < 0 ? x2 - .2 + dx : x2 - .5 + dx, S + 10]], (nx, ny) => sd < 0 ? lit(R, nx, ny * .6, .15) : R[1]); }
  // hair: the back of the head, long hair falling down the back in locks
  s.ell(hx, hy - 1, 6.3, 6.4, (nx, ny) => { const t = -nx * .5 - ny * .7; return t > .55 ? Hh[3] : t > .15 ? Hh[2] : Hh[1]; });
  if (L.long) { const len = L.long === 2 ? 24 : 15; s.poly([[hx - 6, hy + 1], [hx + 6, hy + 1], [hx + 5, hy + len - 3], [hx + 2, hy + len], [hx - 2, hy + len - 1], [hx - 5, hy + len - 4]], (nx, ny, x, y) => { const h = hash(Math.round(x / 1.5), 7); return h > .75 ? Hh[2] : h > .3 ? Hh[1] : Hh[0]; }); }
  if (L.knot) s.ell(hx, hy - 7.5, 2.4, 1.9, (nx, ny) => lit(Hh, nx, ny)); if (L.bun) s.ell(hx, hy - 6, 3.2, 2.7, (nx, ny) => lit(Hh, nx, ny));
  if (L.band) s.rect(hx - 6, hy - 2, 12, 1, hexv(L.band));
  // the sword across the back, hilt over the right shoulder
  if (L.sword) { s.line(22, S - 6, 11, Wy + 6, hexv('#3a1a10')); s.line(23, S - 6, 12, Wy + 6, hexv('#6a2a1a')); s.rect(19, S - 2, 4, 1, hexv('#d0a040')); s.px(23, S - 7, hexv('#d0a040')); }
  if (L.strap) for (let k = 0; k < 12; k++) s.px(21 - k * .85, S + k * .95, L.sash[2]);
  if (L.hat) { const P = (x, y) => [hx + x, hy + y]; s.poly([[-10.4, -3.2], [0, -12.6], [10.4, -3.2], [7, -1.6], [0, -1], [-7, -1.6]].map(([x, y]) => P(x, y)), (nx, ny, x, y) => { const rr = Math.round(Math.hypot(x - hx, (y - hy + 12.6) * 1.3)); let c = lit(STRAW, nx, ny * .6, .05); if (rr % 3 === 0) c = mixv(c, STRAW[0], .35); return c; }); s.line(...P(-10, -3), ...P(10, -3), STRAW[1]); }
  return s.done();
}
// the same person in profile, facing right (flipped for left): for walking across the screen
function personSide(who, pose, f) {
  const L = LOOK[who], R = L.robe, T = L.trim, I = L.inner, s = Spr(32, 58), W = L.wide ? 1 : 0, Hh = HAIR[L.hair];
  const ph = pose === 'walk' ? f % 4 : 0, bob = (pose === 'walk' && ph % 2) || (pose === 'stand' && f % 2) ? 1 : 0, sw = pose === 'walk' ? [1, 0, -1, 0][ph] : 0;
  const y0 = bob, S = 20 + y0, Wy = 31 + y0, H = L.skirt ? 55 : 54, hx = 16.5, hy = 12 + y0;
  // long hair down the back, behind everything
  if (L.long) { const len = L.long === 2 ? 22 : 14; s.poly([[hx - 5.5, hy - 1], [hx + .5, hy - 1], [hx - 1, hy + len], [hx - 4, hy + len - 2], [hx - 6.5, hy + len - 6]], (nx, ny, x, y) => { const h = hash(Math.round(y / 2), x); return h > .75 ? Hh[2] : h > .3 ? Hh[1] : Hh[0]; }); }
  // sword on the back: hilt up behind the head
  if (L.sword) { s.line(10, S - 6, 17, Wy + 4, hexv('#3a1a10')); s.line(11, S - 6, 18, Wy + 4, hexv('#6a2a1a')); s.rect(11, S - 1, 3, 1, hexv('#d0a040')); s.px(9, S - 7, hexv('#d0a040')); }
  // far arm swinging opposite the near one
  const a = pose === 'walk' ? sw * 3 : pose === 'fly' ? -2 : 0;
  s.poly([[14, S + 2], [17.5, S + 2], [16.5 - a, S + 13], [13.5 - a, S + 13]], mixv(R[1], R[0], .3));
  // legs: the far boot behind, the near boot in front, stepping
  const boot = (x, y, near) => { s.rect(x, y, 5, 3, near ? hexv('#2a1e1c') : hexv('#141012')); s.px(x + 4, y + 1, hexv('#4a3a34')); s.rect(x, y + 2, 6, 1, hexv('#0e0a0a')); };
  if (pose === 'fly') { boot(13, 53, 0); boot(15, 54, 1); } else { boot(13.5 - sw * 3, 54 - (sw < 0 ? 1 : 0), 0); boot(13.5 + sw * 3, 54 - (sw > 0 ? 1 : 0), 1); }
  // the robe below the sash: the front hem kicked forward by the step, folds running down
  const kf = sw * 1.6, kb = -sw * 1.2;
  s.poly([[12.5, Wy], [20, Wy], [22.5 + W + Math.max(kf, kb), H], [9.5 - W + Math.min(kf, kb), H]], (nx, ny, x, y) => {
    const u = (y - Wy) / (H - Wy); let c = lit(R, nx * .8, ny * .3, .06);
    if (x >= 19 + u * 2.5) c = lit(I, 0, 0, .1 - u * .2);
    if ((x + 40) % 4 === 1 && u > .2) c = mixv(c, R[0], .45);
    if (y === H - 4 || y === H - 5) c = (x + y) % 3 === 0 ? T[3] : T[1];
    if (y >= H - 2) c = y === H - 1 ? T[0] : T[2];
    return c;
  });
  // torso, crossed collar seen from the side, sash with its knot at the front
  s.poly([[12, S + 1], [13.5, S], [19, S], [20.5, S + 2], [20.5, Wy], [12.5, Wy]], (nx, ny) => lit(R, nx * .7, ny * .5, .12));
  for (let k = 0; k < 7; k++) { s.px(19.5 - k * .35, S + k, T[2]); s.px(20 - k * .35, S + k, I[1]); }
  s.rect(17, S - 1, 2, 2, SKIN[1]);
  s.rect(12, Wy - 2, 9, 3, (x, y) => y === Wy - 2 ? L.sash[2] : L.sash[1]); s.rect(19, Wy - 2, 2, 3, hexv('#c89a3a'));
  s.ell(15, Wy + 4, 1.2, 1.2, (nx, ny) => ny < 0 ? hexv('#9ae0b0') : hexv('#3a9a6a'));
  if (L.strap) for (let k = 0; k < 11; k++) s.px(13 + k * .6, S + k, L.sash[2]);
  // near arm, wide sleeve with a trimmed cuff and the hand
  s.poly([[14.5, S + 1.5], [19, S + 2], [19.5 + a, S + 12], [17 + a, S + 15], [13.5 + a - W, S + 13]], (nx, ny) => lit(R, nx, ny * .6, .2));
  s.line(13.5 + a - W, S + 13, 17 + a, S + 15, T[2]); s.ell(18.5 + a, S + 14.5, 1.3, 1.3, SKIN[2]);
  // the head in profile: face to the right, hair over the back and the crown
  s.ell(hx + .5, hy, 5.4, 5.6, (nx, ny) => nx > .3 ? SKIN[2] : SKIN[1]);
  s.px(hx + 6, hy + 1, SKIN[2]); s.px(hx + 6, hy + 2, SKIN[1]);
  s.ell(hx - .8, hy - 1.6, 5.6, 5, (nx, ny) => { if (nx > .45 && ny > -.1) return null; const t = -nx * .4 - ny * .7; return t > .6 ? Hh[4] : t > .25 ? Hh[3] : t > -.1 ? Hh[2] : Hh[1]; });
  s.poly([[hx - 5.6, hy - 2], [hx - 1, hy - 2], [hx - 2, hy + 5], [hx - 5, hy + 4]], Hh[1]);
  s.poly([[hx + 1, hy - 4], [hx + 5.4, hy - 3], [hx + 3, hy - .6]], Hh[2]);
  s.rect(hx + 2.5, hy + .4, 2, 3, EYE[0]); s.px(hx + 3.5, hy + .4, EYE[2]);
  s.rect(hx + 4, hy + 4, 2, 1, SKIN[0]);
  if (L.knot) { s.ell(hx - 1.5, hy - 7.2, 2.4, 1.9, (nx, ny) => lit(Hh, nx, ny)); s.line(hx - 4.5, hy - 7.6, hx + 1, hy - 6.8, hexv(L.pin)); }
  if (L.bun) { s.ell(hx - 4.5, hy - 4, 3, 2.6, (nx, ny) => lit(Hh, nx, ny)); s.px(hx - 4.5, hy - 6.6, hexv(L.pin)); }
  if (L.band) { s.rect(hx - 5.6, hy - 3.2, 11, 1, hexv(L.band)); s.px(hx - 6.6, hy - 2, hexv(L.band)); s.px(hx - 7.4, hy - 1, hexv(L.band)); }
  if (L.beard === 1) s.poly([[hx + 1.5, hy + 3.4], [hx + 6, hy + 3.6], [hx + 5, hy + 6.6], [hx + 2, hy + 6]], Hh[2]);
  if (L.beard === 2) s.poly([[hx + 1, hy + 3.2], [hx + 6.2, hy + 3.4], [hx + 4, hy + 12], [hx + 2.4, hy + 13], [hx + .6, hy + 8]], (nx, ny) => lit(Hh, nx, ny, .2));
  if (L.hat) {
    const P = (x, y) => [hx + x, hy + y];
    s.ell(hx + 2, hy - .6, 4, 2, (nx, ny) => ny < .2 ? mixv(SKIN[1], INK, .35) : null);
    s.poly([[-10, -3.2], [.6, -12.6], [11, -3.2], [7.4, -1.6], [.6, -1], [-6.6, -1.6]].map(([x, y]) => P(x, y)), (nx, ny, x, y) => { const rr = Math.round(Math.hypot(x - hx - .6, (y - hy + 12.6) * 1.3)); let c = lit(STRAW, nx, ny * .6, .05); if (rr % 3 === 0) c = mixv(c, STRAW[0], .35); return c; });
    s.line(...P(-9.6, -3), ...P(10.6, -3), STRAW[1]);
  }
  return s.done();
}
const flipCache = new WeakMap();
function flipped(c) { let f = flipCache.get(c); if (!f) { f = document.createElement('canvas'); f.width = c.width; f.height = c.height; const g = f.getContext('2d'); g.scale(-1, 1); g.drawImage(c, -c.width, 0); flipCache.set(c, f); } return f; }

// a round portrait: head and shoulders at 2.6 times the scale, 48 x 48
function portrait(who) {
  const L = LOOK[who], R = L.robe, s = Spr(48, 48), k = 2.6;
  s.poly([[4, 48], [9, 38], [18, 34], [30, 34], [39, 38], [44, 48]], (nx, ny) => lit(R, nx, ny, .15));
  for (let i = 0; i < 10; i++) { s.px(21 + i * .5, 34 + i, L.inner[2]); s.px(27 - i * .5, 34 + i, L.inner[1]); s.px(20 + i * .5, 34 + i, L.trim[2]); s.px(28 - i * .5, 34 + i, L.trim[3]); }
  drawHead(s, L, 24, 22, k, 'front');
  return s.done();
}
// ===================== weapons =====================
function sword(len = 30, glow = 0) {
  const s = Spr(len + 2, 9), B = ramp('#5a6270', '#8e98a6', '#c8d2dc', '#f2f6fa'), G = ramp('#6a4a18', '#a87c2c', '#e0b44a', '#ffe08a');
  // grip wrapped in cord, guard, blade with a fuller and a bright edge
  for (let x = 1; x < 7; x++) { s.px(x, 3, x % 2 ? hexv('#5a1a1a') : hexv('#2a1010')); s.px(x, 4, x % 2 ? hexv('#7a2a22') : hexv('#3a1414')); }
  s.ell(1, 3.5, 1.3, 1.6, G[2]);
  s.rect(7, 1, 2, 7, (x, y) => y < 3 ? G[3] : y > 5 ? G[1] : G[2]);
  for (let x = 9; x < len; x++) { const tip = x > len - 4 ? len - x : 4; s.px(x, 3, B[3]); if (tip > 1) s.px(x, 4, B[2]); if (tip > 2) s.px(x, 5, B[1]); if (tip > 3 && x < len - 6) s.px(x, 4, x % 3 ? B[2] : B[1]); }
  s.px(len, 4, B[3]);
  s.px(0, 6, hexv('#c03a3a')); s.px(0, 7, hexv('#e06a5a')); s.px(1, 8, hexv('#c03a3a'));
  return s.done();
}

// ===================== beasts =====================
const FUR = {
  grey: { R: ramp('#262430', '#3c3a48', '#56546a', '#76748c', '#9c9ab0', '#c4c2d4'), eye: '#f0c040', belly: 3 },
  frost: { R: ramp('#5a6a80', '#7e92aa', '#a6b8cc', '#c8d6e4', '#e4eef6', '#ffffff'), eye: '#60d8ff', belly: 5 },
  blood: { R: ramp('#140e14', '#241820', '#3a2430', '#563440', '#7a4a54', '#a06a70'), eye: '#ff4040', belly: 2, mark: '#c02030' },
};
// a wolf in profile facing right; frames: 0-3 run, 4-5 stand. 70 x 46, feet at y 44.
function wolf(kind = 'grey', f = 4) {
  const F = FUR[kind], R = F.R, s = Spr(70, 46), run = f < 4, ph = f % 4, bob = run ? [0, -1, 0, 1][ph] : f % 2 ? 1 : 0;
  const fur = (c, x, y) => { const h = hash(x * 3, y * 7); return h < .18 ? mixv(c, R[0], .35) : h > .86 ? mixv(c, R[5], .3) : c; };
  // legs: far pair darker, near pair lit; a run swings them
  const leg = (x, y, ang, near) => { const c = near ? R[2] : R[1], dx = Math.sin(ang) * 6; s.poly([[x - 3.5, y], [x + 3, y], [x + 1.5 + dx * .5, y + 8], [x + dx, y + 15], [x - 2 + dx, y + 15], [x - 2 + dx * .5, y + 8]], (nx, ny, X, Y) => fur(Y > y + 13 ? R[0] : c, X, Y)); s.rect(Math.round(x - 2 + dx), y + 15, 4, 1, R[0]); };
  const sw = run ? [.6, .1, -.6, -.1][ph] : 0;
  leg(22, 28 + bob, -sw, 0); leg(46, 27 + bob, sw, 0);
  // bushy tail
  const tw = run ? Math.sin(ph * 1.57) * 3 : Math.sin(f) * 1;
  s.poly([[15, 19 + bob], [9, 17 + tw * .5], [3, 20 + tw], [0, 27 + tw], [2, 26 + tw], [6, 24 + tw * .6], [11, 26 + bob], [16, 25 + bob]], (nx, ny, x, y) => fur(x < 4 ? R[4] : lit(R, nx, ny, -.05), x, y));
  // body, chest and the ruff round the neck
  s.ell(30, 23 + bob, 17, 8.5, (nx, ny, x, y) => fur(ny > .45 ? R[F.belly] : lit(R, nx * .4, ny, -.1), x, y));
  s.ell(45, 21 + bob, 9, 9.5, (nx, ny, x, y) => fur(ny > .3 ? R[Math.min(5, F.belly + 1)] : lit(R, nx, ny, 0), x, y));
  for (let k = 0; k < 7; k++) { const a = -1.2 + k * .38, x = 46 + Math.cos(a) * 9, y = 18 + bob + Math.sin(a) * 9; s.poly([[x - 2, y - 1], [x + 2, y - 1], [x + Math.cos(a) * 4, y + Math.sin(a) * 4]], R[k % 2 ? 3 : 2]); }
  leg(28, 28 + bob, sw, 1); leg(49, 26 + bob, -sw, 1);
  // head: skull, muzzle, jaw, ears
  const hy = 13 + bob;
  s.ell(54, hy, 7.5, 6.5, (nx, ny, x, y) => fur(lit(R, nx, ny, .05), x, y));
  s.poly([[57, hy - 3], [68, hy + 1], [68, hy + 4], [57, hy + 5]], (nx, ny) => ny > .3 ? R[F.belly] : lit(R, nx * .3, ny, .1));
  s.poly([[57, hy + 4], [66, hy + 4], [62, hy + 7], [56, hy + 7]], R[Math.max(1, F.belly - 1)]);
  s.px(68, hy + 1, R[0]); s.px(68, hy + 2, R[0]); s.px(67, hy + 1, R[0]);
  s.poly([[50, hy - 4], [52, hy - 13], [56, hy - 5]], (nx, ny) => ny > 0 ? R[2] : R[3]); s.poly([[54, hy - 5], [57, hy - 12], [59, hy - 4]], R[4]);
  s.px(56, hy - 7, hexv('#c08080')); s.px(53, hy - 7, R[1]);
  // eye with its glint
  s.px(58, hy - 1, R[0]); s.px(59, hy - 1, hexv(F.eye)); s.px(60, hy - 1, R[0]); s.px(59, hy - 2, R[0]);
  s.line(57, hy + 5, 65, hy + 4, R[0]); s.px(63, hy + 5, hexv('#f0f0f0')); s.px(60, hy + 5, hexv('#f0f0f0'));
  if (F.mark) { s.line(42, 16 + bob, 50, 10 + bob, hexv(F.mark)); s.line(30, 16 + bob, 38, 14 + bob, hexv(F.mark)); s.line(57, hy - 3, 60, hy - 4, hexv(F.mark)); }
  return s.done();
}
const eyeOf = (kind, f) => { const run = f < 4, ph = f % 4, bob = run ? [0, -1, 0, 1][ph] : f % 2 ? 1 : 0; return [59, 12 + bob, FUR[kind].eye]; };

// ===================== scenery =====================
// season palettes, hue-shifted: dark steps lean blue, light steps lean yellow; bright and clean like the reference game
const SEASON = {
  spring: { grass: ramp('#3a6e3a', '#4c8a3e', '#62a444', '#7cbc4c', '#9ed260'), leaf: ramp('#1a4a34', '#246a3a', '#368a40', '#56aa48', '#88cc5c'), bloom: ramp('#a8506a', '#d0708a', '#ee9ab0', '#ffc8d6', '#fff0f4'), tuft: ramp('#2e5e34', '#40803a', '#5ea444', '#8ccc58') },
  summer: { grass: ramp('#386636', '#48803a', '#5c9a40', '#74b046', '#94c656'), leaf: ramp('#173f30', '#225e36', '#307e3a', '#4c9e42', '#7ac052'), tuft: ramp('#2c5832', '#3e7836', '#5a9a40', '#84c052') },
  autumn: { grass: ramp('#5e6638', '#787c3c', '#949440', '#b0aa48', '#cac258'), leaf: ramp('#5a2418', '#8a3a1c', '#be5a22', '#e2862c', '#f4b246'), tuft: ramp('#3e4430', '#5a6032', '#7c7c38', '#a09a42') },
  winter: { grass: ramp('#a8b4c4', '#c4ced8', '#d8e0e8', '#e8eef2', '#f8fbfd'), leaf: ramp('#2a3a3a', '#3a4c4a', '#4e605a', '#c8d4dc', '#f0f6fa'), tuft: ramp('#8a96a6', '#a6b0be', '#c4ccd6', '#e0e6ec') },
};
// flat colour bands with ordered dither only in a thin strip where two bands meet (no per-pixel grain)
const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function band(v, n, x, y, strip = .22) { const f = clamp(v, 0, .9999) * n, i = Math.floor(f), fr = f - i; return fr > 1 - strip && BAY4[(y & 3) * 4 + (x & 3)] / 16 < (fr - (1 - strip)) / strip ? Math.min(n - 1, i + 1) : i; }
// soft value for grass: two scales of smooth noise, no hash
const grassV = (x, y) => .5 + noise(x / 120, y / 120) * .26 + noise(x / 36 + 7, y / 36) * .12;
// a retaining wall of rounded stones, lit from the upper left: `since` rows below the edge it sits under, CH tall
const WSTN = ramp('#2e3036', '#4a4c52', '#6a6a6c', '#8c8a84', '#aeaa9c', '#ccc8b8');
function stoneWall(x, y, since, CH, grassTop, snow) {
  if (since < 3) return snow ? [240, 246, 250] : grassTop[since === 0 ? 4 : since === 1 ? 3 : 1];
  const rh = 9, row = Math.floor((since - 3) / rh), v = (since - 3) % rh, off = (row * 7 + Math.floor(hash(row, 5) * 9)) % 16;
  const xs = x + off, u = xs % 14;
  if (v === rh - 1 || u === 0) return WSTN[0];
  const nx = (u - 7) / 7, ny = (v - rh / 2) / (rh / 2), r = nx * nx + ny * ny;
  if (r > 1.15) return WSTN[0];
  let k = 3.2 - nx * .9 - ny * 1.2 + (hash(Math.floor(xs / 14), row + 30) - .5) * .8;
  if (r > .8) k -= 1; if (since > CH - 4) k -= 1.4;
  return WSTN[clamp(Math.round(k), 1, 5)];
}
// laid stone bricks with depth: dark mortar, a lit top-left edge and a shaded bottom-right edge on every block, rows staggered.
// P: [mortar, shade, face, face 2, light]
function brick(x, y, bw, bh, P) { const r = Math.floor(y / bh), xs = x + (r % 2) * (bw >> 1), u = xs % bw, v = y % bh, id = Math.floor(xs / bw) * 97 + r;
  if (u === 0 || v === 0) return P[0]; if (u === 1 || v === 1) return P[4]; if (u === bw - 1 || v === bh - 1) return P[1]; return hash(id, 5) > .55 ? P[3] : P[2]; }
const DIRT = ramp('#6a3a1a', '#8e5228', '#a86632', '#bc7a3e', '#cc8e50');
const STONE = ramp('#3a3a44', '#55565f', '#71727c', '#8e8f98', '#aeb0b8');
const WOOD = ramp('#2e1e14', '#4a3020', '#664430', '#845a3e', '#a87650');
const ROOF = ramp('#1e1c22', '#2c2a32', '#3c3a44', '#504e5a', '#6a6874');

// trees after the reference game: a full crown of round leaf clumps, each rimmed darker where it lies over the one behind,
// lit from the upper left; pines as stacked drooping tiers. An oak stands about twice a person's height.
function tree(season, kind, sz = 1, v = 0) {
  const S = SEASON[season], snow = season === 'winter';
  if (kind === 'pine') {
    const w = Math.round(64 * sz), h = Math.round(122 * sz), s = Spr(w, h), cx = w / 2, P = snow ? S.leaf : SEASON.summer.leaf;
    s.rect(cx - 3 * sz, h - 16 * sz, 6 * sz, 15 * sz, (x) => x < cx - 1 ? WOOD[3] : WOOD[1]);
    for (let k = 0; k < 6; k++) {
      const yb = h - 14 * sz - k * 16 * sz, r = (29 - k * 4.2) * sz, top = yb - 24 * sz;
      // a tier: a skirt of needles drooping at the edges, dark underneath, lit on the left
      s.poly([[cx - r, yb], [cx - r * .55, yb - 6 * sz], [cx, top], [cx + r * .55, yb - 6 * sz], [cx + r, yb], [cx + r * .5, yb - 2 * sz], [cx, yb + 3 * sz], [cx - r * .5, yb - 2 * sz]], (nx, ny, x, y) => {
        let v = .62 - nx * .32 - ny * .25; if (y > yb - 4 * sz) v -= .35; if ((x + y * 2) % 7 === 0 && ny > -.3) v -= .15;
        return P[clamp(band(v, 5, x, y), 0, 4)];
      });
      if (snow) s.poly([[cx - r * .7, yb - 7 * sz], [cx, top + 2], [cx + r * .45, yb - 9 * sz], [cx, yb - 11 * sz]], hexv('#f4f8fc'));
    }
    return s.done();
  }
  const w = Math.round(128 * sz), h = Math.round(150 * sz), s = Spr(w, h), cx = w / 2, cy = h - 74 * sz; // headroom so the crown is never cut
  // three looks per kind: the plain crown, a darker one, a sunnier one
  const L0 = kind === 'bloom' && season === 'spring' ? S.bloom : S.leaf, L = v === 1 ? L0.map(c => mixv(c, [10, 30, 40], .18)) : v === 2 ? L0.map(c => mixv(c, [200, 200, 80], .12)) : L0;
  // trunk with flared roots, bark lines, a fork into the crown
  s.poly([[cx - 6 * sz, cy + 18 * sz], [cx + 5 * sz, cy + 18 * sz], [cx + 6 * sz, h - 6 * sz], [cx + 13 * sz, h - 1], [cx - 14 * sz, h - 1], [cx - 7 * sz, h - 6 * sz]], (nx, ny, x) => ((x + 2) % 4 === 0 ? WOOD[0] : nx < -.2 ? WOOD[3] : nx < .3 ? WOOD[2] : WOOD[1]));
  s.line(cx - 2 * sz, cy + 20 * sz, cx - 14 * sz, cy + 4 * sz, WOOD[2]); s.line(cx + 2 * sz, cy + 20 * sz, cx + 15 * sz, cy + 6 * sz, WOOD[1]);
  if (snow && kind !== 'bloom') {
    for (let k = 0; k < 9; k++) { const a = -2.7 + k * .55, l = (30 + hash(k, 3) * 16) * sz; s.line(cx, cy + 14 * sz, cx + Math.cos(a) * l, cy + 10 * sz + Math.sin(a) * l, WOOD[1]); s.line(cx + Math.cos(a) * l * .6, cy + 10 * sz + Math.sin(a) * l * .6, cx + Math.cos(a + .4) * l * .9, cy + 10 * sz + Math.sin(a + .4) * l * .9, WOOD[2]); s.px(cx + Math.cos(a) * l, cy + 9 * sz + Math.sin(a) * l, hexv('#ffffff')); }
    return s.done();
  }
  // crown: clumps from the back and bottom to the front and top, so each front clump's dark rim reads over the next
  SEED = 31 + Math.round(sz * 10) + (kind === 'bloom' ? 7 : 0) + v * 101;
  const CL = [[-26, 10, 19], [26, 10, 19], [0, 14, 22], [-34, -6, 17], [34, -6, 17], [-18, -18, 22], [18, -18, 22], [0, -2, 26], [-8, -34, 20], [12, -32, 19], [0, -44, 14]];
  for (const [dx, dy, r] of CL) {
    const x0 = cx + (dx + (rnd() - .5) * 4) * sz, y0 = cy + (dy + (rnd() - .5) * 3) * sz, R = r * sz, back = dy > 6;
    s.ell(x0, y0, R, R * .86, (nx, ny, x, y) => {
      const d = Math.hypot(nx, ny), cell = hash((x / 3) | 0, (y / 3) | 0);
      if (d > .84 && hash(x, y) < (d - .84) * 3) return null;            // a ragged edge of leaf bunches
      if (d > .9 && (nx + ny > -.2)) return L[0];                          // rim on the shaded side
      let v = .66 - nx * .3 - ny * .42 - (back ? .2 : 0) - d * .12 + (cell - .5) * .26; // each 3 px bunch its own shade
      if (d > .62 && ny > .3) v -= .12;                                    // a darker crescent along the bottom
      return L[clamp(band(v, 5, x, y), 0, 4)];
    });
    // a few small highlight clusters near the top left of the clump, like bunches of leaves catching the light
    for (let k = 0; k < 3; k++) { const a = -2.4 + rnd() * 1.4, q = R * (.25 + rnd() * .35); s.ell(x0 + Math.cos(a) * q, y0 + Math.sin(a) * q, 2.4 * sz, 1.8 * sz, back ? L[3] : L[4]); }
  }
  if (season === 'autumn' && kind !== 'bloom') for (let k = 0; k < 14; k++) s.px(cx + (rnd() - .5) * 80 * sz, cy + (rnd() - .6) * 70 * sz, hexv('#f6d060'));
  if (kind === 'bloom') for (let k = 0; k < 30; k++) s.px(cx + (rnd() - .5) * 80 * sz, cy + (rnd() - .6) * 70 * sz, hexv('#ffffff'));
  return s.done();
}
function bush(season, r = 7) { const S = SEASON[season], s = Spr(r * 2 + 4, r * 2); s.ell(r + 2, r + 1, r + 1, r - 1, (nx, ny, x, y) => { const c = lit(S.leaf, nx, ny, 0); return hash(x, y) > .8 ? mixv(c, S.leaf[4], .5) : c; }); if (season !== 'winter') for (let k = 0; k < 4; k++) s.px(4 + rnd() * r * 1.6, 3 + rnd() * r, season === 'autumn' ? hexv('#f0b040') : hexv(k % 2 ? '#f6f0e0' : '#f0a0b8')); else s.ell(r + 1, r - 2, r * .8, 2.5, hexv('#f6f9fc')); return s.done(); }
function tuft(season, n = 9) { const T = SEASON[season].tuft, s = Spr(16, 12); for (let k = 0; k < n; k++) { const x = 2 + rnd() * 12, h = 5 + rnd() * 7, lean = (rnd() - .5) * 4; for (let j = 0; j < h; j++) s.px(x + lean * j / h, 11 - j, T[Math.min(3, Math.floor(j / h * 3.9))]); } return s.done(false); }
function house(season, w = 76) {
  const s = Spr(w, 70), snow = season === 'winter';
  // stone footing, plank walls, posts, paper windows, door
  s.rect(4, 60, w - 8, 8, (x, y) => (Math.floor(x / 6) + Math.floor(y / 4)) % 2 ? STONE[1] : STONE[2]);
  s.rect(6, 34, w - 12, 26, (x, y) => x % 5 === 0 ? WOOD[1] : y === 34 ? WOOD[0] : lit(WOOD, -.2, (y - 46) / 14, .05));
  for (const x of [6, w / 2 - 1, w - 9]) s.rect(x, 32, 3, 28, (xx) => xx === x ? WOOD[3] : WOOD[1]);
  const win = x => { s.rect(x, 40, 13, 11, WOOD[0]); s.rect(x + 1, 41, 11, 9, (xx, y) => ((xx - x) % 4 === 0 || (y - 41) % 3 === 0) ? WOOD[2] : hexv('#e8dcb8')); };
  win(11); win(w - 25);
  s.rect(w / 2 - 7, 42, 14, 18, WOOD[0]); s.rect(w / 2 - 6, 43, 6, 17, WOOD[2]); s.rect(w / 2 + 1, 43, 5, 17, WOOD[3]); s.px(w / 2 - 1, 52, hexv('#d0a040'));
  // tiled roof with upturned eaves and a ridge
  for (let y = 6; y < 34; y++) {
    const half = (w / 2 - 8) + (y - 6) * .62, curl = y > 28 ? (y - 28) * 1.2 : 0;
    for (let x = Math.round(w / 2 - half - curl); x <= Math.round(w / 2 + half + curl); x++) {
      const row = Math.floor((y - 6) / 3), col = Math.floor((x + (row % 2) * 2) / 4), u = (x + (row % 2) * 2) % 4, v = (y - 6) % 3;
      let c = v === 2 ? ROOF[0] : u === 0 ? ROOF[1] : u === 1 ? ROOF[3] : ROOF[2];
      if (snow && v < 2 && hash(col, row) > .25) c = hexv(v === 0 ? '#ffffff' : '#dce6f0');
      if (y > 30) c = mixv(c, ROOF[0], .4);
      s.px(x, y, c);
    }
  }
  s.rect(w / 2 - 22, 3, 44, 3, (x, y) => y === 3 ? ROOF[4] : ROOF[2]);
  s.poly([[w / 2 - 25, 1], [w / 2 - 20, 4], [w / 2 - 24, 6]], ROOF[3]); s.poly([[w / 2 + 25, 1], [w / 2 + 20, 4], [w / 2 + 24, 6]], ROOF[3]);
  s.poly([[2, 26], [9, 32], [4, 34], [0, 30]], ROOF[2]); s.poly([[w - 2, 26], [w - 9, 32], [w - 4, 34], [w, 30]], ROOF[2]);
  if (snow) s.rect(w / 2 - 22, 2, 44, 2, hexv('#ffffff'));
  return s.done();
}
const WINDOWS = w => [[17, 46], [w - 19, 46]];
function prop(kind, season) {
  const snow = season === 'winter';
  if (kind === 'barrel') { const s = Spr(12, 15); s.ell(6, 7.5, 5.5, 7, (nx, ny, x) => (x % 3 === 0 ? WOOD[1] : lit(WOOD, nx, 0, .1))); for (const y of [3, 11]) s.rect(1, y, 11, 1, STONE[1]); s.ell(6, 2, 4.5, 1.6, snow ? hexv('#f4f8fc') : WOOD[3]); return s.done(); }
  if (kind === 'jar') { const s = Spr(12, 14), C = ramp('#5a2a1a', '#843e24', '#a85a32', '#c87a48'); s.ell(6, 8, 5.5, 5.5, (nx, ny) => lit(C, nx, ny)); s.rect(4, 1, 5, 3, C[1]); s.rect(3, 1, 7, 1, C[2]); return s.done(); }
  if (kind === 'crate') { const s = Spr(14, 13); s.rect(1, 1, 12, 11, (x, y) => (x === 1 || x === 12 || y === 1 || y === 11 || x - y === 0 || x + y === 13) ? WOOD[1] : y < 4 ? WOOD[3] : WOOD[2]); if (snow) s.rect(1, 0, 12, 2, hexv('#f6f9fc')); return s.done(); }
  if (kind === 'wood') { const s = Spr(26, 14); for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) { const x = 5 + j * 8 + i * 4, y = 10 - i * 4; s.ell(x, y, 3.6, 3.6, WOOD[2]); s.ell(x, y, 2, 2, hexv('#d0a06a')); s.px(x, y, WOOD[3]); } return s.done(); }
  if (kind === 'fence') { const s = Spr(48, 18); for (let i = 0; i < 48; i += 6) s.rect(i + 1, 2, 3, 15, (x) => x === i + 1 ? WOOD[3] : WOOD[1]); s.rect(0, 6, 48, 2, WOOD[2]); s.rect(0, 12, 48, 2, WOOD[2]); if (snow) for (let i = 0; i < 48; i += 6) s.rect(i + 1, 1, 3, 1, hexv('#ffffff')); return s.done(); }
  if (kind === 'lamp') { const s = Spr(12, 30); s.rect(5, 6, 2, 23, WOOD[1]); s.rect(1, 4, 10, 2, WOOD[0]); s.ell(6, 11, 3.5, 4.5, (nx, ny) => ny < -.6 || ny > .6 ? hexv('#5a1a14') : nx < -.2 ? hexv('#e85a3a') : hexv('#b83224')); s.rect(3, 28, 6, 2, STONE[1]); return s.done(); }
  if (kind === 'rack') { const s = Spr(30, 24); s.rect(2, 2, 2, 22, WOOD[1]); s.rect(26, 2, 2, 22, WOOD[1]); s.rect(0, 3, 30, 1, WOOD[2]); const cl = ramp('#2c4a7a', '#3c64a0', '#5a84c0'); s.rect(6, 4, 8, 9, (x, y) => (x + y) % 5 ? cl[1] : cl[0]); s.rect(16, 4, 7, 7, hexv('#c8b890')); return s.done(); }
  if (kind === 'plot') { const s = Spr(40, 26); s.rect(0, 0, 40, 26, (x, y) => y % 6 < 2 ? DIRT[0] : DIRT[1]); if (!snow) for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = 4 + c * 6, y = 3 + r * 6; s.ell(x, y, 2.6, 2.2, (nx, ny) => lit(ramp('#3a6a2a', '#5a9a3a', '#86c05a', '#b4e07a'), nx, ny)); } else s.rect(0, 0, 40, 26, (x, y) => y % 6 < 2 ? hexv('#c8d2dc') : hexv('#eef3f7')); return s.done(); }
  if (kind === 'well') { const s = Spr(26, 30); s.ell(13, 22, 11, 6, (nx, ny, x, y) => ((Math.floor(x / 4) + Math.floor(y / 3)) % 2 ? STONE[2] : STONE[3])); s.ell(13, 20, 8, 3.5, hexv('#142030')); s.rect(3, 4, 2, 18, WOOD[1]); s.rect(21, 4, 2, 18, WOOD[1]); s.rect(1, 2, 24, 3, ROOF[2]); s.rect(12, 5, 2, 8, WOOD[3]); s.rect(10, 12, 6, 4, WOOD[2]); return s.done(); }
  if (kind === 'rock') { const s = Spr(20, 14); s.ell(10, 8, 9, 6, (nx, ny) => lit(STONE, nx, ny)); s.ell(7, 6, 3, 2, STONE[4]); if (snow) s.ell(10, 4, 6, 2, hexv('#f6f9fc')); return s.done(); }
  if (kind === 'reed') { const s = Spr(10, 16), G = ramp('#3a5a2a', '#5a7a34', '#8aa048'); for (let k = 0; k < 5; k++) { const x = 1 + k * 2; for (let j = 0; j < 10 + (k % 2) * 4; j++) s.px(x + (j > 8 ? 1 : 0), 15 - j, G[j > 6 ? 2 : 1]); s.rect(x, 2 + (k % 2) * 2, 2, 3, hexv('#7a5030')); } return s.done(false); }
  if (kind === 'flowers') { const s = Spr(10, 6); for (let k = 0; k < 5; k++) s.px(rnd() * 9, rnd() * 5, hexv(['#f6f0d8', '#f6d050', '#f08aa8', '#c8a0f0'][k % 4])); return s.done(false); }
}

// ---- village pieces after the reference: stone walls, a shrine, stone lanterns, boards ----
const WALLS = ramp('#3a3834', '#55524a', '#726e62', '#8e897a', '#aaa494');
const PLASTER = ramp('#7a2218', '#a0301e', '#c0442a', '#d86440');
function wall(len, season, h = 20) {
  const s = Spr(len, h + 6);
  // rounded stones in mortar, a few big, a few small; grass along the top
  for (let y = 4; y < h + 6; y += 5) for (let x = -(y % 10); x < len; x += 7 + Math.round(hash(x, y) * 4)) { const w = 5 + Math.round(hash(x + 1, y) * 3); s.ell(x + w / 2, y + 2.5, w / 2, 2.6, (nx, ny) => lit(WALLS, nx, ny, (hash(x, y) - .5) * .4)); }
  for (let x = 0; x < len; x++) { const t = 1 + Math.round(hash(x, 9) * 3); for (let j = 0; j < t; j++) s.px(x, 4 - j, season === 'winter' ? hexv('#f2f6fa') : SEASON[season].tuft[Math.min(3, 1 + j)]); }
  return s.done();
}
function shrine(season) {
  const w = 120, s = Spr(w, 104), snow = season === 'winter';
  // stone platform with steps
  s.rect(6, 76, w - 12, 18, (x, y) => (Math.floor(x / 9) + Math.floor((y - 76) / 6)) % 2 ? WALLS[3] : WALLS[2]);
  s.rect(6, 76, w - 12, 2, WALLS[4]);
  for (let k = 0; k < 4; k++) s.rect(w / 2 - 16 - k * 2, 92 + k * 3, 32 + k * 4, 3, (x, y) => y === 92 + k * 3 ? WALLS[4] : WALLS[2]);
  // red pillars, dark wooden panels, a lattice door
  s.rect(14, 44, w - 28, 32, (x, y) => x % 6 === 0 ? WOOD[0] : WOOD[1]);
  for (const x of [14, 36, w - 40, w - 18]) s.rect(x, 42, 4, 34, (xx) => xx === x ? PLASTER[3] : xx === x + 3 ? PLASTER[0] : PLASTER[1]);
  s.rect(w / 2 - 14, 50, 28, 26, WOOD[0]); s.rect(w / 2 - 13, 51, 26, 25, (x, y) => ((x - w / 2) % 4 === 0 || (y - 51) % 4 === 0) ? WOOD[2] : PLASTER[0]);
  s.rect(w / 2 - 12, 40, 24, 6, hexv('#2a1a10')); s.rect(w / 2 - 10, 41, 20, 4, hexv('#c8a040'));
  // heavy tiled roof that curls up at the eaves
  for (let y = 8; y < 44; y++) {
    const half = 34 + (y - 8) * .72, curl = y > 34 ? (y - 34) * 1.6 : 0;
    for (let x = Math.round(w / 2 - half - curl); x <= Math.round(w / 2 + half + curl); x++) {
      const row = Math.floor((y - 8) / 3), u = (x + (row % 2) * 2) % 4, v = (y - 8) % 3;
      let c = v === 2 ? ROOF[0] : u === 0 ? ROOF[1] : u === 1 ? ROOF[3] : ROOF[2];
      if (snow && v < 2 && hash(x >> 2, row) > .3) c = hexv(v ? '#dce6f0' : '#ffffff');
      if (y > 40) c = mixv(c, ROOF[0], .5); s.px(x, y, c);
    }
  }
  s.rect(w / 2 - 36, 4, 72, 4, (x, y) => y === 4 ? ROOF[4] : ROOF[2]);
  for (const sd of [-1, 1]) { s.poly([[w / 2 + sd * 36, 3], [w / 2 + sd * 44, -0], [w / 2 + sd * 42, 6]], ROOF[3]); s.poly([[w / 2 + sd * 58, 36], [w / 2 + sd * 64, 32], [w / 2 + sd * 62, 44]], ROOF[3]); }
  return s.done();
}
function stoneLantern(season) { const s = Spr(14, 26); s.rect(4, 20, 6, 6, WALLS[2]); s.rect(5, 12, 4, 8, WALLS[3]); s.rect(2, 9, 10, 4, WALLS[2]); s.rect(4, 10, 6, 2, hexv('#f0c060')); s.poly([[1, 9], [7, 3], [13, 9]], (nx, ny) => lit(WALLS, nx, ny)); s.px(7, 2, WALLS[4]); if (season === 'winter') s.rect(3, 3, 8, 2, hexv('#f6f9fc')); return s.done(); }
function board() { const s = Spr(24, 28); s.rect(3, 6, 2, 22, WOOD[1]); s.rect(19, 6, 2, 22, WOOD[1]); s.rect(1, 4, 22, 14, (x, y) => x === 1 || x === 22 || y === 4 || y === 17 ? WOOD[0] : WOOD[3]); for (const [x, y] of [[4, 7], [12, 8], [6, 12]]) s.rect(x, y, 6, 4, hexv('#e8dcb8')); s.px(9, 8, hexv('#a02a20')); s.rect(0, 2, 24, 2, ROOF[2]); return s.done(); }
function banner() { const s = Spr(14, 40); s.rect(1, 0, 2, 40, WOOD[1]); s.rect(0, 2, 14, 2, WOOD[2]); s.rect(3, 4, 10, 24, (x, y) => (x + y) % 7 ? hexv('#3a4a4a') : hexv('#2a3838')); s.ell(8, 14, 3, 3, hexv('#d8d0b0')); s.ell(8, 14, 1.5, 1.5, hexv('#3a4a4a')); s.poly([[3, 28], [13, 28], [8, 32]], hexv('#3a4a4a')); return s.done(); }
// a bronze incense burner on three legs, big enough to read from afar: round belly, two upright ears, a lid ring, three red sticks glowing at the tip
function burner() {
  const s = Spr(40, 46), B = ramp('#2a1c0c', '#4a3216', '#6e4c20', '#9a7030', '#c8a048', '#e8cc7a');
  for (const x of [9, 20, 31]) { s.rect(x - 2, 36, 4, 9, B[1]); s.rect(x - 3, 43, 6, 2, B[0]); }
  s.ell(20, 30, 17, 10, (nx, ny, x, y) => { const c = lit(B, nx, ny, .05); return y === 27 || y === 33 ? mixv(c, B[5], .25) : c; });
  s.rect(4, 20, 32, 4, B[4]); s.rect(4, 23, 32, 1, B[1]); s.ell(20, 21, 14, 2.6, hexv('#1a1008'));
  for (const x of [5, 35]) { s.rect(x - 1, 11, 3, 10, B[3]); s.rect(x - 3, 10, 7, 3, B[4]); }
  for (const [x, h] of [[15, 13], [20, 16], [25, 12]]) { s.rect(x, 21 - h, 1, h, hexv('#a82418')); s.rect(x, 20 - h, 1, 2, hexv('#ffb050')); }
  return s.done();
}

// a mountain: rock broken into facets (each lit by which way it faces), green on the gentle parts, pines on the crown
const ROCK = ramp('#2c2824', '#45403a', '#625a50', '#827868', '#a49884', '#c4b8a2');
function mountain(season, w, h, seed) {
  SEED = seed; const s = Spr(w, h), pk = [];
  const n = 3 + Math.floor(rnd() * 3); for (let i = 0; i <= n; i++) pk.push([i / n * w, i === 0 || i === n ? h * .82 : h * (.06 + rnd() * .3)]);
  const topAt = x => { for (let i = 0; i < n; i++) if (x <= pk[i + 1][0]) { const u = (x - pk[i][0]) / (pk[i + 1][0] - pk[i][0]), e = u * u * (3 - 2 * u); return pk[i][1] + (pk[i + 1][1] - pk[i][1]) * (u * .5 + e * .5) + Math.sin(x * .9 + seed) * 1.2 + Math.sin(x * .23) * 2; } return h; };
  const G = 13, site = (cx, cy) => [cx * G + hash(cx + seed, cy) * G, cy * G + hash(cy, cx + seed * 3) * G];
  const snow = season === 'winter', grass = snow ? ramp('#b8c4d0', '#d8e2ea', '#f4f8fc') : SEASON[season].grass.slice(0, 4);
  for (let x = 0; x < w; x++) {
    const t = topAt(x), slope = Math.abs(topAt(x + 2) - topAt(x - 2)), base = h - 1 - Math.abs(Math.sin(x / 11)) * 3;
    let pi = 0; for (let i = 1; i <= n; i++) if (Math.abs(pk[i][0] - x) < Math.abs(pk[pi][0] - x)) pi = i;
    const face = x < pk[pi][0] ? -1 : 1;
    for (let y = Math.max(0, Math.floor(t)); y < base; y++) {
      const cx = Math.floor(x / G), cy = Math.floor(y / G); let d1 = 1e9, d2 = 1e9, id = 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const [sx, sy] = site(cx + a, cy + b), d = Math.hypot(x - sx, (y - sy) * 1.3); if (d < d1) { d2 = d1; d1 = d; id = (cx + a) * 131 + cy + b; } else if (d < d2) d2 = d; }
      const v = .55 - face * .22 + (hash(id, 7) - .5) * .5 - (y - t) / h * .35;
      let c = ROCK[clamp(Math.round(v * 5), 0, 5)];
      if (d2 - d1 < 1.1) c = ROCK[0]; else if (d2 - d1 < 2 && face < 0) c = mixv(c, ROCK[5], .25);
      const green = noise(x / 16 + seed, y / 12) > .2 && slope < 3.5 && y - t < h * .55;
      if (y - t < 2.5 + (snow ? 4 : 1.5) * hash(x >> 2, 1) || (green && d2 - d1 >= 1.1)) { const gi = clamp(Math.floor((1 - (y - t) / h) * 3 + (face < 0 ? 1 : 0) + hash(x, y) * .8), 0, 3); c = grass[Math.min(grass.length - 1, gi)]; }
      if (base - y < 5) c = mixv(c, ROCK[0], .5);
      s.px(x, y, c);
    }
  }
  const tr = snow ? ramp('#24342e', '#344a40', '#e4ecf2') : ramp('#10261a', '#1a3a24', '#285030');
  for (let k = 0; k < w / 22; k++) { const x = 6 + rnd() * (w - 12), y = topAt(x) + 3 + rnd() * 10; if (noise(x / 16 + seed, y / 12) < 0) continue; for (let j = 0; j < 4; j++) s.poly([[x - 5 + j, y + 6 - j * 3], [x, y - j * 3 - 3], [x + 5 - j, y + 6 - j * 3]], (nx) => tr[nx < -.2 ? 2 : j % 2]); s.rect(x - .5, y + 6, 1, 2, WOOD[1]); }
  return s.done();
}
// ---- item icons, 16 x 16 ----
function icon(kind) {
  const s = Spr(18, 18);
  if (kind === 'salve') { const C = ramp('#4a2412', '#7a3a1c', '#a8562a', '#c87a40'); s.ell(9, 11, 6, 5.5, (nx, ny) => lit(C, nx, ny)); s.rect(5, 4, 8, 3, hexv('#e8dcb8')); s.rect(5, 6, 8, 1, hexv('#a02a20')); s.ell(9, 4, 4, 1.4, hexv('#f4ecd0')); }
  if (kind === 'meat') { const C = ramp('#8a2a2a', '#c04a4a', '#e07a70', '#f6b0a0'); s.ell(8, 10, 6.5, 5, (nx, ny) => lit(C, nx, ny)); for (let i = 0; i < 3; i++) s.line(4 + i * 3, 7, 6 + i * 3, 13, hexv('#f8e0d0')); s.rect(13, 6, 4, 3, hexv('#f0e8d8')); s.ell(16, 6, 1.6, 1.6, hexv('#f0e8d8')); }
  if (kind === 'ingot') { const C = ramp('#3a4450', '#5a6878', '#8a98a8', '#c8d2dc'); s.poly([[2, 11], [5, 6], [16, 6], [16, 11], [13, 14], [2, 14]], (nx, ny) => ny < -.2 ? C[3] : nx > .6 ? C[1] : C[2]); s.line(5, 7, 15, 7, hexv('#ffffff')); }
  if (kind === 'gourd') { const C = ramp('#6a4a14', '#9a7020', '#c89a30', '#e8c060'); s.ell(9, 12, 5.5, 5, (nx, ny) => lit(C, nx, ny)); s.ell(9, 5.5, 3.4, 3, (nx, ny) => lit(C, nx, ny)); s.rect(8, 1, 3, 2, hexv('#7a3a1a')); s.rect(6, 8, 7, 1, hexv('#c03020')); }
  if (kind === 'hide') { const C = ramp('#2a1c12', '#4a3020', '#6a4a30', '#8a6644'); s.poly([[2, 4], [7, 2], [11, 2], [16, 4], [15, 9], [16, 15], [11, 13], [7, 13], [2, 15], [3, 9]], (nx, ny, x, y) => hash(x, y) > .8 ? C[1] : lit(C, nx, ny)); }
  if (kind === 'fang') { const C = ramp('#8a8070', '#c8c0b0', '#ece6d8', '#ffffff'); s.poly([[3, 3], [8, 2], [13, 6], [15, 14], [12, 9], [6, 6]], (nx, ny) => lit(C, nx, ny)); s.rect(2, 2, 3, 3, hexv('#6a4a2a')); }
  if (kind === 'scale') { const C = ramp('#0e2a24', '#1a4a3e', '#2a6e5a', '#4aa088'); s.ell(9, 9, 6.5, 6.5, (nx, ny) => lit(C, nx, ny)); for (let r = 2; r < 6; r += 2) s.ell(9, 9 + r * .3, r, r * .5, null); s.line(6, 6, 11, 6, C[3]); }
  if (kind === 'scroll') { const C = ramp('#8a7a5a', '#c8b890', '#e8dcb8', '#fff8e0'); s.rect(3, 4, 12, 10, (x, y) => lit(C, 0, (y - 9) / 5)); s.rect(2, 3, 2, 12, hexv('#7a3a1a')); s.rect(14, 3, 2, 12, hexv('#7a3a1a')); for (let y = 6; y < 13; y += 2) s.line(5, y, 12, y, hexv('#6a5a40')); s.px(11, 11, hexv('#c03020')); s.px(12, 11, hexv('#c03020')); }
  if (kind === 'herb') { const C = ramp('#6a3a1a', '#9a5a2a', '#c88a4a', '#e8b870'); s.ell(9, 7, 6, 4, (nx, ny) => lit(C, nx, ny)); s.rect(8, 10, 2, 6, hexv('#e8dcb8')); s.ell(9, 7, 3, 1.5, C[3]); }
  if (kind === 'stone') { const C = ramp('#1a3a5a', '#2a6a9a', '#4aa0d8', '#a8e0ff'); s.poly([[9, 1], [15, 6], [13, 15], [5, 15], [3, 6]], (nx, ny) => ny < -.3 ? C[3] : nx > .3 ? C[1] : C[2]); s.line(9, 2, 9, 14, C[3]); }
  return s.done();
}

// a great censer for a sect's court, where its teleport circle used to stand; each sect its own kind (own designs):
// Hằng Hà a square four-legged ding in jade-green bronze, Huyệt Phù a round gilt tripod under a little pagoda lid, Âm Phiến a black iron cauldron with a skull face
function bigCenser(kind) {
  const s = Spr(84, 96), cx = 42;
  if (kind === 'hangnhac') { const B = ramp('#10241e', '#1e3c32', '#2e5a4a', '#467c66', '#6aa088', '#a4ccb0');
    for (const x of [14, 30, 54, 70]) { s.rect(x - 3, 70, 6, 22, (xx) => B[xx === x - 3 ? 0 : 1]); s.rect(x - 5, 90, 10, 4, B[0]); }
    s.rect(8, 36, 68, 38, (x, y) => { const c = lit(B, (x - cx) / 34, (y - 55) / 19, .05); return (y === 44 || y === 64) ? B[5] : (x - 8) % 17 === 0 ? B[1] : c; }); // the body, banded
    s.rect(4, 30, 76, 7, (x, y) => y === 30 ? B[5] : B[4]); s.rect(6, 36, 72, 1, B[0]); s.ell(cx, 32, 30, 3, hexv('#120a06'));
    for (const x of [12, 72]) { s.rect(x - 2, 12, 5, 20, B[3]); s.rect(x - 5, 10, 11, 5, B[4]); }
    s.ell(cx, 54, 9, 9, hexv('#d8b048')); s.ell(cx, 54, 6, 6, B[2]); // a gold sun on its face
  } else if (kind === 'huyendao') { const B = ramp('#3a260c', '#6a4818', '#9a7024', '#c89a3a', '#e8c25e', '#fff0a8'), P = ramp('#1a0c2a', '#2e1648', '#48266a', '#643a8e');
    for (const x of [18, 42, 66]) { s.rect(x - 3, 72, 6, 20, B[1]); s.ell(x, 92, 6, 2.5, B[0]); }
    s.ell(cx, 62, 34, 18, (nx, ny, x, y) => { const c = lit(B, nx, ny, .05); return y === 56 || y === 68 ? mixv(c, B[5], .3) : c; });
    s.rect(8, 44, 68, 5, (x, y) => y === 44 ? B[5] : B[3]); s.ell(cx, 46, 30, 3, hexv('#160a06'));
    s.poly([[18, 40], [66, 40], [56, 28], [28, 28]], (nx, ny) => lit(P, nx, ny, .1)); s.poly([[26, 28], [58, 28], [48, 16], [36, 16]], (nx, ny) => lit(P, nx, ny, .1)); // the pagoda lid
    s.rect(14, 38, 56, 3, B[4]); s.rect(22, 26, 40, 3, B[4]); s.rect(cx - 1, 4, 3, 12, B[4]); s.ell(cx + .5, 4, 4, 4, (nx, ny) => lit(B, nx, ny));
    s.ell(cx, 62, 8, 5, P[3]); s.ell(cx, 62, 3, 3, B[5]); // the eye
  } else { const B = ramp('#060808', '#121616', '#1e2424', '#2c3434', '#3e4a4a', '#5a6a68'), G = hexv('#5affb0');
    for (const x of [16, 42, 68]) { s.rect(x - 4, 70, 8, 22, B[1]); s.rect(x - 6, 90, 12, 4, B[0]); }
    s.ell(cx, 58, 36, 22, (nx, ny) => lit(B, nx, ny, .08)); s.rect(6, 38, 72, 6, (x, y) => y === 38 ? B[5] : B[3]); s.ell(cx, 40, 32, 3, hexv('#020403'));
    s.ell(cx, 60, 11, 10, hexv('#c8d0c4')); s.ell(cx - 4, 58, 3, 3, B[0]); s.ell(cx + 4, 58, 3, 3, B[0]); s.rect(cx - 4, 65, 8, 2, B[0]); s.px(cx - 4, 58, G); s.px(cx + 4, 58, G); // a skull with green eyes
    for (const x of [8, 76]) { s.rect(x - 2, 20, 4, 20, B[2]); s.ell(x, 18, 4, 5, G); s.ell(x, 19, 2, 3, hexv('#d8fff0')); } // ghost-fire on its two horns
  }
  for (const [x, h] of [[cx - 8, 20], [cx, 26], [cx + 8, 18]]) { const top = (kind === 'huyendao' ? 46 : kind === 'hangnhac' ? 30 : 38) - h; /* Huyệt Phù's: in the rim before the pagoda lid, where they show (above the lid they fell off the sprite) */ s.rect(x, top, 2, h, hexv('#a82418')); s.rect(x, top - 1, 2, 2, hexv('#ffb050')); } // three thick sticks of incense
  return s.done();
}
