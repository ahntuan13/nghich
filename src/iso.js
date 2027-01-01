// The slanting view (Ahn 1/1/2027: góc nhìn của Võ Lâm): the land turned 45 degrees and seen from above at a slope, two to one. The game still walks, fights, saves and
// talks to the others on the plan it always had; only while a frame is drawn do the map and everybody on it stand where the slanting view puts them, and a click is led back.
//   view x = x - y + the plan's height,  view y = (x + y) / 2
// A new kind of building needs a line in KIND below, or it stays drawn from the front.
'use strict';
const ISO = (() => {
  const I = { on: /[?&]goc=xien\b/.test(location.search), cur: null } /* Ahn 1/1/2027: back to the straight view, only the camera higher; the slant stays behind ?goc=xien */, views = new WeakMap(), B = BR, mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const P = (x, y, H) => [x - y + H, (x + y) / 2], Q = (X, Y, H) => [Y + (X - H) / 2, Y - (X - H) / 2];
  // is this place seen on the slant? The sects, the town, the arenas and the caves keep the old view until their halls are drawn for it
  I.of = W => !!(I.on && MUC.on && W && !W.iso && !W.pvp); // everywhere but the duelling stone, a picture painted whole for its own view
  I.to = (W, x, y) => I.of(W) ? P(x, y, W.h) : [x, y];
  I.back = (W, X, Y) => I.of(W) ? Q(X, Y, W.h) : [X, Y];
  I.turn = (W, a) => { const [x, y] = I.dir(W, Math.cos(a), Math.sin(a)); return Math.atan2(y, x); };
  I.size = W => I.of(W) ? [W.w + W.h, (W.w + W.h) / 2] : [W.w, W.h];
  // a way on the plan as it looks on the screen, and a way on the screen as a way on the plan
  I.dir = (W, dx, dy) => I.of(W) ? [dx - dy, (dx + dy) / 2] : [dx, dy];
  I.step = (W, sx, sy) => { if (!I.of(W)) return [sx, sy]; if (sx && sy) sy *= .5; /* two keys at once run along the roads */ return [sy + sx / 2, sy - sx / 2]; };

  // ---------- buildings, drawn in fine pixels round the middle of their front foot: u along the front, v back from it, h up ----------
  const R3 = (u, v, h = 0) => [u + v, (u - v) / 2 - h], lerp = (a, b, t) => a + (b - a) * t;
  const shadeSide = (d, y0, y1) => { B.g.fillStyle = 'rgba(38,30,40,.26)'; B.g.fillRect(-d / 2, y1, d, y0 - y1); };
  const poly = (L, f, lw = 1.6) => { B.wash(L, f); B.ink([...L, L[0]], lw, B.INK, .9, 1); };
  // a roof over the plan a x d (its middle at v = m), its eaves at h0, drawing in to at x dt at h1, with lifted corners
  function roof(m, a, d, at, dt, h0, h1, col, thatch) { col = col || (thatch ? ['#d8b46a', '#a98238', '#a98238'] : ['#4f6f78', '#2f4850', '#33434a']);
    const A = a / 2, D = d / 2, At = at / 2, Dt = dt / 2, lift = thatch ? 2 : Math.min(16, a * .045), up = (t, s) => h0 + (h1 - h0) * Math.pow(s, thatch ? 1.1 : 1.35) + lift * Math.pow(Math.abs(t), 6) * (1 - s) * (1 - s), G = B.g;
    const F = (t, s) => R3(t * lerp(A, At, s), m - lerp(D, Dt, s), up(t, s)), S = (t, s) => R3(lerp(A, At, s), m + t * lerp(D, Dt, s), up(t, s)), Z = (t, s) => R3(-lerp(A, At, s), m + t * lerp(D, Dt, s), up(t, s)), K = (t, s) => R3(t * lerp(A, At, s), m + lerp(D, Dt, s), up(t, s));
    const run = (f, n = 14) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), face = X => [...run(k => X(k * 2 - 1, 0)), ...run(k => X(1, k)), ...run(k => X(1 - 2 * k, 1), 4), ...run(k => X(-1, 1 - k))], yr = L => [Math.min(...L.map(p => p[1])), Math.max(...L.map(p => p[1]))];
    for (const X of [K, Z]) B.wash(face(X), col[1]);
    const line = thatch ? '#6b5126' : '#1f2c31';
    for (const [X, w, dark] of [[F, a, 0], [S, d, 1]]) { const L = face(X), [y0, y1] = yr(L); B.wash(L, B.grad(y0, y1, col[1], col[0]), () => { const [mx, my] = X(-.3, .45); B.blob(mx, my, w * .34, '#eef2e6', dark ? .12 : .3, .6); if (dark) { G.fillStyle = 'rgba(20,18,34,.28)'; G.fillRect(-4000, -4000, 8000, 8000); } });
      const n = Math.max(5, Math.round(w / (thatch ? 6 : 9))); for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, e = thatch ? B.rr(0, .5) : 0; B.ink(run(k => X(t, e + (1 - e) * k), 6), thatch ? 1 : 1.35, line, thatch ? .55 : .65, 1); }
      if (thatch) for (let k = 1; k < 4; k++) B.ink(run(t => { const p = X(t * 2 - 1, k / 4); return [p[0], p[1] + B.rr(-1, 1)]; }, 10), 1, line, .35, 1);
      B.ink(run(k => X(k * 2 - 1, 0)).map(p => [p[0], p[1] + 1]), 4, '#1c2326', .95, 1); }
    B.ink(run(k => Z(-1, k)), 2.4, '#1c2326', .9, 1); // the far left edge
    const cap = (L, w) => { B.ink(L, w, '#1c2326', .95, 1); B.ink(L, w * .5, thatch ? '#9a7a40' : col[2] || '#33434a', .95, 1); };
    cap(run(k => F(1, k)), thatch ? 4 : 6); if (at > 4) { const e = thatch ? 0 : 5; cap([R3(-At - e, m - Dt, h1 + e + 2), R3(-At, m - Dt, h1 + 2), R3(0, m - Dt, h1 + 1), R3(At, m - Dt, h1 + 2), R3(At + e, m - Dt, h1 + e + 2)], thatch ? 9 : 11); } }
  const plinth = (a, d, h, o = 6) => { const A = a / 2 + o, D0 = -o, D1 = d + o, c = '#d9d5c4'; poly([R3(-A, D0, h), R3(A, D0, h), R3(A, D1, h), R3(-A, D1, h)], '#e4e0d0'); poly([R3(-A, D0), R3(A, D0), R3(A, D0, h), R3(-A, D0, h)], c); poly([R3(A, D0), R3(A, D1), R3(A, D1, h), R3(A, D0, h)], '#aeab9e'); for (let u = -A + 20; u < A; u += 22) B.ink([R3(u, D0), R3(u, D0, h)], .9, '#6a675a', .6); for (let v = 22; v < D1; v += 22) B.ink([R3(A, v), R3(A, v, h)], .9, '#55534a', .6); };
  // one storey: its front wall and the end wall on the right; i: how far the walls stand in from the plan
  const storey = (a, d, i, y, bh, o) => { const w = a - 2 * i, e = d - 2 * i; if (I.paneKey) o = { ...o, pane: '#ff00ff' };
    { const g = B.g; g.save(); g.transform(1, -.5, 0, 1, ...R3(w / 2, d / 2)); B.storey(-y, e, bh, { ...o, door: null }); shadeSide(e, -y, -y - bh); g.restore(); }
    { const g = B.g; g.save(); g.transform(1, .5, 0, 1, ...R3(0, i)); B.storey(-y, w, bh, o); g.restore(); } return y + bh; };
  const steps = (a, h) => { for (let k = 3; k >= 0; k--) { const o = 6 + (3 - k) * 5, t = h * (k + 1) / 4 * .9, w = a * .11; poly([R3(-w, -o, t), R3(w, -o, t), R3(w, -o - 5, t), R3(-w, -o - 5, t)].reverse(), '#eeeadb', 1); poly([R3(-w, -o - 5, t), R3(w, -o - 5, t), R3(w, -o - 5, t - h / 4), R3(-w, -o - 5, t - h / 4)], '#b9b5a6', 1); } };
  // each: the plan [front, depth, height] from the old front picture's W x H (fine pixels), and the painter
  const KIND = {
    // a sect's gate (pailou) built in the slant like the halls, on the line of the flat one: four pillars, the beams, the plaque, three roofs
    gate: { size: (W, H) => [W * .9, 26, H], f(W, H, o = {}) { const d = 26, c = o.pillar || '#a5503e', bm = o.beam || '#4f7f7c', rc = o.roof || ['#4f6f78', '#2f4850', '#33434a'];
      const sh = (h, k) => '#' + [1, 3, 5].map(i => Math.round(Math.max(0, Math.min(255, parseInt(h.slice(i, i + 2), 16) * (1 + k)))).toString(16).padStart(2, '0')).join(''); const bx = (u0, u1, v0, v1, h0, h1, f) => { poly([R3(u0, v0, h1), R3(u1, v0, h1), R3(u1, v1, h1), R3(u0, v1, h1)], sh(f, .12), 1.1); poly([R3(u0, v0, h0), R3(u1, v0, h0), R3(u1, v0, h1), R3(u0, v0, h1)], f, 1.1); poly([R3(u1, v0, h0), R3(u1, v1, h0), R3(u1, v1, h1), R3(u1, v0, h1)], sh(f, -.25), 1.1); };
      const m = d / 2, pw = W * .022;
      for (const [x, y, w] of [[-.31, .52, .24], [0, .6, .42]]) bx((x - w / 2) * W, (x + w / 2) * W, m - 5, m + 5, y * H - H * .055, y * H, bm);
      for (const u of [-.42, -.2]) { const h = Math.abs(u) > .3 ? H * .6 : H * .66; bx(u * W - pw * 1.6, u * W + pw * 1.6, m - 8, m + 8, 0, H * .085, '#cfcabb'); bx(u * W - pw, u * W + pw, m - pw, m + pw, 0, h, c); }
      bx(-W * .175, W * .175, m - 3, m + 3, H * .605, H * .755, '#24343a'); { const L = [R3(-W * .16, m - 3, H * .615), R3(W * .16, m - 3, H * .615), R3(W * .16, m - 3, H * .745), R3(-W * .16, m - 3, H * .745)]; B.ink([...L, L[0]], 2, '#d9b25a', 1, 1); }
      for (const u of [.2, .42]) { const h = Math.abs(u) > .3 ? H * .6 : H * .66; bx(u * W - pw * 1.6, u * W + pw * 1.6, m - 8, m + 8, 0, H * .085, '#cfcabb'); bx(u * W - pw, u * W + pw, m - pw, m + pw, 0, h, c); }
      bx(.19 * W, .43 * W, m - 5, m + 5, .52 * H - H * .055, .52 * H, bm);
      for (const u of [-1, 1]) { B.g.save(); B.g.translate(u * W * .33, u * W * .33 / 2); roof(m, W * .3, d * 2.2, W * .2, 0, H * .575, H * .575 + H * .13, rc); B.g.restore(); }
      roof(m, W * .5, d * 2.4, W * .34, 0, H * .755, H * .755 + H * .2, rc); } },
    hut: { size: (W, H) => [W * .74, W * .5, H * .44 + Math.max(H * .5, W * .22)], f(W, H, o) { const [a, d] = this.size(W, H), bh = H * .44, c = o.roof || ['#d8b46a', '#a98238', '#a98238']; storey(a, d, 0, 2, bh, { wall: o.wall || '#e6dcc0', pillar: '#7d6247', bays: 3, door: '#8a6242' }); roof(d / 2, a * 1.3, d * 1.4, a * .62, 0, bh - 4, bh + Math.max(H * .46, W * .2), c, !o.roof); } },
    hall: { size: (W, H) => [W * .72, W * .46, H + W * .05], f(W, H, o) { const [a, d] = this.size(W, H), b = Math.min(18, H * .1), h = H - b, n = o.fl || 1, oo = { ...o, door: '#7a3b2e' }; plinth(a, d, b); steps(a, b); let y = b;
      if (n === 1) { const bh = h * .4; y = storey(a, d, 0, y, bh, oo); roof(d / 2, a * 1.28, d * 1.42, a * .62, 0, y - 5, y + Math.max(h * .46, d * .46), o.roof); }
      else for (let k = 0; k < n; k++) { const i = k * W * .05, bh = h * (n > 2 ? (k ? .13 : .2) : k ? .15 : .27), last = k === n - 1, A = a - 2 * i, D = d - 2 * i; y = storey(a, d, i, y, bh, k ? o : oo); const up = last ? Math.max(h * .28, D * .42) : h * .1; roof(d / 2, A * 1.28, D * 1.42, last ? A * .62 : A - W * .08, last ? 0 : D - W * .08, y - 5, y + up, o.roof); if (!last) y += up - 3; } } },
    tower: { size: (W, H) => [W * .56, W * .56, H], f(W, H, n, o = {}) { const [a, d] = this.size(W, H), b = H * .05, unit = (H * .92 - b) / n; plinth(a, d, b); let y = b; for (let k = 0; k < n; k++) { const i = k * W * .022, last = k === n - 1, A = a - 2 * i, D = d - 2 * i, bh = unit * .58; y = storey(a, d, i, y, bh, { ...o, bays: 3, door: k ? null : '#7a3b2e' }); const up = unit * (last ? .8 : .36); roof(d / 2, A * 1.36, D * 1.36, last ? 2 : A - W * .04, last ? 2 : D - W * .04, y - 4, y + up, o.roof); y += up - 2; } const [x, t] = R3(0, d / 2, y); B.ink([[x, t + 4], [x, t - H * .06]], 3, '#8a6a34'); B.g.fillStyle = '#d9b25a'; B.g.beginPath(); B.g.arc(x, t - H * .03, 3.4, 0, 7); B.g.fill(); } },
    pavilion: { size: (W, H) => [W * .6, W * .6, H], f(W, H, o = {}) { const [a, d] = this.size(W, H), b = H * .09, bh = H * .42, post = (u, v) => { const [x, y] = R3(u, v, b); B.box(x - 3, y - bh, 6, bh, '#9a4a38', 1.2); }; plinth(a, d, b); const A = a / 2 - 6; post(-A, d - 6); post(-A, 6); post(A, d - 6); post(A, 6); roof(d / 2, a * 1.35, d * 1.35, 3, 3, b + bh - 4, b + bh + Math.max(H * .36, d * .4), o.roof); } },
    // the smith's open shed: a back wall and a left one of dark boards, the forge glowing in the corner, the anvil out front, a thatch roof on four posts
    smithy: { size: (W, H) => [W * .78, W * .5, H * .82], f(W, H) { const [a, d, h] = this.size(W, H), A = a / 2, bh = h * .5, wall = (P, c) => { poly(P, c); };
      poly([R3(-A - 4, -4), R3(A + 4, -4), R3(A + 4, d + 4), R3(-A - 4, d + 4)], '#8d7a62', 1);
      wall([R3(-A, d), R3(A, d), R3(A, d, bh), R3(-A, d, bh)], '#3a2a22'); for (let k = 1; k < 6; k++) B.ink([R3(-A, d, bh * k / 6), R3(A, d, bh * k / 6)], 1, '#1e1410', .7);
      wall([R3(-A, 0), R3(-A, d), R3(-A, d, bh), R3(-A, 0, bh)], '#4a362a'); for (let k = 1; k < 6; k++) B.ink([R3(-A, 0, bh * k / 6), R3(-A, d, bh * k / 6)], 1, '#1e1410', .7);
      const fx = -A + a * .2, fv = d * .62, fw = a * .17, fh = bh * .62, top = [R3(fx - fw, fv - fw * .6, fh), R3(fx + fw, fv - fw * .6, fh), R3(fx + fw, fv + fw * .6, fh), R3(fx - fw, fv + fw * .6, fh)];
      poly([R3(fx - fw, fv - fw * .6), R3(fx + fw, fv - fw * .6), R3(fx + fw, fv - fw * .6, fh), R3(fx - fw, fv - fw * .6, fh)], '#8a8a80'); poly([R3(fx + fw, fv - fw * .6), R3(fx + fw, fv + fw * .6), R3(fx + fw, fv + fw * .6, fh), R3(fx + fw, fv - fw * .6, fh)], '#6a6a62'); poly(top, '#9a9a90');
      { const [x, y] = R3(fx, fv - fw * .6, fh * .45); B.g.fillStyle = '#ff7a2a'; B.g.beginPath(); B.g.ellipse(x - fw * .2, y, fw * .55, fh * .22, 0, 0, 7); B.g.fill(); B.g.fillStyle = '#ffd070'; B.g.beginPath(); B.g.ellipse(x - fw * .2, y + 2, fw * .3, fh * .12, 0, 0, 7); B.g.fill(); }
      { const [x, y] = R3(a * .12, d * .3, 0); B.box(x - 12, y - 16, 24, 7, '#2e2e32', 1.2); B.box(x - 6, y - 9, 12, 9, '#3a3a3e', 1.2); }
      for (let k = 0; k < 3; k++) { const [x, y] = R3(A * .3 + k * 9, d, bh * .8); B.ink([[x, y], [x, y + bh * .4]], 3, k % 2 ? '#c8d0d4' : '#9aa4aa'); }
      for (const [u, v] of [[-A, 0], [A, 0], [A, d]]) { const [x, y] = R3(u, v); B.box(x - 3, y - bh - 4, 6, bh + 4, '#6a4a2a', 1.2); }
      roof(d / 2, a * 1.25, d * 1.45, a * .6, 0, bh - 4, bh + h * .45, null, 1); } },
  };
  // which painter a small picture would call, found by letting it call them without drawing
  const found = new WeakMap();
  function kindOf(c) { if (found.has(c)) return found.get(c); let r = null; const o = c.hdp; if (o && o.f && !o.tree) { const was = {}; for (const k of [...Object.keys(KIND), 'gate']) { was[k] = B[k]; B[k] = (...a) => { if (!r) r = [k, a]; }; } const t = mkc(8, 8); try { B.on(t.getContext('2d'), 1); if (!o.kind) o.f(c.width * 2, c.height * 2, t.getContext('2d')); } catch (e) { /* not a building */ } for (const k in was) B[k] = was[k]; if (!r && o.kind) r = [o.kind, []]; } found.set(c, r); return r; }

  // things that are a length of something: what lies along the front runs down to the right, what runs back runs up to the right; the flat ones lie on the ground
  const ALONG = new Set(['paling', 'bamboofence', 'stonerow', 'rail', 'citywall', 'smithy', 'vgate', 'gate', 'fieldgate', 'byre', 'board', 'bench', 'logs', 'strawgate', 'rack', 'coop', 'line', 'cart']), BACK = new Set(['fencev']), FLAT = new Set(['plot', 'mud', 'pond', 'herbbed', 'petals']);
  const made = new Map();
  // the slanting picture of a small one: { c: canvas for hd.js, ax, ay: where its foot is in it, edge(x): how far below the foot its near side touches the ground at x, a, d }
  function prop(c) { let m = made.get(c); if (m !== undefined) return m; m = null; const r = kindOf(c), w = c.width, h = c.height;
    const mk = (l, rt, t, b, f, edge, e = {}) => { const k = mkc(l + rt, t + b); k.isoProp = 1; k.hdp = { s: c.hdp.s || 11 + w * 31 + h * 7, p: 0, etch: c.hdp.etch, f: () => { B.g.translate((l - rt), -b * 2); f(B.g); } }; return { c: k, ax: l, ay: t, edge, ...e }; };
    if (r && KIND[r[0]]) { const K = KIND[r[0]], [, , ...rest] = r[1], [a2, d2, h2] = K.size(w * 2, h * 2), a = a2 / 2, d = d2 / 2, e = a * .22 + 8; m = mk(a / 2 + e, a / 2 + d + e, h2 / 2 + d / 2 + 10, a / 4 + e * .5 + 6, () => K.f(w * 2, h * 2, ...(rest.length ? rest : [{}])), x => x < -a / 2 ? -a / 4 : x < a / 2 ? x / 2 : Math.max(a / 4 - d / 2, a / 4 - (x - a / 2) / 2)); m.house = r[0] !== 'smithy' && r[0] !== 'gate'; }
    else if (r && ALONG.has(r[0])) m = mk(w / 2 + 10, w / 2 + 10, h + w / 4 + 12, w / 4 + 6, g => { g.transform(1, .5, 0, 1, 0, 0); c.hdp.f(w * 2, h * 2, g); }, x => Math.max(-w / 4, Math.min(w / 4, x / 2)));
    else if (r && BACK.has(r[0])) m = mk(6, h + 10, h / 2 + 26, 8, g => { g.transform(1, -.5, 0, 1, h, -h / 2); B.g === g && THING.paling(h * 2, 44); }, x => -Math.max(0, Math.min(h, x)) / 2);
    else if (r && FLAT.has(r[0])) { m = mk(w / 2 + 4, w / 2 + h + 4, h / 2 + w / 4 + 10, w / 4 + 6, g => { g.transform(1, .5, -1, .5, 0, 0); c.hdp.f(w * 2, h * 2, g); }, () => -1e6); m.flat = 1; }
    made.set(c, m); return m; }

  // ---------- a town wall standing up: flat it was only painted, a top and a face. Built in short pieces so each goes in the depth order;
  // what stood on it (the gate tower, the corner towers) is lifted onto its top, and soldiers walk there (city2.js) ----------
  const WALL_H = 52;
  // the flat picture with the painted wall faces taken off: beside the standing wall they are only ground, a stone foot outside, paving inside
  function flatWall(W, R) { const c = mkc(W.cv.width, W.cv.height), q = c.getContext('2d'); q.drawImage(W.cv, 0, 0); const { x0, x1, yN, yS, top, gate } = R;
    q.drawImage(W.cv, x0, yN[1], x1 - x0, yN[1] - yN[0] - top, x0, yN[0] + top, x1 - x0, yN[1] - yN[0] - top); // inside the north wall: the ground just south of it, once more
    const a = yS[0] + top, b = yS[1]; q.fillStyle = '#948e7e'; q.fillRect(x0, a, x1 - x0, b - a); q.fillStyle = 'rgba(60,54,46,.35)'; for (let y = a + 8; y < b; y += 9) q.fillRect(x0, y, x1 - x0, 1); for (let y = a, r = 0; y < b; y += 9, r++) for (let x = x0 + (r % 2) * 11; x < x1; x += 22) q.fillRect(x, y, 1, 9);
    q.fillStyle = 'rgba(40,36,30,.3)'; q.fillRect(x0, a, x1 - x0, 4); q.drawImage(W.cv, gate[0], yS[0] + 4, gate[1] - gate[0], top - 8, gate[0], a, gate[1] - gate[0], b - a); return c; } // the way out through the gate, paved
  function rampart(V, R, p) { const Hf = WALL_H * 2, parts = [], { x0, x1, yN, yS, gate, arches, doors, face, top } = R, [xi0, xi1] = R.xi;
    const piece = (xa, xb, ya, yb, o = {}) => { const Hh = o.H || WALL_H, Hf = Hh * 2, a = (xb - xa) * 2, d = (yb - ya) * 2, A = a / 2, m = 6, l = a / 4 + m, rt = a / 4 + d / 2 + m, t = (a / 2 + d) / 4 + Hh + (o.ct || 12), b = a / 8 + m, k = mkc(l + rt, t + b), along = a >= d;
      k.hdp = { s: 7 + xa * 13 + ya * 7, p: 0, f: () => { B.g.translate(l - rt, -b * 2); paint(); } };
      const box = (u0, u1, v0, v1, h0, h1, c) => { poly([R3(u0, v0, h1), R3(u1, v0, h1), R3(u1, v1, h1), R3(u0, v1, h1)], c[0], 1.1); poly([R3(u0, v0, h0), R3(u1, v0, h0), R3(u1, v0, h1), R3(u0, v0, h1)], c[1], 1.1); poly([R3(u1, v0, h0), R3(u1, v1, h0), R3(u1, v1, h1), R3(u1, v0, h1)], c[2], 1.1); };
      const M = ['#b4ae9e', '#8e8776', '#6e685a'];
      const paint = () => { box(-A, A, 0, d, 0, Hf, ['#a8a292', '#8c8472', '#6c6556']);
        for (let h = 14; h < Hf - 4; h += 14) { B.ink([R3(-A, 0, h), R3(A, 0, h)], .8, '#3e382e', .35, 1); B.ink([R3(A, 0, h), R3(A, d, h)], .8, '#2e2a22', .35, 1); } // brick courses
        for (let h = 0, r = 0; h < Hf - 14; h += 14, r++) { for (let u = -A + (r % 2) * 14; u < A; u += 28) B.ink([R3(u, 0, h), R3(u, 0, h + 14)], .7, '#3e382e', .25, 1); for (let v = (r % 2) * 14; v < d; v += 28) B.ink([R3(A, v, h), R3(A, v, h + 14)], .7, '#2e2a22', .25, 1); }
        B.ink([R3(-A, 0, Hf), R3(A, 0, Hf), R3(A, d, Hf)], 2.2, '#d2ccbc', .7, 1); // the lit lip of the walkway
        for (const [cx, w, h] of o.arches || []) { const u = (cx - (xa + xb) / 2) * 2, W2 = w, top = h / face * Hf, r = W2 / 2, L = [R3(u - r, 0, 0)]; for (let i = 0; i <= 12; i++) { const t = Math.PI - i / 12 * Math.PI; L.push(R3(u + Math.cos(t) * r, 0, top - r + Math.sin(t) * r)); } L.push(R3(u + r, 0, 0)); poly(L, '#1c1816', 1.4); B.ink(L.slice(1, -1), 2.4, '#c8c2b2', .8, 1); }
        if (o.door) { const [v0, v1] = o.door; poly([R3(A, v0, 0), R3(A, v1, 0), R3(A, v1, Hf * .7), R3(A, v0, Hf * .7)], '#46281a', 1.4); for (let i = 0; i < 4; i++) { const [x, y] = R3(A, v0 + (v1 - v0) * (.3 + (i % 2) * .4), Hf * (.25 + (i >> 1) * .25)); B.g.fillStyle = '#c8a050'; B.g.fillRect(x - 1.5, y - 1.5, 3, 3); } }
        if (o.crown) return o.crown(A, d, Hf, box, M);
        const mer = (u, v) => box(u, u + (along ? 16 : 10), v, v + (along ? 10 : 16), Hf + 6, Hf + 18, M); // a low parapet along both long edges with merlons on it, the far one first
        if (along) { for (const v of [d - 10, 0]) { box(-A, A, v, v + 10, Hf, Hf + 6, M); for (let u = -A + 4; u < A - 12; u += 28) mer(u, v); } }
        else { for (const u of [-A, A - 10]) { box(u, u + 10, 0, d, Hf, Hf + 6, M); for (let v = d - 20; v >= 4; v -= 28) mer(u, v); } } };
      const [X, Y] = p((xa + xb) / 2, yb), edge = x => x < -a / 4 ? -a / 8 : x < a / 4 ? x / 2 : Math.max(a / 8 - d / 4, a / 8 - (x - a / 4) / 2);
      const q = { c: k, ax: l, ay: t, edge, X, Y, wall: 1 }; V.props.push(q); parts.push(q); };
    const run = (from, to, f, cuts = []) => { const S = [from, ...cuts.filter(c => c > from && c < to), to]; for (let i = 0; i < S.length - 1; i++) { const n = Math.ceil((S[i + 1] - S[i]) / 100); for (let j = 0; j < n; j++) f(S[i] + (S[i + 1] - S[i]) * j / n, S[i] + (S[i + 1] - S[i]) * (j + 1) / n); } };
    const inArch = (a0, a1) => arches.filter(([c]) => c >= a0 && c < a1);
    const tN = [yN[0], yN[0] + top], tS = [yS[0], yS[0] + top]; // only the top strip stands: the painted face beside it was the flat picture's way of showing its height
    run(x0, x1, (a0, a1) => piece(a0, a1, tN[0], tN[1]));
    run(x0, x1, (a0, a1) => piece(a0, a1, tS[0], tS[1], { arches: inArch(a0, a1) }), [gate[0], gate[1], ...arches.map(([c, w]) => c - w / 2 - 20), ...arches.map(([c, w]) => c + w / 2 + 20)]);
    for (const [xa, xb] of [[x0, xi0], [xi1, x1]]) run(tN[1], tS[0], (a0, a1) => piece(xa, xb, a0, a1, a0 <= doors[0] && a1 >= doors[1] ? { door: [(a1 - doors[1]) * 2, (a1 - doors[0]) * 2] } : {}), [doors[0] - 10, doors[1] + 10]);
    // what stood on the wall (halls, in the flat picture) gives way to what a wall has (Ahn 1/1/2027, after his pictures): watchtowers no wider than
    // the wall's own bastion, and over each gate a bastion standing out from the wall with the gatehouse on it
    const on = (x, y) => x >= x0 - 2 && x <= x1 + 2 && (y >= tN[0] - 2 && y <= tN[1] + 2 || y >= tS[0] - 2 && y <= tS[1] + 2 || (x <= xi0 + 2 || x >= xi1 - 2) && y >= tN[0] && y <= tS[1]);
    const spots = []; for (let i = V.props.length - 1; i >= 0; i--) { const m = V.props[i]; if (!m.wall && m.px != null && on(m.px, m.py)) { spots.push([m.px, m.py]); V.props.splice(i, 1); } }
    const roofC = ['#5a6e74', '#34474e', '#3a4a50'];
    const merRing = (A, d, h, box, M, u0 = -A, u1 = A, v0 = 0, v1 = d) => { const s = 22; for (let v = v1 - 12; v >= v0 + 2; v -= s) box(u0, u0 + 10, v, v + 10, h, h + 12, M); for (let u = u0 + 2; u < u1 - 10; u += s) box(u, u + 12, v1 - 10, v1, h, h + 12, M); for (let v = v1 - 12; v >= v0 + 2; v -= s) box(u1 - 10, u1, v, v + 10, h, h + 12, M); for (let u = u0 + 2; u < u1 - 10; u += s) box(u, u + 12, v0, v0 + 10, h, h + 12, M); };
    const watch = (A, d, Hf, box, M) => { merRing(A, d, Hf, box, M); const h0 = Hf + 30, i = A * .34; for (const [u, v] of [[-A + i, d - i], [A - i, d - i], [-A + i, i], [A - i, i]]) { const [x, y] = R3(u, v, Hf); B.box(x - 2.5, y - 30, 5, 30, '#8a3b2e', 1.1); } roof(d / 2, A * 1.7, d * .85, A * .2, d * .05, h0 - 2, h0 + A * .55, roofC); };
    const gatehouse = (A, d, Hf, box, M) => { merRing(A, d, Hf, box, M); const a2 = A * 2 - 28, d2 = d - 28; B.g.save(); B.g.translate(...R3(0, 14)); let y = storey(a2, d2, 0, Hf, 64, { wall: '#ebe3cf', pillar: '#8a3b2e', bays: 5, door: null }); roof(d2 / 2, a2 * 1.1, d2 * 1.3, a2 - 20, d2 - 20, y - 3, y + 14, roofC); y += 8; y = storey(a2, d2, 14, y, 46, { wall: '#ebe3cf', pillar: '#8a3b2e', bays: 5, door: null }); roof(d2 / 2, (a2 - 28) * 1.2, (d2 - 28) * 1.4, (a2 - 28) * .55, 0, y - 3, y + d2 * .55, roofC); B.g.restore(); };
    const tower = (x, y, w, o = {}) => piece(x - w / 2, x + w / 2, y - w / 2, y + w / 2, { H: WALL_H + 12, ct: w * .9 + 40, crown: watch, ...o });
    for (const [x, y] of spots) { const mid = (tN[0] + tN[1]) / 2, sid = (tS[0] + tS[1]) / 2, gx = (gate[0] + gate[1]) / 2;
      if (Math.abs(x - gx) < 40 && (Math.abs(y - sid) < 30 || Math.abs(y - mid) < 30)) { const yc = Math.abs(y - sid) < 30 ? sid : mid; piece(gx - 64, gx + 64, yc - 30, yc + 34, { H: WALL_H + 16, ct: 190, crown: gatehouse, arches: yc === sid ? [[gx, 60, 56]] : [] }); continue; }
      const cx = x <= xi0 + 2 ? (x0 + xi0) / 2 : x >= xi1 - 2 ? (xi1 + x1) / 2 : x, cy = Math.abs(y - mid) < 30 ? mid : Math.abs(y - sid) < 30 ? sid : y; tower(cx, cy, 52); }
  }

  // ---------- the map as it lies in the view ----------
  // a sect's terraces: flat, the wall under each was painted as a band in front of it; slanting, the band goes (the mountainside below
  // shows through) and I.terr stands the wall up under the edge instead
  function flatTerr(W, L) { const c = mkc(W.cv.width, W.cv.height), q = c.getContext('2d'); q.drawImage(W.cv, 0, 0);
    for (const { side, p } of L) if (!side) for (const [x, e, h] of p) { if (e + 2 * h <= W.cv.height) q.drawImage(W.cv, x, e + h, 2, h, x, e, 2, h); else { q.fillStyle = '#3a3e34'; q.fillRect(x, e, 2, h); } }
    return c; }
  // the walls, each a chain of points along a terrace's edge, hung down under it in pieces of ~24 px so each goes in the depth order
  I.terr = (D, V, g, cx, cy, VW, VH, L) => { const H = V.of.h;
    for (const c of L) { const S = c.s || (c.s = c.p.map(([x, y, h]) => [...P(x, y, H), Math.round(h * .8)]));
      for (let k0 = 0; k0 < S.length - 1; k0 += 12) { const Q = S.slice(k0, k0 + 13); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, hm = 1e9; for (const [x, y, h] of Q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y + h); hm = Math.min(hm, h); }
        if (x1 < cx - 10 || x0 > cx + VW + 10 || y1 < cy || y0 > cy + VH) continue;
        D.push([y0 + .5, () => { const T = Q.map(([x, y, h]) => [x - cx, y - cy, h]), line = (o, cap) => { g.beginPath(); T.forEach(([x, y, h], i) => { const d = Math.min(o, cap ? h : o); i ? g.lineTo(x, y + d) : g.moveTo(x, y + d); }); };
          g.fillStyle = c.side ? '#6f685e' : '#8f877b'; g.beginPath(); T.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = T.length - 1; i >= 0; i--) g.lineTo(T[i][0], T[i][1] + T[i][2]); g.closePath(); g.fill();
          g.strokeStyle = c.side ? '#4e4840' : '#676055'; g.lineWidth = 1; for (let r = 1; r * 9 < hm; r++) { line(r * 9); g.stroke(); }
          g.beginPath(); let run = k0 * 2.2; for (let i = 1; i < T.length; i++) { const [ax, ay] = T[i - 1], [bx, by] = T[i], l = Math.hypot(bx - ax, by - ay); for (let r = 0; r * 9 < hm; r++) { const st = 14, off = (r & 1) * 7; let t = Math.ceil((run - off) / st) * st + off; for (; t < run + l; t += st) { const f = (t - run) / l, x = ax + (bx - ax) * f, y = ay + (by - ay) * f + r * 9; g.moveTo(x, y); g.lineTo(x, Math.min(y + 9, ay + hm)); } } run += l; } g.stroke();
          g.strokeStyle = '#2e2a24'; g.lineWidth = 1.4; line(1e9, 1); g.stroke(); g.strokeStyle = '#d8d0bc'; g.lineWidth = 2; line(0); g.stroke(); }]); } } };
  // a sect in the slanting view: the mountainside between the terraces (painted peaks and washes would lie sheared on it) is a sea of cloud
  I.clouds = V => { const W = V.of, H = W.h, Z = W.Z, O = [], st = 28; if (!Z) return O;
    for (let Y = 0; Y < V.h; Y += st * .5) for (let X = (Y / (st * .5) & 1) * st / 2; X < V.w; X += st) { const jx = X + (hash(X, Y) - .5) * 22, jy = Y + (hash(Y, X) - .5) * 12, [a, b] = Q(jx, jy, H); if (a < 0 || b < 0 || a >= W.w || b >= H || Z[(b | 0) * W.w + (a | 0)]) continue;
      const u = hash(X + 3, Y), r = u > .85 ? 34 + u * 14 : 13 + u * 18; O.push([jx - r - 2, jy - r, jx + r + 2, jy + r * .7 + 5, q => { q.fillStyle = '#d9d3c4'; q.beginPath(); q.ellipse(jx, jy + 4, r, r * .62, 0, 0, 7); q.fill(); q.fillStyle = '#f7f3e8'; q.beginPath(); q.ellipse(jx, jy, r, r * .62, 0, 0, 7); q.fill(); q.strokeStyle = 'rgba(120,112,96,.35)'; q.lineWidth = .8; q.beginPath(); q.ellipse(jx, jy, r, r * .62, 0, Math.PI * 1.05, Math.PI * 1.95); q.stroke(); }, 991]); }
    return O; };
  function view(W) { let V = views.get(W); if (V) return V; const H = W.h, w = W.w + H, h = w / 2, T0 = W.T, p = (x, y) => P(x, y, H);
    V = Object.create(W); Object.assign(V, { of: W, iso: 1, w, h, hdT: null, hdOps: null, bins: new Map(), props: [], miniInk: null }); views.set(W, V);
    // the ground: the old picture laid down on the slant; past its edges the last strip of it is mirrored on and on
    // no whole slanting picture is kept (it was 12 to 44 MB a map, and cards reset under too much, 1/1/2027): ground tiles paint their own piece
    // of it (I.ground), and whoever still asks for V.cv (the light graphics, the big map) gets one made then, let go again in HD
    const S = 30, src0 = T0.rampart ? flatWall(W, T0.rampart) : W.cv;
    V.ground = (q, x0, y0, cw, ch, src = src0) => { q.save(); q.fillStyle = '#4c6a3a'; q.fillRect(0, 0, cw, ch); q.imageSmoothingQuality = 'high'; q.setTransform(1, .5, -1, .5, H - x0, -y0);
      const C = [Q(x0, y0, H), Q(x0 + cw, y0, H), Q(x0, y0 + ch, H), Q(x0 + cw, y0 + ch, H)], inside = C.every(([a, b]) => a > 2 && b > 2 && a < W.w - 2 && b < H - 2);
      if (!inside) for (let k = Math.ceil(w / 2 / S); k >= 0; k--) { const m = k & 1; for (const [x, y, sx, sy, sw, sh, fx, fy] of [[-S * (k + 1), 0, 0, 0, S, H, !m, 0], [W.w + S * k, 0, W.w - S, 0, S, H, !m, 0], [0, -S * (k + 1), 0, 0, W.w, S, 0, !m], [0, H + S * k, 0, H - S, W.w, S, 0, !m]]) { q.save(); q.translate(x + (fx ? sw : 0), y + (fy ? sh : 0)); q.scale(fx ? -1 : 1, fy ? -1 : 1); q.drawImage(src, sx, sy, sw, sh, 0, 0, sw + .6, sh + .6); q.restore(); } }
      q.drawImage(src, 0, 0); q.restore(); };
    let whole = null; Object.defineProperty(V, 'cv', { get() { if (!whole) { whole = mkc(w, h); const t = T0.terr && flatTerr(W, T0.terr); V.ground(whole.getContext('2d'), 0, 0, w, h, t || src0); if (t) t.width = 0; if (MUC.on) setTimeout(() => { if (MUC.on && whole) { whole.width = 0; whole = null; } }, 4000); } return whole; } });
    const bw = w >> 2, bh = h >> 2, WB = W.w >> 2, blk = new Uint8Array(bw * bh); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const [a, b] = Q(x * 4 + 2, y * 4 + 2, H); blk[y * bw + x] = a < 0 || b < 0 || a >= W.w || b >= H ? 1 : W.block[(b >> 2) * WB + (a >> 2)]; } V.block = blk; V.w = bw * 4; V.h = bh * 4;
    // the covers that say where the cliffs are, turned the same way (past the edge they go on as they ended)
    const cover = G => { if (!G) return G; const o = mkc(bw, bh), q = o.getContext('2d'), im = q.createImageData(bw, bh), N = new Float32Array(bw * bh); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const [a, b] = Q(x * 4 + 2, y * 4 + 2, H), i = Math.max(0, Math.min(G.W - 1, a >> 2)), j = Math.max(0, Math.min(G.H - 1, b >> 2)), v = G.V[j * G.W + i]; N[y * bw + x] = v; im.data[(y * bw + x) * 4 + 3] = v * 255; } q.putImageData(im, 0, 0); return { V: N, W: bw, H: bh, c: o }; };
    const off = f => f && ((X, Y) => f(...Q(X, Y, H))), ring = ([x, y, rx, ry]) => [...p(x, y), (rx + ry) * .72, (rx + ry) * .36];
    if (W.cliffs) V.cliffs = W.cliffs.filter(c => c && c.G).map(c => ({ ...c, G: cover(c.G), off: off(c.off) }));
    if (W.rock) V.rock = { ...W.rock, G: cover(W.rock.G), L: cover(W.rock.L), R: cover(W.rock.R), off: off(W.rock.off), keep: W.rock.keep && W.rock.keep.map(ring) };
    // painted on the ground: round stones only move, whatever lies flat is laid on the slant
    if (W.paint) V.paint = W.paint.map(([x0, y0, x1, y1, f]) => { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, [X, Y] = p(cx, cy), a = (x1 - x0) / 2, b = (y1 - y0) / 2; return a < 12 && b < 12 ? [X - a, Y - b, X + a, Y + b, q => { q.translate(X - cx, Y - cy); f(q); }] : [X - a - b, Y - (a + b) / 2, X + a + b, Y + (a + b) / 2, q => { q.transform(1, .5, -1, .5, H, 0); f(q); }]; });
    // everything standing: buildings and fences get their slanting picture, the rest only moves
    V.woods = new Map(); const put = (c, X, Y) => { const k = (X >> 8) + ',' + (Y >> 8); (V.bins.get(k) || V.bins.set(k, []).get(k)).push([c, X, Y]); }, all = [...W.bins.values()].flat(), trees = [];
    // a sect's walls stand where the flat picture had a band under each terrace: what stood on that band would float on the wall's face;
    // what is right at the edge goes up onto the terrace, the small things further down (trees, flags) go
    const face = T0.terr ? (() => { const S = new Map(), E = new Map(); for (const { side, p: L } of T0.terr) for (const [a, b, h] of L) { const M = side ? E : S, k = (side ? b : a) >> 1; (M.get(k) || M.set(k, []).get(k)).push([side ? a : b, h * .8]); }
      return (x, y) => { for (const [e, hs] of S.get(x >> 1) || []) if (y > e - 1 && y < e + hs + 4) return y - e < 10 ? [x, e - 3] : null; for (const [e, hs] of E.get(y >> 1) || []) if (x > e - 1 && x < e + hs + 4) return x - e < 10 ? [e - 3, y] : null; return [x, y]; }; })() : null;
    for (const [c, x0, y0] of all) { let x = x0, y = y0; if (face) { const f = face(x, y); if (!f && c.width <= 70) continue; if (f) [x, y] = f; } const [X, Y] = p(x, y), m = prop(c); if (m) { V.props.push({ ...m, X, Y, px: x, py: y }); } else { put(c, X, Y); if (c.tree) trees.push(c); } }
    if (T0.rampart) rampart(V, T0.rampart, p);
    // woods past the edge of the plan, so the view never ends in nothing
    if (trees.length) for (let j = -40; j < h + 120; j += 30) for (let i = -40; i < w + 40; i += 44) { const X = i + (hash(i, j) - .5) * 34, Y = j + (hash(j, i) - .5) * 22, [a, b] = Q(X, Y, H); const out = Math.max(-a, -b, a - W.w, b - H); if (out > 14) { const c = trees[hash(i + 7, j) * trees.length | 0], x = X | 0, y = Y | 0; for (let u = (x - c.width / 2 - 16) >> 8; u <= (x + c.width / 2 + 16) >> 8; u++) for (let v = (y - c.height - 16) >> 8; v <= (y + 16) >> 8; v++) { const k = u + ',' + v; (V.woods.get(k) || V.woods.set(k, []).get(k)).push([c, x, y]); } } }
    // named spots. A spot up in the air over something's foot (a lamp, a window, a sign) keeps its height over that foot
    const foot = (x, y) => { let b = null, n = 1e9; for (const [c, px, py] of all) { const d = Math.abs(px - x); if (d < c.width / 2 + 2 && y <= py && y > py - c.height - 6 && d + (py - y) * .3 < n) { n = d + (py - y) * .3; b = py; } } return b == null ? y : b; }, up = q => { const fy = foot(q[0], q[1]), [X, Y] = p(q[0], fy); return [X, Y + q[1] - fy, ...q.slice(2)]; }, flat = q => [...p(q[0], q[1]), ...q.slice(2)];
    const T = V.T = Object.create(T0); for (const k of ['lamps', 'windows', 'signs', 'glows', 'smoke']) if (T0[k]) T[k] = T0[k].map(up); for (const k of ['glint', 'names', 'sakura', 'landings']) if (Array.isArray(T0[k])) T[k] = T0[k].map(flat); if (T0.hauson) { const [a, b, c, d] = T0.hauson, L = [p(a, b), p(c, b), p(c, d), p(a, d)]; T.hauson = [Math.min(...L.map(q => q[0])), Math.min(...L.map(q => q[1])), Math.max(...L.map(q => q[0])), Math.max(...L.map(q => q[1]))]; }
    if (T0.spots) { T.spots = {}; for (const k in T0.spots) T.spots[k] = flat(T0.spots[k]); }
    for (const k of ['med', 'altar']) if (Array.isArray(T0[k])) T[k] = Array.isArray(T0[k][0]) ? T0[k].map(flat) : flat(T0[k]);
    for (const k of ['portal', 'letter', 'exit', 'fire', 'stele', 'incense', 'danlo', 'cave', 'fallAt']) if (Array.isArray(T0[k])) T[k] = flat(T0[k]);
    if (T0.pads) T.pads = T0.pads.map(([c, x, y]) => { const [X, Y] = p(x + c.width / 2, y + c.height / 2); return [c, X - c.width / 2, Y - c.height / 2]; });
    const line = F => ({ ...F, L: F.L.map(q => p(q[0], q[1])), len: undefined, at: undefined }); if (T0.flow) T.flow = T0.flow.map(line); if (T0.stream) T.stream = { ...T0.stream, L: T0.stream.L.map(q => p(q[0], q[1])) };
    if (T0.fall) T.fall = [].concat(T0.fall).map(F => { const [x, y] = p(F.options.x, F.options.y); return { ...F, options: { ...F.options, x, y } }; }); T.wrows = null; if (T0.bridgesAt || !W.field) T.bridgesAt = (T0.bridgesAt || V2_BRIDGES).map(flat);
    V.cliffs = V.cliffs || null; const bent = new Map(); V.line = F => bent.get(F) || bent.set(F, { ...F, L: F.L.map(q => p(q[0], q[1])) }).get(F);
    V.list = () => [...[...V.bins.values()].flat(), ...V.props.map(m => [m.c, m.X - m.ax + m.c.width / 2, m.Y - m.ay + m.c.height])]; return V; }
  // a map painted straight onto its tiles (hd.js hdOps): each painter laid down on the slant
  I.ops = (V, O) => O.map(([x0, y0, x1, y1, f, s]) => { const H = V.of.h, L = [P(x0, y0, H), P(x1, y0, H), P(x1, y1, H), P(x0, y1, H)]; return [Math.min(...L.map(q => q[0])), Math.min(...L.map(q => q[1])), Math.max(...L.map(q => q[0])), Math.max(...L.map(q => q[1])), q => { q.transform(1, .5, -1, .5, H, 0); f(q); }, s]; });
  // a place left behind gives back its houses' strips; they are cut again if it comes back
  I.leave = W => { const V = W && W.iso ? W : views.get(W); if (!V) return; for (const m of V.props) if (m.cols) { for (const C of m.cols) if (C) { C[2].width = 0; if (C[4]) C[4].width = 0; } m.cols = null; } };
  I.view = view; I.kindOf = kindOf; I.prop = prop;
  // the slanting buildings of a frame, cut into upright strips so that somebody at a corner is in front of one wall and behind the other
  // the rows each upright strip of a picture really has paint in, from its fine picture: drawing the empty rest cost a screenful every frame
  const cols = (c, s, house) => { const lit = house && panes(c), { cv: f, p } = HD.of(c), k = f.width / (c.width + 2 * p), d = f.getContext('2d').getImageData(0, 0, f.width, f.height).data, fw = f.width, out = [];
    for (let i = 0; i < c.width; i += s) { const a = Math.max(0, (i + p) * k | 0), b = Math.min(fw, Math.ceil((i + s + p) * k)); let t = -1, u = -1; for (let y = 0; y < f.height && t < 0; y++) for (let x = a; x < b; x++) if (d[(y * fw + x) * 4 + 3] > 6) { t = y; break; } for (let y = f.height - 1; y >= 0 && u < 0; y--) for (let x = a; x < b; x++) if (d[(y * fw + x) * 4 + 3] > 6) { u = y; break; } if (t < 0) { out.push(null); continue; } const T = Math.max(0, Math.floor(t / k - p - 1)), U = Math.min(c.height, Math.ceil(u / k - p + 1)), w = Math.min(s + .6, c.width - i), q = mkc(w * k, (U - T) * k); q.live = 1; q.getContext('2d').drawImage(f, (i + p) * k, (T + p) * k, q.width, q.height, 0, 0, q.width, q.height); out.push([T, U, q, w, lit && litStrip(lit, (i + p) * k, (T + p) * k, q.width, q.height)]); } if (lit) lit.width = 0; HD.drop(c); return out; }; // the strips hold it all now
  // the window panes of a house, lit at night: painted once more with the panes in a key colour, and only those pixels kept, warm
  const panes = c => { if (!c.hdp || !c.hdp.f) return null; const k2 = mkc(c.width, c.height), f0 = c.hdp.f; k2.hdp = { ...c.hdp, f: (...a) => { I.paneKey = 1; try { f0(...a); } finally { I.paneKey = 0; } } }; const f = HD.of(k2).cv, q = f.getContext('2d'), im = q.getImageData(0, 0, f.width, f.height), d = im.data; let n = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i] - d[i + 1] > 90 && d[i + 2] - d[i + 1] > 90 && d[i + 3] > 100) { d[i] = 255; d[i + 1] = 178; d[i + 2] = 76; n++; } else d[i + 3] = 0; } if (!n) return null; q.putImageData(im, 0, 0); return f; };
  const litStrip = (f, x, y, w, h) => { const q = mkc(w, h), z = q.getContext('2d'); q.live = 1; z.drawImage(f, x, y, w, h, 0, 0, w, h); const d = z.getImageData(0, 0, q.width, q.height).data; let n = 0, sx = 0, sy = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { n++; sx += (i >> 2) % q.width; sy += (i >> 2) / q.width | 0; } if (n < 6) return null;
    // only the panes' own box is kept: a whole strip for a few lit pixels was as much memory again as the house (card resets, 1/1/2027)
    let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { const X = (i >> 2) % q.width, Y = (i >> 2) / q.width | 0; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    const o = mkc(x1 - x0 + 1, y1 - y0 + 1); o.live = 1; o.getContext('2d').drawImage(q, -x0, -y0); q.width = 0; o.at = [sx / n, sy / n]; o.fw = w; o.fh = h; o.ox = x0; o.oy = y0; return o; };
  // where the lit panes are, for the glow of the night light (index.html)
  I.panes = (V, cx, cy, VW, VH, f) => { for (const m of V.props) { if (!m.cols) continue; const x0 = m.X - m.ax, y0 = m.Y - m.ay; if (x0 > cx + VW || x0 + m.c.width < cx || y0 > cy + VH || y0 + m.c.height < cy) continue; m.cols.forEach((C, j) => { const L = C && C[4]; if (L) { const k = L.fw / C[3]; f(x0 + j * 20 + L.at[0] / k, y0 + C[0] + L.at[1] / k); } }); } }; // each strip its own small picture: cutting it out of the big one every frame was slow
  // a wide sprite (a tree) goes wholly before or wholly after a house it overlaps, by where its foot stands, so the strips never cut it in two
  const KEYS = new WeakMap();
  I.key = (V, p) => { let k = KEYS.get(p); if (k !== undefined) return k; const [c, x, y] = p, hw = c.width / 2; k = y;
    for (const m of V.props) { if (m.flat) continue; const x0 = m.X - m.ax, y0 = m.Y - m.ay, w = m.c.width; if (x + hw <= x0 || x - hw >= x0 + w || y - c.height >= y0 + m.c.height || y <= y0) continue;
      const ks = []; for (let i = 0; i < w; i += 20) if (x0 + i + 20 > x - hw && x0 + i < x + hw) ks.push(m.Y + m.edge(i + 10 - m.ax)); if (!ks.length) continue;
      const e = m.Y + m.edge(Math.max(x0, Math.min(x0 + w, x)) - m.X); k = y >= e ? Math.max(k, ...ks) + .5 : Math.min(k, ...ks) - .5; }
    KEYS.set(p, k); return k; };
  // the woods past the edge, where nobody walks: painted into the ground tiles as they are made (hd.js), so they cost nothing a frame
  I.wood = (V, c, i, j, K) => { const L = V.woods && V.woods.get(i + ',' + j); if (!L) return; const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, -i * 256 * K, -j * 256 * K); q.imageSmoothingQuality = 'high';
    for (const [t, x, y] of L.slice().sort((a, b) => a[2] - b[2])) { const m = HD.of(t), p = m.p; q.drawImage(m.cv, x - t.width / 2 - p, y - t.height - p, t.width + 2 * p, t.height + 2 * p); } q.setTransform(1, 0, 0, 1, 0, 0); };
  // the village bridges: their railings stand up off the flat deck, post by post, each piece in the depth order so a walker on the deck is between them
  I.rails = (D, V, g, cx, cy, VW, VH, L) => { const H = V.of.h; for (const [bx, by, o, len, wd = 17] of L) { const st = wd > 20; // a city bridge is stone: grey rails, thicker posts const [X0, Y0] = P(bx, by, H); if (X0 < cx - 120 || X0 > cx + VW + 120 || Y0 < cy - 80 || Y0 > cy + VH + 80) continue;
    for (const side of [-1, 1]) { const at = a => o === 'v' ? P(bx + side * wd, by - len / 2 + a, H) : P(bx - len / 2 + a, by + side * wd, H), n = Math.max(4, Math.round(len / 16)), h = 11;
      for (let k = 0; k < n; k++) { const [x1, y1] = at(len * k / n), [x2, y2] = at(len * (k + 1) / n); D.push([Math.max(y1, y2) + (side > 0 ? 2 : -2), () => { const u1 = x1 - cx, v1 = y1 - cy, u2 = x2 - cx, v2 = y2 - cy;
        g.lineCap = 'round'; g.strokeStyle = '#2a1a0c'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(u1, v1 - h); g.lineTo(u2, v2 - h); g.moveTo(u1, v1 - h * .45); g.lineTo(u2, v2 - h * .45); g.stroke();
        g.strokeStyle = st ? '#8e887a' : '#8a5e34'; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = st ? '#c8c2b0' : '#c8925a'; g.lineWidth = 1; g.beginPath(); g.moveTo(u1, v1 - h - .8); g.lineTo(u2, v2 - h - .8); g.stroke();
        for (const [u, v, e] of k === n - 1 ? [[u1, v1, !k], [u2, v2, 1]] : [[u1, v1, !k]]) { const t = e ? h + 5 : h + 1, w = e ? 6 : 4; g.fillStyle = '#2a1a0c'; g.fillRect(u - w / 2 - 1, v - t - 1, w + 2, t + 2); g.fillStyle = st ? '#7a7466' : '#6a4424'; g.fillRect(u - w / 2, v - t, w, t); g.fillStyle = st ? '#b8b2a0' : '#a8743e'; g.fillRect(u - w / 2, v - t, w / 2.5, t); } }]); } } } };
  I.props = (D, V, g, cx, cy, VW, VH) => { const s = 20; for (const m of V.props) { const x0 = m.X - m.ax, y0 = m.Y - m.ay - (m.up || 0), w = m.c.width, h = m.c.height; if (x0 > cx + VW || x0 + w < cx || y0 > cy + VH || y0 + h < cy) continue; if (m.flat) { D.push([m.Y - 1e6, () => g.drawImage(m.c, x0 - cx, y0 - cy)]); continue; }
    // nothing goes see-through: the walker goes round (Ahn 1/1/2027: ko cần làm mờ)
    const C = m.cols || (m.cols = cols(m.c, s, m.house));
    for (let i = 0, j = 0; i < w; i += s, j++) { if (x0 + i > cx + VW || x0 + i + s < cx || !C[j]) continue; const [t, u, q, kw, L] = C[j], n = L && I.night > .05 ? I.night : 0; D.push([m.key != null ? m.key : m.Y + m.edge(i + s / 2 - m.ax), () => { const a = 1; g.drawImage(q, x0 + i - cx, y0 + t - cy, kw, u - t); if (n) { g.globalAlpha = a * Math.min(1, n * 1.6); const fx = kw / L.fw, fy = (u - t) / L.fh; g.drawImage(L, x0 + i - cx + L.ox * fx, y0 + t - cy + L.oy * fy, L.width * fx, L.height * fy); } g.globalAlpha = 1; }]); } } };

  // ---------- one frame ----------
  // where something made at (x, y) belongs: over the feet of whoever stands right under it, or on the ground
  I.lift = (W, x, y, h = 0) => { if (!I.of(W)) return [x, y]; let b = null, n = 13; for (const o of [...I.who(), ...W.mon, ...W.npc || []]) { const d = Math.abs(o.x - x); if (d < n && y <= o.y + 8 && y > o.y - 140) { n = d; b = o; } } if (!b) { const [X, Y] = P(x, y + h, W.h); return [X, Y - h]; } const [X, Y] = P(b.x, b.y, W.h); return [X + x - b.x, Y + y - b.y]; };
  // moves everybody into the view, draws, and puts them back where the game has them
  I.frame = (W, lists, draw) => { const V = view(W), H = W.h, old = [], set = (o, k, v) => { old.push(o, k, o[k]); o[k] = v; }, mv = (o, kx = 'x', ky = 'y', up = 0) => { if (!o || o[kx] == null) return; const [X, Y] = P(o[kx], o[ky] + up, H); set(o, kx, X); set(o, ky, Y - up); };
    for (const o of lists.lift) { if (o.follow) continue; if (!o.vp) o.vp = I.lift(W, o.x, o.y); } for (const f of lists.live) { const { x, y } = f.options; if (!f.vp || f.vp[2] !== x || f.vp[3] !== y) f.vp = [...I.lift(W, x, y), x, y]; }
    for (const L of lists.feet) for (const o of L || []) { mv(o); if (o.px != null) mv(o, 'px', 'py'); if (o.bx != null) mv(o, 'bx', 'by'); if (o.d && o.d.x != null) mv(o.d); if (o.sk && o.sk.dx != null) { const [a, b] = I.dir(W, o.sk.dx, o.sk.dy); set(o.sk, 'dx', a); set(o.sk, 'dy', b); } }
    for (const o of lists.lift) if (!o.follow) { set(o, 'x', o.vp[0]); set(o, 'y', o.vp[1]); } for (const f of lists.live) { set(f.options, 'x', f.vp[0]); set(f.options, 'y', f.vp[1]); }
    for (const e of lists.spit) mv(e, 'x', 'y', 14); for (const s of lists.shots) { mv(s, 'x', 'y', 26); const [a, b] = I.dir(W, Math.cos(s.a), Math.sin(s.a)); set(s, 'a', Math.atan2(b, a)); if (s.fx) { set(s.fx.options, 'x', s.x); set(s.fx.options, 'y', s.y); } }
    if (lists.trail) set(lists.hero, 'trail', lists.trail.map(([x, y]) => { const [X, Y] = P(x, y + lists.hero.alt, H); return [X, Y - lists.hero.alt]; }));
    I.hero = lists.hero; I.cur = V; try { draw(V); } finally { I.cur = I.hero = null; for (let i = old.length - 3; i >= 0; i -= 3) old[i][old[i + 1]] = old[i + 2]; } };
  return I;
})();
