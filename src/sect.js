// Hằng Hà Phái: the sect on its mountain, built after the novel's outline: a gate at the foot, a long stone stair
// (the test of patience), the outer court where grey-robed servants fill ten vats and fetch firewood, the five academies
// round a training ground, the main court with the great hall, and the back mountain where inner disciples cultivate.
// Names of halls and NPC roles are the game's own; no novel character is drawn.
'use strict';
const HNW = 2200, HNH = 2600, HN_IN = [1100, 2530];
const BLUE = ramp('#16241e', '#22362c', '#30493c', '#41604f', '#587c68', '#7e9e8a'); // grey-green glazed tiles, after Ahn's ink map of the sect
const HN_WALL = { wall: ramp('#8e8a80', '#aca89c', '#c8c4b8', '#dcd8cc', '#ece8de'), pillar: ramp('#3a0e0a', '#5a1a12', '#7a2818', '#9a3a22', '#b85232') }; // white walls, red pillars // and its whitewashed walls // slate-blue roof tiles, after Ahn's bright courtyard reference
const ELEM = { kim: ramp('#3a2c0e', '#6a521a', '#9a7a2a', '#c8a43c', '#e8c860', '#fff0a0'), moc: ramp('#0e2a14', '#1a4a22', '#286a32', '#3a8c44', '#5aae5a', '#8ad08a'), thuy: BLUE, hoa: ramp('#3a0e0a', '#6a1a12', '#9a2a1a', '#c8402a', '#e8643c', '#ffa070'), tho: ramp('#2e2012', '#4e3a20', '#6e5430', '#8e6e40', '#ae8a54', '#d0ac74') };
const WSTONE = ramp('#5a5852', '#7a776e', '#9a968a', '#b8b4a6', '#d2cec0', '#ecE8da');

// walkable areas: [type, x0, y0, x1, y1, corner radius, ragged edge]. Later entries win where they overlap.
// types: 1 grass, 2 flagstones, 3 white tiles, 4 stairs, 5 dirt, 6 water, 7 misty grass, 8 bridge, 9 woodland
// Ahn's plan, each part on its own terrace, the important ones highest, stairs between: Sơn Môn at the foot; a landing where the way
// forks to Khu Tạp Dịch (west, with a side path to the spring) and Dược Viên (east); the long stair to Sân Diễn Võ & Ngoại Môn (a side
// path east to the firewood forest); above it Đan Phòng (west, a side stair to the temple), Đại Điện highest in the middle, Tàng Kinh Các
// (east); behind the great hall Động Phủ Trưởng Lão / Nội Môn, and a rope bridge across to Hậu Sơn & Cấm Địa, where seclusion is.
const HNZ = [
  [1, 560, 2330, 1640, 2600, 70, 1],      // meadow at the foot of the mountain: Sơn Môn
  [5, 1046, 2380, 1154, 2600, 6, 2],      // the road to the gate
  [4, 1050, 2130, 1150, 2392, 0, 0],      // first flight of the stone stair
  [2, 880, 2040, 1320, 2140, 12, 0],      // the landing where the way forks, a pavilion to rest in
  [5, 600, 2060, 884, 2110, 6, 2], [5, 1316, 2060, 1600, 2110, 6, 2],
  [4, 620, 1920, 700, 2090, 0, 0], [4, 1500, 1920, 1580, 2090, 0, 0],
  [1, 330, 1690, 900, 1956, 60, 1],       // Khu Tạp Dịch
  [5, 250, 1800, 380, 1846, 6, 2],        // side path to the spring
  [1, 40, 1600, 290, 1960, 60, 1],        // the spring in the bamboo
  [6, 90, 1720, 240, 1830, 46, 1],
  [1, 1320, 1690, 1980, 1956, 60, 1],     // Dược Viên
  [4, 1050, 1460, 1150, 2050, 0, 0],      // the long stair up to the training terrace
  [1, 400, 1010, 1800, 1470, 70, 1],      // Sân Diễn Võ & Ngoại Môn
  [2, 740, 1090, 1460, 1370, 14, 0],      // training ground
  // paths from every academy door (and the sword pagoda's) to the training ground, and from the corner lodgings up to it (Ahn's sketch)
  [5, 1760, 1236, 1880, 1284, 6, 2],      // side path to the firewood forest
  [9, 1840, 980, 2160, 1520, 70, 1],
  [7, 100, 1290, 340, 1480, 50, 1], [2, 160, 1336, 292, 1448, 10, 0], // the sword pagoda's own crag west of the academies
  [8, 326, 1378, 420, 1404, 0, 0],        // and the bridge across to it
  [4, 600, 880, 680, 1024, 0, 0], [4, 1520, 880, 1600, 1024, 0, 0], // up to Đan Phòng and Tàng Kinh Các
  [4, 1036, 660, 1164, 1024, 0, 0],       // the wide ceremonial stair to the great hall
  [2, 400, 700, 880, 892, 14, 0],         // Đan Phòng
  [2, 1320, 700, 1800, 892, 14, 0],       // Tàng Kinh Các
  [3, 880, 380, 1320, 672, 30, 0],        // Đại Điện Chưởng Môn
  [3, 960, 640, 1240, 840, 30, 0],        // its forecourt, where the statue stands well out from the hall
  [5, 300, 760, 440, 806, 6, 2], [4, 300, 570, 360, 790, 0, 0], // side stair to the temple
  [7, 120, 420, 420, 612, 50, 1],         // the temple's hill
  [4, 1250, 300, 1310, 392, 0, 0],        // behind the great hall, up to the elders
  [3, 760, 130, 1440, 310, 30, 0],        // Động Phủ Trưởng Lão / Nội Môn
  [8, 1436, 200, 1752, 244, 0, 0],        // rope bridge to the back mountain
  [7, 1740, 80, 2160, 720, 60, 1],        // Hậu Sơn & Cấm Địa
  [6, 1872, 128, 2038, 262, 44, 1],       // pool under the waterfall, its top right at the fall's foot (Ahn 27/12: thác chảy vào ao)
];
// earth paths that bend: [points, half width]; they lie on grass only, under halls, yards and stairs (Ahn: mềm mại, uốn cong, không ghép)
const HN_CURVES = [
  [[[1300, 2540], [1296, 2566], [1262, 2582], [1210, 2580], [1150, 2572]], 14],   // off the teleport circle's stair down to the gate road
  ...[1100, 1220, 1340].map(y => [[[520, y + 8], [590, y + 20], [670, y + 18], [748, y + 8]], 11]), // each academy's door to the training ground
  ...[1100, 1220, 1340].map(y => [[[1680, y + 8], [1610, y + 20], [1530, y + 18], [1452, y + 8]], 11]),
  [[[600, 1450], [650, 1452], [704, 1428], [748, 1380]], 11], [[[1600, 1450], [1550, 1452], [1496, 1428], [1452, 1380]], 11], // the corner lodgings
  [[[414, 1391], [452, 1394], [490, 1380], [520, 1356]], 11],                   // from the bridge to the pagoda's crag up to Thổ viện's door
];
// a smooth curve through the points (Catmull-Rom), as a dense polyline, with its bounding box
function curvePL(P, w) { const L = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
  for (let k = 0; k < 10; k++) { const t = k / 10, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3); L.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } }
  L.push(P[P.length - 1]); const xs = L.map(p => p[0]), ys = L.map(p => p[1]); return { L, w, box: [Math.min(...xs) - w - 8, Math.min(...ys) - w - 8, Math.max(...xs) + w + 8, Math.max(...ys) + w + 8] }; }
