// Bamboo: clumps of segmented stalks with drooping leaves, a fence of bamboo poles, a bamboo pole with a lantern.
// Drawn for the bamboo grove of Hằng Hà's west woods.
'use strict';
const BAMBOO = { spring: ['#1e4a1e', '#2e6a2a', '#4a9038', '#7ab84a', '#b4e070'], summer: ['#1a421a', '#2a6026', '#428434', '#6aac44', '#a4d466'], autumn: ['#3a4a1a', '#5a6a26', '#7e8a34', '#a8aa4a', '#d0cc70'], winter: ['#2a3e2a', '#3e563a', '#58744e', '#7e9a6a', '#b0c8a0'] };
function bambooClump(season, v = 0) {
  SEED = 301 + v * 17; const w = 64, h = 150, s = Spr(w, h), G = BAMBOO[season].map(hexv), snow = season === 'winter', n = 5 + v % 3;
  const stalks = []; for (let i = 0; i < n; i++) stalks.push({ x: 10 + i * (44 / n) + rnd() * 6, top: 6 + rnd() * 34, lean: (rnd() - .5) * .14, wd: 3 + (rnd() > .6 ? 1 : 0) });
  stalks.sort((a, b) => a.top - b.top);
  for (const st of stalks) { // a stalk: dark edge, lit middle, a node ring every 13 px
    for (let y = st.top; y < h - 4; y++) { const x = st.x + (h - y) * st.lean; for (let k = 0; k < st.wd; k++) s.px(x + k, y, k === 0 ? G[1] : k === st.wd - 1 ? G[2] : G[3]); if (((y - st.top) | 0) % 13 === 0) { s.px(x - 1, y, G[0]); for (let k = 0; k < st.wd; k++) s.px(x + k, y, G[1]); s.px(x + st.wd, y, G[0]); s.px(x + 1, y - 1, G[4]); } }
    for (let j = 0; j < 7; j++) { const yy = st.top + 6 + j * 11 + rnd() * 6, x0 = st.x + (h - yy) * st.lean + (j % 2 ? st.wd : 0), dir = j % 2 ? 1 : -1; // leaves droop from the upper nodes
      for (let l = 0; l < 3; l++) { const len = 7 + rnd() * 6, a = .5 + l * .35 + rnd() * .2; for (let t = 0; t < len; t++) s.px(x0 + dir * Math.cos(a) * t, yy + Math.sin(a) * t * .7 + t * .2, t < len * .4 ? G[1] : t < len * .8 ? G[2 + (l % 2)] : G[3]); if (snow) s.px(x0 + dir * Math.cos(a) * 2, yy - 1, hexv('#f4f8fc')); } }
  }
  for (let k = 0; k < 14; k++) s.px(8 + rnd() * 48, h - 3 - rnd() * 3, G[2 + (k % 2)]);
  return s.done();
}
function bambooFence(season) {
  const s = Spr(70, 28), C = ['#5a5a2a', '#8a8a3e', '#b4b05a', '#d8d488'].map(hexv);
  for (let x = 3; x < 68; x += 9) { const hh = 22 + (x % 3); for (let y = 28 - hh; y < 28; y++) { s.px(x, y, C[1]); s.px(x + 1, y, C[2]); s.px(x + 2, y, C[1]); } s.px(x + 1, 28 - hh, C[3]); }
  for (const y of [10, 19]) for (let x = 0; x < 70; x++) { s.px(x, y, C[2]); s.px(x, y + 1, C[0]); }
  for (let x = 4; x < 68; x += 9) for (const y of [10, 19]) s.px(x + 1, y, hexv('#3a2a1a'));
  return s.done();
}
function bambooLantern(season) {
  const s = Spr(22, 58), C = ['#5a5a2a', '#8a8a3e', '#b4b05a'].map(hexv);
  for (let y = 4; y < 58; y++) { s.px(10, y, C[1]); s.px(11, y, C[2]); }
  for (let x = 11; x < 18; x++) s.px(x, 6, C[1]); s.line(17, 6, 17, 12, hexv('#2a2014'));
  s.rect(13, 12, 9, 12, (x, y) => y === 12 || y === 23 ? hexv('#2a2014') : hexv(x % 3 ? '#ffd89a' : '#f0b060')); s.rect(15, 15, 5, 6, hexv('#fff4d0'));
  return s.done();
}
console.assert(bambooClump('summer').height === 150 && bambooFence('spring').width === 70, 'bamboo');
