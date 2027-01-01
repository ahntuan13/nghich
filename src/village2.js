// The village, redrawn after Ahn's reference picture (25/12/2026): a stream falls from the high ground over a face of brown
// boulders (after his waterfall picture) and winds down through the village; three wooden bridges where roads cross it, a
// landing down to the water by each; thatched houses in fenced yards, golden rice terraces, vegetable plots, cherry trees,
// a well on a small square, bamboo and woods at the edges. Gates at the road ends lead to the beast grounds.
// village2Build(season) returns the ground (picture + what blocks walking), the things standing on it, and named spots;
// index.html's make() adds the gates, the people and the lights.
'use strict';
const V2W = 1600, V2H = 900;
const V2_CLIFF = x => 40 + noise(x / 90, 3) * 6, V2_FACE = 44;   // the rock face along the top: its upper edge and height
const V2_FALL = [960, 76];                                          // the waterfall: centre and width
const V2_POOL = [960, 104, 54, 18];                                 // the pool at its foot
const V2_STREAM = curvePL([[960, 104], [954, 150], [944, 210], [908, 262], [852, 302], [802, 352], [774, 410], [762, 470], [740, 530], [690, 578], [620, 618], [540, 660], [460, 700], [380, 728], [280, 745], [160, 760], [-30, 780]], 30);
// roads and trails: [points, half width]; each road meets another or ends at a gate, and crosses the stream only on a bridge
const V2_ROADS = [
  [[[-20, 388], [160, 384], [380, 394], [560, 410], [690, 452], [763, 456], [830, 452], [905, 446], [1010, 428], [1160, 414], [1330, 400], [1620, 394]], 17], // the main road, over the middle bridge
  [[[905, 446], [880, 540], [840, 630], [792, 720], [770, 800], [768, 920]], 16],     // south from the square to the village gate
  [[[380, 394], [338, 300], [298, 210], [256, 140], [236, 98]], 11],                   // up to the western stair
  [[[560, 410], [610, 320], [660, 262], [740, 246], [826, 238], [926, 236], [1010, 240], [1070, 246], [1104, 232]], 12], // the north lane, over the upper bridge (lower down: the bank by the pool is the old cherry's)
  [[[1104, 232], [1146, 170], [1180, 116], [1200, 98]], 10],                           // the eastern stair: the mountain path to Hằng Hà
  [[[700, 250], [700, 170], [700, 100]], 9],                                           // the middle stair
  [[[1330, 400], [1356, 520], [1318, 640], [1232, 722], [1104, 786], [960, 812], [770, 826]], 12], // the loop through the south-east farms
  [[[1318, 640], [1440, 660], [1584, 668]], 11],                                       // east to the river bank
  [[[1050, 800], [1054, 850], [1058, 888]], 11],                                       // south to the canyon
  [[[792, 720], [680, 742], [560, 772], [440, 802], [362, 840], [318, 888]], 11],      // south-west to the boars
  [[[160, 384], [150, 480], [140, 560], [96, 610], [20, 614]], 10],                    // west past the vegetable plots
  [[[296, 652], [298, 690], [300, 744], [304, 800], [328, 852]], 9],                   // over the lower bridge
  [[[1330, 400], [1392, 446], [1432, 500]], 10],                                       // to the teleport circle
  [[[298, 210], [222, 236], [160, 262]], 9],                                           // to the shrine
  [[[256, 140], [182, 156], [118, 172]], 9],                                           // to the pit
  [[[984, 239], [960, 262], [934, 282]], 7], [[[717, 452], [714, 486], [708, 506]], 7], [[[300, 704], [252, 708], [214, 714]], 7], // down to a landing by each bridge
].map(([p, w]) => curvePL(p, w));
const V2_BRIDGES = [[926, 236, 'h', 112], [763, 456, 'h', 112], [300, 744, 'v', 104]]; // centre, which way the deck runs, its length
const V2_LANDINGS = [[926, 288], [706, 510], [214, 716]];
const V2_SQUARE = [960, 474, 78, 54];
const V2_RICE = [[338, 120, 50, 24, -.3], [448, 108, 56, 26, -.22], [1404, 120, 98, 19, .03, 1], [1414, 168, 102, 19, .03, 1], [1424, 216, 102, 19, .03, 1], [1434, 264, 96, 19, .03, 1], // terraces down the slope, one paddy a step (Ahn, 26/12)
  [1180, 760, 64, 40, .1], [1430, 756, 104, 58, .05]];
const V2_HOUSES = [[1040, 372, 3, 'Nhà Trưởng thôn', 1.3], [506, 300, 1, 'Nhà thợ mộc'], [250, 480, 0, ''], [1210, 352, 0, ''], [470, 520, 2, ''], [1215, 655, 1, '']];
const V2_MARKET = [[1085, 492, 'vai'], [1188, 484, 'rau'], [1290, 474, 'dan']]; // stalls in a row along the main road, east of the square
const V2_SMITHY = [1010, 620], V2_PENS = [[372, 648, 'trau'], [1330, 330, 'ga'], [985, 745, 'heo']];
const V2_SHRINE = [124, 270], V2_PIT = [110, 176], V2_PORTAL = [1444, 534], V2_GATE = [768, 872];
const V2_LETTER = [1010, 120]; // where the letter lies, on the bank by the waterfall's pool
// gates at the road ends: where each beast ground's door stands, and where you come back out
// the village's roads lead only to the three sects and the town (Ahn 27/12); the beast grounds are reached from each sect's Sơn đạo
const V2_DOORS = { tat: [[34, 388], [74, 388]], hdt: [[1588, 394], [1550, 394]], thanh: [V2_GATE, [768, 836]] };
const V2_HH = [1200, 100]; // the mountain path to Hằng Hà
// the way each road goes, written faintly on the road itself: [x, y, arrow, where] (a FIELD id, or 'hh' for Hằng Hà)
const V2_MOUND = [205, 812, 96, 30, 18], V2_MSTEP = [268, 296]; // a raised mound on the south bank across the west bridge, stone steps up its north lip (Ahn 27/12: gò cao có bậc đá)
const V2_WOLVES = [[150, 808], [200, 798], [250, 814], [190, 830]]; // wolves on the mound, for the first hunt
const V2_SIGNS = [[132, 386, '←', 'tat'], [1482, 396, '→', 'hdt'], [1166, 142, '↑', 'hh'], [770, 790, '↓', 'thanh']];
const V2_HOME = [566, 330];
const V2_FIELDS = [[690, 330], [164, 700], [560, 560]];
const V2_PLOTS = [[700, 424, 0], [164, 640, 2], [1190, 244, 2]]; // the herb fields the game grows and harvests (bottom centre of each)
const V2_WATER = [30, 74, 106];
const V2_CHERRY = [780, 218]; // the spirit tree's foot, east of the pool, where the villagers come to bow (Ahn, 26/12: cây Linh Lực thay cây đào lớn)
// a picture packed by pack_js.py (palette + run lengths) back into a canvas, at once
const unpackPic = ([w, h, pal, s]) => {
  const SYM = [...Array(92)].map((_, i) => String.fromCharCode(35 + i)).filter(ch => ch !== '\\' && ch !== '`').slice(0, 90), V = Object.fromEntries(SYM.map((ch, i) => [ch, i]));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'), im = q.createImageData(w, h), d = im.data, P = pal.map(x => [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4), 16)]);
  let p = 0;
  for (let i = 0; i < s.length;) {
    let v = V[s[i++]]; if (v === 88) v = 88 + V[s[i++]];
    let n = V[s[i++]]; if (n === 89) { n = V[s[i]] * 90 + V[s[i + 1]]; i += 2; }
    if (v) for (let k = 0; k < n; k++) { const o = (p + k) * 4; d[o] = P[v - 1][0]; d[o + 1] = P[v - 1][1]; d[o + 2] = P[v - 1][2]; d[o + 3] = 255; }
    p += n;
  }
  console.assert(p === w * h, 'unpackPic: wrong pixel count', p, w * h);
  q.putImageData(im, 0, 0); return c;
};

