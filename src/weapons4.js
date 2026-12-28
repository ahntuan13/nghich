// The fifteen weapons the hero can carry, drawn again big and fierce (Ahn 28/12: cầm lên phải thấy oai phong): a great sword
// nearly as tall as its bearer, a war banner taller than a man, long talismans with their sisters fanned behind. The higher the
// grade, the wider the guard and the stronger the light. Elemental wares take the colour of the hero's element.
'use strict';
{
  // key: [kind, grade 1-4, own colour [dark, mid, light]]
  const STEEL = ['#3a4658', '#7a8ca4', '#cfe0f4'];
  const W4 = {
    kiemthuong: ['kiem', 1, STEEL], thanhcuong: ['kiem', 2, ['#155c3a', '#2fae6a', '#a8ffd0']], xichdong: ['kiem', 3, ['#7a1c10', '#e0521e', '#ffc070']],
    huyenthiet: ['kiem', 4, ['#3a1c6e', '#8a52e0', '#e0c0ff']], tulong: ['kiem', 4, ['#0c3a78', '#2a8cf0', '#c0ecff']],
    phienthuong: ['phien', 1, ['#2c3038', '#565c68', '#a0a8b4']], phienluc: ['phien', 2, ['#0e3a26', '#1e6e48', '#7affb0']], phienlam: ['phien', 3, ['#10285a', '#1e4ea0', '#8ac8ff']],
    phientim: ['phien', 4, ['#2a0c4a', '#4e1c84', '#d08cff']], amthi: ['phien', 4, ['#0a1c14', '#1c3c2c', '#6affa0']],
    phuthuong: ['phu', 1, ['#4a3a20', '#6a5830', '#e8dcb0']], thapluc: ['phu', 2, ['#0e5a30', '#1e9a54', '#a0ffc8']], thaplam: ['phu', 3, ['#0e3a80', '#1e6ad0', '#a0d8ff']],
    thaptim: ['phu', 4, ['#40108a', '#7a2ee0', '#e0b8ff']], phuto: ['phu', 4, ['#7a0c08', '#d02418', '#ffb060']],
  };
  const SIZE = { kiem: [26, 66], phien: [44, 92], phu: [30, 52] }, GRIP = { kiem: 10, phien: 26, phu: 7 };
  const OWN = new Set(['kiemthuong', 'phienthuong', 'phuthuong', 'tulong']); // plain iron, cloth and paper have no element; Tử Long is always its own blue
  const HUE = { kim: '#e8d070', moc: '#5ac04a', thuy: '#4aa0f0', hoa: '#f05a2a', tho: '#b08a50' }; // the game's element colours (NH in index.html)
  const elem = () => (window.heMain && window.heMain()) || '';
  const tone = k => { const e = elem(), c = !OWN.has(k) ? HUE[e] : null; if (!c) return W4[k][2];
    const n = parseInt(c.slice(1), 16), mix = (to, t) => '#' + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * (1 - t) + to * t).toString(16).padStart(2, '0')).join('');
    return [mix(0, .58), mix(0, .12), mix(255, .6)]; };
  const P = (g, pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const L = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const O = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const GOLD = ['#7a5210', '#d8a830', '#fff0a0'], IRON = ['#33363e', '#6c727e', '#c4ccd6'];

  const PAINT = {
    // a broad great sword: notched shoulders, a burning fuller, a winged guard
    kiem(g, [dk, md, lt], t, k) {
      const M = t > 1 ? GOLD : IRON, wide = 4.6 + t * .4;
      P(g, [[13, 0], [13 + wide * .8, 9], [13 + wide * .7, 30], [13 + wide, 40], [13 + wide, 47], [13 - wide, 47], [13 - wide, 40], [13 - wide * .7, 30], [13 - wide * .8, 9]], '#dbe6f2');
      P(g, [[13, 0], [13 + wide * .8, 9], [13 + wide * .7, 30], [13 + wide, 40], [13 + wide, 47], [13, 47]], '#8494aa');
      P(g, [[13, 4], [15.2, 12], [14.8, 44], [13, 46], [11.2, 44], [10.8, 12]], md);
      L(g, [[13, 7], [13, 43]], lt, 1.3);
      if (t >= 3) for (const y of [15, 23, 31]) { L(g, [[11, y + 3], [13, y], [15, y + 3]], dk, 1.2); O(g, 13, y + 4, .9, '#ffffff'); }
      L(g, [[13, 0], [13 - wide * .8, 9], [13 - wide * .7, 30], [13 - wide, 40]], '#ffffff', 1.2);
      if (t >= 3) for (const d of [-1, 1]) { P(g, [[13 + d * wide * .8, 27], [13 + d * (wide + 5), 21], [13 + d * wide * .9, 36]], '#b8c6da'); L(g, [[13 + d * wide, 28], [13 + d * (wide + 4), 23]], lt, 1); } // barbs
      if (t >= 4) for (const d of [-1, 1]) { P(g, [[13 + d * wide * .8, 12], [13 + d * (wide + 3.4), 6], [13 + d * wide * .9, 19]], md); }
      // guard
      const s = 7 + t * 1.2;
      P(g, [[13 - s, 43 - t], [13 - 4, 46], [13 + 4, 46], [13 + s, 43 - t], [13 + s - 1, 49], [13 + 4, 52], [13 - 4, 52], [13 - s + 1, 49]], M[1]);
      L(g, [[13 - s, 43 - t], [13 - 4, 47], [13 + 4, 47], [13 + s, 43 - t]], M[2], 1.2); L(g, [[13 - s + 1, 49], [13 - 4, 51.5], [13 + 4, 51.5], [13 + s - 1, 49]], M[0], 1.4);
      O(g, 13, 48.5, 2.8, dk); O(g, 13, 48.5, 1.8, t > 1 ? lt : md);
      // grip, pommel, tassel
      g.fillStyle = '#3a1410'; g.fillRect(11, 52, 4, 9); for (let y = 53; y < 61; y += 2.4) L(g, [[11, y], [15, y + 1.4]], '#b8862c', .9);
      O(g, 13, 63, 2.8, M[1]); O(g, 12.4, 62.3, 1.1, M[2]);
      if (t > 1) { L(g, [[13, 65], [9, 62], [6, 58]], md, 2); L(g, [[6, 58], [5, 64]], lt, 1.4); }
    },
    // a war banner: a leaf-bladed spear head, a horned crossbar, heavy torn cloth bearing a sigil
    phien(g, [dk, md, lt], t) {
      const M = t > 1 ? GOLD : IRON, deep = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .52).toString(16).padStart(2, '0')).join('');
      md = deep(md); dk = deep(dk);
      g.fillStyle = '#4a2a18'; g.fillRect(20.5, 12, 3.4, 80); g.fillStyle = '#8a5a34'; g.fillRect(20.5, 12, 1.2, 80);
      P(g, [[22, 0], [27, 9], [23.6, 15], [20.4, 15], [17, 9]], '#dbe6f2'); P(g, [[22, 0], [27, 9], [23.6, 15], [22, 15]], '#8494aa'); O(g, 22, 15.5, 2.6, M[1]);
      // cloth
      P(g, [[6, 20], [38, 20], [39, 48], [37, 70], [32, 60], [28, 73], [22, 63], [16, 73], [12, 60], [7, 70], [5, 48]], md);
      P(g, [[6, 20], [14, 20], [13, 48], [12, 60], [7, 70], [5, 48]], dk); P(g, [[31, 22], [38, 20], [39, 48], [37, 70], [32, 60]], dk);
      L(g, [[8, 22], [7.5, 48], [8.5, 65]], M[1], 1.6); L(g, [[36, 22], [36.5, 48], [35.5, 65]], M[1], 1.6); L(g, [[8, 24], [36, 24]], M[2], 1.4);
      // sigil: a demon's face, its eyes alight
      P(g, [[14, 33], [18, 36], [26, 36], [30, 33], [29, 44], [25, 52], [19, 52], [15, 44]], t > 1 ? lt : '#d8d4c4');
      P(g, [[16.5, 40], [21, 42], [20, 45], [17, 44]], '#12080a'); P(g, [[27.5, 40], [23, 42], [24, 45], [27, 44]], '#12080a');
      O(g, 18.8, 43, .9, t > 1 ? '#ff3a20' : '#888'); O(g, 25.2, 43, .9, t > 1 ? '#ff3a20' : '#888'); L(g, [[19, 49], [22, 47.6], [25, 49]], '#12080a', 1.1);
      if (t >= 3) for (const x of [12, 22, 32]) O(g, x, 57, 1.4, lt);
      // crossbar with horned ends
      g.fillStyle = M[1]; g.fillRect(3, 17, 38, 3.4); g.fillStyle = M[2]; g.fillRect(3, 17, 38, 1.1);
      for (const d of [-1, 1]) { const x = 22 + d * 19; P(g, [[x - d * 2, 17], [x + d * 3, 11 - t * .5], [x + d * 2, 20], [x - d * 1, 21]], M[1]); O(g, x, 24, 1.3, '#c01c18'); L(g, [[x, 24], [x + d, 31]], '#d8281c', 2.2); }
      O(g, 22, 90, 2.4, M[1]);
    },
    // a long talisman in the hand, two sisters fanned behind it
    phu(g, [dk, md, lt], t) {
      const sheet = (ang, len, paper) => { g.save(); g.translate(15, 44); g.rotate(ang);
        P(g, [[-6, -len], [6, -len], [6, 0], [3, -2], [0, 1.6], [-3, -2], [-6, 0]], paper); L(g, [[-4.4, -len + 2], [4.4, -len + 2], [4.4, -4], [-4.4, -4], [-4.4, -len + 2]], md, 1.1);
        O(g, 0, -len + 6, 2.6, md); O(g, 0, -len + 6, 1, lt);
        L(g, [[0, -len + 10], [0, -7]], dk, 1.6); for (let y = -len + 13; y < -9; y += 6) L(g, [[-3, y], [3, y + 1], [-2, y + 3]], dk, 1.3);
        g.restore(); };
      const paper = t >= 4 ? '#ffe9a0' : t === 1 ? '#d8cca4' : '#f8edc0';
      if (t > 1) { sheet(-.55, 32, '#c8b878'); sheet(.55, 32, '#c8b878'); }
      sheet(0, 42, paper);
      O(g, 15, 45.5, 2.4, t > 1 ? GOLD[1] : IRON[1]); L(g, [[15, 47], [12, 52]], '#c81c14', 2); L(g, [[15, 47], [18, 52]], '#c81c14', 2);
    },
  };

  // Tử Long, Hằng Hà's own sword (Ahn 28/12: khác hẳn): a deep blue blade with a dragon wound up its whole length
  function tulong(g) {
    const DK = '#06163a', MD = '#1256c8', LT = '#4ab4ff', PALE = '#c8f4ff';
    const blade = [[17, 0], [21.5, 10], [20.5, 30], [22.5, 41], [22.5, 47], [11.5, 47], [11.5, 41], [13.5, 30], [12.5, 10]];
    // the dragon goes round the blade: each turn passes once behind the steel (darker, hidden) and once in front of it
    const turn = u => u * Math.PI * 4.4, at = u => [17 + Math.sin(turn(u)) * 7, 45 - u * 33 + Math.cos(turn(u)) * 1.2], N = 130;
    const body = front => { for (const pass of [0, 1]) for (let i = 0; i <= N; i++) { const u = i / N; if ((Math.cos(turn(u)) >= 0) !== front) continue; const [x, y] = at(u), r = 1.9 - u * .5;
      if (!pass) O(g, x, y, r + .8, DK); else { O(g, x, y, r, front ? '#2cc4dc' : '#146a8c'); if (front) { if (i % 5 === 0) O(g, x, y + .2, r * .55, '#0e7ea0'); if (i % 5 === 2) O(g, x, y - r * .45, .6, PALE); if (i % 13 === 0) L(g, [[x, y - r], [x + (x > 17 ? 1.8 : -1.8), y - r - 1.8]], '#f0c850', .9); } } } };
    body(false);
    P(g, blade, MD); P(g, [[17, 0], [21.5, 10], [20.5, 30], [22.5, 41], [22.5, 47], [17, 47]], DK);
    L(g, [[17, 0], [12.5, 10], [13.5, 30], [11.5, 41]], PALE, 1.2); L(g, [[17, 4], [17, 44]], LT, 1.4);
    body(true);
    const [hx, hy] = at(1);
    P(g, [[hx - 3.6, hy + 1], [hx - 2, hy - 5], [hx + 3.4, hy - 4], [hx + 4.6, hy], [hx + 1, hy + 2.6]], DK);
    P(g, [[hx - 2.6, hy + .4], [hx - 1.4, hy - 4], [hx + 2.6, hy - 3.2], [hx + 3.6, hy - .2], [hx + .6, hy + 1.6]], '#35d6e8');
    for (const d of [-1, 1]) L(g, [[hx + d * 1.4, hy - 3.4], [hx + d * 4.4, hy - 8]], '#f0c850', 1.3);
    O(g, hx + 1.4, hy - 1.8, 1, '#ff5030'); L(g, [[hx + 3, hy], [hx + 7, hy + 2]], '#f0c850', .9);
    // guard: two dragon claws round a blue pearl
    P(g, [[5, 39], [12, 46], [22, 46], [29, 39], [27, 49], [21, 52], [13, 52], [7, 49]], '#d8a830'); L(g, [[5, 39], [12, 47], [22, 47], [29, 39]], '#fff0a0', 1.2); L(g, [[7, 49], [13, 51.5], [21, 51.5], [27, 49]], '#7a5210', 1.4);
    for (const d of [-1, 1]) L(g, [[17 + d * 11, 47], [17 + d * 14, 43], [17 + d * 12, 37]], '#35d6e8', 2);
    O(g, 17, 48.5, 3.4, DK); O(g, 17, 48.5, 2.4, LT); O(g, 16.2, 47.7, .9, '#ffffff');
    g.fillStyle = '#0c2458'; g.fillRect(15, 52, 4, 9); for (let y = 53; y < 61; y += 2.4) L(g, [[15, y], [19, y + 1.4]], '#f0c850', .9);
    O(g, 17, 63, 2.8, '#d8a830'); L(g, [[17, 65], [13, 62], [10, 58]], MD, 2); L(g, [[10, 58], [9, 64]], LT, 1.4);
  }
  const wide = k => k === 'tulong' ? [34, 66] : SIZE[W4[k][0]];

  const cache = {};
  function art(k, s) {
    const key = k + elem() + s; if (cache[key]) return cache[key];
    const [kind, t] = W4[k], [w, h] = wide(k);
    return cache[key] = vecSprite(Math.round(w * s), Math.round(h * s), g => { g.scale(s, s); if (k === 'tulong') tulong(g); else PAINT[kind](g, tone(k), t, k); });
  }
  const icons = {};
  function icon(k) {
    const key = k + elem(); if (icons[key]) return icons[key];
    const b = art(k, 1), c = document.createElement('canvas'); c.width = c.height = 34; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.translate(17, 17);
    const sword = W4[k][0] === 'kiem', z = sword ? 44 / b.height : Math.min(33 / b.width, 33 / b.height); if (sword) q.rotate(Math.PI / 4);
    q.drawImage(b, -b.width * z / 2, -b.height * z / 2, b.width * z, b.height * z); return icons[key] = c;
  }
  const w3 = weapon, small3 = window.weaponSmall, SHOT = { kiem: .5, phien: .5, phu: .72 }; // what flies at the foe stays small
  weapon = (k, vert = false) => !W4[k] ? w3(k, vert) : vert ? art(k, 1) : icon(k);
  window.weaponSmall = k => !W4[k] ? small3(k) : art(k, SHOT[W4[k][0]]);

  window.heldWeapon = k => W4[k] ? { img: art(k, 1), grip: GRIP[W4[k][0]], kind: W4[k][0], grade: W4[k][1], col: tone(k) } : null;
}
