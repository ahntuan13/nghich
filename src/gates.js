// Sect gates and teleport circles, recoloured per sect. Own designs after Ahn's references (style only):
// a three-bay gate of white stone with coloured inset panels, tiled roofs with upturned eaves and a gold-framed name board;
// a raised round platform with a glowing trigram disc and four spirit lamps burning in the sect's colour.
'use strict';
// the board says the sect's name in Vietnamese, drawn with the page's serif font and turned into pixels, two lines when it does not fit on one
const GATE_VN = { hangnhac: 'HẰNG HÀ', huyendao: 'HUYỆT PHÙ', thiam: 'ÂM PHIẾN' };
// where the brush would smear them, the letters are written over the ink (T.signs, drawn with the names in index.html)
const gateSign = (x, y, theme) => [x, y - 109, GATE_VN[theme] || GATE_VN.hangnhac, 14];
function gateWords(t, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  let px = 14; const lines = () => g.measureText(t).width <= w ? [t] : t.split(' '); for (; px > 7; px--) { g.font = `bold ${px}px "Noto Serif", Georgia, serif`; const L = lines(); if (L.every(l => g.measureText(l).width <= w) && L.length * px * 1.05 <= h) break; }
  const L = lines(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * px * 1.02));
  const d = g.getImageData(0, 0, w, h).data, rows = []; for (let y = 0; y < h; y++) { let r = ''; for (let x = 0; x < w; x++) r += d[(y * w + x) * 4 + 3] > 110 ? '1' : '0'; rows.push(r); } return rows; }
