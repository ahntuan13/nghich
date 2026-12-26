// The sects' standards: a cloth on a crossbar atop a pole, each sect with its own colours, emblem and hem. Own designs.
// Hằng Hà: cream and gold, a sun over a peak. Huyệt Phù: deep purple and gold, an eye, a swallow-tail hem with tassels.
// Âm Phiến: near-black violet and teal, a crescent moon, a rounded hem.
'use strict';
const FLAG = {
  hangnhac: { cloth: ['#8a7a60', '#c8b894', '#e8dcc0', '#f6efe0', '#fffaf0'], trim: '#d8a838', hem: 'points' },
  huyendao: { cloth: ['#120820', '#24103c', '#381a5a', '#50287a', '#6a3a98'], trim: '#e0b040', hem: 'swallow' },
  thiam: { cloth: ['#06040a', '#120c1a', '#1e1428', '#2a1e38', '#3a2a4a'], trim: '#4ac0b0', hem: 'round' },
};
function flagArt(k) {
  const F = FLAG[k], C = F.cloth.map(hexv), TR = hexv(F.trim), s = Spr(32, 80), WD = ramp('#1e120a', '#3a2414', '#5a3a20', '#7a5230');
  s.rect(2, 2, 3, 78, (x) => WD[x === 2 ? 0 : x === 3 ? 2 : 1]); s.ell(3.5, 2, 2.2, 2, TR); s.rect(2, 6, 28, 2, (x, y) => WD[y === 6 ? 3 : 1]); s.ell(30, 7, 1.8, 1.8, TR);
  const hem = x => { const u = (x - 7) / 20; return F.hem === 'points' ? 48 + 6 * (1 - Math.abs(((u * 3) % 1) * 2 - 1)) : F.hem === 'swallow' ? 54 - 8 * (1 - Math.abs(u * 2 - 1)) : 50 + 4 * Math.sin(u * Math.PI); };
  for (let x = 7; x <= 27; x++) for (let y = 8; y <= hem(x); y++) { const sway = Math.sin(y / 9) * .5, u = (x - 7) / 20; let c = C[2 + (u < .3 ? 1 : u > .75 ? -1 : 0)];
    if (x === 7 || x === 27 || y >= Math.floor(hem(x)) - 1 || y === 8) c = TR; else if (x === 9 || x === 25 || y === 10) c = C[4];
    s.px(x + sway, y, c); }
  const ex = 17, ey = 26;
  if (k === 'hangnhac') { s.ell(ex, ey - 2, 5, 5, hexv('#e8b040')); s.ell(ex, ey - 2, 3.4, 3.4, hexv('#fff0a0')); s.poly([[ex - 8, ey + 7], [ex - 2, ey], [ex + 1, ey + 3], [ex + 4, ey - 1], [ex + 8, ey + 7]], hexv('#5a7aa0')); s.line(ex - 8, ey + 7, ex + 8, ey + 7, hexv('#3a5070')); }
  if (k === 'huyendao') { s.ell(ex, ey, 7, 4, TR); s.ell(ex, ey, 5.6, 2.8, hexv('#c8a0f0')); s.ell(ex, ey, 2.4, 2.4, TR); s.ell(ex, ey, 1.2, 1.2, hexv('#120820')); for (const d of [-1, 1]) s.line(ex + d * 7, ey, ex + d * 9, ey + d * 0 - 3, TR); }
  if (k === 'thiam') { s.ell(ex, ey, 6, 6, hexv('#9ae8dc')); s.ell(ex + 2.6, ey - 1.6, 5.2, 5.2, C[2]); s.px(ex - 4, ey + 6, TR); s.px(ex + 4, ey - 8, TR); }
  if (F.hem === 'swallow') for (const x of [8, 26]) { s.line(x, hem(x), x, hem(x) + 6, TR); s.ell(x, hem(x) + 7, 1.2, 1.4, hexv('#a03060')); }
  if (F.hem === 'round') { s.line(17, hem(17), 17, hem(17) + 4, TR); s.ell(17, hem(17) + 5, 1.6, 1.6, TR); }
  return s.done();
}
const FLAGC = {}, flagOf = k => FLAGC[k] || (FLAGC[k] = Object.assign(flagArt(k), { wave: 'row', from: 8 })); // the cloth hangs from its crossbar and sways in the wind
console.assert(['hangnhac', 'huyendao', 'thiam'].every(k => flagOf(k).height === 80), 'sect flags');

