// The map of the draft: a valley under northern mountains, a ridge in the east, a river from a waterfall, a village.
'use strict';
const WW = 2400, WH = 1500, CH1 = 52, CH2 = 44; // world size; cliff heights of the two tiers
const riverX = y => 1250 + Math.sin(y / 130) * 46 + (y - 300) * .05, RW = 36;
// roads as smooth curves: control points a Catmull-Rom spline runs through, cut into short pieces so they join without corners
// branch roads start on their parent's centre line so the dirt runs on unbroken; each road ends somewhere: a beast ground, a gate, the town
const VROADS = [
  { p: [[850, 760], [850, 905], [858, 1060], [842, 1240], [862, 1380], [850, 1500]], w: 24 }, // south: past the portal to Thành Triệu Quốc
  { p: [[850, 600], [850, 660]], w: 16 },
  { p: [[700, 722], [560, 738], [430, 768], [330, 792]], w: 22 }, // west out of the plaza
  { p: [[330, 792], [300, 860], [276, 944]], w: 16 }, // on to the bears' ground
  { p: [[284, 930], [330, 1010], [396, 1066]], w: 12 }, // trail to the herb glade
  { p: [[630, 722], [632, 560], [642, 474], [692, 442], [860, 438], [1050, 438], [1150, 436]], w: 14 }, // north lane to the mountain path up to Hằng Hà
  { p: [[846, 1236], [780, 1262], [702, 1252]], w: 12 }, // trail to the boars' ground
  { p: [[852, 1050], [940, 1080], [1010, 1140], [1012, 1220], [1010, 1292]], w: 16 }, // south-east to the snakes' hollow
  { p: [[1000, 722], [1130, 742], [1250, 762], [1380, 780], [1500, 795], [1600, 805]], w: 22 }, // east over the bridge to the ridge
  { p: [[1330, 778], [1350, 690], [1362, 604]], w: 14 }, // north on the east bank to the wolves' glade
  { p: [[1450, 792], [1468, 920], [1452, 1060], [1498, 1180], [1514, 1244]], w: 14 }, // south on the east bank to the frost wolves
  { p: [[1458, 1000], [1506, 992], [1552, 986]], w: 12 }, // a spur east to the canyon under the ridge
];
function spline(P) {
  const out = [P[0]], at = i => P[clamp(i, 0, P.length - 1)];
  for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 16));
    for (let k = 1; k <= n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (p0, p1, p2, p3) => .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3);
      out.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]); } }
  return out;
}
const ROAD_LINES = VROADS.map(r => ({ w: r.w, pts: spline(r.p) }));
const pathAt = ROAD_LINES.flatMap(({ w, pts }) => pts.slice(1).map((q, i) => [pts[i][0], pts[i][1], q[0], q[1], w])); // [x0, y0, x1, y1, half width]
// the pieces near each 64px cell, so a lookup tests a handful of pieces, not hundreds; answers hold up to 100px from a road
const PB = 64, PBW = Math.ceil(WW / PB), PBH = Math.ceil(WH / PB), PBUCK = Array.from({ length: PBW * PBH }, () => []);
for (const sg of pathAt) { const m = sg[4] + 100; for (let by = Math.max(0, (Math.min(sg[1], sg[3]) - m) / PB | 0); by <= Math.min(PBH - 1, (Math.max(sg[1], sg[3]) + m) / PB | 0); by++) for (let bx = Math.max(0, (Math.min(sg[0], sg[2]) - m) / PB | 0); bx <= Math.min(PBW - 1, (Math.max(sg[0], sg[2]) + m) / PB | 0); bx++) PBUCK[by * PBW + bx].push(sg); }
const segsAt = (x, y) => PBUCK[clamp(y / PB | 0, 0, PBH - 1) * PBW + clamp(x / PB | 0, 0, PBW - 1)];
const segD = ([x0, y0, x1, y1, w], x, y) => { const dx = x1 - x0, dy = y1 - y0, u = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - x0 - dx * u, y - y0 - dy * u) - w; };
// tier 1 highland: the northern range, the eastern ridge, hills in the south-west; tier 2 sits on top of it
const N1 = (x, y) => y < 250 + noise(x / 140, 3) * 60 + noise(x / 40, 7) * 14 || Math.abs(x - 1700 - noise(y / 160, 11) * 60) < 92 + noise(y / 60, 13) * 26 || Math.hypot(x - 260, (y - 1290) * 1.3) < 150 + noise(x / 40, y / 40) * 30;
const N2 = (x, y) => y < 150 + noise(x / 120, 5) * 46 || Math.abs(x - 1700 - noise(y / 160, 11) * 60) < 40 + noise(y / 50, 17) * 14;
function onPath(x, y) { // the nearest piece decides, so the edge stays clean where pieces overlap
  let m = 1e9; for (const sg of segsAt(x, y)) m = Math.min(m, segD(sg, x, y)); m -= noise(x / 9, y / 9) * 3;
  return m < 6 ? m : 99;
}
const PLAZA = { x0: 690, x1: 1010, y0: 600, y1: 770 };
// the plaza with a ragged edge where grass creeps in
const inPl = (x, y) => { if (x < PLAZA.x0 || x > PLAZA.x1 || y < PLAZA.y0 || y > PLAZA.y1) return false; const e = Math.min(x - PLAZA.x0, PLAZA.x1 - x, y - PLAZA.y0, PLAZA.y1 - y); return e > 6 + noise(x / 14, y / 14) * 8 + (e < 30 && hash(x >> 3, y >> 3) > .7 ? 12 : 0); };

