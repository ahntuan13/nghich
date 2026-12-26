// Buildings, after Ahn's reference sheets (style only, our own drawings): mud-walled thatched huts for the village,
// grey-brick and whitewashed tiled houses for the town, a small red temple for the village, tall pagodas for the town
// and for each sect (each sect its own kind), courtyard walls, picket fences, the town's round teleport plaza and a
// bagua court with a bronze cauldron. Every sprite stands on its bottom centre; .win lists lit windows from there.
'use strict';
const BLD = (() => {
  const H = hexv, MUD = ramp('#4e3c2a', '#6c5438', '#8a6c4a', '#a6885e', '#bea274', '#d2ba8c'), PLK = ramp('#2a1a10', '#3e2818', '#563822', '#6e4a2e', '#8a5e3a');
  const TILE = ramp('#1a1c22', '#262a32', '#343a44', '#444c58', '#58626e', '#76808c'), BRICK = ramp('#2e3238', '#3e434a', '#50565e', '#626a72', '#7a828a');
  const WHITE = ramp('#8e8a80', '#aca89c', '#c8c4b8', '#dcd8cc', '#ece8de'), REDP = ramp('#4a1010', '#741a16', '#9c2a1e', '#c4402a');
  const GOLDR = ramp('#5a3a0a', '#8a5a14', '#b47a1e', '#d89a2a', '#f0be44', '#ffe27a'), LAN = ramp('#6a1008', '#a81e10', '#e0402a', '#ff8a4a');
  const win = []; // offsets collected while drawing one sprite
  const mark = (s, x, y) => win.push([x, y]);
  // a roof face seen from the front: ridge yT, eave yE, x0..x1 at the eave; tiles in columns, or straw
  function face(s, x0, x1, yT, yE, R, o = {}) {
    const inset = o.inset ?? 6, curl = o.curl || 0, snow = o.snow;
    for (let y = yT; y <= yE; y++) { const v = (y - yT) / Math.max(1, yE - yT), a = x0 + inset * (1 - v), b = x1 - inset * (1 - v);
      for (let x = Math.round(a) - (y > yE - 3 ? curl : 0); x <= Math.round(b) + (y > yE - 3 ? curl : 0); x++) {
        let c;
        if (o.straw) { const n = noise(x / 1.3, y / 8) * .5 + .5 + (hash(x, y >> 1) - .5) * .45; c = R[Math.max(0, Math.min(R.length - 1, Math.round(.6 + n * 4)))]; if ((y - yT) % 7 === 6) c = mixv(c, R[0], .45); if (y > yE - 3) c = mixv(c, R[0], .4 + (y - yE + 3) * .1); if (o.patch && hash(x >> 3, y >> 2) > .86) c = mixv(c, [40, 30, 18], .4); }
        else { const u = (x + 300) % 4, w = (y - yT) % 4; c = u === 0 ? R[1] : u === 3 ? R[2] : R[3]; if (w === 3) c = R[0]; if (v < .2) c = mixv(c, R[R.length - 1], .2); if (y >= yE - 1) c = (x % 4 < 2) ? R[R.length - 1] : R[2]; }
        if (snow && y < yE - 2 && noise(x / 7, y / 3) > -.4) c = H(y % 4 ? '#e4ecf4' : '#ffffff');
        s.px(x, y, c); } }
    const ra = x0 + inset, rb = x1 - inset;
    if (o.depth) { const D = o.depth; s.poly([[x1 + curl, yE], [x1 + curl + D, yE - D * .55], [rb + D, yT - D * .55], [rb, yT]], (nx, ny, x, y) => { let c = o.straw ? R[1 + ((noise(x / 1.5, y / 7) * .5 + .5) * 2.4 | 0)] : ((x + y) % 4 === 0 ? R[0] : R[1]); if (snow && noise(x / 6, y / 3) > -.2) c = H('#d0dae6'); return c; }); }
    // ridge: a log for straw, a tiled ridge with up-curled ends otherwise
    if (o.straw) { s.rect(ra - 2, yT - 3, rb - ra + 4, 4, (x, y) => y === yT - 3 ? PLK[4] : PLK[2]); for (const [sx, d] of [[ra, -1], [rb, 1]]) { s.line(sx - d * 3, yT - 9, sx + d * 5, yT + 3, PLK[3]); s.line(sx + d * 3, yT - 9, sx - d * 5, yT + 3, PLK[1]); } }
    else { s.rect(ra - 3, yT - 3, rb - ra + 6, 4, (x, y) => y === yT - 3 ? R[R.length - 1] : R[1]); if (o.horns) for (const [sx, d] of [[ra - 3, -1], [rb + 3, 1]]) { s.line(sx, yT - 1, sx + d * 4, yT - 6, R[R.length - 1]); s.px(sx + d * 5, yT - 7, R[R.length - 1]); } }
  }
  const lattice = (s, x, y, w, h, frame = PLK[1]) => { s.rect(x - 1, y - 1, w + 2, h + 2, frame); s.rect(x, y, w, h, (xx, yy) => ((xx - x) % 3 === 0 || (yy - y) % 3 === 0) ? frame : yy < y + h / 2 ? LITWIN[3] : LITWIN[2]); mark(s, x + w / 2, y + h / 2); };
  const door = (s, x, y, w, h, C = PLK) => { s.rect(x - 1, y - 1, w + 2, h + 1, C[0]); s.rect(x, y, w, h, (xx) => (xx - x) % 4 === 0 ? C[0] : C[2]); s.rect(x + (w >> 1), y, 1, h, C[0]); };
  // the side wall of a house seen from the front-right: a slanted strip, darker than the front
  const side = (s, x1, yTop, yB, D, C) => s.poly([[x1, yB], [x1 + D, yB - D * .55], [x1 + D, yTop - D * .55], [x1, yTop]], (nx, ny, x, y) => mixv(C(x, y), [16, 12, 10], .38));
  const done = (s) => { const c = s.done(); c.win = win.map(([x, y]) => [Math.round(x - s.w / 2), Math.round(y - s.h)]); win.length = 0; return c; };

  // village huts: mud walls on a timber frame, thatched gable roof with crossed poles at the ridge ends
  function hut(season, v = 0) {
    const snow = season === 'winter', w = [88, 80, 96, 86][v % 4], extra = v % 4 === 1 ? 30 : 0, D = 10, s = Spr(w + 26 + extra + D, 100), x0 = 13, x1 = x0 + w, yW = 54, yB = 92;
    s.rect(x0 - 2, yB - 2, w + 4, 4, BLOCK[1]); // footing
    s.rect(x0, yW, w, yB - yW, (x, y) => { if (v % 4 === 2) return (x - x0) % 6 === 0 ? PLK[0] : lit(PLK, 0, (y - yW) / 38 - .3, (hash(x / 6 | 0, 2) - .5) * .3);
      if (v % 4 === 3 && y > yB - 12) return ((x >> 3) + (y >> 2)) % 2 ? WSTN[3] : WSTN[2];
      let c = lit(MUD, 0, (y - yW) / 38 - .25, (noise(x / 5, y / 4) - .1) * .2); if (hash(x, y) > .97) c = MUD[5]; if (hash(x * 3, y) > .985) c = MUD[0]; return c; });
    for (let k = 0; k < 3; k++) { let cx = x0 + 10 + hash(v, k) * (w - 20), cy = yW + 6 + hash(k, v) * 20; for (let j = 0; j < 7; j++) { s.px(cx, cy, MUD[0]); cx += hash(j, k) > .5 ? 1 : -1; cy++; } } // cracks
    for (const x of [x0, x0 + w - 4, x0 + (w >> 1) - 2]) s.rect(x, yW - 2, 4, yB - yW + 2, (xx) => xx === x ? PLK[4] : PLK[2]);
    s.rect(x0 - 2, yW, w + 4, 3, PLK[2]);
    const dx = v % 2 ? x0 + 10 : x0 + (w >> 1) - 18; door(s, dx, yB - 28, 14, 28);
    lattice(s, x0 + w - 24, yW + 10, 12, 10);
    if (v % 4 === 0) lattice(s, x0 + 8, yW + 10, 10, 9);
    side(s, x1, yW, yB, D, (x, y) => v % 4 === 2 ? PLK[2] : MUD[2]); for (let y = yW; y < yB; y += 9) s.line(x1, y, x1 + D, y - D * .55, MUD[1]);
    face(s, x0 - 9, x1 + 9, 12, yW + 6, THATCH, { straw: 1, snow, patch: v % 4 === 2, inset: 8, depth: D });
    if (extra) { // a lean-to: a slanting straw roof on two poles, a heap of straw under it
      const a = x1 + D + 2, b = a + extra - 4; for (const x of [a + 2, b - 2]) s.rect(x, yW + 12, 2, yB - yW - 12, PLK[2]);
      s.poly([[a - 2, yW + 4], [b + 2, yW + 14], [b + 2, yW + 18], [a - 2, yW + 10]], (nx, ny, x, y) => THATCH[2 + ((hash(x, y) * 3) | 0)]);
      s.ell((a + b) / 2, yB - 6, (b - a) / 2 - 1, 7, (nx, ny, x, y) => THATCH[ny < -.3 ? 4 : 2 + ((hash(x, y) * 2) | 0)]); }
    return done(s);
  }
  // a picket fence: posts with pointed tops on two rails
  function paling(len) { const s = Spr(len, 22); for (const y of [9, 16]) s.rect(0, y, len, 2, PLK[2]); for (let x = 1; x < len - 1; x += 5) { s.rect(x, 4, 3, 18, (xx) => xx === x ? PLK[4] : PLK[2]); s.px(x + 1, 3, PLK[3]); } return s.done(); }

  // town houses: k 0 two storeys (brick below, timber gallery above with lanterns), 1 whitewashed house with a red-pillar
  // porch and up-curled eaves, 2 a shop with a cloth awning and a sign, 3 a small whitewashed house
  function townHouse(season, k = 0) {
    const snow = season === 'winter';
    if (k === 0) { const w = 96, D = 12, s = Spr(w + 24 + D, 128), x0 = 12, yB = 122, yM = 86, yU = 52; side(s, x0 + w, yM, yB, D, () => BRICK[2]); side(s, x0 + w + 2, yU, yM, D, () => PLK[2]);
      s.rect(x0, yM, w, yB - yM, (x, y) => (y - yM) % 6 === 5 ? BRICK[0] : ((x + ((y - yM) / 6 | 0) * 5) % 12 === 0 ? BRICK[1] : lit(BRICK, 0, (y - yM) / 36 - .3)));
      door(s, x0 + 38, yB - 26, 20, 26); lattice(s, x0 + 10, yM + 12, 14, 10); lattice(s, x0 + w - 24, yM + 12, 14, 10);
      s.rect(x0 - 2, yU, w + 4, yM - yU, (x, y) => (x - x0) % 16 === 0 ? PLK[1] : PLK[2]);
      for (let i = 0; i < 4; i++) lattice(s, x0 + 6 + i * 23, yU + 6, 16, 14);
      s.rect(x0 - 6, yM - 10, w + 12, 3, PLK[3]); for (let x = x0 - 5; x < x0 + w + 6; x += 4) s.rect(x, yM - 8, 1, 8, PLK[3]); s.rect(x0 - 6, yM - 1, w + 12, 3, PLK[1]); // the gallery rail
      for (const lx of [x0 + 4, x0 + w - 4]) { s.rect(lx, yM - 14, 1, 3, PLK[0]); s.ell(lx, yM - 7, 3, 4, (nx, ny) => ny < -.4 || ny > .5 ? GOLDR[3] : lit(LAN, nx, ny)); }
      face(s, x0 - 10, x0 + w + 10, 14, yU + 2, TILE, { snow, inset: 10, horns: 1, curl: 2, depth: D });
      return done(s); }
    if (k === 1) { const w = 100, D = 12, s = Spr(w + 24 + D, 104), x0 = 12, yB = 98, yW = 52; side(s, x0 + w - 6, yW, yB - 6, D, () => WHITE[1]);
      s.rect(x0 - 2, yB - 6, w + 4, 6, (x, y) => ((x >> 2) + y) % 2 ? BRICK[2] : BRICK[3]);
      s.rect(x0 + 6, yW, w - 12, yB - 6 - yW, (x, y) => lit(WHITE, 0, (y - yW) / 40 - .4, (noise(x / 9, y / 9)) * .1));
      door(s, x0 + (w >> 1) - 10, yB - 32, 20, 26); lattice(s, x0 + 16, yW + 12, 14, 12); lattice(s, x0 + w - 30, yW + 12, 14, 12);
      s.rect(x0, yW - 2, w, 4, PLK[1]); for (const x of [x0 + 2, x0 + 30, x0 + w - 34, x0 + w - 6]) s.rect(x, yW, 4, yB - 6 - yW, (xx) => xx === x ? REDP[3] : REDP[1]); // the porch pillars
      s.rect(x0 + 4, yW + 2, w - 8, 4, (x, y) => mixv(s.get(x, y) || WHITE[1], [20, 16, 14], .45)); // shade under the eave
      face(s, x0 - 12, x0 + w + 12, 16, yW + 2, TILE, { snow, inset: 14, horns: 1, curl: 4, depth: D });
      return done(s); }
    if (k === 2) { const w = 92, D = 10, s = Spr(w + 24 + D, 100), x0 = 12, yB = 94, yW = 50; side(s, x0 + w, yW, yB, D, () => WHITE[1]);
      s.rect(x0, yW, w, yB - yW, (x, y) => lit(WHITE, 0, (y - yW) / 44 - .3));
      s.rect(x0 + 8, yW + 16, w - 16, yB - yW - 16, PLK[0]); for (let i = 0; i < 3; i++) s.rect(x0 + 10, yW + 22 + i * 8, w - 20, 2, PLK[3]);
      for (let i = 0; i < 9; i++) s.rect(x0 + 12 + i * 8, yW + 18 + (i % 3) * 8, 4, 4, H(['#c8a040', '#8a3a2a', '#3a7a4a', '#d8d0b0'][i % 4])); // goods on the shelves
      s.poly([[x0 - 4, yW + 6], [x0 + w + 4, yW + 6], [x0 + w + 8, yW + 16], [x0 - 8, yW + 16]], (nx, ny, x) => ((x >> 2) % 2 ? H('#2a4a7a') : H('#d8d4c8'))); // the awning
      s.rect(x0 + (w >> 1) - 16, yW - 2, 32, 8, H('#1a1010')); s.rect(x0 + (w >> 1) - 14, yW, 28, 4, GOLDR[3]);
      face(s, x0 - 8, x0 + w + 8, 14, yW - 2, TILE, { snow, inset: 10, horns: 1, depth: D });
      return done(s); }
    const w = 78, D = 10, s = Spr(w + 22 + D, 88), x0 = 11, yB = 82, yW = 46; side(s, x0 + w, yW, yB, D, () => WHITE[1]);
    s.rect(x0, yW, w, yB - yW, (x, y) => y > yB - 8 ? BRICK[2 + ((x >> 3) + (y >> 2)) % 2] : lit(WHITE, 0, (y - yW) / 36 - .3));
    door(s, x0 + 14, yB - 26, 16, 26); lattice(s, x0 + w - 26, yW + 10, 14, 10);
    face(s, x0 - 8, x0 + w + 8, 12, yW + 2, TILE, { snow, inset: 10, horns: 1, curl: 2, depth: D });
    return done(s);
  }
  // a courtyard wall: whitewash between a grey tile cap and a brick footing
  function whiteWall(len) { const s = Spr(len, 30); s.rect(0, 24, len, 6, (x, y) => ((x >> 2) + y) % 2 ? BRICK[1] : BRICK[2]); s.rect(0, 8, len, 16, (x, y) => lit(WHITE, 0, (y - 8) / 16 - .3));
    s.rect(-2, 2, len + 4, 6, (x, y) => y === 2 ? TILE[5] : (x % 4 < 2 ? TILE[3] : TILE[2])); return s.done(); }

  // the village temple: two tiers of golden tiles over red walls, an arched red door, steps of stone
  function templeSmall(season, th = {}) { // th: a sect's own { wall, roof, trim, door } ramps; the village shrine keeps red and gold
    const REDP_ = th.wall || REDP, ROOF = th.roof || GOLDR, TRIM = th.trim || GOLDR, DOOR = th.door || ['#5a1410', '#7a2016'];
    const snow = season === 'winter', w = 86, s = Spr(w + 40, 128), cx = (w + 40) / 2, x0 = 20, yB = 122;
    s.rect(x0 - 6, yB - 10, w + 12, 10, (x, y) => ((x >> 3) + ((y - yB) >> 2)) % 2 ? WSTN[3] : WSTN[2]); for (let i = 0; i < 3; i++) s.rect(cx - 12 - i * 2, yB - 3 + i, 24 + i * 4, 1, WSTN[4]);
    s.rect(x0, 74, w, yB - 10 - 74, (x, y) => lit(REDP_, 0, (y - 74) / 38 - .2));
    s.ell(cx, 92, 9, 10, () => REDP_[0]); s.rect(cx - 9, 92, 18, yB - 10 - 92, REDP_[0]); s.ell(cx, 93, 7, 8, () => H(DOOR[0])); s.rect(cx - 7, 93, 14, yB - 11 - 93, (x) => x === Math.round(cx) ? REDP_[0] : H(DOOR[1])); // the arched door
    for (const x of [x0 + 4, x0 + w - 8]) s.rect(x, 74, 4, yB - 10 - 74, REDP_[3]); lattice(s, x0 + 12, 84, 12, 12); lattice(s, x0 + w - 24, 84, 12, 12);
    face(s, x0 - 14, x0 + w + 14, 58, 76, ROOF, { snow, inset: 10, horns: 1, curl: 5 });
    s.rect(cx - 26, 34, 52, 26, (x, y) => lit(REDP_, 0, (y - 34) / 26 - .2)); s.rect(cx - 10, 40, 20, 10, H('#1a1010')); s.rect(cx - 8, 42, 16, 6, TRIM[4]); // the upper storey with its board
    face(s, cx - 40, cx + 40, 16, 36, ROOF, { snow, inset: 10, horns: 1, curl: 4 });
    s.rect(cx - 1, 6, 3, 8, TRIM[4]); s.ell(cx + .5, 6, 3, 3, (nx, ny) => lit(TRIM, nx, ny));
    return done(s);
  }
  // pagodas: stacked storeys with curled eaves; each place its own kind
  const PAG = {
    city: { roof: GOLDR, wall: ramp('#8a6a2a', '#b08a3a', '#d4ae52', '#ecca6e'), trim: REDP, tiers: 7, base: 70, taper: 6, top: 'gourd', lan: LAN, hill: 1 }, // taller (Ahn: chùa vàng cao lên)
    hangnhac: { roof: ramp('#16241e', '#22362c', '#30493c', '#41604f', '#587c68', '#7e9e8a'), wall: WHITE, trim: GOLDR, tiers: 7, base: 58, taper: 5, top: 'sword' },
    huyendao: { roof: ramp('#0c1016', '#161c24', '#222a34', '#303a46', '#424e5c', '#5c6878'), wall: ramp('#6a6478', '#8a849a', '#aaa4ba', '#c8c2d6'), trim: GOLDR, tiers: 5, base: 76, taper: 9, top: 'orb', round: 1 },
    thiam: { roof: ramp('#050505', '#0c0c0e', '#151517', '#1f2023', '#2b2d31', '#3e4146'), wall: ramp('#1e2426', '#2c3436', '#3c4648', '#4e5a5c'), trim: ramp('#0c4e4c', '#147270', '#249896', '#4ec4bc'), tiers: 3, base: 80, taper: 12, top: 'orb', lan: ramp('#0c4e4c', '#1a9a7a', '#3ad8a8', '#a8ffe0') },
  };
  function pagoda(season, kind) {
    const P = PAG[kind], snow = season === "winter", th = 33, hill = P.hill ? 24 : 0, Hh = P.tiers * th + 46 + hill + 16, W = P.base + 44, s = Spr(W, Hh), cx = W / 2, yB = Hh - 2;
    if (hill) s.ell(cx, yB - 6, W / 2 - 2, hill, (nx, ny, x, y) => ny < -.4 ? H('#4a7a3a') : lit(ramp('#2a3a22', '#3a5a2e', '#4e7a3a', '#64944a'), nx, ny)); // the hill
    const yP = yB - hill - 10; s.rect(cx - P.base / 2 - 8, yP, P.base + 16, 10, (x, y) => ((x >> 3) + (y >> 2)) % 2 ? WSTN[3] : WSTN[2]); for (let i = 0; i < 4; i++) s.rect(cx - 10, yP + 2 + i * 2 + hill * 0, 20, 1, WSTN[4]);
    let y = yP;
    for (let i = 0; i < P.tiers; i++) { const bw = P.base - i * P.taper, top = y - th + 8;
      s.rect(cx - bw / 2, top + 6, bw, y - top - 6, (x, yy) => lit(P.wall, (x - cx) / bw, (yy - top) / th - .4));
      for (const x of [cx - bw / 2, cx + bw / 2 - 3]) s.rect(x, top + 6, 3, y - top - 6, P.trim[2]);
      const nw = Math.max(1, Math.round(bw / 22)); for (let j = 0; j < nw; j++) { const wx = cx - bw / 2 + (j + .5) * bw / nw; if (P.round) { s.ell(wx, top + 13, 3.5, 3.5, () => LITWIN[3]); s.ell(wx, top + 13, 3.5, 3.5, (nx, ny) => Math.hypot(nx, ny) > .7 ? P.trim[1] : LITWIN[3]); } else { s.ell(wx, top + 11, 3, 2, () => LITWIN[3]); s.rect(wx - 3, top + 11, 6, 6, LITWIN[2]); } mark(s, wx, top + 13); }
      face(s, cx - bw / 2 - 14, cx + bw / 2 + 14, top - 2, top + 8, P.roof, { snow, inset: 6, horns: 1, curl: 4 });
      if (P.lan) for (const lx of [cx - bw / 2 - 12, cx + bw / 2 + 12]) { s.rect(lx, top + 9, 1, 3, PLK[0]); s.ell(lx, top + 15, 2.5, 3.5, (nx, ny) => lit(P.lan, nx, ny)); }
      y = top; }
    if (P.top === 'sword') { s.rect(cx - 1, y - 30, 3, 30, (x, yy) => x === Math.round(cx) ? WHITE[4] : WHITE[2]); s.rect(cx - 5, y - 6, 11, 2, GOLDR[3]); s.poly([[cx - 1, y - 30], [cx + .5, y - 36], [cx + 2, y - 30]], WHITE[4]); }
    else if (P.top === 'orb') { s.rect(cx - 1, y - 14, 3, 14, P.trim[2]); s.ell(cx + .5, y - 18, 5, 5, (nx, ny) => lit(P.trim, nx, ny)); }
    else { s.rect(cx - 1, y - 12, 3, 12, GOLDR[3]); s.ell(cx + .5, y - 14, 4, 4, (nx, ny) => lit(GOLDR, nx, ny)); s.ell(cx + .5, y - 21, 3, 3, (nx, ny) => lit(GOLDR, nx, ny)); }
    const c = done(s); c.fw = P.base + 16; return c;
  }
  // the town's teleport plaza: rings of dressed stone round a raised round plinth with a rune ring
  function cityPortal() { const s = Spr(200, 116), cx = 100, cy = 58;
    s.ell(cx, cy, 98, 56, (nx, ny) => { const r = Math.hypot(nx, ny); return r > .93 ? WSTN[1] : (r * 9 | 0) % 2 ? WSTN[3] : WSTN[4]; });
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283; s.line(cx + Math.cos(a) * 54, cy + Math.sin(a) * 31, cx + Math.cos(a) * 92, cy + Math.sin(a) * 52, WSTN[2]); }
    s.ell(cx, cy, 40, 22, (nx, ny) => ny < -.5 ? WSTN[5] : WSTN[3]); s.ell(cx, cy + 2, 32, 17, (nx, ny) => { const r = Math.hypot(nx, ny); return r > .86 ? H('#c89a40') : r > .7 ? WSTN[2] : (Math.abs(Math.atan2(ny, nx) * 4 / Math.PI % 1) < .2 && r > .3 ? H('#c89a40') : WSTN[2]); });
    const c = s.done(); c.fire = [[0, -2]]; return c; }
  // a bagua court in white stone with a bronze cauldron in the middle (the cauldron is its own sprite)
  function baguaCourt() { const s = Spr(220, 124), cx = 110, cy = 62;
    s.ell(cx, cy, 108, 60, (nx, ny) => { const r = Math.hypot(nx, ny); return r > .94 ? WHITE[1] : r > .88 ? WHITE[4] : WHITE[3]; });
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + .39, bx = cx + Math.cos(a) * 74, by = cy + Math.sin(a) * 41; for (let j = 0; j < 3; j++) { const broken = (k >> j) & 1, len = 16; for (let t = -len / 2; t <= len / 2; t++) { if (broken && Math.abs(t) < 2) continue; s.px(bx + Math.cos(a + 1.57) * t + Math.cos(a) * j * 3, by + Math.sin(a + 1.57) * t * .55 + Math.sin(a) * j * 1.8, WHITE[0]); } } }
    s.ell(cx, cy, 30, 17, (nx, ny) => { const D = WHITE[0], L2 = WHITE[4]; if (Math.hypot(nx, ny + .5) < .14) return D; if (Math.hypot(nx, ny - .5) < .14) return L2; if (Math.hypot(nx, ny + .5) < .5) return L2; if (Math.hypot(nx, ny - .5) < .5) return D; return nx > 0 ? D : L2; }); // the taiji
    return s.done(); }
  function cauldron() { const s = Spr(40, 40), B = ramp('#2a1e10', '#4a3418', '#6e5020', '#9a7430', '#c8a050');
    for (const x of [8, 30]) s.rect(x, 26, 3, 12, B[1]); s.ell(20, 22, 15, 10, (nx, ny) => lit(B, nx, ny)); s.rect(5, 12, 30, 3, B[3]); s.ell(20, 12, 15, 3, () => B[0]);
    for (const x of [6, 33]) s.rect(x, 5, 2, 8, B[2]); for (let i = 0; i < 3; i++) s.px(14 + i * 6, 22, B[4]); return s.done(); }
  // a yard of beaten earth under a village house, its edge broken up so grass shows through
  function dirtYard(rx, ry, seed = 1) { const c = document.createElement('canvas'); c.width = rx * 2; c.height = ry * 2; const q = c.getContext('2d'), im = q.createImageData(rx * 2, ry * 2), d = im.data;
    for (let y = 0; y < ry * 2; y++) for (let x = 0; x < rx * 2; x++) { const r = Math.hypot((x - rx) / rx, (y - ry) / ry) + noise(x / 14 + seed, y / 10) * .28; if (r > 1) continue;
      const c0 = mixv([150, 118, 78], [124, 94, 60], noise(x / 6 + seed, y / 5) * .5 + .5 + (hash(x, y) - .5) * .3), i = (y * rx * 2 + x) * 4; d[i] = c0[0]; d[i + 1] = c0[1]; d[i + 2] = c0[2]; d[i + 3] = r > .9 ? 150 : 255; }
    q.putImageData(im, 0, 0); return c; }
  const TEMPLE_TH = { // roofs in each sect's colour — Hằng Hà: jade-green tiles over white walls; Huyệt Phù: purple tiles, grey-lilac walls, gold; Âm Phiến: black tiles tinged ghost-green, dark stone
    hangnhac: { roof: ramp('#0e3a26', '#16523a', '#1f6c4c', '#2c8a62', '#44a87c', '#74c8a0'), wall: ramp('#9a9a90', '#c4c2b6', '#e2e0d4', '#f6f4ea'), trim: GOLDR, door: ['#123c3a', '#1c5652'] },
    huyendao: { roof: ramp('#1e0e34', '#2e1650', '#40206c', '#562e8a', '#7044a8', '#9a70cc'), wall: PAG.huyendao.wall, trim: GOLDR, door: ['#2a1440', '#3e2058'] },
    thiam: { roof: ramp('#040a0a', '#08161a', '#0e2428', '#16363a', '#205050', '#3a7a74'), wall: PAG.thiam.wall, trim: PAG.thiam.trim, door: ['#06140e', '#0c2a1e'] } };
  const templeOf = (season, sect) => templeSmall(season, TEMPLE_TH[sect]);
  return { dirtYard, hut, paling, townHouse, whiteWall, templeSmall, templeOf, pagoda, cityPortal, baguaCourt, cauldron };
})();
if (typeof GATE_TH !== 'undefined') GATE_TH.city = { ...GATE_TH[''], glow: '#ffd27a' };
