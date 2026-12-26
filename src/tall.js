// columns: stand 0-1, walk 2-5, strike 6-9, cast 10-13, sit 14-15 (fly uses stand).
// The tall hero (Ahn 26/12: nhân vật cao theo hình Phàm Nhân, avatar chi tiết): sheets drawn offline (/home/claude/tall),
// recoloured here to each look's robe and hair. Sheet img/xp/tall.png: 56x106 frames, rows front/back/side for a man then a
// woman, columns stand 0-1 then walk 0-3. Avatar img/xp/ava.png: 80x80, man then woman. Each has a part map beside it:
// red = part id x20 (1 hair, 2 skin, 3 robe, 4 robe darks, 5 inner, 6 sash, 7 trousers, 8 kept), green = the drawn brightness.
'use strict';
const TALL = { FW: 56, FH: 106, AV: 80 };
const tallImg = k => { const i = new Image(); i.src = (window.XP_IMG && XP_IMG[k]) || 'img/xp/' + k + '.png'; return i; };
TALL.src = { tall: tallImg('tall'), tall_map: tallImg('tall_map'), ava: tallImg('ava'), ava_map: tallImg('ava_map') };
TALL.ready = () => Object.values(TALL.src).every(i => i.complete && i.naturalWidth);
TALL.px = {}; // decoded pixels of each sheet, read once
function tallPixels(k) {
  if (TALL.px[k]) return TALL.px[k];
  const i = TALL.src[k], c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const q = c.getContext('2d'); q.drawImage(i, 0, 0);
  return TALL.px[k] = { w: c.width, h: c.height, d: q.getImageData(0, 0, c.width, c.height).data };
}
// the brightness range each part was drawn in, so any ramp spreads over it
function tallRange(map) {
  if (map.rng) return map.rng; const lo = Array(9).fill(255), hi = Array(9).fill(0), d = map.d;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const p = d[i] / 20 | 0, l = d[i + 1]; if (l < lo[p]) lo[p] = l; if (l > hi[p]) hi[p] = l; }
  return map.rng = { lo, hi };
}
function tallRamps(L) {
  const ink = [20, 14, 18], dk = (r, k) => r.map(v => v * k);
  return { 1: HAIR[L.hair] || HAIR.black, 3: L.robe, 4: [ink, ...(L.trim || L.robe.slice(0, 3).map(c => dk(c, .6)))], 5: L.inner || L.robe.slice(2), 6: L.sash || L.trim || L.robe.slice(0, 3), 7: (typeof lowerOf === 'function' ? lowerOf(L) : L.lower) || L.robe.slice(0, 3) };
}
// one recoloured rectangle of a sheet
function tallCut(sheet, map, sx, sy, w, h, L) {
  const S = tallPixels(sheet), M = tallPixels(map), { lo, hi } = tallRange(M), R = tallRamps(L), c = document.createElement('canvas'); c.width = w; c.height = h;
  const q = c.getContext('2d'), out = q.createImageData(w, h), o = out.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((sy + y) * S.w + sx + x) * 4, j = (y * w + x) * 4; if (!S.d[i + 3]) continue;
    const p = M.d[i] / 20 | 0, r = R[p]; let col;
    if (r) { const t = (M.d[i + 1] - lo[p]) / Math.max(1, hi[p] - lo[p]); col = r[Math.max(0, Math.min(r.length - 1, Math.round(t * (r.length - 1))))]; }
    if (col) { o[j] = col[0]; o[j + 1] = col[1]; o[j + 2] = col[2]; } else { o[j] = S.d[i]; o[j + 1] = S.d[i + 1]; o[j + 2] = S.d[i + 2]; }
    o[j + 3] = 255;
  }
  q.putImageData(out, 0, 0); return c;
}
const TALL_C = new WeakMap(); // per look object: a new look (new robe, new rank) starts a fresh cache
// a frame of the tall figure for a look: pose 'walk' (f 0-3) or anything else (stand, f 0-1); view front, back or side (facing right)
function tallSprite(L, pose, f, view) {
  if (!L || !TALL.ready()) return null;
  const row = ({ front: 0, back: 1, side: 2 }[view] || 0) + (L.g === 'nu' ? 3 : 0);
  const col = pose === 'walk' ? 2 + (f % 4) : pose === 'strike' ? 6 + Math.min(3, f) : pose === 'cast' ? 10 + Math.min(3, f) : pose === 'sit' ? 14 + (f % 2) : f % 2; // strike and cast cells hold the profile, sit cells the front
  let m = TALL_C.get(L); if (!m) TALL_C.set(L, m = {}); const k = row + ',' + col;
  return m[k] || (m[k] = tallCut('tall', 'tall_map', col * TALL.FW, row * TALL.FH, TALL.FW, TALL.FH, L));
}
// the detailed bust for the HUD, the slots and the talk box
function tallAva(L) {
  if (!L || !TALL.ready()) return null;
  let m = TALL_C.get(L); if (!m) TALL_C.set(L, m = {});
  return m.ava || (m.ava = tallCut('ava', 'ava_map', L.g === 'nu' ? TALL.AV : 0, 0, TALL.AV, TALL.AV, L));
}

