// Beasts after Ahn's second set of references (an undead pack and pixel monster sheets), own drawings in the style of beasts3.js:
// vector shapes cut to pixels with a dark outline, dark bodies with one hot colour. Only the kind of creature and the look follow the pictures.
// Âm Phiến's graveyard: a hunched spiky ghoul, a blue fiend in a pointed purple hood, a black crawler, a reaper, and the grey lizard-demon who leads them.
// Động Hỏa Thú: a horned pink demon, a living flame, a burning rock spirit, a three-headed hound, and Hỏa Thú itself, a golem of lava bricks.
'use strict';
const vSpike = (g, x, y, len, ang, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - Math.sin(ang) * w, y + Math.cos(ang) * w); g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.lineTo(x + Math.sin(ang) * w, y - Math.cos(ang) * w); g.closePath(); g.fill(); };
const vFlame = (g, x, y, h, w, fl, c0, c1) => { g.fillStyle = c0; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 1.1, y - h * .5, x + fl, y - h); g.quadraticCurveTo(x + w * 1.1, y - h * .5, x + w, y); g.fill();
  if (c1) { g.fillStyle = c1; g.beginPath(); g.moveTo(x - w * .5, y); g.quadraticCurveTo(x - w * .5, y - h * .4, x + fl * .5, y - h * .6); g.quadraticCurveTo(x + w * .5, y - h * .4, x + w * .5, y); g.fill(); } };

// ---- shared touches for the grim look: skin texture, blood, rows of teeth, flat-faced rock ----
const vRng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const vTex = (g, clip, box, n, cols, len, ang, seed, w = .6) => { const [x0, y0, x1, y1] = box, r = vRng(seed); g.save(); clip(); g.clip(); g.lineWidth = w;
  for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), a = ang + (r() - .5) * .8, l = len * (.4 + r()); g.strokeStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } g.restore(); };
const vSpots = (g, clip, box, n, col, rmax, seed) => { const [x0, y0, x1, y1] = box, r = vRng(seed); g.save(); clip(); g.clip(); g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), .6 + r() * rmax, .5 + r() * rmax * .7, r() * 3, 0, 7); g.fill(); } g.restore(); };
const vDrip = (g, x, y, len, col = '#8a0a0a') => { g.fillStyle = col; g.fillRect(x - .55, y, 1.1, len); g.beginPath(); g.arc(x, y + len, 1.05, 0, 7); g.fill(); };
const vTeeth = (g, x0, y0, x1, y1, n, len, dir, col = '#e8e0c8') => { g.fillStyle = col; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = Math.hypot(x1 - x0, y1 - y0) / n * .42, l = len * (.7 + ((i * 7) % 5) * .1);
  g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w * .2, y + l * dir); g.lineTo(x + w, y); g.fill(); } };
const vPoly = (g, pts, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); };
const vGlowEye = (g, x, y, r, col) => { g.fillStyle = col.replace(')', ',.35)').replace('rgb', 'rgba'); g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r * .7, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x - r * .3, y - r * .3, r * .5, r * .5); };
const vBoneSpur = (g, x, y, len, ang, w) => { g.fillStyle = '#5a0e0e'; g.beginPath(); g.ellipse(x, y, w * 1.5, w * .9, ang, 0, 7); g.fill(); vSpike(g, x, y, len, ang, w, '#3a3226'); vSpike(g, x + Math.cos(ang - 1.57) * w * .3, y + Math.sin(ang - 1.57) * w * .3, len * .85, ang + .08, w * .5, '#a89c7c'); }; // a bone broken out through bloody skin

