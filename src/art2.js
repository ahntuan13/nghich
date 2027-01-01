// Draft 4 pieces after Ahn's references: a hall on a stone terrace, a two-storey wooden house, a book stall,
// a hanging street lantern, a herb field, the cave (mouth, crystals, mushrooms), item icons and special weapons.
'use strict';
const RED = ramp('#4a1410', '#7a2018', '#a42e20', '#c8442c', '#e06a44');
const DARKW = ramp('#1e120c', '#2e1c12', '#42281a', '#583622', '#70462c', '#8c5a38');
const SLATE = ramp('#16171c', '#22232a', '#2e3038', '#3c3e48', '#4e505c', '#686a78');
const BLOCK = ramp('#4a463e', '#625d52', '#7c7668', '#968f7e', '#b0a892', '#cac2aa');
const SLATEB = ramp('#1a2230', '#283242', '#364456', '#48586c', '#5e7088', '#8496ae'); // blue-grey tiles of village roofs
const LITWIN = ramp('#7a4a1a', '#c88a2a', '#f0c050', '#ffe490'); // paper windows with a lamp behind them

// tiled roof seen from the front and a little above: tile columns, rows of tile ends, a ridge with curled ends,
// eaves that turn up at the corners. Drawn into s from y0 to y1, top width wt, bottom width wb, centred on cx.
// straw for the village roofs: thick, rounded, streaked, no tiles
const THATCH = Object.assign(ramp('#4a3a1c', '#6e5628', '#8e7234', '#ad8e44', '#c8aa5a', '#e0c878'), { thatch: 1 });
// R.style: undefined = Hằng Hà's hip roof, tiles in columns, the corners lifting gently; 'gable' = Huyệt Phù's straight gabled roof, tiles
// in rows, fish-tail finials at the ridge ends; 'double' = Âm Phiến's double eave, a second eave across the middle, corners swept up into horns
function roof(s, cx, y0, y1, wt, wb, snow, R = SLATE) {
  const H = y1 - y0, st = R.style, kc = st === 'double' ? 46 : st === 'gable' ? 0 : 22, ec = st === 'double' ? .74 : .82, mid = Math.round(y0 + H * .48);
  for (let y = y0 + 4; y < y1; y++) {
    const v = (y - y0 - 4) / (H - 4), half = wt / 2 + (wb - wt) / 2 * (st === 'gable' ? v : Math.pow(v, .8)) + (st === 'double' && y > mid ? 3 : 0);
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
      const e = Math.abs(x - cx) / (wb / 2), curl = R.thatch ? 0 : e > ec ? (e - ec) * kc : 0;
      if (y > y1 - 2 - Math.round(curl)) continue; // the corners lift
      const col = x - cx + 200, u = col % 3, row = Math.floor((y - y0) / 4), w = (y - y0) % 4;
      let c = st === 'gable' ? (w === 0 ? R[4] : w === 1 ? R[3] : R[2]) : u === 0 ? R[1] : u === 1 ? R[4] : R[3];
      if (st === 'gable' && (x + row * 2) % 7 === 0) c = R[1]; // the joints of the rows, staggered
      if (w === 3) c = R[0];
      if (R.thatch) { const n = noise(x / 1.4, y / 9) * .5 + .5 + (hash(x, y >> 1) - .5) * .4; c = R[Math.max(0, Math.min(5, Math.round(.5 + n * 4.2)))]; if ((y - y0) % 8 === 7) c = mixv(c, R[0], .5); if (y > y1 - 4) c = mixv(c, R[0], .35); }
      if (v < .25) c = mixv(c, R[5], .18 * (1 - v * 4));
      if (e > .9) c = mixv(c, R[0], .3);
      if (snow && w < 3 && noise(col / 9, row * 1.7) > -.45) c = hexv(w === 0 ? '#ffffff' : w === 1 ? '#e8eef4' : '#c4ceda');
      s.px(x, y, c);
    }
    // the hip lines from the ridge ends down to the corners (a gable's edge is a plain bargeboard)
    for (const sd of [-1, 1]) s.px(Math.round(cx + sd * (half - 1)), y, st === 'gable' ? R[0] : R[5]);
  }
  // Âm Phiến: the lower eave of the upper roof, a row of tile ends with its shadow, its corners horned like the main one
  if (st === 'double') { const hw = wt / 2 + (wb - wt) / 2 * Math.pow((mid - y0 - 4) / (H - 4), .8) + 2;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) { const e = Math.abs(x - cx) / hw, lift = e > .8 ? Math.round((e - .8) * 26) : 0; s.px(x, mid - lift, (x + 200) % 3 === 1 ? R[5] : R[3]); s.px(x, mid + 1 - lift, R[0]); s.px(x, mid + 2 - lift, mixv(R[0], [0, 0, 0], .45)); } }
  // eave: a row of round tile ends, then the dark underside
  for (let x = Math.round(cx - wb / 2); x <= Math.round(cx + wb / 2); x++) {
    const e = Math.abs(x - cx) / (wb / 2), lift = e > ec ? Math.round((e - ec) * kc) : 0, y = y1 - 1 - lift;
    s.px(x, y, (x + 200) % 3 === 1 ? R[5] : R[3]); s.px(x, y + 1, R[0]); s.px(x, y + 2, mixv(R[0], [0, 0, 0], .4));
    if (snow) s.px(x, y - 1, hexv('#ffffff'));
  }
  // ridge with curled end ornaments
  s.rect(cx - wt / 2 - 2, y0, wt + 4, 5, (x, y) => y === y0 ? R[5] : y === y0 + 4 ? R[0] : (x % 4 ? R[2] : R[3]));
  if (snow) s.rect(cx - wt / 2 - 2, y0 - 1, wt + 4, 2, hexv('#ffffff'));
  if (st !== 'gable') for (const sd of [-1, 1]) { const x = cx + sd * (wt / 2 + 2); s.poly([[x, y0 + 5], [x + sd * 2, y0 - 4], [x + sd * 6, y0 - 6], [x + sd * 4, y0 - 2], [x + sd * 3, y0 + 4]], (nx, ny) => ny < -.3 ? R[5] : R[2]); }
  // Huyệt Phù: a fish-tail finial (chi vĩ) curling up at each end of the ridge, a thick ridge band between them
  if (st === 'gable') { s.rect(Math.round(cx - wt / 2), y0 + 2, Math.round(wt), 3, (x, y) => y === y0 + 2 ? R[5] : R[1]);
    for (const sd of [-1, 1]) { const x = Math.round(cx + sd * wt / 2); for (let k = 0; k < 7; k++) { s.px(x + sd * Math.round(k * k / 14), y0 + 3 - k, R[k < 2 ? 1 : 4]); s.px(x + sd * Math.round(k * k / 14) - sd, y0 + 3 - k, R[2]); } s.px(x + sd * 4, y0 - 4, R[5]); } }
}
// stone blocks of a terrace front, each lit on top
function blocks(s, x0, y0, w, h, B = BLOCK) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const row = Math.floor((y - y0) / 5), off = row % 2 ? 7 : 0, bx = Math.floor((x - x0 + off) / 14), u = (x - x0 + off) % 14, v = (y - y0) % 5;
    let c = B[clamp(2 + Math.round((hash(bx, row) - .5) * 1.6), 1, 4)];
    if (v === 0) c = mixv(c, B[5], .45); if (v === 4 || u === 0) c = B[0]; if (u === 13) c = mixv(c, B[0], .4);
    s.px(x, y, c);
  }
}
// a hall on a stone terrace: red pillars, lattice panels, a plaque over the doors, steps in front.
function hall(season, w = 96, big = false, R = SLATE, st = null) { // st: { wall, pillar } ramps, a sect's own colours
  const snow = season === 'winter', rh = Math.round(w * .46), wh = big ? 34 : 28, ph = big ? 16 : 10, sh = big ? 12 : 8, H = rh + wh + ph + sh;
  const s = Spr(w + 12, H), cx = (w + 12) / 2, yW = rh - 3, yP = rh + wh;
  // terrace: a light top strip, the block front, the steps out in front of the door
  s.rect(cx - w / 2 + 2, yP, w - 4, 3, (x, y) => y === yP ? BLOCK[5] : BLOCK[4]);
  blocks(s, cx - w / 2 + 2, yP + 3, w - 4, ph - 3);
  const stw = big ? 34 : 24;
  for (let k = 0; k < (big ? 4 : 3); k++) { const y = yP + ph - 4 + k * 3 + (big ? 0 : 1), ww = stw + k * 4; s.rect(Math.round(cx - ww / 2), y, ww, 3, (x, yy) => yy === y ? BLOCK[5] : yy === y + 2 ? BLOCK[1] : BLOCK[3]); }
  if (big) for (const sd of [-1, 1]) { const x = Math.round(cx + sd * (stw / 2 + 6)) - 3; blocks(s, x, yP + ph - 4, 6, sh + 2); s.rect(x, yP + ph - 5, 6, 2, BLOCK[5]); }
  // walls: dark wood panels, lattice upper halves, a red beam under the eaves
  const x0 = Math.round(cx - w / 2 + 8), x1 = Math.round(cx + w / 2 - 8);
  s.rect(x0, yW, x1 - x0, wh + 3, (x, y) => { const up = y < yW + wh * .62; if (up) return ((x - x0) % 4 === 0 || (y - yW) % 4 === 0) ? DARKW[1] : (y - yW < 5 ? LITWIN[2] : LITWIN[3]); if (st && st.wall) return lit(st.wall, 0, (y - yW - wh * .62) / (wh * .4) - .3, (hash(x >> 2, y >> 2) - .5) * .15); return (x % 5 === 0) ? DARKW[0] : lit(DARKW, 0, (y - yP + 6) / 8, .1); });
  s.rect(x0, yW + Math.round(wh * .62), x1 - x0, 2, DARKW[4]);
  // the doors: double lattice doors, darker paper
  const dw = big ? 26 : 18; s.rect(Math.round(cx - dw / 2), yW + 6, dw, wh - 3, (x, y) => ((x - cx + 100) % 3 === 0 || (y - yW) % 3 === 0) ? DARKW[0] : (y < yW + wh * .6 ? hexv('#a8946c') : DARKW[2]));
  s.rect(Math.round(cx) - 1, yW + 6, 2, wh - 3, DARKW[0]); s.px(Math.round(cx) - 2, yW + wh - 6, hexv('#d8b040')); s.px(Math.round(cx) + 1, yW + wh - 6, hexv('#d8b040'));
  // pillars
  const np = big ? 6 : 4; for (let k = 0; k < np; k++) { const x = Math.round(x0 - 1 + (x1 - x0 - 2) * k / (np - 1)); s.rect(x, yW - 1, 4, wh + 4, (xx) => { const PR = st && st.pillar || RED; return xx === x ? PR[4] : xx === x + 3 ? PR[0] : PR[2]; }); s.rect(x - 1, yP - 1, 6, 2, BLOCK[2]); }
  s.rect(x0 - 2, yW, x1 - x0 + 4, 3, (x, y) => y === yW ? RED[1] : (x % 6 === 0 ? hexv('#d8a840') : RED[2]));
  // plaque
  const pw = big ? 26 : 16; s.rect(Math.round(cx - pw / 2), yW + 1, pw, 6, (x, y) => (y === yW + 1 || y === yW + 6 || x === Math.round(cx - pw / 2) || x === Math.round(cx + pw / 2) - 1) ? hexv('#c89a3a') : hexv('#2a1a12'));
  for (let k = 0; k < (big ? 4 : 3); k++) s.rect(Math.round(cx - pw / 2) + 3 + k * 5, yW + 3, 3, 2, hexv('#e8d090'));
  // shadow under the eaves, then the roof
  s.rect(x0 - 2, yW + 3, x1 - x0 + 4, 3, (x, y) => mixv(s.get(x, y) || DARKW[0], [10, 6, 6], .55));
  roof(s, cx, 4, rh + 1, w * .58, w + 10, snow, R || SLATE);
  if (snow) s.rect(cx - w / 2 + 2, yP, w - 4, 2, hexv('#f4f8fc'));
  return s.done();
}
// the lit windows of a hall, as offsets from its foot centre
const HALL_UP = (w, big) => Math.round(w * (big ? .36 : .3)); // how much taller a sect's hall stands (tall halls, Ahn 1/1)
const HALL_WIN = (w, big) => { const rh = Math.round(w * .46), wh = big ? 34 : 28, ph = big ? 16 : 10, sh = big ? 12 : 8, H = rh + wh + ph + sh; return [[-w * .28, -(H - rh - 8)], [w * .28, -(H - rh - 8)]]; };

