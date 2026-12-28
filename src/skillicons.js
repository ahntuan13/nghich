// Pictures for the skill bar (Ahn 28/12): each skill's button shows what that skill looks like when it lands (pixelfx/skills.js).
'use strict';
const SKILL_ART = {};
function skillArt(k) {
  if (SKILL_ART[k]) return SKILL_ART[k];
  const s = Spr(32, 32), C = h => hexv(h);
  const arc = (cx, cy, r0, r1, a0, a1, col) => { for (let a = a0; a <= a1; a += .03) { const t = (a - a0) / (a1 - a0); for (let r = r0 + (r1 - r0) * (1 - t) * .8; r <= r1; r += .5) s.px(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), col(t, (r - r0) / (r1 - r0))); } };
  if (k === 'kim') { // Canh Kim Trảm: a gold blade sweeping round
    arc(15.5, 16, 7, 14, -2.6, 2.4, (t, u) => C(t > .8 ? '#fff8d8' : u > .75 ? '#ffe890' : u > .4 ? '#f0c040' : '#c08a22'));
    s.line(8, 24, 24, 8, C('#ffffff')); s.line(9, 24, 25, 8, C('#c8c8d0')); s.line(8, 23, 23, 8, C('#fff8d8'));
    s.line(6, 22, 11, 27, C('#e8b840')); s.line(6, 26, 8, 24, C('#6a4a2a')); s.line(5, 27, 7, 25, C('#6a4a2a'));
  } else if (k === 'moc') { // Thanh Đằng Phọc: thorned vines bursting from the ground
    s.ell(16, 28, 13, 3, (nx, ny) => C(ny < 0 ? '#3a5a22' : '#24401a'));
    for (const [x, h, w] of [[8, 19, -3], [16, 25, 2], [24, 17, 3]]) {
      for (let i = 0; i <= h; i++) { const t = i / h, X = Math.round(x + Math.sin(t * 3.4) * w), Y = 28 - i; s.rect(X - (t < .6 ? 1 : 0), Y, t < .6 ? 3 : 2, 1, (px) => C(px <= X - 1 ? '#8ee060' : px === X ? '#4cb040' : '#2a7a2e'));
        if (i % 6 === 3 && t < .85) { const d = i % 12 === 3 ? 1 : -1; s.px(X + d * 2, Y, C('#d8f0a0')); s.px(X + d * 3, Y - 1, C('#ffffff')); } }
      const X = Math.round(x + Math.sin(3.4) * w); s.poly([[X - 2, 30 - h], [X + 1, 25 - h], [X + 3, 29 - h]], C('#b8ff80')); }
  } else if (k === 'thuy') { // Huyền Băng Bạo: a row of ice spikes
    for (const [x, top, w] of [[7, 13, 5], [25, 10, 5], [12, 7, 5], [20, 15, 5], [17, 2, 6]]) { s.poly([[x - w, 29], [x, top], [x + w, 29]], (nx, ny) => C(nx < -.15 ? '#e0f6ff' : nx < .25 ? '#7ac0f0' : '#3a74c8')); s.line(x, top + 2, x - 1, 26, C('#ffffff')); }
    for (const [x, y] of [[4, 6], [28, 4], [24, 2]]) { s.px(x, y, C('#ffffff')); s.px(x - 1, y, C('#7ac0f0')); s.px(x + 1, y, C('#7ac0f0')); s.px(x, y - 1, C('#7ac0f0')); s.px(x, y + 1, C('#7ac0f0')); }
  } else if (k === 'hoa') { // Xích Viêm Phần: a whirl of fire
    for (let y = 3; y <= 29; y++) { const t = (y - 3) / 26, rx = 12.5 - t * 9.5, cx = 16 + Math.sin(y * .55) * (1.5 + (1 - t) * 1.5);
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) { const u = Math.abs(x - cx) / rx, band = (y + Math.round(x * .5)) % 6; s.px(x, y, C(band === 0 ? '#ffe070' : u < .3 ? '#ffb428' : u < .7 ? '#f06a1a' : band === 3 ? '#7a140a' : '#c8301a')); } }
    for (const [x, y] of [[3, 10], [28, 8], [27, 21], [5, 22]]) { s.px(x, y, C('#ffd040')); s.px(x, y - 1, C('#ff7a1a')); }
  } else if (k === 'tho') { // Hậu Thổ Chấn: the ground breaking, rock thrown up
    s.ell(16, 25, 15, 5.5, (nx, ny) => C(ny < -.2 ? '#b8946a' : ny < .35 ? '#8e6a42' : '#4e3622'));
    for (const [a, b, c, d] of [[16, 25, 6, 23], [16, 25, 27, 22], [16, 25, 11, 29], [16, 25, 23, 29], [16, 25, 16, 21]]) s.line(a, b, c, d, C('#140c08'));
    for (const P of [[[13, 17], [15, 4], [21, 8], [20, 18]], [[3, 19], [5, 11], [11, 13], [9, 21]], [[23, 18], [24, 10], [30, 12], [28, 20]]]) s.poly(P, (nx, ny) => C(nx < -.2 ? '#d0aa6a' : ny > .3 ? '#66482c' : '#9a7444'));
    for (const [x, y] of [[9, 6], [26, 4], [21, 2]]) s.rect(x, y, 2, 2, C('#9a7444'));
  } else if (k === 'fist') { // a mortal strikes with the bare hand
    const sk = (nx, ny) => C(ny < -.3 ? '#ffe0bc' : nx > .4 ? '#b87850' : '#e8ac7c');
    s.rect(8, 9, 17, 13, (x, y) => C(y < 12 ? '#ffe0bc' : x > 21 ? '#b87850' : '#e8ac7c')); for (const x of [12, 16, 20]) s.rect(x, 9, 1, 7, C('#8a5034'));
    s.poly([[6, 15], [18, 16], [18, 21], [8, 22]], sk); s.rect(11, 22, 11, 6, C('#5a3c8a')); s.rect(11, 22, 11, 2, C('#c8a050'));
  } else { // no element yet: the skill is still sealed
    s.ell(16, 16, 11, 11, (nx, ny) => C(Math.hypot(nx + .3, ny + .3) < .45 ? '#c8c8d0' : Math.hypot(nx, ny) < .8 ? '#8a8a92' : '#4a4a52'));
    for (const [x, y, w, h] of [[13, 10, 6, 2], [18, 11, 2, 4], [15, 15, 4, 2], [15, 16, 2, 3], [15, 21, 2, 2]]) s.rect(x, y, w, h, C('#2a2030'));
  }
  return SKILL_ART[k] = s.done();
}
// the health flask turned blue: the linh lực bottle is the same shape, told apart by its colour
function blueFlask(src) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const q = c.getContext('2d'); q.drawImage(src, 0, 0);
  const im = q.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) if (d[i] > d[i + 2] + 40 && d[i] > d[i + 1] + 40) { const r = d[i], g = d[i + 1], b = d[i + 2]; d[i] = b; d[i + 1] = Math.min(255, g + r * .25); d[i + 2] = r; } // only the red liquid
  q.putImageData(im, 0, 0); return c;
}