// per theme: roof tiles, inset panels, the board's field, the lamp fire and disc glow
const GATE_TH = {
  '': { roof: ['#0c2430', '#123848', '#1a4e62', '#24687e', '#3a869a', '#64aabb'], pan: ['#123848', '#1e5a6e', '#2e7a8e'], board: '#10303e', fire: ['#2a7ad8', '#5ab0ff', '#b8e4ff', '#ffffff'], disc: ['#0c2a4a', '#164a7a', '#2a78b8', '#58aee8', '#a8dcff', '#e8f8ff'], glow: '#7ad0ff' },
  hangnhac: { roof: ['#16241e', '#22362c', '#30493c', '#41604f', '#587c68', '#7e9e8a'], pan: ['#103e40', '#1c5c5a', '#2a7a74'], board: '#0e3434', fire: ['#1a8ac8', '#4ac0f0', '#b0ecff', '#ffffff'], disc: ['#082c40', '#0e4a66', '#1a7898', '#3eaacc', '#94dcf0', '#e4fbff'], glow: '#6ad8ff' },
  huyendao: { roof: ['#0c1016', '#161c24', '#222a34', '#303a46', '#424e5c', '#5c6878'], pan: ['#26123a', '#3e2060', '#583088'], board: '#1e0e30', fire: ['#7a3ad0', '#a870ff', '#dcc0ff', '#ffffff'], disc: ['#1a0c34', '#2e1658', '#4c2a8a', '#7a52c0', '#b896ec', '#f0e4ff'], glow: '#c08aff' },
  thiam: { roof: ['#050505', '#0c0c0e', '#151517', '#1f2023', '#2b2d31', '#3e4146'], pan: ['#0e1a1c', '#163030', '#1e4644'], board: '#0a1414', fire: ['#1a9a7a', '#3ad8a8', '#a8ffe0', '#f0fff8'], disc: ['#041a16', '#0a3028', '#145444', '#2a8a70', '#6ad8b4', '#d4fff0'], glow: '#5ae8c8' },
};
const GSTONE = ramp('#5e5a56', '#8a857e', '#b4afa6', '#d6d2ca', '#ece9e2', '#fbfaf6'), GGOLD = ramp('#6a4a14', '#a07a24', '#d0a840', '#f0d070', '#fff0b0');
// a tiled roof: concave slope, tile ribs, a ridge on top, eave tips curling up at both ends
function gRoof(s, cx, top, bot, ht, hb, R, snow) {
  for (let y = top; y <= bot; y++) { const u = (y - top) / (bot - top), half = ht + (hb - ht) * Math.pow(u, 1.5);
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { const d = (x - cx) / half;
      let c = R[2 + ((Math.round(x - cx + 400) % 5 === 0) ? -1 : 0) + (d < -.35 ? 1 : d > .5 ? -1 : 0) + (u < .15 ? 1 : 0)];
      if (y >= bot - 2) c = y === bot ? R[0] : R[1]; else if (y === bot - 3) c = GGOLD[1];
      if (snow && u < .45 && hash(x >> 1, y) > .3) c = hexv(u < .2 ? '#ffffff' : '#e4eef6');
      s.px(x, y, c); } }
  // eave tips: a little upturned hook at each end of the eave line
  for (const sd of [-1, 1]) { const ex = cx + sd * hb; s.poly([[ex - sd * 10, bot - 3], [ex + sd * 2, bot - 2], [ex + sd * 7, bot - 9], [ex + sd * 5, bot - 1], [ex - sd * 8, bot + 1]], (nx, ny) => ny < 0 ? R[4] : R[1]); s.px(ex + sd * 7, bot - 10, GGOLD[3]); }
  // the ridge: a thick lighter beam, ends curling up like fish tails
  s.rect(cx - ht - 3, top - 4, (ht + 3) * 2, 5, (x, y) => y === top - 4 ? R[5] : y === top ? R[1] : R[3]);
  for (const sd of [-1, 1]) { const rx = cx + sd * (ht + 3); s.poly([[rx - sd * 2, top - 4], [rx + sd * 4, top - 12], [rx + sd * 7, top - 11], [rx + sd * 4, top - 6], [rx + sd * 3, top + 1], [rx - sd * 2, top + 1]], (nx, ny) => ny < -.2 ? R[5] : R[3]); s.px(rx + sd * 6, top - 12, GGOLD[3]); }
}
// a white stone pillar with a coloured panel inset on its face, a carved capital and a plinth
function gPillar(s, x, top, bot, w, th) {
  const P = th.pan.map(hexv);
  s.rect(x - w / 2, top, w, bot - top, (xx) => { const u = (xx - (x - w / 2)) / w; return GSTONE[u < .2 ? 5 : u > .8 ? 1 : u > .6 ? 2 : 3]; });
  s.rect(x - w / 2 + 3, top + 10, w - 6, bot - top - 26, (xx, yy) => (xx === x - w / 2 + 3 || yy === top + 10) ? GGOLD[2] : (xx === x + w / 2 - 4 || yy === bot - 17) ? GGOLD[1] : P[(yy - top) % 14 < 2 ? 2 : xx < x ? 1 : 0]);
  for (let y = top + 16; y < bot - 20; y += 14) s.rect(x - 1, y, 2, 6, GGOLD[3]);
  s.rect(x - w / 2 - 2, top - 3, w + 4, 4, (xx, yy) => yy === top - 3 ? GSTONE[5] : GSTONE[2]);
  s.rect(x - w / 2 - 3, bot - 8, w + 6, 8, (xx, yy) => yy === bot - 8 ? GSTONE[5] : xx < x - w / 2 ? GSTONE[4] : GSTONE[2]);
  s.rect(x - w / 2 - 5, bot - 3, w + 10, 3, GSTONE[1]);
}
function paifangArt(season, theme = '') {
  const th = GATE_TH[theme] || GATE_TH[''], R = th.roof.map(hexv), P = th.pan.map(hexv), W = 236, H = 172, cx = W / 2, G = H - 1, snow = season === 'winter';
  const s = Spr(W, H), IN = 46, OUT = 100;
  // the side bays first, behind: a beam with a carved panel, a lower roof
  for (const sd of [-1, 1]) { const a = cx + sd * IN, b = cx + sd * OUT, x0 = Math.min(a, b), x1 = Math.max(a, b);
    s.rect(x0, 92, x1 - x0, 8, (x, y) => y === 92 ? GSTONE[5] : y === 99 ? GSTONE[1] : GSTONE[3]);
    s.rect(x0 + 6, 100, x1 - x0 - 12, 10, (x, y) => (y === 100 || y === 109 || x === x0 + 6 || x === x1 - 7) ? GGOLD[2] : P[(x + y) % 6 < 3 ? 1 : 0]);
    for (let x = x0 + 12; x < x1 - 10; x += 10) s.ell(x, 105, 2, 2, GGOLD[3]);
    s.rect(x0 + 2, 110, x1 - x0 - 4, 4, GSTONE[2]);
    gRoof(s, (a + b) / 2, 68, 90, 22, 38, R, snow); }
  // the pillars: two tall inner ones, two shorter outer ones
  for (const sd of [-1, 1]) { gPillar(s, cx + sd * IN, 44, G, 14, th); gPillar(s, cx + sd * OUT, 86, G, 12, th); }
  // the middle bay: brackets under the roof, a carved frieze, the name board, a deep beam over the way through
  s.rect(cx - IN - 4, 40, (IN + 4) * 2, 6, (x, y) => (x % 6 < 3) ? R[0] : GGOLD[y === 41 ? 3 : 1]);
  s.rect(cx - IN + 6, 46, (IN - 6) * 2, 36, (x, y) => GSTONE[y < 48 ? 5 : x < cx - IN + 9 ? 4 : 3]);
  const bw = 76, bh = 30, bx = cx - bw / 2, by = 48;
  s.rect(bx - 2, by - 2, bw + 4, bh + 4, (x, y) => (x + y) % 4 < 2 ? GGOLD[3] : GGOLD[1]);
  s.rect(bx, by, bw, bh, (x, y) => (x === bx || y === by || x === bx + bw - 1 || y === by + bh - 1) ? GGOLD[2] : mixv(hexv(th.board), [0, 0, 0], y > by + bh * .6 ? .2 : 0));
  const hzr = gateWords(GATE_VN[theme] || GATE_VN.hangnhac, bw - 8, bh - 6), gx = cx - Math.round(hzr[0].length / 2), gy = by + Math.round((bh - hzr.length) / 2);
  if (!MUC.on) hzr.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') { s.px(gx + i, gy + j, GGOLD[j < hzr.length * .35 ? 4 : 3]); if (row[i + 1] !== '1') s.px(gx + i + 1, gy + j, GGOLD[0]); } });
  s.rect(cx - IN, 82, IN * 2, 10, (x, y) => y === 82 ? GGOLD[3] : y === 91 ? R[0] : P[(x >> 2) % 2 ? 1 : 2]);
  for (let x = cx - IN + 8; x < cx + IN - 6; x += 12) { s.rect(x, 84, 6, 5, GGOLD[2]); s.px(x + 2, 86, P[0]); }
  s.rect(cx - IN + 7, 92, (IN - 7) * 2, 3, GSTONE[1]);
  // the high middle roof, a gold gourd finial on its ridge
  gRoof(s, cx, 14, 40, 34, 66, R, snow);
  s.ell(cx, 4, 3, 3, (nx, ny) => lit(GGOLD, nx, ny)); s.ell(cx, 8.5, 4, 2.6, (nx, ny) => lit(GGOLD, nx, ny)); s.rect(cx - 1, 0, 2, 2, GGOLD[4]);
  return s.done();
}
// Teleport circles. Each sect has its own kind; the old village circle stays as it was, only worn by the years.
// portalArt returns a canvas whose .fire holds the lamp/crystal spots (offsets from its centre) that glow at night.
function portalArt(season, theme = '') { const c = (PORTAL_KIND[theme] || PORTAL_KIND[''])(season, GATE_TH[theme] || GATE_TH['']); return c; }
// the raised stone dais the sect circles share: an eight-sided terrace in the sect's stone, steps down the front,
// a balustrade round the back and sides; disc(s, cx, cy, rx, ry) paints the middle, lamp(s, x, y) a post's light and returns its height
// a sect's teleport dais: a raised terrace (octagonal, round or square by sect) with a grand stair down the front and a
// pair of the sect's own guardians at the foot of the stair
function bucDa(season, ST, disc, lamp, shape = 'oct', guard = null) {
  const W = 176, H = 172, cx = W / 2, cy = 74, s = Spr(W, H), snow = season === 'winter', TH = 14;
  const oct = (rx, ry, x, y) => { if (shape === 'round') return Math.hypot(x / rx, y / ry); if (shape === 'square') return Math.max(Math.abs(x / rx) * 1.08, Math.abs(y / ry)); const a = Math.atan2(y / ry, x / rx), sec = Math.PI / 4, aa = ((a + sec / 2) % sec + sec) % sec - sec / 2; return Math.hypot(x / rx, y / ry) * Math.cos(aa); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x + .5 - cx, Y = y + .5 - cy, o = oct(80, 48, X, Y), o2 = oct(80, 48, X, Y - TH); let c = null;
    if (o2 <= 1 && o > 1) c = ST[Y > 0 ? ((Math.floor((X + 200) / 12) + Math.floor((Y - 40) / 5)) % 2 ? 1 : 2) : 2]; // the terrace's side face, in courses of dressed stone
    if (o <= 1) { c = ST[((Math.floor((X + 200) / 10) + Math.floor((Y + 200) / 6)) % 2 ? 3 : 4)]; if ((Math.floor(X + 200) % 10 === 0) || (Math.floor(Y + 200) % 6 === 0)) c = ST[2]; if (o > .93) c = ST[5]; if (snow && hash(x, y) > .5) c = hexv('#f4f8fb'); }
    if (c) s.px(x, y, c); }
  // the grand stair: seven steps widening downward, balustrades either side, the guardians at its foot
  for (let k = 0; k < 7; k++) { const y0 = cy + 44 + k * 4, hw = 20 + k * 1.5; s.rect(Math.round(cx - hw), y0, Math.round(hw * 2), 4, (x, y) => y === y0 ? ST[5] : y === y0 + 3 ? ST[1] : ST[3]); }
  for (const sd of [-1, 1]) { for (let k = 0; k < 8; k++) { const x = Math.round(cx + sd * (22 + k * 1.5)), y = cy + 42 + k * 4; s.rect(x - 2, y, 4, 5, (xx) => ST[xx === x - 2 ? 5 : 3]); } s.rect(Math.round(cx + sd * 34) - 3, cy + 66, 6, 10, (xx) => ST[4]); s.rect(Math.round(cx + sd * 34) - 4, cy + 64, 8, 3, ST[5]);
    if (guard) guard(s, Math.round(cx + sd * 34), cy + 64, sd); }
  disc(s, cx, cy, 52, 30);
  const fire = [];
  for (let k = 0; k < 8; k++) { const a = Math.PI + k * Math.PI / 7, px = Math.round(cx + Math.cos(a) * 78), py = Math.round(cy + Math.sin(a) * 46); if (Math.sin(a) > .5) continue;
    s.rect(px - 3, py - 13, 6, 13, (x) => ST[x < px - 1 ? 5 : x > px + 1 ? 1 : 3]); s.rect(px - 4, py - 16, 8, 3, ST[5]); s.ell(px, py - 18, 2.4, 2, ST[4]);
    if (k % 7 === 0 || k === 3 || k === 4) fire.push([px - cx, lamp(s, px, py) - cy]); }
  for (let k = 0; k < 7; k++) { const a0 = Math.PI + k * Math.PI / 7, a1 = a0 + Math.PI / 7; if (Math.sin(a0) > .5 || Math.sin(a1) > .5) continue; const x0 = cx + Math.cos(a0) * 78, y0 = cy + Math.sin(a0) * 46, x1 = cx + Math.cos(a1) * 78, y1 = cy + Math.sin(a1) * 46; s.line(x0, y0 - 10, x1, y1 - 10, ST[4]); s.line(x0, y0 - 6, x1, y1 - 6, ST[2]); }
  const cv = s.done(); cv.fire = fire; cv.oy = H / 2 - cy; return cv; // oy: how far below the disc the picture's centre sits, so callers can put the disc on the spot
}
const PORTAL_KIND = {
  // the old circle of the village and the caves: cut stone round a red and cream yin-yang, cracked, chipped and mossed over
  ''(season) {
    const s = Spr(116, 68), cx = 58, cy = 34, snow = season === 'winter', MOSS = ramp('#2e4a24', '#46682e', '#5e843a');
    for (let y = 0; y < 68; y++) for (let x = 0; x < 116; x++) {
      const dx = (x + .5 - cx) / 55, dy = (y + .5 - cy) / 31, r = Math.hypot(dx, dy); if (r > 1) continue; const a = Math.atan2(dy, dx), n = noise(x / 7, y / 5);
      if (r > .9 && hash(x >> 2, y >> 2) > .8 && a > -.6 && a < .9) continue; // a chunk of the rim broken away
      let c;
      if (r > .84) { const seg = ((a + Math.PI) / (Math.PI / 12)) | 0, j = Math.abs(((a + Math.PI) / (Math.PI / 12)) % 1 - .5) > .44; c = j ? WSTONE[0] : lit(WSTONE, dx * .4, dy * .6 - .1 + (seg % 3) * .12); if (r > .96) c = WSTONE[0]; }
      else if (r > .62) { const k = ((a + Math.PI) / (Math.PI / 4) + .5) | 0, u = ((a + Math.PI) / (Math.PI / 4) + .5) % 1; c = lit(WSTONE, 0, dy * .3, -.05);
        if (Math.abs(u - .5) < .28 && (Math.abs(r - .69) < .025 || Math.abs(r - .75) < .025 || (Math.abs(r - .72) < .025 && (k + (u > .5 ? 1 : 0)) % 2))) c = hexv(hash(x, y) > .3 ? '#9a7a3a' : '#6a5a3a'); }
      else if (r > .58) c = hexv('#8a7040');
      else { const ex = dx / .58, ey = dy / .58, red = ex > 0 ? !(Math.hypot(ex, ey + .5) < .5) || Math.hypot(ex, ey - .5) < .5 : Math.hypot(ex, ey - .5) < .5;
        let rd = red; if (Math.hypot(ex, ey + .5) < .15) rd = true; if (Math.hypot(ex, ey - .5) < .15) rd = false; c = hexv(rd ? '#7e3424' : '#c8bca2'); if (n > .62) c = mixv(c, [90, 84, 70], .35); }
      // moss creeping in from the edge, dirt in the low side, a few cracks across
      if (n > .6 && r > .45) c = MOSS[clamp(Math.round((n - .6) * 9), 0, 2)]; else if (hash(x >> 1, y >> 1) > .93) c = mixv(c, [40, 34, 26], .5);
      if (Math.abs(Math.sin(x * .31 + y * .9) * 9 - (x - 70) * .5) < .5 && r < .95 && r > .2) c = mixv(c, [20, 16, 12], .6);
      if (Math.abs(x - 30 - y * .8) < .6 && r < .9) c = mixv(c, [24, 20, 16], .55);
      if (snow && hash(x, y) > .55 && dy < .3) c = hexv('#eef4fa');
      s.px(x, y, c); }
    const cv = s.done(false); cv.fire = []; return cv;
  },
  // Hằng Hà: an eight-sided terrace of white stone behind a low balustrade, steps at the front, a sword-ring of runes in teal
  hangnhac: (season, th) => { const D = th.disc.map(hexv);
    return bucDa(season, GSTONE, (s, cx, cy, rx, ry) => {
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry, r = Math.hypot(dx, dy); if (r > 1) continue; const a = Math.atan2(dy, dx); let c = D[1];
        if (r > .86) c = r > .95 ? D[4] : ((((a + 4) * 14) | 0) % 3 === 0 ? D[5] : D[2]);
        else if (r > .78) c = D[0];
        else { const k8 = Math.abs(Math.sin(a * 4)); if (r < .3 && (k8 > .92 || r < .1)) c = D[5]; else if (k8 < .06 && r > .3) c = D[4]; else c = r < .5 ? D[2] : D[1]; }
        s.px(x, y, c); }
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, x0 = cx + Math.cos(a) * rx * .42, y0 = cy + Math.sin(a) * ry * .42, x1 = cx + Math.cos(a) * rx * .74, y1 = cy + Math.sin(a) * ry * .74; s.line(x0, y0, x1, y1, D[5]); s.line(x0 + Math.sin(a) * 2, y0 - Math.cos(a), x0 - Math.sin(a) * 2, y0 + Math.cos(a), GGOLD[3]); }
    }, (s, px, py) => { s.ell(px, py - 22, 2.2, 3, D[4]); s.px(px, py - 23, D[5]); return py - 22; }, 'oct', (s, x, y) => { s.rect(x - 1, y - 22, 3, 20, (xx) => hexv(xx === x ? '#f4f8fc' : '#b8c4cc')); s.poly([[x - 1, y - 22], [x + .5, y - 27], [x + 2, y - 22]], hexv('#f4f8fc')); s.rect(x - 4, y - 4, 9, 2, hexv('#c8a040')); s.rect(x - 1, y - 2, 3, 3, hexv('#3a2a1a')); }); },
  // Huyệt Phù: the same raised terrace in dark slate, the sect's watching eye and claw marks in the middle, purple crystals on the posts
  huyendao: (season, th) => { const D = th.disc.map(hexv), F = th.fire.map(hexv);
    return bucDa(season, ramp('#1e1a26', '#2c2638', '#3c344a', '#4e465e', '#686078', '#8c84a2'), (s, cx, cy, rx, ry) => {
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry, r = Math.hypot(dx, dy); if (r > 1) continue; const a = Math.atan2(dy, dx); let c = D[0];
        if (r > .9) c = r > .96 ? D[3] : D[1]; else if (r > .84) c = D[3];
        else { const ex = dx / .8, ey = dy / .8, half = .5 * Math.sqrt(Math.max(0, 1 - ex * ex)), eye = Math.abs(ey) < half; c = D[1]; if (eye) c = Math.hypot(ex, ey) < .28 ? (Math.hypot(ex, ey) < .12 ? D[0] : D[4]) : D[2]; if (eye && Math.abs(Math.abs(ey) - half) < .07) c = GGOLD[2]; }
        for (let k = 0; k < 3; k++) { const ca = -.8 + k * .5; if (r > .62 && r < .8 && (Math.abs(a - ca) < .03 || Math.abs(a - ca - Math.PI) < .03) && !(Math.abs(dy / .8) < .5 * Math.sqrt(Math.max(0, 1 - (dx / .8) ** 2)))) c = D[4]; } // claw marks
        s.px(x, y, c); }
    }, (s, px, py) => { s.poly([[px - 3, py - 19], [px - 2, py - 26], [px, py - 31], [px + 2, py - 27], [px + 3, py - 19]], (nx, ny) => nx < -.2 ? F[2] : nx > .3 ? F[0] : ny < -.4 ? F[3] : F[1]); return py - 25; }, 'round', (s, x, y, sd) => { const L = ramp('#3a3448', '#5a5470', '#7a7494', '#a09ab8'); s.ell(x, y - 6, 5, 6, (nx, ny) => lit(L, nx, ny)); s.ell(x + sd * 2, y - 13, 4, 4, (nx, ny) => lit(L, nx, ny)); s.px(x + sd * 3, y - 14, hexv('#c890ff')); }); },
  // Âm Phiến: the terrace in black stone, a crescent moon of pale jade on a cracked floor, skull lamps of green fire on the posts
  thiam: (season, th) => { const D = th.disc.map(hexv), F = th.fire.map(hexv), BN = ramp('#5a5444', '#8a8470', '#bab49c', '#e2dcc4'), BK = hexv('#08060c');
    return bucDa(season, ramp('#08060c', '#14111a', '#201c28', '#2e2838', '#423a50', '#5c5270'), (s, cx, cy, rx, ry) => {
      for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry, r = Math.hypot(dx, dy); if (r > 1) continue; const a = Math.atan2(dy, dx); let c = hexv('#100c16');
        if (r > .92) c = D[3]; else if (Math.abs(Math.sin(a * 5 + r * 3)) < .05 && r > .2) c = D[2];
        if (r < .78) { const mx = dx / .78, my = dy / .78; if (Math.hypot(mx, my) < .78 && Math.hypot(mx - .32, my + .18) > .62) c = Math.hypot(mx, my) > .66 ? D[3] : D[4]; else if (Math.abs(Math.hypot(mx, my) - .82) < .04) c = D[2]; }
        s.px(x, y, c); }
    }, (s, px, py) => { s.ell(px, py - 22, 3.4, 3, (nx, ny) => lit(BN, nx, ny)); s.px(px - 1, py - 22, BK); s.px(px + 1, py - 22, BK); s.rect(px - 1, py - 20, 3, 1, BN[0]);
      s.poly([[px - 2, py - 24], [px - 1, py - 30], [px + 1, py - 27], [px + 2, py - 32], [px + 3, py - 24]], (nx, ny) => ny > .3 ? F[1] : Math.abs(nx) < .4 ? F[3] : F[2]); return py - 27; }, 'square', (s, x, y) => { s.rect(x - 4, y - 16, 8, 14, (xx, yy) => yy === y - 16 ? hexv('#3a3448') : hexv(xx < x ? '#1e1a26' : '#14111a')); s.ell(x, y - 16, 4, 2, () => hexv('#2a2434')); s.ell(x, y - 20, 2, 2.5, () => hexv('#3ad8a8')); }); },

};
console.assert(paifangArt('summer', 'huyendao').width === 236 && portalArt('summer', 'thiam').height === 172 && gateWords('HUYỆT PHÙ', 68, 24).length === 24, 'gates and portals');
