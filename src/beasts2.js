// New beasts after Ahn's references (style only, own drawings): the white tiger, the white spider and its brood mother,
// the silver-maned howler, the two-winged demon panther, the netherworld python. Each faces right; frames 0-3 move, 4-5 idle;
// feet on the bottom row. A king (a boss whose name has "Vương") is washed red by the game, so one drawing serves both.
'use strict';
Object.assign(BEAST, {
  baho: { w: 90, h: 56, sh: 26, label: 58, name: 'Bạch hổ', eyes: [[74, 22, '#ffc030']] },
  nhenbach: { w: 86, h: 56, sh: 28, label: 56, name: 'Nhện bạch', eyes: [[66, 30, '#1a1a1a']] },
  nganmao: { w: 92, h: 60, sh: 26, label: 62, name: 'Ngân Mao Hống', eyes: [[77, 24, '#d070ff']] },
  songduc: { w: 100, h: 74, sh: 28, label: 76, name: 'Song Dực Ma Báo', eyes: [[84, 38, '#ff60e0']] },
  uminh: { w: 84, h: 80, sh: 26, label: 82, name: 'U Minh Cự Mãng', eyes: [[62, 22, '#f0ff60']] },
});
// a four-legged walker's leg: thigh, shin, a paw with claws; R is the fur ramp
function b2Leg(s, R, x, y, len, r, ang, near, claw = BONE[3]) {
  const dx = Math.sin(ang) * len * .5;
  limb(s, [[x, y], [x + dx * .35, y + len * .5], [x + dx, y + len - 1]], r, r * .7, (nx, ny, X, Y) => furOf(R, Y > y + len - 3 ? R[near ? 2 : 1] : near ? lit(R, nx, ny, -.1) : R[1], X, Y));
  s.ell(x + dx + 1, y + len - 1, r * .95, 1.6, near ? R[3] : R[1]); for (let k = 0; k < 3; k++) s.px(x + dx + r * .9 - k * 1.3 + 1, y + len, claw);
}
const furSoft = (R, c, x, y) => { const h = hash(x * 3, y * 7); return h < .07 ? mixv(c, R[0], .3) : h > .95 ? mixv(c, R[R.length - 1], .3) : c; };
const B2 = {
  // a white tiger: pale fur shaded blue-grey, black stripes, a heavy head with a white ruff, the tail up in an S
  baho(f) {
    const B = BEAST.baho, s = Spr(B.w, B.h), run = f < 4, ph = f % 4, bob = run ? [0, -1, 0, 1][ph] : f % 2, sw = run ? [.75, .2, -.75, -.2][ph] : 0;
    const R = ramp('#5a6474', '#8a94a4', '#b4bcc8', '#d4dae2', '#eef0f4', '#ffffff'), K = hexv('#16141a'), K2 = hexv('#3a3a46');
    const stripe = (x, y) => { const m = ((x - y * .45 + hash(x >> 3, 1) * 2) % 10 + 10) % 10, top = hash(Math.floor((x - y * .45) / 10), 7); return m < 1.4 && y < 36 - top * 8 ? K : m < 2.2 && y < 34 - top * 8 ? K2 : null; };
    // tail: a thick S rising behind, ringed black
    const tw = run ? [0, 1, 0, -1][ph] : f % 2 ? 1 : -1;
    limb(s, [[16, 26 + bob], [9, 22 + bob], [7, 14 + bob + tw], [11, 8 + tw], [14, 5 + tw]], 3.2, 2, (nx, ny, x, y, u) => (Math.floor(u * 9) % 2 && u > .15) ? K : lit(R, nx, ny, .1));
    b2Leg(s, R, 24, 34 + bob, 20, 3.8, -sw, 0); b2Leg(s, R, 58, 33 + bob, 21, 4, sw, 0);
    // the body: long and low, the back line rising to the shoulders
    s.ell(40, 29 + bob, 25, 12, (nx, ny, x, y) => { const st = ny > -.85 && ny < .35 ? stripe(x, y) : null; return st || furSoft(R, ny > .45 ? R[4] : lit(R, nx * .4, ny, .05), x, y); });
    s.ell(60, 25 + bob, 13, 12, (nx, ny, x, y) => { const st = ny < .5 && nx < .6 ? stripe(x + 3, y) : null; return st || furSoft(R, ny > .5 ? R[4] : lit(R, nx * .5, ny, .08), x, y); });
    b2Leg(s, R, 30, 35 + bob, 20, 4.2, sw, 1); b2Leg(s, R, 64, 34 + bob, 21, 4.4, -sw, 1);
    for (let k = 0; k < 3; k++) s.line(62 + k * 2, 31 + bob + k, 60 + k * 2, 42 + bob, K); // stripes down the near shoulder
    // the head: broad cheeks with a white ruff, ears with dark backs, muzzle, jaws open on long fangs
    const hx = 73, hy = 22 + bob, open = run ? 1 + (ph % 2) : f % 2 ? 2 : 0;
    s.ell(hx - 4, hy + 3, 9, 10, (nx, ny, x, y) => furSoft(R, R[ny > 0 ? 5 : 4], x, y)); // ruff
    for (const ex of [hx - 5, hx + 2]) { s.poly([[ex - 3, hy - 6], [ex - 1, hy - 12], [ex + 3, hy - 6]], (nx) => nx < 0 ? R[4] : K); s.px(ex, hy - 8, hexv('#e8a0a8')); }
    s.ell(hx, hy - 1, 10.5, 9, (nx, ny, x, y) => { const v = Math.sin((x - hx) * 1.1); return ny < -.2 && Math.abs(nx) > .4 && v > .7 ? K : furSoft(R, lit(R, nx, ny, .12), x, y); });
    for (const d of [-2, 0, 2]) s.line(hx + d, hy - 8, hx + d * .6, hy - 5, K); // the "king" bars on the brow
    s.poly([[hx + 4, hy - 1], [hx + 13, hy + 1], [hx + 14, hy + 4], [hx + 5, hy + 5]], (nx, ny) => ny < 0 ? R[5] : R[4]);
    s.ell(hx + 13, hy + 1, 1.8, 1.3, hexv('#d07888')); s.px(hx + 12, hy + 3, K);
    s.poly([[hx + 5, hy + 5], [hx + 14, hy + 4], [hx + 13, hy + 7 + open], [hx + 6, hy + 8 + open]], hexv('#6a1418')); s.line(hx + 7, hy + 6 + open, hx + 12, hy + 6 + open, hexv('#c84040'));
    s.poly([[hx + 5, hy + 8 + open], [hx + 13, hy + 7 + open], [hx + 11, hy + 10 + open], [hx + 5, hy + 11 + open]], (nx, ny) => lit(R, nx, ny, .15));
    fang(s, hx + 7, hy + 5, 3); fang(s, hx + 12, hy + 4, 3); fang(s, hx + 8, hy + 8 + open, 2, -1);
    for (let k = 0; k < 3; k++) s.line(hx + 9, hy + 3 + k, hx + 17, hy + 1 + k * 2, mixv(R[2], [255, 255, 255], .4)); // whiskers
    eyeFierce(s, hx + 2, hy - 2, '#ffc030', K);
    return s.done();
  },
  // a white spider: porcelain-white body, jade bands at every joint, orange-tipped legs and fangs, a cluster of black eyes
  nhenbach(f) {
    const B = BEAST.nhenbach, s = Spr(B.w, B.h), run = f < 4, ph = f % 4;
    const P = ramp('#6a7478', '#9aa4a8', '#c4ccce', '#e2e8e8', '#f4f8f8', '#ffffff'), J = ramp('#1e6a5a', '#3aa088', '#7ad8c0'), OR = hexv('#e08a3a'), OR2 = hexv('#ffc080'), BK = hexv('#101012');
    const o = k => run ? Math.sin(ph * 1.57 + k * 1.9) * 3 : Math.sin(f * 2 + k) * .6;
    const FX = [4, 18, 66, 82], KX = [12, 26, 58, 72], KY = [10, 4, 3, 9];
    const leg = (bx, by, kx, ky, fx, near) => {
      limb(s, [[bx, by], [kx, ky]], near ? 2.6 : 2.2, 2, (nx, ny) => near ? lit(P, nx, ny, .05) : P[1]);
      limb(s, [[kx, ky], [(kx + fx) / 2, (ky + 53) / 2 - 2], [fx, 53]], near ? 2 : 1.7, .8, (nx, ny, x, y, u) => u > .82 ? (u > .93 ? OR2 : OR) : near ? lit(P, nx, ny, 0) : P[1]);
      s.ell(kx, ky, near ? 2.6 : 2.2, near ? 2.2 : 1.8, near ? J[2] : J[1]); s.px(kx - 1, ky - 1, near ? hexv('#d0fff0') : J[2]); s.px(bx, by, J[1]);
    };
    for (let k = 0; k < 4; k++) leg(48 + k * 1.5, 33, KX[k] + o(k), KY[k], FX[k] + o(k) * 1.3, 0);
    // the abdomen: a big pale egg, jade chevrons down its back, ridged at the rear
    s.ell(30, 30, 19, 15, (nx, ny, x, y) => { const ch = Math.abs((x - 30) * .25) + (y - 22) * .9; if (ny < .55 && Math.abs(nx) < .5 && Math.abs((ch % 5) - 2.5) < .6) return J[ny < 0 ? 2 : 1]; return lit(P, nx, ny, .08); });
    for (let k = 0; k < 5; k++) s.px(12 + k, 30 - k * 2, P[1]);
    // the head and body: a smooth carapace with a jade crown, a cluster of shining black eyes
    s.ell(55, 33, 11, 9, (nx, ny) => ny < -.55 && Math.abs(nx) < .4 ? J[1] : lit(P, nx, ny, .1));
    s.ell(55, 25.5, 4, 1.6, J[2]); s.px(55, 24, hexv('#e0fff8'));
    for (const [x, y, r] of [[62, 29, 1.6], [65, 30, 1.6], [61, 32, 1.2], [66, 33, 1.2], [63, 34, 1], [67, 28, 1]]) { s.ell(x, y, r, r, BK); s.px(x - .5, y - .5, hexv('#a8b8c0')); }
    // fangs: curved, orange at the points
    for (const [x, c] of [[61, P[3]], [66, P[4]]]) { limb(s, [[x, 38], [x + 2, 42], [x + 1, 46]], 1.6, .7, (nx, ny, X, Y, u) => u > .6 ? OR : c); }
    for (let k = 0; k < 4; k++) leg(50 + k, 35, KX[k] + 3 + o(k + 2), KY[k] + 4, FX[k] + 2 + o(k + 2) * 1.3, 1);
    return s.done();
  },
  // a wolf-like howler: dark violet hide, a great silver-lavender mane down the neck and a plumed silver tail
  nganmao(f) {
    const B = BEAST.nganmao, s = Spr(B.w, B.h), run = f < 4, ph = f % 4, bob = run ? [0, -1, 0, 1][ph] : f % 2, sw = run ? [.8, .2, -.8, -.2][ph] : 0;
    const R = ramp('#140c1e', '#22162e', '#322242', '#443058', '#5a4270', '#74588c'), M = ramp('#5a5270', '#8a82a4', '#b4aecc', '#d8d4ea', '#f0eefa', '#ffffff');
    const tw = run ? [0, 1, 0, -1][ph] : f % 2;
    // the tail: a plume of silver hair swept up and back
    for (let k = 0; k < 9; k++) { const t = k / 8; limb(s, [[18, 30 + bob], [9 - t * 2, 24 + bob - t * 3 + tw], [4 + t * 3, 14 + bob - t * 4 + tw], [8 + t * 6, 8 + tw - t * 2]], 5.4 - t * 2.4, 1.4, (nx, ny, x, y, u) => furSoft(M, lit(M, nx, ny, .1 - u * .2), x, y)); }
    b2Leg(s, R, 26, 36 + bob, 20, 3.4, -sw, 0); b2Leg(s, R, 60, 35 + bob, 21, 3.6, sw, 0);
    s.ell(42, 32 + bob, 23, 10.5, (nx, ny, x, y) => furOf(R, ny > .4 ? R[1] : lit(R, nx * .4, ny, -.02), x, y));
    // the mane: a cloud of silver over the shoulders and neck, long locks falling down the chest and back
    s.ell(60, 25 + bob, 15, 13, (nx, ny, x, y) => furSoft(M, lit(M, nx * .6, ny, .1), x, y));
    for (let k = 0; k < 22; k++) { const a = -2.9 + k * .2, x0 = 60 + Math.cos(a) * 11, y0 = 25 + bob + Math.sin(a) * 10, x1 = x0 - 5 - hash(k, 1) * 4, y1 = y0 + 6 + hash(k, 2) * 6;
      limb(s, [[x0, y0], [(x0 + x1) / 2 + 1, (y0 + y1) / 2], [x1, y1]], 2.8, .7, (nx, ny, x, y, u) => M[clamp(Math.round(4.2 - u * 2.2 - nx * .6 + (k % 3 === 0 ? -1 : 0)), 0, 5)]); }
    b2Leg(s, R, 32, 37 + bob, 20, 3.8, sw, 1); b2Leg(s, R, 66, 36 + bob, 21, 4, -sw, 1, M[4]);
    // the head: long muzzle, swept-back ears, a silver brow, jaws open in a howl
    const hx = 76, hy = 24 + bob, open = run ? 1 + ph % 2 : f % 2 ? 3 : 1;
    s.poly([[hx - 6, hy - 6], [hx - 9, hy - 15], [hx - 2, hy - 8]], (nx) => nx < 0 ? M[3] : R[1]); s.poly([[hx - 1, hy - 7], [hx, hy - 16], [hx + 4, hy - 7]], (nx) => nx < 0 ? M[4] : R[2]);
    s.ell(hx, hy - 1, 8, 7, (nx, ny, x, y) => furOf(R, ny < -.3 ? M[2] : lit(R, nx, ny, .1), x, y));
    s.poly([[hx + 4, hy - 3], [hx + 14, hy], [hx + 15, hy + 3], [hx + 5, hy + 4]], (nx, ny) => ny < 0 ? R[4] : R[3]); s.ell(hx + 14.5, hy + .5, 1.6, 1.3, hexv('#0a060c'));
    s.poly([[hx + 5, hy + 4], [hx + 15, hy + 3], [hx + 13, hy + 6 + open], [hx + 5, hy + 7 + open]], hexv('#5a1030'));
    s.poly([[hx + 4, hy + 7 + open], [hx + 13, hy + 6 + open], [hx + 11, hy + 9 + open], [hx + 4, hy + 10 + open]], (nx, ny) => lit(R, nx, ny, .1));
    fang(s, hx + 7, hy + 4, 3); fang(s, hx + 12, hy + 3, 3); fang(s, hx + 9, hy + 7 + open, 2, -1);
    for (let k = 0; k < 5; k++) s.px(hx - 6 + k * 2, hy + 6 + (k % 2), M[4]); // silver beard under the jaw
    eyeFierce(s, hx + 2, hy - 2, '#d070ff', R[0]);
    return s.done();
  },
  // a demon panther: sleek violet body, glowing veins, two bat wings raised over its back and beating as it runs
  songduc(f) {
    const B = BEAST.songduc, s = Spr(B.w, B.h), run = f < 4, ph = f % 4, bob = run ? [0, -1, 0, 1][ph] : f % 2, sw = run ? [.8, .2, -.8, -.2][ph] : 0;
    const R = ramp('#120820', '#1e0e34', '#2e1a4c', '#422a66', '#5a3c84', '#7a58a8'), V = hexv('#e070ff'), WG = ramp('#1a0a2a', '#2c1448', '#44206a', '#5e3090', '#8250b8'), HN = ramp('#2a2030', '#5a5064', '#9a90a4');
    const beat = run ? [-.5, .1, .6, .1][ph] : (f % 2 ? .15 : 0);
    // the far wing, then the near one: a fan of bony fingers with membrane between, raised high
    const wing = (bx, by, near) => { const lift = beat * (near ? 1 : .8), tips = [[-30, -30], [-14, -40], [4, -38], [14, -26]].map(([dx, dy]) => [bx + dx * (near ? 1 : .85), by + dy * (1 - lift * .4) + lift * 8]);
      s.poly([[bx, by], ...tips, [bx + 12, by - 6]], (nx, ny, x, y) => { const vein = ((x - bx) * 3 + (y - by) * 2 + 400) % 13 < 1; return vein ? WG[near ? 4 : 3] : lit(WG, nx, ny, near ? .05 : -.15); });
      for (const t of tips) { limb(s, [[bx, by], [(bx + t[0]) / 2, (by + t[1]) / 2 - 2], t], near ? 1.6 : 1.3, .6, near ? HN[2] : HN[1]); s.px(t[0], t[1] - 1, HN[2]); } };
    wing(52, 34 + bob, 0);
    const tw = run ? [0, 1, 0, -1][ph] : f % 2;
    limb(s, [[18, 46 + bob], [9, 44 + bob], [4, 38 + bob + tw], [3, 31 + tw], [7, 28 + tw]], 2.4, 1.2, (nx, ny) => lit(R, nx, ny, .05));
    s.poly([[5, 30 + tw], [9, 25 + tw], [10, 30 + tw]], V);
    b2Leg(s, R, 28, 50 + bob, 22, 3.6, -sw, 0, V); b2Leg(s, R, 64, 49 + bob, 23, 3.8, sw, 0, V);
    s.ell(46, 46 + bob, 24, 10, (nx, ny, x, y) => { const vein = Math.abs(Math.sin(x * .4 + y * .15)) < .08 && ny < .3; return vein ? V : furOf(R, ny > .45 ? R[1] : lit(R, nx * .4, ny, .02), x, y); });
    s.ell(66, 42 + bob, 11, 10, (nx, ny, x, y) => furOf(R, lit(R, nx * .5, ny, .06), x, y));
    wing(56, 36 + bob, 1);
    b2Leg(s, R, 34, 51 + bob, 22, 4, sw, 1, V); b2Leg(s, R, 70, 50 + bob, 23, 4.2, -sw, 1, V);
    // the head: a panther's flat skull, two short horns, a snarl
    const hx = 82, hy = 38 + bob, open = run ? 1 : f % 2 ? 2 : 0;
    for (const [x, c] of [[hx - 5, HN[1]], [hx, HN[2]]]) limb(s, [[x, hy - 5], [x - 3, hy - 11], [x - 7, hy - 14]], 1.6, .5, c);
    s.poly([[hx - 7, hy - 4], [hx - 8, hy - 10], [hx - 3, hy - 5]], R[3]);
    s.ell(hx, hy, 8, 6.5, (nx, ny, x, y) => furOf(R, lit(R, nx, ny, .1), x, y));
    s.poly([[hx + 4, hy - 2], [hx + 12, hy], [hx + 12, hy + 3], [hx + 4, hy + 4]], (nx, ny) => ny < 0 ? R[5] : R[4]); s.px(hx + 12, hy + 1, hexv('#0a0410'));
    s.poly([[hx + 4, hy + 4], [hx + 12, hy + 3], [hx + 11, hy + 5 + open], [hx + 5, hy + 6 + open]], hexv('#5a0c40'));
    fang(s, hx + 6, hy + 3, 3); fang(s, hx + 10, hy + 3, 3);
    eyeFierce(s, hx + 2, hy - 1, '#ff60e0', R[0]); s.px(hx + 3, hy - 3, V);
    return s.done();
  },
  // a python of the netherworld: teal coils heaped on the ground, the neck reared, a finned crest and two swept horns
  uminh(f) {
    const B = BEAST.uminh, s = Spr(B.w, B.h), run = f < 4, ph = f % 4;
    const G = ramp('#06201e', '#0c3634', '#145250', '#1e706a', '#348e86', '#5cb2a8'), BEL = ramp('#7a9a8a', '#b8d4c4', '#e4f4ea'), DK = hexv('#041412'), FIN = ramp('#1a5a6a', '#3a96a8', '#8ad8e0', '#d8fbff');
    const sway = run ? [0, 1, 0, -1][ph] : f % 2 ? .6 : -.6;
    const scale = (nx, ny, x, y, u) => { const d = ((x + y * 2) % 8 + 8) % 8, dd = ((x - y * 2) % 8 + 8) % 8; if (ny > .5) return BEL[ny > .8 ? 0 : 1]; if (d === 0 && dd === 0) return G[5]; if (d === 0 || dd === 0) return lit(G, nx * .4, ny, -.08); return lit(G, nx * .4, ny, .1); };
    // the coils: two loops stacked, thick, the tail tip curling out at the front
    const ring = (cx, cy, rx, ry, a0, a1, r0, r1) => { const pts = []; for (let k = 0; k <= 24; k++) { const a = a0 + (a1 - a0) * k / 24; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } limb(s, pts, r0, r1, scale); };
    ring(38, 66, 28, 9, 3.6, 9.4, 7.5, 7);
    limb(s, [[64, 70], [72, 72], [79, 69], [80, 65]], 4, 1, scale);
    ring(36, 58, 20, 7, 3.4, 9, 7, 6.5);
    // the neck rising from the top coil, swaying
    limb(s, [[30, 54], [40 + sway * .3, 46], [48 + sway * .6, 36], [54 + sway, 26]], 7, 5.5, (nx, ny, x, y, u) => nx < -.6 ? BEL[nx < -.85 ? 0 : 1] : scale(nx, ny * .3, x, y, u));
    const hx = 58 + sway, hy = 20;
    // the crest: a fan of fin rays behind the head, translucent tips
    for (let k = 0; k < 7; k++) { const a = -2.6 + k * .32, x1 = hx - 6 + Math.cos(a) * 15, y1 = hy + 2 + Math.sin(a) * 13; limb(s, [[hx - 4, hy + 2], [x1, y1]], 2.2, 1, (nx, ny, x, y, u) => FIN[u > .75 ? 3 : u > .4 ? 2 : 1]); }
    s.ell(hx - 6, hy + 2, 6, 6, (nx, ny) => FIN[ny < 0 ? 1 : 0]);
    // the horns, swept back
    for (const [dx, c] of [[-2, BONE[1]], [2, BONE[2]]]) limb(s, [[hx + dx, hy - 5], [hx + dx - 5, hy - 10], [hx + dx - 11, hy - 12]], 1.5, .4, c);
    // the head: a long flat wedge, pale lips, jaws parted on fangs, a forked tongue
    s.poly([[hx - 6, hy - 4], [hx, hy - 7], [hx + 10, hy - 4], [hx + 13, hy], [hx + 11, hy + 3], [hx - 4, hy + 4]], (nx, ny, x, y) => ny < -.4 ? G[5] : ((x + y) % 5 === 0 ? G[2] : lit(G, nx, ny, .12)));
    s.poly([[hx - 2, hy + 4], [hx + 11, hy + 3], [hx + 9, hy + 7], [hx - 1, hy + 7]], (nx, ny) => ny < 0 ? BEL[2] : BEL[1]);
    s.line(hx + 1, hy + 4, hx + 11, hy + 3, DK); fang(s, hx + 8, hy + 3, 3); fang(s, hx + 4, hy + 4, 2);
    if (f % 2 === 0) { s.line(hx + 12, hy + 3, hx + 16, hy + 4, hexv('#e03050')); s.px(hx + 17, hy + 3, hexv('#e03050')); s.px(hx + 17, hy + 5, hexv('#e03050')); }
    s.ell(hx + 4, hy - 2, 2, 1.6, hexv('#f0ff60')); s.px(hx + 4, hy - 2, DK); s.line(hx + 1, hy - 4, hx + 6, hy - 4, DK);
    return s.done();
  },
};
{ const beast0 = beast; beast = (kind, f = 4) => B2[kind] ? B2[kind](f) : beast0(kind, f); }
console.assert(Object.keys(B2).every(k => BEAST[k] && beast(k, 0).width === BEAST[k].w), 'new beasts');
