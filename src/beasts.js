// Beasts after the list Ahn sent, drawn to look dangerous: bigger than a person, glowing eyes under a scowl,
// bared fangs, claws and spines. Each faces right. Frames 0-3 move, 4-5 idle. Feet (or hover point) on the bottom row.
'use strict';
// a thick limb: circles stamped along a polyline, radius tapering from r0 to r1; col may use (nx, ny, x, y, u)
function limb(s, pts, r0, r1, col) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(L[i - 1] * 2));
    for (let k = 0; k <= n; k++) { const t = k / n, u = (acc + L[i - 1] * t) / tot, r = r0 + (r1 - r0) * u, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (r < .75) s.px(x, y, typeof col === 'function' ? col(0, 0, x, y, u) : col); else s.ell(x, y, r, r, typeof col === 'function' ? (nx, ny, X, Y) => col(nx, ny, X, Y, u) : col); }
    acc += L[i - 1];
  }
}
const furOf = (R, c, x, y) => { const h = hash(x * 3, y * 7); return h < .2 ? mixv(c, R[0], .4) : h > .87 ? mixv(c, R[R.length - 1], .3) : c; };
const BONE = ramp('#8a8070', '#c8c0aa', '#ece6d4', '#ffffff');
// a fierce eye: a slanted brow ridge over a glowing slit
const eyeFierce = (s, x, y, col, brow) => { s.line(x - 2, y - 2, x + 2, y - 1, brow); s.line(x - 2, y - 3, x + 1, y - 2, brow); s.px(x - 1, y, hexv('#1a0808')); s.px(x, y, hexv(col)); s.px(x + 1, y, hexv(col)); s.px(x, y - 1, mixv(hexv(col), [255, 255, 255], .6)); };
const fang = (s, x, y, len, dir = 1) => { for (let k = 0; k < len; k++) { s.px(x, y + k * dir, BONE[k === len - 1 ? 1 : 3]); if (k < len - 2) s.px(x + 1, y + k * dir, BONE[2]); } };

// size, shadow width, label height, name, hover height; eyes: [x, y, colour] for the glow drawn on top
const BEAST = {
  boar: { w: 76, h: 48, sh: 22, label: 50, name: 'Thiết bối trư', eyes: [[58, 21, '#ff4a2a']] },
  bear: { w: 86, h: 64, sh: 28, label: 66, name: 'Hắc nguyệt hùng', eyes: [[69, 25, '#ffb020']] },
  snake: { w: 70, h: 62, sh: 20, label: 64, name: 'Thanh lân xà', eyes: [[50, 13, '#e8ff40'], [56, 13, '#e8ff40']] },
  scorpion: { w: 74, h: 52, sh: 22, label: 54, name: 'Xích vĩ hạt', eyes: [[54, 30, '#ff3030'], [33, 6, '#7aff6a']] },
  spider: { w: 76, h: 50, sh: 24, label: 52, name: 'Quỷ diện chu', eyes: [[52, 26, '#ff2a3a'], [22, 22, '#ff4a4a']] },
  bat: { w: 60, h: 40, sh: 10, label: 60, name: 'Huyết bức', fly: 24, eyes: [[27, 13, '#ff2020'], [33, 13, '#ff2020']] },
  bull: { w: 62, h: 80, sh: 22, label: 82, name: 'Man Ngưu Yêu', eyes: [[26, 16, '#ff3020'], [36, 16, '#ff3020']] },
  mosquito: { w: 64, h: 50, sh: 10, label: 64, name: 'Văn thú', fly: 20, eyes: [[48, 17, '#ff3040'], [20, 26, '#ff2030']] },
};

