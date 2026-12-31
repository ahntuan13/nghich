// The new beasts drawn again to look dangerous and true to their bodies: shapes are painted as smooth paths at three
// times the size, then shrunk to pixels with a posterised palette and a dark outline. Side view, facing right.
// Frames 0-3 move, 4-5 idle; feet on the bottom row. Replaces the first drawings of beasts2.js under the same keys.
'use strict';
const VK = 3;
function vecSprite(w, h, paint) {
  const big = document.createElement('canvas'); big.width = w * VK; big.height = h * VK; const g = big.getContext('2d'); g.scale(VK, VK); g.lineJoin = g.lineCap = 'round'; paint(g);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(big, 0, 0, w, h);
  const im = q.getImageData(0, 0, w, h), d = im.data, A = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { const a = d[i * 4 + 3]; if (a < 120) { d[i * 4 + 3] = 0; continue; } A[i] = 1; for (let j = 0; j < 3; j++) d[i * 4 + j] = Math.min(255, Math.round(d[i * 4 + j] / 12) * 12); d[i * 4 + 3] = 255; }
  // a dark outline, tinted by the colour it borders, heavier below
  const O = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (A[i]) continue; let n = -1; for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && A[yy * w + xx]) { n = yy * w + xx; break; } }
    if (n < 0) continue; for (let j = 0; j < 3; j++) O[i * 4 + j] = Math.round(d[n * 4 + j] * .22 + 8); O[i * 4 + 3] = 255; }
  q.putImageData(new ImageData(O, w, h), 0, 0); c.hdp = { p: 4, vec: paint }; return c;
}
// paint helpers: a tapered limb through points, a gradient that lights from above, a closed smooth blob
const vLimb = (g, pts, w0, w1, fill) => { let tot = 0; const L = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
  g.fillStyle = fill; let acc = 0; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.ceil(L[i - 1] * 3); for (let k = 0; k <= n; k++) { const t = k / n, u = (acc + L[i - 1] * t) / tot, r = (w0 + (w1 - w0) * u) / 2; g.beginPath(); g.arc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, 0, 7); g.fill(); } acc += L[i - 1]; } };
const vGrad = (g, y0, y1, ...cols) => { const gr = g.createLinearGradient(0, y0, 0, y1); cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c)); return gr; };
const vRad = (g, x, y, r, c0, c1) => { const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; };
const vPath = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 6) g.bezierCurveTo(...p); else if (p.length === 4) g.quadraticCurveTo(...p); else g.lineTo(p[0], p[1]); } g.closePath(); };
// a leg of a big cat or wolf: shoulder/hip, elbow/knee, wrist/hock, paw; swing turns it about the top joint
const vLeg = (g, top, mids, ang, w0, w1, fill, paw, claw) => {
  const [ax, ay] = top, rot = ([x, y]) => [ax + (x - ax) * Math.cos(ang) - (y - ay) * Math.sin(ang), ay + (x - ax) * Math.sin(ang) + (y - ay) * Math.cos(ang)];
  const P = [top, ...mids.map(rot)], end = P[P.length - 1]; const gy = Math.max(end[1], 0); vLimb(g, P, w0, w1, fill);
  g.fillStyle = paw; g.beginPath(); g.ellipse(end[0] + 1.2, gy, w1 * .75, w1 * .42, 0, 0, 7); g.fill();
  if (claw) { g.strokeStyle = claw; g.lineWidth = .7; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(end[0] + 1 + k * 1.1, gy + .6); g.lineTo(end[0] + 2.4 + k * 1.1, gy + 1.8); g.stroke(); } }
};
// glowing eye: a slanted almond with a slit pupil under a heavy brow
const vEye = (g, x, y, r, col, slant = .35) => { g.save(); g.translate(x, y); g.rotate(slant); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, r * 1.5, r * .8, 0, 0, 7); g.fill();
  g.fillStyle = '#0a0406'; g.beginPath(); g.ellipse(.2, 0, r * .32, r * .75, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-r * .9, -r * .55, r * .5, r * .4); g.restore();
  g.strokeStyle = '#0a0406'; g.lineWidth = r * .8; g.beginPath(); g.moveTo(x - r * 1.9, y - r * 1.5); g.lineTo(x + r * 1.6, y - r * .3); g.stroke(); };