// ---- Âm Phiến: things that were people once, and worse ----
function paintBrute(g, f) { // a hulking ghoul on its knuckles: rotten grey-green hide, bone spurs breaking out of the spine, an open side of ribs, a small head of needle teeth
  const run = f < 4, ph = f % 4, bob = run ? [0, -1.4, 0, -1.4][ph] : (f % 2) * .6, sw = run ? [.4, 0, -.4, 0][ph] : 0, G = 75; g.translate(0, bob);
  const skin = vGrad(g, 12, 70, '#727e66', '#444c3a', '#1a1e14'), far = vGrad(g, 30, 75, '#323828', '#0c0e08');
  vLimb(g, [[52, 26], [62, 44 - sw * 6], [58, 64 - sw * 3]], 12, 9, far); vLeg(g, [28, 54], [[24, 64], [28, 70], [25, G - 1]], -sw, 12, 6, far, '#0c0e08', '#c8bc9c');
  const body = () => vPath(g, [[20, 58], [12, 40, 22, 20, 36, 14], [48, 10, 58, 16, 62, 26], [64, 40, 58, 52, 46, 60], [36, 63, 26, 62, 20, 58]]);
  g.fillStyle = skin; body(); g.fill();
  vSpots(g, body, [12, 10, 64, 64], 26, 'rgba(20,26,14,.55)', 2.6, 7); vTex(g, body, [12, 10, 64, 64], 50, ['rgba(140,150,120,.35)', 'rgba(10,12,8,.5)'], 4, 1.2, 11);
  g.fillStyle = '#3a0c0c'; g.beginPath(); g.ellipse(40, 40, 9, 7, -.3, 0, 7); g.fill(); g.fillStyle = '#6a1414'; g.beginPath(); g.ellipse(40, 40, 7, 5, -.3, 0, 7); g.fill(); // torn open side
  g.strokeStyle = '#d8ccac'; g.lineWidth = 1.4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(33 + k * 3.6, 35); g.quadraticCurveTo(35 + k * 3.6, 40, 33 + k * 3.6, 46); g.stroke(); } // ribs in the wound
  for (const [x, y, l, a] of [[23, 27, 9, -2.5], [31, 16, 6, -2.0], [42, 13, 10, -1.5]]) vBoneSpur(g, x, y, l, a, 2.4); for (let k = 0; k < 6; k++) { g.fillStyle = '#5a5e4a'; g.beginPath(); g.ellipse(20 + k * 4.4, 34 - k * 3.6 + (k > 3 ? (k - 3) * 2 : 0), 1.8, 1.3, 0, 0, 7); g.fill(); } // the spine standing out, broken through in places
  vLeg(g, [36, 56], [[42, 64], [34, 70], [38, G]], sw, 13, 6.4, skin, '#262c1e', '#d8ccac');
  vLimb(g, [[56, 24], [68, 42 + sw * 6], [70, 62 + sw * 3]], 15, 10, skin); vTex(g, () => { g.beginPath(); g.rect(54, 22, 22, 42); }, [54, 22, 76, 64], 14, ['rgba(10,12,8,.5)'], 5, 1.4, 3);
  g.strokeStyle = '#d8ccac'; g.lineWidth = 1.6; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(66 + k * 2, 64 + sw * 3); g.quadraticCurveTo(70 + k * 2, 68 + sw * 3, 69 + k * 2.4, 72 + sw * 3); g.stroke(); } vDrip(g, 71, 70 + sw * 3, 3); // claws, wet
  const hx = 68, hy = 26, open = run ? 3 + ph % 2 : f % 2 ? 5 : 3;
  g.fillStyle = vRad(g, hx, hy, 9, '#7e8a72', '#262c1e'); g.beginPath(); g.ellipse(hx, hy, 8, 7, .2, 0, 7); g.fill();
  g.fillStyle = '#1a1e14'; g.fillRect(hx - 6, hy - 4, 12, 2.2); // heavy brow
  g.fillStyle = '#140404'; vPath(g, [[hx - 2, hy + 2], [hx + 9, hy + 1], [hx + 8, hy + 5 + open], [hx - 1, hy + 6 + open]]); g.fill();
  vTeeth(g, hx - 1, hy + 2, hx + 9, hy + 1.4, 6, 3.4, 1); vTeeth(g, hx - 1, hy + 6 + open, hx + 8, hy + 5 + open, 5, 3, -1);
  vDrip(g, hx + 2, hy + 6 + open, 5); vDrip(g, hx + 6, hy + 6 + open, 3.5, '#5a0606');
  vGlowEye(g, hx + 1, hy - 1, 1.2, 'rgb(90,255,230)'); vGlowEye(g, hx + 5, hy - 1.4, 1, 'rgb(90,255,230)');
}
function paintSpearFiend(g, f) { // a gaunt drowned thing in a black hood: slate skin stretched over bone, cold pinpoint eyes, a rusted spear, long nails
  const run = f < 4, ph = f % 4, bob = run ? [0, -1, 0, -1][ph] : (f % 2) * .5, sw = run ? [1.6, 0, -1.6, 0][ph] : 0, G = 79; g.translate(0, bob);
  vLimb(g, [[18, 32], [12, 42 + sw], [16, 50]], 4, 3, '#38444e'); g.strokeStyle = '#a8a898'; g.lineWidth = .9; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(15 + k * .8, 50); g.lineTo(13 + k * 1.4, 57); g.stroke(); } // far arm, nails
  const robe = () => vPath(g, [[16, 30], [12, 48, 10, 64, 8 + sw, G - 1], [13, 70], [16, G - 3], [20, 68], [23, G - 1 + sw * .5], [27, 70], [31, G - 2 - sw], [35, 66], [36, 50, 34, 38, 32, 28]]);
  g.fillStyle = vGrad(g, 26, G, '#2a2a34', '#121218', '#040406'); robe(); g.fill(); vTex(g, robe, [8, 30, 36, G], 30, ['rgba(70,70,90,.4)', 'rgba(0,0,0,.6)'], 7, 1.57, 5, .7);
  g.fillStyle = vGrad(g, 26, 44, '#5a6a78', '#2a3440'); vPath(g, [[19, 29], [26, 27], [31, 30], [30, 40], [21, 40]]); g.fill(); // sunken chest
  g.strokeStyle = '#1a222a'; g.lineWidth = .9; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(20, 31 + k * 2.4); g.quadraticCurveTo(25, 33 + k * 2.4, 30, 31 + k * 2.4); g.stroke(); }
  const hood = () => vPath(g, [[14, 26], [14, 12, 20, 4, 28, 1], [27, 8, 32, 14, 34, 26], [28, 30, 20, 30, 14, 26]]);
  g.fillStyle = vGrad(g, 0, 30, '#3a3044', '#161220', '#060408'); hood(); g.fill(); vTex(g, hood, [14, 0, 34, 30], 14, ['rgba(90,80,110,.4)'], 6, 1.4, 9);
  g.fillStyle = '#040306'; g.beginPath(); g.ellipse(25, 17, 6, 7.5, 0, 0, 7); g.fill();
  g.fillStyle = vRad(g, 26, 17, 6, '#8a98a6', '#38444e'); vPath(g, [[21, 12], [30, 12], [30, 18, 28, 23, 25, 24], [22, 22, 21, 18, 21, 12]]); g.fill(); // gaunt face
  g.fillStyle = '#06080a'; g.beginPath(); g.ellipse(23.4, 15, 1.8, 2, 0, 0, 7); g.ellipse(28, 15, 1.8, 2, 0, 0, 7); g.fill();
  vGlowEye(g, 23.4, 15, .6, 'rgb(150,230,255)'); vGlowEye(g, 28, 15, .6, 'rgb(150,230,255)');
  g.fillStyle = '#06080a'; g.fillRect(22.5, 20, 6, 1.6); vTeeth(g, 22.5, 20, 28.5, 20, 5, 1.4, 1, '#c8c4b0'); g.fillRect(25.4, 17.2, .9, 1.4);
  // the spear, held across in the near hand
  g.save(); g.translate(30, 40); g.rotate(-1.05 + sw * .02); g.fillStyle = '#3a2a1a'; g.fillRect(-30, -1, 62, 2.2); g.fillStyle = '#5a5a5e'; g.fillRect(30, -1.6, 3, 3.2);
  vPoly(g, [[33, -2.4], [46, 0], [33, 2.4]], '#6a6a70'); vPoly(g, [[33, -1], [46, 0], [33, .4]], '#a8a8b0'); g.fillStyle = '#6a0808'; g.fillRect(36, -1.4, 4, 2.4); g.fillStyle = '#5a1a1a'; g.fillRect(28, -1.6, 2, 3.2); g.restore();
  vLimb(g, [[32, 30], [36, 38], [32, 42]], 4.6, 3.4, '#4a5866'); g.fillStyle = '#4a5866'; g.beginPath(); g.ellipse(31, 42, 2.6, 2.2, 0, 0, 7); g.fill(); // near hand on the shaft
}
function paintWiryDemon(g, f) { // a lean black demon on all fours, every muscle and vertebra showing, a head split by its mouth, six small red eyes
  const run = f < 4, ph = f % 4, bob = run ? [0, -1.4, 0, 1][ph] : (f % 2) * .5, sw = run ? [.55, .15, -.55, -.15][ph] : 0, G = 53; g.translate(0, bob);
  const skin = vGrad(g, 8, 44, '#3e3434', '#1c1616', '#060404'), far = vGrad(g, 20, 53, '#1a1414', '#040202');
  vLimb(g, [[16, 24], [8, 20], [4, 12], [2, 4]], 2.6, 1, skin); vSpike(g, 2, 4, 5, -1.9, 1.4, '#3e3434'); // whip tail
  vLeg(g, [20, 26], [[14, 34], [20, 44], [16, G - 1]], -sw * .9, 6, 2.6, far, '#040202', '#a89c8c');
  vLeg(g, [52, 22], [[60, 30], [54, 42], [58, G - 1]], sw * .9, 6, 2.6, far, '#040202', '#a89c8c');
  const body = () => vPath(g, [[16, 28], [20, 12, 36, 6, 52, 12], [58, 15, 60, 22, 56, 28], [48, 32, 36, 26, 26, 32], [20, 34, 15, 32, 16, 28]]); // a deep tuck under the ribs
  g.fillStyle = skin; body(); g.fill();
  g.strokeStyle = 'rgba(130,60,60,.55)'; g.lineWidth = .8; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(38 + k * 3, 14); g.quadraticCurveTo(40 + k * 3, 20, 38 + k * 3, 26); g.stroke(); } // ribs under the skin
  for (let k = 0; k < 8; k++) { g.fillStyle = '#5a4848'; g.beginPath(); g.ellipse(21 + k * 4, 10 - Math.sin(k / 7 * 3) * 3, 1.6, 1.2, 0, 0, 7); g.fill(); } // vertebrae
  vLeg(g, [24, 28], [[18, 36], [25, 46], [21, G]], sw, 7, 3, skin, '#2a2020', '#d8ccb8');
  vLeg(g, [55, 24], [[64, 32], [57, 44], [62, G]], -sw, 7, 3, skin, '#2a2020', '#d8ccb8');
  const hx = 64, hy = 18, open = run ? 4 + ph % 2 : f % 2 ? 7 : 4;
  g.fillStyle = vRad(g, hx, hy, 9, '#4a3c3c', '#0a0606'); vPath(g, [[hx - 7, hy - 3], [hx, hy - 7, hx + 9, hy - 4], [hx + 13, hy], [hx - 5, hy + 3]]); g.fill(); // long skull
  g.fillStyle = '#1a0404'; vPath(g, [[hx - 5, hy + 1], [hx + 13, hy], [hx + 11, hy + 3 + open], [hx - 3, hy + 4 + open]]); g.fill();
  g.fillStyle = '#5a0a0a'; g.beginPath(); g.ellipse(hx + 3, hy + 3 + open * .6, 5, open * .4, 0, 0, 7); g.fill();
  vTeeth(g, hx - 4, hy + 1, hx + 13, hy, 9, 3.2, 1); vTeeth(g, hx - 3, hy + 4 + open, hx + 11, hy + 3 + open, 8, 2.8, -1); vDrip(g, hx + 4, hy + 4 + open, 4, 'rgba(200,200,190,.8)');
  for (let k = 0; k < 3; k++) vGlowEye(g, hx + 1 + k * 3, hy - 3 + k * .4, .55, 'rgb(255,40,30)'); for (let k = 0; k < 3; k++) vGlowEye(g, hx + 2 + k * 3, hy - 1 + k * .4, .45, 'rgb(255,40,30)');
}
function paintReaper2(g, f) { // a tall reaper, cloak tearing into smoke, a skull with red eyes, and the scythe raised high in front, its blade wet red
  const t = f % 4, sw = [0, 1, 0, -1][t], G = 87; g.translate(0, 2);
  for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(14,10,16,${.55 - k * .07})`; vPath(g, [[10 + k * 4, 70], [8 + k * 5 + sw, 80 + k], [12 + k * 4, G - 2 + (k % 2) * 2], [16 + k * 4, 72]]); g.fill(); } // tatters trailing as smoke
  const cloak = () => vPath(g, [[14, 26], [8, 46, 8, 64, 10, 76], [18, 80], [26, 74], [34, 80], [40, 72], [40, 52, 38, 36, 34, 24]]);
  g.fillStyle = vGrad(g, 20, 80, '#24202a', '#0e0c12', '#020204'); cloak(); g.fill(); vTex(g, cloak, [8, 24, 40, 80], 36, ['rgba(70,60,80,.4)', 'rgba(0,0,0,.6)'], 9, 1.57, 13, .7);
  const hood = () => vPath(g, [[13, 28], [12, 12, 20, 2, 28, 0], [36, 4, 38, 16, 36, 28], [30, 32, 18, 32, 13, 28]]);
  g.fillStyle = vGrad(g, 0, 32, '#2e2a34', '#0e0c12'); hood(); g.fill();
  g.fillStyle = '#020203'; g.beginPath(); g.ellipse(26, 16, 7, 8.5, 0, 0, 7); g.fill();
  g.fillStyle = vRad(g, 27, 15, 6, '#e8e2d0', '#6a6458'); g.beginPath(); g.ellipse(27, 15, 5, 5.6, 0, 0, 7); g.fill(); g.fillRect(23.6, 18, 6.6, 3.6); // skull
  g.fillStyle = '#0a0808'; g.beginPath(); g.ellipse(24.8, 14.4, 1.9, 2.2, 0, 0, 7); g.ellipse(29.2, 14.4, 1.9, 2.2, 0, 0, 7); g.fill(); g.fillRect(26.6, 17, 1, 1.6);
  vGlowEye(g, 24.8, 14.6, .8, 'rgb(255,30,30)'); vGlowEye(g, 29.2, 14.6, .8, 'rgb(255,30,30)'); g.fillStyle = '#0a0808'; for (let k = 0; k < 4; k++) g.fillRect(24.2 + k * 1.5, 19.4, .6, 2);
  // the scythe: the snath upright in front, the blade sweeping forward over the skull
  g.save(); g.translate(46, 46); g.rotate(.12 + sw * .02); g.fillStyle = '#2a1c12'; g.fillRect(-1.3, -42, 2.6, 82); g.fillStyle = '#4a3a2a'; g.fillRect(-1.3, -42, .8, 82);
  g.fillStyle = '#3a3a40'; g.fillRect(-3, -44, 6, 4);
  g.fillStyle = vGrad(g, -48, -34, '#e02a2a', '#8a0a0a', '#3a0404'); g.beginPath(); g.moveTo(-2, -43); g.quadraticCurveTo(-26, -50, -44, -32); g.quadraticCurveTo(-24, -42, -2, -38); g.fill(); // blood-red blade
  g.strokeStyle = '#ff8a7a'; g.lineWidth = .7; g.beginPath(); g.moveTo(-3, -42.6); g.quadraticCurveTo(-26, -49, -43, -32.4); g.stroke();
  for (const [x, l] of [[-12, 4], [-22, 6], [-32, 3]]) vDrip(g, x, -39 - (x + 40) * .05, l, '#7a0606'); g.restore();
  for (const [x, y] of [[42, 36], [44, 50]]) { vLimb(g, [[34, y - 6], [x - 2, y]], 3, 2.4, '#1a161e'); g.fillStyle = '#d8d0bc'; g.fillRect(x - 1, y - 1.6, 3.6, 3.2); g.fillStyle = '#8a8070'; g.fillRect(x - 1, y + .6, 3.6, .8); } // bony hands
}
function paintZombieGiant(g, f) { // the boss: a giant zombie, flesh hanging off it, ribs and spine bursting out, its jaw hanging loose and dripping
  const run = f < 4, ph = f % 4, bob = run ? [0, -1.6, 0, -1.6][ph] : (f % 2) * .7, sw = run ? [.3, 0, -.3, 0][ph] : 0, G = 107; g.translate(0, bob);
  const skin = vGrad(g, 14, 96, '#7a826a', '#4a5240', '#1e2218'), far = vGrad(g, 40, 107, '#3a4030', '#10120c'), meat = vGrad(g, 30, 80, '#a02020', '#5a0a0a');
  vLimb(g, [[58, 34], [66, 56 - sw * 6], [62, 78 - sw * 4]], 13, 9, far); g.fillStyle = '#d8ccac'; g.fillRect(63, 76 - sw * 4, 3, 7); // far arm, a bone through the wrist
  vLeg(g, [36, 72], [[32, 86], [38, 98], [34, G - 1]], -sw, 15, 7, far, '#10120c', '#c8bc9c');
  const body = () => vPath(g, [[28, 76], [20, 54, 26, 30, 44, 20], [58, 14, 70, 22, 72, 36], [74, 54, 66, 72, 54, 78], [42, 82, 32, 80, 28, 76]]);
  g.fillStyle = skin; body(); g.fill(); vSpots(g, body, [20, 14, 74, 82], 40, 'rgba(26,30,18,.55)', 3, 21); vSpots(g, body, [20, 14, 74, 82], 14, 'rgba(110,40,30,.5)', 3, 22);
  g.fillStyle = meat; g.beginPath(); g.ellipse(52, 50, 12, 14, 0, 0, 7); g.fill(); // the chest torn open
  g.strokeStyle = '#e0d4b4'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(42, 40 + k * 5); g.quadraticCurveTo(52, 38 + k * 5, 62, 41 + k * 5); g.stroke(); } // ribs
  g.fillStyle = '#3a0606'; g.fillRect(50, 38, 3, 26); // the breastbone gap
  for (const [x, y, l] of [[44, 63, 6], [56, 64, 9], [60, 60, 5]]) vDrip(g, x, y, l);
  g.strokeStyle = '#1a1a12'; g.lineWidth = .9; for (const [x0, y0] of [[30, 40], [34, 60]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 10, y0 + 4); g.stroke(); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x0 + 2 + k * 2.4, y0 - .4 + k); g.lineTo(x0 + 2.6 + k * 2.4, y0 + 2.4 + k); g.stroke(); } } // stitches
  for (const [x, y, l, a] of [[26, 44, 9, -2.6], [33, 27, 12, -2.1], [45, 19, 7, -1.8]]) vBoneSpur(g, x, y, l, a, 3); // the spine breaking out
  g.fillStyle = vGrad(g, 70, 86, '#3a2a1a', '#1a120a'); vPath(g, [[30, 74], [56, 78], [58, 88], [50, 84], [44, 90], [38, 84], [30, 88]]); g.fill(); // rag
  vLeg(g, [48, 76], [[54, 88], [46, 98], [50, G]], sw, 16, 7.6, skin, '#2a2e20', '#d8ccac');
  g.fillStyle = meat; g.beginPath(); g.ellipse(52, 90, 3, 4, 0, 0, 7); g.fill(); g.fillStyle = '#d8ccac'; g.fillRect(51, 88, 2, 5); // bone in the knee
  vLimb(g, [[66, 30], [78, 50 + sw * 6], [80, 72 + sw * 4]], 16, 11, skin); vSpots(g, () => { g.beginPath(); g.rect(64, 28, 22, 46); }, [64, 28, 86, 74], 10, 'rgba(26,30,18,.6)', 3, 5);
  g.fillStyle = meat; g.beginPath(); g.ellipse(76, 52, 4, 6, .3, 0, 7); g.fill();
  g.strokeStyle = '#d8ccac'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(76 + k * 2.4, 74 + sw * 4); g.quadraticCurveTo(81 + k * 2.4, 79 + sw * 4, 80 + k * 2.8, 84 + sw * 4); g.stroke(); } vDrip(g, 82, 82 + sw * 4, 5);
  const hx = 70, hy = 22, open = run ? 6 : f % 2 ? 9 : 6;
  g.fillStyle = vRad(g, hx, hy, 11, '#8a927a', '#2a2e20'); g.beginPath(); g.ellipse(hx, hy, 10, 9, .2, 0, 7); g.fill();
  g.fillStyle = '#d8ccac'; g.beginPath(); g.ellipse(hx - 4, hy - 5, 4, 3, 0, 0, 7); g.fill(); // skull showing through
  g.fillStyle = '#100404'; vPath(g, [[hx - 2, hy + 3], [hx + 11, hy + 2], [hx + 10, hy + 6 + open], [hx - 1, hy + 8 + open]]); g.fill(); // jaw hanging open
  g.fillStyle = vGrad(g, hy + 6 + open, hy + 11 + open, '#7a826a', '#2a2e20'); vPath(g, [[hx - 2, hy + 7 + open], [hx + 10, hy + 6 + open], [hx + 9, hy + 10 + open], [hx - 1, hy + 11 + open]]); g.fill();
  vTeeth(g, hx - 1, hy + 3, hx + 10, hy + 2.4, 7, 3.4, 1, '#d8ccac'); vTeeth(g, hx, hy + 7 + open, hx + 9, hy + 6.4 + open, 6, 3, -1, '#c8bc9c');
  for (const [x, l] of [[hx + 1, 9], [hx + 5, 13], [hx + 8, 7]]) vDrip(g, x, hy + 10 + open, l);
  vGlowEye(g, hx + 1, hy - 1, 1.5, 'rgb(220,255,90)'); vGlowEye(g, hx + 6.5, hy - 1.6, 1.2, 'rgb(220,255,90)');
}

// ---- Động Hỏa Thú: things of fire and black rock ----
function paintHornDemon2(g, f) { // a crouching demon, crimson-black hide cracked with fire, curled horns, a long maw of broken teeth dripping lava
  const run = f < 4, ph = f % 4, bob = run ? [0, -1.2, 0, -1.2][ph] : (f % 2) * .6, sw = run ? [.45, .1, -.45, -.1][ph] : 0, G = 67; g.translate(0, bob);
  const skin = vGrad(g, 14, 60, '#6a1612', '#320806', '#100202'), far = vGrad(g, 30, 67, '#2a0604', '#080101');
  vLimb(g, [[16, 40], [6, 42], [2, 34], [4, 26]], 5, 1.6, skin); vSpike(g, 4, 26, 6, -1.8, 2, '#1a0404'); // tail barb
  vLeg(g, [22, 44], [[16, 54], [22, 60], [18, G - 1]], -sw, 9, 4, far, '#080101', '#3a2a22');
  vLimb(g, [[54, 30], [62, 44 - sw * 5], [60, 58 - sw * 3]], 9, 6, far);
  const body = () => vPath(g, [[16, 46], [12, 28, 26, 16, 42, 16], [56, 16, 64, 24, 64, 34], [62, 46, 50, 52, 36, 52], [24, 52, 18, 50, 16, 46]]);
  g.fillStyle = skin; body(); g.fill(); vTex(g, body, [12, 14, 66, 54], 40, ['rgba(140,40,30,.4)', 'rgba(0,0,0,.55)'], 4, .6, 31);
  g.strokeStyle = '#ff6a12'; g.lineWidth = 1.1; for (const p of [[[24, 26], [28, 34], [26, 42]], [[38, 22], [36, 30], [40, 38], [37, 46]], [[50, 26], [48, 34]]]) { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); } // fire in the cracks
  for (let k = 0; k < 6; k++) vSpike(g, 20 + k * 6, 20 - Math.sin(k / 5 * 3) * 4, 7 + (k % 2) * 3, -2.1 + k * .14, 2, '#140404'); // black back spines
  vLeg(g, [28, 46], [[24, 56], [30, 62], [27, G]], sw, 10, 4.6, skin, '#1a0404', '#4a3a30');
  vLimb(g, [[58, 28], [68, 42 + sw * 5], [66, 58 + sw * 3]], 10, 6.6, skin); g.strokeStyle = '#d8c8b0'; g.lineWidth = 1.4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(64 + k * 2, 58 + sw * 3); g.lineTo(66 + k * 2.4, 64 + sw * 3); g.stroke(); }
  const hx = 68, hy = 24, open = run ? 4 + ph % 2 : f % 2 ? 7 : 4;
  g.fillStyle = vRad(g, hx, hy, 9, '#7a1c16', '#1a0402'); vPath(g, [[hx - 7, hy - 4], [hx + 2, hy - 7, hx + 12, hy - 3], [hx + 17, hy + 1], [hx - 5, hy + 4]]); g.fill(); // long head
  g.lineWidth = 3.2; g.strokeStyle = '#2a2018'; g.beginPath(); g.moveTo(hx - 3, hy - 5); g.bezierCurveTo(hx - 14, hy - 16, hx - 2, hy - 22, hx + 2, hy - 14); g.stroke(); // curled horn
  g.lineWidth = 1.2; g.strokeStyle = '#7a6a54'; g.beginPath(); g.moveTo(hx - 3, hy - 5); g.bezierCurveTo(hx - 13, hy - 15, hx - 3, hy - 21, hx + 1, hy - 15); g.stroke();
  vSpike(g, hx + 4, hy - 5, 7, -1.2, 1.6, '#2a2018');
  g.fillStyle = '#140202'; vPath(g, [[hx - 4, hy + 2], [hx + 17, hy + 1], [hx + 14, hy + 4 + open], [hx - 2, hy + 5 + open]]); g.fill();
  g.fillStyle = 'rgba(255,110,20,.8)'; g.beginPath(); g.ellipse(hx + 5, hy + 3 + open * .6, 6, open * .35, 0, 0, 7); g.fill(); // fire in the throat
  vTeeth(g, hx - 3, hy + 2, hx + 17, hy + 1, 10, 3.6, 1, '#d8c8a8'); vTeeth(g, hx - 2, hy + 5 + open, hx + 14, hy + 4 + open, 8, 3, -1, '#c8b898');
  for (const [x, l] of [[hx + 3, 6], [hx + 9, 9]]) vDrip(g, x, hy + 5 + open, l, '#ff7a1a');
  vGlowEye(g, hx + 3, hy - 2.4, 1.3, 'rgb(255,200,40)'); g.fillStyle = '#140202'; g.fillRect(hx + 2.7, hy - 3.4, .7, 2);
}
function paintFireWraith2(g, f) { // a charred skeleton walking in its own fire: embers in the ribcage, a screaming skull with white-hot eyes, smoke rising
  const run = f < 4, ph = f % 4, bob = run ? [0, -1, 0, -1][ph] : (f % 2) * .6, fl = f % 2, G = 79; g.translate(0, bob);
  for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(30,24,22,${.45 - k * .07})`; g.beginPath(); g.ellipse(24 + k * 3 + fl, 14 - k * 3, 6 + k * 2, 4 + k, 0, 0, 7); g.fill(); } // smoke
  for (const [x, y, h, w] of [[18, 66, 16, 3], [24, 60, 22, 3.4], [36, 62, 20, 3], [41, 66, 12, 2.6], [20, 40, 18, 2.8], [39, 38, 20, 3], [30, 76, 10, 4]]) vFlame(g, x, y, h + fl * 3, w, (x < 29 ? -1.5 : 1.5) * (fl ? 1 : .4), '#a81e06', '#f05a0e'); // tongues of fire licking up its body
  const char = '#1e1210', ch2 = '#3a2018';
  for (const [x, l] of [[24, ph % 2 ? 2 : 0], [34, ph % 2 ? 0 : 2]]) { vLimb(g, [[x, 50], [x - 2 + l, 62], [x + l, G - 1]], 3.4, 2.6, char); g.fillStyle = char; g.fillRect(x + l - 2, G - 2, 6, 2); }
  g.fillStyle = char; g.beginPath(); g.ellipse(29, 50, 7, 3.4, 0, 0, 7); g.fill(); vLimb(g, [[29, 48], [29, 28]], 3, 3, char);
  g.fillStyle = 'rgba(255,120,20,.9)'; g.beginPath(); g.ellipse(29, 36, 6, 7, 0, 0, 7); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(29, 37, 2.6, 3.4, 0, 0, 7); g.fill(); // embers inside
  g.strokeStyle = ch2; g.lineWidth = 1.6; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(29, 30 + k * 3.2, 7.6 - k * .5, 1.8, 0, Math.PI * .05, Math.PI * .95); g.stroke(); } // ribs
  for (const [sx, dir] of [[23, -1], [35, 1]]) { vLimb(g, [[sx, 29], [sx + dir * 8, 38 + fl], [sx + dir * 12, 46]], 3, 2.2, char); g.strokeStyle = char; g.lineWidth = 1.1;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(sx + dir * 12, 46); g.lineTo(sx + dir * (13 + k * .8), 52 + (k % 2) * 1.6); g.stroke(); } vFlame(g, sx + dir * 13, 50, 7, 1.6, dir, 'rgba(240,90,14,.9)'); } // long burnt fingers
  g.fillStyle = vRad(g, 30, 18, 8, '#4a2e24', '#0e0604'); g.beginPath(); g.ellipse(30, 18, 6.6, 7.4, 0, 0, 7); g.fill(); // skull
  g.fillStyle = '#0a0302'; g.beginPath(); g.ellipse(27.4, 17, 2.2, 2.6, 0, 0, 7); g.ellipse(32.6, 17, 2.2, 2.6, 0, 0, 7); g.fill();
  vGlowEye(g, 27.4, 17.2, 1, 'rgb(255,250,210)'); vGlowEye(g, 32.6, 17.2, 1, 'rgb(255,250,210)');
  g.fillStyle = '#0a0302'; vPath(g, [[26, 22], [34, 22], [33, 28 + fl], [27, 28 + fl]]); g.fill(); g.fillStyle = 'rgba(255,140,30,.7)'; g.fillRect(28, 24, 4, 3 + fl); // screaming jaw
  vTeeth(g, 26.4, 22, 33.6, 22, 5, 1.6, 1, '#c8b090');
  for (let k = 0; k < 9; k++) vFlame(g, 22 + k * 2.2, 13, 7 + (k % 3) * 3 + fl * 2, 1.6, (k % 2 ? 1 : -1), 'rgba(200,50,10,.95)', 'rgba(255,170,40,.9)'); // the head burning
}
function paintMagmaRock(g, f) { // a floating mass of black basalt in hard facets, magma showing through the splits, broken shards circling it
  const fl = f % 2, a0 = f * .5, G = 80; g.translate(0, 2);
  g.fillStyle = 'rgba(255,90,20,.25)'; g.beginPath(); g.ellipse(30, 40, 26, 30, 0, 0, 7); g.fill();
  for (let k = 0; k < 4; k++) { const y = 66 + ((k * 5 + f * 3) % 12); vDrip(g, 24 + k * 4, 64, y - 64, '#ff6a12'); } // lava dripping from below
  const shard = (cx, cy, s, rot) => { const P = [0, 1.1, 2.3, 3.4, 4.6, 5.5].map((a, i) => [cx + Math.cos(a + rot) * s * (i % 2 ? .7 : 1), cy + Math.sin(a + rot) * s * (i % 2 ? .7 : 1)]);
    vPoly(g, P, '#2a2220'); vPoly(g, [P[0], P[1], P[2], [cx, cy]], '#5a4a44'); vPoly(g, [P[3], P[4], [cx, cy]], '#120c0a'); };
  for (let k = 0; k < 4; k++) { const a = a0 + k * 1.57, x = 30 + Math.cos(a) * 26, y = 40 + Math.sin(a) * 10; if (Math.sin(a) < 0) shard(x, y, 3.4, a); } // shards behind
  const C = [30, 42], B = [[16, 30], [24, 20], [38, 22], [46, 34], [44, 52], [34, 60], [20, 56], [14, 44]];
  vPoly(g, B, '#241c1a'); // the boulder, in facets lit from the upper left
  vPoly(g, [B[0], B[1], B[2], C], '#5e4e46'); vPoly(g, [B[2], B[3], C], '#3e322e'); vPoly(g, [B[3], B[4], C], '#1e1614'); vPoly(g, [B[4], B[5], C], '#16100e'); vPoly(g, [B[5], B[6], C], '#2a2220'); vPoly(g, [B[6], B[7], C], '#3a2e2a'); vPoly(g, [B[7], B[0], C], '#4e403a');
  g.strokeStyle = '#ff6a12'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 22); g.lineTo(28, 34); g.lineTo(26, 44); g.lineTo(30, 56); g.moveTo(28, 34); g.lineTo(40, 36); g.lineTo(44, 46); g.moveTo(26, 44); g.lineTo(16, 46); g.stroke(); // magma in the splits
  g.strokeStyle = '#ffd24a'; g.lineWidth = .8; g.stroke();
  g.fillStyle = 'rgba(255,150,40,.9)'; g.beginPath(); g.ellipse(30, 40, 4, 5, 0, 0, 7); g.fill(); g.fillStyle = '#fff0a0'; g.beginPath(); g.ellipse(30, 40, 1.8, 2.4, 0, 0, 7); g.fill(); // the molten heart
  for (const [sx, dir] of [[14, -1], [46, 1]]) for (let k = 0; k < 3; k++) shard(sx + dir * (4 + k * 4), 36 + k * 7, 4 - k * .4 + (k === 2 ? 1.2 : 0), k + dir); // arms of hanging stones
  const H = [[24, 18], [26, 8], [34, 6], [38, 14], [34, 21]]; vPoly(g, H, '#2a2220'); vPoly(g, [H[0], H[1], H[2], [31, 14]], '#5a4a44'); vPoly(g, [H[3], H[4], [31, 14]], '#140e0c'); // head stone
  g.strokeStyle = '#ffd24a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(27, 12); g.lineTo(30, 13); g.moveTo(32, 12.6); g.lineTo(35, 11.6); g.stroke(); // slit eyes of fire
  g.strokeStyle = '#ff6a12'; g.beginPath(); g.moveTo(27, 17); g.lineTo(29, 16); g.lineTo(31, 17.6); g.lineTo(34, 16); g.stroke(); // a jagged mouth
  for (let k = 0; k < 5; k++) vFlame(g, 22 + k * 4, 8 - (k % 2) * 2, 10 + (k % 3) * 4 + fl * 2, 2.2, (k % 2 ? 1 : -1), 'rgba(220,60,10,.9)', 'rgba(255,190,50,.9)'); // fire off the top
  for (let k = 0; k < 4; k++) { const a = a0 + k * 1.57, x = 30 + Math.cos(a) * 26, y = 40 + Math.sin(a) * 10; if (Math.sin(a) >= 0) shard(x, y, 3.4, a); } // shards in front
}
function paintMagmaGolem2(g, f) { // Hỏa Thú: a giant of black rock in jagged plates, molten veins all through it, a blazing core, fists like boulders, fire pouring off the shoulders
  const run = f < 4, ph = f % 4, bob = run ? [0, -1.8, 0, -1.8][ph] : (f % 2) * .9, sw = run ? [3, 0, -3, 0][ph] : 0, fl = f % 2, G = 111; g.translate(0, bob);
  g.fillStyle = 'rgba(255,90,20,.22)'; g.beginPath(); g.ellipse(62, 54, 58, 52, 0, 0, 7); g.fill();
  const rock = (pts, lit) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; vPoly(g, pts, '#221816');
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], nx = (a[1] - b[1]), ny = (b[0] - a[0]), l = Math.hypot(nx, ny) || 1, light = (-nx / l * .6 - ny / l * .8 + 1) / 2 * lit; vPoly(g, [a, b, [cx, cy]], `rgb(${Math.round(30 + light * 80)},${Math.round(22 + light * 56)},${Math.round(20 + light * 44)})`); } };
  const vein = (pts, w = 1.8) => { g.strokeStyle = '#ff5a10'; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); g.strokeStyle = '#ffd24a'; g.lineWidth = w * .4; g.stroke(); };
  for (const [x, l] of [[44, sw], [78, -sw]]) { rock([[x - 9 + l, 76], [x + 9 + l, 76], [x + 11 + l, 92], [x + 7 + l, 102], [x - 8 + l, 100], [x - 11 + l, 88]], 1); rock([[x - 11 + l, 100], [x + 10 + l, 99], [x + 13 + l, G], [x - 12 + l, G]], .8); vein([[x - 4 + l, 80], [x + l, 90], [x - 3 + l, 98]], 1.4); } // legs of stacked stone
  rock([[18, 26], [34, 14], [52, 22], [40, 42], [22, 44]], .9); // far shoulder
  rock([[22, 44], [34, 42], [30, 66 - sw * .5], [14, 66 - sw * .5]], .7); rock([[10, 64 - sw * .5], [32, 62 - sw * .5], [34, 80 - sw * .5], [26, 86 - sw * .5], [10, 82 - sw * .5]], .8); // far arm, fist
  rock([[36, 26], [62, 18], [90, 26], [96, 46], [84, 74], [62, 80], [40, 74], [30, 50]], 1); // torso, wide at the shoulders
  rock([[44, 54], [62, 52], [80, 56], [76, 76], [62, 80], [46, 76]], .7); // belly plate
  vein([[46, 30], [52, 40], [48, 52], [54, 64], [50, 76]]); vein([[78, 30], [72, 42], [78, 54], [72, 66]]); vein([[52, 40], [62, 44], [72, 42]], 1.4); vein([[54, 64], [62, 60], [72, 66]], 1.4);
  g.fillStyle = 'rgba(255,140,30,.9)'; vPoly(g, [[56, 36], [68, 34], [72, 46], [62, 54], [52, 46]], 'rgba(255,120,20,.95)'); vPoly(g, [[59, 39], [66, 38], [68, 46], [62, 50], [56, 45]], '#ffd24a'); g.fillStyle = '#fff6c0'; g.beginPath(); g.ellipse(62, 44, 2.6, 3, 0, 0, 7); g.fill(); // blazing core
  rock([[84, 22], [104, 18], [112, 34], [98, 46], [84, 40]], 1); // near shoulder
  rock([[94, 44], [108, 40], [112, 64 + sw * .5], [96, 66 + sw * .5]], .9); rock([[92, 64 + sw * .5], [116, 62 + sw * .5], [120, 80 + sw * .5], [110, 88 + sw * .5], [92, 84 + sw * .5]], 1); // near arm, fist
  vein([[98, 48], [104, 56], [100, 64]], 1.4); vein([[96, 70], [106, 74], [114, 70]], 1.4); for (const [x, l] of [[100, 6], [110, 9]]) vDrip(g, x, 86 + sw * .5, l, '#ff6a12');
  for (let k = 0; k < 6; k++) { vFlame(g, 22 + k * 5, 24 - (k % 2) * 3, 14 + (k % 3) * 6 + fl * 3, 4, -1.5, 'rgba(210,50,8,.95)', 'rgba(255,180,40,.95)'); vFlame(g, 86 + k * 5, 22 - (k % 2) * 3, 16 + (k % 3) * 6 + fl * 3, 4, 1.5, 'rgba(210,50,8,.95)', 'rgba(255,180,40,.95)'); } // fire off the shoulders
  rock([[60, 16], [64, 4], [76, 2], [82, 12], [76, 22], [64, 22]], 1); // head sunk between the shoulders
  vSpike(g, 64, 6, 10, -2.2, 2.4, '#1a1210'); vSpike(g, 78, 4, 10, -1.0, 2.4, '#1a1210'); // horns
  g.fillStyle = '#ffd24a'; vPoly(g, [[64, 10], [70, 12], [68, 14]], '#ffd24a'); vPoly(g, [[74, 12], [80, 9], [79, 13]], '#ffd24a'); // burning eyes
  vPoly(g, [[64, 16], [78, 15], [76, 21 + fl], [66, 21 + fl]], '#140604'); vPoly(g, [[66, 17], [76, 16.4], [75, 20 + fl], [67, 20 + fl]], 'rgba(255,110,20,.95)'); vTeeth(g, 64.6, 16, 77.4, 15.2, 6, 2, 1, '#3a2a22');
  for (let k = 0; k < 4; k++) vFlame(g, 66 + k * 3.6, 4, 8 + (k % 2) * 5 + fl * 2, 2, (k % 2 ? 1 : -1), 'rgba(210,50,8,.95)', 'rgba(255,190,50,.9)');
  for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffd24a' : '#ff7a2a'; g.fillRect(20 + ((k * 17 + f * 7) % 90), 4 + ((k * 11 + f * 5) % 14), 1.8, 1.8); } // sparks
}

