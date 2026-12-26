// People, second pass, after Ahn's reference sheet: a bigger head with clear eyes and brows, hair in locks,
// a layered robe (outer robe open over a darker skirt panel, shoulder caps, a red under-collar), bracers, a belt
// with a tassel, boots. 36 x 64, feet at (18, 62). Replaces person / personBack / personSide / drawHead / portrait.
'use strict';
const PW = 36, PH = 64, HK = 1.42, HY = 15; // chibi: a head a third bigger than before, as in Ahn's reference sheets (26/12)
const BRACER = ramp('#141018', '#241c26', '#362a36', '#4a3a46');
const COLLAR = hexv('#b03030');
const lowerOf = L => L.lower || L.inner, collarOf = L => L.collar ? hexv(L.collar) : COLLAR, tasselOf = (L, c) => hexv(L.tassel || c), sheathOf = (L, i) => hexv(L.sheath ? L.sheath[i] : ['#3a1a10', '#6a2a1a'][i]);

// ---------- heads ----------
function drawHead(s, L, hx, hy, k = 1, look = 'front', blink = 0, layer = 'all') {
  const H = HAIR[L.hair], P = (x, y) => [hx + x * k, hy + y * k], E = (x, y, rx, ry, f) => s.ell(hx + x * k, hy + y * k, rx * k, ry * k, f), Q = (pts, f) => s.poly(pts.map(([x, y]) => P(x, y)), f);
  const side = look === 'side', fem = L.g === 'nu';
  // long hair: one soft drape behind the head; the long cut is gathered by a ribbon at mid back and falls on as a tail
  if (L.long && (fem || L.long >= 2) && (layer !== 'front' || look === 'back')) hairDrape(s, L, H, hx, hy, k, look); // a man with a knot wears all his hair up
  if (layer === 'back') return;
  if (look === 'back') {
    E(0, -1, 7.6, 7.8, (nx, ny) => { const t = -nx * .5 - ny * .7; return t > .55 ? H[4] : t > .2 ? H[3] : t > -.2 ? H[2] : H[1]; });
    for (let i = 0; i < 5; i++) Q([[-6 + i * 3, 2], [-3.4 + i * 3, 2], [-4.6 + i * 3, 7 + (i % 2) * 2]], H[1 + (i % 2)]);
  } else {
    // face: a soft oval, lit from the upper left, the jaw a little narrower
    const fx = side ? 1.4 : 0;
    s.rect(...P(fx - 1.8, 6), Math.ceil(3.6 * k), Math.ceil(2.6 * k), SKIN[1]);
    E(fx, .6, side ? 4.6 : 6.3, 6.6, (nx, ny) => ny > .72 && Math.abs(nx) > .55 ? null : (nx > .45 || (ny > .55 && nx > 0)) ? SKIN[1] : SKIN[2]);
    if (side) { s.px(...P(fx + 4.8, 2), SKIN[2]); s.px(...P(fx + 4.8, 3), SKIN[1]); s.px(...P(fx + 4.6, 1), SKIN[2]); } // the nose
    if (side) E(fx + 1.8, 5.2, 2.3, 1.7, (nx, ny) => ny > .3 ? SKIN[1] : SKIN[2]); // the chin and jaw in profile
    // hair: a cap with a lit crown, pointed bangs, locks framing the face
    E(side ? -1.2 : -.2, -2.8, side ? 6.4 : 7.6, 6.2, (nx, ny) => { if (ny > .18) return null; if (side && nx > .5 && ny > -.3) return null; const t = -nx * .45 - ny * .75; return t > .66 ? H[4] : t > .32 ? H[3] : t > -.05 ? H[2] : H[1]; });
    if (!side) {
      // a woman's bangs fall soft and long past the cheeks; a man's are short and swept, the sides trimmed above the jaw
      const bangs = fem ? [[-6.4, 3.6, 1.5], [-4.4, 2.6, 1.4], [-2.2, 3.4, 1.6], [.2, 2.4, 1.4], [2.4, 3.2, 1.5], [4.4, 2.8, 1.4]] : [[-6.2, 2.4, 1.6], [-3.4, 1.6, 1.8], [1.2, 1.8, 1.8], [4, 2.2, 1.5]];
      for (const [bx, len, w] of bangs) Q([[bx, -3.2], [bx + w * 2, -3.2], [bx + w * (fem ? 1.1 : 1.6), -3.2 + len]], (nx, ny) => ny < -.3 ? H[3] : H[2]);
      const sl = fem ? 7.4 : 3.4; Q([[-7.4, -3], [-5.4, -3], [-5.4, sl - 2.8], [-6.4, sl], [-7.6, sl - 2.4]], (nx, ny) => ny < -.2 ? H[2] : H[1]); Q([[5.4, -3], [7.4, -2.6], [7.4, sl - 2.4], [6.4, sl], [5.4, sl - 3]], H[1]);
    } else {
      Q(fem ? [[-7.6, -3], [-.6, -3], [-1.2, 3], [-2.6, 7], [-7, 6]] : [[-7.2, -3], [-.6, -3], [-1.2, 2.4], [-2.6, 5.2], [-6.4, 3.8]], (nx, ny) => ny < -.2 ? H[2] : H[1]); // the back of the head, close to the skull
      s.px(...P(-.2, 2.4), SKIN[1]); s.px(...P(-.2, 3.4), SKIN[0] || SKIN[1]); // ear
      Q([[.6, -4.4], [5.6, -3.2], [3, -.8]], H[2]);
    }
    // eyes, chibi style (Ahn's sheets): a heavy lash line, a tall iris dark above and bright below, two glints; brows above; closed eyes are curves
    const ex = side ? [2.6] : [-4.7, 1.5], iris = mixv(hexv(L.eye || '#3a2a4a'), [90, 110, 150], .25), irisL = mixv(iris, [255, 255, 255], .45), ew = side ? 2.4 : 3.2, px1 = Math.max(1, Math.round(k * .8));
    for (const x of ex) {
      if (blink) { s.rect(...P(x, 2.6), Math.round(ew * k), px1, EYE[0]); s.px(...P(x - .3, 2), EYE[0]); s.px(...P(x + ew, 2), EYE[0]); continue; }
      s.rect(...P(x - .2, .3), Math.round((ew + .4) * k), Math.max(1, Math.round(k * .75)), EYE[0]);             // the lash line, a pixel over each side
      s.rect(...P(x, 1), Math.round(ew * k), Math.round(3.2 * k), iris);                                         // the iris
      s.rect(...P(x, 2.9), Math.round(ew * k), Math.round(1.3 * k), irisL);                                     // bright lower half
      s.rect(...P(x + ew * .3, 1.4), Math.max(1, Math.round(ew * .45 * k)), Math.max(1, Math.round(1.6 * k)), EYE[0]); // the pupil
      s.px(...P(x + .3, 1.2), EYE[2]); s.px(...P(x + .3 + 1 / k, 1.2), EYE[2]); s.px(...P(x + ew - .8, 3.2), EYE[2]); // glints
      s.rect(...P(x - .2, fem ? -1.6 : -2), Math.round((ew + .4) * k), Math.max(1, Math.round((fem ? .6 : 1) * k)), H[0]);
      if (fem) { s.px(...P(side || x > 0 ? x + ew + .3 : x - .7, -.1), EYE[0]); s.px(...P(side || x > 0 ? x + ew + .6 : x - 1, -.6), EYE[0]); } // lashes at the outer corner
    }
    if (!side && fem) { s.px(...P(-4.4, 3.8), hexv('#f2a0a0')); s.px(...P(4.2, 3.8), hexv('#f2a0a0')); }
    s.rect(...P(side ? 3.4 : -.6, 4.6), Math.max(2, Math.round(1.8 * k)), Math.max(1, Math.round(.6 * k)), hexv(fem ? '#c25a54' : '#94564a'));
    if (L.beard === 1) Q(side ? [[1.6, 4], [6.4, 4], [5.2, 7.2], [2, 6.6]] : [[-3.4, 4], [4.2, 4], [3.6, 7.4], [-2.8, 7.4]], (L.beardHair ? HAIR[L.beardHair] : H)[2]);
    if (L.beard === 2) Q(side ? [[1, 3.8], [6.6, 4], [4.4, 13], [2.6, 14], [.6, 9]] : [[-3.6, 3.8], [4.4, 3.8], [3, 12.4], [.6, 14.4], [-1.8, 11.4]], (nx, ny) => lit(L.beardHair ? HAIR[L.beardHair] : H, nx, ny, .2)); // a bald monk's beard keeps its own colour
  }
  // what sits on the head
  if (L.knot) { E(side ? -2 : -.6, -8.6, 2.8, 2.2, (nx, ny) => lit(H, nx, ny)); if (L.pin && !L.cap) { s.line(...P(-4.2, -9), ...P(2.6, -8.2), hexv(L.pin)); s.px(...P(2.8, -8.2), hexv('#ffffff')); } }
  if (L.cap) capOn(s, L, hx, hy, k, look);
  if (L.bun) { E(side ? -4 : look === 'back' ? 0 : -3, look === 'back' ? -4 : -7.2, 3.6, 3, (nx, ny) => lit(H, nx, ny)); s.px(...P(side ? -4.6 : -3, -10), hexv(L.pin)); s.px(...P(side ? -3.6 : -2, -10.2), hexv(L.pin)); }
  if (L.band) { Q([[-7.4, -4], [7.4, -4], [7.4, -2.6], [-7.4, -2.6]], hexv(L.band)); if (look !== 'front' || side) { s.line(...P(-7.6, -3), ...P(-10, 2), hexv(L.band)); s.line(...P(-7, -3), ...P(-9, 3), hexv(L.band)); } }
  if (L.hat) {
    if (look !== 'back') E(side ? 1.4 : 0, -.6, 6.2, 2.6, (nx, ny) => ny < .25 ? mixv(SKIN[1], INK, .4) : null);
    nonLa(s, hx + (side ? k : 0), hy, k, look);
  }
}