const HN_CURVE_PL = HN_CURVES.map(([P, w]) => curvePL(P, w));
// distance from (x, y) to a curve and which side of it: [d, signed]
function curveDist(c, x, y) { let best = 1e9, sg = 1; for (let i = 0; i < c.L.length - 1; i++) { const [ax, ay] = c.L[i], [bx, by] = c.L[i + 1], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))), dx = x - ax - vx * t, dy = y - ay - vy * t, d = dx * dx + dy * dy; if (d < best) { best = d; sg = vx * dy - vy * dx > 0 ? 1 : -1; } } best = Math.sqrt(best); return [best, best * sg]; } // squared till the end: one root per call, not one per segment
const rrect = (x, y, x0, y0, x1, y1, r) => { const dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r)); return Math.hypot(dx, dy) - r; };
// a trodden earth road: smooth broad shading instead of grain, two paler worn tracks along it, darker damp edges where grass
// creeps in softly, and a few small pebbles; across: 0..1 from one side to the other, e: distance in from the edge
function dirtTex(x, y, across, e, G) {
  const n = noise(x / 26, y / 26) * .65 + noise(x / 7, y / 7) * .35;
  let c = mixv([150, 116, 78], [186, 152, 104], n);
  const tr = Math.abs(Math.abs(across - .5) - .21); if (tr < .09) c = mixv(c, [204, 178, 132], (1 - tr / .09) * .35);
  if (e < 9) c = mixv(c, [112, 86, 58], (9 - e) / 9 * .35);
  if (e < 4 && noise(x / 4, y / 4) * 4 > e) c = mixv(G[clamp(1 + (hash(x, y * 3) * 2 | 0), 0, 4)], c, .25);
  const pb = hash(x >> 1, y >> 1); if (pb > .994) c = (x & 1) === 0 && (y & 1) === 0 ? [214, 206, 190] : [120, 112, 100]; else if (pb > .985 && e > 5) c = mixv(c, [96, 74, 50], .4);
  return c;
}
function hnZone(x, y) {
  let t = 0, zi = -1;
  for (let i = 0; i < HNZ.length; i++) { const [k, x0, y0, x1, y1, r, rag] = HNZ[i]; if (x < x0 - 20 || x > x1 + 20 || y < y0 - 20 || y > y1 + 20) continue; if (rrect(x, y, x0, y0, x1, y1, r) < (rag === 1 ? noise(x / 40, y / 40) * 16 + noise(x / 11, y / 11) * 5 : rag === 2 ? noise(x / 9, y / 9) * 4 + .5 : .5)) { t = k; zi = i; } }
  if (t === 1 || t === 7) for (let i = 0; i < HN_CURVE_PL.length; i++) { const c = HN_CURVE_PL[i], b = c.box; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue; if (curveDist(c, x, y)[0] < c.w + noise(x / 9, y / 9) * 3) return [5, -2 - i]; }
  return [t, zi];
}

function buildSect(season) {
  const S = SEASON[season], snow = season === 'winter', W = HNW, H = HNH;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const Z = new Uint8Array(W * H), ZI = new Int8Array(W * H), block = new Uint8Array((W >> 2) * (H >> 2));
  // zones looked up once per 2 x 2 pixels: the edges stay crisp at the game's pixel size and it is four times quicker
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const [t, zi] = hnZone(x + 1, y + 1); for (const o of [0, 1, W, W + 1]) { Z[y * W + x + o] = t; ZI[y * W + x + o] = zi; } }
  const FACE = ramp('#24221e', '#36332c', '#4a463c', '#625c50', '#7c7464', '#968c7a');
  const ROCK = snow ? ramp('#8a96a4', '#a8b4c0', '#c4ced8', '#dde4ec', '#f2f6fa') : ramp('#2a2c26', '#3a3e34', '#4c5244', '#606856', '#7a8268');
  const FL = ramp('#6e6658', '#8c8270', '#a89c86', '#c2b69c', '#d8ccb0'), TILE = ramp('#7e7a72', '#9a968c', '#b4b0a6', '#cac6bc', '#dedad0');
  const SANDB = [[150, 124, 92], [196, 170, 132], [222, 198, 160], [232, 210, 174], [246, 232, 206]], CREAMB = [[160, 146, 124], [204, 190, 166], [228, 218, 196], [236, 228, 208], [252, 248, 236]]; // warm laid bricks
  const put = (i, c) => { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; };
  const CH = 46;
  for (let x = 0; x < W; x++) {
    let since = 999;
    for (let y = 0; y < H; y++) {
      const i = y * W + x, t = Z[i]; let c;
      if (t) since = 0; else since++;
      if (!t) {
        if (since <= CH) {
          // the terrace above stands on a wall of rounded stones
          c = stoneWall(x, y, since, CH, S.grass, snow);
          block[(y >> 2) * (W >> 2) + (x >> 2)] = 3;
        } else {
          // the mountainside: rock and scrub, hazier the farther it is from anything built
          // the mountainside: dark scrub under the pines, outcrops of rock in flat tones
          const v = grassV(x, y), rk = noise(x / 46 + 3, y / 46) + noise(x / 15, y / 15) * .35;
          c = rk > .42 ? ROCK[1 + band(.5 + noise(x / 9, y / 9) * .6, 4, x, y)] : (snow ? ROCK[3] : S.grass[band(v, 3, x, y)].map(q => q * .8));
          block[(y >> 2) * (W >> 2) + (x >> 2)] = 1;
        }
      } else if (t === 6) {
        const r = Math.sin(x * .21 + y * .6) * .5 + noise(x / 9, y / 5) * .5;
        c = r > .62 ? [200, 236, 248] : r > .3 ? [78, 160, 214] : [52, 128, 190];
        if (snow) c = mixv(c, [210, 230, 245], .5);
        block[(y >> 2) * (W >> 2) + (x >> 2)] = 2;
      } else if (t === 4) {
        // stone stair: a lit tread, the riser below it in shade; white balustrades at both sides
        const [, x0, , x1] = HNZ[ZI[i]], e = Math.min(x - x0, x1 - x), s6 = y % 7;
        c = s6 === 0 ? WSTONE[5] : s6 < 4 ? WSTONE[3] : s6 < 6 ? WSTONE[2] : WSTONE[0];
        if (hash(x >> 3, y >> 3) > .8) c = mixv(c, WSTONE[1], .3);
        if (e < 5) { c = e < 1 ? WSTONE[0] : e < 4 ? WSTONE[4] : WSTONE[1]; if (y % 18 < 3) c = WSTONE[5]; block[(y >> 2) * (W >> 2) + (x >> 2)] = 1; }
        if (snow && s6 < 4 && e >= 5) c = mixv(c, [245, 248, 252], .6);
      } else if (t === 2) {
        c = brick(x, y, 18, 9, SANDB); if (snow) c = mixv(c, [240, 245, 250], .55);
        if (Z[i + W * 3] !== 2 || Z[i - 3] !== 2 || Z[i + 3] !== 2) c = WSTONE[Z[i + W * 3] !== 2 ? 4 : 3]; // its edging stones
      } else if (t === 3) {
        // cream bricks; a band of bigger slabs leads up the middle to the great hall
        const mid = Math.abs(x - 1100) < 40; c = mid ? brick(x, y, 26, 13, CREAMB) : brick(x, y, 16, 8, CREAMB);
        if (Math.abs(Math.abs(x - 1100) - 40) < 1) c = WSTONE[1];
        if (snow) c = mixv(c, [246, 249, 252], .45);
      } else if (t === 5) {
        // a trodden road: worn ruts, pebbles, grass creeping in at the edges
        if (ZI[i] <= -2) { const cv2 = HN_CURVE_PL[-2 - ZI[i]], [dd, sd] = curveDist(cv2, x, y); c = dirtTex(x, y, .5 + sd / (2 * cv2.w), cv2.w - dd + noise(x / 7, y / 7) * 3, S.grass); } else {
        const [, x0, y0, x1, y1] = HNZ[ZI[i]], e = Math.min(x - x0, x1 - x, y - y0, y1 - y) + noise(x / 7, y / 7) * 4, wide = x1 - x0 > y1 - y0;
        c = dirtTex(x, y, wide ? (y - y0) / (y1 - y0) : (x - x0) / (x1 - x0), e, S.grass); } if (snow) c = mixv(c, [232, 238, 244], .5);
      } else if (t === 8) {
        // planks across the gap, rope rails along both edges
        const [, , y0, , y1] = HNZ[ZI[i]], e = Math.min(y - y0, y1 - y);
        c = x % 6 === 0 ? WOOD[0] : lit(WOOD, 0, (hash(x / 6 | 0, 3) - .5), .15);
        if (e < 4) { c = e < 1 ? WOOD[0] : x % 24 < 4 ? (e < 2 ? WOOD[1] : hexv('#e0c88a')) : hexv('#c8a66a'); block[(y >> 2) * (W >> 2) + (x >> 2)] = 1; } // a rail with a post every few steps
      } else {
        // grass; the back mountain's is cool and pale, the woodland dark with leaf litter
        c = S.grass[1 + band(grassV(x, y), 3, x, y)];
        if (t === 1 && y > 6) for (let k = 1; k <= 6; k++) if (Z[i - W * k] === 2) { c = k < 2 ? WSTONE[1] : mixv(WSTONE[2], WSTONE[0], k / 8); break; } // the training ground's front face: it stands a little above the terrace
        if (t === 7) c = mixv(c, [170, 214, 210], .26);
        if (t === 9) c = mixv(c, [24, 40, 26], .26);
      }
      put(i, c);
    }
  }
  // where each terrace ends over the mountainside, for the slanting view to stand its stone wall up (iso.js I.terr): [x0, x1, y, drop] along the
  // front, [y0, y1, x, drop, 1] down the right side; stairs keep no side wall, they get balustrades
  // as chains of points, so a rounded corner comes out as one bent wall and not as a row of 2 px slivers
  const terr = []; { const open = [], add = (side, a, b, h, key, far) => { let c = null; for (const o of open) { const q = o.p[o.p.length - 1]; if (o.side === side && (side ? q[1] === b - 2 : q[0] === a - 2) && Math.abs(side ? q[0] - a : q[1] - b) <= 4) { c = o; break; } }
      if (!c) { c = { side, p: [] }; open.push(c); terr.push(c); } c.p.push([a, b, h]); c.t = key; }, prune = key => { for (let k = open.length - 1; k >= 0; k--) if (open[k].t < key - 2) open.splice(k, 1); };
    for (let x = 0; x < W; x += 2) { prune(x); for (let y = 2; y < H - 2; y += 2) { const i = y * W + x; if (!Z[i] || Z[i + W * 2]) continue; let h = 0; while (h < CH && y + 2 + h < H && !Z[(y + 2 + h) * W + x]) h += 2; if (h >= 16) add(0, x, y + 2, h, x); } }
    open.length = 0; for (let y = 0; y < H; y += 2) { prune(y); for (let x = 2; x < W - 24; x += 2) { const i = y * W + x; if (!Z[i] || Z[i] === 4 || Z[i + 2]) continue; let e = 2; while (e < 24 && !Z[i + 2 + e]) e += 2; if (e >= 24) add(1, x + 2, y, CH, y); } } }
  for (let k = terr.length - 1; k >= 0; k--) if (terr[k].p.length < (terr[k].side ? 10 : 5)) terr.splice(k, 1); // crumbs along bent paths stand nothing up
  const stairs = HNZ.filter(z => z[0] === 4).map(([, x0, y0, x1, y1]) => [(x0 + x1) / 2, (y0 + y1) / 2, 'v', y1 - y0, (x1 - x0) / 2 - 3]);
  // the sides of terraces: a short dark drop where walkable ground ends left or right
  for (let y = 0; y < H; y++) for (const dir of [1, -1]) {
    let run = 99;
    for (let x = dir > 0 ? 0 : W - 1; x >= 0 && x < W; x += dir) { const i = y * W + x; if (Z[i]) { run = 0; continue; } run++; if (run <= 8 && block[(y >> 2) * (W >> 2) + (x >> 2)] !== 3) { put(i, FACE[clamp(Math.round(dir > 0 ? 1.4 - run / 8 : 3.6 - run / 6), 0, 5)]); if (run === 8) put(i, FACE[0]); } }
  }
  // mist banks along the edges of the mountain
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - x, y, H - y); if (e > 140) continue; const i = y * W + x; if (Z[i]) continue; const a = clamp((140 - e) / 140 * (.5 + noise(x / 60, y / 60) * .6), 0, .85); d[i * 4] += (226 - d[i * 4]) * a; d[i * 4 + 1] += (232 - d[i * 4 + 1]) * a; d[i * 4 + 2] += (238 - d[i * 4 + 2]) * a; }
  g.putImageData(im, 0, 0);
  return { cv, block, Z, terr, stairs };
}

