// Trees after Ahn's HD-2D reference: crowns built from many small leaf bunches (light ones on the sunny upper left,
// dark ones underneath, a ragged edge), a pink cherry, a bonsai pine with flat needle pads on a twisted trunk,
// a maple that turns red in autumn, a weeping willow; and purple lupine spikes for the verges. Own drawings.
'use strict';
// a crown clump filled with leaf bunches: every 3 px cell gets its own shade, the edge breaks up
function leafClump(s, x0, y0, rx, ry, L, o = {}) {
  s.ell(x0, y0, rx, ry, (nx, ny, x, y) => {
    const d = Math.hypot(nx, ny), cell = hash((x / 3) | 0, (y / 3) | 0);
    if (d > .8 && hash(x, y) < (d - .8) * 3.2) return null;          // ragged silhouette, bunches sticking out
    let v = .64 - nx * .3 - ny * .46 - d * .14 + (cell - .5) * .34 - (o.back ? .2 : 0);
    if (d > .7 && ny > .25) v -= .16;
    if (cell > .9 && v > .4) v += .2;                                // a bunch catching the sun
    return L[clamp(Math.round(v * (L.length - 1)), 0, L.length - 1)];
  });
}
// a trunk: a chain of discs along a curve, lit on the left, with bark marks
function trunk(s, pts, w0, w1, B) {
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const t = i / n, k = t * (pts.length - 1), j = Math.min(pts.length - 2, k | 0), u = k - j, x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u, r = w0 + (w1 - w0) * t;
    s.ell(x, y, r, r * .9, (nx, ny, px, py) => (px + py * 3) % 7 === 0 ? B[0] : lit(B, nx, ny * .3));
  }
}
const SAKURA = { spring: ['#7a2a4a', '#b8487a', '#e87aa8', '#f8a8c8', '#ffd8e8', '#fff4f8'], summer: ['#6a2244', '#a8406e', '#d8689a', '#f094bc', '#ffc8dc', '#fff0f6'], autumn: ['#5a1e14', '#8a3218', '#c05a24', '#e08a3a', '#f0b860', '#ffe0a0'] };
const MAPLE = { spring: ['#163a1a', '#24602a', '#3a8a36', '#62b046', '#a0d466', '#e0f6a8'], summer: ['#12301a', '#1e4e26', '#2e7034', '#4a9440', '#7ab854', '#b8e080'], autumn: ['#4a0e0a', '#8a1a10', '#c83418', '#ec6a22', '#f8a83a', '#ffe070'] };
const WILLOW = { spring: ['#2a4a1a', '#4a7a26', '#6aa034', '#94c850', '#c0e878', '#ecffc0'], summer: ['#14321a', '#225226', '#367434', '#529a44', '#7ec05a', '#b8e488'], autumn: ['#3a3a12', '#6a6418', '#9a8a24', '#c8b03a', '#e8d060', '#fff0a0'] };
const PADS = ['#0c2620', '#163e30', '#22603e', '#3a8448', '#6aac5a', '#a8d888'];
const BARK = { sakura: ['#1e1418', '#3a282c', '#5a4044', '#7a5a58', '#9a7a70'], bonsai: ['#22141c', '#40283a', '#62424e', '#86605e', '#aa8270'], maple: ['#22160e', '#3e2a18', '#5e4026', '#7e5a36', '#9e7648'], willow: ['#20180e', '#3a2c1a', '#56422a', '#74583a', '#94744c'] };
function tree2(season, kind, sz = 1, v = 0) {
  const snow = season === 'winter', B = BARK[kind].map(hexv);
  SEED = 77 + Math.round(sz * 10) + v * 53 + kind.length * 11;
  if (kind === 'bonsai') {
    const w = Math.round(120 * sz), h = Math.round(110 * sz), s = Spr(w, h), X = f => f * sz, cx = w / 2, P = PADS.map(hexv);
    // a twisted trunk leaning left then sweeping right, with branches out to the pads
    trunk(s, [[cx + X(4), h - 2], [cx - X(10), h - X(28)], [cx + X(6), h - X(50)], [cx - X(4), h - X(72)]], X(7), X(3), B);
    for (const [a, b] of [[[cx - X(8), h - X(34)], [cx - X(40), h - X(42)]], [[cx + X(4), h - X(52)], [cx + X(38), h - X(58)]], [[cx - X(2), h - X(66)], [cx - X(28), h - X(78)]]]) trunk(s, [a, b], X(2.6), X(1.4), B);
    // flat pads of needles: light tops, dark undersides, stripes of needles
    for (const [dx, dy, rx, ry] of [[-38, -40, 24, 8], [36, -56, 26, 8], [-26, -78, 22, 7], [8, -86, 20, 7], [-4, -98, 14, 5], [22, -72, 14, 5]]) {
      const x0 = cx + X(dx), y0 = h + X(dy);
      s.ell(x0, y0, X(rx), X(ry), (nx, ny, x, y) => { const d = Math.hypot(nx, ny); if (d > .86 && hash(x, y) > .55) return null;
        let q = .7 - ny * .55 - nx * .2 + (hash((x / 2) | 0, y) - .5) * .25; if (hash(x >> 1, y) > .78) q -= .14; if (hash(x, y >> 1) > .9) q += .18; if (ny > .45) q -= .3; if (snow && ny < -.35) return hexv('#f2f6fa');
        return P[clamp(Math.round(q * 5), 0, 5)]; });
    }
    return s.done();
  }
  if (kind === 'willow') {
    const w = Math.round(130 * sz), h = Math.round(140 * sz), s = Spr(w, h), X = f => f * sz, cx = w / 2, L = WILLOW[snow ? 'autumn' : season].map(hexv);
    trunk(s, [[cx + X(2), h - 2], [cx - X(3), h - X(40)], [cx + X(2), h - X(80)]], X(7), X(4), B);
    // a dome of twigs, and from it curtains of strands hanging almost to the ground
    if (!snow) leafClump(s, cx, h - X(96), X(40), X(22), L);
    for (let k = 0; k < 46; k++) {
      const x0 = cx + (rnd() - .5) * X(84), top = h - X(100) + Math.abs(x0 - cx) * .4 + rnd() * X(8), len = X(46 + rnd() * 40), sw = (rnd() - .5) * 3;
      for (let j = 0; j < len; j++) { const t = j / len, x = x0 + sw * t * t * 4 + (x0 - cx) * t * .12, y = top + j; if (snow) { if (j % 2 === 0) s.px(x, y, B[2]); continue; }
        s.px(x, y, L[clamp(Math.round((.75 - t * .5 - (x - cx) / X(90) * .4 + (hash(k, j >> 2) - .5) * .3) * 5), 0, 5)]); if (j % 5 === 2) s.px(x + 1, y, L[2]); }
    }
    return s.done();
  }
  // sakura and maple: a spreading trunk, a crown of leaf bunches
  const w = Math.round(140 * sz), h = Math.round(156 * sz), s = Spr(w, h), X = f => f * sz, cx = w / 2, cy = h - X(72); // tall enough that the crown is never cut
  const L = (kind === 'sakura' ? SAKURA : MAPLE)[season === 'winter' ? 'autumn' : season].map(hexv);
  // the old cherries (v = 1) have a thick trunk twisting like a rope and one long low branch with its own small crown
  if (kind === 'sakura' && v === 1) { trunk(s, [[cx, h - 2], [cx + X(9), h - X(18)], [cx - X(7), h - X(34)], [cx + X(3), cy + X(10)]], X(10), X(5), B); trunk(s, [[cx - X(2), h - X(30)], [cx + X(26), h - X(40)], [cx + X(42), h - X(44)]], X(4), X(2), B); if (!snow) leafClump(s, cx + X(42), h - X(50), X(13), X(10), L, {}); }
  else trunk(s, [[cx, h - 2], [cx - X(4), h - X(26)], [cx + X(2), cy + X(10)]], X(7), X(4), B);
  for (const e of [[-30, -6], [28, -10], [-12, -30], [14, -34]]) trunk(s, [[cx, cy + X(12)], [cx + X(e[0]), cy + X(e[1])]], X(3), X(1.4), B);
  if (snow) { for (let k = 0; k < 10; k++) { const a = -2.8 + k * .5, l = X(26 + hash(k, 5) * 18); s.line(cx, cy + X(8), cx + Math.cos(a) * l, cy + Math.sin(a) * l, B[1]); s.px(cx + Math.cos(a) * l, cy + Math.sin(a) * l - 1, hexv('#f4f8fc')); } return s.done(); }
  const CL = [[-30, 8, 20], [30, 6, 20], [0, 12, 22], [-38, -10, 17], [38, -12, 17], [-18, -22, 22], [20, -24, 22], [0, -6, 26], [-6, -38, 19], [14, -40, 16]];
  for (const [dx, dy, r] of CL) leafClump(s, cx + X(dx + (rnd() - .5) * 4), cy + X(dy + (rnd() - .5) * 3), X(r), X(r * .84), L, { back: dy > 6 });
  if (kind === 'sakura' && (season === 'spring' || season === 'summer')) for (let k = 0; k < 60; k++) s.px(cx + (rnd() - .5) * X(96), cy + (rnd() - .55) * X(76), hexv(k % 3 ? '#ffffff' : '#ffc0d8'));
  return s.done();
}
// lupines: a clump of purple flower spikes with leaves at the foot
function lupine(n = 5) {
  const s = Spr(20, 22), C = ramp('#3a1a5a', '#5a2a8a', '#8a4ac0', '#b47ae0', '#dcb0f6'), G = ramp('#1e3a1a', '#2e5a26', '#4a7e34');
  for (let k = 0; k < n; k++) { const x = 3 + k * (14 / n) + rnd() * 2, h = 10 + rnd() * 8, y0 = 21 - h;
    for (let j = 0; j < h; j++) { const t = j / h, wd = t < .15 ? 0 : 1.2 * (1 - t * .3); s.px(x, y0 + j, C[clamp(Math.round(4 - t * 3 - ((j + k) % 3 === 0 ? 1 : 0)), 0, 4)]); if (wd > 1 && j % 2) { s.px(x - 1, y0 + j, C[1]); s.px(x + 1, y0 + j, C[2]); } }
    s.line(x, 21, x + (rnd() - .5) * 3, 17, G[2]); }
  for (let k = 0; k < 5; k++) s.ell(4 + k * 3, 20, 2, 1.2, G[k % 3]);
  return s.done();
}
{ for (const k of ['sakura', 'bonsai', 'maple', 'willow']) for (const se of ['spring', 'summer', 'autumn', 'winter']) { const c = tree2(se, k, 1); console.assert(c.width > 50 && c.height > 50, 'tree2', k, se); } }
{ const t0 = tree; tree = (se, k, sz = 1, v = 0) => BARK[k] ? tree2(se, k, sz, v) : t0(se, k, sz, v); }
// Ahn wants the trees softer and slighter: every crown drawn a seventh narrower, its outermost pixels half see-through,
// and its darkest shades lifted a little, so the woods read lighter and less like cut-outs
function softTree(c) { const w = Math.max(8, Math.round(c.width * .86)), h = c.height, o = document.createElement('canvas'); o.width = w; o.height = h;
  const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), d = im.data, A = i => d[i + 3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!A(i)) continue; const L = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
    if (L < 46) for (const k of [0, 1, 2]) d[i + k] = Math.round(d[i + k] + (70 - d[i + k]) * .22);
    const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1 || !A(i - 4) || !A(i + 4) || !A(i - w * 4) || !A(i + w * 4); if (edge && y < h - 18) d[i + 3] = 150; }
  g.putImageData(im, 0, 0); for (const k in c) if (!(k in o)) o[k] = c[k]; return o; }
{ const t1 = tree; tree = (se, k, sz = 1, v = 0) => softTree(t1(se, k, sz, v)); }