// A roofed gate in a court wall: two lacquered posts, a tiled roof with upturned eaves, the way through left open.
function gateHouse(R, w = 120) {
  const s = Spr(w, 70), cx = w / 2, WD = ramp('#3a0e0a', '#6a1a12', '#8e2a1a', '#b23c22'), ST = ramp('#5a5650', '#7c786e', '#a09a8c', '#c2bcac');
  s.rect(cx - w / 2 + 10, 62, w - 20, 8, (x, y) => ST[y === 62 ? 3 : 1]);
  for (const x of [cx - 34, cx - 26, cx + 22, cx + 30]) s.rect(x, 30, 5, 32, (xx) => WD[xx === x ? 3 : 1]);
  s.rect(cx - 36, 28, 72, 4, WD[2]); s.rect(cx - 12, 33, 24, 7, hexv('#1a120c')); s.rect(cx - 11, 34, 22, 5, hexv('#d8b860'));
  for (let y = 4; y < 30; y++) { const u = (y - 4) / 26, half = 18 + u * (w / 2 - 18), lift = u > .82 ? (u - .82) * 30 : 0;
    for (let x = Math.round(cx - half - lift); x <= Math.round(cx + half + lift); x++) { const d = (x - cx) / (half + lift); let c = R[2 + (((x + (y >> 1)) % 5 === 0) ? -1 : 0) + (d < -.3 ? 1 : 0)]; if (y > 26) c = R[0]; if (y === 4 || y === 5) c = R[4]; s.px(x, y, c); } }
  s.rect(cx - 20, 1, 40, 4, (x, y) => R[y < 3 ? 4 : 2]);
  return s.done();
}
// A pagoda tower of four storeys: plaster walls with dark windows under purple roofs that curl up at the corners, a gold spire.
function towerArt(R, w = 110) {
  const s = Spr(w, 190), cx = w / 2, PL = ramp('#7a7480', '#a8a2b0', '#cec8d6', '#e6e0ec'), GD = ramp('#5a4010', '#8a6a1e', '#c89a3a', '#f0c860', '#fff0a0');
  s.rect(cx - 42, 176, 84, 14, (x, y) => (y === 176 ? PL[3] : ((x >> 3) + (y >> 2)) % 2 ? PL[1] : PL[0]));
  for (let k = 0; k < 4; k++) { const bw = 32 - k * 6, by = 176 - k * 38, bh = 24;
    s.rect(cx - bw, by - bh, bw * 2, bh, (x) => (x < cx - bw + 3 ? PL[3] : x > cx + bw - 4 ? PL[0] : PL[2]));
    for (let x = cx - bw + 6; x < cx + bw - 6; x += 9) s.rect(x, by - bh + 6, 4, 9, hexv('#2a1030'));
    const rw = bw + 16, ry = by - bh;
    for (let y = ry - 14; y < ry + 2; y++) { const u = (y - ry + 14) / 16, half = 8 + u * (rw - 8), lift = u > .7 ? (u - .7) * 22 : 0;
      for (let x = Math.round(cx - half - lift); x <= Math.round(cx + half + lift); x++) s.px(x, y - (Math.abs(x - cx) > half ? (Math.abs(x - cx) - half) * .8 : 0), y > ry - 1 ? GD[2] : R[2 + (((x + y) % 6 === 0) ? -1 : 0) + ((x - cx) / half < -.3 ? 1 : 0)]); } }
  s.rect(cx - 2, 4, 4, 22, (x, y) => GD[y % 5 === 0 ? 4 : 2]); s.ell(cx, 4, 3, 3, GD[3]); for (const y of [12, 18]) s.ell(cx, y, 4, 1.6, GD[3]);
  return s.done();
}
console.assert(gateHouse(BLUE).width === 120 && towerArt(BLUE).height === 190, 'gate and tower art');