// Where everything stands is settled by rule (layout.js), from where each thing is wished to be: nothing on a road or in
// the stream, a margin from both, the square, the gate, the circle and the landings left open, nothing overlapping.
// The chief's house goes first, so it keeps the middle; then the smithy, the stalls, the houses, the pens, the plots, the rice.
const V2_LAYOUT = (() => {
  const P = makePlacer(V2W, V2H, { roads: V2_ROADS, waters: [V2_STREAM], roadGap: 9, waterGap: 14, keepOut: [[V2_POOL[0], V2_POOL[1], V2_POOL[2] + 18, V2_POOL[3] + 18],
    [V2_SQUARE[0], V2_SQUARE[1], V2_SQUARE[2] + 8, V2_SQUARE[3] + 8], [V2_PORTAL[0], V2_PORTAL[1], 84, 52], [V2_GATE[0], V2_GATE[1] - 40, 110, 56], [V2_LETTER[0], V2_LETTER[1], 26],
    ...V2_LANDINGS.map(([x, y]) => [x, y, 28]), ...Object.values(V2_DOORS).map(([p]) => [p[0], p[1], 48])] });
  P.block((x, y) => y < V2_CLIFF(x) + V2_FACE + 8 || x < 70 || x > V2W - 70 || y > V2H - 46);
  P.rects.push([V2_SHRINE[0] - 60, V2_SHRINE[1] - 112, V2_SHRINE[0] + 60, V2_SHRINE[1] + 14, 'shrine']);
  const hut = {}; for (const v of [0, 1, 2, 3]) { const h = BLD.hut('spring', v); hut[v] = [h.width, h.height]; }
  // put a thing near where it is wished; a thing with no room within reach is left out rather than set down on a road
  const put = (list, f) => { for (let i = 0; i < list.length; i++) { const at = f(list[i]); if (at) { list[i][0] = at[0]; list[i][1] = at[1]; } else list.splice(i--, 1); } };
  const house = h => { const [w, ht] = hut[h[2]], k = h[4] || 1, half = (w * k + 28) / 2, wood = h[3] === 'Nhà thợ mộc' ? 52 : 0; // the carpenter's woodpile is on his left
    return P.place(h[0], h[1], half + wood, half, ht * k, 24, { gap: 12, soft: ht * k * .4, reach: h[4] ? 200 : 160, name: h[3] || 'house ' + h[0] }); }; // the thatch narrows above its eaves: the lower 60% of the picture is what is wide
  put(V2_HOUSES.slice(0, 1), house); // the chief's first, to keep the middle
  { const at = P.place(V2_CHERRY[0], V2_CHERRY[1], 90, 90, 60, 54, { gap: 6, reach: 90, name: 'spirit tree' }); if (at) [V2_CHERRY[0], V2_CHERRY[1]] = at; } // the spirit tree's plaza next: a landmark keeps its place
  { const at = P.place(V2_SMITHY[0], V2_SMITHY[1], 58, 58, 94, 30, { gap: 14, name: 'smithy' }); if (at) [V2_SMITHY[0], V2_SMITHY[1]] = at; }
  put(V2_MARKET, m => P.place(m[0], m[1], 28, 28, 40, 18, { gap: 24, reach: 60, name: 'stall ' + m[2] })); // a row along the road, wished about 100 px apart
  { const rest = V2_HOUSES.splice(1); put(rest, house); V2_HOUSES.push(...rest); }
  put(V2_PENS, pn => { const w = pn[2] === 'trau' ? 110 : pn[2] === 'ga' ? 100 : 70, h = pn[2] === 'trau' ? 56 : pn[2] === 'ga' ? 62 : 44; return P.place(pn[0], pn[1], w / 2 + 6, w / 2 + 6, h + 8, 8, { gap: 12, reach: 140, name: 'pen ' + pn[2] }); });
  // a paddy keeps its place and shrinks to fit, rather than wander: an ellipse's box corners are empty, so 80% of the box is what it covers
  put(V2_RICE, r => { for (let k = 1; k > .55; k *= .88) { const [, , rx, ry, a] = r, ex = (Math.abs(rx * Math.cos(a)) + Math.abs(ry * Math.sin(a))) * k * .8, ey = (Math.abs(rx * Math.sin(a)) + Math.abs(ry * Math.cos(a))) * k * .8;
      const at = P.place(r[0], r[1], ex, ex, ey, ey, { gap: 8, reach: 40, kind: 'rice', name: k < .6 ? 'rice ' + r[0] : '' , quiet: 1 }); if (at) { r[2] *= k; r[3] *= k; return at; } } return null; });
  put(V2_FIELDS, f => P.place(f[0], f[1], 42, 42, 34, 6, { gap: 10, reach: 160, kind: 'plot', name: 'herb field ' + f[0] }));
  put(V2_PLOTS, f => P.place(f[0], f[1], 42, 42, 34, 6, { gap: 10, reach: 120, kind: 'plot', name: 'plot ' + f[0] }));
  return P;
})();