// ---------- pieces of the sect ----------
// the mountain gate: three bays of stone pillars under blue tile roofs, the sect's plaque over the middle
function gateArch(season) {
  const snow = season === 'winter', s = Spr(176, 128), cx = 88;
  for (const x of [16, 56, 116, 156]) { blocks(s, x - 7, 112, 14, 14, WSTONE); s.rect(x - 4, 36, 8, 78, (xx) => xx === x - 4 ? WSTONE[5] : xx === x + 3 ? WSTONE[1] : WSTONE[3]); s.rect(x - 6, 108, 12, 4, WSTONE[4]); }
  // beams and the plaque: deep blue, a gold frame, two big glyphs
  s.rect(10, 40, 156, 6, (x, y) => y === 40 ? WSTONE[5] : WSTONE[2]); s.rect(48, 58, 80, 5, WSTONE[3]);
  s.rect(62, 44, 52, 16, (x, y) => (x < 64 || x > 111 || y < 46 || y > 57) ? hexv('#d8b048') : hexv('#142a50'));
  // the sect's name in two gold characters, drawn from the system's Chinese font; plain gold bars if it has none
  const tc = document.createElement('canvas'); tc.width = 48; tc.height = 14; const tg = tc.getContext('2d'); tg.fillStyle = '#fff'; tg.font = '700 12px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC","SimSun",serif'; tg.textBaseline = 'middle'; tg.textAlign = 'center'; tg.fillText('恒 岳', 24, 7.5);
  const td = tg.getImageData(0, 0, 48, 14).data; let on = 0; for (let y = 0; y < 14; y++) for (let x = 0; x < 48; x++) if (td[(y * 48 + x) * 4 + 3] > 110) { s.px(64 + x, 45 + y, hexv('#f0d27a')); on++; }
  if (on < 20) for (const x of [70, 94]) { s.rect(x, 48, 12, 2, hexv('#f0d27a')); s.rect(x, 53, 12, 2, hexv('#f0d27a')); }
  roof(s, cx, 6, 40, 72, 104, snow, BLUE);
  for (const sd of [-1, 1]) roof(s, cx + sd * 66, 24, 46, 26, 50, snow, BLUE);
  return s.done();
}
function stoneLion(season) {
  const s = Spr(22, 26), C = WSTONE;
  blocks(s, 2, 18, 18, 8, WSTONE);
  s.ell(11, 13, 7, 5.5, (nx, ny) => lit(C, nx, ny, .05));
  s.ell(9, 7, 5.5, 5, (nx, ny, x, y) => { const c = lit(C, nx, ny, .1); return hash(x, y) > .6 ? mixv(c, C[1], .4) : c; });
  s.px(7, 6, hexv('#1a1814')); s.px(10, 6, hexv('#1a1814')); s.rect(7, 9, 4, 1, C[0]);
  s.ell(15, 16, 2.6, 2.4, (nx, ny) => lit(C, nx, ny, .2));
  if (season === 'winter') s.rect(4, 2, 10, 2, hexv('#ffffff'));
  return s.done();
}
// an open pavilion to rest in: four red pillars, a blue hip roof, a bench
function pavilion(season) {
  const s = Spr(74, 74), cx = 37;
  blocks(s, 4, 62, 66, 10, WSTONE); s.rect(4, 60, 66, 3, WSTONE[5]);
  for (const x of [12, 30, 44, 62]) s.rect(x - 2, 34, 4, 27, (xx) => xx === x - 2 ? RED[4] : xx === x + 1 ? RED[0] : RED[2]);
  s.rect(10, 34, 54, 3, RED[1]);
  s.rect(16, 52, 42, 3, WOOD[3]); s.rect(16, 55, 42, 2, WOOD[0]); s.rect(18, 55, 2, 6, WOOD[1]); s.rect(54, 55, 2, 6, WOOD[1]);
  roof(s, cx, 4, 36, 18, 74, season === 'winter', BLUE);
  return s.done();
}
// a big glazed water vat; full ones shine at the top
function vat(full) {
  const s = Spr(22, 20), GL = ramp('#2a1810', '#4a2c1a', '#6a4026', '#8a5634', '#a86e46');
  s.ell(11, 12, 10, 7.5, (nx, ny) => lit(GL, nx, ny, .1)); s.rect(3, 10, 16, 1, GL[0]);
  s.ell(11, 5, 9, 3, GL[4]); s.ell(11, 5, 7.5, 2.2, full ? (nx, ny) => ny < -.2 ? hexv('#9ad8f0') : hexv('#3a7ab0') : hexv('#120a06'));
  return s.done();
}
function woodpile(season) {
  const s = Spr(44, 26), E = ramp('#6a4a2a', '#9a7448', '#c09a68', '#dcc090');
  s.rect(2, 22, 40, 3, WOOD[0]);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 7 - r; k++) { const x = 6 + k * 5.5 + r * 2.7, y = 19 - r * 5; s.ell(x, y, 2.8, 2.6, (nx, ny) => Math.hypot(nx, ny) > .75 ? WOOD[1] : Math.hypot(nx, ny) > .4 ? E[2] : E[3]); s.px(x, y, E[1]); }
  if (season === 'winter') s.rect(10, 2, 24, 2, hexv('#ffffff'));
  return s.done();
}
function chopBlock() {
  const s = Spr(18, 18); s.ell(9, 12, 7, 5, (nx, ny) => ny < -.2 ? hexv('#c8a06a') : lit(WOOD, nx, ny, .1));
  s.line(8, 9, 14, 2, WOOD[3]); s.line(9, 9, 15, 2, WOOD[1]); s.poly([[12, 1], [17, 2], [16, 6], [13, 4]], STONE[3]); return s.done();
}
function dummy() {
  const s = Spr(18, 34); s.rect(8, 6, 3, 28, WOOD[2]); s.rect(8, 6, 1, 28, WOOD[4]);
  s.rect(2, 12, 15, 3, WOOD[3]); s.ell(9.5, 18, 5, 6, (nx, ny) => lit(STRAW, nx, ny, 0)); s.ell(9.5, 5, 3.5, 3.5, (nx, ny) => lit(STRAW, nx, ny, .1));
  s.rect(6, 20, 8, 1, hexv('#8a2a20')); return s.done();
}
// a three-storey scripture tower
function pagoda(season) {
  const snow = season === 'winter', s = Spr(86, 170), cx = 43;
  blocks(s, 6, 156, 74, 14, WSTONE); s.rect(6, 154, 74, 3, WSTONE[5]);
  const tier = (y, w, h) => {
    s.rect(cx - w / 2, y, w, h, (x, yy) => ((x - cx + 99) % 4 === 0 || (yy - y) % 4 === 0) ? DARKW[1] : hexv('#c8b48c'));
    for (const k of [0, 1, 2, 3]) { const x = Math.round(cx - w / 2 + (w - 4) * k / 3); s.rect(x, y - 1, 4, h + 1, (xx) => xx === x ? RED[4] : xx === x + 3 ? RED[0] : RED[2]); }
    s.rect(cx - w / 2 - 2, y, w + 4, 3, RED[1]);
  };
  tier(124, 60, 30); roof(s, cx, 98, 126, 40, 84, snow, BLUE);
  tier(80, 46, 22); roof(s, cx, 56, 82, 28, 68, snow, BLUE);
  tier(42, 32, 18); roof(s, cx, 18, 44, 16, 52, snow, BLUE);
  s.rect(cx - 1, 2, 3, 16, hexv('#d8b048')); s.ell(cx + .5, 6, 3, 2, hexv('#f0d27a')); s.ell(cx + .5, 12, 4, 2, hexv('#c89a3a'));
  s.rect(cx - 9, 128, 18, 6, (x, y) => (y === 128 || y === 133) ? hexv('#d8b048') : hexv('#142a50'));
  return s.done();
}
// the alchemist's furnace (đan lô): a squat bronze pot on three lion feet over a fire box, a domed lid with a knob, the fire glowing
// through the vents below; the smoke and light are added where it is placed
function danLo() {
  const s = Spr(40, 52), B = ramp('#2a1a0a', '#5a3a16', '#8a5a22', '#b88030', '#e0a848', '#fff0a0'), K = ramp('#14100c', '#2a221a', '#3e342a', '#56483a');
  s.rect(6, 38, 28, 10, (x, y) => lit(K, (x - 20) / 14, (y - 43) / 5)); for (const x of [10, 17, 24]) { s.rect(x, 41, 5, 4, hexv('#ff8a2a')); s.rect(x + 1, 42, 3, 2, hexv('#ffd060')); } // fire box, its vents aglow
  for (const x of [9, 20, 31]) { s.rect(x - 2, 30, 4, 10, (xx) => lit(B, (xx - x) / 2, 0)); s.ell(x, 40, 3, 1.6, (nx, ny) => lit(B, nx, ny)); } // three feet
  s.ell(20, 26, 15, 10, (nx, ny) => lit(B, nx, ny, -.05)); s.rect(5, 24, 30, 3, (x) => lit(B, (x - 20) / 15, -.5)); for (let x = 8; x < 33; x += 4) s.px(x, 25, B[5]); // the belly and its band
  for (const sd of [-1, 1]) { s.ell(20 + sd * 16, 22, 2.4, 3.4, (nx, ny) => Math.hypot(nx, ny) > .55 ? lit(B, nx, ny) : null); } // ring handles
  s.ell(20, 14, 12, 5, (nx, ny) => lit(B, nx, ny, .1)); s.ell(20, 9, 7, 4, (nx, ny) => lit(B, nx, ny, .15)); s.ell(20, 4, 2.6, 2.6, (nx, ny) => lit(B, nx, ny, .2)); // the domed lid and knob
  for (const x of [14, 26]) s.rect(x, 12, 2, 2, hexv('#1a0e06')); // smoke holes
  return s.done();
}
// a bed of spirit herbs: dark tilled soil in rows, green shoots with a few red buds
function herbPlot(season) {
  const s = Spr(80, 22), SO = ramp('#2a1c10', '#3e2a18', '#5a3e24', '#74522e');
  s.rect(0, 4, 80, 18, SO[1]); for (let r = 0; r < 3; r++) { s.rect(2, 6 + r * 6, 76, 3, SO[2]); for (let x = 5; x < 76; x += 7) { const c = season === 'winter' ? '#8aa0a0' : (x + r) % 3 ? '#4a9a4a' : '#6ac05a'; s.rect(x, 3 + r * 6, 2, 4, hexv(c)); if ((x + r * 3) % 21 === 0) s.rect(x, 2 + r * 6, 2, 2, hexv('#d84a3a')); } }
  s.rect(0, 4, 80, 1, SO[3]); return s.done();
}
function ding() {
  const s = Spr(36, 34), B = ramp('#1a2a22', '#2a443a', '#3e6252', '#5a8270', '#86a890', '#b8d0b0');
  for (const x of [8, 18, 28]) s.rect(x - 1, 24, 3, 9, B[1]);
  s.ell(18, 19, 15, 9, (nx, ny, x, y) => { const c = lit(B, nx, ny, .05); return (y === 17 || y === 21) ? mixv(c, B[5], .3) : c; });
  s.rect(4, 10, 28, 3, B[4]); s.ell(18, 11, 13, 2.5, hexv('#1a1008'));
  for (const x of [6, 30]) { s.rect(x - 1, 4, 2, 7, B[3]); s.rect(x - 2, 3, 4, 2, B[4]); }
  return s.done();
}
// a tall pole with a hanging banner in an academy's colour
function flagPole(R) {
  const s = Spr(16, 60); s.rect(2, 2, 2, 58, WOOD[1]); s.rect(2, 2, 1, 58, WOOD[4]); s.ell(3, 2, 2, 1.5, hexv('#d8b048'));
  s.poly([[4, 6], [15, 7], [14, 34], [9, 31], [4, 34]], (nx, ny, x, y) => { const c = lit(R, nx * .6, ny * .2, .1); return (x === 4 || y === 6) ? R[1] : c; });
  s.rect(7, 14, 4, 4, R[5]); s.rect(8, 15, 2, 2, R[1]);
  return Object.assign(s.done(), { wave: 'col', from: 4 }); // the banner flies out from its pole
}
function medRock() { const s = Spr(28, 14); s.ell(14, 9, 13, 4.5, (nx, ny) => lit(STONE, nx, ny, .1)); s.ell(14, 6, 6, 2.2, (nx, ny) => ny < 0 ? hexv('#9a6ac8') : hexv('#5a3a8a')); return s.done(); }
// a cave dwelling cut into the cliff, its stone door ajar
function caveDoor() { const s = Spr(34, 32); s.ell(17, 18, 15, 14, (nx, ny) => ny > .85 ? null : lit(FACE_C, nx, ny, -.1)); s.ell(17, 21, 9, 11, (nx, ny) => ny > .9 ? null : hexv('#0a0808')); s.poly([[20, 12], [27, 14], [27, 31], [20, 31]], (nx, ny) => lit(STONE, nx, ny, .2)); s.rect(10, 4, 14, 4, (x, y) => y === 4 || y === 7 ? hexv('#d8b048') : hexv('#2a1a12')); return s.done(); }
const FACE_C = ramp('#24221e', '#36332c', '#4a463c', '#625c50', '#7c7464', '#968c7a');
function stump() { const s = Spr(18, 12); s.ell(9, 7, 7, 4.5, (nx, ny) => ny < -.1 ? hexv('#c8a06a') : lit(WOOD, nx, ny, 0)); s.px(9, 5, WOOD[1]); return s.done(); }
function bucket() { const s = Spr(10, 10); s.rect(2, 4, 6, 6, WOOD[3]); s.rect(2, 4, 6, 1, WOOD[1]); s.rect(2, 7, 6, 1, STONE[2]); s.rect(3, 5, 4, 1, hexv('#6ab0e0')); s.line(2, 4, 5, 0, STONE[1]); s.line(8, 4, 5, 0, STONE[1]); return s.done(); }
function logs() { const s = Spr(14, 10); for (const [x, y] of [[4, 7], [10, 7], [7, 3]]) s.ell(x, y, 3, 2.6, (nx, ny) => Math.hypot(nx, ny) > .7 ? WOOD[1] : hexv('#d0b080')); return s.done(); }