Object.assign(BEAST, {
  thima: { w: 80, h: 76, sh: 26, label: 78, name: 'Thi ma', eyes: [[69, 25, '#5affe6'], [73, 25, '#5affe6']] },
  lamthi: { w: 66, h: 82, sh: 14, label: 84, name: 'Lam thi', eyes: [[23, 17, '#96e6ff'], [28, 17, '#96e6ff']] },
  hacquy: { w: 80, h: 54, sh: 24, label: 56, name: 'Hắc quỷ', eyes: [[66, 16, '#ff281e']] },
  tuthan: { w: 66, h: 90, sh: 12, label: 92, name: 'Tử thần', fly: 6, eyes: [[25, 17, '#ff1e1e'], [29, 17, '#ff1e1e']] },
  thigiao: { w: 102, h: 108, sh: 34, label: 110, name: 'Thi Giao Ma', eyes: [[71, 21, '#dcff5a'], [76, 21, '#dcff5a']] },
  hoama: { w: 90, h: 68, sh: 28, label: 70, name: 'Hỏa ma', eyes: [[71, 22, '#ffc828']] },
  hoatinh: { w: 60, h: 80, sh: 18, label: 82, name: 'Hỏa tinh', eyes: [[27, 17, '#fffad2'], [33, 17, '#fffad2']] },
  hoanguyen: { w: 62, h: 82, sh: 14, label: 84, name: 'Hỏa nguyên', fly: 12, eyes: [[29, 14, '#ffd24a'], [33, 14, '#ffd24a']] },
  hoathu: { w: 124, h: 112, sh: 44, label: 114, name: 'Hỏa Thú', eyes: [[67, 13, '#ffd24a'], [77, 12, '#ffd24a']] },
});
const B4 = {
  thima: f => vecSprite(80, 76, g => paintBrute(g, f)), lamthi: f => vecSprite(66, 82, g => paintSpearFiend(g, f)), hacquy: f => vecSprite(80, 54, g => paintWiryDemon(g, f)),
  tuthan: f => vecSprite(66, 90, g => paintReaper2(g, f)), thigiao: f => vecSprite(102, 108, g => paintZombieGiant(g, f)),
  hoama: f => vecSprite(90, 68, g => paintHornDemon2(g, f)), hoatinh: f => vecSprite(60, 80, g => paintFireWraith2(g, f)), hoanguyen: f => vecSprite(62, 82, g => paintMagmaRock(g, f)),
  hoathu: f => vecSprite(124, 112, g => paintMagmaGolem2(g, f)),
};

