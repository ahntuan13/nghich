// Movement for the painted beasts (tranh.js). A painting is one still picture, so it is drawn as a mesh of small pieces whose
// corners move: legs step, wings beat, bodies wind, the body draws back and then lunges, and a stroke of ink follows the blow.
// Nothing new is kept in memory: the pieces are drawn straight from the painting each frame.
'use strict';
{
  // how each one moves: four legs, upright, flying, serpent, many legs, floating
  const KIND = {};
  for (const [kind, list] of [
    ['bon', 'baho baohao blood boar frost grey hacacau hb_soi ho hovuong hoathu nganmao tamkhuyen vm_moc_v vm_tho_v toad_v hc_v nh_thuy_v vm_thuy_v hoyeu tv_hung haclang hc_cot hohoa luchoa nh_thuy toad tv_lang vm_moc vm_tho vm_thuy xichhoa'],
    ['nguoi', 'bear bull hinhthien hb_khoi hb_lang nh_kim_v nh_tho nh_tho_v nh_moc_v ct_t ct_v hc_t um_boss tamdien c2_hoa c2_ta laokiem ct_thi ct_tram daotinh hacquy hc_bung hc_thach hoama hoanguyen hoatinh jiangshi kiemlinh kimkiem lamthi lt_ngu nh_kim nh_moc thachnhan thima thomoc thuyquy um_amve um_phan um_quy'],
    ['bay', 'bat hb_boss loidieu nh_hoa_v songduc vm_kim_v daxoa hacbuc mosquito nh_hoa sq_phong vm_kim'],
    ['ran', 'snake uminh tv_v thigiao thuonggiao sq_v sq_giao tuonglieu vm_hoa_v lt_sao lucxa vm_hoa'],
    ['nhieuchan', 'spider lt_v scorpion nhenbach lt_muc'],
    ['lo', 'ct_mat khoiloi laohuyet lt_t tv_t sq_t kiemlinh_v oanhon sq_hon tv_hon tuthan']]) for (const k of list.split(' ')) KIND[k] = kind;
  for (const [k, of] of Object.entries(window.TRANH_SAME || {})) KIND[k] = KIND[of];

  const STILL = { ran: 1, lo: 1 };
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // what the beast is doing now: its step, how far it has drawn back (wind), how far into the blow (hit), and the blow's progress (p, -1 none)
  const pose = (w, mv, near) => {
    const sk = w.sk, A = w._a || (w._a = { wt: -9, rt: -9, sk: null });
    if (sk && sk !== A.sk) A.wt = w.t; // a new move begins
    if (!sk && A.sk && A.sk.ph === 'wind') A.rt = w.t; // let go (spit, slam): the blow follows
    A.sk = sk;
    let wind = 0, hit = 0, p = -1;
    if (sk && sk.ph === 'wind') wind = sm(0, .3, w.t - A.wt);
    else if (sk) { hit = 1; p = .4; } // in the leap
    else {
      const since = w.cd > .95 && w.cd <= 1.3 ? (1.3 - w.cd) / .35 : w.t - A.rt < .35 ? (w.t - A.rt) / .35 : -1;
      if (since >= 0 && since <= 1) { p = since; hit = since < .3 ? sm(0, .3, since) : 1 - sm(.3, 1, since); }
      else if (near && w.cd > 0 && w.cd < .4) wind = sm(0, 1, 1 - w.cd / .4); // it gathers itself just before a bite
    }
    // soft (Ahn 2/1: mềm mại, uyển chuyển): the stride eases in and out instead of snapping, and its phase runs on, so legs never jump
    // when the beast stops or sets off; `jig` trails the body on a loose spring, for tails and heads to follow through and settle
    const dt = A.lt == null ? 0 : Math.max(0, Math.min(.1, w.t - A.lt)); A.lt = w.t;
    const go = mv || (sk && sk.ph === 'go') ? 1 : 0; A.mv = A.mv == null ? go : A.mv + (go - A.mv) * (1 - Math.exp(-dt * 8));
    A.ph = (A.ph == null ? w.t * 2.6 : A.ph) + dt * (2.6 + 7.4 * A.mv); A.fl = (A.fl == null ? w.t * 7 : A.fl) + dt * (7 + 4 * A.mv);
    const drive = hit - wind * .8 + A.mv * .3; A.jv = (A.jv || 0) + ((drive - (A.j || 0)) * 90 - (A.jv || 0) * 7) * dt; A.j = (A.j || 0) + A.jv * dt;
    return { walk: A.mv, ph: A.ph + (w.hx || 0), flap: A.fl + (w.hx || 0), wind, hit, p, flinch: w.hit > 0 ? Math.min(1, w.hit / .16) : 0, t: w.t + (w.hx || 0), jig: A.j - drive };
  };

  // where the point (u, v) of the painting goes (u: tail 0 to head 1, v: top 0 to feet 1), in heights of the painting
  const move = (kind, s, u, v) => {
    const up = 1 - v, edge = Math.abs(u - .5) * 2, sin = Math.sin(s.ph), cos = Math.cos(s.ph);
    // a coiled or robed body: bent row by row it rippled like jelly (1/1/2027), so it moves in one piece: it breathes, leans back, strikes
    if (STILL[kind]) return [up * (-.1 * s.wind + .17 * s.hit - .08 * s.flinch), up * (.05 * s.wind - .03 * s.hit - .014 * sin) + (kind === 'lo' ? .018 * Math.sin(s.ph * .9) : 0)];
    let dx = (u - .5) * up * .022 * sin * (1 - s.walk); // breath
    let dy = -up * .025 * sin * (1 - s.walk);
    if (s.walk && (kind === 'bon' || kind === 'nguoi')) {
      const leg = sm(kind === 'bon' ? .5 : .55, .97, v), front = sm(kind === 'bon' ? .36 : .42, kind === 'bon' ? .68 : .58, u), a = kind === 'bon' ? .18 : .14;
      dx += leg * a * sin * (front * 2 - 1);
      dy -= leg * .13 * (front * Math.max(0, cos) + (1 - front) * Math.max(0, -cos));
      dy -= (1 - leg) * .035 * Math.abs(sin);
      dx += up * .025 * sin; if (kind === 'bon') dy += front * up * .03 * Math.sin(s.ph * 2);
    }
    if (kind === 'bay') { const f = Math.sin(s.flap), wing = sm(.14, .8, edge) * (1 - sm(.68, .95, v));
      dy += -wing * .17 * f + .03 * Math.sin(s.flap - 1.3); dx -= (u - .5) * wing * .16 * f * f;
      dy += wing * (-.16 * s.wind + .2 * s.hit); }
    if (kind === 'nhieuchan') { const leg = Math.max(sm(.42, .95, v), sm(.55, 1, edge) * sm(.2, .6, v)), t = s.ph * 1.4 + u * 15;
      dy -= leg * (.02 + .06 * s.walk) * Math.max(0, Math.sin(t)); dx += leg * (.012 + .033 * s.walk) * Math.cos(t); }
    // drawing back: the upper body goes back and down; the blow: it all goes forward, the front coming down
    dx += -up * .19 * s.wind - (u - .5) * .06 * s.wind; dy += up * .1 * s.wind;
    dx += up * .2 * s.hit + sm(.45, 1, u) * .15 * s.hit;
    dy += -up * .04 * s.hit + sm(.55, 1, u) * (1 - sm(.5, .92, v)) * .1 * s.hit;
    dx -= up * .09 * s.flinch;
    return [dx, dy];
  };

  // a crescent of ink: thick in the middle, sharp at both ends, with a thread of the beast's own colour inside
  const crescent = (g, x, y, r, a0, a1, thick, col, al) => {
    if (a1 - a0 < .05 || al <= 0) return;
    const path = t => { g.beginPath(); const n = 14;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n, q = r - t * Math.sin(Math.PI * i / n); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      g.closePath(); };
    g.globalAlpha = al * .3; g.fillStyle = col; path(thick); g.fill(); // a faint wash of the beast's colour, ink over it, and the bright edge of the blow
    g.globalAlpha = al * .6; g.fillStyle = '#16100c'; path(thick * .5); g.fill();
    g.globalAlpha = al; g.fillStyle = '#fff6e2'; path(thick * .2); g.fill();
  };
  // the stroke that follows the blow, in the painting's own pixels, facing right
  const stroke = (g, kind, s, W, H, F, col) => {
    const p = s.p; if (p < 0) return;
    const sweep = sm(0, .5, p), al = 1 - sm(.55, 1, p), x = W * .72 - F[0], y = H * .52 - F[1], r = H * .46, A = g.globalAlpha;
    if (kind === 'bon' || kind === 'nhieuchan') for (let i = -1; i <= 1; i++) crescent(g, x + i * H * .09, y + i * H * .06, r * (1 - Math.abs(i) * .12), -1.35, -1.35 + 2.2 * sweep, H * .055, col, al * A);
    else if (kind === 'ran') { crescent(g, x, y - H * .16, r * .62, -1.5, -1.5 + 1.9 * sweep, H * .07, col, al * A); crescent(g, x, y - H * .02, r * .62, 1.5 - 1.9 * sweep, 1.5, H * .07, col, al * A); }
    else { crescent(g, x - H * .05, y, r * 1.12, -2, -2 + 3.1 * sweep, H * .1, col, al * A); crescent(g, x - H * .05, y, r * .84, -1.7, -1.7 + 2.7 * sweep, H * .04, col, al * A * .7); }
    g.globalAlpha = A;
  };

  const NX = 6, NY = 6, OVER = 1.6;
  // which pieces of a painting have any paint in them (looked at once for each)
  const painted = new WeakMap();
  const filled = art => { let m = painted.get(art); if (m) return m; const c = document.createElement('canvas'); c.width = NX * 8; c.height = NY * 8; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(art, 0, 0, c.width, c.height);
    m = new Uint8Array(NX * NY);
    try { const d = q.getImageData(0, 0, c.width, c.height).data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) m[(y >> 3) * NX + (x >> 3)] = 1; }
    catch (e) { m.fill(1); } // opened straight from a file, the browser lets no picture be read: draw every piece
    painted.set(art, m); return m; };
  // draws painting c with its foot point at (0, 0), in the transform tallQ has set
  const draw = (g, c, F, kind, s, col, art) => {
    const W = c.width, H = c.height, P = [], use = art && filled(art), M = g.getTransform();
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const [dx, dy] = move(kind, s, i / NX, j / NY); P.push([i * W / NX + dx * H - F[0], j * H / NY + dy * H - F[1]]); }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      if (use && !use[j * NX + i]) continue;
      const n = j * (NX + 1) + i, a = P[n], b = P[n + 1], d = P[n + NX + 1], e = P[n + NX + 2], sw = W / NX, sh = H / NY, x = i * sw, y = j * sh;
      // the parallelogram nearest to the piece's four corners
      const ux = (b[0] - a[0] + e[0] - d[0]) / 2 / sw, uy = (b[1] - a[1] + e[1] - d[1]) / 2 / sw, vx = (d[0] - a[0] + e[0] - b[0]) / 2 / sh, vy = (d[1] - a[1] + e[1] - b[1]) / 2 / sh;
      const ox = (a[0] + b[0] + d[0] + e[0]) / 4 - (ux * sw + vx * sh) / 2, oy = (a[1] + b[1] + d[1] + e[1]) / 4 - (uy * sw + vy * sh) / 2;
      const ow = Math.min(W - x, sw + OVER), oh = Math.min(H - y, sh + OVER);
      g.setTransform(M.a * ux + M.c * uy, M.b * ux + M.d * uy, M.a * vx + M.c * vy, M.b * vx + M.d * vy, M.a * ox + M.c * oy + M.e, M.b * ox + M.d * oy + M.f);
      g.drawImage(c, x, y, ow, oh, 0, 0, ow, oh);
    }
    g.setTransform(M); stroke(g, kind, s, W, H, F, col);
  };

  // for the game: the painter of beast w this frame
  window.TRANH_DONG = (w, mv, near, col, art) => { const kind = KIND[w.k] || 'bon', s = pose(w, mv, near);
    const joints = TRANH_KHOP(w.k, s, (g, c, F) => stroke(g, kind, s, c.width, c.height, F, col || '#f2ead8')); if (joints) { joints.calm = true; return joints; }
    const paint = (g, c, F) => draw(g, c, F, kind, s, col || '#f2ead8', art); paint.calm = !!STILL[kind]; return paint; }; // calm: the game's own rocking and hopping are left off too
}