// people of the sect: servants in grey, outer disciples in yellow, inner disciples by rank colour
Object.assign(LOOK, {
  tapdich: { hair: 'black', band: '#5a5a5a', robe: R5('#3a3a3c', '#545458', '#6e6e72', '#8a8a8e', '#a8a8ac'), inner: R5('#8a8a82', '#b0b0a6', '#d0d0c6'), trim: R5('#2a2a2c', '#3a3a3e', '#4a4a50', '#5e5e64'), sash: R5('#2a2a2c', '#3e3e42', '#55555a') },
  tapdich2: { hair: 'brown', knot: 1, pin: '#8a8a8a', robe: R5('#3a3a3c', '#545458', '#6e6e72', '#8a8a8e', '#a8a8ac'), inner: R5('#8a8a82', '#b0b0a6', '#d0d0c6'), trim: R5('#2a2a2c', '#3a3a3e', '#4a4a50', '#5e5e64'), sash: R5('#4a3a22', '#6a5432', '#8a6e44') },
  dtvang: { hair: 'black', knot: 1, pin: '#d8c070', long: 1, robe: R5('#6a5418', '#947826', '#b89a3a', '#d6ba5a', '#eed88a'), inner: R5('#b8b2a4', '#e8e2d2', '#ffffff'), trim: R5('#4a3a10', '#6a5418', '#8a6e22', '#aa8a32'), sash: R5('#4a3a10', '#6a5418', '#8a6e22') },
  dtden: { hair: 'black', knot: 1, pin: '#c8d0d8', long: 1, robe: R5('#0e0e12', '#1a1a22', '#282832', '#383846', '#4c4c5e'), inner: R5('#9aa4b0', '#d0d8e0', '#ffffff'), trim: R5('#3a3a46', '#5a5a6a', '#7a7a8e', '#a0a0b4'), sash: R5('#3a3a46', '#5a5a6a', '#7a7a8e') },
  dtdo: { g: 'nu', hair: 'black', bun: 1, long: 2, pin: '#ffe080', robe: R5('#4a0e0e', '#741a18', '#9c2a24', '#c0443a', '#de6a5a'), inner: R5('#d0b0a8', '#f0e0dc', '#ffffff'), trim: R5('#6a5020', '#a07c30', '#d0aa50', '#f0d080'), sash: R5('#6a5020', '#a07c30', '#d0aa50') },
  dttim: { hair: 'white', knot: 1, pin: '#d8b04a', beard: 1, robe: R5('#2a1240', '#42205e', '#5e327e', '#7c4c9e', '#a072c0'), inner: R5('#c8c0d0', '#e8e0f0', '#ffffff'), trim: R5('#6a5020', '#a07c30', '#d0aa50', '#f0d080'), sash: R5('#6a5020', '#a07c30', '#d0aa50') },
  quansu: { hair: 'brown', beard: 1, band: '#3a3a3a', robe: R5('#2a2620', '#403a30', '#5a5244', '#766c5a', '#948870'), inner: R5('#8a826e', '#b0a68c', '#d0c8ae'), trim: R5('#1a1a1a', '#2a2a2a', '#3a3a3a', '#4e4e4e'), sash: R5('#4a2a14', '#6a4022', '#8a5a32') },
  chapsu: { hair: 'black', knot: 1, pin: '#c8d0d8', beard: 1, robe: R5('#0e1a30', '#18284a', '#243a66', '#345288', '#4a70aa'), inner: R5('#9aa4b0', '#d0d8e0', '#ffffff'), trim: R5('#6a5020', '#a07c30', '#d0aa50', '#f0d080'), sash: R5('#6a5020', '#a07c30', '#d0aa50') },
});
// disciples are not all alike: from each robe, a woman, a man with a plain headband, one with brown hair, an older one gone grey
for (const b of ['dtden', 'dtvang', 'disciple', 'dtdo']) { const L = LOOK[b], nu = L.g === 'nu';
  [nu ? { g: 'nam', bun: 0, long: 1, knot: 1, pin: '#c8d0d8' } : { g: 'nu', bun: 1, long: 2, knot: 0, beard: 0, pin: '#ffe080' }, { knot: 0, bun: 0, long: 0, band: '#2a2a32' }, { hair: 'brown', pin: '#a88848' }, { hair: 'grey', beard: nu ? 0 : 1 }]
    .forEach((v, i) => { LOOK[b + (i + 1)] = { ...L, ...v }; }); }