// the drape of long hair, in head units: strands two pixels wide, a sheen high on the lit side, soft ends
function hairDrape(s, L, H, hx, hy, k, look) {
  const side = look === 'side', tied = L.long === 2, tieV = 19, end = tied ? 31 : L.long === 3 ? 26 : L.g === 'nu' ? 13 : 7; // a man's short cut stops at the nape; long:3 falls loose to the waist
  const cOf = v => (side ? -3.6 - Math.max(0, v) * .14 : 0) + SWAY * Math.max(0, v) / 14 * (side ? -1 : 1), top = L.long === 3 ? (side ? 5.4 : v => v < 4 ? 8 : 6.4) : side ? 6.6 : 8.2; // loose long hair narrows behind the shoulders
  const T0 = v => typeof top === 'function' ? top(v) : top, hwOf = v => { if (!tied) return v < 0 ? T0(v) : T0(v) + v / end * .7 - (L.long === 3 && v > end - 6 ? (v - end + 6) * .5 : 0);
    if (v < 8) return T0(v); if (v < tieV) return T0(v) + (2.9 - T0(v)) * ((v - 8) / (tieV - 8)) ** .8; if (v < tieV + 1.6) return 2.9; const q = (v - tieV - 1.6) / (end - tieV - 1.6); return (3.1 + 1.6 * q) * (1 - q ** 2.4); };
  const tie = hexv(L.tie || '#e4e6ea'), tie2 = mixv(tie, [40, 40, 50], .35);
  for (let py = Math.floor(hy - 3 * k); py <= Math.ceil(hy + end * k); py++) for (let px = Math.floor(hx - 11 * k); px <= Math.ceil(hx + 9 * k); px++) {
    const u = (px + .5 - hx) / k, v = (py + .5 - hy) / k; if (v < -3 || v > end) continue;
    const c = cOf(v), hw = hwOf(v), d = (u - c) / hw; let lim = 1;
    if (!tied && v > end - 2.4) lim = 1 - (v - end + 2.4) / 2.4 * (.5 + .5 * Math.abs(Math.sin(u * 1.4))); // a wavy hem of locks
    if (Math.abs(d) > 1 || (!tied && Math.abs(Math.sin(u * 1.4)) * 2.4 < v - end + 2.4)) continue;
    if (tied && v > end - 3 && Math.abs(d) > .55 && hash(px, py) > .5) continue; // a soft, feathered tip
    let col = (Math.floor((u - c) * .62 + 9) % 2) ? H[1] : H[2];
    if (Math.abs(d) > .86) col = H[0] || H[1];
    if (v > 0 && v < 9 && d < -.05 && d > -.7) col = v > 2 && v < 6 && d < -.3 ? H[4] : H[3]; // sheen
    if (tied && v >= tieV && v < tieV + 1.6) col = v < tieV + .8 ? tie : tie2;
    s.px(px, py, col);
  }
  if (tied) for (const dx of [-1.4, 1.2]) for (let t = 0; t < 5; t++) s.px(hx + (cOf(tieV) + dx + Math.sin(t * .9 + dx) * .6) * k, hy + (tieV + 1.6 + t) * k, t < 3 ? tie : tie2); // ribbon ends
}
// a conical leaf hat (nón lá): a shallow cone over an elliptic brim, ribbed in rings and a thin rim
function nonLa(s, hx, hy, k, look) {
  const R = 13.2, B = -3.4, Hh = 10.2, ry = 2.6, yf = (q, u) => B - (1 - q) * Hh + ry * q * Math.sqrt(Math.max(0, 1 - (u / (R * q)) ** 2));
  for (let py = Math.floor(hy - 14 * k); py <= Math.ceil(hy + 0 * k); py++) for (let px = Math.floor(hx - 14 * k); px <= Math.ceil(hx + 14 * k); px++) {
    const u = (px + .5 - hx) / k, v = (py + .5 - hy) / k, q0 = Math.max(.02, Math.abs(u) / R); if (q0 >= 1) continue;
    const rim = yf(1, u);
    if (v > rim && v <= rim + 1.3 / k + .3) { s.px(px, py, Math.abs(u) > R - 2 ? STRAW[0] : mixv(STRAW[0], INK, .3)); continue; }
    if (v < yf(q0, u) || v > rim) continue;
    let a = q0, b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (yf(m, u) < v) a = m; else b = m; } const q = (a + b) / 2;
    const th = Math.asin(Math.max(-1, Math.min(1, u / (R * q)))); let c = lit(STRAW, th / 1.6 + .15, -.35 + q * .4, .08 - q * .1);
    if ((q * 7) % 1 < .16 && q > .14) c = mixv(c, STRAW[0], .45); else if (((th / Math.PI * 9) % 1 + 1) % 1 < .12 && q > .3) c = mixv(c, STRAW[1], .25);
    if (q < .1) c = STRAW[4]; s.px(px, py, c);
  }
}