// ---- the people layer (Ahn 26/12, cách A): the tall hero is laid on a canvas 1.5x finer than the scene, so it keeps its detail
// while the map stays as it is. Whatever the scene drew over the hero's spot after the hero's turn (a roof, a tree in front, a
// blade, a spell) is copied on top, and the hero takes the light of the pixels around it (night, lanterns).
const TALL_K = 1.5, TALL_FOOT = [33, 102], TALL_STRIKE_HAND = [[-4.7, -48, -2.3], [10.7, -45.3, -.05], [10, -36, 1], [6, -28.7, -.45]];
const TQ = [];
function tallQ(g, c, sx, sy, f, VW, VH) {
  const x0 = Math.max(0, sx - 24), y0 = Math.max(0, sy - 70), w = Math.min(VW, sx + 24) - x0, h = Math.min(VH, sy + 2) - y0;
  if (w > 0 && h > 0) TQ.push({ c, sx, sy, f, x0, y0, w, h, pre: g.getImageData(x0, y0, w, h).data });
}
// the scene under each tall figure as it stood once every sprite was drawn, before the river ripples and the light of the hour
function tallPost(d8, VW) { for (const q of TQ) { const a = new Uint8ClampedArray(q.w * q.h * 4); for (let y = 0; y < q.h; y++) a.set(d8.subarray(((q.y0 + y) * VW + q.x0) * 4, ((q.y0 + y) * VW + q.x0 + q.w) * 4), y * q.w * 4); q.post = a; } }
function tallFlush(pc, outd, VW) {
  const pg = pc.getContext('2d'); pg.imageSmoothingEnabled = false; pg.clearRect(0, 0, pc.width, pc.height);
  for (const q of TQ.splice(0)) {
    const { x0, y0, w, h, pre } = q; let rs = 0, gs = 0, bs = 0, rb = 1, gb = 1, bb = 1;
    const same = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * VW + x0 + x) * 4, j = (y * w + x) * 4, base = q.post;
      if (Math.abs(base[j] - pre[j]) + Math.abs(base[j + 1] - pre[j + 1]) + Math.abs(base[j + 2] - pre[j + 2]) < 6) { same[y * w + x] = 1; rs += outd[i]; gs += outd[i + 1]; bs += outd[i + 2]; rb += base[j]; gb += base[j + 1]; bb += base[j + 2]; }
    }
    const lr = Math.min(1, rs / rb), lg = Math.min(1, gs / gb), lb = Math.min(1, bs / bb);
    // in front of the hero: what was drawn after its turn, and spell light that the compositor added beyond the general tint
    const t = document.createElement('canvas'); t.width = w; t.height = h; const tg = t.getContext('2d'), oc = tg.createImageData(w, h), od = oc.data; let any = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * VW + x0 + x) * 4, j = (y * w + x) * 4, base = q.post;
      const fx = Math.abs(outd[i] - base[j] * lr) + Math.abs(outd[i + 1] - base[j + 1] * lg) + Math.abs(outd[i + 2] - base[j + 2] * lb) > 60;
      if (!same[y * w + x] || fx) { od[j] = outd[i]; od[j + 1] = outd[i + 1]; od[j + 2] = outd[i + 2]; od[j + 3] = 255; any = 1; }
    }
    // the hero, in the light around it
    const hc = document.createElement('canvas'); hc.width = q.c.width; hc.height = q.c.height; const hg = hc.getContext('2d'); hg.drawImage(q.c, 0, 0);
    if (lr < .98 || lg < .98 || lb < .98) { hg.globalCompositeOperation = 'multiply'; hg.fillStyle = `rgb(${lr * 255 | 0},${lg * 255 | 0},${lb * 255 | 0})`; hg.fillRect(0, 0, hc.width, hc.height); hg.globalCompositeOperation = 'destination-in'; hg.drawImage(q.c, 0, 0); }
    pg.save(); pg.translate(Math.round(q.sx * TALL_K), Math.round(q.sy * TALL_K)); if (q.f < 0) pg.scale(-1, 1); pg.drawImage(hc, -TALL_FOOT[0], -TALL_FOOT[1]); pg.restore();
    if (any) { tg.putImageData(oc, 0, 0); pg.drawImage(t, Math.round(x0 * TALL_K), Math.round(y0 * TALL_K), Math.round(w * TALL_K), Math.round(h * TALL_K)); }
  }
}
