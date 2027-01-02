// After Ahn's second batch of references (own drawings): the sect gate in red lacquer under green tiles,
// the yin-yang teleport circle every map has, the lotus meditation terrace of the sect, an ornate dialogue frame,
// and new icons: manuals with a cover per element, spirit stones by grade, gems for the small stages, pills as orbs.
'use strict';
const LACQ = ramp('#3a0a08', '#6a1410', '#9a2418', '#c43a22', '#e06a40', '#f6a070'), TEAL = ramp('#0a2a2a', '#124440', '#1c6058', '#2a8072', '#48a890', '#88d4b8');
// the mountain gate, rebuilt: four red pillars on stone bases, a green-tiled roof over each bay, a gold plaque
gateArch = function (season) {
  const snow = season === 'winter', s = Spr(176, 128), cx = 88, G = ramp('#5a3a0a', '#a07a24', '#e0b440', '#fff0a0');
  for (const x of [18, 58, 118, 158]) { blocks(s, x - 8, 112, 16, 14, WSTONE); s.rect(x - 4, 38, 8, 76, (xx) => xx === x - 4 ? LACQ[4] : xx === x - 3 ? LACQ[3] : xx === x + 3 ? LACQ[1] : LACQ[2]); s.rect(x - 5, 106, 10, 3, G[1]); s.rect(x - 5, 40, 10, 2, G[2]); }
  s.rect(10, 42, 156, 6, (x, y) => y === 42 ? LACQ[4] : LACQ[2]); s.rect(46, 60, 84, 4, LACQ[1]);
  for (let x = 14; x < 162; x += 8) s.rect(x, 44, 4, 2, TEAL[3]);
  s.rect(60, 46, 56, 16, (x, y) => (x < 62 || x > 113 || y < 48 || y > 59) ? G[2] : hexv('#123a32'));
  const tc = document.createElement('canvas'); tc.width = 48; tc.height = 14; const tg = tc.getContext('2d'); tg.fillStyle = '#fff'; tg.font = '700 12px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC","SimSun",serif'; tg.textBaseline = 'middle'; tg.textAlign = 'center'; tg.fillText('恆嶽', 24, 7.5);
  const td = tg.getImageData(0, 0, 48, 14).data; let on = 0; for (let y = 0; y < 14; y++) for (let x = 0; x < 48; x++) if (td[(y * 48 + x) * 4 + 3] > 110) { s.px(64 + x, 47 + y, hexv('#f6d878')); on++; }
  if (on < 20) for (const x of [70, 94]) { s.rect(x, 50, 12, 2, G[3]); s.rect(x, 55, 12, 2, G[3]); }
  roof(s, cx, 4, 42, 76, 112, snow, TEAL);
  for (const sd of [-1, 1]) roof(s, cx + sd * 66, 22, 46, 28, 54, snow, TEAL);
  for (const x of [cx - 56, cx + 56]) { s.ell(x, 4, 2, 2, G[3]); }
  return s.done();
};
// the teleport circle: a ring of cut stone, eight trigram bars, a red and cream yin-yang in the middle
function portalArt(season) {
  const s = Spr(110, 62), cx = 55, cy = 31, snow = season === 'winter';
  for (let y = 0; y < 62; y++) for (let x = 0; x < 110; x++) {
    const dx = (x + .5 - cx) / 52, dy = (y + .5 - cy) / 29, r = Math.hypot(dx, dy); if (r > 1) continue;
    const a = Math.atan2(dy, dx); let c;
    if (r > .84) { const seg = ((a + Math.PI) / (Math.PI / 12)) | 0, j = Math.abs(((a + Math.PI) / (Math.PI / 12)) % 1 - .5) > .45; c = j ? WSTONE[1] : lit(WSTONE, dx * .4, dy * .6 - .2 + (seg % 2) * .1); if (r > .96) c = WSTONE[0]; }
    else if (r > .62) { const k = ((a + Math.PI) / (Math.PI / 4) + .5) | 0, u = ((a + Math.PI) / (Math.PI / 4) + .5) % 1; c = lit(WSTONE, 0, dy * .3, .1); if (Math.abs(u - .5) < .28 && (Math.abs(r - .69) < .025 || Math.abs(r - .75) < .025 || (Math.abs(r - .72) < .025 && (k + (u > .5 ? 1 : 0)) % 2))) c = hexv('#3a3028'); }
    else if (r > .58) c = hexv('#c8a040');
    else { const ex = dx / .58, ey = dy / .58, red = ex > 0 ? !(Math.hypot(ex, ey + .5) < .5) || Math.hypot(ex, ey - .5) < .5 : Math.hypot(ex, ey - .5) < .5;
      let rd = red; if (Math.hypot(ex, ey + .5) < .15) rd = true; if (Math.hypot(ex, ey - .5) < .15) rd = false; c = hexv(rd ? '#a8301e' : '#efe0c4'); if (rd && ey < -.2 && ex < 0) c = hexv('#c0442a'); }
    if (snow && r > .84 && hash(x, y) > .7) c = hexv('#eef4fa');
    s.px(x, y, c);
  }
  return s.done(false);
}
// the meditation terrace: a round platform of pale stone, a carved lotus in the middle, little pools at the front
function altarArt(season) {
  const s = Spr(140, 80), cx = 70, cy = 36, snow = season === 'winter', W = ramp('#7a7464', '#9c9684', '#bcb6a2', '#d8d2be', '#eeeada', '#ffffff');
  for (let y = 0; y < 80; y++) for (let x = 0; x < 140; x++) {
    const dx = (x + .5 - cx) / 64, dy = (y + .5 - cy) / 33, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    let c = null;
    if (r <= 1) {
      c = lit(W, dx * .3, dy * .4); if (r > .92) c = W[1]; else if (Math.abs(r - .8) < .02) c = W[0];
      const petal = Math.abs(Math.cos(a * 4)) * .3 + .38; if (r < petal + .03 && r > petal - .03) c = hexv('#6a6250'); else if (r < petal && r > .2) c = mixv(c, [255, 246, 220], .35); if (r < .16) c = hexv('#c8b07a'); if (Math.abs(r - .58) < .015) c = W[0];
      if (r < petal && r > .2 && (Math.cos(a * 8) > .9)) c = W[4];
    } else if (y > cy + 22 && y < 78) { // two small pools in front, edged with stone
      for (const px of [cx - 40, cx + 40]) { const qx = (x + .5 - px) / 18, qy = (y + .5 - (cy + 34)) / 7, q = Math.hypot(qx, qy); if (q <= 1) c = q > .8 ? W[1] : hexv(snow ? '#c8e0f0' : q < .4 && qy < 0 ? '#9ae0f0' : '#3a9ab8'); }
    }
    if (c) { if (snow && r <= 1 && hash(x, y) > .8) c = hexv('#f4f8fc'); s.px(x, y, c); }
  }
  return s.done(false);
}
// an ornate frame for dialogue and the quest panel: gold scrollwork corners, a thin inner line (9-slice, 24 px)
function frameArt(fill) {
  const s = Spr(24, 24), G = ramp('#5a3a0a', '#a07a24', '#e0b440', '#fff0a0'), F = hexv(fill);
  s.rect(0, 0, 24, 24, (x, y) => { const e = Math.min(x, y, 23 - x, 23 - y); return e === 0 ? G[0] : e === 1 ? (x < y ? G[2] : G[3]) : e === 2 ? G[1] : e === 4 && (x > 6 && x < 17 || y > 6 && y < 17) ? mixv(F, G[2], .35) : F; });
  for (const [ox, oy] of [[0, 0], [17, 0], [0, 17], [17, 0 + 17]]) { s.ell(ox + 3.5, oy + 3.5, 3.2, 3.2, (nx, ny) => lit(G, nx, ny)); s.px(ox + 3, oy + 3, G[0]); s.px(ox + (ox ? 1 : 6), oy + (oy ? 1 : 6), G[2]); }
  return s.done(false);
}
// ---- icons ----
// a manual: a bound cover with the element's own picture, grade by the corner metal and the ribbon
const GRADE_METAL = [['#5a5a62', '#9a9aa6', '#d8d8e2'], ['#2a6a3a', '#4aa060', '#a0e8b0'], ['#7a5214', '#c8922a', '#ffe080'], ['#4a2a7a', '#9a6ad8', '#f0d0ff']];
function bookIcon2(he, t) {
  // a rolled bundle of bamboo slips lying on the diagonal: slats, the spiral end, cords in the grade's colour, a seal of the element
  const s = Spr(20, 20), M = GRADE_METAL[t].map(hexv), L = hexv(HE[he][1]), BB = ramp('#5a2e08', '#9a5a14', '#d08a2a', '#eeb04a', '#ffd88a');
  const ax = [3, 16], ay = [15, 4], dx = ax[1] - ax[0], dy = ay[1] - ay[0], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
    const px = x + .5 - ax[0], py = y + .5 - ay[0], u = (px * ux + py * uy) / len, v = (px * -uy + py * ux) / 3.6;
    if (Math.abs(v) > 1) continue;
    if (u >= 0 && u <= 1) { let c = BB[clamp(Math.round(2.6 - v * 1.8), 0, 4)]; if ((u * 9) % 1 < .14) c = BB[0]; if (Math.abs(u - .28) < .04 || Math.abs(u - .74) < .04) c = M[v < 0 ? 2 : 1]; s.px(x, y, c); }
    else if (u > 1 && u < 1 + 3.6 / len) { const e = Math.hypot((u - 1) * len / 1.6, v); if (e <= 1) s.px(x, y, ((e * 4) | 0) % 2 ? BB[1] : BB[3]); }
  }
  // the seal: a small square in the element's colour with a pale mark
  s.rect(8, 8, 4, 4, (x, y) => (x === 8 || y === 8) ? mixv(L, [255, 255, 255], .4) : L); s.px(10, 10, hexv('#fff6e0'));
  s.line(2, 17, 1, 19, M[1]); s.line(17, 3, 19, 1, M[1]);
  return s.done();
}
// a spirit stone: a faceted teardrop with a bright core, one colour per grade
/* linh thạch by grade (Ahn 27/12: bỏ màu; trung phẩm to hơn, vuông hơn; phẩm cao đổi dáng):
   hạ phẩm a small rough white pebble, trung phẩm a bigger square-cut jade block, thượng phẩm a tall hexagonal violet prism, cực phẩm a gold faceted crystal with rays */