// everything about the ground, computed once per season: colours, what blocks walking, the plateau masks
function buildGround(season) {
  const S = SEASON[season], snow = season === 'winter', cv = document.createElement('canvas'); cv.width = WW; cv.height = WH;
  const g = cv.getContext('2d'), im = g.createImageData(WW, WH), d = im.data;
  const F = new Uint8Array(WW * WH), P1 = new Uint8Array(WW * WH), P2 = new Uint8Array(WW * WH), block = new Uint8Array((WW >> 2) * (WH >> 2));
  for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) { const i = y * WW + x; P1[i] = N1(x, y) ? 1 : 0; P2[i] = P1[i] && N2(x, y) ? 1 : 0; }
  const SCREE = snow ? ramp('#9aa6b4', '#bcc6d2', '#dce4ec', '#f0f4f8', '#ffffff') : ramp('#3e3a32', '#585246', '#746c5c', '#908672', '#aca08a');
  const TOP = snow ? ramp('#b4c0cc', '#c8d2dc', '#dae2ea', '#eaf0f4', '#f8fbfd') : S.grass.map(c => mixv(c, [14, 28, 30], .32));
  const FACE = ramp('#2a2622', '#3e3832', '#554d44', '#6e6458', '#8a7e6e', '#a69886');
  const put = (i, c) => { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; };
  for (let x = 0; x < WW; x++) {
    let since1 = 999, since2 = 999;
    for (let y = 0; y < WH; y++) {
      const i = y * WW + x;
      since1 = P1[i] ? 0 : since1 + 1; since2 = P2[i] ? 0 : since2 + 1;
      let c, k = '';
      // a cliff face shows below a plateau edge, its rock in vertical columns, a grass lip, a dark foot
      const face = (since, CH) => stoneWall(x, y, since, CH, TOP, snow);
      const lip = (y + 2 < WH && !P1[i + 2 * WW]) || (y + 1 < WH && !P1[i + WW]);
      const sw = Math.abs(x - riverX(y)), onTop = P1[i] && !(since2 <= CH2 && !P2[i]); // the river runs down from the top of the map as a stream over both tiers
      if (P2[i]) { const n2 = noise(x / 30, y / 30); c = n2 > .25 ? TOP[clamp(Math.floor(2 + hash(x, y) * 2), 0, 4)] : SCREE[clamp(Math.floor(2.2 + noise(x / 7, y / 7) * 1.6 + hash(x, y) * .7), 0, 4)]; if (!P2[i + 2 * WW] || !P2[i + WW]) c = SCREE[4]; k = 'b'; }
      else if (since2 <= CH2 && P1[i]) { c = face(since2, CH2); k = 'f'; }
      else if (P1[i]) { c = TOP[1 + band(grassV(x, y), 3, x, y)]; if (lip) c = snow ? [250, 252, 255] : mixv(TOP[4], [200, 210, 150], .3); k = 'b'; }
      else if (since1 <= CH1) { c = face(since1, CH1); k = 'f'; } // the faces stay rock: the waterfalls are drawn over them
      else {
        // grass in a few flat tones laid out in wide soft patches, dither only along their edges
        c = S.grass[1 + band(grassV(x, y), 3, x, y)];
        const rx = riverX(y), dw = Math.abs(x - rx);
        const pd = onPath(x, y), inPlaza = inPl(x, y);
        if (dw < RW) { c = [30, 74, 106]; k = 'w'; }
        else if (dw < RW + 7) {
          // a bank of rounded pebbles between the water and the grass
          const px = Math.floor(x / 5), py = Math.floor(y / 4), u = x % 5, v = y % 4, h = hash(px, py);
          c = (u === 0 || v === 3) ? WSTN[1] : WSTN[clamp(Math.round(3 + h * 1.6 - (u > 2 ? .6 : 0) - (v > 1 ? .5 : 0)), 2, 5)];
          if (dw > RW + 5 && h > .5) c = S.grass[1];
          if (snow) c = mixv(c, [236, 242, 248], .5);
        }
        else if (inPlaza) {
          // irregular flagstones with grass in the seams
          const G = 15; let d1 = 1e9, d2 = 1e9, id = 0; const cx = Math.floor(x / G), cy = Math.floor(y / G);
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const sx = (cx + a) * G + hash(cx + a, cy + b) * G, sy = (cy + b) * G + hash(cy + b, cx + a + 50) * G, dd = Math.hypot(x - sx, y - sy); if (dd < d1) { d2 = d1; d1 = dd; id = (cx + a) * 997 + cy + b; } else if (dd < d2) d2 = dd; }
          const FL = ramp('#6e6658', '#8c8270', '#a89c86', '#c2b69c', '#d8ccb0');
          c = d2 - d1 < 1.6 ? (hash(x, y) > .5 ? S.tuft[1] : FL[0]) : FL[clamp(Math.round(2.4 + (hash(id, 3) - .5) * 1.6 - (d2 - d1 < 3 ? .8 : 0)), 0, 4)];
          if (snow && d2 - d1 >= 1.6) c = mixv(c, [240, 245, 250], .55);
        } else if (pd < 2 && pd + hash(x, y) * 3 < 1.5) {
          const e = pd > -3 ? clamp((pd + 3) / 5, 0, 1) : 0;
          c = mixv(DIRT[clamp(Math.floor(hash(x >> 1, y >> 1) * 2.2 + hash(x, y) * .8) + 1, 1, 4)], [176, 146, 100], .42);
          if (hash(x * 7, y * 3) > .985) c = STONE[3];
          if (e > 0 && hash(x, y) < e * .6) c = mixv(c, DIRT[0], .5);
          if (snow) c = mixv(c, [232, 238, 244], .5);
        }
        // shade on the ground at the foot of a cliff
        if (since1 > CH1 && since1 < CH1 + 7) c = mixv(c, [10, 14, 10], .35 * (1 - (since1 - CH1) / 7));
      }
      if (onTop && k === 'b' && sw < RW * .6 + 5) { if (sw < RW * .6) { c = snow ? [190, 214, 232] : [30, 74, 106]; k = 'w'; } else c = WSTN[3]; }
      put(i, c);
      if (k) { const bi = (y >> 2) * (WW >> 2) + (x >> 2); block[bi] = k === 'w' ? 2 : k === 'f' ? 3 : Math.max(block[bi], 1); if (k === 'f') F[i] = 1; }
    }
  }
  for (let y = 0; y < WH; y++) {
    let left = 99; for (let x = 0; x < WW; x++) { const i = y * WW + x; if (P1[i]) { left = 0; continue; } left++; if (left <= 10 && !F[i]) { const v = left / 10; put(i, FACE[clamp(Math.round(1.6 - v + (hash(x >> 1, y >> 3) - .5)), 0, 5)]); if (left === 10) put(i, FACE[0]); F[i] = 2; block[(y >> 2) * (WW >> 2) + (x >> 2)] = 3; } }
    let right = 99; for (let x = WW - 1; x >= 0; x--) { const i = y * WW + x; if (P1[i]) { right = 0; continue; } right++; if (right <= 10 && !F[i]) { const v = right / 10; put(i, FACE[clamp(Math.round(4.2 - v * 1.6 + (hash(x >> 1, y >> 3) - .5)), 0, 5)]); if (right === 10) put(i, FACE[1]); block[(y >> 2) * (WW >> 2) + (x >> 2)] = 3; } }
  }
  g.putImageData(im, 0, 0);
  return { cv, block, P1 };
}