function village2Build(season) {
  const S = SEASON[season], G = S.grass, snow = season === 'winter', cv = document.createElement('canvas'); cv.width = V2W; cv.height = V2H;
  const g = cv.getContext('2d'), im = g.createImageData(V2W, V2H), d = im.data;
  const mask = draw => { const c = document.createElement('canvas'); c.width = V2W; c.height = V2H; const q = c.getContext('2d'); q.lineCap = q.lineJoin = 'round'; q.strokeStyle = q.fillStyle = '#fff'; draw(q); return q.getImageData(0, 0, V2W, V2H).data; };
  const path = (q, c, w) => { q.lineWidth = w; q.beginPath(); c.L.forEach(([x, y], k) => k ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); };
  const MR = mask(q => V2_ROADS.forEach(c => path(q, c, c.w * 2 + 8))), MS = mask(q => { path(q, V2_STREAM, V2_STREAM.w * 2 + 22); q.beginPath(); q.ellipse(V2_POOL[0], V2_POOL[1], V2_POOL[2] + 12, V2_POOL[3] + 10, 0, 0, 7); q.fill(); });
  // a box round each paddy (|u|, |v| < 1.1 covers r < 1.3) skips the trig for the million pixels nowhere near one
  const RB = V2_RICE.map(([cx, cy, rx, ry, a]) => [cx, cy, 1.1 * (rx * Math.abs(Math.cos(a)) + ry * Math.abs(Math.sin(a))), 1.1 * (rx * Math.abs(Math.sin(a)) + ry * Math.abs(Math.cos(a)))]);
  const ricePt = (x, y) => { for (let n = 0; n < V2_RICE.length; n++) { const B = RB[n]; if (Math.abs(x - B[0]) > B[2] || Math.abs(y - B[1]) > B[3]) continue; const [cx, cy, rx, ry, a] = V2_RICE[n], dx = x - cx, dy = y - cy, u = (dx * Math.cos(a) + dy * Math.sin(a)) / rx, v = (-dx * Math.sin(a) + dy * Math.cos(a)) / ry, r = Math.pow(Math.abs(u), 3) + Math.pow(Math.abs(v), 3); if (r < 1.3) return [r, u, v, ry]; } return null; };
  const GOLD = ramp('#7a5a14', '#a88424', '#c8a232', '#e0bc48', '#f2d468', '#fff0a8'), BANK = ramp('#4e3a22', '#6a5030', '#86683e');
  const TOP = G.map(c => mixv(c, [14, 28, 30], .3)), ROCK = ramp('#3a2412', '#5a3a1e', '#7a5230', '#9a6c40', '#b88850', '#d4a868');
  const put = (i, c) => { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; };
  const BW = V2W >> 2, block = new Uint8Array(BW * (V2H >> 2)), wd = new Uint8Array(V2W * V2H);
  // the rock face: big rounded boulders, lit from the upper left, dark cracks between them (after Ahn's waterfall picture)
  const rockAt = (x, y, top) => { const u = y - top, G2 = 15; let d1 = 1e9, d2 = 1e9, cy0 = 0, id = 0; const cx = Math.floor(x / G2), cyy = Math.floor(u / 11);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const sx = (cx + a) * G2 + hash(cx + a, cyy + b) * G2, sy = (cyy + b) * 11 + hash(cyy + b, cx + a + 50) * 11, dd = Math.hypot((x - sx) * .8, u - sy); if (dd < d1) { d2 = d1; d1 = dd; cy0 = sy; id = (cx + a) * 31 + cyy + b; } else if (dd < d2) d2 = dd; }
    if (d2 - d1 < 1.4) return ROCK[0]; const lt = (u - cy0) < -2 ? 1.3 : (u - cy0) > 3 ? -1 : 0; return ROCK[clamp(Math.round(3 + lt + (hash(id, 9) - .5) * 1.4 - u / V2_FACE * 1.6 - (d2 - d1 < 3 ? .9 : 0)), 0, 5)]; };
  const SD = (x, y) => { const [dd] = curveDist(V2_STREAM, x, y); const pr = Math.hypot((x - V2_POOL[0]) / V2_POOL[2], (y - V2_POOL[1]) / V2_POOL[3]); return Math.min(dd / V2_STREAM.w, pr); }; // 0 in mid-stream, 1 at the water's edge
  for (let y = 0; y < V2H; y++) for (let x = 0; x < V2W; x++) {
    const i = y * V2W + x, top = V2_CLIFF(x), fallX = Math.abs(x - V2_FALL[0]) < V2_FALL[1] / 2;
    let c = G[1 + band(grassV(x, y), 3, x, y)], k = 0;
    if (y < top) { // the high ground, and the stream running over it to the edge
      if (Math.abs(x - V2_FALL[0] - Math.sin(y / 14) * 3) < 30) { c = V2_WATER; k = 2; wd[i] = Math.abs(x - V2_FALL[0]) / 30 * 200 | 0; }
      else { c = TOP[1 + band(grassV(x, y), 3, x, y)]; k = 3; } }
    else if (y < top + V2_FACE) { c = rockAt(x, y, top); k = 3; if (fallX) c = ROCK[1]; }
    else {
      if (MS[i * 4]) { const r = SD(x, y);
        if (r < 1) { c = V2_WATER; k = 2; wd[i] = r * 255 | 0; }
        else if (r < 1.24) { const px = Math.floor(x / 5), py = Math.floor(y / 4), u = x % 5, v = y % 4, h = hash(px, py); c = (u === 0 || v === 3) ? WSTN[1] : WSTN[clamp(Math.round(3 + h * 1.6 - (u > 2 ? .6 : 0) - (v > 1 ? .5 : 0)), 2, 5)]; if (r > 1.18 && h > .5) c = G[1]; } }
      if (!k) { const [mx, my, mrx, mry, mf] = V2_MOUND, u = (x - mx) / mrx, r = Math.hypot(u, (y - my) / mry), stepX = x >= V2_MSTEP[0] && x <= V2_MSTEP[1];
        if (r < 1) { c = TOP[1 + band(grassV(x, y), 3, x, y)]; if (r > .9 && !(stepX && y < my)) { k = 3; if (y < my) c = ROCK[4 - (r > .96 ? 1 : 0)]; } } // the top, a stone curb round its lip
        else if (Math.abs(u) < 1) { const ey = my + mry * Math.sqrt(1 - u * u); if (y >= ey && y < ey + mf) { c = rockAt(x, y, ey - 10); k = 3; } else if (y >= ey + mf && y < ey + mf + 5) c = mixv(c, [12, 10, 6], .35); } } // its rock face, and the shadow at its foot
      if (!k && MR[i * 4]) { let best = 99, cw = null, sg = 1; for (const cr of V2_ROADS) { if (x < cr.box[0] || y < cr.box[1] || x > cr.box[2] || y > cr.box[3]) continue; const [dd, s] = curveDist(cr, x, y), e = dd - cr.w; if (e < best) { best = e; cw = cr; sg = s; } }
        if (cw && best < noise(x / 9, y / 9) * 3) { const dd = best + cw.w; c = dirtTex(x, y, (1 + sg * dd / cw.w) / 2, cw.w - dd, G); } }
      if (!k) { const [cx, cy, rx, ry] = V2_SQUARE, r = Math.hypot((x - cx) / rx, (y - cy) / ry); if (r < 1 + noise(x / 12, y / 12) * .12) c = dirtTex(x, y, .5, (1 - r) * 30, G); }
      if (!k) for (const [hx, hy] of V2_HOUSES.concat([[V2_SHRINE[0], V2_SHRINE[1]]])) { const r = Math.hypot((x - hx) / 66, (y - hy - 12) / 24); if (r < 1 + noise(x / 10, y / 10) * .15) { c = dirtTex(x, y, .5, (1 - r) * 16, G); break; } }
      const rp = !k && ricePt(x, y);
      if (!k && !rp) { // a terrace's retaining wall: earth and stones under the lip of the paddy above
        for (let t = 1; t <= 8; t++) { const q = ricePt(x, y - t); if (q && q[0] < 1 && q[2] > .3 && V2_RICE.some(R => R[5] && Math.abs(x - R[0]) < R[2] * 1.05 && Math.abs(y - t - R[1]) < R[3] * 1.1)) {
          const st = hash((x / 5) | 0, ((y + (((x / 5) | 0) % 2) * 2) / 4) | 0), j = (x % 5 === 0) || ((y + (((x / 5) | 0) % 2) * 2) % 4 === 0);
          c = j ? ROCK[0] : ROCK[clamp(Math.round(2.6 + st * 1.6 - t * .25), 0, 5)]; k = 1; break; } } }
      if (rp) { const [r, u, v, ry] = rp;
        if (r < .78) { const rw = ((v * ry + 40) % 5 + 5) % 5, tuft = hash(x, y * 7); c = GOLD[clamp(Math.round(2.8 + noise(x / 14, y / 14) * 1.2 - (rw < 1.4 ? 1.6 : 0) + (tuft > .86 ? 1.4 : 0) - (tuft < .06 ? 1 : 0)), 0, 5)]; if (snow) c = mixv(c, [210, 214, 220], .5); k = 1; }
        else if (r < 1) { c = v < -.2 ? mixv(BANK[2], G[3], .5) : v > .5 ? BANK[0] : BANK[1]; k = 1; }
        else if (v > 0) c = mixv(c, [30, 40, 18], .35 * (1.3 - r) / .3); }
      if (y < top + V2_FACE + 6 && k !== 2) c = mixv(c, [12, 10, 6], .4 * (1 - (y - top - V2_FACE) / 6)); // shade at the foot of the face
    }
    put(i, c); if (k) { const bi = (y >> 2) * BW + (x >> 2); block[bi] = Math.max(block[bi], k); }
  }
  g.putImageData(im, 0, 0);
  // the lip of the high ground: leafy clumps hanging over the rock, as in the picture
  for (let x = 0; x < V2W; x += 7) { if (Math.abs(x - V2_FALL[0]) < 34) continue; const y = V2_CLIFF(x); for (let k = 0; k < 3; k++) { const r = 4 + hash(x, k) * 4; g.fillStyle = ['#2e6a26', '#3e8a32', '#5aa848'][k]; g.beginPath(); g.ellipse(x + (hash(k, x) - .5) * 6, y + 1 - k * 1.5, r, r * .7, 0, 0, 7); g.fill(); } }
  // stone stairs up the face where a road meets it
  for (const sx of [236, 700, 1200]) { const t0 = V2_CLIFF(sx) - 4; for (let y = t0; y < t0 + V2_FACE + 8; y += 5) { g.fillStyle = '#6e665a'; g.fillRect(sx - 15, y, 30, 5); g.fillStyle = '#a89e8c'; g.fillRect(sx - 15, y, 30, 2); g.fillStyle = '#3e3a32'; g.fillRect(sx - 15, y + 4, 30, 1); } g.fillStyle = '#4a3a28'; g.fillRect(sx - 17, t0, 2, V2_FACE + 12); g.fillRect(sx + 15, t0, 2, V2_FACE + 12);
    for (let y = t0 + V2_FACE - 10; y < t0 + V2_FACE + 8; y += 4) for (let x = sx - 15; x < sx + 15; x += 4) block[(y >> 2) * BW + (x >> 2)] = 0; }
  { const [mx, my, mrx, mry] = V2_MOUND, [s0, s1] = V2_MSTEP, ny = Math.round(my - mry * Math.sqrt(1 - ((s0 + s1) / 2 - mx) ** 2 / mrx ** 2)); // the mound's steps, from the bank up over its lip
    for (let y = ny - 12; y < ny + 8; y += 5) { g.fillStyle = '#6e665a'; g.fillRect(s0, y, s1 - s0, 5); g.fillStyle = '#a89e8c'; g.fillRect(s0, y, s1 - s0, 2); g.fillStyle = '#3e3a32'; g.fillRect(s0, y + 4, s1 - s0, 1); }
    for (let y = ny - 12; y < ny + 10; y += 4) for (let x = s0; x < s1; x += 4) block[(y >> 2) * BW + (x >> 2)] = 0; }
  // bridges: an arched wooden deck with plank seams, a railing of posts and a top rail along each side
  const bridgeArt = (len, vert) => { const W0 = vert ? 52 : len, H0 = vert ? len : 52, c = document.createElement('canvas'); c.width = W0 + 8; c.height = H0 + 8; const q = c.getContext('2d'); q.translate(4, 4);
    const along = vert ? H0 : W0, across = vert ? W0 : H0, P = (a, b, w, h, col) => { q.fillStyle = col; vert ? q.fillRect(b, a, h, w) : q.fillRect(a, b, w, h); };
    P(2, across / 2 - 12, along - 4, 32, 'rgba(0,0,0,.3)'); // its shadow on the water
    for (let a = 0; a < along; a += 5) { const arch = Math.sin(a / along * Math.PI), col = (a / 5 | 0) % 3 === 0 ? '#7a5230' : (a / 5 | 0) % 3 === 1 ? '#946238' : '#a8743e'; P(a, across / 2 - 15, 4, 30, col); P(a + 4, across / 2 - 15, 1, 30, '#4a2e16'); if (arch > .6) P(a, across / 2 - 15, 4, 2, '#c8925a'); }
    for (const side of [-1, 1]) { const b0 = across / 2 + side * 17 - 2; P(0, b0, along, 5, '#5a3a1e'); P(0, b0, along, 2, '#b07a44'); for (let a = 0; a <= along - 6; a += Math.max(14, (along - 6) / 6)) { P(a, b0 - (vert ? 0 : 7), 6, vert ? 6 : 12, '#4a2e16'); P(a, b0 - (vert ? 0 : 7), 2, vert ? 6 : 12, '#8a5e34'); } }
    for (const e of [0, along - 8]) for (const side of [-1, 1]) P(e, across / 2 + side * 17 - 4, 8, 8, '#3a2412'); // stout end posts
    return c; };
  const T = { windows: [], bridges: [], landings: V2_LANDINGS, letter: V2_LETTER, fallAt: [V2_FALL[0], V2_CLIFF(V2_FALL[0]) + V2_FACE], fallW: V2_FALL[1] };
  for (const [bx, by, o, len] of V2_BRIDGES) { const art = bridgeArt(len, o === 'v'); g.drawImage(art, Math.round(bx - art.width / 2), Math.round(by - art.height / 2));
    for (let y = by - (o === 'v' ? len / 2 : 14); y <= by + (o === 'v' ? len / 2 : 14); y += 4) for (let x = bx - (o === 'v' ? 14 : len / 2); x <= bx + (o === 'v' ? 14 : len / 2); x += 4) block[(y >> 2) * BW + (x >> 2)] = 0; // the deck is walked on
    for (let a = -len / 2; a <= len / 2; a += 4) for (const side of [-1, 1]) { const x = o === 'v' ? bx + side * 18 : bx + a, y = o === 'v' ? by + a : by + side * 18; block[(y >> 2) * BW + (x >> 2)] = 1; } }
  // a landing of flat stones stepping down into the water by each bridge
  for (const [lx, ly] of V2_LANDINGS) { for (let k = 0; k < 5; k++) { const x = lx - 12 + (k % 3) * 11, y = ly - 4 + (k / 3 | 0) * 8; g.fillStyle = '#5a5650'; g.fillRect(x - 1, y + 1, 12, 8); g.fillStyle = '#9a968c'; g.fillRect(x, y, 10, 7); g.fillStyle = '#c4beb0'; g.fillRect(x, y, 10, 2); }
    for (let y = ly - 6; y < ly + 12; y += 4) for (let x = lx - 14; x < lx + 22; x += 4) if (block[(y >> 2) * BW + (x >> 2)] === 2) block[(y >> 2) * BW + (x >> 2)] = 0; }

  { const [kx, ky] = V2_CHERRY, pl = unpackPic(LINHTHU.plaza); g.drawImage(pl, Math.round(kx - pl.width / 2), Math.round(ky - 6 - pl.height / 2)); } // the spirit tree's flagstone circle and its rune ring
  // ---- everything standing on the ground ----
  const P = [], solid = [], at = (img, x, y, foot) => { P.push([img, x, y]); if (foot) solid.push([x - foot[0] / 2, y - foot[1], foot[0], foot[1]]); };
  const spr = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
  const sc = (img, k) => hdAs(spr(img.width * k | 0, img.height * k | 0, q => { q.imageSmoothingEnabled = false; q.drawImage(img, 0, 0, img.width * k | 0, img.height * k | 0); }), img);
  const roadNear = (x, y, m) => V2_ROADS.some(cr => curveDist(cr, x, y)[0] < cr.w + m) || SD(x, y) < 1 + m / 30 || ricePt(x, y);
  const taken = [...Object.values(V2_DOORS).map(([p]) => [p[0], p[1], 40]), [V2_LETTER[0], V2_LETTER[1], 20], [V2_MOUND[0], V2_MOUND[1], 100]];
  const free = (x, y, r) => !roadNear(x, y, r * .6) && taken.every(([a, b, rr]) => Math.hypot(x - a, (y - b) * 1.4) > r + rr) && y > V2_CLIFF(x) + V2_FACE + 6 && !onLot(x, y, r * .3);
  const claim = (x, y, r) => taken.push([x, y, r]);
  const onLot = (x, y, m) => V2_LAYOUT.rects.some(r => x > r[0] - m && x < r[2] + m && y > r[1] - m && y < r[3] + m); // a house, yard, pen or plot stands there
  const atT = (img, x, y, foot) => { img.tree = 1; at(img, x, y, foot); };
  const TR = {}, treeOf = (k, sz) => { const v = k === 'oak' ? sz * 1000 % 3 | 0 : sz * 1000 & 1; sz = Math.round(sz * 25) / 25; return TR[k + sz + v] || (TR[k + sz + v] = tree(season, k, sz, v)); }; // sizes rounded, so the same picture serves many trees
  const canopyClear = (x, y, img) => !V2_LAYOUT.rects.some(r => x + img.width * .35 > r[0] && x - img.width * .35 < r[2] && y > r[1] && y - img.height * .8 < r[3]); // a tree's crown may not stand over a house, a pen or a plot // trees fade when someone walks behind them
  const fenceH = len => BLD.paling(len), fenceV = len => asThing(spr(6, len, q => { for (let y = 0; y < len; y += 7) { q.fillStyle = '#5a3c22'; q.fillRect(1, y, 4, 6); q.fillStyle = '#8a6038'; q.fillRect(1, y, 2, 6); } q.fillStyle = '#6a4a2a'; q.fillRect(2, 0, 2, len); }), 'fencev');
  const stoneRow = len => asThing(spr(len, 12, q => { for (let x = 0; x < len; x += 7) { const h = 7 + (hash(x, len) * 4 | 0); q.fillStyle = '#6a665e'; q.fillRect(x, 12 - h, 7, h); q.fillStyle = '#9a968c'; q.fillRect(x + 1, 12 - h, 5, 2); q.fillStyle = '#3e3c38'; q.fillRect(x + 6, 12 - h, 1, h); } }), 'stonerow');
  // a footprint that would sit on a road or in the stream is reported, so the layout can be moved (Ahn: nothing on the water or the roads)
  const clash = (nm, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y += 6) for (let x = x0; x <= x1; x += 6) { if (SD(x, y) < 1.3) return console.warn('village2: ' + nm + ' in the stream at', x, y); for (const cr of V2_ROADS) if (curveDist(cr, x, y)[0] < cr.w + 2) return console.warn('village2: ' + nm + ' on a road at', x, y); } };
  for (const [hx, hy, v, nm, k = 1] of V2_HOUSES) {
    const h0 = BLD.hut(season, v), h = k === 1 ? h0 : sc(h0, k); h.win = (h0.win || []).map(([a, b]) => [a * k, b * k]); at(h, hx, hy, [h.width - 26 * k, 16]); clash('house ' + hx, hx - h.width / 2, hy - 40, hx + h.width / 2, hy + 26); claim(hx, hy - 30, 74); for (const [a, b] of h.win || []) T.windows.push([hx + a, hy + b]);
    const yw = h.width + 28, y0 = hy + 22, half = (yw - 34) / 2 | 0;
    at(fenceH(half), hx - yw / 2 + half / 2, y0, [half, 4]); at(fenceH(half), hx + yw / 2 - half / 2, y0, [half, 4]);
    at(fenceV(70), hx - yw / 2, y0, [4, 70]); at(fenceV(70), hx + yw / 2, y0, [4, 70]);
    if (v === 1 && nm === 'Nhà thợ mộc') { at(woodpile(season), hx - 104, hy + 4, [50, 10]); at(logPile(), hx - 74, hy + 44, [30, 6]); at(logPile(), hx - 50, hy + 52, [30, 6]); at(asThing(spr(40, 20, q => { q.fillStyle = '#4a2e16'; q.fillRect(4, 8, 3, 12); q.fillRect(33, 8, 3, 12); q.fillStyle = '#8a5e34'; q.fillRect(0, 4, 40, 5); q.fillStyle = '#b07a44'; q.fillRect(0, 4, 40, 1); q.fillStyle = '#d0b080'; q.fillRect(10, 1, 14, 3); }), 'bench'), hx + 34, hy + 50, [36, 6]); }
    else if (hash(hx, hy) > .45) at(stoneRow(48), hx - yw / 2 + 30, y0 + 2, [48, 4]);
    for (const [dx, kind] of [[-58, 'barrel'], [-46, 'jar'], [52, 'jar']]) if (hash(hx + dx, hy) > .35) at(prop(kind, season), hx + dx, hy + 8, [8, 4]);
  }
  { const am = BLD.templeSmall(season); at(am, V2_SHRINE[0], V2_SHRINE[1], [am.width - 20, 18]); claim(V2_SHRINE[0], V2_SHRINE[1] - 30, 70); for (const [a, b] of am.win || []) T.windows.push([V2_SHRINE[0] + a, V2_SHRINE[1] + b]); T.seclude = { x: V2_SHRINE[0], y: V2_SHRINE[1] + 26, n: 'Am thờ trong thôn' }; }
  for (const [x, y] of [[372, 262], [880, 330], [330, 630], [1142, 712], [1360, 300]]) if (free(x, y, 20)) { at(haystack(season), x, y, [26, 8]); claim(x, y, 26); }
  // vegetable plots (the three herb fields are drawn by the game, they grow)
  for (const [x, y, st] of V2_PLOTS) { at(field(season, st), x, y, [76, 30]); claim(x, y - 20, 46); clash('plot ' + x, x - 40, y - 30, x + 40, y); }
  for (const [x, y] of V2_FIELDS) { claim(x, y - 20, 46); solid.push([x - 38, y - 30, 76, 30]); clash('herb field ' + x, x - 40, y - 30, x + 40, y); }
  { const [cx, cy] = V2_SQUARE; at(prop('well', season), cx, cy + 10, [22, 10]); claim(cx, cy, 30); at(logSeat(season), cx - 54, cy + 4, [24, 6]); at(logSeat(season), cx + 54, cy + 4, [24, 6]); at(prop('barrel', season), cx + 30, cy + 22, [8, 4]); }
  { const [sx, sy] = V2_SMITHY; at(asThing(spr(110, 92, q => { // a smithy: an open shed under thatch, a stone forge glowing, an anvil, tools on the wall
      const W = ['#2a1a0e', '#4a2e16', '#6e4626'];
      q.fillStyle = '#3a2a1e'; q.fillRect(10, 40, 90, 46); q.fillStyle = '#2a1e16'; q.fillRect(14, 44, 82, 40); // the back wall in shadow
      for (const [x, k] of [[60, 0], [72, 1], [84, 2]]) { q.fillStyle = '#8a8e92'; q.fillRect(x, 50 + k * 2, 3, 14); q.fillStyle = '#5a3a1e'; q.fillRect(x, 62 + k * 2, 3, 8); } // tongs and hammers hung up
      q.fillStyle = '#5a5650'; q.fillRect(18, 56, 32, 28); q.fillStyle = '#7a756c'; q.fillRect(18, 56, 32, 4); q.fillStyle = '#ff8a2a'; q.fillRect(24, 62, 20, 10); q.fillStyle = '#ffd060'; q.fillRect(28, 64, 12, 6); // the forge's mouth
      q.fillStyle = '#3a3a3e'; q.fillRect(62, 74, 24, 6); q.fillRect(68, 80, 12, 6); q.fillStyle = '#6a6e74'; q.fillRect(62, 74, 24, 2); // the anvil
      for (const x of [8, 98]) { q.fillStyle = W[1]; q.fillRect(x, 30, 5, 58); q.fillStyle = W[2]; q.fillRect(x, 30, 2, 58); }
      q.drawImage(BLD.hut(season, 0), 0, 0, 124, 46, 0, 0, 110, 44); }), 'smithy', { p: 6 }), sx, sy, [96, 16]); claim(sx, sy - 30, 70); T.forge = [sx - 21, sy - 22]; clash('smithy', sx - 50, sy - 40, sx + 50, sy); }
  for (const [mx, my] of V2_MARKET) { claim(mx, my - 10, 40); clash('stall ' + mx, mx - 24, my - 20, mx + 24, my + 4); }
  // pens: a chicken run, a byre with a buffalo and a cow
  for (const [px, py, kind] of V2_PENS) { const w = kind === 'trau' ? 110 : kind === 'heo' ? 70 : 100, h = kind === 'trau' ? 56 : kind === 'heo' ? 44 : 62; clash('pen ' + px, px - w / 2, py - h, px + w / 2, py); claim(px, py - h / 2, w / 2 + 10);
    at(fenceH(w), px, py - h, [w, 4]); at(fenceH(w), px, py, [w, 4]); at(fenceV(h), px - w / 2, py, [4, h]); at(fenceV(h), px + w / 2, py, [4, h]);
    if (kind === 'ga') { at(asThing(unpackPic(FARM.coop), 'coop'), px - w / 2 + 20, py - h + 32, [26, 6]); at(asThing(unpackPic(FARM.coop), 'coop'), px + w / 2 - 20, py - h + 30, [26, 6]);
    } // two coops on legs with their ramps; the hens and ducks peck about the run (AMB.village)
    else if (kind === 'heo') { // a sty: a mud wallow, a trough, three pink pigs
      at(asThing(spr(40, 14, q => { q.fillStyle = '#5a4030'; q.beginPath(); q.ellipse(20, 7, 19, 6, 0, 0, 7); q.fill(); q.fillStyle = '#6e5038'; q.beginPath(); q.ellipse(17, 6, 12, 3.5, 0, 0, 7); q.fill(); }), 'mud'), px - 8, py - 6);
      at(asThing(spr(24, 8, q => { q.fillStyle = '#4a2e16'; q.fillRect(0, 2, 24, 6); q.fillStyle = '#7a5230'; q.fillRect(1, 0, 22, 3); q.fillStyle = '#c8b890'; q.fillRect(3, 1, 18, 1); }), 'trough'), px + 20, py - 30);
    } // the pigs root about in it (AMB.village)
    else { // the buffalo and the cow graze before their thatched byre (AMB.village)
      at(asThing(unpackPic(FARM.byre), 'byre'), px - w / 2 + 34, py - h + 26, [52, 8]); at(asThing(spr(26, 10, q => { q.fillStyle = '#5a3a1e'; q.fillRect(0, 2, 26, 8); q.fillStyle = '#8a6a2a'; q.fillRect(2, 0, 22, 4); }), 'trough', { hay: 1 }), px + 30, py - 6); } } // and a manger of hay
  claim(V2_PORTAL[0], V2_PORTAL[1] - 20, 72); for (const [dx, dy] of [[-66, -30], [66, -30], [-66, 30], [66, 30]]) at(stoneLantern(season), V2_PORTAL[0] + dx, V2_PORTAL[1] + dy, [8, 5]);
  claim(V2_POOL[0], V2_POOL[1], 70);
  // a few stone lanterns along the roads, far apart (Ahn: lồng đèn đường rải rác, đừng nhiều); index lights them at night
  T.roadLamps = [];
  for (const [r, f, sd] of [[0, .16, 1], [0, .4, -1], [0, .78, 1], [1, .5, 1], [3, .2, -1], [3, .86, 1], [6, .45, -1], [9, .5, 1]]) { const L = V2_ROADS[r].L, i = clamp(Math.round(f * (L.length - 1)), 1, L.length - 2);
    const [x0, y0] = L[i], dx = L[i + 1][0] - L[i - 1][0], dy = L[i + 1][1] - L[i - 1][1], n = Math.hypot(dx, dy) || 1, o = V2_ROADS[r].w + 9, x = Math.round(x0 - dy / n * o * sd), y = Math.round(y0 + dx / n * o * sd);
    if (onLot(x, y, 6) || SD(x, y) < 1.5 || V2_ROADS.some(c => curveDist(c, x, y)[0] < c.w + 3) || taken.some(([a, b, rr]) => Math.hypot(x - a, (y - b) * 1.4) < rr + 8)) continue; at(stoneLantern(season), x, y, [8, 5]); claim(x, y, 12); T.roadLamps.push([x, y - 20, '#ffa850', 26]); }
  { const [gx, gy] = V2_GATE, G = SC('gate', season === 'winter' ? season : ''); at(asThing(spr(G.width, G.height, q => { q.drawImage(G, 0, 0); q.fillStyle = '#1c0e08'; q.fillRect(70, 52, 90, 21); q.fillStyle = '#c89a40'; q.fillRect(71, 53, 88, 19); q.fillStyle = '#2a1410'; q.fillRect(73, 55, 84, 15); // the village's name on the board
      q.fillStyle = '#f4d890'; q.font = 'bold 9px "Be Vietnam Pro", system-ui'; q.textAlign = 'center'; if (!MUC.on) q.fillText('THÔN DƯỚI NÚI', 115, 66); }), 'vgate'), gx, gy); T.signs = [[gx - G.width / 2 + 115, gy - G.height + 62.5, 'THÔN DƯỚI NÚI', 9]];
    solid.push(...[-91, -41, 39, 89].map(dx => [gx + dx - 7, gy - 8, 14, 8])); claim(gx, gy - 30, 110);
    for (const sd of [-1, 1]) { at(stoneRow(70), gx + sd * 128, gy - 2, [70, 6]); at(bambooFence(season, 70), gx + sd * 200, gy - 4, [70, 6]); } }
  // ornaments of the pack where nothing else stands: a lotus pond, scholar's rocks, orchids, lingzhi, bamboo shoots, fallen petals
  { const D = ['pond', 'orchid', 'stone', 'lingzhi', 'petals', 'rocks', 'orchid', 'shoots', 'pond', 'petals', 'orchid', 'stone', 'lingzhi', 'petals', 'shoots', 'rocks', 'orchid', 'petals', 'stone', 'orchid', 'lingzhi', 'petals']; let n = 0;
    for (let k = 0; k < 400 && n < D.length; k++) { const c = SC(D[n], season === 'winter' && /pond|stone|rocks|orchid/.test(D[n]) ? season : ''), x = 110 + hash(k, 41) * (V2W - 220), y = 190 + hash(41, k) * (V2H - 270), r = c.width * .6 + 8; if (SD(x, y) < 1.7 || !free(x, y, r)) continue; at(c, x, y, D[n] === 'rocks' ? [48, 8] : D[n] === 'stone' ? [20, 6] : undefined); claim(x, y, r); n++; } }
  // trees: cherries through the village, woods and bamboo thick along the edges, the high ground wooded
  for (let x = -10; x < V2W + 20; x += 22) { const y = V2_CLIFF(x) - 2 - hash(x, 2) * 8; if (Math.abs(x - V2_FALL[0]) > 44 && Math.abs(x - V2_CHERRY[0]) > 70 && ![236, 700, 1200].some(s => Math.abs(x - s) < 24)) atT(tree(season, hash(x, 7) > .5 ? 'pine' : 'oak', .66 + hash(x, 5) * .16, 1), x, y); }
  { const [x, y] = V2_CHERRY; atT(asThing(unpackPic(LINHTHU.tree), 'spirit', { sn: season, p: 14 }), x, y, [24, 8]); claim(x, y - 4, 24); } // Cây Linh Lực, the biggest tree, its crystal glowing in the trunk
  const CH = [[113, 214], [446, 222], [640, 120], [1080, 120], [690, 250], [770, 300], [916, 236], [1240, 290], [190, 327], [363, 446], [619, 488], [856, 360], [845, 560], [1059, 650], [1148, 545], [1360, 454], [1372, 600], [580, 700], [268, 660], [420, 846], [732, 822], [884, 744], [1077, 730], [1520, 560], [556, 552], [1262, 470], [1500, 420]];
  for (const [x, y] of CH) for (const [dx, dy] of [[0, 0], [18, 10], [-18, 12], [0, 24], [30, -10]]) if (free(x + dx, y + dy, 30) && canopyClear(x + dx, y + dy, treeOf('sakura', 1 + hash(x, y) * .16))) { atT(treeOf('sakura', 1 + hash(x, y) * .16), x + dx, y + dy, [12, 5]); claim(x + dx, y + dy, 38); break; }
  const edge = (x, y) => x < 90 || x > 1530 || y > 850 || (y < 160 && (x < 60 || x > 1560));
  for (let y = 70; y < V2H + 60; y += 26) for (let x = -20; x < V2W + 40; x += 30) { const jx = x + (hash(x, y) - .5) * 22, jy = y + (hash(y, x) - .5) * 16;
    if (Math.abs(jx - V2_MOUND[0]) < V2_MOUND[2] + 30 && jy > V2_MOUND[1] - 40) continue; // no crowns over the wolves' mound
    if (!edge(jx, jy) || !free(jx, jy, 18) || !canopyClear(jx, jy, treeOf('oak', .9 + hash(jx, jy) * .16))) continue; const b = hash(jx, jy * 3) > .45 && ((jx < 110 && jy > 300 && jy < 560) || (jx > 1490 && jy > 300 && jy < 380) || (jx < 230 && jy > 800)); (b ? at : atT)(b ? bambooClump(season) : treeOf('oak', .9 + hash(jx, jy) * .16), jx, jy, [14, 5]); claim(jx, jy, 18); }
  for (let k = 0; k < 90; k++) { const x = hash(k, 3) * V2W, y = 130 + hash(3, k) * (V2H - 150); if (free(x, y, 8)) { at(k % 3 ? bush(season, 6 + (k % 3)) : prop('flowers', season), x, y); claim(x, y, 8); } }
  for (let k = 0; k < 70; k++) { const i = 8 + (k * 7) % (V2_STREAM.L.length - 20), [x, y] = V2_STREAM.L[i], sd = k % 2 ? 1 : -1, x2 = x + sd * (V2_STREAM.w + 6 + hash(k, 1) * 6), y2 = y + hash(1, k) * 8; if (free(x2, y2, 3) && !V2_LANDINGS.some(([a, b]) => Math.hypot(a - x2, b - y2) < 26)) at(k % 4 ? prop('reed', season) : prop('rock', season), x2, y2); }
  for (const cr of V2_ROADS.slice(0, 2)) for (let i = 6; i < cr.L.length; i += 9) { const [x, y] = cr.L[i], x2 = x + (i % 2 ? 1 : -1) * (cr.w + 10), y2 = y + 4; if (free(x2, y2, 6)) { at(prop('flowers', season), x2, y2); claim(x2, y2, 6); } }
  for (let y = 0; y < V2H; y += 4) for (let x = 0; x < V2W; x += 4) if (edge(x, y) && !roadNear(x, y, 4) && !Object.values(V2_DOORS).some(([p]) => Math.hypot(p[0] - x, p[1] - y) < 50)) block[(y >> 2) * BW + (x >> 2)] = Math.max(block[(y >> 2) * BW + (x >> 2)], 1); // the woods round the village are not walked into
  const labels = [[V2_PORTAL[0], V2_PORTAL[1] - 46, 'Trận truyền tống'], [V2_SQUARE[0], V2_SQUARE[1] - 50, 'Giếng làng'], [V2_SHRINE[0], V2_SHRINE[1] - 104, 'Am thờ']].concat(V2_HOUSES.filter(h => h[3]).map(h => [h[0], h[1] - 104, h[3]]));
  return { cv, block, wd, P, solid, T, labels };
}