// a narrow two-storey wooden house, a skirt roof between the floors
function loft(season) {
  const snow = season === 'winter', s = Spr(64, 100), W2 = ramp('#1c100a', '#2c1810', '#3e2416', '#52301c', '#6a3e24', '#844e2e');
  blocks(s, 6, 92, 52, 8);
  // ground floor: vertical planks, a door, a lattice window
  s.rect(8, 62, 48, 30, (x, y) => x % 4 === 0 ? W2[0] : lit(W2, 0, (y - 77) / 15, .15 + (hash(x >> 2, 3) - .5) * .2));
  s.rect(12, 70, 14, 22, W2[0]); s.rect(13, 71, 12, 21, (x, y) => (x === 18 || x === 19) ? W2[0] : lit(W2, 0, 0, .3)); s.px(17, 82, hexv('#c8a040')); s.px(20, 82, hexv('#c8a040'));
  s.rect(32, 70, 18, 12, W2[0]); s.rect(33, 71, 16, 10, (x, y) => ((x - 33) % 3 === 0 || (y - 71) % 3 === 0) ? W2[1] : hexv('#c8b48c'));
  for (const x of [8, 54]) s.rect(x, 60, 3, 32, (xx) => xx === x ? W2[4] : W2[1]);
  // skirt roof between the floors
  roof(s, 32, 50, 64, 50, 62, snow, ramp('#1a1210', '#2a1e18', '#3a2a22', '#4c382c', '#604836', '#7a5c44'));
  // upper floor: a wide lattice window under a red-brown beam
  s.rect(10, 30, 44, 22, (x, y) => x % 4 === 0 ? W2[0] : lit(W2, 0, (y - 41) / 11, .1));
  s.rect(16, 34, 32, 14, W2[0]); s.rect(17, 35, 30, 12, (x, y) => ((x - 17) % 3 === 0 || (y - 35) % 3 === 0) ? W2[1] : (x < 32 ? hexv('#d0bc94') : hexv('#b8a47c')));
  s.rect(10, 29, 44, 2, RED[1]);
  roof(s, 32, 4, 31, 34, 60, snow, ramp('#1a1210', '#2a1e18', '#3a2a22', '#4c382c', '#604836', '#7a5c44'));
  return s.done();
}
// a book stall: shelves of books under a plank awning, open books on the counter
function stall(season) {
  const snow = season === 'winter', s = Spr(54, 44), BK = ['#8a2a22', '#2a4a7a', '#3a6a3a', '#a8843a', '#5a3a6a', '#c8b88a'];
  for (const x of [3, 49]) s.rect(x, 6, 2, 38, DARKW[1]);
  s.poly([[0, 8], [54, 8], [52, 2], [2, 2]], (nx, ny, x, y) => x % 5 === 0 ? DARKW[1] : lit(DARKW, 0, ny, .25)); s.rect(0, 8, 54, 2, DARKW[0]);
  if (snow) s.rect(2, 1, 50, 2, hexv('#ffffff'));
  s.rect(4, 12, 46, 30, DARKW[1]);
  for (const y of [13, 22]) { for (let x = 6; x < 48;) { const w = 2 + (hash(x, y) > .6 ? 1 : 0), h = 6 + Math.round(hash(x, y + 1) * 2), c = hexv(BK[Math.floor(hash(x, y + 2) * 6)]); s.rect(x, y + 8 - h, w, h, (xx) => xx === x ? mixv(c, [255, 255, 255], .25) : c); x += w + (hash(x, y + 3) > .85 ? 2 : 0); } s.rect(5, y + 8, 44, 1, DARKW[3]); }
  s.rect(2, 32, 50, 3, DARKW[4]); s.rect(2, 35, 50, 8, (x, y) => x % 6 === 0 ? DARKW[0] : DARKW[2]);
  for (const x of [8, 22, 36]) { s.rect(x, 29, 10, 3, hexv('#efe4c8')); s.rect(x + 5, 29, 1, 3, hexv('#a89878')); for (let k = 1; k < 9; k += 2) s.px(x + k, 30, hexv('#7a6a50')); }
  return s.done();
}
// a street lantern hanging from a post's arm; light at (13, 17) from the sprite's top left
function hangLamp(season) {
  const s = Spr(18, 44);
  s.rect(2, 4, 3, 40, (x) => x === 2 ? DARKW[4] : DARKW[1]); s.rect(1, 41, 5, 3, BLOCK[2]);
  s.rect(2, 4, 14, 2, DARKW[2]); s.line(4, 11, 10, 6, DARKW[1]);
  s.px(13, 7, DARKW[0]); s.px(13, 8, DARKW[0]);
  s.rect(10, 9, 7, 2, hexv('#b08a30'));
  s.ell(13.5, 16, 4.6, 5.8, (nx, ny, x) => Math.abs(x - 13) === 2 ? hexv('#8a1c14') : nx < -.3 ? hexv('#f06a44') : nx > .5 ? hexv('#a02418') : hexv('#d23c26'));
  s.rect(10, 21, 7, 2, hexv('#b08a30')); s.px(13, 23, hexv('#d8b040')); s.rect(13, 24, 1, 3, hexv('#c02a20'));
  if (season === 'winter') s.rect(2, 3, 14, 1, hexv('#ffffff'));
  return s.done();
}
// a herb field: a raised soil rim, furrows, plants by stage (0 shoots, 1 leafy, 2 flowering and ripe)
function field(season, stage) {
  const s = Spr(80, 52), snow = season === 'winter', SO = ramp('#24140c', '#34200f', '#4a2e18', '#603c20', '#7a4e2a');
  s.rect(0, 0, 80, 52, (x, y) => { const e = Math.min(x, 79 - x, y, 51 - y); if (e < 3) return SO[clamp(3 + (e === 0 ? -1 : 0) + Math.round(hash(x, y) - .3), 1, 4)]; const r = (y - 3) % 8; return r < 3 ? SO[1] : r < 5 ? SO[3] : SO[2]; });
  for (let k = 0; k < 18; k++) s.px(hash(k, 1) * 80, hash(k, 2) > .5 ? 1 : 50, BLOCK[3]);
  if (snow) { s.rect(2, 2, 76, 48, (x, y) => ((y - 3) % 8 < 3) ? hexv('#c8d2dc') : hexv('#eef3f7')); return s.done(); }
  const L = ramp('#1e3a18', '#2e5a22', '#46802e', '#68a83e', '#96cc5c');
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) {
    const x = 6 + c * 9.5 + (r % 2) * 3, y = 7 + r * 8;
    if (stage === 0) { s.px(x, y, L[3]); s.px(x - 1, y - 1, L[4]); s.px(x + 1, y - 1, L[3]); continue; }
    const rr = stage === 1 ? 2.4 : 3.6;
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + r, lx = x + Math.cos(a) * rr * .6, ly = y - 1 + Math.sin(a) * rr * .4; s.ell(lx, ly, rr * .55, rr * .4, (nx, ny) => lit(L, nx, ny, .05)); }
    s.ell(x, y - 1.5, rr * .5, rr * .4, L[4]);
    if (stage === 2) for (let k = 0; k < 3; k++) { const fx = x - 2 + k * 2, fy = y - 4 - (k % 2); s.px(fx, fy, hexv('#f8f4e8')); s.px(fx + 1, fy, hexv('#e8e0c8')); s.px(fx, fy - 1, hexv('#ffffff')); }
  }
  return s.done();
}