// the cave under the northern cliffs: a cellular-automaton maze, rock faces where walls meet the floor
const CW = 1400, CHT = 960, CAVE_IN = [700, 150];
function buildCave() {
  const G = 8, gw = CW / G, gh = CHT / G; let m = new Float32Array(gw * gh); SEED = 99;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) m[j * gw + i] = (i < 2 || j < 2 || i > gw - 3 || j > gh - 3) ? 1 : rnd() < .48 ? 1 : 0;
  const open = (cx, cy, r) => { for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (Math.hypot(i * G - cx, j * G - cy) < r) m[j * gw + i] = 0; };
  open(CAVE_IN[0], CAVE_IN[1] + 30, 70);
  for (let it = 0; it < 5; it++) { const n = new Float32Array(gw * gh); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { if (i < 2 || j < 2 || i > gw - 3 || j > gh - 3) { n[j * gw + i] = 1; continue; } let c = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) c += m[(j + b) * gw + i + a]; n[j * gw + i] = c >= 5 ? 1 : 0; } m = n; open(CAVE_IN[0], CAVE_IN[1] + 30, 60); }
  // keep only the floor that can be reached from the way in
  const seen = new Uint8Array(gw * gh), st = [((CAVE_IN[1] + 30) / G | 0) * gw + (CAVE_IN[0] / G | 0)];
  while (st.length) { const k = st.pop(); if (seen[k] || m[k]) continue; seen[k] = 1; st.push(k - 1, k + 1, k - gw, k + gw); }
  for (let k = 0; k < gw * gh; k++) if (!seen[k]) m[k] = 1;
  for (let it = 0; it < 2; it++) { const n = new Float32Array(gw * gh); for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) { let c = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) c += m[(j + b) * gw + i + a]; n[j * gw + i] = c / 9; } for (let i = 0; i < gw; i++) { n[i] = 1; n[(gh - 1) * gw + i] = 1; } for (let j = 0; j < gh; j++) { n[j * gw] = 1; n[j * gw + gw - 1] = 1; } m = n; }
  const wallAt = (x, y) => { const fx = x / G - .5, fy = y / G - .5, i = clamp(Math.floor(fx), 0, gw - 2), j = clamp(Math.floor(fy), 0, gh - 2), u = clamp(fx - i, 0, 1), v = clamp(fy - j, 0, 1); const a = m[j * gw + i], b = m[j * gw + i + 1], c = m[(j + 1) * gw + i], d = m[(j + 1) * gw + i + 1]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v + noise(x / 11, y / 11) * .14 > .5; };
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CHT; const g = cv.getContext('2d'), im = g.createImageData(CW, CHT), d = im.data;
  const Wm = new Uint8Array(CW * CHT); for (let y = 0; y < CHT; y++) for (let x = 0; x < CW; x++) Wm[y * CW + x] = wallAt(x, y) ? 1 : 0;
  const block = new Uint8Array((CW >> 2) * (CHT >> 2)), FH = 30;
  const FACE = ramp('#14131a', '#201e28', '#2e2b38', '#3e3a4a', '#524c60', '#6a6278'), TOPR = ramp('#0a090e', '#100e16', '#16141e', '#1e1b28');
  const FL = ramp('#22262c', '#2e333a', '#3a4048', '#4a5058', '#5e646c');
  const put = (i, c) => { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; };
  for (let x = 0; x < CW; x++) {
    let dist = 999;
    for (let y = CHT - 1; y >= 0; y--) {
      const i = y * CW + x; let c;
      if (!Wm[i]) {
        dist = 0;
        // floor: rough rock, mottled, with hairline cracks, pebbles, damp moss and a few still pools
        const n1 = noise(x / 26, y / 26), n2 = noise(x / 7 + 40, y / 7);
        c = FL[clamp(Math.floor(2.2 + n1 * 1.3 + n2 * .6 + (hash(x, y) - .5) * .5), 0, 4)];
        if (Math.abs(noise(x / 34 + 70, y / 34)) < .035 + hash(x, y) * .01) c = FL[0];
        if (hash(x * 13, y * 7) > .992) { c = FL[4]; }
        const moss = noise(x / 40 + 9, y / 40);
        if (moss > .42 && hash(x, y) > .25) c = mixv(c, [44, 112, 100], .3 + (moss - .42));
        const pool = noise(x / 60 + 200, y / 45);
        if (pool > .62) c = pool > .66 ? mixv([18, 60, 74], [60, 150, 160], Math.max(0, Math.sin(x * .3 + y * .9) * .5 + noise(x / 5, y / 3) * .3)) : [30, 40, 44];
        // shade where the floor meets the foot of a face above it
        let up = 0; for (let k = 1; k < 8 && y - k >= 0; k++) if (Wm[i - k * CW]) { up = 8 - k; break; }
        if (up) c = mixv(c, [4, 4, 8], up / 8 * .5);
      } else {
        dist++;
        if (dist <= FH) { const col = Math.floor((x + Math.floor(hash(Math.floor(x / 5), 4) * 3)) / 5), v = dist / FH; c = FACE[clamp(Math.round(3.6 - v * 2.8 + (hash(col, Math.floor(y / 7)) - .5) * 1.3), 0, 5)]; if ((x + Math.floor(hash(col, 6) * 5)) % 5 === 0) c = FACE[0]; if (FH - dist < 3) c = FACE[4]; if (dist < 3) c = FACE[0]; }
        else { c = TOPR[clamp(Math.floor(1.5 + noise(x / 20, y / 20) * 1.2 + hash(x, y) * .6), 0, 3)]; if (hash(x * 3, y * 5) > .96) c = FACE[1]; }
        block[(y >> 2) * (CW >> 2) + (x >> 2)] = 1;
      }
      put(i, c);
    }
  }
  // a pale rim on wall tops where they border the floor sideways
  for (let y = 1; y < CHT - 1; y++) for (let x = 1; x < CW - 1; x++) { const i = y * CW + x; if (Wm[i] && (!Wm[i - 1] || !Wm[i + 1])) { put(i, FACE[2]); block[(y >> 2) * (CW >> 2) + (x >> 2)] = 1; } }
  g.putImageData(im, 0, 0);
  return { cv, block, Wm };
}

// woods that cannot be walked through: thick canopy everywhere in these regions except glades and along roads
const WOOD_R = (x, y) => x < 440 || y > 1170 || (x > 1330 && x < 1570 && (y < 600 || y > 1000)) || x > 1840;
const GLADES = [[690, 1250, 110], [270, 960, 100], [1010, 1300, 90], [1520, 1260, 100], [2060, 780, 140], [2160, 990, 100], [400, 1080, 130], [170, 1120, 70], [1360, 560, 90]];
const inGlade = (x, y) => GLADES.some(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.2) < r + noise(x / 30, y / 30) * 14);
// distance from the edge of the nearest road or trail (onPath only answers near a road)
{ const sp = spline([[0, 0], [10, 0], [20, 0]]); console.assert(sp.length > 2 && Math.abs(sp[sp.length - 1][0] - 20) < 1e-9, 'spline ends on its last point'); }
const pathDist = (x, y) => { let m = 1e9; for (const sg of segsAt(x, y)) m = Math.min(m, segD(sg, x, y)); return m; };
const denseWood = (x, y) => WOOD_R(x, y) && !inGlade(x, y) && pathDist(x, y) > 30 && Math.abs(x - riverX(y)) > RW + 26;