const vFang = (g, x, y, len, dir = 1, w = 1.3) => { g.fillStyle = '#f4eedc'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.lineTo(x + .3, y + len * dir); g.closePath(); g.fill(); };

const BIGCAT = {
  baho: { base: ['#f4f6fa', '#d4dae4', '#98a2b4', '#5c6476'], belly: '#ffffff', stripe: '#121016', eye: '#ffc23a', nose: '#c87884' },
  hovuong: { base: ['#ffb24a', '#e8802a', '#b04e14', '#6a2808'], belly: '#fbe6c4', stripe: '#160a06', eye: '#ffe23a', nose: '#7a3a2a' },
};
// a great cat on the prowl: shoulders high and heavy, head low, jaws open in a snarl; stripes across body, legs and tail
function paintCat(g, k, f) {
  const P = BIGCAT[k], run = f < 4, ph = f % 4, bob = run ? [0, -.8, 0, .8][ph] : (f % 2) * .5, sw = run ? [.42, .12, -.42, -.12][ph] : 0, G = 62, B = P.base;
  g.translate(0, bob);
  const fill = vGrad(g, 16, 48, B[0], B[1], B[2]), far = vGrad(g, 30, 62, B[2], B[3]);
  // the tail: long, low, the tip curling up
  const tw = run ? [0, 1.5, 0, -1.5][ph] : (f % 2 ? 1 : -1);
  vLimb(g, [[20, 31], [10, 37], [4, 33 + tw], [3, 24 + tw], [8, 19 + tw]], 5, 2.6, fill);
  g.strokeStyle = P.stripe; g.lineWidth = 1.8; for (const [x, y] of [[12, 36], [6, 35], [4, 29], [5, 24], [8, 20]]) { g.beginPath(); g.moveTo(x - 2, y - 2 + tw * (y < 30)); g.lineTo(x + 2, y + 2 + tw * (y < 30)); g.stroke(); }
  // far legs, shaded
  vLeg(g, [28, 36], [[36, 46], [27, 54], [29, G - 1]], -sw * .8, 8, 4.5, far, B[3]);
  vLeg(g, [64, 36], [[62, 48], [66, 56], [68, G - 1]], sw * .8, 8, 4.6, far, B[3]);
  // the body: rump, the long back, the shoulder hump, deep chest, tucked belly
  vPath(g, [[18, 32], [24, 21, 40, 23, 54, 21], [62, 16, 70, 18, 74, 27], [77, 36, 72, 46, 63, 47], [52, 48, 38, 46, 29, 45], [20, 44, 13, 40, 18, 32]]);
  g.fillStyle = fill; g.fill(); g.save(); g.clip();
  g.fillStyle = vGrad(g, 36, 48, 'rgba(255,255,255,0)', P.belly); g.fillRect(20, 36, 56, 12);
  g.strokeStyle = P.stripe; for (let x = 24; x < 72; x += 6.5) { g.lineWidth = 2.4 - (x % 13 > 6 ? .8 : 0); g.beginPath(); g.moveTo(x + 2, 17); g.quadraticCurveTo(x - 3, 28, x + 1, 40 - (x % 13 > 6 ? 6 : 0)); g.stroke(); }
  g.restore();
  // near legs: heavy forearms, the elbow behind, wide paws with claws
  vLeg(g, [32, 37], [[40, 47], [31, 55], [33, G]], sw, 10, 5.4, fill, B[1], '#f0ead8');
  vLeg(g, [66, 34], [[66, 48], [69, 56], [71, G]], -sw, 11, 5.6, fill, B[1], '#f0ead8');
  g.strokeStyle = P.stripe; g.lineWidth = 1.5; for (const y of [44, 49]) { g.beginPath(); g.moveTo(63 - sw * 4, y); g.lineTo(69 - sw * 4, y + 1); g.stroke(); g.beginPath(); g.moveTo(35 + sw * 4, y); g.lineTo(40 + sw * 4, y - 1); g.stroke(); }
  // the head: brow, cheek ruff, a short heavy muzzle, the lower jaw dropped on long fangs
  const hx = 80, hy = 27, open = run ? 1.5 + (ph % 2) : f % 2 ? 3 : 1.5;
  g.fillStyle = B[1]; for (const ex of [72, 80]) { g.beginPath(); g.moveTo(ex - 3, hy - 6); g.quadraticCurveTo(ex - 1, hy - 14, ex + 3, hy - 7); g.fill(); g.fillStyle = '#2a1a1c'; g.beginPath(); g.moveTo(ex - 1.5, hy - 7); g.quadraticCurveTo(ex - .5, hy - 11, ex + 1.6, hy - 7.5); g.fill(); g.fillStyle = B[1]; }
  g.fillStyle = vRad(g, hx - 4, hy + 4, 11, P.belly, B[1]); g.beginPath(); g.ellipse(hx - 4, hy + 4, 9, 10, 0, 0, 7); g.fill(); // ruff
  g.fillStyle = vRad(g, hx, hy, 11, B[0], B[2]); g.beginPath(); g.ellipse(hx, hy - 1, 10.5, 9, -.15, 0, 7); g.fill();
  g.fillStyle = vGrad(g, hy - 3, hy + 6, B[0], B[1]); vPath(g, [[hx + 3, hy - 4], [hx + 9, hy - 5, hx + 14, hy - 2], [hx + 16, hy + 2, hx + 14, hy + 5], [hx + 6, hy + 6]]); g.fill();
  g.fillStyle = P.nose; g.beginPath(); g.ellipse(hx + 14.4, hy - .4, 1.8, 1.3, 0, 0, 7); g.fill();
  g.fillStyle = '#5a0a12'; vPath(g, [[hx + 5, hy + 5], [hx + 14, hy + 4], [hx + 12, hy + 6 + open], [hx + 5, hy + 7 + open]]); g.fill();
  g.fillStyle = vGrad(g, hy + 6, hy + 11, B[1], B[2]); vPath(g, [[hx + 4, hy + 7 + open], [hx + 12, hy + 6 + open], [hx + 10, hy + 9.5 + open], [hx + 3, hy + 10.5 + open]]); g.fill();
  vFang(g, hx + 7, hy + 5, 4.5); vFang(g, hx + 12.4, hy + 4.4, 4); vFang(g, hx + 8, hy + 7.5 + open, 2.6, -1, 1); vFang(g, hx + 11, hy + 7 + open, 2.4, -1, 1);
  g.strokeStyle = P.stripe; g.lineWidth = 1.2; for (const [a, b, c, d] of [[hx - 6, hy - 6, hx - 1, hy - 4], [hx - 7, hy - 2, hx - 2, hy - 1], [hx - 2, hy - 8, hx + 1, hy - 5], [hx + 1, hy - 8, hx + 3, hy - 5], [hx + 7, hy - 3, hx + 10, hy - 1], [hx + 8, hy - 1, hx + 11, hy + 1]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  vEye(g, hx + 3, hy - 2.5, 2, P.eye);
}
// the howler: a lean wolf body, a cloud of silver mane down neck and chest, a plumed tail, the head low in a snarl
function paintHowler(g, f) {
  const run = f < 4, ph = f % 4, bob = run ? [0, -.8, 0, .8][ph] : (f % 2) * .5, sw = run ? [.48, .14, -.48, -.14][ph] : 0, G = 64; g.translate(0, bob);
  const fill = vGrad(g, 18, 50, '#5e4a7a', '#3a2a50', '#1e1430'), far = vGrad(g, 34, 64, '#2a1e3c', '#120a1c'), M = (y0, y1) => vGrad(g, y0, y1, '#ffffff', '#cfc8e6', '#8a80a8');
  const tw = run ? [0, 1.5, 0, -1.5][ph] : (f % 2);
  g.fillStyle = M(8, 40); vPath(g, [[22, 30], [12, 30 + tw, 4, 24 + tw, 4, 14 + tw], [6, 8 + tw, 12, 6 + tw, 14, 10 + tw], [10, 14 + tw, 12, 22 + tw, 22, 27], [24, 30]]); g.fill();
  g.strokeStyle = 'rgba(120,110,150,.8)'; g.lineWidth = .7; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(18 - k * 2, 28); g.quadraticCurveTo(8 - k, 22 + tw, 8 + k, 11 + tw); g.stroke(); }
  vLeg(g, [28, 38], [[35, 48], [27, 56], [29, G - 1]], -sw * .8, 6.5, 3.6, far, '#120a1c');
  vLeg(g, [62, 38], [[60, 50], [63, 57], [65, G - 1]], sw * .8, 6.5, 3.6, far, '#120a1c');
  vPath(g, [[20, 34], [26, 25, 42, 26, 54, 24], [62, 21, 68, 24, 70, 30], [72, 38, 68, 45, 60, 46], [48, 47, 36, 45, 28, 44], [20, 43, 15, 39, 20, 34]]); g.fillStyle = fill; g.fill();
  vLeg(g, [32, 39], [[39, 49], [31, 57], [33, G]], sw, 8, 4.2, fill, '#4a3a62', '#e8e0f4');
  vLeg(g, [64, 37], [[63, 50], [66, 57], [68, G]], -sw, 8.5, 4.4, fill, '#4a3a62', '#e8e0f4');
  // the mane: long silver locks swept back over the shoulders, falling down the chest
  g.fillStyle = vRad(g, 64, 30, 14, '#ffffff', '#8a80a8'); g.beginPath(); g.ellipse(62, 31, 14, 14, -.3, 0, 7); g.fill();
  for (let k = 0; k < 30; k++) { const a = -2.5 + k * .13, r = 10 + (k * 7 % 5), x0 = 66 + Math.cos(a) * 5, y0 = 27 + Math.sin(a) * 5, x1 = 60 + Math.cos(a) * r - 9, y1 = 30 + Math.sin(a) * r * .8 + 6;
    vLimb(g, [[x0, y0], [(x0 + x1) / 2 + 1, (y0 + y1) / 2 - 1], [x1, y1]], 4.6, 1.2, M(14, 46)); }
  // the head: a long wolf muzzle, ears laid back, lips drawn up over the fangs
  const hx = 76, hy = 28, open = run ? 1.5 + (ph % 2) : f % 2 ? 3.5 : 1.5;
  g.fillStyle = '#2a1e3c'; for (const [ex, ey] of [[70, hy - 4], [75, hy - 5]]) { g.beginPath(); g.moveTo(ex - 2, ey); g.lineTo(ex - 7, ey - 9); g.lineTo(ex + 2, ey - 2); g.fill(); }
  g.fillStyle = vRad(g, hx, hy, 9, '#6e5a8c', '#2a1e3c'); g.beginPath(); g.ellipse(hx, hy, 8, 7, -.1, 0, 7); g.fill();
  g.fillStyle = vGrad(g, hy - 3, hy + 4, '#5a4a74', '#2e2242'); vPath(g, [[hx + 3, hy - 3], [hx + 11, hy - 2, hx + 16, hy + 1], [hx + 16, hy + 3], [hx + 5, hy + 4]]); g.fill();
  g.fillStyle = '#0a060c'; g.beginPath(); g.ellipse(hx + 15.6, hy + 1, 1.4, 1.1, 0, 0, 7); g.fill();
  g.fillStyle = '#4a0a2a'; vPath(g, [[hx + 5, hy + 4], [hx + 16, hy + 3], [hx + 13, hy + 5 + open], [hx + 5, hy + 6 + open]]); g.fill();
  g.fillStyle = '#2e2242'; vPath(g, [[hx + 4, hy + 6 + open], [hx + 13, hy + 5 + open], [hx + 11, hy + 8 + open], [hx + 3, hy + 9 + open]]); g.fill();
  vFang(g, hx + 7, hy + 4, 3.5); vFang(g, hx + 13, hy + 3.5, 3.2); vFang(g, hx + 9, hy + 6.5 + open, 2.2, -1, 1);
  g.strokeStyle = '#120a1c'; g.lineWidth = .8; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(hx + 6 + k * 2, hy - 2); g.lineTo(hx + 7 + k * 2, hy + 1); g.stroke(); } // snarl wrinkles
  vEye(g, hx + 2, hy - 2, 1.8, '#e070ff');
}
// the demon panther: a sleek cat, glowing veins, horns, two bat wings spread high and beating as it runs
function paintPanther(g, f) {
  const run = f < 4, ph = f % 4, bob = run ? [0, -.8, 0, .8][ph] : (f % 2) * .5, sw = run ? [.45, .12, -.45, -.12][ph] : 0, G = 78, beat = run ? [-.45, .05, .5, .05][ph] : (f % 2 ? .12 : 0);
  g.translate(0, bob);
  const fill = vGrad(g, 34, 64, '#5a3c84', '#2e1a4c', '#140820'), far = vGrad(g, 48, 78, '#24123a', '#0c0414'), V = '#ff5ae8';
  const wing = (sx, sy, near, a) => { g.save(); g.translate(sx, sy); g.rotate(a); g.translate(-sx, -sy);
    const E = [sx - 12, sy - 18], Wr = [sx - 2, sy - 34], F = [[sx - 34, sy - 36], [sx - 40, sy - 20], [sx - 32, sy - 6], [sx - 18, sy - 2]];
    g.fillStyle = near ? vGrad(g, sy - 36, sy, '#7a4ab8', '#3a1a66') : vGrad(g, sy - 36, sy, '#4a2a7a', '#1e0c3a');
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(E[0], E[1]); g.lineTo(Wr[0], Wr[1]); let prev = Wr; for (const p of F) { g.quadraticCurveTo((prev[0] + p[0]) / 2 + 3, (prev[1] + p[1]) / 2 + 4, p[0], p[1]); prev = p; } g.quadraticCurveTo(sx - 8, sy + 2, sx, sy); g.closePath(); g.fill();
    vLimb(g, [[sx, sy], E, Wr], near ? 3.4 : 2.6, 2, near ? '#9a90a8' : '#5a5064');
    for (const p of F) vLimb(g, [Wr, p], near ? 1.8 : 1.4, .6, near ? '#9a90a8' : '#5a5064');
    g.fillStyle = near ? '#e8e0f0' : '#8a8094'; g.beginPath(); g.moveTo(Wr[0], Wr[1]); g.lineTo(Wr[0] + 2, Wr[1] - 5); g.lineTo(Wr[0] + 2.5, Wr[1] - 1); g.fill(); g.restore(); };
  wing(60, 46, 0, beat * .8 + .1);
  const tw = run ? [0, 1.5, 0, -1.5][ph] : (f % 2);
  vLimb(g, [[20, 48], [9, 54], [3, 48 + tw], [3, 40 + tw], [8, 36 + tw]], 3.8, 1.6, fill); g.fillStyle = V; g.beginPath(); g.moveTo(6, 38 + tw); g.lineTo(9, 31 + tw); g.lineTo(11, 37 + tw); g.fill();
  vLeg(g, [28, 52], [[35, 62], [27, 70], [29, G - 1]], -sw * .8, 7, 3.8, far, '#0c0414');
  vLeg(g, [64, 52], [[62, 63], [65, 71], [67, G - 1]], sw * .8, 7, 3.8, far, '#0c0414');
  vPath(g, [[18, 48], [26, 39, 42, 40, 54, 38], [62, 34, 70, 36, 72, 43], [74, 51, 70, 59, 62, 60], [50, 61, 36, 60, 28, 59], [20, 58, 14, 54, 18, 48]]); g.fillStyle = fill; g.fill();
  g.save(); g.clip(); g.strokeStyle = V; g.lineWidth = .9; g.globalAlpha = .85; for (const [a, b, c, d, e, h] of [[24, 46, 34, 50, 44, 46], [40, 42, 48, 48, 58, 44], [50, 52, 58, 56, 66, 50]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, h); g.stroke(); } g.restore();
  vLeg(g, [32, 53], [[39, 63], [31, 71], [33, G]], sw, 8.5, 4.4, fill, '#3a2460', '#ffb0f0');
  vLeg(g, [66, 51], [[66, 63], [68, 71], [70, G]], -sw, 9, 4.6, fill, '#3a2460', '#ffb0f0');
  wing(62, 46, 1, beat);
  const hx = 80, hy = 44, open = run ? 1.5 : f % 2 ? 2.5 : 1;
  for (const [x, c] of [[hx - 6, '#5a5064'], [hx - 1, '#a8a0b4']]) vLimb(g, [[x, hy - 5], [x - 3, hy - 11], [x - 8, hy - 14], [x - 10, hy - 12]], 2.4, .6, c);
  g.fillStyle = vRad(g, hx, hy, 9, '#6a4a96', '#1e0c34'); g.beginPath(); g.ellipse(hx, hy, 8, 6.5, -.1, 0, 7); g.fill();
  g.fillStyle = vGrad(g, hy - 3, hy + 4, '#5a3c84', '#2a1648'); vPath(g, [[hx + 3, hy - 3], [hx + 9, hy - 3, hx + 13, hy], [hx + 13, hy + 3], [hx + 4, hy + 4]]); g.fill();
  g.fillStyle = '#5a0840'; vPath(g, [[hx + 4, hy + 4], [hx + 13, hy + 3], [hx + 11, hy + 5 + open], [hx + 5, hy + 6 + open]]); g.fill();
  vFang(g, hx + 6, hy + 3.6, 3.6); vFang(g, hx + 11, hy + 3.2, 3.2);
  vEye(g, hx + 2, hy - 1.5, 1.5, V);
}
// the white spider: a raised pale abdomen with jade chevrons, legs that climb to high knees and come down on orange points,
// the front pair lifted to strike, a cluster of red eyes over curved fangs
function paintSpider(g, f, big) {
  const run = f < 4, ph = f % 4, G = 62, o = k => run ? Math.sin(ph * 1.57 + k * 1.9) * 3 : Math.sin(f * 2 + k) * .5;
  const white = vGrad(g, 10, 50, '#ffffff', '#dfe6e8', '#9aa6ac'), dim = vGrad(g, 0, 62, '#b8c2c6', '#6a767c'), jade = '#4ac4a4', jade2 = '#9af0d8', orange = '#f08a3a';
  const leg = (bx, by, kx, ky, fx, fy, near) => { vLimb(g, [[bx, by], [kx, ky]], near ? 4.2 : 3.4, near ? 3.2 : 2.6, near ? white : dim);
    const mx = (kx + fx) / 2 + (fx > kx ? 2 : -2), my = (ky + fy) / 2 - 3; vLimb(g, [[kx, ky], [mx, my]], near ? 3 : 2.4, near ? 2.4 : 2, near ? white : dim); vLimb(g, [[mx, my], [fx, fy]], near ? 2.4 : 2, .9, near ? white : dim);
    g.fillStyle = orange; g.beginPath(); g.arc(fx, fy - .6, near ? 1.4 : 1.1, 0, 7); g.fill();
    for (const [x, y, r] of [[kx, ky, near ? 2.6 : 2.1], [mx, my, near ? 1.8 : 1.4]]) { g.fillStyle = near ? jade : '#2a8a74'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (near) { g.fillStyle = jade2; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .4, 0, 7); g.fill(); } } };
  const KX = [18, 30, 62, 74], KY = [12, 6, 6, 12], FX = [4, 20, 74, 92], FY = [G, G, G, G];
  for (let k = 0; k < 4; k++) leg(52 + k * 1.5, 34, KX[k] + o(k), KY[k], FX[k] + o(k) * 1.4, k === 3 && !run ? 44 : FY[k], 0);
  // the abdomen
  g.fillStyle = vRad(g, 30, 30, 22, '#ffffff', '#a8b4b8'); g.beginPath(); g.ellipse(30, 31, 21, 16, -.12, 0, 7); g.fill();
  g.save(); g.beginPath(); g.ellipse(30, 31, 21, 16, -.12, 0, 7); g.clip();
  g.strokeStyle = jade; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(16 + k * 7, 18 + k * .5); g.lineTo(21 + k * 7, 25); g.lineTo(16 + k * 7, 32 - k * .5); g.stroke(); }
  g.fillStyle = 'rgba(40,60,70,.25)'; g.beginPath(); g.ellipse(30, 44, 22, 8, 0, 0, 7); g.fill(); g.restore();
  g.strokeStyle = '#c8d2d6'; g.lineWidth = .7; for (let k = 0; k < 16; k++) { const a = -2.8 + k * .19, x = 30 + Math.cos(a) * 21, y = 31 + Math.sin(a) * 16; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6); g.stroke(); }
  // the head and body
  g.fillStyle = vRad(g, 58, 34, 13, '#ffffff', '#9aa6ac'); g.beginPath(); g.ellipse(57, 35, 12, 9.5, 0, 0, 7); g.fill();
  g.fillStyle = jade; g.beginPath(); g.ellipse(56, 27.5, 5, 1.8, 0, 0, 7); g.fill();
  for (const [x, y, r] of [[64, 30, 1.7], [67.5, 31, 1.7], [63, 33.5, 1.2], [68.5, 34, 1.2], [65.5, 35.5, 1], [69.5, 28.5, 1]]) { g.fillStyle = '#2a0006'; g.beginPath(); g.arc(x, y, r + .4, 0, 7); g.fill(); g.fillStyle = '#ff2a3a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#ffd0d0'; g.fillRect(x - r * .5, y - r * .6, r * .5, r * .5); }
  for (const [x, c] of [[63, '#e8eef0'], [68, '#ffffff']]) { vLimb(g, [[x, 40], [x + 2.5, 45], [x + 1, 49]], 2.6, 1, c); g.fillStyle = orange; g.beginPath(); g.moveTo(x + 2.2, 46); g.lineTo(x + 1, 50); g.lineTo(x - .2, 47); g.fill(); }
  for (let k = 0; k < 4; k++) leg(54 + k, 37, KX[k] + 4 + o(k + 2), KY[k] + 5, FX[k] + 3 + o(k + 2) * 1.4, k === 3 && !run ? 40 : FY[k], 1);
}
// the netherworld python: heavy coils heaped on the ground, a rearing S neck, a fan crest of spines, swept horns, jaws agape
function paintPython(g, f) {
  const run = f < 4, ph = f % 4, sway = run ? [0, 1.2, 0, -1.2][ph] : (f % 2 ? .7 : -.7), G = 82;
  const body = vGrad(g, 40, 84, '#3a9a90', '#1a5a56', '#0a2a28'), belly = '#c8e4d4';
  const coil = (cx, cy, rx, ry, a0, a1, r0, r1) => { const pts = []; for (let k = 0; k <= 30; k++) { const a = a0 + (a1 - a0) * k / 30; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } vLimb(g, pts, r0, r1, body); return pts; };
  const lit = vGrad(g, 50, 84, '#6ad0c0', '#24786e', '#0c3a36');
  const loop = (cx, cy, rx, ry, a0, a1, r) => { const pts = []; for (let k = 0; k <= 34; k++) { const a = a0 + (a1 - a0) * k / 34; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    vLimb(g, pts, r, r * .9, '#08282a'); vLimb(g, pts.map(([x, y]) => [x, y - .8]), r * .82, r * .74, lit);
    g.strokeStyle = 'rgba(4,24,22,.6)'; g.lineWidth = .5; for (let k = 1; k < pts.length; k += 2) { const [x, y] = pts[k]; g.beginPath(); g.moveTo(x - r * .3, y - r * .35); g.lineTo(x, y); g.lineTo(x + r * .3, y - r * .35); g.stroke(); }
    g.strokeStyle = 'rgba(200,255,240,.5)'; g.lineWidth = .8; g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y - r * .3) : g.moveTo(x, y - r * .3)); g.stroke(); };
  loop(42, 73, 30, 8, 3.3, 9.5, 10); loop(76, 76, 8, 4, 3.6, 6.4, 6);
  loop(40, 64, 22, 6.5, 3.2, 9.3, 9.5);
  // the neck
  const N = [[30, 58], [40 + sway * .3, 50], [46 + sway * .6, 38], [54 + sway, 28]];
  const neckG = vGrad(g, 20, 60, '#3aa494', '#1c625c', '#0e3a36'); vLimb(g, N, 13, 10, '#08282a'); vLimb(g, N, 11.5, 8.8, neckG); vLimb(g, N.map(([x, y], k) => [x - 4.4 + k * .4, y + 1.6]), 2.4, 1.8, belly);
  const hx = 60 + sway, hy = 22;
  // the crest: spines with a membrane between, pale at the tips
  g.fillStyle = 'rgba(90,200,220,.9)'; g.beginPath(); g.moveTo(hx - 4, hy + 3); for (let k = 0; k <= 7; k++) { const a = -2.7 + k * .34; g.lineTo(hx - 6 + Math.cos(a) * 17, hy + 2 + Math.sin(a) * 15); } g.closePath(); g.fill();
  for (let k = 0; k <= 7; k++) { const a = -2.7 + k * .34; vLimb(g, [[hx - 4, hy + 3], [hx - 6 + Math.cos(a) * 18, hy + 2 + Math.sin(a) * 16]], 1.6, .5, '#e0fbff'); }
  for (const [dx, c] of [[-2, '#a8a090'], [2, '#ece6d4']]) vLimb(g, [[hx + dx, hy - 5], [hx + dx - 6, hy - 11], [hx + dx - 13, hy - 13], [hx + dx - 15, hy - 10]], 2.4, .6, c);
  // the head: a long flat wedge, a heavy brow ridge, the jaws wide on a red mouth and long fangs, a forked tongue
  const open = run ? 3 : f % 2 ? 5 : 3;
  g.fillStyle = vGrad(g, hy - 7, hy + 4, '#5cc2b4', '#1e706a', '#0c3634'); vPath(g, [[hx - 7, hy - 3], [hx - 2, hy - 8, hx + 8, hy - 7], [hx + 15, hy - 3], [hx + 15, hy + 1], [hx - 5, hy + 3]]); g.fill();
  g.fillStyle = '#7a0a1a'; vPath(g, [[hx - 3, hy + 2], [hx + 15, hy + 1], [hx + 12, hy + 2 + open], [hx - 2, hy + 4 + open * .4]]); g.fill();
  g.fillStyle = vGrad(g, hy + 2, hy + 6 + open, '#9ad0c0', '#2a706a'); vPath(g, [[hx - 3, hy + 4 + open * .4], [hx + 12, hy + 3 + open], [hx + 10, hy + 6 + open], [hx - 2, hy + 6 + open * .5]]); g.fill();
  vFang(g, hx + 11, hy + 1, 4.5, 1, 1.1); vFang(g, hx + 6, hy + 1.6, 3, 1, 1); vFang(g, hx + 9, hy + 3 + open, 2.4, -1, .9);
  if (f % 2 === 0) { g.strokeStyle = '#ff3050'; g.lineWidth = .9; g.beginPath(); g.moveTo(hx + 12, hy + 2 + open * .5); g.lineTo(hx + 19, hy + 3 + open * .5); g.lineTo(hx + 21, hy + 1.5 + open * .5); g.moveTo(hx + 19, hy + 3 + open * .5); g.lineTo(hx + 21, hy + 5 + open * .5); g.stroke(); }
  vEye(g, hx + 5, hy - 3, 1.9, '#f4ff50', .2);
}
Object.assign(BEAST, {
  baho: { w: 100, h: 64, sh: 30, label: 64, name: 'Bạch hổ', eyes: [[83, 24, '#ffc23a']] },
  hovuong: { w: 100, h: 64, sh: 30, label: 64, name: 'Hổ Vương', eyes: [[83, 24, '#ffe23a']] },
  nhenbach: { w: 96, h: 64, sh: 32, label: 62, name: 'Nhện bạch', eyes: [[66, 31, '#ff2a3a']] },
  nganmao: { w: 96, h: 66, sh: 28, label: 64, name: 'Ngân Mao Hống', eyes: [[78, 26, '#e070ff']] },
  songduc: { w: 100, h: 80, sh: 30, label: 80, name: 'Song Dực Ma Báo', eyes: [[82, 42, '#ff5ae8']] },
  uminh: { w: 96, h: 86, sh: 30, label: 84, name: 'U Minh Cự Mãng', eyes: [[65, 19, '#f4ff50']] },
});
const B3 = {
  baho: f => vecSprite(100, 64, g => paintCat(g, 'baho', f)),
  hovuong: f => vecSprite(100, 64, g => paintCat(g, 'hovuong', f)),
  nhenbach: f => vecSprite(96, 64, g => paintSpider(g, f)),
  nganmao: f => vecSprite(96, 66, g => paintHowler(g, f)),
  songduc: f => vecSprite(100, 80, g => paintPanther(g, f)),
  uminh: f => vecSprite(96, 86, g => paintPython(g, f)),
};
{ const beast1 = beast; beast = (kind, f = 4) => B3[kind] ? B3[kind](f) : beast1(kind, f); }
console.assert(Object.keys(B3).every(k => beast(k, 0).width === BEAST[k].w && beast(k, 5).height === BEAST[k].h), 'beasts redrawn');