// ---- the cave ----
function caveMouth(season) {
  const s = Spr(52, 40), R = ramp('#16141a', '#24222a', '#36323a', '#4a4650', '#625c66', '#7c7682');
  s.ell(26, 26, 25, 18, (nx, ny, x, y) => lit(R, nx, ny, (hash(x >> 2, y >> 2) - .5) * .4 + .1));
  s.ell(26, 30, 15, 13, (nx, ny) => ny > .7 ? hexv('#0e0c10') : mixv(hexv('#06050a'), hexv('#1a1620'), Math.max(0, ny) * .6));
  s.rect(11, 38, 30, 2, hexv('#0a080c'));
  for (const [x, y] of [[8, 34], [44, 33], [14, 18], [38, 16]]) s.ell(x, y, 4, 3, (nx, ny) => lit(R, nx, ny, .15));
  for (let k = 0; k < 5; k++) { const x = 15 + k * 5.5; s.poly([[x - 1.5, 17 + (k % 2)], [x + 1.5, 17 + (k % 2)], [x, 22 + (k % 3)]], R[3]); }
  if (season === 'winter') s.ell(26, 9, 18, 3, hexv('#f4f8fc')); else for (let k = 0; k < 9; k++) s.px(6 + k * 5, 8 + Math.abs(4 - k), SEASON[season].tuft[2]);
  return s.done();
}
function crystal(n = 3, tint = 0) {
  const s = Spr(22, 26), C = tint ? ramp('#2a1a5a', '#4a34a0', '#7a64e0', '#b4a4ff', '#ecE6ff') : ramp('#0e3a44', '#147a7a', '#2ab8b0', '#7aeedc', '#e0fff8');
  const shard = (x, h, lean, w) => s.poly([[x - w, 25], [x - w + lean, 25 - h * .8], [x + lean, 25 - h], [x + w + lean, 25 - h * .8], [x + w, 25]], (nx, ny) => nx < -.2 ? C[3] : nx < .3 ? C[2] : C[1]);
  shard(11, 20, 0, 3); if (n > 1) shard(5, 12, -3, 2.5); if (n > 2) shard(17, 14, 3, 2.5); if (n > 3) shard(14, 9, 1, 2);
  s.line(10, 24, 11, 7, C[4]); s.ell(11, 25, 9, 1.5, ramp('#24222a')[0]);
  return s.done();
}
function mushroom() {
  const s = Spr(18, 14), C = ramp('#1a2a6a', '#2a4ab0', '#4a7ae8', '#9ac0ff');
  for (const [x, h, r] of [[6, 7, 4], [12, 5, 3], [3, 4, 2]]) { s.rect(x, 13 - h, 1, h, hexv('#c8d0e0')); s.ell(x, 13 - h, r, r * .6, (nx, ny) => ny < -.2 ? C[3] : lit(C, nx, ny)); s.px(x - 1, 13 - h - 1, hexv('#e8f0ff')); }
  return s.done();
}
function stalagmite(seed) { SEED = seed * 7 + 3; const s = Spr(14, 24), R = ramp('#1c1a22', '#2c2a34', '#3e3a46', '#545060', '#6e6a7a'); const h = 14 + rnd() * 9; s.poly([[1, 23], [5, 23 - h * .6], [7, 23 - h], [9, 23 - h * .55], [13, 23]], (nx, ny) => lit(R, nx, ny, .1)); s.ell(7, 23, 6, 1.4, R[0]); return s.done(); }
function bones() { const s = Spr(20, 10), C = ramp('#8a8070', '#c8c0b0', '#ece6d8'); s.ell(6, 5, 4, 3.5, (nx, ny) => lit(C, nx, ny)); s.px(4, 5, hexv('#2a2420')); s.px(7, 5, hexv('#2a2420')); s.line(10, 8, 18, 4, C[1]); s.px(18, 3, C[2]); s.px(19, 4, C[2]); s.line(12, 3, 16, 8, C[0]); return s.done(); }

