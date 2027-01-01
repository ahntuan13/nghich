// The finish laid over what the other files draw (Ahn 31/12: nhân vật, NPC, môi trường, quái, chiêu đẹp hơn): shadows and meadow
// colour baked into the ground, light on the figures, clouds passing over, and the light a blow throws. Nothing here changes the rules.
'use strict';
const PL = (() => {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const soft = (x, y, N) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), at = N ? (m, n) => rnd(m % N, n % N) : rnd; // 0..1; with N it repeats every N cells
    const p = at(i, j) * (1 - a) + at(i + 1, j) * a, q = at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a; return p + (q - p) * b; };
  // soft() for a scan along a row: the four corners are worked out again only when the cell changes
  const scan = () => { let I = NaN, J = NaN, A, B, C, D; return (x, y) => { const i = Math.floor(x), j = Math.floor(y); if (i !== I || j !== J) { I = i; J = j; A = rnd(i, j); B = rnd(i + 1, j); C = rnd(i, j + 1); D = rnd(i + 1, j + 1); }
    const u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = A * (1 - a) + B * a, q = C * (1 - a) + D * a; return p + (q - p) * b; }; };
  const FLOWERS = { spring: ['#ffc4dc', '#ffffff', '#f8e07a'], summer: ['#ffffff', '#ffd84a', '#b9a2ff'], autumn: ['#ffb347', '#e8643a', '#fff0c8'] };

  // P: what stands on the map, [sprite, x, foot y]. wild: open grass where flowers may grow. Call once, when the map is built
  function ground(cv, block, P, season, wild) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d', { willReadFrequently: true }), H = 4, sw = Math.ceil(w / H), sh = Math.ceil(h / H);
    // shadows at a quarter size, so they come out soft; the light falls from the upper left
    const s = mk(sw, sh), q = s.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#000';
    for (const [c, x, y] of P) { if (c.height < 26) continue; const r = Math.min(c.width * .42, 90), L = Math.min(c.height * .2, 30);
      q.globalAlpha = .3; q.beginPath(); q.ellipse((x + L * .5) / H, (y - 2) / H, (r + L * .4) / H, Math.max(5, r * .34) / H, .12, 0, 7); q.fill();
      q.globalAlpha = .34; q.beginPath(); q.ellipse((x + 2) / H, (y - 2) / H, r * .62 / H, Math.max(4, r * .22) / H, 0, 0, 7); q.fill(); }
    const S = q.getImageData(0, 0, sw, sh).data, sAt = (x, y) => S[(Math.min(sh - 1, y) * sw + Math.min(sw - 1, x)) * 4 + 3];
    const im = g.getImageData(0, 0, w, h), d = im.data, bw = w >> 2, snow = season === 'winter';
    const broad = scan(), fine = scan(), wet = (x, y) => block[(y >> 2) * bw + (x >> 2)] === 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (wet(x, y) || (d[i] === 30 && d[i + 1] === 74 && d[i + 2] === 106)) continue; // the ripples look for the water's exact colour
      const fx = x / H - .5, fy = y / H - .5, a = Math.max(0, fx | 0), b = Math.max(0, fy | 0), u = Math.max(0, fx - a), v = Math.max(0, fy - b);
      const dark = ((sAt(a, b) * (1 - u) + sAt(a + 1, b) * u) * (1 - v) + (sAt(a, b + 1) * (1 - u) + sAt(a + 1, b + 1) * u) * v) / 255 * .72;
      let R = d[i], G = d[i + 1], B = d[i + 2];
      if (G >= R * .9 && G > B * 1.2 && !snow) { // grass: broad drifts of sunny and of deep green
        const n = broad(x / 150, y / 110) * .65 + fine(x / 46 + 9, y / 38) * .35 - .5, k = 1 + n * .34; R *= k * (1 + n * .22); G *= k * 1.05; B *= k * (1 - n * .3); }
      const l = R * .3 + G * .59 + B * .11, sat = 1.12, m = 1 - dark;
      d[i] = (l + (R - l) * sat) * m; d[i + 1] = (l + (G - l) * sat) * m; d[i + 2] = (l + (B - l) * sat) * (m + dark * .14); // shadows lean blue
    }
    g.putImageData(im, 0, 0);
    const FL = FLOWERS[season]; if (!wild || !FL) return;
    const grass = (x, y) => { const i = (y * w + x) * 4; return x > 6 && y > 6 && x < w - 6 && y < h - 6 && !block[(y >> 2) * bw + (x >> 2)] && d[i + 1] >= d[i] * .88 && d[i + 1] > d[i + 2] * 1.2; };
    const near = (x, y, k) => { const i = (y * w + x) * 4; return `rgb(${d[i] * k | 0},${d[i + 1] * k * 1.04 | 0},${d[i + 2] * k | 0})`; };
    for (let y = 8; y < h - 8; y += 4) for (let x = 8 + (y & 4); x < w - 8; x += 5) { // tall grass in drifts, each blade in the colour of its own ground
      const n = soft(x / 74 + 31, y / 52 + 7); if (n < .6 || rnd(x, y) > (n - .58) * 2.6 || !grass(x, y)) continue;
      const X = x + (rnd(y, x) * 4 | 0), L = 4 + (rnd(x + 3, y) * 5 | 0), lean = rnd(x, y + 5) > .5 ? 1 : -1;
      g.fillStyle = near(x, y, .74); g.fillRect(X, y - 2, 1, 4); g.fillRect(X + 2, y - 1, 1, 3); g.fillStyle = near(x, y, 1.08); g.fillRect(X + 1, y - L + 2, 1, L); g.fillStyle = near(x, y, 1.5); g.fillRect(X + 1 + lean, y - L + 1, 1, 2); }
    const LEAF = { autumn: ['#d8691e', '#b8431a', '#e8a83a'], spring: ['#ffc8d8', '#f49ab8', '#ffe4ec'] }[season];
    if (LEAF) for (const [c, x, y] of P) if (c.tree) for (let k = 0; k < 16; k++) { const X = Math.round(x + (rnd(x + k, y) - .5) * c.width * 1.3), Y = Math.round(y + (rnd(x, y + k) - .35) * 34); if (grass(X, Y)) { g.fillStyle = LEAF[k % 3]; g.fillRect(X, Y, 2, 1 + k % 2); } } // what the trees have let fall
    for (let n = 0; n < w * h / 26000; n++) { // drifts of one flower each, thick at the heart
      const X = rnd(n, 1) * w, Y = rnd(n, 2) * h, col = FL[n % FL.length], R = 16 + rnd(n, 3) * 30;
      for (let k = 0; k < R * .8; k++) { const a = rnd(n, k + 9) * 6.283, r = R * rnd(k, n + 5), x = Math.round(X + Math.cos(a) * r), y = Math.round(Y + Math.sin(a) * r * .6); if (!grass(x, y)) continue;
        g.fillStyle = 'rgba(20,50,16,.55)'; g.fillRect(x, y + 1, 1, 3); g.fillStyle = col; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = '#d8902a'; g.fillRect(x, y, 1, 1); } }
  }

  // light from the upper left on a finished sprite: a lit edge, a shaded far side, a little more colour. Changes the canvas itself
  function figure(c) {
    if (c.lit || !c.width) return c; c.lit = true;
    const w = c.width, h = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data, A = new Uint8Array(w * h);
    for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3] > 60 ? 1 : 0;
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && A[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!A[y * w + x]) continue; const i = (y * w + x) * 4, l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; if (l < 34) continue; // the ink stays ink
      let k = 1.05 - .12 * y / h; if (!on(x - 2, y - 2) || !on(x, y - 2)) k += .3; else if (!on(x + 3, y + 1)) k -= .2;
      for (let j = 0; j < 3; j++) d[i + j] = (l + (d[i + j] - l) * 1.14) * k + (k > 1.2 ? [10, 7, 0][j] : 0); }
    g.putImageData(im, 0, 0); return c;
  }

  // the same tree in three tones, so a wood is not one crown repeated; keeps the marks other code reads off the sprite
  const tones = new WeakMap(), TONE = [null, ['#0c3050', .32], ['#f0c040', .24]];
  function tone(c, n) { if (!TONE[n]) return c; let m = tones.get(c); if (!m) tones.set(c, m = {}); if (m[n]) return m[n];
    const t = mk(c.width, c.height), g = t.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = TONE[n][1]; g.fillStyle = TONE[n][0]; g.fillRect(0, 0, t.width, t.height); return m[n] = Object.assign(t, c); }

  // a king among beasts: its own shading kept, soaked in red, with a burning edge
  const kings = new WeakMap();
  function king(c) { let k = kings.get(c); if (k) return k; k = mk(c.width, c.height); const g = k.getContext('2d'); g.drawImage(c, 0, 0); const im = g.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width, h = c.height;
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 60;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] <= 60) continue; /* faint dust of a falling body stays as it is */ const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, e = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1);
      if (e) { d[i] = 255; d[i + 1] = 92; d[i + 2] = 40; } else { d[i] = Math.min(255, l * 1.15 + 34); d[i + 1] = l * .52 + d[i + 1] * .16; d[i + 2] = l * .44 + d[i + 2] * .16; } }
    g.putImageData(im, 0, 0); kings.set(c, k); return k; }

  // over the finished picture: cloud shadows drifting on the land by day, and the corners a little darker
  let cloud = null, edge = null;
  function sky(og, cx, cy, K, T, night, open) {
    const w = og.canvas.width / 1.5, h = og.canvas.height / 1.5;
    if (open && night < .5) {
      if (!cloud) { cloud = mk(256, 256); const q = cloud.getContext('2d'), im = q.createImageData(256, 256);
        for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const n = soft(x / 64, y / 64, 4) * .7 + soft(x / 25.6, y / 25.6, 10) * .3; const i = (y * 256 + x) * 4; im.data[i + 2] = 30; im.data[i + 3] = Math.max(0, Math.min(1, (n - .5) * 5)) * 62; } q.putImageData(im, 0, 0); }
      const z = 1100 * K, ox = (((cx - T * 16) * K) % z + z) % z, oy = (((cy - T * 6) * K) % z + z) % z; og.globalAlpha = 1 - night * 2;
      for (let y = -oy; y < h; y += z) for (let x = -ox; x < w; x += z) og.drawImage(cloud, x, y, z, z); og.globalAlpha = 1; }
    if (!edge || edge.width !== w) { edge = mk(w, h); const q = edge.getContext('2d'), gr = q.createRadialGradient(w / 2, h / 2, h * .5, w / 2, h / 2, w * .62); gr.addColorStop(0, 'rgba(8,8,24,0)'); gr.addColorStop(1, 'rgba(8,8,24,.42)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); }
    og.drawImage(edge, 0, 0);
  }

  // the light a sheet throws on what is round it, by the first word of its name
  const LIGHT = { fire: '255,130,40', ice: '110,200,255', lightning: '180,160,255', nature: '120,230,110', wind: '180,255,220', melee: '255,225,150',
    'xf-sword_rain': '255,215,110', 'xf-lotus': '120,230,110', 'xf-frost_shard': '110,200,255', 'xf-phoenix': '255,130,40', 'xf-stone_spike': '230,180,100', 'xf-taiji': '255,220,120', 'xf-tribulation': '180,160,255', 'xf-ascend': '255,220,130' };
  const lightOf = k => LIGHT[k] || LIGHT[k.split('-')[0]];

  // a blow landing: a ring running out over the ground and sparks thrown up. k: 0..1 through its life
  function burst(g, x, y, col, k, big) {
    const a = 1 - k, r = big * (.25 + .75 * Math.sqrt(k)); g.save(); g.globalCompositeOperation = 'lighter';
    g.strokeStyle = col; for (const [lw, al, q] of [[7 * a + 1, .3, 1], [2, .9, 1], [1.5, .5, .68]]) { g.lineWidth = lw; g.globalAlpha = al * a; g.beginPath(); g.ellipse(x, y, r * q, r * q * .42, 0, 0, 7); g.stroke(); }
    for (let i = 0; i < 16; i++) { const t = i * .393 + rnd(i, 4), v = .5 + rnd(i, 7) * .6, px = x + Math.cos(t) * r * v, py = y + Math.sin(t) * r * v * .42 - Math.sin(k * 3.14) * (18 + rnd(i, 2) * 34), s = a > .5 ? 3 : 2;
      g.globalAlpha = a; g.fillStyle = i % 3 ? col : '#ffffff'; g.beginPath(); g.arc(px, py, s * .5, 0, 7); g.fill(); }
    g.restore();
  }

  // qi rising round a body: beasts by their element, cultivators more the higher their realm
  function qi(g, x, y, col, T, n, tall, a) { if (MUC.on) a *= .4; /* in ink full strength would blot the robe */
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const u = (T * (.35 + i % 3 * .08) + i / n) % 1, s = Math.sin(i * 2.4 + T * 1.3) * (17 + i % 4 * 3), X = Math.round(x + s), Y = Math.round(y - 2 - u * tall), k = a * Math.sin(u * 3.14); g.fillStyle = col; g.globalAlpha = k * .5; g.beginPath(); g.moveTo(X - 1.5, Y); g.arc(X, Y, 1.5, Math.PI, 0); g.lineTo(X, Y + 9); g.fill(); g.globalAlpha = k; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X, Y, .8, 0, 7); g.fill(); } // a mote, its halo, its tail
    g.restore();
  }
  return { ground, figure, tone, king, sky, lightOf, burst, qi };
})();