// headwear of the sect by rank: a cloth wrap for servants and outer disciples, a small wooden or iron crown for inner
// disciples, silver or jade for the true disciples, a lotus crown for deacons and elders, a gold crown for the master
const CAPS = {
  khan: ['#262a34', '#3a4050', '#525a6e', '#6e7890'], moc: ['#3a2414', '#5a3a20', '#7a5230', '#9a6c44'],
  sat: ['#2a2c32', '#44464e', '#6a6c74', '#9a9ca4'], ngan: ['#5a5e66', '#8a8e98', '#c0c4cc', '#eef0f4'],
  ngoc: ['#1a5a40', '#2a8a5e', '#5cc08c', '#b8f0d0'], lien: ['#8a6a2a', '#c8a050', '#f0d890', '#fff6dc'],
  kim: ['#6a4a10', '#a8801e', '#e0b440', '#fff0a0'], tien: ['#0e2a24', '#1a4a40', '#2a6a5c', '#4a9a86'] };
function capOn(s, L, hx, hy, k, look) {
  const C = (CAPS[L.cap] || CAPS.moc).map(hexv), side = look === 'side', kx = side ? -2 : -.6, P = (x, y) => [hx + x * k, hy + y * k];
  const Q = (pts, f) => s.poly(pts.map(([x, y]) => P(x, y)), f), E = (x, y, rx, ry, f) => s.ell(hx + x * k, hy + y * k, rx * k, ry * k, f);
  if (L.cap === 'khan') { // cloth wrapped over the crown and the knot, a band at the brow, two tails behind
    E(side ? -1.8 : -.2, -4.4, side ? 7.8 : 7.9, 4.6, (nx, ny) => ny > .15 ? null : (ny < -.55 ? C[3] : (nx + 9) % .5 < .1 ? C[1] : C[2]));
    E(kx, -9, 3.2, 2.6, (nx, ny) => ny < 0 ? C[3] : C[2]);
    if (look !== 'back') s.rect(...P(side ? -6 : -7.6, -4), Math.round((side ? 10 : 15.2) * k), Math.max(1, Math.round(1.2 * k)), C[1]);
    if (look !== 'front') for (const dx of [-1, 1.2]) s.line(...P(kx + dx - (side ? 3 : 0), -7), ...P(kx + dx * 1.6 - (side ? 6 : 0), 3), C[1]);
    return;
  }
  const ribbon = L.cap === 'kim' || L.cap === 'tien';
  if (ribbon && look !== 'front') for (const dx of [-1.6, 1.6]) for (let t = 0; t < 12; t++) s.px(...P(kx + dx + Math.sin(t * .5) * .6 - (side ? t * .25 : 0), -9 + t), hexv('#f4f4f6'));
  if (L.cap === 'lien') { // three petals of a lotus round the knot
    Q([[kx - 3.6, -8.4], [kx - 4.2, -11.6], [kx - 1.4, -9.6]], C[2]); Q([[kx + 3.6, -8.4], [kx + 4.2, -11.6], [kx + 1.4, -9.6]], C[2]);
    Q([[kx - 2, -8.2], [kx, -13.2], [kx + 2, -8.2]], (nx) => nx < 0 ? C[3] : C[2]); s.rect(...P(kx - 3, -8.6), Math.round(6 * k), Math.max(1, Math.round(1.4 * k)), C[1]);
  } else if (L.cap === 'kim') { // a gold crown with a flared plate on top, a jade stone, the pin through it
    Q([[kx - 2.6, -8.2], [kx - 3, -11.4], [kx + 3, -11.4], [kx + 2.6, -8.2]], (nx, ny) => ny < -.4 ? C[3] : C[2]);
    Q([[kx - 3.8, -11.4], [kx - 2.4, -14], [kx + 2.4, -14], [kx + 3.8, -11.4]], (nx) => nx < 0 ? C[3] : C[2]);
    s.px(...P(kx, -10), hexv('#5ad8a0')); s.px(...P(kx, -12.6), hexv('#5ad8a0'));
    s.line(...P(kx - 6, -9.8), ...P(kx + 6, -9.8), C[3]); s.px(...P(kx - 6.4, -9.8), hexv('#5ad8a0')); s.px(...P(kx + 6.4, -9.8), hexv('#5ad8a0'));
  } else if (L.cap === 'tien') { // a tall old crown of dark jade with a gold rim
    Q([[kx - 2.4, -8.2], [kx - 2.8, -15], [kx + 2.8, -15], [kx + 2.4, -8.2]], (nx, ny) => nx < -.2 ? C[3] : C[2]); s.rect(...P(kx - 3, -9), Math.round(6 * k), Math.max(1, Math.round(1.2 * k)), hexv('#e0b440'));
  } else { // a small crown on the knot: wood, iron, silver or jade by rank, a pin across it
    Q([[kx - 2.2, -8.2], [kx - 2.6, -11.6], [kx + 2.6, -11.6], [kx + 2.2, -8.2]], (nx, ny) => ny < -.4 ? C[3] : nx < 0 ? C[2] : C[1]);
    if (L.cap === 'ngan' || L.cap === 'ngoc') { s.px(...P(kx, -10), hexv(L.cap === 'ngan' ? '#5ad8a0' : '#f4f4f6')); s.px(...P(kx - 1.4, -11), C[3]); s.px(...P(kx + 1.4, -11), C[3]); }
    s.line(...P(kx - 4.6, -9.6), ...P(kx + 4.6, -9.6), L.cap === 'moc' ? hexv('#d8c8a0') : C[3]);
  }
}