// ---- icons for framed slots (20 x 20) ----
function icon2(kind) {
  const s = Spr(20, 20);
  if (kind === 'chest') { const W = ramp('#3a200e', '#5a3418', '#7c4a22', '#9c6430'), G = ramp('#6a5214', '#b08a24', '#e8c040'); s.rect(2, 9, 16, 9, (x, y) => (x === 2 || x === 17 || y === 17) ? W[0] : (y === 9 ? W[3] : W[2])); s.ell(10, 9, 8, 4.5, (nx, ny) => ny > 0 ? null : lit(W, nx, ny, .1)); s.rect(2, 9, 16, 2, G[1]); for (const x of [5, 14]) s.rect(x, 5, 2, 13, G[1]); s.rect(8, 9, 4, 5, G[2]); s.px(10, 12, W[0]); s.rect(4, 15, 12, 1, hexv('#2a8a3a')); }
  if (kind === 'talisman') { const P = ramp('#a85a1a', '#d8862a', '#f0aa40', '#ffd070'); s.poly([[4, 2], [15, 3], [16, 17], [5, 18]], (nx, ny) => lit(P, nx, ny, .1)); for (let k = 0; k < 14; k++) { const a = k * .55, r = 1 + k * .32; s.px(10 + Math.cos(a) * r, 10 + Math.sin(a) * r, hexv('#c02a1a')); } s.line(7, 4, 13, 4, hexv('#c02a1a')); s.line(8, 16, 13, 16, hexv('#c02a1a')); }
  if (kind === 'crystal') { const H = ['#a8f0ff', '#d8b0ff', '#ffd0f0', '#b0ffd0', '#fff0a0']; s.poly([[10, 1], [16, 7], [14, 18], [6, 18], [4, 7]], (nx, ny, x, y) => mixv(hexv(H[Math.floor((x + y) / 4) % 5]), nx < -.2 ? [255, 255, 255] : nx > .4 ? [60, 60, 140] : [180, 180, 230], .4)); s.line(10, 2, 10, 17, hexv('#ffffff')); s.line(5, 7, 15, 7, hexv('#e8f0ff')); }
  if (kind === 'iceshard') { const C = ramp('#1a4a8a', '#3a7ac8', '#6ab4ee', '#b8ecff', '#ffffff'); s.poly([[3, 18], [8, 9], [16, 1], [13, 10], [6, 18]], (nx, ny) => nx < -.1 ? C[3] : C[2]); s.poly([[7, 18], [11, 11], [17, 6], [14, 13], [10, 18]], (nx) => nx < 0 ? C[2] : C[1]); s.line(5, 16, 15, 3, C[4]); }
  if (kind.startsWith('pill')) { const C = { pill_g: ramp('#1a5a2a', '#3aa04a', '#8ae07a', '#e0ffd0'), pill_b: ramp('#1a3a8a', '#3a6ad0', '#7aaaff', '#d8e8ff'), pill_r: ramp('#6a1010', '#b02a20', '#f06a40', '#ffd0a0') }[kind]; s.ell(10, 11, 6.5, 6.5, (nx, ny) => lit(C, nx, ny, .05)); s.ell(7.5, 8, 2, 1.5, C[3]); for (let k = 0; k < 6; k++) s.px(10 + Math.cos(k * 1.05) * 8.5, 11 + Math.sin(k * 1.05) * 8.5, mixv(C[2], [255, 255, 255], .3)); }
  if (kind === 'core') { const C = ramp('#5a1a0a', '#a8401a', '#f08a2a', '#ffd070', '#fff4c8'); s.ell(10, 10, 7, 7, (nx, ny) => Math.hypot(nx, ny) > .85 ? C[1] : lit(C, nx, ny, .15)); s.line(6, 13, 13, 6, C[4]); }
  if (kind === 'jade') { const C = ramp('#7a8a80', '#a8bcb0', '#d0e0d6', '#eef8f2', '#ffffff'); s.ell(10, 11, 7.5, 6.5, (nx, ny, x, y) => hash(x, y) > .85 ? C[1] : lit(C, nx, ny, .05)); s.ell(7, 8, 2, 1.4, C[4]); s.line(9, 13, 13, 11, C[1]); }
  return s.done();
}
// ---- special weapons (32 x 32), drawn along a diagonal from bottom left to top right ----
// fn(u, v) gives the colour at u along the axis (0 = butt) and v across it, or null
function diag(s, x0, y0, ang, fn) { const c = Math.cos(ang), sn = Math.sin(ang); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const dx = x + .5 - x0, dy = y + .5 - y0, u = dx * c + dy * sn, v = -dx * sn + dy * c, col = fn(u, v); if (col) s.px(x, y, col); } }
// vert draws it standing tip up (for floating beside the hero), 30 x 50
// plain straight swords, one shape in many metals: [blade ramp, guard ramp, pommel, grip dark, grip light]
const SWORD_PAL = {
  thietkiem: [['#3a4048', '#68707a', '#9aa2ac', '#c8ced6', '#eef2f6'], ['#68707a', '#9aa2ac', '#c8ced6'], '#8a6a3a', '#3a2418', '#5a3a24'],
  detukiem: [['#3a4450', '#6a7a8a', '#a0b0c0', '#d0dce6', '#f4f8fc'], ['#6a5418', '#a88a2a', '#e0c050'], '#a88a2a', '#1a2a4a', '#2a4070'],
  thanhcuong: [['#0c2a14', '#1e5a2a', '#3a9a48', '#7ad070', '#e0ffd8'], ['#4a5a4a', '#7a8a7a', '#b0c0b0'], '#3a9a48', '#10241a', '#1e4028'],
  xichdong: [['#0a1a3a', '#1a3a7a', '#3a6ad0', '#7aaaff', '#e8f0ff'], ['#3a4a6a', '#6a7a9a', '#a0b0d0'], '#3a6ad0', '#0a1430', '#16244a'],
  huyenthiet: [['#1a0a2e', '#3e1a6a', '#6a3aa8', '#a87ae0', '#f4e8ff'], ['#3a2a5a', '#5a4488', '#9a80d0'], '#a87ae0', '#100a1a', '#1e1430'],
};
function weapon(kind, vert = false) {
  const s = vert ? Spr(30, 50) : Spr(34, 34), A = -Math.PI / 4;
  const diag0 = diag; const diagW = (S2, x0, y0, ang, fn) => vert ? diag0(S2, 15, 48, ang - Math.PI / 4, fn) : diag0(S2, x0, y0, ang, fn);
  if (kind === 'hanying') { const C = ramp('#1a4a5a', '#2a7a8a', '#56b4c0', '#a0e6ec', '#e8ffff'), M = ramp('#4a5a68', '#8a9aa8', '#c8d4dc');
    diagW(s, 4, 30, A, (u, v) => { const a = Math.abs(v);
      if (u < 2.4) return Math.hypot(u - 1.2, v) < 1.8 ? (v < 0 ? C[4] : C[2]) : null;
      if (u < 9) return a < 1.3 ? (((u * 2) | 0) % 2 ? hexv('#1c2a34') : hexv('#3a5060')) : null;
      if (u < 11.5) { const wing = 5.5 - (u - 9) * .4 + (a > 4 ? -1 : 0); return a < wing ? (v < 0 ? M[2] : a > 3.5 ? M[0] : M[1]) : null; }
      const hw = u > 38 ? 0 : u > 33 ? 2.4 * (38 - u) / 5 : 2.4 - (u - 11.5) * .01; if (a > hw) return null;
      return a < .5 ? C[4] : v < 0 ? C[3] : a > hw - .8 ? C[1] : C[2]; });
    if (!vert) for (const [x, y] of [[9, 20], [14, 25], [7, 23]]) s.px(x, y, hexv('#e0ffff')); }
  if (kind === 'xichdiem') { const C = ramp('#4a0c08', '#8a1c10', '#c83a18', '#f07a2a', '#ffc860', '#fff0c0'), G = ramp('#6a4a14', '#b08a2a', '#e8c450');
    diagW(s, 5, 29, A, (u, v) => { if (u < 8) return Math.abs(v) < 1.3 ? (((u * 2) | 0) % 2 ? hexv('#3a0e0a') : hexv('#6a1a12')) : null;
      if (u < 10.5) return Math.abs(v) < 4 ? (v < -1 ? G[2] : G[1]) : null;
      const back = -.5 - (u - 10) * (u - 10) * .006, edge = back + 3.6 - (u > 30 ? (u - 30) * .55 : 0); if (v < back - 3.6 + 3.6 || v > edge) return null;
      const t = (v - back) / (edge - back); return t > .82 ? C[5] : t > .6 ? C[4] : t > .3 ? C[3] : C[2]; });
    if (!vert) for (let k = 0; k < 6; k++) s.px(14 + k * 3, 18 - k * 3 - (k % 2) * 2, hexv(k % 2 ? '#ffb040' : '#ff6a2a')); }
  if (kind === 'loivan') { const C = ramp('#2a1a4a', '#4a2e80', '#7a5ac0', '#b8a4f0', '#f0eaff');
    diagW(s, 2, 32, A, (u, v) => { const a = Math.abs(v);
      if (u < 30) { if (a < .9) return (u | 0) % 7 === 0 ? hexv('#d8b040') : v < 0 ? hexv('#5a3a6a') : hexv('#3a2448'); if (u > 27 && u < 30 && a < 2.8 && (((u + v) * 2) | 0) % 2) return hexv('#c02a2a'); return null; }
      if (u < 31.5) return a < 2.2 ? hexv('#d8b040') : null;
      const hw = u < 36 ? (u - 31.5) * .7 + .8 : (44 - u) * .48; if (a > hw || u > 44) return null;
      return a < .6 ? C[4] : v < 0 ? C[3] : C[2]; });
    if (!vert) { s.line(23, 10, 25, 9, hexv('#ffffff')); s.line(25, 9, 24, 7, hexv('#ffffff')); s.line(24, 7, 27, 5, hexv('#ffffff')); } }
  if (kind === 'phongvu') { const F = ramp('#2a5a3a', '#4a8a5a', '#8ac89a', '#d8f0e0', '#ffffff');
    for (let k = 0; k < 9; k++) { const a = -1.75 + k * .2; diagW(s, 7, 27, a, (u, v) => { if (u < 3 || u > 24) return null; const hw = u < 14 ? (u - 3) * .12 + .3 : 1.6 + (u - 14) * .05; if (Math.abs(v) > hw) return null; return u > 20 ? F[1] : Math.abs(v) < .4 ? hexv('#7a5a3a') : v < 0 ? F[4] : F[3]; }); }
    if (!vert) { s.ell(7, 27, 2.4, 2.4, hexv('#d8b040')); s.line(7, 29, 6, 32, hexv('#c02a2a')); s.ell(6, 32, 1.4, 1.4, hexv('#3aa86a')); } }
  if (SWORD_PAL[kind]) { const [bl, gd, gp, h0, h1] = SWORD_PAL[kind], C = ramp(...bl), G = ramp(...gd);
    diagW(s, 5, 29, A, (u, v) => { const a = Math.abs(v); if (u < 2) return Math.hypot(u - 1, v) < 1.5 ? hexv(gp) : null; if (u < 8.5) return a < 1.2 ? (((u * 2) | 0) % 2 ? hexv(h0) : hexv(h1)) : null;
      if (u < 10.5) return a < 4 ? (v < 0 ? G[2] : G[0]) : null; const hw = u > 31 ? (35 - u) * .5 : 2; if (a > hw || u > 35) return null; return a < .5 ? C[4] : v < 0 ? C[3] : C[2]; }); }
  if (kind === 'huyetvan') { const C = ramp('#2a0406', '#5a0a0e', '#9a1418', '#d8282a', '#ff6a5a', '#ffd0c8'), G = ramp('#3a0a0a', '#6a1414', '#9a2020');
    diagW(s, 4, 30, A, (u, v) => { const a = Math.abs(v);
      if (u < 2.6) return Math.hypot(u - 1.3, v) < 2 ? (v < 0 ? C[4] : C[2]) : null;
      if (u < 9) return a < 1.3 ? (((u * 2) | 0) % 2 ? hexv('#1a0606') : hexv('#3a0c0c')) : null;
      if (u < 12) { const wing = 6.5 - (u - 9) * 1.2; return a < wing ? (a > wing - 1.2 ? C[4] : v < 0 ? G[2] : G[1]) : null; }
      let hw = u > 33 ? (38 - u) * .6 : 3 - (u - 12) * .02; if ((u | 0) % 5 < 2 && v > 0 && u < 34) hw -= 1.1; if (u > 38) return null;
      if (a > hw + 1.3) return null; if (a > hw) return ((u * 3 + v * 5) | 0) % 3 ? null : hexv('#ff3030');
      return a < .55 ? C[0] : v < 0 ? (a > hw - .8 ? C[5] : C[4]) : (a > hw - .8 ? C[2] : C[3]); }); }
  if (kind === 'bachngoc') { const C = ramp('#7a8a84', '#a8bcb4', '#d0e2da', '#eef8f4', '#ffffff'), G = ramp('#6a4a14', '#b08a2a', '#e8c450', '#fff0a0');
    diagW(s, 5, 29, A, (u, v) => { const a = Math.abs(v);
      if (u < 2.6) return Math.hypot(u - 1.3, v) < 2 ? (v < 0 ? G[3] : G[1]) : null;
      if (u < 9) return a < 1.4 ? (((u * 2) | 0) % 2 ? G[1] : hexv('#f4ecd8')) : null;
      if (u < 12.5) return a < 6.8 - (u - 9) * .6 ? (v < 0 ? G[3] : a > 5 ? G[0] : G[2]) : null;
      const hw = u > 38 ? (43 - u) * .85 : 4.2; if (a > hw || u > 43) return null;
      return a < .6 ? G[3] : v < 0 ? (a > hw - 1 ? C[4] : C[3]) : (a > hw - 1 ? C[1] : C[2]); }); }
  if (kind === 'quydau') { const B = ramp('#8a8070', '#c8c0aa', '#ece6d4', '#ffffff'), F = ramp('#1a6a2a', '#3ac04a', '#9aff7a', '#e0ffd0');
    diagW(s, 3, 31, A, (u, v) => { const a = Math.abs(v);
      if (u < 31) { if (a < 1.1) return (u | 0) % 8 === 0 ? B[2] : v < 0 ? hexv('#4a3a5a') : hexv('#2a2034'); return null; }
      for (const [cu, cv, r] of [[34.5, -3.6, 3.4], [34.5, 3.6, 3.4], [39.5, 0, 3.8]]) { const d = Math.hypot(u - cu, v - cv); if (d < r) { if (Math.hypot(u - cu - .6, v - cv - 1.2) < .9 || Math.hypot(u - cu - .6, v - cv + 1.2) < .9) return hexv('#0e1a10'); return d > r - .8 ? B[0] : v - cv < 0 ? B[3] : B[2]; } }
      if (u > 31 && u < 46 && a < 7 && ((u * 7 + v * 3) | 0) % 4 === 0) return F[((u + v) | 0) % 3 + 1];
      return null; }); }

  return s.done();
}

