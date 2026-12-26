// A placer for what stands on a map (houses, stalls, pens, plots, paddies, trees), written for the village and meant for the
// town next (Ahn, 25/12: bố trí công trình cho hợp lý, để còn áp dụng cho phần thành). The rules: nothing on a road or in the
// water, a margin kept from both; nothing on the places that must stay open (a square, a gate, a circle); nothing overlapping
// anything already placed. Each thing has a wished-for spot and takes the nearest clear one, searching outward in a spiral.
'use strict';
function makePlacer(W, H, { roads = [], waters = [], keepOut = [], roadGap = 12, waterGap = 16 } = {}) {
  const BW = W >> 2, busy = new Uint8Array(BW * (H >> 2)), c = document.createElement('canvas'); c.width = W; c.height = H;
  const q = c.getContext('2d'); q.lineCap = q.lineJoin = 'round'; q.strokeStyle = q.fillStyle = '#fff';
  const stroke = (cv, w) => { q.lineWidth = w; q.beginPath(); cv.L.forEach(([x, y], k) => k ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); };
  for (const r of roads) stroke(r, (r.w + roadGap) * 2);
  for (const wv of waters) stroke(wv, (wv.w + waterGap) * 2);
  for (const [x, y, rx, ry] of keepOut) { q.beginPath(); q.ellipse(x, y, rx, ry || rx, 0, 0, 7); q.fill(); }
  const d = q.getImageData(0, 0, W, H).data; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4]) busy[(y >> 2) * BW + (x >> 2)] = 1;
  const rects = [];
  const P = {
    rects, busy, BW,
    // mark ground no building may use (a cliff, a wood): f(x, y) is asked every 4 px
    block(f) { for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (f(x, y)) busy[(y >> 2) * BW + (x >> 2)] = 1; },
    clear(x0, y0, x1, y1) { if (x0 < 0 || y0 < 0 || x1 >= W || y1 >= H) return false;
      for (let y = y0; y <= y1; y += 4) for (let x = x0; x <= x1; x += 4) if (busy[(y >> 2) * BW + (x >> 2)]) return false; return true; },
    fits(x0, y0, x1, y1, gap = 12, kind = '') { return P.clear(x0, y0, x1, y1) &&
      rects.every(r => (kind && r[4] === kind) || x1 + gap < r[0] || x0 - gap > r[2] || y1 + gap < r[1] || y0 - gap > r[3]); },
    // L, R, U, D: how far the footprint reaches left, right, up and down from the foot point. Returns the foot point taken,
    // or null if nothing within reach is clear. Things of the same kind may touch each other (terraces of rice). soft: how much
    // of the top may hang over a road or the water (a roof's narrow peak), though never over another thing.
    place(wx, wy, L, R, U, D, { gap = 12, kind = '', reach = 260, name = '', quiet = 0, soft = 0 } = {}) {
      for (let r = 0; r <= reach; r += 6) for (let a = 0, n = r ? Math.max(8, r / 5 | 0) : 1; a < n; a++) {
        const x = Math.round(wx + Math.cos(a / n * 6.283) * r), y = Math.round(wy + Math.sin(a / n * 6.283) * r * .75);
        if (P.clear(x - L, y - U + soft, x + R, y + D) && rects.every(r => (kind && r[4] === kind) || x + R + gap < r[0] || x - L - gap > r[2] || y + D + gap < r[1] || y - U - gap > r[3])) { rects.push([x - L, y - U, x + R, y + D, kind]); return [x, y]; } }
      if (!quiet) console.warn('layout: no room for', name || kind, 'near', wx, wy); return null; },
    // is a point clear of every placed footprint by m px (for trees, which must not stand on a yard or a doorstep)
    open(x, y, m = 0) { if (busy[(y >> 2) * BW + (x >> 2)]) return false; return rects.every(r => x < r[0] - m || x > r[2] + m || y < r[1] - m || y > r[3] + m); },
  };
  return P;
}
// self-check: a road through the middle takes a house wished onto it to one side
{ const P = makePlacer(400, 200, { roads: [{ L: [[0, 100], [400, 100]], w: 10 }] }), at = P.place(200, 100, 30, 30, 40, 10, { name: 'test' }); console.assert(at && (at[1] + 10 < 100 - 10 - 12 || at[1] - 40 > 100 + 10 + 12), 'layout placer'); }
