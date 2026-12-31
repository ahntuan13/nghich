// The land drawn again (Ahn 31/12: vẽ lại bãi quái, thành thị, thôn, phái, thành): leafy trees and shrubs in place of the round
// balls, tiled roofs with a lit ridge and gold finials, faceted boulders, and cliffs that close the rocky grounds in place of rows
// of the same stone. Where one can walk stays exactly as it was. Drawn in code from nothing, so there is no licence to keep.
'use strict';
const LAND = (() => {
  const S4 = (x, y) => x < 0 ? 0 : x > 5 ? 5 : x | 0, near = (a, b, t) => mixv(a, b, t);
  // ---------- leaves ----------
  // one bunch of leaves: lit on its upper left, dark under its lower right
  const BUNCH = [[0, -1, 1], [1, -1, 1], [-1, 0, 1], [0, 0, 0], [1, 0, 0], [2, 0, -1], [0, 1, 0], [1, 1, -1], [-1, 1, 0]];
  // lobes [x, y, rx, ry], back ones first; every lobe is a dark heart under bunches laid from its foot up to its crown
  function crown(s, lobes, L, seed, thick = 1) {
    const top = Math.min(...lobes.map(l => l[1] - l[3])), bot = Math.max(...lobes.map(l => l[1] + l[3])), n = L.length - 1;
    lobes.forEach(([cx, cy, rx, ry], q) => {
      s.ell(cx, cy, rx * .86, ry * .86, (nx, ny, x, y) => L[ny > .2 || nx > .6 ? 0 : 1]);
      const N = Math.round(Math.max(9, rx * ry * .3 * thick)), D = [];
      for (let i = 0; i < N; i++) { const a = i * 2.39996 + q + seed, r = Math.sqrt((i + .5) / N) * (.96 + hash(i + seed, q) * .1); D.push([Math.cos(a) * r, Math.sin(a) * r, hash(i * 3 + seed, q)]); }
      D.sort((a, b) => b[1] - a[1]);
      for (const [nx, ny, h] of D) { const x = Math.round(cx + nx * rx), y = Math.round(cy + ny * ry), depth = (y - top) / (bot - top), v = .68 - nx * .24 - ny * .38 - depth * .22 + (h - .5) * .26;
        const k = v * n; for (const [dx, dy, l] of BUNCH) if ((dx + dy * 3 + i4(h) + 9) % 7) s.px(x + dx, y + dy, L[clamp(Math.round(k + l * .6), 0, n)]); }
    });
  }
  const i4 = h => (h * 4) | 0;
  const PAL = {
    oak: { spring: ramp('#16382c', '#1f5534', '#2f7a3c', '#4c9e44', '#7cc454', '#b4e47a'), summer: ramp('#122f2a', '#1a4a32', '#286c3a', '#418c40', '#6cb04c', '#a2d468'), autumn: ramp('#4a1c16', '#7c301a', '#b04e1e', '#d8782a', '#f0a43c', '#ffd470'), winter: ramp('#22343a', '#33494e', '#4c6468', '#a8bac6', '#dfe8f0', '#ffffff') },
    maple: { spring: ramp('#1a3c20', '#286028', '#3f8a34', '#68b044', '#a0d45e', '#dcf494'), summer: ramp('#163420', '#205028', '#327430', '#52983e', '#84bc52', '#bce07a'), autumn: ramp('#420a10', '#7c1414', '#b82a18', '#e2541e', '#f88c34', '#ffc868'), winter: ramp('#22343a', '#33494e', '#4c6468', '#a8bac6', '#dfe8f0', '#ffffff') },
    sakura: { spring: ramp('#6a2448', '#a4406e', '#d86a98', '#f094b8', '#ffc0d6', '#fff0f6'), summer: ramp('#5e2040', '#963a64', '#c8608c', '#e88cb0', '#ffb8d0', '#ffecf4'), autumn: ramp('#5a2012', '#8c3a16', '#c0601e', '#e48a30', '#f8b452', '#ffe08c'), winter: ramp('#22343a', '#33494e', '#4c6468', '#a8bac6', '#dfe8f0', '#ffffff') },
  };
  const NEEDLE = ramp('#0c2826', '#143c32', '#1e563c', '#2f7646', '#54984e', '#8cc068');
  const WOODY = { oak: ['#241610', '#40281a', '#624028', '#845a38', '#a87c50'], maple: BARK.maple, sakura: BARK.sakura };
  // the crown's lobes in a unit frame: x across, y up from the crown's middle; three looks to each kind
  const LOOKS = [[[-30, 12, 20], [28, 13, 20], [0, 16, 24], [-38, -6, 17], [37, -4, 18], [-20, -16, 22], [19, -14, 23], [0, -4, 24], [-10, -34, 19], [13, -33, 18], [2, -45, 13]],
    [[-26, 14, 22], [31, 9, 18], [4, 17, 22], [-40, -2, 15], [34, -13, 17], [-24, -14, 21], [12, -10, 25], [-8, -29, 21], [18, -33, 17], [-2, -44, 12]],
    [[-33, 8, 18], [25, 15, 21], [-4, 15, 24], [40, -1, 15], [-31, -14, 18], [24, -16, 21], [-8, -10, 25], [8, -34, 20], [-15, -36, 16]]];
  function leafy(season, kind, sz, v) {
    const old = kind === 'sakura' && v === 1, w = Math.round(116 * sz), h = Math.round(150 * sz), s = Spr(w, h), cx = w / 2, cy = h - 74 * sz, X = f => f * sz, B = WOODY[kind].map(hexv), snow = season === 'winter';
    let L = PAL[kind][season]; if (kind === 'oak' && v) L = L.map(c => near(c, season === 'autumn' ? v === 1 ? [120, 24, 26] : [226, 190, 70] : v === 1 ? [16, 34, 52] : [214, 206, 90], season === 'autumn' ? .3 : .14)); // no two neighbours quite the same
    // a trunk that leans and forks, its roots gripping the ground
    for (const d of [-1, 1]) trunk(s, [[cx + X(d * 13), h - 1.5], [cx + X(d * 5), h - X(7)], [cx, h - X(20)]], X(2.4), X(4), B);
    trunk(s, [[cx, h - X(3)], [cx - X(old ? 8 : 4), h - X(24)], [cx + X(3), cy + X(18)]], X(old ? 9 : 6.4), X(4.4), B);
    for (const [a, b] of [[-26, 2], [26, 0], [-9, -20], [13, -22]]) trunk(s, [[cx + X(2), cy + X(22)], [cx + X(a * .5), cy + X(b * .5 + 12)], [cx + X(a), cy + X(b)]], X(3), X(1.3), B);
    if (old) trunk(s, [[cx - X(3), h - X(30)], [cx + X(24), h - X(38)], [cx + X(38), h - X(46)]], X(3.6), X(1.8), B);
    const lobes = LOOKS[v % 3].map(([x, y, r]) => [cx + X(x), cy + X(y), X(r), X(r * .8)]);
    if (snow) { // bare boughs, a little snow lying on them
      for (let k = 0; k < 11; k++) { const a = -2.9 + k * .5 * .55, l = X(34 + hash(k, 5 + v) * 20), x1 = cx + Math.cos(a) * l, y1 = cy + X(8) + Math.sin(a) * l; trunk(s, [[cx, cy + X(12)], [cx + Math.cos(a + .2) * l * .5, cy + X(8) + Math.sin(a + .2) * l * .5], [x1, y1]], X(1.8), .6, B);
        for (const e of [-.5, .5]) s.line(cx + (x1 - cx) * .6, cy + X(8) + (y1 - cy - X(8)) * .6, cx + (x1 - cx) * .6 + Math.cos(a + e) * l * .32, cy + X(8) + (y1 - cy - X(8)) * .6 + Math.sin(a + e) * l * .32, B[1]); }
      for (let x = 0; x < w; x++) for (let y = 1, n = 0; y < cy + X(12) && n < 3; y++) if (s.get(x, y) && !s.get(x, y - 1)) { s.px(x, y - 1, [246, 250, 255]); n++; y += 3; }
      return s.done(); }
    if (old) crown(s, [[cx + X(38), h - X(50), X(15), X(10)]], L, 7); crown(s, lobes, L, 11 + v * 31 + Math.round(sz * 40));
    return s.done();
  }
  // a fir: boughs hanging in layers, each a fan of needles, lit on the left
  function pine(season, sz, v) {
    const snow = season === 'winter', w = Math.round(58 * sz), h = Math.round(122 * sz), s = Spr(w, h), cx = w / 2, L = v === 2 ? NEEDLE.map(c => near(c, [190, 200, 90], .12)) : v === 1 ? NEEDLE.map(c => near(c, [20, 50, 90], .14)) : NEEDLE;
    s.rect(cx - 2.6 * sz, h - 17 * sz, 5.4 * sz, 16 * sz, x => x < cx - 1 ? WOOD[3] : WOOD[1]);
    const T = 8; for (let k = 0; k < T; k++) { const u = k / (T - 1), y0 = h - 13 * sz - u * 92 * sz, r = (27 - u * 21) * sz * (1 + (hash(k, v) - .5) * .14), H = (17 - u * 5) * sz;
      for (let x = Math.round(cx - r); x <= cx + r; x++) { const e = Math.abs(x - cx) / r, tip = y0 - e * 2 * sz + ((x * 7 + k * 5) % 5 < 2 ? 2 : 0) * (1 - e * .4) + e * e * 5 * sz, top = y0 - H * (1 - e * .9);
        for (let y = Math.round(top); y <= tip; y++) { const d = (tip - y) / Math.max(1, tip - top); let q = .3 + d * .55 - (x - cx) / r * .24 + ((x + y * 2 + k) % 6 === 0 ? -.2 : 0) + (hash(x >> 1, y >> 1) - .5) * .22; if (y >= tip - 1) q -= .3; if (snow && d > .5 && hash(x >> 1, k) > .2) { s.px(x, y, d > .75 ? [250, 253, 255] : [206, 220, 236]); continue; } s.px(x, y, L[clamp(Math.round(q * 5), 0, 5)]); } } }
    s.rect(cx - .5, 2 * sz, 1.4, 9 * sz, L[3]); return s.done();
  }
  // an old garden pine: a bent trunk, cloud-shaped pads of needles
  function bonsai(season, sz) {
    const w = Math.round(104 * sz), h = Math.round(110 * sz), s = Spr(w, h), X = f => f * sz, cx = w / 2, B = BARK.bonsai.map(hexv), snow = season === 'winter';
    trunk(s, [[cx + X(5), h - 2], [cx - X(11), h - X(26)], [cx + X(9), h - X(50)], [cx - X(4), h - X(74)]], X(6.4), X(2.6), B); for (const d of [-9, 15]) trunk(s, [[cx + X(d), h - 2], [cx + X(3), h - X(9)]], X(2), X(3), B);
    for (const P of [[[-8, 34], [-24, 38], [-34, 44]], [[5, 50], [20, 53], [33, 60]], [[-2, 68], [-16, 73], [-25, 80]]]) trunk(s, P.map(([x, y]) => [cx + X(x), h - X(y)]), X(2.6), X(1.2), B);
    for (const [x, y, r, q] of [[-33, 43, 16, 7], [32, 59, 18, 8], [17, 72, 13, 6], [-24, 80, 17, 7], [6, 91, 18, 8]]) { crown(s, [[cx + X(x - r * .5), h - X(y - 1), X(r * .6), X(q * .75)], [cx + X(x + r * .5), h - X(y - 1), X(r * .6), X(q * .75)], [cx + X(x), h - X(y + 2), X(r * .7), X(q)]], NEEDLE, x + 90, 1.3); if (snow) s.ell(cx + X(x), h - X(y + 6), X(r * .7), X(2.4), [246, 250, 255]); }
    return s.done();
  }
  function willow(season, sz, v) {
    const w = Math.round(112 * sz), h = Math.round(140 * sz), s = Spr(w, h), X = f => f * sz, cx = w / 2, snow = season === 'winter', B = BARK.willow.map(hexv), L = WILLOW[snow ? 'autumn' : season].map(hexv).map(c => season === 'autumn' ? near(c, [120, 120, 30], .16) : c);
    trunk(s, [[cx + X(3), h - 2], [cx - X(6), h - X(34)], [cx + X(3), h - X(84)]], X(6.6), X(3.4), B); for (const d of [-9, 13]) trunk(s, [[cx + X(d), h - 2], [cx + X(1), h - X(10)]], X(2), X(3.6), B);
    for (const [a, b] of [[-26, 104], [24, 102], [-8, 116]]) trunk(s, [[cx, h - X(78)], [cx + X(a * .5), h - X(96)], [cx + X(a), h - X(b)]], X(2.8), X(1.2), B);
    if (!snow) crown(s, [[cx - X(20), h - X(104), X(22), X(14)], [cx + X(20), h - X(103), X(22), X(14)], [cx, h - X(116), X(26), X(16)]], L, 5 + v);
    for (let k = 0; k < 58; k++) { const row = k % 3, x0 = cx + ((k * .618 + v * .3) % 1 - .5) * X(92), top = h - X(112) + Math.abs(x0 - cx) * .42 + hash(2, k) * X(12), len = X(38 + hash(k, 9) * 48) * (row ? 1 : .8), lean = (x0 - cx) * .14;
      for (let j = 0; j < len; j++) { const t = j / len, x = x0 + lean * t * t + Math.sin(t * 5 + k) * 1.1, y = top + j; if (y > h - 5) break; if (snow) { if (j % 2 === 0) s.px(x, y, j % 6 ? B[2] : [236, 242, 250]); continue; }
        const q = clamp(Math.round((.74 - t * .42 - (x - cx) / X(100) * .4 - (row ? 0 : .25) + (hash(k, j >> 2) - .5) * .3) * 5), 0, 5); s.px(x, y, L[q]); if (j % 4 === 1) s.px(x + 1, y, L[Math.max(0, q - 1)]); if (j % 8 === 5) s.px(x - 1, y, L[Math.min(5, q + 1)]); } }
    return s.done();
  }
  const draw = (season, kind, sz = 1, v = 0) => kind === 'pine' ? pine(season, sz, v) : kind === 'bonsai' ? bonsai(season, sz) : kind === 'willow' ? willow(season, sz, v) : leafy(season, PAL[kind] ? kind : 'oak', sz, v);
  // a shrub: a low mound of the same leaves, berries or blossom by the season
  function shrub(season, r) {
    const s = Spr(r * 2 + 8, r * 2 + 4), cx = r + 4, y = r * 1.2 + 2, L = PAL.oak[season === 'autumn' ? 'summer' : season].map(c => season === 'autumn' ? near(c, [176, 120, 40], .38) : c);
    crown(s, [[cx - r * .5, y + r * .2, r * .62, r * .5], [cx + r * .55, y + r * .2, r * .6, r * .46], [cx, y - r * .1, r * .75, r * .66]], L, r * 17, 1.6);
    const F = { spring: ['#ffc4dc', '#ffffff'], summer: ['#ffffff', '#ffe27a'], autumn: ['#e8442a', '#ffb03a'] }[season]; if (F) for (let k = 0; k < 5; k++) s.px(cx + (hash(k, r) - .5) * r * 1.5, y + (hash(r, k) - .6) * r * .9, hexv(F[k & 1])); return s.done();
  }

  // ---------- stone ----------
  const RAMP = { G: ramp('#2b3038', '#454c56', '#666e76', '#8a9294', '#b0b6b0', '#d8dcd0'), D: ramp('#1c1c28', '#2e2e3e', '#454558', '#605f74', '#828096', '#aeaec0'), B: ramp('#2c1a16', '#4c2e22', '#704832', '#966646', '#bc8a60', '#e2b888') };
  // a boulder cut in planes: a lit cap, a mid face, a dark far side, with cracks and a little moss
  function boulderArt(w, h, R, seed, moss) {
    const s = Spr(w, h), cx = w / 2, N = 9, P = []; for (let i = 0; i < N; i++) { const a = Math.PI + i / (N - 1) * Math.PI, k = .84 + hash(i, seed) * .16; P.push([cx + Math.cos(a) * (w / 2 - 1.5) * k, h - 3 + Math.sin(a) * (h - 5) * k]); } P.push([w - 3, h - 2], [cx, h - 1], [2, h - 2]);
    const ax = cx - w * .08 + (hash(seed, 1) - .5) * 4, ay = h * .42, bx = cx + w * .16;
    s.poly(P, (nx, ny, x, y) => { const n = noise(x / 5 + seed * 9, y / 4) * .5, up = y < ay + (x - ax) * .22 + n * 3, far = x > bx + (y - ay) * .3 + n * 3; let q = up ? (far ? 3.2 : 4.4) : far ? 1.1 : 2.7; q += n * .9 - ny * .5; if (Math.abs(noise(x / 7 + seed, y / 9 + 4)) < .045) q -= 1.5; let c = R[S4(q)]; if (moss && up && n > .06) c = near(c, [86, 126, 58], .5); return c; });
    return s.done();
  }
  const ROCKS = {};
  const rock = (k, w, h) => ROCKS[k] || (ROCKS[k] = boulderArt(w, h, RAMP[(/[GDB]/.exec(k) || 'G')[0]], k.length * 7 + k.charCodeAt(k.length - 1), /G|D/.test(k) && w > 20));
  // specks of closed ground too small to be a rock are opened, in the picture and underfoot
  function specks(d, GL, block, w, h) {
    const seen = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) { if (GL[i] || seen[i]) continue; const Q = [i]; seen[i] = 1; let a = w, b = 0;
      for (let q = 0; q < Q.length; q++) { const j = Q[q], x = j % w; a = Math.min(a, x); b = Math.max(b, x); for (const n of [x && j - 1, x < w - 1 && j + 1, j - w, j + w]) if (n > 0 && n < w * h && !GL[n] && !seen[n]) { seen[n] = 1; Q.push(n); } }
      if (Q.length > 3000) continue; const by = b - a + 2, side = a > by ? -by : by;
      for (const j of Q) { GL[j] = 1; for (let k = 0; k < 3; k++) d[j * 4 + k] = d[(j + side) * 4 + k]; block[(j / w >> 2) * (w >> 2) + (j % w >> 2)] = 0; } }
  }
  // rock face: tall ribs of stone, bedding cracks across them, lit toward the lip
  const faceAt = (R, x, y, v) => { const rib = noise(x / 11 + noise(x / 30, y / 26) * .9, y / 46), fine = noise(x / 3.4, y / 11); let q = 1.1 + v * 1.9 + rib * 2 + fine * .7; if (Math.abs(rib) < .06) q -= 1.4; if (Math.abs(noise(x / 26 + 40, y / 6.5)) < .07) q -= 1; return R[clamp(Math.round(q), 0, 5)]; };
  // The rocky grounds' walls. GL: 1 where the ground is open. Ground that is not becomes a table of rock: a cracked top with grass on it,
  // steps up to a second tier away from the edge, and a tall face wherever open ground lies below. Returns 1 where a face is.
  function cliffs(d, GL, w, h, code, grass, snow) {
    const R = RAMP[code], F = new Uint8Array(w * h), T2 = new Uint8Array(w * h), E = new Uint16Array(w * h), top = grass.map(c => near(c, R[2], .5));
    const put = (i, c) => { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; };
    // how far from open ground, measured cheaply both ways along rows and columns
    for (let i = 0; i < w * h; i++) E[i] = GL[i] ? 0 : 999;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x) E[i] = Math.min(E[i], E[i - 1] + 1); if (y) E[i] = Math.min(E[i], E[i - w] + 1); }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (x < w - 1) E[i] = Math.min(E[i], E[i + 1] + 1); if (y < h - 1) E[i] = Math.min(E[i], E[i + w] + 1); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; T2[i] = E[i] > 74 + noise(x / 34, y / 30) * 26 && noise(x / 90 + 5, y / 70) > -.32 ? 1 : 0; }
    const face = (x, y, v) => faceAt(R, x, y, v);
    for (let x = 0; x < w; x++) { const H1 = 40 + noise(x / 17, 3) * 9, H2 = 26 + noise(x / 15, 8) * 7; let a = 999, b = 999;
      for (let y = h - 1; y >= 0; y--) { const i = y * w + x; a = GL[i] ? 0 : a + 1; b = T2[i] ? b + 1 : 0; if (GL[i]) continue;
        let c; if (a <= H1) { c = face(x, y, a / H1); F[i] = 1; if (a > H1 - 3) c = snow ? [250, 253, 255] : near(top[4], [255, 244, 190], .2); else if (a > H1 - 6) c = R[4]; else if (a < 4) c = near(c, [8, 8, 14], .5); }
        else if (T2[i] && b <= H2) { c = near(face(x, y + 90, b / H2), R[3], .12); F[i] = 1; if (b > H2 - 3) c = snow ? [250, 253, 255] : near(top[4], [255, 244, 190], .12); else if (b < 3) c = near(c, [8, 8, 14], .45); }
        else { const n = noise(x / 40, y / 32) * .6 + noise(x / 9, y / 8) * .4, bare = noise(x / 28 + 60, y / 22); c = bare > .16 ? R[clamp(Math.round(3 + n * 2.4 - (Math.abs(noise(x / 12 + 9, y / 10)) < .05 ? 1.6 : 0)), 1, 5)] : top[clamp(Math.round(1.7 + n * 1.8 + (hash(x, y) - .5) * .7), 0, 4)]; if (snow) c = near(c, [240, 246, 252], .7); if (T2[i]) c = near(c, [255, 246, 214], .07); else if (T2[i - w * 2] || T2[i - w * 6]) c = near(c, [10, 12, 20], .32); }
        const l = GL[i - 2] && x > 1, r = GL[i + 2] && x < w - 2; if (a > H1 && (l || r)) c = l ? R[5] : R[0]; else if (a > H1 && x > 5 && x < w - 5 && (GL[i - 5] || GL[i + 5])) c = GL[i - 5] ? R[4] : R[1]; put(i, c); } }
    // the shadow a wall throws on the ground at its foot, and rubble fallen there
    for (let x = 0; x < w; x++) { let s = 99; for (let y = 0; y < h; y++) { const i = y * w + x; if (!GL[i]) { s = 0; continue; } s++; if (s < 16) { const k = 1 - .5 * (1 - s / 16), j = i * 4; d[j] *= k; d[j + 1] *= k; d[j + 2] *= k + (1 - k) * .3; if (s < 11 && hash(x >> 1, y >> 1) > .9) put(i, R[2 + ((hash(x, y) * 3) | 0)]); } } }
    return F;
  }
  // mountains far behind a sect: three ranges, each paler than the one before it, mist lying between
  function range(x, y, dead) {
    const C = dead ? [[178, 194, 188], [112, 134, 130], [62, 84, 82]] : [[206, 206, 232], [140, 142, 186], [84, 86, 134]], sky = dead ? [206, 214, 204] : [240, 232, 244];
    const line = (k, b, a) => b - Math.abs(noise(x / (74 - k * 14) + k * 30, k)) * a - Math.abs(noise(x / 19 + k * 9, k)) * a * .22;
    for (let k = 2; k >= 0; k--) { const t = line(k, [70, 118, 176][k], [58, 62, 60][k]); if (y < t) continue; const v = (y - t) / 60, lit2 = noise(x / 13 + k * 5, (y + x * .5) / 17); let c = near(C[k], sky, Math.min(.75, v * .75)); c = near(c, lit2 > 0 ? [255, 250, 240] : [40, 40, 70], Math.abs(lit2) * .3 * Math.max(0, 1 - v)); return y - t < 5 + noise(x / 9, k) * 4 && k < 2 ? near(c, [255, 255, 255], .65) : c; }
    return near(sky, [196, 206, 232], Math.max(0, .6 - y / 90));
  }
  // a wallow: a rim of trodden earth, dark mud, a skin of water catching the sky. r2 is 1 at the edge the map knows
  const mud = (x, y, r2) => { const q = r2 + noise(x / 15, y / 11) * .26; if (q > 1.18) return null; const n = noise(x / 6, y / 4); if (q > .92) return near([128, 92, 56], [98, 66, 40], .5 + n * .5); if (q > .8) return [58, 36, 24]; const wet = noise(x / 24 + 8, y / 10); return wet > .16 ? near([84, 74, 66], [150, 156, 150], Math.max(0, wet - .3) * 2) : near([74, 48, 32], [96, 64, 42], .5 + n * .5); };

  // ---------- roofs ----------
  // rolls of tile running down from the ridge, each row's lip in shade, the whole slope brighter toward the light; gold on the ridge
  function tiled(s, cx, y0, y1, wt, wb, snow, R) {
    const H = y1 - y0, st = R.style, kc = st === 'double' ? 46 : st === 'gable' ? 10 : 28, ec = st === 'double' ? .74 : .8, mid = Math.round(y0 + H * .48), G = ramp('#6e4a12', '#b8861e', '#ecc04a', '#fff0a8'), P = wb > 60 ? 5 : 4;
    const halfAt = y => { const v = Math.max(0, (y - y0 - 4) / (H - 4)); return wt / 2 + (wb - wt) / 2 * (st === 'gable' ? v : Math.pow(v, .72)) + (st === 'double' && y > mid ? 3 : 0); };
    for (let y = y0 + 4; y < y1; y++) { const v = (y - y0 - 4) / (H - 4), half = halfAt(y);
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { const e = Math.abs(x - cx) / (wb / 2), curl = e > ec ? (e - ec) * kc : 0; if (y > y1 - 2 - Math.round(curl)) continue;
        const u = ((x - Math.round(cx)) % P + P) % P, w = (y - y0) % 5, row = (y - y0) / 5 | 0; let q = u === 0 ? .6 : u === 1 ? 3.4 : u === 2 ? 4.5 : u === 3 ? 3.2 : 2; if (w === 4) q -= 1.7; else if (w === 0) q += .5;
        q += .75 - v * 1.1 - (x - cx) / wb * 1.5 + (hash(Math.floor((x - Math.round(cx)) / P) + 60, row) - .5) * .7; if (st === 'double' && y > mid && y < mid + 6) q -= 1.6; if (y > y1 - 5) q -= .6;
        let c = R[clamp(Math.round(q), 0, 5)]; if (snow && w < 4 && noise((x - cx) / 9 + 30, row * 1.7) > -.45) c = hexv(w === 0 ? '#ffffff' : w < 3 ? '#e8eef4' : '#c4ceda'); s.px(x, y, c); }
      for (const d of [-1, 1]) { const x = Math.round(cx + d * (half - 1)); s.px(x, y, R[d < 0 ? 5 : 3]); s.px(x - d, y, R[d < 0 ? 4 : 2]); s.px(x - d * 2, y, R[0]); } } // the hips
    const eave = (y, half) => { for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { const e = Math.abs(x - cx) / half, lift = e > ec ? Math.round((e - ec) * kc) : 0, u = ((x - Math.round(cx)) % P + P) % P; s.px(x, y - lift, u === 0 ? R[1] : R[5]); s.px(x, y + 1 - lift, u === 2 ? G[2] : R[2]); s.px(x, y + 2 - lift, near(R[0], [0, 0, 0], .5)); if (snow) s.px(x, y - 1 - lift, [255, 255, 255]); } };
    if (st === 'double') eave(mid - 1, halfAt(mid - 1) + 2); eave(y1 - 1, wb / 2);
    for (const d of [-1, 1]) { const lift = Math.round((1 - ec) * kc), x = Math.round(cx + d * wb / 2); s.px(x, y1 - 2 - lift, G[2]); s.px(x + d, y1 - 3 - lift, G[3]); s.px(x - d, y1 - 2 - lift, G[1]); } // a gold tip at each corner
    s.rect(cx - wt / 2 - 2, y0, wt + 4, 5, (x, y) => y === y0 ? (snow ? [255, 255, 255] : R[5]) : y === y0 + 1 ? G[2] : y === y0 + 2 ? ((x | 0) % 6 < 2 ? G[1] : R[2]) : y === y0 + 3 ? R[1] : R[0]);
    for (const d of [-1, 1]) { const x = Math.round(cx + d * (wt / 2 + 1)); // a ridge beast at each end, its tail curling in
      for (const [a, b, c] of [[0, 3, 0], [0, 2, 1], [1, 2, 1], [1, 1, 2], [2, 1, 1], [2, 0, 2], [2, -1, 2], [1, -1, 2], [2, -2, 3], [1, -3, 2], [0, -3, 1], [0, 1, 2], [0, 0, 1], [1, 0, 3], [-1, 1, 1]]) s.px(x + a * d, y0 + b, G[c]); }
    if (wt > 60) { s.ell(cx, y0 - .4, 3, 3, (nx, ny) => ny < -.2 ? G[3] : nx > .3 ? G[1] : G[2]); for (const d of [-1, 1]) for (let k = 4; k < 9; k++) s.px(cx + d * k - .5, y0 - (k < 6 ? 1 : 0), G[1]); } // a pearl in the middle of a great hall's ridge
  }
  return { draw, shrub, rock, cliffs, specks, crag: (x, y, v) => faceAt(RAMP.D, x, y, v), range, mud, tiled };
})();
{
  const roof0 = roof, env0 = pcEnv;
  tree = (season, kind, sz = 1, v = 0) => LAND.draw(season, kind, sz, v);
  bush = (season, r = 7) => LAND.shrub(season, r);
  roof = (s, cx, y0, y1, wt, wb, snow, R = SLATE) => R.thatch ? roof0(s, cx, y0, y1, wt, wb, snow, R) : LAND.tiled(s, cx, y0, y1, wt, wb, snow, R); // the village keeps its straw
  pcEnv = k => /^(rock|peb[GDB])/.test(k) ? LAND.rock(k, PCENV_RAW[k][0], PCENV_RAW[k][1]) : env0(k);
  for (const k of ['oak', 'pine', 'maple', 'sakura', 'willow', 'bonsai']) for (const se of ['spring', 'summer', 'autumn', 'winter']) { const c = tree(se, k, .5, 1); console.assert(c.width > 20 && c.height > 40, 'lands: tree', k, se); }
  { const G = new Uint8Array(100 * 200); for (let i = 100 * 150; i < G.length; i++) G[i] = 1; const F = LAND.cliffs(new Uint8ClampedArray(100 * 200 * 4), G, 100, 200, 'G', SEASON.summer.grass, false); console.assert(F[50 + 100 * 140] === 1 && !F[50 + 100 * 160] && !F[50 + 100 * 90], 'lands: a face above the open ground only'); }
}
{ const G = new Uint8Array(40000).fill(1), b = new Uint8Array(2500); G[20100] = 0; b[25 * 50 + 25] = 1; for (let i = 0; i < 10000; i++) G[i] = 0; LAND.specks(new Uint8ClampedArray(160000), G, b, 200, 200); console.assert(G[20100] === 1 && !b[25 * 50 + 25] && !G[500], 'lands: a speck opens, a real wall stays'); }