// ---- small scenes after the reference: barrels and sealed wine jars, a cellar door in a mound, a hand cart,
// a haystack, a signpost, a campfire ring, a sparrow ----
function jars(season) {
  const s = Spr(46, 34), CL = ramp('#4a2414', '#6e3a20', '#92502c', '#b06a3a', '#c8844c'), CLOTH = ramp('#6a1010', '#9a1c18', '#c83a2a');
  const barrel = (x, y) => { s.ell(x, y, 5.5, 7, (nx, ny, X) => X % 3 === 0 ? WOOD[1] : lit(WOOD, nx, 0, .1)); for (const yy of [y - 4, y + 4]) s.rect(x - 5, yy, 11, 1, STONE[1]); s.ell(x, y - 6, 4.5, 1.6, season === 'winter' ? hexv('#f4f8fc') : WOOD[3]); };
  const jar = (x, y, r) => { s.ell(x, y, r, r * 1.05, (nx, ny) => lit(CL, nx, ny, .05)); s.rect(x - r * .45, y - r - 2, r * .9 + 1, 3, CL[1]); s.ell(x, y - r - 2.5, r * .7, 2, (nx, ny) => ny < 0 ? CLOTH[2] : CLOTH[1]); s.rect(x - r * .5, y - r - 1, r + 1, 1, hexv('#d8b040')); s.px(x - r * .3, y - r * .3, CL[4]); };
  barrel(7, 25); barrel(18, 26); jar(30, 27, 5.5); jar(40, 28, 4.6); jar(24, 15, 4.4); jar(35, 17, 4.2); barrel(13, 13);
  return s.done();
}
function cellar(season) {
  const s = Spr(54, 40), R = ramp('#3a3226', '#52483a', '#6c604c', '#867a62', '#a09478'), snow = season === 'winter';
  s.ell(27, 30, 27, 18, (nx, ny, x, y) => { if (ny < -.45) return snow ? hexv(hash(x, y) > .3 ? '#f4f8fc' : '#d8e2ec') : SEASON[season].grass[clamp(Math.round(2.4 - ny * 2 + (hash(x, y) - .5)), 0, 4)]; const bx = Math.floor((x + (Math.floor(y / 5) % 2) * 3) / 7); return (y % 5 === 0 || (x + (Math.floor(y / 5) % 2) * 3) % 7 === 0) ? R[0] : R[clamp(2 + Math.round((hash(bx, Math.floor(y / 5)) - .5) * 2 - ny), 1, 4)]; });
  s.ell(27, 32, 10, 12, (nx, ny) => ny > .9 ? null : (Math.abs(nx) > .82 ? R[4] : null));
  s.ell(27, 33, 8.5, 11, (nx, ny, x) => (x - 19) % 4 === 0 ? DARKW[0] : lit(DARKW, nx, ny, .15));
  s.rect(19, 30, 17, 2, hexv('#2a2420')); s.rect(19, 36, 17, 2, hexv('#2a2420')); s.px(31, 33, hexv('#c8a040')); s.px(31, 34, hexv('#c8a040'));
  s.rect(17, 40 - 1, 21, 1, R[0]);
  return s.done();
}
function cart(season) {
  const s = Spr(44, 28);
  s.rect(4, 8, 28, 10, (x, y) => y === 8 ? WOOD[4] : x % 6 === 0 ? WOOD[1] : WOOD[2]); s.rect(4, 17, 28, 2, WOOD[0]);
  s.line(31, 14, 43, 18, WOOD[1]); s.line(31, 15, 43, 19, WOOD[2]);
  for (const x of [8, 26]) { s.ell(x, 20, 6, 6, (nx, ny) => Math.hypot(nx, ny) > .72 ? WOOD[1] : null); for (let k = 0; k < 4; k++) s.line(x, 20, x + Math.cos(k * .79) * 5, 20 + Math.sin(k * .79) * 5, WOOD[3]); s.ell(x, 20, 1.4, 1.4, STONE[2]); }
  for (let k = 0; k < 4; k++) s.ell(9 + k * 6, 6, 3.4, 3, (nx, ny) => season === 'winter' ? hexv('#f4f8fc') : lit(ramp('#6a5a20', '#9a8a30', '#c8b448', '#e8d870'), nx, ny));
  return s.done();
}
function haystack(season) {
  const s = Spr(30, 28), C = ramp('#6a5420', '#9a7c34', '#c4a04a', '#e0c068', '#f0dc98');
  s.poly([[2, 27], [5, 12], [11, 4], [19, 4], [25, 12], [28, 27]], (nx, ny, x, y) => { const c = lit(C, nx, ny, .05); return (x * 3 + y) % 5 === 0 ? C[1] : hash(x, y) > .85 ? C[4] : c; });
  s.rect(4, 19, 22, 1, C[0]); s.line(14, 0, 16, 5, WOOD[2]);
  if (season === 'winter') s.ell(15, 7, 9, 4, hexv('#f4f8fc'));
  return s.done();
}
function signpost() {
  const s = Spr(30, 36);
  s.rect(13, 6, 3, 30, (x) => x === 13 ? WOOD[4] : WOOD[1]);
  s.poly([[2, 6], [24, 6], [28, 9], [24, 12], [2, 12]], (nx, ny, x, y) => y === 6 ? WOOD[4] : WOOD[3]); s.poly([[28, 15], [6, 15], [2, 18], [6, 21], [28, 21]], (nx, ny, x, y) => y === 15 ? WOOD[4] : WOOD[2]);
  for (let k = 0; k < 4; k++) { s.rect(6 + k * 4, 8, 2, 2, WOOD[0]); s.rect(11 + k * 4, 17, 2, 2, WOOD[0]); }
  s.rect(10, 34, 9, 2, STONE[1]);
  return s.done();
}
function firering() {
  const s = Spr(36, 22);
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; s.ell(18 + Math.cos(a) * 12, 13 + Math.sin(a) * 6, 3, 2.4, (nx, ny) => lit(STONE, nx, ny, .1)); }
  s.ell(18, 13, 8, 3.6, hexv('#1a1410'));
  for (const [x0, y0, x1, y1] of [[12, 15, 24, 10], [12, 10, 24, 15]]) { s.line(x0, y0, x1, y1, WOOD[1]); s.line(x0, y0 - 1, x1, y1 - 1, WOOD[3]); }
  return s.done();
}
function logSeat() { const s = Spr(28, 12); s.ell(14, 7, 13, 4, (nx, ny) => lit(WOOD, nx, ny, .1)); s.ell(2, 7, 2, 4, hexv('#c8a06a')); s.ell(2, 7, 1, 2, WOOD[2]); return s.done(); }
// a sparrow: frames 0-1 peck, 2-3 fly
function sparrow(f) {
  const s = Spr(12, 10), B = ramp('#3a2818', '#6a4a2a', '#9a7040', '#c8a070');
  if (f < 2) { s.ell(5, 6, 3.5, 2.6, (nx, ny) => ny > .3 ? hexv('#e8dcc0') : lit(B, nx, ny)); s.ell(8, 4 + f * 2, 2, 1.8, B[2]); s.px(10, 4 + f * 2, hexv('#e0a030')); s.px(8, 4 + f * 2, hexv('#101010')); s.line(1, 5, 0, 4, B[0]); s.px(5, 9, B[0]); s.px(6, 9, B[0]); }
  else { s.ell(6, 6, 3, 2, (nx, ny) => lit(B, nx, ny)); s.ell(9, 5, 1.8, 1.6, B[2]); s.px(11, 5, hexv('#e0a030')); const w = f === 2 ? -4 : 2; s.poly([[4, 5], [6, 5 + w], [8, 5]], B[1]); }
  return s.done();
}