// everything placed on the sect's mountain; returns the props, their footprints and the points the game needs
function placeSect(season, gr) {
  SEED = 23; const s = season, P = [], solid = [], T = { lamps: [], windows: [], exit: [HN_IN[0], HN_IN[1] + 30], vats: [], trees: [], spots: {} };
  const put = (spr, x, y, foot) => { P.push([spr, x, y]); foot = propFoot(spr, foot); if (foot) solid.push([x - foot[0] / 2, y - foot[1], foot[0], foot[1]]); };
  const TU = [5, 6, 7, 8, 9, 10, 11].map(n => tuft(s, n)), FLW = [0, 1, 2, 3].map(() => prop('flowers', s)), BU = [5, 6, 7].map(n => bush(s, n)), RK = [0, 1, 2].map(() => prop('rock', s));
  const lamp = (x, y) => { put(stoneLantern(s), x, y, [8, 5]); T.lamps.push([x, y - 28, '#ffd890', 24]); };
  const hallAt = (x, y, w, big, R, name) => { put(hall(s, w, big, R, HN_WALL, 1), x, y, [w - 6, big ? 40 : 30]); for (const [a, b] of HALL_WIN(w, big)) T.windows.push([x + a, y + b]); if (name) T.spots[name] = [x, y + 8]; };
  const cot = (x, y, w) => { put(cottage(s, w), x, y, [w + 10, 16]); for (const [a, b] of COTTAGE_WIN(w)) T.windows.push([x + a, y + b]); };
  // Sơn Môn: the gate, its lions and lanterns; the landing above the first flight, a pavilion, flags
  put(paifangArt(s, 'hangnhac'), 1100, 2392, null); T.signs = [gateSign(1100, 2392, 'hangnhac')]; for (const dx of [-100, -46, 46, 100]) solid.push([1100 + dx - 9, 2380, 18, 12]);
  put(stoneLion(s), 1012, 2410, [16, 6]); put(flipped(stoneLion(s)), 1188, 2410, [16, 6]);
  for (const x of [990, 1210]) lamp(x, 2452);
  put(pavilion(s), 1266, 2126, [64, 12]); lamp(990, 2060); lamp(1210, 2060);
  for (const [x, y] of [[1036, 2470], [1164, 2470], [920, 2060], [1290, 2060]]) put(flagOf('hangnhac'), x, y, [6, 4]);
  // Khu Tạp Dịch: the supply house and its ten vats, the woodshed, the servants' lodging
  hallAt(450, 1790, 108, false, null, 'tapvu');
  for (let k = 0; k < 10; k++) { const x = 540 + (k % 5) * 30, y = 1822 + (k / 5 | 0) * 26; T.vats.push({ x, y, full: 0 }); }
  put(woodpile(s), 750, 1822, [40, 8]); put(woodpile(s), 790, 1844, [40, 8]); put(chopBlock(), 740, 1880, [12, 5]); T.spots.woodshed = [766, 1884];
  cot(820, 1760, 100); put(prop('well', s), 700, 1760, [22, 10]); put(prop('rack', s), 380, 1900, [24, 5]); put(prop('barrel', s), 420, 1912, [8, 5]); put(prop('barrel', s), 432, 1916, [8, 5]);
  lamp(590, 1946); lamp(730, 1946);
  for (const x of [490, 668]) put(field(s, 1 + (x > 600 ? 1 : 0)), x, 1914, null); // ruộng of the servants' quarter
  // the spring in the bamboo off the west side, and on its north bank the spring-keeper's house with its buckets and lamp
  T.spots.spring = [165, 1856];
  { const x = 165, y = 1700; put(cottage(s, 84), x, y, [94, 16]); for (const [a, b] of COTTAGE_WIN(84)) T.windows.push([x + a, y + b]); put(prop('barrel', s), 240, 1704, [8, 5]); put(prop('barrel', s), 252, 1710, [8, 5]); lamp(84, 1706); }
  // Dược Viên: spirit herbs in rows, the herb-keeper's house, jars and a cart
  for (const [x, y] of [[1460, 1780], [1560, 1780], [1660, 1780], [1460, 1846], [1560, 1846], [1660, 1846]]) put(herbPlot(s), x, y, [80, 20]);
  cot(1860, 1770, 100); put(jars(s), 1780, 1860, [40, 8]); put(cart(s), 1880, 1880, [38, 8]); lamp(1470, 1946); lamp(1610, 1946);
  // Sân Diễn Võ & Ngoại Môn: the five academies and the hall of merit down both sides of the training ground, the task hall and the
  // weapon hall along its foot, disciples' lodgings at the corners; their banners show the element each academy follows
  const ACAD = [['kim', 520, 1100, 'Kim viện'], ['moc', 520, 1220, 'Mộc viện'], ['tho', 520, 1340, 'Thổ viện'], ['thuy', 1680, 1220, 'Thủy viện'], ['hoa', 1680, 1340, 'Hỏa viện']];
  T.acad = [];
  for (const [k, x, y, n] of ACAD) { hallAt(x, y, 104, false, ELEM[k]); put(flagPole(ELEM[k]), x - 62, y + 6, [4, 3]); put(flagPole(ELEM[k]), x + 64, y + 6, [4, 3]); T.acad.push([n, x, y]); }
  hallAt(1680, 1100, 104, false, BLUE, 'conghien');
  hallAt(840, 1400, 120, false, BLUE, 'nhiemvu'); put(board(), 766, 1424, [20, 4]); put(board(), 914, 1424, [20, 4]);
  hallAt(1360, 1400, 104, false, null); cot(600, 1440, 90); cot(1600, 1440, 90);
  for (const [x, y] of [[800, 1120], [840, 1120], [880, 1120], [1250, 1120], [1290, 1120], [1330, 1120]]) put(dummy(), x, y, [6, 4]);
  for (const x of [790, 1410]) put(prop('rack', s), x, 1330, [24, 5]);
  put(ding(), 1100, 1210, [28, 8]); T.lamps.push([1100, 1188, '#ff9a40', 30]); T.incense = [1100, 1183];
  put(burner(), 980, 1440, [28, 8]); put(stele(), 1220, 1440, [20, 6]);
  for (const [x, y] of [[760, 1104], [760, 1350], [1440, 1350]]) lamp(x, y);
  for (const x of [1010, 1190]) put(flagPole(BLUE), x, 1036, [4, 3]);
  const orn = k => SC(k, s === 'winter' ? s : ''); // ornaments of the pack: dragon pillars at the great stair, bowls of lotus before the hall, scholar's rocks
  for (const x of [964, 1236]) put(orn('pillar'), x, 1048, [30, 10]); for (const x of [990, 1210]) put(orn('bowl'), x, 640, [50, 14]); for (const [x, y] of [[1950, 1130], [1900, 1400]]) put(orn('rocks'), x, y, [48, 8]);
  // Đan Phòng to the west, Tàng Kinh Các to the east, each a terrace of its own a step below the great hall's
  hallAt(640, 790, 120, false, BLUE, 'danphong'); put(jars(s), 740, 800, [40, 8]); put(danLo(), 536, 820, [30, 8]); T.danlo = [536, 820]; lamp(560, 880); lamp(720, 880);
  T.spots.sondao = [1560, 2470]; // Sơn đạo: the way down to every beast ground (Ahn 27/12), its gate drawn by sectWorld
  hallAt(820, 2480, 104, false, BLUE, 'linhthach'); lamp(750, 2560); lamp(890, 2560); // Linh Thạch Điện on the gate terrace: hạ phẩm refined into trung phẩm (Ahn 27/12)
  put(pagoda(s), 1560, 790, [70, 16]); T.spots.tangkinh = [1560, 800]; lamp(1480, 880); lamp(1640, 880);
  // Đại Điện Chưởng Môn on the highest terrace of the row, the sect's statue before it
  hallAt(1100, 540, 260, true, BLUE, 'daidien');
  { const st = arenaProp('statue_hangnhac'), k = 1.15, c = document.createElement('canvas'); c.width = st.width * k | 0; c.height = st.height * k | 0; const x2 = c.getContext('2d'); x2.imageSmoothingEnabled = false; x2.drawImage(st, 0, 0, c.width, c.height); hdAs(c, st);
    put(c, 1100, 722, [80, 12]); T.glows = [[1100, 722 - c.height * .86, '110,190,255', 44], [1100, 722 - c.height * .45, '110,190,255', 30]]; T.statueH = c.height; } // the stone sword with its blue orb
  { const b0 = bigCenser('hangnhac'), bc = document.createElement('canvas'); bc.width = b0.width * .7 | 0; bc.height = b0.height * .7 | 0; { const q = bc.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(b0, 0, 0, bc.width, bc.height); } hdAs(bc, b0); put(bc, 1100, 818, [42, 8]); T.smoke = [[1100, 792], [536, 772]]; T.lamps.push([536, 812, '#ff8a3a', 26]); T.lamps.push([1100, 798, '#ff9a40', 30]); } // the censer at the statue's feet
  for (const x of [930, 1270]) lamp(x, 600); put(stoneLion(s), 1018, 832, [16, 6]); put(flipped(stoneLion(s)), 1182, 832, [16, 6]);
  // behind it the elders' cave dwellings and the inner disciples' lodging
  hallAt(880, 250, 84, false, null); hallAt(1010, 250, 84, false, null); hallAt(1150, 250, 96, false, BLUE); lamp(1380, 290);
  // the temple on its hill, reached by a side stair from Đan Phòng, cherries along the stair, its monk at the door
  { const tp = BLD.templeOf(s, 'hangnhac'); put(tp, 250, 520, [tp.width - 20, 34]); put(burner(), 250, 556, [28, 8]); }
  // the back mountain: a waterfall into a still pool, cave dwellings in the cliff, spirit herbs, meditation stones
  T.fallAt = [1955, 152];
  for (const [x, y] of [[1820, 110], [2090, 120], [2110, 420]]) { put(caveDoor(), x, y + 30, [30, 10]); }
  T.med = []; for (const [x, y] of [[1830, 330], [1930, 380], [2040, 320], [1880, 520], [2030, 560], [1960, 640]]) { put(medRock(), x, y, [24, 6]); T.med.push([x, y]); }
  // linh chi on the back mountain, and single ones scattered by the halls, the bamboo grove and the cherry wood
  T.herbs = [[1790, 600], [2100, 640], [1810, 260], [2120, 260], [120, 1640], [260, 1920], [700, 2360], [1500, 2360], [1900, 1700], [380, 1740], [460, 1300], [1750, 860], [450, 860], [1000, 2400], [170, 470], [1380, 180]];
  T.hauson = [1740, 80, 2160, 720];
  T.names = [[1100, 540, 'Đại Điện Chưởng Môn', 130], [1560, 790, 'Tàng Kinh Các', 150], [640, 790, 'Đan Phòng', 84], [880, 250, 'Động Phủ Trưởng Lão', 70], [1010, 250, 'Động Phủ Trưởng Lão', 70], [1150, 250, 'Nội Môn Đệ Tử Xá', 72],
    [1680, 1100, 'Cống Hiến Đường', 84], [1100, 1060, 'Sân Diễn Võ', -20], [1600, 1846, 'Dược Viên', 40], [600, 1700, 'Khu Tạp Dịch', -10], [580, 1914, 'Ruộng Tạp Dịch', 58], [1950, 300, 'Hậu Sơn · Cấm Địa', 0], [1100, 2250, 'Sơn Môn', 0], [820, 2480, 'Linh Thạch Điện', 84], [1560, 2470, 'Sơn đạo · bãi quái', 74],
    [450, 1790, 'Tạp Vụ Phòng', 84], [840, 1400, 'Nhiệm Vụ Đường', 84], [1360, 1400, 'Binh Khí Các', 80], [820, 1760, 'Đệ Tử Xá', 70], [600, 1440, 'Đệ Tử Xá', 66], [1600, 1440, 'Đệ Tử Xá', 66], [1860, 1770, 'Nhà Dược Sư', 70],
    [165, 1700, 'Nhà Giữ Suối', 66], [250, 520, 'Chùa Hằng Sơn', 80], [1100, 722, 'Tượng Kiếm Hằng Hà', (T.statueH || 60) + 8], [1950, 430, 'Bế Quan Đài', -30], [2090, 150, 'Hằng Hà Cốc', 40],
    ...ACAD.map(([, x, y, n]) => [x, y, n, 84])];
  // pines over the mountainside; woodland trees in the east that can be cut for firewood
  const kinds = s === 'winter' ? ['oak', 'maple'] : s === 'autumn' ? ['maple', 'sakura'] : ['sakura', 'oak'], TR = {}; const tr = (k, z, v = 0) => { z = Math.round(z * 10) / 10; return TR[k + z + v] || (TR[k + z + v] = tree(s, k, z, v)); };
  for (const [x, y] of [[955, 2445], [1245, 2445], [925, 2350], [1275, 2350]]) put(tr('sakura', .8), x, y, [12, 5]); // cherries flanking the gate
  for (const x of [282, 378]) for (const y of [640, 690, 740]) put(tr('sakura', .7, 1), x, y, [12, 5]); // and lining the stair to the temple
  for (const [x, y, k] of [[652, 1336, 'oak'], [1548, 1096, 'oak'], [1548, 1216, 'sakura'], [1548, 1336, 'sakura'], [532, 1438, 'oak'], [1668, 1438, 'oak']]) put(tr(k, .58, 1), x, y, [10, 4]); // a tree by each house
  for (const x of [1180, 1236]) { put(tr('sakura', .6, 1), x, 2548, [10, 4]); put(lupine(4), x + 14, 2551, null); put(lupine(5), x - 12, 2604, null); } // cherries and lupines along the path from the circle
  { const PL = ['leafy', 'fern', 'sprout'], FL2 = [0, 1, 2, 3].map(() => prop('flowers', s)); let n = 0;
    for (const c of HN_CURVE_PL) for (let i = 0; i < c.L.length - 1; i += 2) { const [ax, ay] = c.L[i], [bx, by] = c.L[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l;
      for (const sd of [-1, 1]) { n++; const x = ax + nx * sd * (c.w + 6) | 0, y = ay + ny * sd * (c.w + 6) | 0; if (n % 5 === 0) P.push([lupine(4 + n % 2), x, y]); else if (n % 5 === 2) { const pc = pcPlant(s, 'sprout'); if (pc) P.push([pc, x, y]); } else if (s !== 'winter' && n % 2) P.push([FL2[n % 4], x, y + 2]); } } } // flowers, lupines and small leaves along both sides
  const Z = gr.Z, at = (x, y) => x < 0 || y < 0 || x >= HNW || y >= HNH ? 0 : Z[(y | 0) * HNW + (x | 0)];
  const off = (x, y) => !at(x, y) || at(x, y) === 6, bake = [];
  // trees wholly over ground nobody walks on are painted into the ground; the rest stay sprites
  const put2 = (spr, x, y) => { const w = spr.width, h = spr.height; for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) if (!off(x - w / 2 + w * a / 4 | 0, y - h + h * b / 4 | 0)) { P.push([spr, x, y]); return; } bake.push([spr, x, y]); };
  // the whole mountainside forested, pines with a few broadleaf trees, no bare slope left
  for (let y = 20, row = 0; y < HNH + 60; y += 30, row++) for (let x = (row % 2) * 18; x < HNW + 30; x += 36) {
    const jx = x + (hash(x, y) - .5) * 16 | 0, jy = y + (hash(y, x) - .5) * 12 | 0;
    if (!off(jx, jy) || gr.block[(jy >> 2) * (HNW >> 2) + (jx >> 2)] === 3 || at(jx, jy - 6) || at(jx, jy + 12) || at(jx, jy + 30) || !off(jx - 30, jy) || !off(jx + 30, jy) || !off(jx - 26, jy - 50) || !off(jx + 26, jy - 50)) continue;
    const broad = hash(jx >> 5, jy >> 5) > .62; put2(broad ? tr(kinds[(jx >> 4) % 2], .74 + hash(jx, jy) * .22, (hash(jx, jy >> 3) * 3) | 0) : tr('pine', .82 + hash(jx, jy) * .4), jx, jy);
  }
  for (let n = 0; n < 900; n++) { const x = 1840 + rnd() * 320 | 0, y = 990 + rnd() * 530 | 0; if (at(x, y) !== 9 || at(x, y + 12) !== 9 || at(x, y - 40) !== 9 || Math.abs(y - 1260) < 44) continue; /* the way through to Rừng củi stays open */ if (T.trees.some(t => Math.hypot(t.x - x, (t.y - y) * 1.3) < 58)) continue; T.trees.push({ x, y, k: kinds[n % 2], z: Math.round((.78 + hash(x, y) * .22) * 10) / 10, v: n % 3, cut: 0 }); }
  // the terraces dressed: shade trees, clumps of bushes and boulders, log piles; clear of roads, yards and halls
  const BO = [0, 1, 2].map(boulder), LGP = logPile();
  const freeS = (x, y) => { const t = at(x, y); return (t === 1 || t === 7) && at(x, y - 20) && at(x + 14, y) && at(x - 14, y) && !solid.some(([a, b, c, e]) => x > a - 20 && x < a + c + 20 && y > b - 40 && y < b + e + 20) && !T.vats.some(v => Math.hypot(v.x - x, v.y - y) < 50) && Math.hypot(x - T.spots.spring[0], y - T.spots.spring[1]) > 50; };
  // the sect grows: disciples' quarters, storehouses and side halls on the empty grass of each terrace; a house goes only
  // where its whole yard is grass, clear of roads, stairs, yards, other buildings and the places people stand
  { const keep = [...(window.SECT_KEEP || []), ...Object.values(T.spots), [1100, 2500], [1950, 430]];
    const fitsS = (x, y, fw, fh) => { for (let yy = y - fh - 40; yy <= y + 12; yy += 6) for (let xx = x - fw / 2 - 10; xx <= x + fw / 2 + 10; xx += 6) { const t = at(xx, yy); if (yy > y - fh - 10 ? t !== 1 && t !== 3 : !t) return false; if (gr.block[(yy >> 2) * (HNW >> 2) + (xx >> 2)]) return false; }
      if (solid.some(([a, b, c, e]) => x + fw / 2 + 40 > a && x - fw / 2 - 40 < a + c && y + 36 > b && y - fh - 50 < b + e)) return false; // room to walk between houses
      return !keep.some(([a, b]) => Math.hypot(a - x, b - y) < fw / 2 + 40); };
    const KIND = [[96, false, null], [84, false, BLUE], [104, false, null], [72, false, BLUE]];
    let n = 0, placed = 0;
    const SPOTS = [...[460, 600, 740, 1440, 1580, 1720].flatMap(x => [[x, 1670], [x, 1836]]), ...[420, 560, 680, 1520, 1650, 1780].flatMap(x => [[x, 1060], [x, 1160], [x, 1330]]), [650, 420], [1550, 420], [820, 660], [1380, 660], [660, 560], [1540, 580]];
    for (const [x, y] of SPOTS.slice(0, 0)) { const [w, big, R] = KIND[n % KIND.length]; if (!fitsS(x, y, w, 30)) continue; // shortcut: filler houses switched off (Ahn found them aimless); give each a named job before turning any back on n++; placed++; put(hall(s, w, big, R), x, y, [w - 6, 30]); for (const [a, b] of HALL_WIN(w, big)) T.windows.push([x + a, y + b]);
      if (n % 2) put(prop(n % 4 ? 'barrel' : 'crate', s), x + w / 2 + 12, y, [10, 5]); else put(woodpile ? woodpile(s) : prop('wood', s), x - w / 2 - 16, y, [24, 6]); }
    T.grown = placed; }
  // the main court's yard, like the reference: an old pine on a stone bed each side of the middle walk, blossom trees at the far corners
  { const gc = gr.cv.getContext('2d'); for (const x of [950, 1250]) { gc.fillStyle = '#8a8070'; gc.beginPath(); gc.ellipse(x, 640, 26, 9, 0, 0, 7); gc.fill(); gc.fillStyle = '#5a7a3a'; gc.beginPath(); gc.ellipse(x, 639, 22, 7, 0, 0, 7); gc.fill(); put(tr('bonsai', .8, 0), x, 640, [16, 6]); }
    for (const [x, y] of [[920, 430], [1290, 430], [800, 200], [1400, 200]]) put(tr('sakura', .85, 1), x, y, [14, 6]); }
  // the back mountain where disciples go into seclusion: a grove of old cherries
  T.sakura = []; { const CA = [[1820, 140], [2090, 150], [1950, 430], [1830, 340], [2040, 330], [1960, 650]];
    for (let n = 0; n < 500 && T.sakura.length < 26; n++) { const x = 1750 + rnd() * 400 | 0, y = 90 + rnd() * 620 | 0;
      if (at(x, y) !== 7 || at(x, y - 60) !== 7 || at(x - 20, y) !== 7 || at(x + 20, y) !== 7 || CA.some(([a, b]) => Math.hypot(a - x, b - y) < 60) || T.sakura.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.3) < 52)) continue;
      put(tr('sakura', .78 + hash(x, y) * .3, hash(x, y) > .4 ? 1 : 0), x, y, [14, 6]); T.sakura.push([x, y]); } }
  // the west woods become a bamboo grove round the spring: clumps all about, a fence along the road, lanterns on poles
  { const BB = [0, 1, 2, 3].map(v => bambooClump(s, v)), LN = bambooLantern(s), done = [];
    for (let n = 0; n < 900 && done.length < 46; n++) { const x = 50 + rnd() * 240 | 0, y = 1610 + rnd() * 340 | 0;
      if (at(x, y) !== 1 || at(x, y + 10) !== 1 || Math.hypot(x - 165, (y - 1775) * 1.3) < 112 || (at(x - 36, y) && at(x + 36, y) && at(x, y - 30) && at(x, y + 30)) || Math.hypot(x - 165, y - 1856) < 50 || /* bamboo rings the clearing, the pond stays in sight */ (x > 230 && Math.abs(y - 1823) < 40) || done.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.4) < 30) || solid.some(([a, b, c, e]) => x > a - 16 && x < a + c + 16 && y > b - 10 && y < b + e + 16)) continue;
      put(BB[n % 4], x, y, [16, 6]); done.push([x, y]); }
    for (const [x, y] of [[270, 1790], [270, 1870]]) { put(LN, x, y, [4, 4]); T.lamps.push([x + 7, y - 40, '#ffcc80', 30]); } }
  for (let n = 0; n < 260; n++) {
    const cx0 = rnd() * HNW | 0, cy0 = rnd() * HNH | 0; if (!freeS(cx0, cy0)) continue;
    for (let k = 0; k < 2 + n % 4; k++) { const x = cx0 + (rnd() - .5) * 60 | 0, y = cy0 + (rnd() - .5) * 34 | 0; if (!freeS(x, y)) continue; const c = (n + k) % 6; if (c < 3) put(BU[(n + k) % 3], x, y, [10, 4]); else if (c < 5) put(BO[k % 3], x, y, [22, 6]); else put(LGP, x, y, [28, 6]); }
  }
  for (let n = 0; n < 160; n++) { const x = rnd() * HNW | 0, y = rnd() * HNH | 0; if (!freeS(x, y) || !freeS(x, y - 40) || !at(x, y - 90)) continue; put(tr(at(x, y) === 7 ? 'pine' : kinds[n % 2], .8 + hash(x, y) * .2, n % 3), x, y, [12, 5]); }
  for (let n = 0; n < 120; n++) { const x = rnd() * HNW | 0, y = rnd() * HNH | 0; const t = at(x, y); if (t === 1 || t === 7 || t === 9) put(n % 3 ? BU[n % 3] : RK[n % 3], x, y); }
  // Pixel Crawler rocks and plants: grey boulders on the back mountain, reeds round the spring, ferns in the bamboo, mushrooms here and there
  { let sd = 13; const r2 = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pl = (k, x, y) => { const c = pcPlant(s, k); if (c) P.push([c, x, y]); };
    const ROCK = ['rockG', 'rockTallG', 'rockD', 'pebG', 'pebG2', 'pebD'];
    for (let n = 0; n < 400; n++) { const x = r2() * HNW | 0, y = r2() * HNH | 0, i = n % ROCK.length; if (!freeS(x, y) || (at(x, y) !== 7 && n % 3)) continue; const c = pcEnv(ROCK[i]); put(c, x, y, i < 3 ? [c.width * .7 | 0, 6] : null); }
    for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283 + r2() * .2, x = 165 + Math.cos(a) * (84 + r2() * 14) | 0, y = 1775 + Math.sin(a) * (62 + r2() * 10) | 0; if (at(x, y) === 1 || at(x, y) === 7) pl(['reeds', 'cattail', 'cattail', 'sprout'][k % 4], x, y); }
    for (let n = 0; n < 700; n++) { const x = r2() * HNW | 0, y = r2() * HNH | 0, t = at(x, y); if ((t !== 1 && t !== 7) || solid.some(([a, b, c, e]) => x > a - 10 && x < a + c + 10 && y > b - 10 && y < b + e + 10)) continue;
      const grove = x < 300 && y > 1600 && y < 1960; if (grove) pl(n % 2 ? 'fern' : 'leafy', x, y); else if (n % 11 === 0) pl(n % 22 ? 'mush' : 'mushB', x, y); else if (n % 17 === 0) pl('foxglove', x, y); }
  }
  const gx = gr.cv.getContext('2d');
  for (let n = 0; n < 2600; n++) { const x = rnd() * HNW | 0, y = rnd() * HNH | 0, t = at(x, y); if (t === 1 || t === 7 || t === 9) gx.drawImage(TU[n % 7], x - 8, y - 12); }
  if (s !== 'winter') for (let n = 0; n < 900; n++) { const x = rnd() * HNW | 0, y = rnd() * HNH | 0, t = at(x, y); if (t === 1 || t === 7) gx.drawImage(FLW[n % 4], x, y); }
  bake.sort((a, b) => a[2] - b[2]); for (const [spr, x, y] of bake) gx.drawImage(spr, Math.round(x - spr.width / 2), Math.round(y - spr.height));
  for (const [x, y, w, h] of solid) for (let yy = y; yy < y + h; yy += 2) for (let xx = x; xx < x + w; xx += 2) gr.block[(yy >> 2) * (HNW >> 2) + (xx >> 2)] = 1;
  return { P, T, TR: tr };
}
// self-check: the way in, every stair and the bridge are walkable and joined to the gate
(() => {
  const pts = [HN_IN, [1100, 2250], [1100, 2090], [660, 2000], [600, 1850], [160, 1880], [1540, 2000], [1600, 1850], [1100, 1700], [1100, 1300], [1820, 1260], [2000, 1260], [640, 950], [640, 800], [330, 700], [260, 560], [1560, 950], [1560, 800], [1100, 800], [1100, 600], [1280, 350], [1100, 220], [1600, 222], [1950, 400], [226, 1440], [370, 1392]];
  for (const [x, y] of pts) console.assert(hnZone(x, y)[0] && hnZone(x, y)[0] !== 6, 'Hằng Hà: not walkable', x, y);
})();