// farm animals, side on, facing right (Ahn: thú vật cho đúng dáng): frame 0 stands, 1 to 3 walk, 4 grazes or pecks, at the people's fineness (tall.js tallQ).
const ANI_C = {};
function animalSprite(kind, fr) { const key = kind + fr; let c = ANI_C[key]; if (!c) { c = ANI_C[key] = unpackPic(FARM[key]); c.foot = [c.width / 2 | 0, c.height - 1]; } return c; }
// a standing person is never left on a road (Ahn: người mẹ chắn đường): the nearest spot beside it, off the water and the lots
function v2OffRoad(x, y) { const ok = (a, b) => V2_ROADS.every(c => curveDist(c, a, b)[0] > c.w + 5) && curveDist(V2_STREAM, a, b)[0] > V2_STREAM.w + 8 && !V2_LAYOUT.rects.some(r => a > r[0] && a < r[2] && b > r[1] && b < r[3] - 24); // a yard in front of a house is fine, the house is not
  for (let r = 0; r < 90; r += 4) for (let k = 0, n = r ? 12 : 1; k < n; k++) { const a = x + Math.cos(k / n * 6.283) * r, b = y + Math.sin(k / n * 6.283) * r; if (ok(a, b)) return [Math.round(a), Math.round(b)]; } return [x, y]; }