// an old stele carved with the Qi Guiding Art, faintly glowing; the herb nodes where Linh Chi grows
function stele() { const s = Spr(26, 40), R = ramp('#2a2a32', '#3e3e4a', '#56566a', '#727288', '#9494aa'); s.ell(13, 38, 12, 2.4, R[0]); s.poly([[3, 38], [4, 8], [8, 3], [18, 3], [22, 8], [23, 38]], (nx, ny, x, y) => hash(x, y) > .9 ? R[0] : lit(R, nx, ny, .1)); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) s.rect(7 + c * 5, 10 + r * 4, 3, 2, hexv(r % 2 ? '#7ae8d8' : '#a8fff0')); s.rect(5, 36, 16, 2, R[1]); return s.done(); }
function herbNode(ripe) { const s = Spr(18, 14), C = ramp('#5a2a1a', '#9a4a2a', '#d0703a', '#f0a060'); for (let k = 0; k < 5; k++) s.line(3 + k * 3, 13, 4 + k * 3 - 2, 6 + hash(k, 2) * 3, SEASON.summer.tuft[k % 3]); if (ripe) for (const [x, y, r] of [[6, 8, 3.2], [12, 9, 2.6]]) { s.rect(x, y, 1, 4, hexv('#e8d8b8')); s.ell(x, y, r, r * .6, (nx, ny) => ny < -.2 ? C[3] : lit(C, nx, ny)); s.px(x - 1, y - 1, hexv('#fff0d0')); } return s.done(); }