// ---------- bodies ----------
// the marks of Ahn's outfit sheets laid over a finished figure: cloud embroidery along the robe's hem (L.emb), plates on the shoulders (L.armor)
function deco(c, L) {
  if (!L.emb && !L.armor) return c;
  const q = c.getContext('2d'), im = q.getImageData(0, 0, c.width, c.height), d = im.data, W = c.width, H = c.height;
  const key = (r, g, b) => (r << 16) | (g << 8) | b, robe = new Set((L.robe || []).map(([r, g, b]) => key(r, g, b))), isR = (x, y) => { const i = (y * W + x) * 4; return d[i + 3] && robe.has(key(d[i], d[i + 1], d[i + 2])); };
  const put = (x, y, [r, g, b]) => { const i = (y * W + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; };
  if (L.emb) { // a scroll of cloud every 6 pixels, in the band just above the hem
    const e = hexv(L.emb), CL = [[1, 0], [2, 0], [0, 1], [3, 1], [2, 2], [1, 2], [4, 2]]; let hem = -1;
    for (let y = H - 1; y > H / 2 && hem < 0; y--) for (let x = 0; x < W; x++) if (isR(x, y)) { hem = y; break; }
    if (hem > 0) for (let x0 = 2; x0 < W - 4; x0 += 6) for (const [dx, dy] of CL) { const x = x0 + dx, y = hem - 5 + dy; if (x < W && isR(x, y)) put(x, y, e); }
  }
  if (L.armor) { // the shoulder line: the first row with a broad run of robe, a plate at each end
    const A = L.armor; let row = -1;
    for (let y = 18; y < H / 2 + 8 && row < 0; y++) { let n = 0; for (let x = 0; x < W; x++) if (isR(x, y)) n++; if (n >= 8) row = y; }
    if (row > 0) { let x0 = W, x1 = -1; for (let y = row; y < row + 3; y++) for (let x = 0; x < W; x++) if (isR(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
      for (const [xa, dir] of [[x0, 1], [x1, -1]]) for (let dy = -1; dy < 3; dy++) for (let k = 0; k < 5 - Math.max(0, dy); k++) { const x = xa + dir * k - dir, y = row + dy; if (x < 0 || x >= W || y < 0) continue;
        put(x, y, dy < 0 ? A[0] : k === 0 || k === 4 - Math.max(0, dy) ? A[0] : dy === 0 ? A[3] : dy === 1 ? A[2] : A[1]); d[(y * W + x) * 4 + 3] = 255; } }
  }
  q.putImageData(im, 0, 0); return c;
}
let SWAY = 0; // the long hair swings with the stride and breathes standing (set per frame by person*)
const poseOf = (pose, f) => { const ph = pose === 'walk' ? f % 4 : 0; SWAY = pose === 'walk' ? [1.2, .3, -1.2, -.3][ph] : pose === 'fly' ? -2 : pose === 'stand' ? (f % 2) * .4 : 0; return { ph, bob: (pose === 'walk' && ph % 2) || (pose === 'stand' && f % 2) ? 1 : 0, sw: pose === 'walk' ? [1, 0, -1, 0][ph] : 0 }; };
function skirt(s, L, x0t, x1t, x0b, x1b, Wy, H, sk, open, view) {
  const R = L.robe, T = L.trim, LO = lowerOf(L);
  s.poly([[x0t, Wy], [x1t, Wy], [x1b + sk, H], [x0b + sk, H]], (nx, ny, x, y) => {
    const u = (y - Wy) / (H - Wy), sd = view === 'side', cxx = sd ? x1t + (x1b + sk - x1t) * u - 1.6 - u : (x0t + x1t) / 2 + sk * u, half = open * (sd ? .8 + u * 1.4 : 1.4 + u * 2.6); // in profile the robe opens only along its front edge
    let c;
    if (open && Math.abs(x + .5 - cxx) < half) { c = lit(LO, nx * .3, 0, .05 - u * .25); if ((x + 40) % 3 === 0 && u > .3) c = mixv(c, LO[0], .35); }
    else if (open && Math.abs(x + .5 - cxx) < half + 1) c = T[2];
    else { c = lit(R, (view === 'back' ? -nx : nx), ny * .3, .08); if ((x - Math.round(sk * u) + 40) % 4 === 0 && u > .15) c = mixv(c, R[0], .5); if (nx < -.82) c = R[4]; }
    if (y === H - 4 || y === H - 5) c = (x + y) % 3 === 0 ? T[3] : T[1];
    if (y >= H - 2) c = y === H - 1 ? T[0] : T[2];
    return c;
  });
}
function boots(s, sw, pose, view) {
  const boot = (x, y, near) => { s.rect(x, y, 5, 4, near ? hexv('#2c2024') : hexv('#1a1418')); s.px(x + (view === 'side' ? 4 : 3), y + 1, hexv('#5a4a44')); s.rect(x, y + 3, view === 'side' ? 6 : 5, 1, hexv('#0e0a0a')); };
  if (pose === 'sit') return;
  if (view === 'side') { if (pose === 'fly') { boot(14, 58, 0); boot(16, 59, 1); } else { boot(15 - sw * 6, 59 - (sw < 0 ? 2 : 0), 0); boot(15 + sw * 6, 59 - (sw > 0 ? 2 : 0), 1); } return; }
  if (pose === 'fly') { boot(13, 59, 0); boot(18, 59, 1); } else { boot(12.5 + sw * 1.6, 59 - (sw > 0 ? 1 : 0), view !== 'back' ? 0 : 1); boot(18.5 - sw * 1.6, 59 - (sw < 0 ? 1 : 0), view !== 'back' ? 1 : 0); }
}
function arm(s, L, pts, near, bracer, hand) {
  const R = L.robe, T = L.trim;
  s.poly(pts, (nx, ny) => near ? lit(R, nx, ny * .6, .2) : mixv(R[1], R[2], .5));
  const [a, b] = [pts[2], pts[3]]; s.line(a[0], a[1], b[0], b[1], T[near ? 2 : 1]); s.line(a[0], a[1] - 1, b[0], b[1] - 1, T[near ? 3 : 2]);
  if (bracer) s.rect(bracer[0], bracer[1], bracer[2], bracer[3], (x, y) => y === bracer[1] ? BRACER[3] : BRACER[near ? 2 : 1]);
  if (hand) s.ell(hand[0], hand[1], 1.5, 1.5, SKIN[near ? 2 : 1]);
}
function person(who, pose = 'stand', f = 0, view = 'front') {
  if (view === 'back') return personBack(who, pose, f);
  if (view === 'side') return personSide(who, pose, f);
  const L = LOOK[who], R = L.robe, T = L.trim, I = L.inner, s = Spr(PW, PH), W = L.wide ? 1.2 : 0, { bob, sw } = poseOf(pose, f);
  const sit = pose === 'sit', fl = pose === 'fly' ? Math.sin(f * 1.05) : 0, y0 = sit ? 10 : bob, S = 24 + y0, Wy = 37 + y0, H = L.skirt ? 60 : L.short ? 50 : 59, sk = sw * .7 - (pose === 'fly' ? 1.5 + fl : 0), cx = 18;
  drawHead(s, L, cx, HY + y0, HK, 'front', 0, 'back');
  if (L.sword) { s.line(9, S - 7, 13, S + 1, sheathOf(L, 0)); s.line(10, S - 7, 14, S + 1, sheathOf(L, 1)); s.rect(11, S, 4, 1, hexv('#d0a040')); s.px(8, S - 8, hexv('#d0a040')); }
  boots(s, sw, pose, 'front'); if (L.short && !sit) pants(s, L, sw, pose, 'front');
  if (sit) {
    // crossed legs under a wide lap of robe
    s.ell(cx, 55, 14 + W, 5.4, (nx, ny, x) => { let c = lit(R, nx * .7, ny, .1); if ((x + 40) % 4 === 0 && ny > -.2) c = mixv(c, R[0], .4); if (ny > .7) c = T[1]; return c; });
    s.ell(cx, 54.5, 6, 2.2, (nx) => lit(lowerOf(L), nx, 0, 0));
  } else skirt(s, L, 12.5 - W, 23.5 + W, 8.5 - W, 27.5 + W, Wy, H, sk, 1, 'front');
  // torso: the outer robe, a crossed collar over the inner robe with a red under-collar, shoulder caps
  s.poly([[10.5 - W, S + 2], [13, S], [23, S], [25.5 + W, S + 2], [24 + W * .6, Wy], [12 - W * .6, Wy]], (nx, ny) => lit(R, nx, ny * .5, .12));
  s.poly([[14.6, S], [21.4, S], [18, S + 9]], (nx, ny) => lit(I, nx * .4, ny, .25));
  s.line(14.6, S, 18, S + 9, collarOf(L)); s.line(21.4, S, 18, S + 9, collarOf(L)); s.line(14, S, 17.6, S + 10, T[2]); s.line(22, S, 18.4, S + 10, T[3]);
  s.rect(16.6, S - 1, 3, 2, SKIN[1]);
  s.line(12 - W * .6, S + 3, 12 - W * .6, Wy - 3, R[4]); s.line(22, S + 6, 21, Wy - 3, R[1]);
  for (const [x, near] of [[11.2 - W, 0], [24.8 + W, 1]]) s.ell(x, S + 3, 3.6, 3, (nx, ny) => ny > .6 ? T[2] : near ? lit(R, nx, ny, .3) : lit(R, nx, ny, .15));
  // belt with a gold buckle, a tassel and a jade disc at the hip
  s.rect(12 - W * .6, Wy - 2, 12 + W * 1.2, 3, (x, y) => y === Wy - 2 ? L.sash[2] : L.sash[1]);
  if (!L.pham) { s.rect(16.5, Wy - 2, 3, 3, hexv('#c89a3a')); s.px(17.5, Wy - 1, hexv('#f0d070')); }
  if (!L.pham) { s.px(21.5, Wy + 1, tasselOf(L, '#a02020')); s.px(21.5, Wy + 2, tasselOf(L, '#a02020')); s.ell(21.5, Wy + 4, 1.5, 1.5, (nx, ny) => ny < 0 ? hexv('#9ae0b0') : hexv('#3a9a6a')); s.line(21, Wy + 6, 20.5, Wy + 10, tasselOf(L, '#c03030')); s.line(22, Wy + 6, 22.5, Wy + 10, tasselOf(L, '#a02020')); }
  if (L.strap) for (let k = 0; k < 13; k++) { s.px(12 + k * .85, S + k * .95, L.sash[2]); s.px(12 + k * .85, S + 1 + k * .95, L.sash[0]); }
  // arms: wide sleeves to the elbow, dark bracers, hands
  if (sit) {
    arm(s, L, [[10.5 - W, S + 2], [13.5, S + 2], [16.5, S + 12], [14, S + 14], [9 - W, S + 11]], 0, null, null);
    arm(s, L, [[22.5, S + 2], [25.5 + W, S + 2], [27 + W, S + 11], [22, S + 14], [19.5, S + 12]], 1, null, null);
    s.ell(cx, S + 13.5, 2.6, 1.6, SKIN[2]);
  } else if (pose === 'cast') {
    const c = f % 4;
    if (c === 0) { arm(s, L, [[10.5 - W, S + 2], [13.5, S + 2], [17.5, S + 10], [15, S + 12], [9 - W, S + 10]], 0, null, null); arm(s, L, [[22.5, S + 2], [25.5 + W, S + 2], [27 + W, S + 10], [21, S + 12], [18.5, S + 10]], 1, null, null); s.ell(cx, S + 11, 2.4, 1.6, SKIN[2]); }
    else if (c === 1) { arm(s, L, [[10.5 - W, S + 2], [13.5, S + 2], [18, S + 8], [17, S + 11], [11, S + 9]], 0, null, [17.5, S + 10]); arm(s, L, [[22, S + 1], [25.5 + W, S + 2], [30, S + 5], [29, S + 9], [23, S + 9]], 1, [28.5, S + 5, 3, 4], [31, S + 7]); s.rect(31, S + 6, 2, 2, hexv('#fff4c0')); }
    else { arm(s, L, [[10.5 - W, S + 2], [13.5, S + 2], [10, S - 5], [7, S - 6], [7.5 - W, S + 3]], 0, null, [8.2, S - 6.5]); arm(s, L, [[22.5, S + 2], [25.5 + W, S + 2], [29 + W, S + 3], [29, S - 6], [26, S - 5]], 1, null, [27.8, S - 6.5]); for (const x of [7.4, 27]) s.rect(x, S - 8 - (c === 3), 2, 2, hexv('#fff4c0')); }
  } else if (pose === 'strike') {
    // the sword is in the right hand, which is on the viewer's left: the striking arm is the left one mirrored across the body (x' = 36 - x)
    const c = f % 4, Mp = ps => ps.map(([x, y]) => [36 - x, y]), Mr = r => [36 - r[0] - r[2], r[1], r[2], r[3]], Mh = h => [36 - h[0], h[1]];
    const sa = (pts, br, hd) => arm(s, L, Mp(pts), 1, Mr(br), Mh(hd));
    if (c === 0) sa([[22, S + 1], [25.5 + W, S + 2], [28.5, S - 5], [25.5, S - 8], [22.5, S - 1]], [25, S - 6, 3, 3], [26.5, S - 9]);
    else if (c === 1) sa([[22, S + 1], [25.5 + W, S + 2], [33, S + 8], [31, S + 11], [23, S + 7]], [30, S + 7, 3, 4], [32.5, S + 11]);
    else if (c === 2) sa([[22, S + 2], [25 + W, S + 3], [18, S + 13], [15.5, S + 11], [21, S + 6]], [16.5, S + 10, 3, 3], [15, S + 13.5]);
    else sa([[22, S + 1], [25.5 + W, S + 2], [31, S + 4], [30.5, S + 8], [23, S + 8]], [29, S + 4, 3, 4], [32, S + 6]);
    arm(s, L, Mp([[10.5 - W, S + 2], [13, S + 2], [12.5, S + 12], [8.5 - W, S + 14], [8, S + 10]]), 0, Mr([8.5 - W, S + 13, 4, 3]), Mh([10, S + 17]));
  } else {
    const a = pose === 'walk' ? sw * 2.4 : pose === 'fly' ? -1.5 : 0;
    arm(s, L, [[10.5 - W, S + 2], [13.5, S + 2], [12.6 - a, S + 12], [8 - W - a, S + 13], [7.4 - W - a, S + 8]], 0, [8 - W - a, S + 12, 4.4, 4], [10.2 - W - a, S + 17]);
    arm(s, L, [[22.5, S + 2], [25.5 + W, S + 2], [28.6 + W + a, S + 8], [28 + W + a, S + 13], [23.4 + a, S + 12]], 1, [23.6 + W + a, S + 12, 4.4, 4], [25.8 + W + a, S + 17]);
  }
  drawHead(s, L, cx, HY + y0, HK, 'front', pose === 'cast' || sit, 'front');
  if (L.long && (L.g === 'nu' || L.long === 3)) { const Hh = HAIR[L.hair], len = L.long >= 2 ? 13 : 8; for (const sd of [-1, 1]) { const x = cx + sd * 6.2; s.poly([[x - 1.3, 18 + y0], [x + 1.3, 18 + y0], [x + sd * .6 + .5, 18 + y0 + len], [x + sd * .6 - .3, 19 + y0 + len]], (nx) => nx * sd < -.2 ? Hh[2] : Hh[1]); s.line(x - sd * .5, 19 + y0, x + sd * .3, 16 + y0 + len, Hh[3]); } }
  gear(s, L, 'front', pose, y0, cx);
  return deco(s.done(), L);
}
// trousers under a short working tunic (L.short), over the feet
function pants(s, L, sw, pose, view) {
  const P = L.pants || [hexv('#1e1a16'), hexv('#2e2822'), hexv('#423a30')], leg = (x, y, near) => s.rect(x, 48, 4, y - 48, xx => xx === Math.floor(x) ? P[near ? 1 : 0] : P[near ? 2 : 1]);
  if (view === 'side') { leg(15.5 - sw * 6, 59 - (sw < 0 ? 2 : 0), 0); leg(15.5 + sw * 6, 59 - (sw > 0 ? 2 : 0), 1); return; }
  leg(13 + sw * 1.6, 59 - (sw > 0 ? 1 : 0), view !== 'back' ? 0 : 1); leg(19 - sw * 1.6, 59 - (sw < 0 ? 1 : 0), view !== 'back' ? 1 : 0);
}
// what a village working person carries, and the nón lá (Ahn: dân thôn mặc áo thôn, cầm cuốc); people get a firm outline (s.dark)
function gear(s, L, view, pose, y0, hx) {
  s.dark = 1;
  const S = 24 + y0, Wy = 37 + y0, side = view === 'side', back = view === 'back', busy = pose === 'sit' || pose === 'strike' || pose === 'train' || pose === 'cast';
  const WD = [hexv('#4a2e16'), hexv('#7a5230'), hexv('#a8743e')], IRON = [hexv('#33353a'), hexv('#7a7e86'), hexv('#c0c4cc')];
  if ((L.tool === 'spear' || L.tool === 'staff') && !busy) { // a guard's spear or a monk's staff, upright in the hand, taller than its bearer
    const x = side ? 22 : back ? 9 : 27, top = S - 20;
    s.line(x, 62, x, top + 4, WD[1]); s.line(x + 1, 62, x + 1, top + 4, WD[2]);
    if (L.tool === 'spear') { s.poly([[x - 1.5, top + 4], [x + 2.5, top + 4], [x + .5, top - 4]], IRON[2]); s.line(x, top + 4, x, top - 3, IRON[1]); s.rect(x - 1, top + 5, 4, 3, hexv('#b02a1e')); s.px(x - 1, top + 8, hexv('#d84a2e')); }
    else { s.ell(x + .5, top + 1, 3.2, 3.6, (nx, ny) => Math.hypot(nx, ny) > .62 ? hexv('#d8b048') : null); s.px(x - 3, top + 4, hexv('#f0d070')); s.px(x + 4, top + 4, hexv('#f0d070')); } }
  if (!L.pham) return;
  if (L.apron && pose !== 'sit') { // the smith's leather apron
    if (back) { s.line(13, S + 1, 22, Wy - 1, WD[0]); s.line(22, S + 1, 13, Wy - 1, WD[0]); }
    else if (side) s.rect(20, S + 3, 3, 49 - S, x => x === 22 ? WD[0] : WD[1]);
    else { s.rect(14, S + 4, 8, 47 - S, (x, y) => x === 14 || x === 21 || (y - S) % 8 === 0 ? WD[0] : WD[1]); s.line(14, S + 4, 13, S, WD[0]); s.line(21, S + 4, 22, S, WD[0]); } }
  if ((L.tool === 'hoe' || L.tool === 'axe') && !busy) { // over the shoulder, blade up
    const [x0, ya, x1, y1] = side ? [21, S + 12, 12, S - 9] : back ? [11, S + 14, 6, S - 12] : [25, S + 14, 30, S - 12]; // up past the shoulder, clear of the face
    s.line(x0, ya, x1, y1, WD[1]); s.line(x0 + 1, ya, x1 + 1, y1, WD[2]);
    if (L.tool === 'hoe') { const bx = back ? x1 - 3 : x1; s.rect(bx, y1, 4, 2, IRON[1]); s.rect(bx, y1 + 2, 4, 3, IRON[0]); s.px(bx, y1, IRON[2]); }
    else { s.rect(x1 - 2, y1 - 1, 5, 4, IRON[1]); s.px(x1 - 2, y1 + 2, IRON[2]); s.px(x1 + 2, y1 - 1, IRON[0]); } }
  if (L.tool === 'cane' && pose !== 'sit') { const x = side ? 22 : back ? 9 : 27; s.line(x, S + 14, x + 1, 60, WD[1]); s.line(x - 1, S + 13, x + 1, S + 13, WD[2]); }
  if (L.tool === 'hammer' && pose !== 'sit' && pose !== 'train' && !back) { const x = side ? 15 : 24; s.line(x, Wy, x + 1, Wy + 8, WD[1]); s.rect(x - 1, Wy + 7, 4, 3, IRON[0]); s.px(x, Wy + 7, IRON[2]); }
  if (L.basket && pose !== 'sit') { const [x, y] = side ? [17, Wy + 2] : back ? [9, Wy + 2] : [27, Wy + 2]; s.ell(x, y, 4.5, 3.2, (nx, ny, xx, yy) => (xx + yy) % 2 ? hexv('#8a6a30') : hexv('#b89048')); s.line(x - 4, y - 3, x + 4, y - 3, hexv('#5a4220')); }
  if (L.bow && !busy) { if (back) { s.line(13, S - 4, 24, Wy + 8, WD[0]); s.line(14, S - 4, 25, Wy + 8, WD[1]); s.line(12, S - 2, 22, Wy + 9, hexv('#d8d0b8')); s.rect(20, S - 2, 3, 12, hexv('#5a3a1e')); s.px(20, S - 4, hexv('#e0e0d8')); s.px(22, S - 4, hexv('#e0e0d8')); }
    else if (!side) s.line(27, S - 4, 27, S + 2, WD[1]); else s.line(12, S - 4, 12, Wy + 6, WD[1]); }
  if (L.bundle && pose !== 'sit') { // a bundle of firewood on the back
    if (back) { for (let k = 0; k < 5; k++) s.line(12 + k * 3, S - 5, 13 + k * 3, S + 13, k % 2 ? WD[1] : WD[2]); s.line(11, S + 3, 25, S + 3, hexv('#c8b890')); }
    else if (side) s.rect(9, S - 4, 4, 17, x => x % 2 ? WD[1] : WD[2]);
    else for (const x of [10, 12, 24, 26]) s.line(x, S - 7, x, S + 1, x % 4 ? WD[1] : WD[2]); }
  if (L.hat === 'non') { const hy = HY + y0 - 1, hw = (side ? 11 : 12) * HK, NL = [hexv('#5a4422'), hexv('#8a6c34'), hexv('#b89850'), hexv('#dcc078')]; // the nón lá
    s.poly([[hx - hw, hy - 4 * HK], [hx + hw, hy - 4 * HK], [hx, hy - 16 * HK]], (nx, ny, x, y) => NL[clamp(Math.round(2.3 - nx * 1.1 + ((x + y) % 5 === 0 ? -1 : 0)), 0, 3)]);
    s.line(hx - hw, hy - 4 * HK, hx + hw, hy - 4 * HK, NL[0]); s.line(hx - hw + 2, hy - 4 * HK - 1, hx + hw - 2, hy - 4 * HK - 1, NL[1]); }
}
function personBack(who, pose, f) {
  const L = LOOK[who], R = L.robe, T = L.trim, s = Spr(PW, PH), W = L.wide ? 1.2 : 0, { bob, sw } = poseOf(pose, f), y0 = bob, S = 24 + y0, Wy = 37 + y0, H = L.skirt ? 60 : L.short ? 50 : 59, sk = sw * .7, cx = 18;
  boots(s, sw, pose, 'back'); if (L.short && pose !== 'sit') pants(s, L, sw, pose, 'back');
  skirt(s, L, 12.5 - W, 23.5 + W, 8.5 - W, 27.5 + W, Wy, H, sk, 0, 'back');
  s.poly([[10.5 - W, S + 2], [13, S], [23, S], [25.5 + W, S + 2], [24 + W * .6, Wy], [12 - W * .6, Wy]], (nx, ny) => lit(R, -nx * .6, ny * .5, .06));
  s.line(18, S + 2, 18, Wy - 1, R[1]);
  for (const x of [11.2 - W, 24.8 + W]) s.ell(x, S + 3, 3.6, 3, (nx, ny) => ny > .6 ? T[2] : lit(R, -nx, ny, .1));
  s.rect(12 - W * .6, Wy - 2, 12 + W * 1.2, 3, (x, y) => y === Wy - 2 ? L.sash[2] : L.sash[1]);
  s.ell(16, Wy - 1, 2.2, 1.6, L.sash[2]); s.ell(20, Wy - 1, 2.2, 1.6, L.sash[2]); s.rect(17.4, Wy - 2, 2, 3, L.sash[0]); s.line(17, Wy + 1, 16, Wy + 8, L.sash[1]); s.line(19, Wy + 1, 20, Wy + 7, L.sash[1]);
  const a = pose === 'walk' ? -sw * 2.4 : 0, c = f % 4;
  if (pose === 'cast' && c) { arm(s, L, [[10.5 - W, S + 2], [13.5, S + 2], [10, S - 5], [7, S - 6], [7.5 - W, S + 3]], 1, null, null); arm(s, L, [[22.5, S + 2], [25.5 + W, S + 2], [29 + W, S + 3], [29, S - 6], [26, S - 5]], 0, null, null); for (const x of [7.4, 27]) s.rect(x, S - 8, 2, 2, hexv('#fff4c0')); }
  else {
    arm(s, L, [[10.5 - W, S + 2], [13.5, S + 2], [12.6 + a, S + 12], [8 - W + a, S + 13], [7.4 - W + a, S + 8]], 1, [8 - W + a, S + 12, 4.4, 4], null);
    if (pose === 'strike') arm(s, L, [[[22.5, S + 2], [25.5 + W, S + 2], [29, S - 5], [26.5, S - 8], [22.5, S]], [[22.5, S + 2], [25.5 + W, S + 2], [33, S + 7], [31, S + 10], [23, S + 7]], [[22.5, S + 2], [25 + W, S + 3], [17, S + 12], [15, S + 10], [21, S + 5]], [[22.5, S + 2], [25.5 + W, S + 2], [33, S + 7], [31, S + 10], [23, S + 7]]][c], 0, null, null);
    else arm(s, L, [[22.5, S + 2], [25.5 + W, S + 2], [28.6 + W - a, S + 8], [28 + W - a, S + 13], [23.4 - a, S + 12]], 0, [23.6 + W - a, S + 12, 4.4, 4], null);
  }
  if (L.sword) { s.line(24, S - 7, 12, Wy + 6, sheathOf(L, 0)); s.line(25, S - 7, 13, Wy + 6, sheathOf(L, 1)); s.rect(21, S - 2, 4, 1, hexv('#d0a040')); s.px(25, S - 8, hexv('#d0a040')); }
  if (L.strap) for (let k = 0; k < 13; k++) s.px(24 - k * .85, S + k * .95, L.sash[2]);
  drawHead(s, L, cx, HY + y0, HK, 'back', 0, 'all');
  gear(s, L, 'back', pose, y0, cx);
  return deco(s.done(), L);
}
function personSide(who, pose, f) {
  const L = LOOK[who], R = L.robe, T = L.trim, I = L.inner, s = Spr(PW, PH), W = L.wide ? 1 : 0, { bob, sw } = poseOf(pose, f), ch = pose === 'cheer' ? f % 2 : -1, y0 = bob - (ch === 1 ? 1.5 : 0), S = 24 + y0, Wy = 37 + y0, H = L.skirt ? 60 : L.short ? 50 : 59, cx = 18;
  const c = f % 4, st = pose === 'strike' ? c : -1, ca = pose === 'cast' ? c : -1, lean = pose === 'walk' || st === 1 || st === 2 || ca > 0 ? 1 : 0; // a runner leans into the run, a striker into the cut
  drawHead(s, L, cx + lean, HY + y0, HK, 'side', 0, 'back');
  if (L.sword) { s.line(11, S - 7, 19, Wy + 4, sheathOf(L, 0)); s.line(12, S - 7, 20, Wy + 4, sheathOf(L, 1)); s.rect(12, S - 1, 3, 1, hexv('#d0a040')); s.px(10, S - 8, hexv('#d0a040')); }
  const a = pose === 'walk' ? sw * 4.5 : pose === 'fly' ? -2 : 0;
  if (st >= 0) arm(s, L, [[15, S + 2], [19, S + 2], [22, S + 8], [20, S + 10], [15, S + 7]], 0, null, null); // the free hand guards the chest
  else if (ca > 0) { arm(s, L, [[15, S + 2], [19, S + 2], [27, S + 6], [26, S + 9], [16, S + 8]], 0, null, [27.5, S + 7.5]); }
  else if (ch >= 0) arm(s, L, [[16, S + 2], [19, S + 2], [26 + ch, S - 17], [24 + ch, S - 18], [15, S]], 0, null, [25 + ch, S - 19.5]); // cheering: the far arm up high
  else arm(s, L, [[15, S + 2], [19, S + 2], [18 - a, S + 12], [14.5 - a, S + 13], [14 - a, S + 8]], 0, [14.5 - a, S + 12, 4, 3], null);
  boots(s, sw, pose, 'side'); if (L.short && pose !== 'sit') pants(s, L, sw, pose, 'side');
  const kf = sw * 3.4, kb = -sw * 3;
  skirt(s, L, 13.5, 22.5, 10.5 - W + Math.min(kf, kb), 25 + W + Math.max(kf, kb), Wy, H, 0, 1, 'side');
  s.poly([[13, S + 1], [14.5, S], [21, S], [22.6, S + 2], [22.6, Wy], [13.5, Wy]], (nx, ny) => lit(R, nx * .7, ny * .5, .12));
  for (let k = 0; k < 8; k++) { s.px(21.5 - k * .35, S + k, collarOf(L)); s.px(22 - k * .35, S + k, I[1]); }
  s.rect(19, S - 1, 2, 2, SKIN[1]);
  s.ell(18.5, S + 3, 3.4, 3, (nx, ny) => ny > .6 ? T[2] : lit(R, nx, ny, .3));
  s.rect(13, Wy - 2, 10, 3, (x, y) => y === Wy - 2 ? L.sash[2] : L.sash[1]); if (!L.pham) s.rect(21, Wy - 2, 2, 3, hexv('#c89a3a'));
  if (!L.pham) s.ell(16, Wy + 4, 1.3, 1.3, (nx, ny) => ny < 0 ? hexv('#9ae0b0') : hexv('#3a9a6a'));
  if (L.strap) for (let k = 0; k < 12; k++) s.px(14 + k * .6, S + k, L.sash[2]);
  if (st === 0) arm(s, L, [[16, S + 1.5], [21, S + 2], [15, S - 6], [12, S - 5], [14, S + 3]], 1, [13, S - 3, 3, 3], [12.5, S - 6.5]);
  else if (st === 1 || st === 3) arm(s, L, [[16, S + 1.5], [21, S + 2], [30, S + 5], [29.5, S + 9], [17, S + 8]], 1, [26.5, S + 5, 3, 4], [30.5, S + 7.5]);
  else if (st === 2) arm(s, L, [[16, S + 1.5], [21, S + 2], [27, S + 14], [24, S + 15], [16, S + 9]], 1, [23.5, S + 12, 3, 3], [26, S + 16]);
  else if (ca === 0) { arm(s, L, [[16, S + 1.5], [21, S + 2], [24, S + 10], [21, S + 12], [16, S + 9]], 1, null, [23.5, S + 11]); }
  else if (ca > 0) { arm(s, L, [[16, S + 1.5], [21, S + 2], [31, S + 4], [30.5, S + 8], [17, S + 8]], 1, [27, S + 4, 3, 4], [31.5, S + 6]); s.rect(32, S + 5 - (ca === 3), 2, 2, hexv('#fff4c0')); }
  else if (ch >= 0) arm(s, L, [[16, S + 1.5], [21, S + 2], [30 - ch * 2, S - 20 + ch * 2], [27.5 - ch * 2, S - 21 + ch * 2], [17, S]], 1, null, [29 - ch * 2, S - 22.5 + ch * 2]); // and the near one punching the air
  else arm(s, L, [[16, S + 1.5], [21, S + 2], [21.5 + a, S + 11], [18.5 + a, S + 14], [15 + a - W, S + 12]], 1, [17.5 + a, S + 12, 4.4, 4], [20 + a, S + 17]);
  drawHead(s, L, cx + lean, HY + y0, HK, 'side', 0, 'front');
  gear(s, L, 'side', pose, y0, cx + lean);
  return deco(s.done(), L);
}
// round portrait: head and shoulders, 48 x 48
function portrait(who) {
  const L = LOOK[who], R = L.robe, s = Spr(48, 48), k = 2.3;
  s.poly([[3, 48], [8, 39], [18, 35], [30, 35], [40, 39], [45, 48]], (nx, ny) => lit(R, nx, ny, .15));
  for (let i = 0; i < 10; i++) { s.px(21 + i * .5, 35 + i, L.inner[2]); s.px(27 - i * .5, 35 + i, L.inner[1]); s.px(20 + i * .5, 35 + i, COLLAR); s.px(28 - i * .5, 35 + i, COLLAR); }
  drawHead(s, L, 24, 22, k, 'front', 0, 'all');
  return s.done();
}
// self-check: every look draws in every view without throwing, at the new size
(() => { for (const w of ['hero', 'disciple', 'maiden']) for (const v of ['front', 'side', 'back']) { const c = person(w, 'walk', 1, v); console.assert(c.width === PW && c.height === PH, 'person size', w, v); } })();