// the village folk, put where the layout put their work: the smith at his forge, the traders at their stalls, farmers hoeing
// the plots, two kneeling before the old cherry, people coming and going on every road (Ahn: thêm người đi lại)
AMB.village = (() => { const [sx, sy] = V2_SMITHY, M = Object.fromEntries(V2_MARKET.map(m => [m[2], m])), [kx, ky] = V2_CHERRY, Q = V2_SQUARE;
  const stall = (k, who, n, line) => M[k] && { who, act: 'stand', x: M[k][0], y: M[k][1] - 6, prop: k, n, line }; // a stall the layout found no room for is left out
  return [
    { who: 'smith', act: 'hammer', x: sx + 20, y: sy + 10, n: 'Thợ rèn', line: 'Rèn lưỡi phải rèn lúc than đỏ. Kiếm sắt phái phát cho đệ tử mới cũng do lò này đánh ra đấy.' },
    stall('vai', 'v2', 'Bán vải', 'Vải gai, vải lụa, may áo đi đường. Người lên núi tu tiên cũng phải mặc ấm.'),
    stall('rau', 'v4', 'Bán rau', 'Cải sớm, bí non, hái từ sáng. Ruộng lúa năm nay được mùa.'),
    stall('dan', 'v3', 'Thầy thuốc', 'Linh Chi phơi khô sắc với gừng, trị ho rất tốt. Cẩn thận rắn ở bìa rừng.'),
    ...V2_PENS.flatMap(([px, py, k]) => { const w = k === 'trau' ? 110 : k === 'heo' ? 70 : 100, h = k === 'trau' ? 56 : k === 'heo' ? 44 : 62, box = [px - w / 2 + 12, py - h + 12, px + w / 2 - 12, py - 6];
      const kinds = k === 'trau' ? ['trau', 'bo'] : k === 'heo' ? ['heo', 'heo'] : ['gatrong', 'ga', 'ga', 'vit', 'vitnau'];
      return kinds.map((kind, i) => ({ act: 'animal', kind, box, x: box[0] + (box[2] - box[0]) * (i + .5) / kinds.length, y: (box[1] + box[3]) / 2 + (i % 2 ? 4 : -4), sp: kind.startsWith('ga') || kind.startsWith('vit') ? 14 : kind === 'heo' ? 9 : 6 })); }),
    ...[['cho', Q[0] + 70, Q[1] + 30, 20], ['cho', 700, 452, 24], ['meo', Q[0] - 90, Q[1] + 34, 13], ['meo', 1180, 420, 13]].map(([kind, x, y, sp]) => ({ act: 'animal', kind, box: [x - 46, y - 12, x + 46, y + 12], x, y, sp })), // dogs and cats about the square and the road (drawn by brute.js alone)
    { who: 'v2', act: 'bow', x: kx - 14, y: ky + 40, n: null }, { who: 'v5', act: 'bow', x: kx + 14, y: ky + 42, n: null }, // on the circle before the spirit tree
    { who: 'v1', act: 'sit', x: Q[0] - 54, y: Q[1] + 8, n: null }, { who: 'v3', act: 'sit', x: Q[0] + 54, y: Q[1] + 8, n: null }, // on the logs by the well
    ...V2_PLOTS.slice(0, 2).map(([x, y]) => ({ who: 'v4', act: 'hoe', x: x - 18, y: y + 10, n: null })),
    // coming and going: along the main road, over each bridge, out to the gate, up to the stairs
    { who: 'v5', act: 'walk', pts: [[905, 446], [880, 540], [840, 630], [792, 720], [840, 630], [880, 540]], sp: 32 },
    { who: 'v2', act: 'walk', pts: [[560, 410], [690, 452], [763, 456], [905, 446], [763, 456], [690, 452]], sp: 28 },
    { who: 'v1', act: 'walk', pts: [[1010, 428], [1160, 414], [1330, 400], [1160, 414]], sp: 30 },
    { who: 'v3', act: 'walk', pts: [[160, 384], [380, 394], [560, 410], [380, 394]], sp: 26 },
    { who: 'v5', act: 'walk', pts: [[660, 262], [826, 238], [926, 236], [1070, 246], [926, 236], [826, 238]], sp: 26 },
    { who: 'v4', act: 'walk', pts: [[1330, 400], [1356, 520], [1318, 640], [1232, 722], [1318, 640], [1356, 520]], sp: 24 },
    { who: 'v1', act: 'walk', pts: [[792, 720], [680, 742], [560, 772], [680, 742]], sp: 27 },
    { who: 'v2', act: 'walk', pts: [[160, 384], [150, 480], [140, 560], [150, 480]], sp: 25 },
    { who: 'v3', act: 'walk', pts: [[1104, 786], [960, 812], [840, 820], [960, 812]], sp: 24 },
    { who: 'hunter', act: 'walk', pts: [[380, 394], [338, 300], [298, 210], [338, 300]], sp: 30 },
    { who: 'v5', act: 'sit', x: V2_PORTAL[0] - 46, y: V2_PORTAL[1] + 46, n: null },
    { who: 'disciple', act: 'stand', x: V2_GATE[0] + 40, y: V2_GATE[1] - 26, n: null },
    // at the village's edge, where the beasts come close: hunters at grips with them
    { who: 'hunter', act: 'fight', x: 104, y: 404, beast: 'grey', bx: 140, by: 406 },
    { who: 'luc', act: 'fight', x: 380, y: 866, beast: 'boar', bx: 418, by: 868 },
  ].filter(Boolean); })();