function beast(kind, f = 4) {
  const B = BEAST[kind], s = Spr(B.w, B.h), run = f < 4, ph = f % 4;
  const bob = run ? [0, -1, 0, 1][ph] : f % 2 ? 1 : 0, sw = run ? [.7, .15, -.7, -.15][ph] : 0;
  const leg4 = (R, x, y, len, r, ang, near, claw) => { const dx = Math.sin(ang) * len * .45; limb(s, [[x, y], [x + dx * .4, y + len * .55], [x + dx, y + len]], r, r * .78, (nx, ny, X, Y) => furOf(R, Y > y + len - 2 ? R[0] : near ? lit(R, nx, ny, -.15) : R[1], X, Y)); s.rect(Math.round(x + dx - r * .8), y + len, Math.round(r * 1.9), 1, R[0]); if (claw) for (let k = 0; k < 3; k++) { s.px(x + dx + r * .4 + k, y + len, BONE[2]); s.px(x + dx + r * .4 + k + 1, y + len, BONE[1]); } };

  if (kind === 'boar') {
    const R = ramp('#1a0e0c', '#2c1814', '#42241c', '#5a3426', '#764834', '#946048');
    leg4(R, 22, 31 + bob, 12, 2.8, -sw, 0); leg4(R, 48, 30 + bob, 12, 2.8, sw, 0);
    // a heavy body hunched at the shoulders
    s.ell(33, 27 + bob, 21, 11, (nx, ny, x, y) => furOf(R, ny > .5 ? R[1] : lit(R, nx * .4, ny, -.08), x, y));
    s.ell(46, 21 + bob, 11, 10, (nx, ny, x, y) => furOf(R, lit(R, nx * .5, ny, -.02), x, y));
    // long spines down the back, pale at the tips
    for (let x = 14; x < 54; x += 2) { const top = (x < 40 ? 27 - 11 * Math.sqrt(Math.max(0, 1 - ((x - 33) / 21) ** 2)) : 21 - 10 * Math.sqrt(Math.max(0, 1 - ((x - 46) / 11) ** 2))) + bob, h = 3 + Math.round(hash(x, 5) * 3) + (x > 36 && x < 50 ? 4 : 0); s.line(x, top + 1, x - 2, top - h, R[0]); s.px(x - 2, top - h, R[4]); s.px(x - 1, top - h + 1, R[3]); }
    for (let k = 0; k < 3; k++) s.line(28 + k * 5, 22 + bob + k, 31 + k * 5, 27 + bob + k, hexv('#a87a6a')); // old scars
    s.px(11, 23 + bob, R[1]); s.px(10, 22 + bob, R[1]); s.px(9, 23 + bob, R[1]);
    leg4(R, 28, 32 + bob, 12, 3, sw, 1); leg4(R, 52, 30 + bob, 12, 3, -sw, 1);
    // head low and forward, snout disc, mouth open on the tusks
    const hy = bob;
    s.poly([[46, 14 + hy], [56, 17 + hy], [64, 24 + hy], [69, 31 + hy], [67, 36 + hy], [53, 36 + hy], [46, 31 + hy]], (nx, ny, x, y) => furOf(R, lit(R, nx * .5, ny, .1), x, y));
    s.ell(69, 32.5 + hy, 2.6, 3.4, (nx, ny) => ny < -.3 ? hexv('#a8706a') : hexv('#7a4a44')); s.px(69, 31 + hy, hexv('#2a0e0c')); s.px(69, 34 + hy, hexv('#2a0e0c'));
    s.poly([[56, 36 + hy], [66, 36 + hy], [63, 39 + hy], [57, 38 + hy]], hexv('#5a1414')); s.line(57, 37 + hy, 65, 37 + hy, hexv('#a02a2a'));
    // tusks: thick, curving up past the snout
    for (const [bx, sc] of [[60, 1], [63, .8]]) { limb(s, [[bx, 36 + hy], [bx + 3 * sc, 33 + hy], [bx + 4 * sc, 28 + hy], [bx + 3 * sc, 24 + hy]], 1.3 * sc, .5, (nx, ny) => nx < 0 ? BONE[3] : BONE[1]); }
    s.poly([[48, 15 + hy], [50, 6 + hy], [54, 15 + hy]], (nx) => nx < 0 ? R[3] : R[2]); s.px(51, 10 + hy, hexv('#6a3a30'));
    eyeFierce(s, 58, 21 + hy, '#ff4a2a', R[0]);
    return s.done();
  }
  if (kind === 'bear') {
    const R = ramp('#0c0808', '#181212', '#261c1a', '#382a26', '#4e3c34', '#6a5244');
    leg4(R, 26, 41 + bob, 17, 4.6, -sw * .7, 0, 1); leg4(R, 54, 40 + bob, 17, 4.6, sw * .7, 0, 1);
    s.ell(38, 37 + bob, 25, 15, (nx, ny, x, y) => furOf(R, ny > .5 ? R[1] : lit(R, nx * .4, ny, -.1), x, y));
    s.ell(50, 26 + bob, 13, 11, (nx, ny, x, y) => furOf(R, lit(R, nx * .5, ny, 0), x, y)); // shoulder hump
    for (let x = 18; x < 60; x += 3) { const top = 37 + bob - 15 * Math.sqrt(Math.max(0, 1 - ((x - 38) / 25) ** 2)) - (x > 40 ? 5 : 0); s.poly([[x - 2, top + 3], [x + 1, top - 3 - hash(x, 3) * 3], [x + 2, top + 3]], R[x % 2 ? 0 : 2]); }
    s.px(14, 33 + bob, R[2]); s.px(13, 34 + bob, R[2]);
    leg4(R, 32, 42 + bob, 17, 5, sw * .7, 1, 1); leg4(R, 59, 40 + bob, 17, 5, -sw * .7, 1, 1);
    for (let k = 0; k < 9; k++) { const a = -.4 + k * .2; s.px(61 + Math.cos(a + 1.6) * 6, 41 + bob + Math.sin(a + 1.6) * 4 - 2, hexv(k % 3 ? '#e8e0d0' : '#c8c0b0')); }
    // the head thrown forward, jaws wide in a roar
    const hy = 28 + bob, roar = run ? 1 : f % 2;
    s.ell(67, hy, 10, 9, (nx, ny, x, y) => furOf(R, lit(R, nx, ny, .05), x, y));
    s.ell(60, hy - 9, 3, 3, (nx, ny) => ny < 0 ? R[3] : R[2]); s.ell(68, hy - 10, 3, 3, (nx, ny) => ny < 0 ? R[4] : R[3]);
    s.poly([[72, hy - 3], [83, hy - 1], [84, hy + 2], [74, hy + 3]], (nx, ny) => ny < 0 ? hexv('#8a6a52') : hexv('#6a503e'));
    s.ell(83.5, hy - .5, 1.5, 1.3, hexv('#0e0808'));
    s.poly([[73, hy + 3], [84, hy + 3], [82, hy + 7 + roar * 2], [73, hy + 8 + roar]], hexv('#5a1416')); s.line(74, hy + 5 + roar, 81, hy + 5 + roar, hexv('#c03a3a'));
    s.poly([[72, hy + 8 + roar], [82, hy + 7 + roar * 2], [80, hy + 10 + roar * 2], [72, hy + 11 + roar]], (nx, ny) => lit(R, nx, ny, .1));
    fang(s, 75, hy + 3, 3); fang(s, 81, hy + 3, 3); fang(s, 76, hy + 8 + roar, 2, -1); fang(s, 80, hy + 7 + roar * 2, 2, -1);
    eyeFierce(s, 69, hy - 3, '#ffb020', R[0]);
    s.line(62, hy - 6, 66, hy + 1, hexv('#8a5a4a'));
    return s.done();
  }
  if (kind === 'snake') {
    // a cobra: coils on the ground, the body reared up, the hood spread, mouth open on two fangs
    const G = ramp('#081a10', '#10301c', '#1c4a2a', '#2c663a', '#468650', '#6aaa68'), BEL = ramp('#8a7a3a', '#c8b05a', '#e8d488'), MARK = hexv('#060e08');
    const sway = run ? [0, 1, 0, -1][ph] : f % 2 ? .5 : -.5;
    const coil = []; for (let k = 0; k <= 30; k++) { const a = k / 30 * 5.2 + 1, r = 15 - k * .25; coil.push([30 + Math.cos(a) * r * 1.3, 52 + Math.sin(a) * r * .38]); }
    limb(s, coil, 2, 6.5, (nx, ny, x, y, u) => ny > .45 ? BEL[1] : (Math.floor(u * 26) % 3 === 0 && ny < .1) ? MARK : lit(G, nx * .3, ny, .05));
    const neck = [[44, 50], [49 + sway * .3, 42], [51 + sway * .6, 32], [52 + sway, 22]];
    limb(s, neck, 6.5, 5, (nx, ny, x, y, u) => nx < -.2 ? BEL[nx < -.6 ? 0 : 1] : lit(G, nx, ny * .3, .05));
    const hx = 53 + sway, hy = 18;
    // the hood: wide, ribbed, dark at the rim, two pale false eyes on it
    s.poly([[hx - 13, hy + 10], [hx - 11, hy - 1], [hx - 6, hy - 7], [hx + 6, hy - 7], [hx + 11, hy - 1], [hx + 13, hy + 10], [hx + 5, hy + 15], [hx - 5, hy + 15]], (nx, ny, x, y) => { const r = Math.abs(nx); if (r > .82) return G[0]; if ((x - hx + 40) % 4 === 0 && r > .3) return G[1]; if (Math.hypot(nx + .5, ny - .05) < .17 || Math.hypot(nx - .5, ny - .05) < .17) return Math.hypot(nx + .5, ny - .05) < .08 || Math.hypot(nx - .5, ny - .05) < .08 ? MARK : hexv('#e8d488'); return lit(G, nx, ny, 0); });
    s.ell(hx, hy + 9, 3.6, 6, (nx) => nx < 0 ? BEL[2] : BEL[1]);
    // the head: a flat wedge, brows drawn down, jaws gaping
    s.poly([[hx - 6, hy - 3], [hx - 5, hy - 9], [hx, hy - 11], [hx + 5, hy - 9], [hx + 6, hy - 3], [hx + 3, hy + 2], [hx - 3, hy + 2]], (nx, ny) => ny < -.4 ? G[5] : lit(G, nx, ny, .1));
    s.poly([[hx - 4, hy], [hx + 4, hy], [hx + 3, hy + 6], [hx - 3, hy + 6]], hexv('#6a0c10')); s.line(hx - 2, hy + 3, hx + 2, hy + 3, hexv('#c02a2a'));
    fang(s, hx - 3, hy, 5); fang(s, hx + 2, hy, 5);
    eyeFierce(s, hx - 3, hy - 5, '#e8ff40', G[0]); eyeFierce(s, hx + 3, hy - 5, '#e8ff40', G[0]); s.line(hx - 5, hy - 7, hx - 1, hy - 6, G[0]); s.line(hx + 5, hy - 7, hx + 1, hy - 6, G[0]);
    if (f % 2 === 0) { s.line(hx, hy + 6, hx, hy + 9, hexv('#e02a2a')); s.px(hx - 1, hy + 10, hexv('#e02a2a')); s.px(hx + 1, hy + 10, hexv('#e02a2a')); }
    return s.done();
  }
  if (kind === 'scorpion') {
    const C = ramp('#0c060c', '#1c0c16', '#30121e', '#4a1a26', '#6a2430', '#8e3440'), HI = hexv('#d86a6a'), VEN = ramp('#1a5a1a', '#3aa03a', '#7aff6a', '#d0ffc0');
    const legs = near => { for (let k = 0; k < 4; k++) { const x = 24 + k * 6, o = run ? Math.sin(ph * 1.57 + k * 1.6 + (near ? 3 : 0)) * 2 : 0, c = near ? C[3] : C[1]; limb(s, [[x, 40], [x + (near ? 4 : -4) + o, 32], [x + (near ? 7 : -6) + o * 1.5, 49]], 1.1, .6, c); s.px(x + (near ? 4 : -4) + o, 32, near ? C[5] : C[2]); } };
    legs(0);
    const tw = run ? Math.sin(ph * 1.57) * 1.5 : Math.sin(f * 1.7);
    const T = [[22, 38], [13, 34], [8, 25 + tw * .3], [9, 14 + tw * .6], [16, 7 + tw], [25, 5 + tw], [31, 8 + tw]];
    limb(s, T, 4.6, 2.8, (nx, ny, x, y, u) => (Math.floor(u * 7) !== Math.floor((u + .025) * 7)) ? (ny < 0 ? hexv('#c8402a') : C[0]) : ny < -.5 ? HI : lit(C, nx, ny, .1));
    // the sting: swollen, green with venom, a drop hanging from the point
    s.ell(32, 9 + tw, 3, 3, (nx, ny) => lit(VEN, nx, ny, .1)); s.poly([[33, 10 + tw], [38, 14 + tw], [33, 13 + tw]], VEN[3]); s.px(37, 16 + tw + (f % 2), VEN[2]);
    for (let k = 0; k < 6; k++) s.ell(22 + k * 4.5, 38 - k * .3, 3.8, 5.2 - k * .15, (nx, ny) => nx > .75 ? (ny < -.2 ? hexv('#c8402a') : C[0]) : ny < -.5 ? HI : lit(C, nx, ny, 0));
    s.ell(50, 38, 6.5, 5, (nx, ny) => ny < -.55 ? HI : lit(C, nx, ny, .05));
    legs(1);
    // big serrated pincers on bent arms
    for (const [dy, c] of [[-5, C[2]], [2, C[4]]]) { limb(s, [[52, 37 + dy], [57, 30 + dy], [61, 32 + dy]], 2, 1.8, c); s.ell(65, 32 + dy, 5.5, 3.6, (nx, ny) => ny < -.3 ? HI : lit(C, nx, ny, .1)); const open = f % 2 ? 2 : 1; s.poly([[67, 30 + dy], [73, 27 + dy - open], [70, 31 + dy]], C[4]); s.poly([[67, 34 + dy], [73, 35 + dy + open], [69, 33 + dy]], C[3]); for (let k = 0; k < 3; k++) s.px(68 + k * 2, 31 + dy - k * .7, BONE[2]); }
    s.px(54, 36, hexv('#ff3030')); s.px(55, 36, hexv('#ff3030')); s.px(54, 34, hexv('#ff3030'));
    return s.done();
  }
  if (kind === 'spider') {
    const P = ramp('#08060a', '#141018', '#221a28', '#342a3c', '#4c3e56', '#6a5a78'), J = hexv('#8a1a2a'), VEN = hexv('#8aff6a');
    const FX = [3, 16, 60, 72], KX = [14, 26, 52, 63], KY = [12, 6, 5, 11];
    const o = k => run ? Math.sin(ph * 1.57 + k * 1.9) * 2.5 : 0;
    const leg = (bx, by, kx, ky, fx, near) => { limb(s, [[bx, by], [kx, ky], [fx, 49]], 1.8, .7, (nx, ny, x, y, u) => near ? (u < .5 ? lit(P, nx, ny, 0) : P[2]) : P[1]); s.px(kx, ky, J); s.px(kx + 1, ky, J); for (let k = 1; k < 4; k++) { const t = k / 4, x = kx + (fx - kx) * t, y = ky + (49 - ky) * t; s.px(x + 1, y - 1, P[near ? 4 : 2]); } };
    for (let k = 0; k < 4; k++) leg(44 + k, 32, KX[k] + o(k), KY[k], FX[k] + o(k) * 1.4, 0);
    // the abdomen bristling with hairs, a glowing skull mark on it
    s.ell(25, 28, 16, 13, (nx, ny, x, y) => furOf(P, lit(P, nx, ny, -.05), x, y));
    for (let k = 0; k < 14; k++) { const a = -2.9 + k * .2, x = 25 + Math.cos(a) * 16, y = 28 + Math.sin(a) * 13; s.line(x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, P[k % 2 ? 3 : 1]); }
    s.ell(22, 25, 6, 5, (nx, ny) => ny < -.3 ? hexv('#e8d0d0') : hexv('#b8a0a8'));
    s.rect(19, 24, 2, 2, hexv('#ff2a3a')); s.rect(23, 24, 2, 2, hexv('#ff2a3a')); s.px(21, 27, P[0]); for (let x = 18; x < 26; x += 2) s.px(x, 29, P[0]); s.line(18, 28, 26, 28, hexv('#6a4a5a'));
    s.ell(47, 32, 8, 7, (nx, ny, x, y) => furOf(P, lit(P, nx, ny, .05), x, y));
    for (const [x, y] of [[51, 27], [53, 28], [50, 29], [52, 26], [54, 30], [49, 27]]) s.px(x, y, hexv('#ff2a3a'));
    // fangs: long, curved, a drop of venom at the tips
    for (const [x, c] of [[51, P[4]], [54, P[5]]]) { limb(s, [[x, 35], [x + 2, 39], [x + 1, 42]], 1.3, .6, c); s.px(x + 1, 43, VEN); }
    for (let k = 0; k < 4; k++) leg(45 + k * .5, 33, KX[k] + 3 + o(k + 2), KY[k] + 3, FX[k] + 2 + o(k + 2) * 1.4, 1);
    return s.done();
  }
  if (kind === 'bat') {
    const P = ramp('#100810', '#201020', '#341a30', '#4a2644', '#663858'), MEM = ramp('#2a0a14', '#40121e', '#5a1c2a');
    const wy = run ? [2, 12, 26, 14][ph] : [8, 11][f % 2], cy = 20, cx = 30;
    for (const sd of [-1, 1]) {
      const sx = cx + sd * 4, tip = [cx + sd * 29, wy], mid = [cx + sd * 17, (wy + cy) / 2 - 4];
      s.poly([[sx, cy - 4], mid, tip, [cx + sd * 26, wy + 7], [cx + sd * 22, wy + 9], [cx + sd * 19, cy + 3], [cx + sd * 14, cy + 1], [cx + sd * 10, cy + 3], [sx, cy + 4]], (nx, ny, x, y) => MEM[clamp(Math.round(1.6 - ny * .8 + (hash(x, y) > .85 ? .6 : 0)), 0, 2)]);
      s.line(sx, cy - 4, mid[0], mid[1], P[4]); s.line(mid[0], mid[1], tip[0], tip[1], P[4]); s.line(mid[0], mid[1], cx + sd * 19, cy + 3, P[3]); s.line(mid[0], mid[1], cx + sd * 26, wy + 7, P[3]);
      s.line(mid[0], mid[1], mid[0] + sd * 2, mid[1] - 3, BONE[2]); // hooked thumb claw
      for (const [x, y] of [[cx + sd * 15, cy], [cx + sd * 15, cy + 1], [cx + sd * 16, cy + 1]]) s.C[y * s.w + x] = null; // a tear in the membrane
    }
    s.ell(cx, cy + 2, 5, 7, (nx, ny, x, y) => furOf(P, lit(P, nx, ny, 0), x, y));
    s.ell(cx, cy - 6, 5, 4.2, (nx, ny) => lit(P, nx, ny, .1));
    s.poly([[cx - 5, cy - 7], [cx - 5, cy - 17], [cx - 1, cy - 9]], (nx) => nx < 0 ? P[3] : hexv('#7a3a4a')); s.poly([[cx + 1, cy - 9], [cx + 5, cy - 17], [cx + 5, cy - 7]], (nx) => nx > 0 ? P[3] : hexv('#7a3a4a'));
    s.poly([[cx - 3, cy - 3], [cx + 3, cy - 3], [cx + 2, cy], [cx - 2, cy]], hexv('#5a0a10')); fang(s, cx - 2, cy - 3, 3); fang(s, cx + 1, cy - 3, 3);
    eyeFierce(s, cx - 3, cy - 7, '#ff2020', P[0]); eyeFierce(s, cx + 3, cy - 7, '#ff2020', P[0]);
    for (const sd of [-1, 1]) { s.line(cx + sd * 2, cy + 8, cx + sd * 3, cy + 12, P[2]); s.px(cx + sd * 4, cy + 12, BONE[2]); }
    return s.done();
  }
  if (kind === 'bull') {
    // a bull demon on two legs, seen from the front: horns, a ring in its nose, a scarred chest, fists like stones
    const R = ramp('#24100c', '#3e1c16', '#5a2c20', '#7a402e', '#9a5a40', '#ba7a58'), M = ramp('#120808', '#1e0e0c', '#2c1612'), CL = ramp('#4a0c0c', '#7a1a16', '#a82a20'), GD = ramp('#6a4a14', '#b08a2a', '#e8c450');
    const st = run ? [1, 0, -1, 0][ph] : 0, b = bob;
    // legs bent back like a beast's, cloven hooves
    for (const [x, sd] of [[24, -1], [38, 1]]) { const lift = st * sd > 0 ? -2 : 0; limb(s, [[x, 52 + b], [x + sd * 2, 62 + b], [x - sd, 70 + b + lift], [x, 76 + lift]], 5, 3, (nx, ny, X, Y) => furOf(R, lit(R, nx, ny, sd < 0 ? .05 : -.1), X, Y)); s.rect(x - 3, 76 + lift, 7, 3, M[0]); s.px(x, 77 + lift, M[2]); }
    // loincloth on a gold-studded belt
    s.poly([[20, 46 + b], [42, 46 + b], [40, 60 + b], [31, 64 + b], [22, 60 + b]], (nx, ny, x) => (x % 5 === 0) ? CL[0] : lit(CL, nx, ny, .1));
    s.rect(19, 45 + b, 24, 3, GD[1]); for (let x = 21; x < 42; x += 4) s.px(x, 46 + b, GD[2]);
    // torso: a heavy V, chest and belly drawn in, a mane over the shoulders
    s.poly([[11, 24 + b], [51, 24 + b], [44, 46 + b], [18, 46 + b]], (nx, ny, x, y) => { let c = furOf(R, lit(R, nx * .6, ny * .5, .12), x, y); if (y === 34 + b && Math.abs(x - 31) < 10) c = R[1]; if (x === 31 && y > 26 + b) c = R[2]; if ((y === 39 + b || y === 43 + b) && Math.abs(x - 31) < 6) c = R[2]; return c; });
    s.ell(31, 24 + b, 17, 5, (nx, ny, x, y) => furOf(M, ny < 0 ? M[1] : M[2], x, y));
    for (let k = 0; k < 3; k++) s.line(36 + k * 2, 28 + b + k, 41 + k * 2, 35 + b + k, hexv('#c0806a'));
    // arms hanging, fists clenched, gold bracers
    for (const [x, sd] of [[11, -1], [51, 1]]) { const sw2 = run ? -st * sd : 0; limb(s, [[x, 26 + b], [x + sd * 3, 38 + b + sw2], [x + sd * 2, 50 + b + sw2]], 5, 4, (nx, ny, X, Y) => furOf(R, lit(R, nx, ny, sd < 0 ? .1 : -.05), X, Y)); s.rect(x + sd * 3 - 4, 43 + b + sw2, 8, 3, GD[1]); s.ell(x + sd * 2, 53 + b + sw2, 4.2, 4, (nx, ny) => lit(R, nx, ny, 0)); }
    // head: a broad skull, pale muzzle, nose ring, horns sweeping out and up
    const hy = 15 + b;
    for (const sd of [-1, 1]) limb(s, [[31 + sd * 7, hy - 4], [31 + sd * 15, hy - 8], [31 + sd * 21, hy - 15], [31 + sd * 20, hy - 20]], 3, .8, (nx, ny, X, Y, u) => u > .8 ? hexv('#3a3028') : BONE[nx * sd < 0 ? 3 : 1]);
    for (const sd of [-1, 1]) s.poly([[31 + sd * 8, hy - 1], [31 + sd * 14, hy - 2], [31 + sd * 9, hy + 2]], R[2]);
    s.ell(31, hy, 9, 8.5, (nx, ny, x, y) => furOf(R, lit(R, nx, ny, .08), x, y));
    s.ell(31, hy + 7, 6.5, 4.5, (nx, ny) => ny < -.3 ? hexv('#a8786a') : hexv('#8a5c50'));
    s.px(29, hy + 7, M[0]); s.px(33, hy + 7, M[0]); s.ell(31, hy + 10, 2.2, 1.6, (nx, ny) => ny < 0 ? null : GD[2]);
    s.line(23, hy - 4, 28, hy - 2, M[0]); s.line(39, hy - 4, 34, hy - 2, M[0]);
    eyeFierce(s, 26, hy + 1, '#ff3020', M[0]); eyeFierce(s, 36, hy + 1, '#ff3020', M[0]);
    for (let k = 0; k < 5; k++) s.px(28 + k * 1.5, hy - 8 - (k % 2), M[1]);
    return s.done();
  }
  if (kind === 'mosquito') {
    const D = ramp('#0a080c', '#18141c', '#2a222e', '#3e3444', '#5a4c62'), BL = ramp('#4a0a10', '#7a1218', '#b0202a', '#e04a4a', '#ff9a9a'), WG = ramp('#3a2a34', '#5a4652', '#86707c');
    const wv = run ? ph % 2 : f % 2;
    for (const [ox, a, sh] of [[-3, wv ? -.9 : -.2, 0], [1, wv ? -.5 : .15, 1]]) { const bx = 38 + ox, by = 15; s.poly([[bx, by], [bx - 12 + Math.sin(a) * 9, by - 14 + Math.cos(a) * 2], [bx - 22 + Math.sin(a) * 11, by - 9 + Math.cos(a) * 4], [bx - 9, by + 1]], (nx, ny, x, y) => (x + y * 2) % 7 === 0 ? BL[1] : WG[clamp(Math.round(1 + sh - ny * .7), 0, 2)]); }
    // legs: long, jointed, spiked
    for (let k = 0; k < 3; k++) { const x = 36 + k * 3, sway = Math.sin(f * 1.3 + k) * 1.2, kx = x - 7 + k * 3 + sway, fx = x - 10 + k * 6 + sway; s.line(x, 22, kx, 31, D[3]); s.line(kx, 31, fx, 48, D[2]); s.px(kx, 31, BL[2]); s.px(kx - 1, 36, D[4]); s.px(fx + 1, 42, D[4]); }
    // a bloated abdomen glowing with drunk blood, banded black
    for (let k = 0; k < 6; k++) s.ell(30 - k * 4, 25 + k * .8, 5 - k * .4, 4.6 - k * .3, (nx, ny) => k % 2 ? lit(D, nx, ny, 0) : (ny < -.3 ? BL[4] : lit(BL, nx, ny, .1)));
    s.ell(39, 18, 6, 5.4, (nx, ny, x, y) => hash(x, y) > .8 ? D[4] : lit(D, nx, ny, .1));
    for (let k = 0; k < 5; k++) s.px(36 + k * 1.5, 12.5 - (k % 2), D[3]);
    s.ell(46.5, 17, 3.8, 3.6, (nx, ny) => lit(D, nx, ny, 0)); s.ell(48, 16.5, 2.4, 2.4, (nx, ny) => ny < -.2 ? BL[4] : BL[2]); s.px(48, 15, hexv('#ffffff'));
    limb(s, [[50, 19], [56, 22], [63, 26]], 1.1, .5, (nx, ny, x, y, u) => u > .85 ? BL[3] : D[1]);
    for (let k = 0; k < 2; k++) s.line(49, 14 - k, 55, 9 - k * 2, D[3]);
    return s.done();
  }
}
