// Finding a way on foot round mountains, rivers, woods and houses: A* over 8 px cells, then the corners that can be
// cut in a straight line are cut, so the hero walks like a person and not along a staircase.
// block is the world's 4 px grid (0 = open); a cell is open only if all four of its 4 px squares are.
function findPath(block, Ww, Wh, x0, y0, x1, y1) {
  const bw = Ww >> 2, gw = Ww >> 3, gh = Wh >> 3;
  const free = (cx, cy) => { if (cx < 2 || cy < 2 || cx >= gw - 2 || cy >= gh - 2) return false; const i = cy * 2 * bw + cx * 2; return !block[i] && !block[i + 1] && !block[i + bw] && !block[i + bw + 1]; };
  // can the walker go straight from where they stand to the middle of that cell
  const reach = (x, y, cx, cy) => { const dx = cx * 8 + 4 - x, dy = cy * 8 + 4 - y, n = Math.ceil(Math.hypot(dx, dy)); for (let k = 1; k <= n; k++) if (block[((y + dy * k / n) >> 2) * bw + ((x + dx * k / n) >> 2)]) return false; return true; };
  // a point on an obstacle snaps to the nearest open cell close by; for the walker (me) one they can step to comes first
  const snap = (x, y, me) => {
    const cx = x >> 3, cy = y >> 3; if (free(cx, cy)) return [cx, cy];
    for (let r = 1; r <= 6; r++) { let b = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if ((Math.abs(i) === r || Math.abs(j) === r) && free(cx + i, cy + j)) { const d = i * i + j * j + (me && !reach(me[0], me[1], cx + i, cy + j) ? 99 : 0); if (d < bd) { bd = d; b = [cx + i, cy + j]; } } if (b) return b; }
    return null;
  };
  const s = snap(x0 | 0, y0 | 0, [x0, y0]), e = snap(x1 | 0, y1 | 0); if (!s || !e) return null;
  const N = gw * gh, si = s[1] * gw + s[0], ei = e[1] * gw + e[0];
  const g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N);
  const H = [], F = [], push = (i, f) => { H.push(i); F.push(f); let k = H.length - 1; while (k) { const p = (k - 1) >> 1; if (F[p] <= F[k]) break; [H[p], H[k]] = [H[k], H[p]]; [F[p], F[k]] = [F[k], F[p]]; k = p; } };
  const pop = () => { const top = H[0], li = H.pop(), lf = F.pop(); if (H.length) { H[0] = li; F[0] = lf; let k = 0; for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < H.length && F[a] < F[m]) m = a; if (b < H.length && F[b] < F[m]) m = b; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; [F[m], F[k]] = [F[k], F[m]]; k = m; } } return top; };
  const hh = i => { const dx = Math.abs(i % gw - e[0]), dy = Math.abs((i / gw | 0) - e[1]); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
  g[si] = 0; push(si, hh(si));
  let found = si === ei;
  while (H.length && !found) {
    const i = pop(); if (shut[i]) continue; shut[i] = 1; if (i === ei) { found = true; break; }
    const cx = i % gw, cy = i / gw | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy;
      if (!free(nx, ny) || (dx && dy && (!free(cx + dx, cy) || !free(cx, cy + dy)))) continue; // no squeezing past a corner
      const j = ny * gw + nx; if (shut[j]) continue; const ng = g[i] + (dx && dy ? 1.414 : 1);
      if (ng < g[j]) { g[j] = ng; from[j] = i; push(j, ng + hh(j)); }
    }
  }
  // the open cell nearest the point can lie in a shut pocket (a herb among rocks): stop at the nearest cell that can be walked to
  let last = ei;
  if (!found) {
    const cx = x1 >> 3, cy = y1 >> 3; let bd = 17; last = -1;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const k = (cy + j) * gw + cx + i, d = i * i + j * j; if (d < bd && cx + i >= 0 && cx + i < gw && shut[k]) { bd = d; last = k; } }
    if (last < 0) return null;
  }
  const cells = []; for (let i = last; i !== -1; i = from[i]) cells.push(i); cells.reverse();
  const pts = cells.map(i => [(i % gw) * 8 + 4, (i / gw | 0) * 8 + 4]);
  // straight stretches: keep a point only where the line from the last kept point would cross a closed cell
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let k = 1; k < n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; if (!free(x >> 3, y >> 3) || !free((x + 2) >> 3, y >> 3) || !free((x - 2) >> 3, y >> 3) || !free(x >> 3, (y + 2) >> 3) || !free(x >> 3, (y - 2) >> 3)) return false; } return true; };
  const out = []; let a = pts[0];
  for (let k = 1; k < pts.length; k++) if (!clear(a, pts[k])) { a = pts[k - 1]; out.push(a); }
  const end = found && e[0] === x1 >> 3 && e[1] === y1 >> 3 ? [x1, y1] : pts[pts.length - 1];
  out.push(end);
  // the walker does not always stand where the search began (a cell half taken by a rock): step back to its open
  // cell first, or they wedge against the corner and stay there
  if (!clear([x0, y0], out[0])) out.unshift(pts[0]);
  return out;
}
// self-check: a wall with one gap is walked round through the gap
{
  const Ww = 400, Wh = 200, b = new Uint8Array((Ww >> 2) * (Wh >> 2));
  for (let y = 0; y < Wh >> 2; y++) if (y < 30 || y > 36) b[y * (Ww >> 2) + 50] = b[y * (Ww >> 2) + 51] = 1;
  const p = findPath(b, Ww, Wh, 60, 40, 340, 40);
  console.assert(p && p.some(([x, y]) => y > 110 && y < 150), 'path goes through the gap');
  for (let y = 0; y < Wh >> 2; y++) b[y * (Ww >> 2) + 50] = 1;
  console.assert(findPath(b, Ww, Wh, 60, 40, 340, 40) === null, 'no path through a closed wall');
  for (let y = 9; y < 14; y++) for (let x = 60; x < 65; x++) if (y === 9 || y === 13 || x === 60 || x === 64) b[y * 100 + x] = 1; // a pocket with an open middle
  for (let y = 0; y < Wh >> 2; y++) b[y * 100 + 50] = b[y * 100 + 51] = 0;
  const q = findPath(b, Ww, Wh, 60, 40, 250, 46); console.assert(q && Math.hypot(q[q.length - 1][0] - 250, q[q.length - 1][1] - 46) < 34, 'stops beside a shut pocket');
}