// ---- the men on each sect's arena: a vice master and the master. They are drawn as people, side on, and fought like beasts ----
Object.assign(LOOK, {
  pho_hn: { g: 'nam', hair: 'grey', knot: 1, long: 1, cap: 'ngoc', wep: 'tulong', robe: R5('#24103a', '#361a54', '#4c2672', '#663a94', '#8a5cb8'), inner: R5('#b8b4a8', '#e8e4d8', '#fffdf6'), trim: R5('#7a5a14', '#b08a24', '#e0b840', '#fff0a0'), sash: R5('#7a5a14', '#b08a24', '#e0b840'), lower: R5('#140820', '#1e0e2e', '#2a1640', '#381e54'), collar: '#e0b840', tassel: '#e0b840' },
  pho_hd: { g: 'nu', hair: 'black', bun: 1, long: 2, pin: '#e0b840', wep: 'phuto', robe: R5('#2a0e3a', '#3e1a56', '#562a76', '#74409a', '#9a64c0'), inner: R5('#9aa0ae', '#d4d8e2', '#f6f8fc'), trim: R5('#5a4210', '#8a6a1c', '#c09a34', '#f0cc60'), sash: R5('#5a4210', '#8a6a1c', '#c09a34'), lower: R5('#1a0824', '#2a1036', '#3a184a', '#4a2260'), collar: '#f0cc60', tassel: '#c09a34' },
  pho_ta: { g: 'nam', hair: 'black', knot: 1, long: 2, cap: 'sat', wep: 'amthi', robe: R5('#06100e', '#0c1a18', '#142824', '#1e3a34', '#2c5048'), inner: R5('#6a6474', '#9a94a4', '#c4bece'), trim: R5('#0c4e4c', '#147270', '#4ec4bc', '#9ae8e0'), sash: R5('#0c4e4c', '#147270', '#4ec4bc'), lower: R5('#040a08', '#0a1412', '#121e1c', '#1a2a26'), collar: '#4ec4bc', tassel: '#9ae8e0' },
  cm_ta: { g: 'nam', hair: 'white', knot: 1, long: 2, cap: 'kim', wep: 'amthi', robe: R5('#020404', '#080c0c', '#101818', '#1a2424', '#263434'), inner: R5('#8a8494', '#c4bece', '#eeeaf4'), trim: R5('#3a0a2a', '#62124a', '#8e206c', '#bc3a92'), sash: R5('#3a0a2a', '#62124a', '#8e206c'), lower: R5('#020404', '#080c0c', '#101818', '#1a2424'), collar: '#bc3a92', tassel: '#5affb0' },
});
// [look, name, level, boss tier, sect move shown when it strikes]
const DUEL = {
  hangnhac: { pho: ['pho_hn', 'Phó chưởng môn Hằng Hà', 11, 1], cm: ['chuongmon', 'Chưởng môn Hằng Hà', 15, 2] }, // the level of a fresh Trúc Cơ / Kết Đan (Ahn 26/12)
  huyendao: { pho: ['pho_hd', 'Phó chưởng môn Huyệt Phù', 11, 1], cm: ['phuclang', 'Phúc Lãng Khách', 15, 2] },
  thiam: { pho: ['pho_ta', 'Phó chưởng môn Âm Phiến', 11, 1], cm: ['cm_ta', 'Chưởng môn Âm Phiến', 15, 2] },
};
for (const sk in DUEL) for (const kind in DUEL[sk]) { const [look, name] = DUEL[sk][kind]; BEAST['duel_' + sk + '_' + kind] = { w: 36, h: 64, sh: 10, label: 70, name, eyes: [] }; }
const duelSprite = (look, f) => { const c = person(look, f < 4 ? 'walk' : 'stand', f < 4 ? f : 0, 'side'); return c; };
{ const beast1 = beast; beast = (kind, f = 4) => B4[kind] ? B4[kind](f) : kind.startsWith('duel_') ? duelSprite(DUEL[kind.split('_')[1]][kind.split('_')[2]][0], f) : beast1(kind, f); }