// a village house after the reference: stone footing, plank walls, two lamp-lit lattice windows, a door, a blue-grey hip roof
function cottage(season, w = 100, R = SLATEB) {
  const snow = season === 'winter', H = 100, s = Spr(w + 16, H), cx = (w + 16) / 2, x0 = 8 + 6, x1 = w + 16 - 14, yW = 50, yB = 90;
  blocks(s, x0 - 3, yB, x1 - x0 + 6, 9, BLOCK); s.rect(x0 - 3, yB, x1 - x0 + 6, 2, BLOCK[5]);
  s.rect(x0, yW, x1 - x0, yB - yW, (x, y) => (x - x0) % 6 === 0 ? DARKW[1] : lit(DARKW, 0, (y - yW - 20) / 20, .32 + (hash(Math.floor((x - x0) / 6), 4) - .5) * .12));
  for (const x of [x0, Math.round(cx) - 1, x1 - 3]) s.rect(x, yW - 2, 3, yB - yW + 2, (xx) => xx === x ? DARKW[5] : DARKW[2]);
  s.rect(x0, yW, x1 - x0, 2, DARKW[0]);
  const win = (wx) => { s.rect(wx - 1, yW + 9, 18, 16, DARKW[0]); s.rect(wx, yW + 10, 16, 14, (x, y) => ((x - wx) % 4 === 0 || (y - yW - 10) % 4 === 0) ? DARKW[2] : (y < yW + 14 ? LITWIN[3] : LITWIN[2])); s.rect(wx - 2, yW + 24, 20, 2, DARKW[4]); };
  win(x0 + 8); win(x1 - 24);
  const dx = Math.round(cx) - 8; s.rect(dx - 1, yW + 12, 18, yB - yW - 12, DARKW[0]); s.rect(dx, yW + 13, 16, yB - yW - 13, (x, y) => x === dx + 7 || x === dx + 8 ? DARKW[0] : lit(DARKW, 0, 0, .18)); s.px(dx + 6, yW + 28, hexv('#d8b040')); s.px(dx + 9, yW + 28, hexv('#d8b040'));
  s.rect(dx - 3, yW + 9, 22, 3, RED[2]); s.rect(dx + 5, yW + 4, 6, 4, (x, y) => y === yW + 4 ? hexv('#d8b048') : hexv('#2a1a12'));
  s.rect(x0 - 2, yW + 2, x1 - x0 + 4, 3, (x, y) => mixv(s.get(x, y) || DARKW[0], [8, 6, 6], .5));
  roof(s, cx, 6, yW + 4, w * .5, w + 14, snow, R);
  return s.done();
}
const COTTAGE_WIN = (w) => [[-(w / 2 - 22), -33], [w / 2 - 22, -33]]; // measured off the cottage drawing's lit panes

