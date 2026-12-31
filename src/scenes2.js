// The Xianxia Pixel Pack's trees, houses and ornaments on the maps (Ahn 31/12: vẽ lại thôn, phái, thành, cây cối), in the colours of
// the season: the pictures are in scenepics.js, SC gives one ready to stand on the ground at its bottom centre.
'use strict';
const SC = (() => {
  const C = {}, NOPE = [0, 0, 0], H6 = x => [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)), lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
  const LEAF = {
    blossom: { spring: ['#6a2448', '#a4406e', '#d86a98', '#f094b8', '#ffc0d6', '#fff0f6'], autumn: ['#4a0c10', '#7c1c14', '#b83a1a', '#e2661e', '#f89a38', '#ffd070'] },
    pine: { autumn: ['#1c3222', '#2c4c2a', '#44682e', '#66863a', '#90a84c', '#c0cc70'] },
    willow: { spring: ['#1c3a1c', '#336026', '#548a34', '#80b048', '#aed468', '#dcf09c'], autumn: ['#3a3212', '#645618', '#927e24', '#bca436', '#dcc858', '#f4e890'] },
    winter: ['#3a4a50', '#5c7078', '#8ea2ae', '#c0ced8', '#e8f0f6', '#ffffff'] };
  // a colour of the drawing in this season
  const seasonal = (k, season) => { const R = LEAF[k] && (season === 'winter' ? LEAF.winter : LEAF[k][season]); if (!R) return c => c; const S = R.map(x => H6(x.slice(1))), top = k === 'blossom' ? 110 : k === 'pine' ? 118 : 140;
    return c => { const l = lum(c), leaf = c[1] > c[0] + 5 && c[1] >= c[2] - 2; return !leaf ? c : S[Math.min(5, Math.round(l / top * 4.4))]; }; };
  function pic(k, season = '', z = 1, flip = 0) {
    if (k === 'peach' && season !== 'summer') k = 'blossom'; // the fruit hangs in summer only
    const key = [k, season, z, flip].join(); if (C[key]) return C[key];
    const [w, h, pal, runs] = SCENE[k], f = seasonal(k, season), P = pal.map(x => f(H6(x))), src = unpackPic([w, h, P.map(c => c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')), runs]);
    let c = src; if (z !== 1 || flip) { c = document.createElement('canvas'); c.width = Math.round(w * z); c.height = Math.round(h * z); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; if (flip) { q.translate(c.width, 0); q.scale(-1, 1); } q.imageSmoothingEnabled = z < 1; q.drawImage(src, 0, 0, c.width, c.height);
      if (z < 1) { const im = q.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0; q.putImageData(im, 0, 0); } }
    if (season === 'winter' && !LEAF[k]) { // snow lies on whatever faces the sky
      const q = c.getContext('2d'), im = q.getImageData(0, 0, c.width, c.height), d = im.data, deep = Math.max(2, c.height * .3); for (let x = 0; x < c.width; x++) { let n = 0; for (let y = 0; y < c.height * .55 && n < deep; y++) { const i = (y * c.width + x) * 4; if (!d[i + 3]) { if (n) break; continue; } if (n < 2 || hash(x >> 1, y) > n / deep) { const l = Math.min(1, .72 + lum([d[i], d[i + 1], d[i + 2]]) / 500); d[i] = 246 * l; d[i + 1] = 250 * l; d[i + 2] = 255 * l; } n++; } } q.putImageData(im, 0, 0); }
    return C[key] = c;
  }
  // the village's huts and shrine, the town's pagoda: same places, same footprints
  const hut0 = BLD.hut, shrine0 = BLD.templeSmall, pagoda0 = BLD.pagoda;
  BLD.hut = (season, v = 0) => { const c = pic('hut' + v % 4, season === 'winter' ? season : ''); c.win = SCENE_WIN['hut' + v % 4]; return c; };
  BLD.templeSmall = (season, th) => th ? shrine0(season, th) : pic('tower', season === 'winter' ? season : '');
  BLD.pagoda = (season, kind) => { if (kind !== 'city') return pagoda0(season, kind); const c = pic('pagoda', season === 'winter' ? season : ''); c.fw = 108; c.win = [[0, -22], [0, -50], [0, -78], [0, -104], [0, -126]]; return c; };
  return pic;
})();