Object.assign(DROPS, { thima: [['xadam', .3], ['yeudan1', .2]], lamthi: [['huyettinh', .2], ['yeudan1', .2]], hacquy: [['bucdu', .4]], tuthan: [['thietkhoang', .4], ['yeudan1', .2]], hoama: [['huyettinh', .3], ['yeudan3', .12]], hoatinh: [['huyettinh', .3], ['yeudan3', .12]], hoanguyen: [['thietkhoang', .5], ['yeudan3', .12]], tamkhuyen: [['nanhsoi', .5], ['yeudan3', .12]] });
CX_BEAST.push(['thima', 'Thi ma', 7, 'Mộ Địa Âm Phiến', 'Xà đảm'], ['lamthi', 'Lam thi', 7, 'Mộ Địa Âm Phiến', 'Huyết tinh'], ['hacquy', 'Hắc quỷ', 7, 'Mộ Địa Âm Phiến', 'Bức dực'], ['tuthan', 'Tử thần', 7, 'Mộ Địa Âm Phiến', 'Thiết khoáng'], ['thigiao', 'Thi Giao Ma', 8, 'Mộ Địa Âm Phiến', ''],
  ['hoama', 'Hỏa ma', 12, 'Động Hỏa Thú', 'Huyết tinh'], ['hoatinh', 'Hỏa tinh', 12, 'Động Hỏa Thú', 'Huyết tinh'], ['hoanguyen', 'Hỏa nguyên', 12, 'Động Hỏa Thú', 'Thiết khoáng'], ['tamkhuyen', 'Tam đầu khuyển', 12, 'Động Hỏa Thú', 'Nanh sói'], ['hoathu', 'Hỏa Thú', 15, 'Động Hỏa Thú', 'Kết Kim Thảo']);