// a pond: an uneven shore of wet earth and moss with a few rounded stones, water that deepens to the middle,
// the far bank's shadow and soft sky streaks on the surface, lotus pads in a drift and a few flowers and buds (it blocks the way)
function pond(season, rx = 46, ry = 26, dark = false) {
  // after Ahn's reference: bright blue water darker in the deep and under the near bank, a net of light on it,
  // a rim of rounded grey stones, grass tufts round the outside, a few lotus pads
  const W = rx * 2 + 30, H = ry * 2 + 26, cx = W / 2, cy = H / 2, s = Spr(W, H), snow = season === 'winter';
  const seed = rx * 7 + ry, edge = a => 1 + .1 * Math.sin(3 * a + seed) + .07 * Math.sin(5 * a + seed * .7) + .04 * Math.sin(9 * a + 1);
  const WAT = dark ? ramp('#050c0c', '#0a1a18', '#10302c', '#1a4a42', '#2e6a5e', '#6aa896') : ramp('#123e7a', '#1a5aa8', '#2a7ed0', '#3e9ee8', '#6cc2f4', '#b8ecff'), ICE = ramp('#9ab8cc', '#bcd4e2', '#d8e8f0', '#f0f8fc'), GR = ramp('#2e5a1e', '#3e7a26', '#549a30', '#72b83c'), ST = ramp('#4a4c50', '#6c6e70', '#8e8e8a', '#b0aea6', '#d0cec4');
  const rOf = (x, y) => { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; return [Math.hypot(dx, dy) / edge(Math.atan2(dy, dx)), dx, dy]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [r, dx, dy] = rOf(x, y); if (r > 1.28) continue; let c;
    if (r > 1.12) { if (hash(x, y) < .55 + (r - 1.12) * -2) c = GR[hash(x >> 1, y) > .7 ? 3 : 2]; else continue; } // grass round the outside
    else if (r > .9) continue; // stones drawn below
    else { const deep = 1 - r, shade = dy < -.2 && r > .55 ? .35 : 0; c = WAT[Math.max(0, Math.min(5, Math.round(1 + deep * 2.6 + dx * .5 - shade * 4 + noise(x / 10, y / 7) * .5)))];
      const n = Math.abs(noise(x / 6 + seed, y / 4) - noise(x / 9, y / 6 + seed)); if (n < .035 && r < .82) c = WAT[5]; else if (n < .06 && r < .82) c = WAT[4]; // the net of light
      if (snow) c = ICE[Math.max(0, Math.min(3, Math.round(1 + deep * 2 + (n < .05 ? 1 : 0))))]; }
    s.px(x, y, c); }
  // the stone rim: rounded stones of a few sizes along the edge, lit from the top left
  for (let k = 0, n = Math.round((rx + ry) / 4.4); k < n; k++) { const a = k / n * 6.283 + hash(k, seed) * .2, e = edge(a), sx = cx + Math.cos(a) * rx * e * 1.01, sy = cy + Math.sin(a) * ry * e * 1.01, sr = 3.6 + hash(k, 3) * 3;
    s.ell(sx, sy, sr * 1.25, sr * .85, (nx, ny) => { let c = lit(ST, nx, ny); if (nx < -.2 && ny < -.2) c = ST[4]; if (snow && ny < -.1) c = ICE[3]; return c; }); }
  if (!snow && !dark) for (let k = 0; k < 3; k++) { const a = hash(k, seed + 1) * 6.283, d = .35 + hash(seed, k) * .3, lx = cx + Math.cos(a) * rx * d, ly = cy + Math.sin(a) * ry * d;
    s.ell(lx, ly, 4, 2.6, (nx, ny) => (nx > .3 && Math.abs(ny) < .25) ? null : lit(ramp('#1e5a24', '#2e7a30', '#46a040', '#6cc458'), nx, ny)); if (k === 0) { s.ell(lx + 1, ly - 2, 1.8, 1.6, () => hexv('#ffb8d8')); s.px(lx + 1, ly - 3, hexv('#ffffff')); } }
  return s.done();
}
// a pit in the ground with a ragged rim of earth and stones
function pit() { const s = Spr(64, 40); s.ell(32, 20, 30, 18, (nx, ny, x, y) => WSTN[clamp(Math.round(3 - nx - ny * 1.2 + (hash(x >> 2, y >> 2) - .5) * 1.6), 1, 5)]); s.ell(32, 21, 24, 13, (nx, ny) => ny < -.5 ? hexv('#3a2a1e') : ny < 0 ? hexv('#1e1610') : hexv('#0a0806')); return s.done(); }
function boulder(n = 0) { const s = Spr(30, 22); s.ell(15, 13, 13, 8.5, (nx, ny, x, y) => WSTN[clamp(Math.round(3.6 - nx * 1.2 - ny * 1.5 + (hash(x >> 2, y >> 2 + n) - .5) * .8), 1, 5)]); s.ell(9, 9, 4, 2, WSTN[5]); s.rect(4, 18, 22, 2, hexv('#3a6a30')); return s.done(); }
function logPile() { const s = Spr(34, 16); for (const [x, y] of [[8, 11], [18, 11], [13, 6]]) { s.rect(x - 7, y - 3, 16, 6, (xx, yy) => yy === y - 3 ? WOOD[4] : WOOD[2]); s.ell(x + 9, y, 3, 3, (nx, ny) => Math.hypot(nx, ny) > .7 ? WOOD[1] : hexv('#d0b080')); } return s.done(); }
// a wooden bridge: plank deck, side beams, posts and a top rail on both sides
function bridge(len, width = 30) {
  const s = Spr(len, width + 14), y0 = 8;
  s.rect(0, y0, len, width, (x, y) => x % 6 === 0 ? WOOD[0] : lit(WOOD, 0, (hash(Math.floor(x / 6), 5) - .5), .2));
  s.rect(0, y0 + width - 3, len, 3, WOOD[1]);
  for (const yr of [y0 - 6, y0 + width - 8]) { s.rect(0, yr, len, 3, (x, y) => y === yr ? WOOD[4] : WOOD[2]); for (let x = 2; x < len; x += 14) s.rect(x, yr, 3, 10, (xx) => xx === x ? WOOD[4] : WOOD[1]); }
  return s.done();
}
// cave dressing for the spider hole: a crystal cluster, a cobweb strung across a corner, a wall torch
function crystalArt(col) { const s = Spr(14, 20), C = ramp(...[.35, .6, .85, 1].map(k => '#' + hexv(col).map(v => Math.round(Math.min(255, v * k + (k === 1 ? 70 : 0))).toString(16).padStart(2, '0')).join('')));
  for (const [x, h, w] of [[4, 12, 2.6], [8, 18, 3.2], [11, 9, 2.2]]) s.poly([[x - w, 19], [x - w * .6, 19 - h * .75], [x, 19 - h], [x + w * .7, 19 - h * .7], [x + w, 19]], (nx, ny) => nx < -.25 ? C[3] : nx > .3 ? C[0] : ny < -.3 ? C[2] : C[1]);
  s.rect(1, 18, 12, 2, hexv('#2a2430')); return s.done(); }
function webArt() { const s = Spr(34, 28), Wt = hexv('#d8dce4'), Wd = hexv('#9aa0ac'), cx = 4, cy = 3;
  for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI / 2; s.line(cx, cy, cx + Math.cos(a) * 30, cy + Math.sin(a) * 24, k % 2 ? Wd : Wt); }
  for (const r of [8, 14, 20, 26]) for (let k = 0; k < 6; k++) { const a0 = k / 6 * Math.PI / 2, a1 = (k + 1) / 6 * Math.PI / 2; s.line(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r * .8, cx + Math.cos(a1) * r * .96, cy + Math.sin(a1) * r * .78, Wd); }
  s.ell(cx + 13, cy + 10, 2, 2.4, hexv('#1a1a1e')); return s.done(false); }
function torchArt() { const s = Spr(10, 30); s.rect(4, 12, 2, 18, (x) => hexv(x === 4 ? '#7a5230' : '#4a3018')); s.rect(3, 11, 4, 2, hexv('#2a2a2e'));
  s.poly([[2, 11], [3, 5], [5, 7], [6, 1], [8, 6], [8, 11]], (nx, ny) => ny > .3 ? hexv('#ff8a20') : Math.abs(nx) < .35 ? hexv('#fff0a0') : hexv('#ffc040')); return s.done(); }