const STONE_COL = [['#4a4e58', '#9aa0aa', '#d8dce4', '#ffffff'], ['#0e4a3a', '#2a9a7a', '#6ae0c0', '#e0fff4'], ['#2a1260', '#5a3ac0', '#a088f0', '#f0e8ff'], ['#5a2a0a', '#c87a1a', '#f8c040', '#fff6c8']];
const STONE_SHAPE = [[[6, 8], [10, 5], [14, 7], [15, 12], [11, 16], [6, 15], [5, 11]], [[4, 5], [16, 5], [17, 7], [17, 15], [15, 17], [5, 17], [3, 15], [3, 7]], [[10, 1], [16, 5], [16, 15], [10, 19], [4, 15], [4, 5]], [[10, 1], [15, 4], [18, 10], [15, 16], [10, 19], [5, 16], [2, 10], [5, 4]]];
function stoneIcon(t, n = 20) {
  const s = Spr(n, n), C = STONE_COL[t].map(hexv);
  s.poly(STONE_SHAPE[t], (nx, ny) => { const f = (nx < -.33 ? 0 : nx < .33 ? 1 : 2) + (ny < -.1 ? 0 : 3); return C[[3, 2, 1, 2, 1, 0][f]]; });
  if (t === 1) { s.line(5, 7, 15, 7, C[3]); s.line(5, 8, 5, 15, C[3]); } /* bevelled top and left edge of the block */
  if (t === 2) { s.line(10, 2, 10, 18, C[2]); s.line(5, 6, 9, 3, C[3]); }
  if (t === 3) { s.line(10, 2, 10, 18, C[3]); s.line(3, 10, 17, 10, C[2]); for (const [x, y] of [[1, 1], [18, 1], [1, 18], [18, 18], [0, 10], [19, 10]]) s.px(x, y, hexv('#fff6c8')); }
  s.px(t ? 7 : 9, t ? 7 : 9, hexv('#ffffff'));
  return s.done();
}
// a gem for the small stages: a cut stone of one colour, light on the upper left
function gemIcon(col) {
  const s = Spr(20, 20), C = col.map(hexv);
  s.poly([[5, 6], [10, 3], [15, 6], [16, 12], [10, 17], [4, 12]], (nx, ny, x, y) => { const f = (nx < -.3 ? 0 : nx < .3 ? 1 : 2) + (ny < -.2 ? 0 : 3); return C[[3, 2, 1, 2, 1, 0][f]]; });
  s.line(7, 6, 10, 4, C[3]); s.px(8, 7, hexv('#ffffff'));
  return s.done();
}
// pills drawn as glossy orbs: a sphere with a swirl inside, the colour by what it is
function orbIcon(col) {
  const s = Spr(20, 20), C = col.map(hexv);
  for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const dx = (x + .5 - 10) / 7.5, dy = (y + .5 - 10.5) / 7.5, d = Math.hypot(dx, dy); if (d > 1) continue;
    let c = C[clamp(Math.round((.55 - dx * .3 - dy * .4 - d * .2) * 3 + .6), 0, 3)]; if (Math.sin(Math.atan2(dy, dx) * 3 + d * 6) > .6 && d < .8) c = mixv(c, C[3], .5); if (d > .88) c = C[0]; if (Math.hypot(dx + .38, dy + .42) < .2) c = [255, 255, 255]; s.px(x, y, c); }
  return s.done();
}
{
  // hook the new pictures into the item icons
  const i0 = itemIcon, PILL = { pill_g: ['#0e4a1a', '#2a9a3a', '#7ae070', '#e0ffd0'], pill_b: ['#0a1e5a', '#2a5ad0', '#7ab0f8', '#e0f0ff'], pill_r: ['#5a0a0a', '#c02a1e', '#ff7a4a', '#ffe0c0'], core: ['#3a0a3a', '#9a2a8a', '#e87ad8', '#ffe0fa'] };
  const GEM = { yeudan1: ['#0a4a4a', '#1a9a9a', '#5ae0d8', '#d8fffa'], yeudan3: ['#2a0a4a', '#5a2a9a', '#a87ae8', '#f0e0ff'], yeudan4: ['#5a4a0a', '#b09a1a', '#f0e04a', '#fffbd0'] };
  itemIcon = k => { if (GEM[k]) return gemIcon(GEM[k]); if (/^lt[0-3]$/.test(k)) return stoneIcon(+k[2]); const ic = ITEM[k] && ITEM[k][1];
    if (ic && ic.startsWith('bk:')) { const [, he, t] = ic.split(':'); return bookIcon2(he, +t); } if (ic && PILL[ic]) return orbIcon(PILL[ic]); return i0(k); };
  // spirit stones by grade: one chapter each (I hạ phẩm, II trung phẩm; thượng and cực phẩm wait for the later chapters)
  const LT = [['Linh thạch hạ phẩm', 'Tiền tu luyện chương I: yêu thú, boss, nhiệm vụ và võ đài ở chương I chỉ trả loại này. Các tầng Trúc Cơ tiêu bằng hạ phẩm; dư thì đem tới Linh Thạch Điện luyện lên trung phẩm.'], ['Linh thạch trung phẩm', 'Tiền tu luyện chương II: từ lúc lên Kết Đan tiêu bằng trung phẩm. Động Hỏa Thú tầng 2, Toái Tinh Đảo, Vẫn Thần Cốc trả loại này. Ở chương I chỉ Hỏa Thú, boss màu tím và vàng, nhiệm vụ Kết Đan và Chưởng môn trả trung phẩm; còn lại mang hạ phẩm tới Linh Thạch Điện của phái luyện, 11 viên được 1.'], ['Linh thạch thượng phẩm', 'Cho chương III trở đi, chưa có trong bản này.'], ['Linh thạch cực phẩm', 'Cho các chương cuối, chưa có trong bản này.']];
  LT.forEach(([n, d], i) => { ITEM['lt' + i] = [n, 'stone', d]; });
  for (const k of ['lt0', 'lt3', 'yeudan1', 'dankhi', 'tp_kimcang']) console.assert(itemIcon(k).width === 20, 'icon', k);
}