BOSSES.push(['b_malang', 'thigiao', 'Thi Giao Ma', 8, 'modia', 0, 0, 1.2, [['yeudan1', 1], ['huyettinh', .5]], 1],
  ['b_hoathu', 'hoathu', 'Hỏa Thú', 15, 'hoadong', 0, 0, 1.15, [['ketkim', 1], ['yeudan3', 1], ['huyettinh', 1]], 2]);

// ---- arena furniture ----
function arenaProp(k, season) {
  if (k === 'lion') { const s = Spr(30, 40), R = ramp('#3a3428', '#5a5040', '#7e725a', '#a29478', '#c8b898'); // a stone lion on a plinth
    s.rect(3, 28, 24, 11, (x, y) => y === 28 ? R[4] : x < 5 ? R[3] : R[1]); s.ell(15, 22, 9, 8, (nx, ny) => lit(R, nx, ny)); s.ell(15, 12, 8, 7, (nx, ny) => lit(R, nx, ny));
    for (let k2 = 0; k2 < 8; k2++) s.px(9 + k2 * 1.6, 7 + (k2 % 2), R[0]); s.rect(12, 14, 7, 3, R[0]); s.px(12, 11, hexv('#1a140c')); s.px(18, 11, hexv('#1a140c')); s.ell(22, 26, 3, 3, (nx, ny) => lit(R, nx, ny)); return s.done(); }
  if (k === 'brazier') { const s = Spr(22, 40), B = ramp('#1a140c', '#3a2a18', '#6a4a24', '#9a7034', '#c89a4a');
    s.rect(9, 18, 4, 20, (x) => B[x === 9 ? 3 : 1]); s.rect(5, 37, 12, 3, B[1]); s.poly([[2, 12], [20, 12], [16, 20], [6, 20]], (nx, ny) => ny < -.3 ? B[4] : B[2]);
    for (let k2 = 0; k2 < 6; k2++) s.poly([[4 + k2 * 2.4, 12], [5 + k2 * 2.4, 2 + (k2 % 3) * 2], [7 + k2 * 2.4, 12]], (nx, ny) => hexv(ny < 0 ? '#ffd24a' : '#ff6a12')); return s.done(); }
  if (k === 'pillar') { const s = Spr(18, 96), R = ramp('#3a0a0a', '#5a1210', '#861c18', '#b02a20', '#d84a36');
    s.rect(1, 88, 16, 8, hexv('#4a4a50')); s.rect(3, 6, 12, 82, (x) => R[x < 5 ? 4 : x < 9 ? 3 : x < 13 ? 2 : 1]); s.rect(0, 0, 18, 7, (x, y) => y < 2 ? hexv('#e0b840') : hexv('#7a5a14'));
    for (let y = 20; y < 80; y += 18) s.rect(3, y, 12, 2, hexv('#e0b840')); return s.done(); }
  if (k === 'throne') { const s = Spr(110, 90), G = ramp('#3a2408', '#6a4210', '#9a6a1c', '#d0a030', '#ffe07a'), R = ramp('#3a0a0a', '#6a1414', '#9a2020', '#c83a2a');
    s.rect(5, 70, 100, 20, (x, y) => y < 73 ? G[3] : G[1]); s.rect(15, 60, 80, 10, (x, y) => y < 63 ? G[4] : G[2]); // dais steps
    s.rect(30, 20, 50, 42, (x, y) => x < 33 || x > 76 ? G[2] : y < 24 ? G[4] : R[2]); s.rect(36, 30, 38, 26, (x, y) => (x + y) % 6 ? R[1] : R[3]); // the high back
    s.rect(24, 44, 10, 18, G[3]); s.rect(76, 44, 10, 18, G[3]); // arms
    s.ell(55, 14, 16, 10, (nx, ny) => lit(G, nx, ny)); for (let k2 = 0; k2 < 5; k2++) s.poly([[40 + k2 * 7, 8], [43 + k2 * 7, 0], [46 + k2 * 7, 8]], (nx, ny) => G[ny < 0 ? 4 : 3]); // a dragon crest
    s.rect(50, 11, 3, 2, hexv('#2ad8c8')); s.rect(58, 11, 3, 2, hexv('#2ad8c8')); s.rect(53, 2, 4, 4, hexv('#2ad8c8')); return s.done(); }
  if (k === 'cloudtower') return BLD.pagoda(season, 'thiam');
  if (k === 'orb') return vecSprite(40, 56, g => { // the glowing stone on a short pillar where you come and go
    g.fillStyle = vGrad(g, 30, 56, '#8a8a90', '#4a4a50'); vPath(g, [[12, 56], [14, 34], [26, 34], [28, 56]]); g.fill(); g.fillStyle = '#9a9aa2'; g.fillRect(10, 32, 20, 4);
    g.fillStyle = 'rgba(255,210,90,.35)'; g.beginPath(); g.arc(20, 20, 16, 0, 7); g.fill(); g.fillStyle = vRad(g, 20, 20, 11, '#fff2b0', '#c88a20'); g.beginPath(); g.arc(20, 20, 10, 0, 7); g.fill(); });
  if (k.startsWith('statue_')) return sectStatue(k.slice(7));
  return Spr(2, 2).done();
}
// the sect's sign, carved huge in stone, standing in the cloud behind the arena: Hằng Hà a sword driven into the rock with a glowing stone in its pommel,
// Âm Phiến a giant skeleton rising out of the ground, Huyệt Phù a pagoda of bare grey stone
// the rock each sect's great emblem is driven into: a heap of grey boulders, lit on top, cracked, moss in the joints
function rockBase(g, cx, by, w, h) {
  const B = [[-.3, .08, .2, .44], [.3, .12, .2, .4], [-.06, -.08, .26, .56], [.14, 0, .2, .46], [-.24, -.24, .14, .28], [.22, -.28, .14, .24]]; // every boulder within ±w/2 and above the foot
  B.forEach(([dx, dy, rx, ry], n) => { const x = cx + dx * w, y = by - h * .58 + dy * h, X = rx * w, Y = ry * h, P = [];
    for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283, r = 1 + .1 * Math.sin(3 * a + n * 1.7) + .06 * Math.sin(5 * a + n); P.push([x + Math.cos(a) * X * r, y + Math.sin(a) * Y * r * (a > 0 && a < 3.14 ? .92 : 1)]); } // a rounded, uneven boulder
    g.fillStyle = vGrad(g, y - Y, y + Y, '#b8b6ae', '#82807a', '#4e4c48'); g.beginPath(); P.forEach(([px, py], k) => k ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,28,26,.55)'; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = 1.6; g.beginPath(); for (let k = 10; k <= 16; k++) { const [px, py] = P[k]; k === 10 ? g.moveTo(px, py + 2) : g.lineTo(px, py + 2); } g.stroke(); // lit along its upper edge
    g.strokeStyle = 'rgba(30,28,26,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - X * .3, y - Y * .2); g.quadraticCurveTo(x, y + Y * .1, x + X * .2, y + Y * .4); g.stroke(); }); // a crack
  g.fillStyle = 'rgba(70,110,50,.7)'; for (let k = 0; k < 14; k++) { const a = k * 2.4; g.fillRect(cx + Math.cos(a) * w * .3, by - h * (.25 + (k % 5) * .1), 3 + k % 3, 2); }
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(cx, by - 4, w * .48, h * .08, 0, 0, 7); g.fill(); }
// one big boulder (Huyệt Phù, Âm Phiến): a lumpy outline, a lit top face, a shaded flank, cracks and moss
function rockOne(g, cx, by, w, h) {
  const P = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283, r = 1 + .07 * Math.sin(3 * a + 1) + .05 * Math.sin(7 * a), y = Math.sin(a) > 0 ? Math.sin(a) * .42 : Math.sin(a); P.push([cx + Math.cos(a) * w / 2 * r, by - h * .42 + y * h * .58 * r]); }
  const path = Q => { g.beginPath(); Q.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, by - 3, w * .54, h * .1, 0, 0, 7); g.fill();
  g.fillStyle = vGrad(g, by - h, by, '#bdbab2', '#8a877f', '#4c4a46'); path(P); g.fill();
  g.fillStyle = 'rgba(255,255,255,.14)'; path([[cx - w * .36, by - h * .62], [cx - w * .1, by - h * .98], [cx + w * .22, by - h * .9], [cx + w * .4, by - h * .6], [cx + w * .05, by - h * .52]]); g.fill(); // the lit top face
  g.fillStyle = 'rgba(0,0,0,.18)'; path([[cx + w * .1, by - h * .5], [cx + w * .44, by - h * .58], [cx + w * .48, by - h * .2], [cx + w * .2, by - h * .04]]); g.fill(); // the shaded east flank
  g.strokeStyle = 'rgba(30,28,26,.6)'; g.lineWidth = 1.4; path(P); g.stroke();
  g.strokeStyle = 'rgba(30,28,26,.45)'; g.lineWidth = 1; for (const Q of [[[cx - w * .3, by - h * .5], [cx - w * .22, by - h * .3], [cx - w * .26, by - h * .12]], [[cx + w * .14, by - h * .44], [cx + w * .24, by - h * .26]], [[cx - w * .04, by - h * .2], [cx + w * .06, by - h * .08]]]) { g.beginPath(); Q.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  g.fillStyle = 'rgba(70,110,50,.75)'; for (let k = 0; k < 16; k++) { const a = k * 2.4; g.fillRect(cx + Math.cos(a) * w * .36, by - h * (.14 + (k % 4) * .06), 3 + k % 3, 2); } }
function sectStatue(sk) {
  const ST = (g, y0, y1) => vGrad(g, y0, y1, '#c8c8c4', '#8a8a86', '#4a4a48'), crack = (g, pts) => { g.strokeStyle = 'rgba(40,40,40,.55)'; g.lineWidth = .8; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
  if (sk === 'hangnhac') return vecSprite(200, 300, g => {
    g.save(); g.translate(100, 246); g.rotate(.14);
    g.fillStyle = ST(g, -190, 0); vPath(g, [[-12, -150], [12, -150], [12, -10], [0, 14], [-12, -10]]); g.fill(); // the blade, point in the rock
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-2, -150, 3, 150); g.shadowColor = '#6ac8ff'; g.shadowBlur = 10; g.fillStyle = '#d8f4ff'; for (let y = -136; y < -30; y += 16) { g.fillRect(-4, y, 8, 2); g.fillRect(-1, y - 4, 2, 10); } g.shadowBlur = 0; // glowing runes down the blade crack(g, [[-6, -120], [-2, -100], [-8, -80]]); crack(g, [[6, -60], [2, -40], [8, -30]]);
    g.fillStyle = ST(g, -164, -146); vPath(g, [[-46, -152], [46, -152], [40, -144], [-40, -144]]); g.fill(); g.fillStyle = '#5a5a58'; g.fillRect(-46, -146, 92, 2); // crossguard
    g.fillStyle = vGrad(g, -196, -152, '#7a7a76', '#4a4a48'); g.fillRect(-7, -196, 14, 44); g.strokeStyle = '#3a3a38'; g.lineWidth = 1.4; for (let y = -192; y < -154; y += 6) { g.beginPath(); g.moveTo(-7, y); g.lineTo(7, y + 4); g.stroke(); } // the wrapped grip
    for (const [r, a] of [[34, .18], [24, .3]]) { g.fillStyle = `rgba(80,190,255,${a})`; g.beginPath(); g.arc(0, -208, r, 0, 7); g.fill(); } g.fillStyle = vRad(g, 0, -208, 12, '#ffffff', '#1a8ae8'); g.beginPath(); g.arc(0, -208, 11, 0, 7); g.fill(); // the glowing blue stone
    g.strokeStyle = '#8a8a86'; g.lineWidth = 3; g.beginPath(); g.arc(0, -208, 12, 0, 7); g.stroke(); g.restore();
    rockBase(g, 100, 300, 150, 62); for (const [x, y] of [[96, 190], [120, 160], [108, 130]]) { g.strokeStyle = '#3a6a34'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + 14, x + 2, y + 28); g.stroke(); } }); // ivy
  if (sk === 'thiam') return vecSprite(200, 300, g => { // Âm Phiến: a great banner of black iron and cloth, its spear-pole driven into the rock
    g.save(); g.translate(100, 252); g.rotate(-.08);
    g.fillStyle = vGrad(g, -230, 0, '#6a6870', '#34323a'); g.fillRect(-5, -226, 10, 236); // the pole, its foot in the rock
    g.fillStyle = vGrad(g, -262, -226, '#d0ccc0', '#6a665e'); vPath(g, [[0, -264], [10, -236], [0, -226], [-10, -236]]); g.fill(); vPath(g, [[-26, -228], [26, -228], [20, -220], [-20, -220]]); g.fill(); // spear head and its bar
    const C = vGrad(g, -216, -70, '#2a2632', '#141218'); g.fillStyle = C; vPath(g, [[6, -214], [92, -214], [86, -150], [94, -96], [70, -110], [62, -78], [40, -98], [26, -70], [6, -90]]); g.fill(); // the cloth, torn at the foot
    g.strokeStyle = '#8a8496'; g.lineWidth = 2; g.stroke();
    for (const [r, a] of [[30, .16], [20, .3]]) { g.fillStyle = `rgba(190,90,255,${a})`; g.beginPath(); g.arc(48, -160, r, 0, 7); g.fill(); }
    g.shadowColor = '#c070ff'; g.shadowBlur = 14; g.strokeStyle = '#f0d8ff'; g.lineWidth = 2.6; g.beginPath(); g.arc(48, -160, 16, 0, 7); g.stroke(); g.stroke(); g.beginPath(); for (let t = 0; t < 12; t += .2) { const r = 2 + t * 1.1; g.lineTo(48 + Math.cos(t) * r, -160 + Math.sin(t) * r); } g.stroke(); g.shadowBlur = 0; // the soul-seal, a spiral in a ring, glowing
    g.fillStyle = vRad(g, 0, -244, 10, '#ffffff', '#9a3aff'); g.beginPath(); g.arc(0, -244, 5, 0, 7); g.fill(); g.restore();
    rockOne(g, 100, 300, 124, 64); });
  return vecSprite(180, 300, g => { // Huyệt Phù: a great talisman of grey stone, carved and inlaid with gold, wedged deep in the rock
    g.save(); g.translate(90, 250); g.rotate(.06);
    g.fillStyle = vGrad(g, -240, 0, '#d6d2c6', '#9a968a', '#5a5852'); vPath(g, [[-34, -236], [34, -236], [36, -10], [-36, -10]]); g.fill(); g.strokeStyle = '#4a4844'; g.lineWidth = 2; g.stroke(); // the slab
    g.strokeStyle = '#c8a040'; g.lineWidth = 2.4; g.strokeRect(-27, -228, 54, 210); // inlaid border
    g.fillStyle = '#9a2a1e'; g.fillRect(-12, -222, 24, 20); g.fillStyle = '#e8c890'; g.fillRect(-8, -218, 16, 12); // the seal at its head
    g.shadowColor = '#ffd860'; g.shadowBlur = 14; g.strokeStyle = '#fff0a0'; g.lineWidth = 4; g.lineCap = 'round'; for (const [a, b, c, d] of [[-14, -186, 14, -186], [0, -186, 0, -160], [-18, -150, 18, -150], [-8, -144, -8, -110], [8, -144, 8, -110], [-14, -100, 14, -100], [0, -94, 0, -60], [-16, -52, 16, -52]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.stroke(); } g.shadowBlur = 0; // the carved rune, glowing
    for (const [r, a] of [[46, .1], [30, .18]]) { g.fillStyle = `rgba(255,214,90,${a})`; g.beginPath(); g.arc(0, -130, r, 0, 7); g.fill(); }
    crack(g, [[-30, -80], [-20, -66], [-28, -50]]); crack(g, [[24, -200], [18, -186]]); g.restore();
    rockOne(g, 90, 300, 124, 66); });
}
console.assert(Object.keys(B4).every(k => beast(k, 0).width === BEAST[k].w && beast(k, 5).height === BEAST[k].h) && beast('duel_thiam_cm', 1).width === 36, 'beasts4');
