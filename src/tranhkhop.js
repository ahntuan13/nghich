// Jointed paintings: each painting is cut into legs, arms, weapons, heads, wings, tails, and each turns about its joint, so that
// a wolf runs on its legs and a golem swings its hammer. What cannot be cut without breaking (coils, the hem of a robe) is bent
// along a few "bones" instead. The cut lines are in tranhxuong.js; a beast not listed there keeps tranhdong.js.
'use strict';
{
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const TAU = Math.PI * 2;

  // a part, one line: letter, when it moves (turns of the stride), b = behind the body, joint x,y, its radius, (own angles): outline
  const LINE = /^([A-Z])([\d.]*)(b?)\s+([\d.]+),([\d.]+)\s+([\d.]+)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/;
  const parse = text => text.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const m = l.match(LINE); if (!m) throw new Error('tranhxuong: ' + l);
    const poly = m[8].trim().split(/\s+/).map(p => p.split(',').map(Number)), pivot = [+m[4], +m[5]];
    const mid = poly.reduce((a, p) => a + p[0], 0) / poly.length;
    return { t: m[1], at: +m[2] || 0, back: m[3] === 'b', pivot, j: +m[6], o: m[7] ? m[7].trim().split(/\s+/).map(Number) : null, poly, side: mid < pivot[0] ? 1 : -1 }; });
  const RIG = {};
  for (const [k, v] of Object.entries(window.TRANH_XUONG || {})) RIG[k] = { ...v, parts: parse(v.parts || '') };

  // the pieces of a painting, cut once: the body with the parts taken out, and each part with its joint
  const cut = new WeakMap(), seen = new WeakMap(); // seen: a beast's first cut, to colour again
  const pieces = (c, R) => {
    const src = c.hd ? c.hd.cv : c; let m = cut.get(src); if (m) return m;
    const W = src.width, H = src.height, mk = (w, h) => { const v = document.createElement('canvas'); v.width = Math.max(1, w); v.height = Math.max(1, h); return v; };
    // the same painting in another colour (struck white, frozen, burning): pour it into the pieces already cut
    const old = seen.get(R)?.deref();
    if (old && old.body.width === W && old.body.height === H) {
      const pour = (shape, x, y) => { const v = mk(shape.width, shape.height), q = v.getContext('2d'); q.drawImage(shape, 0, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(src, -x, -y); return v; };
      cut.set(src, m = { body: pour(old.body, 0, 0), parts: old.parts.map(o => ({ ...o, v: pour(o.v, o.x0, o.y0) })) }); return m; }
    // the cut is soft, like the edge of a wash: a hard one left straight notches in the smoke and dust around the feet.
    // mask: the outline filled (grown a little for the part, so that part and body overlap and no seam shows), its edge blurred
    const soft = Math.max(1, H * .008);
    const mask = (P, w, h, ox, oy, grow) => { const v = mk(w, h), q = v.getContext('2d'); q.filter = 'blur(' + soft + 'px)'; q.beginPath();
      q.moveTo(P.poly[0][0] / 100 * W - ox, P.poly[0][1] / 100 * H - oy); for (const p of P.poly) q.lineTo(p[0] / 100 * W - ox, p[1] / 100 * H - oy); q.closePath(); q.fill();
      if (grow) { q.lineWidth = soft * 3; q.lineJoin = 'round'; q.stroke(); } return v; };
    const disk = (q, P, ox, oy) => { const x = P.pivot[0] / 100 * W - ox, y = P.pivot[1] / 100 * H - oy, r = P.j / 100 * H; q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); };
    const body = mk(W, H), b = body.getContext('2d'); b.drawImage(src, 0, 0);
    // the box around a part and its joint: the masks are no bigger than that (blurring is the slow step)
    const box = P => { const xs = P.poly.map(p => p[0]), ys = P.poly.map(p => p[1]), rx = P.j * H / W, pad = soft * 3;
      const x0 = Math.max(0, Math.floor(Math.min(...xs, P.pivot[0] - rx) / 100 * W - pad)), y0 = Math.max(0, Math.floor(Math.min(...ys, P.pivot[1] - P.j) / 100 * H - pad));
      const x1 = Math.min(W, Math.ceil(Math.max(...xs, P.pivot[0] + rx) / 100 * W + pad)), y1 = Math.min(H, Math.ceil(Math.max(...ys, P.pivot[1] + P.j) / 100 * H + pad));
      return [x0, y0, x1 - x0, y1 - y0]; };
    // a head only turns and swells a little about the neck, so the body keeps what lies under it; everything else is taken out
    for (const P of R.parts) { if (P.t === 'D') continue; const [x0, y0, w, h] = box(P); b.save(); b.beginPath(); b.rect(0, 0, W, H); disk(b, P, 0, 0); b.clip('evenodd'); b.globalCompositeOperation = 'destination-out'; b.drawImage(mask(P, w, h, x0, y0), x0, y0); b.restore(); }
    const parts = R.parts.map(P => {
      const [x0, y0, w, h] = box(P), v = mk(w, h), q = v.getContext('2d');
      // the mask: the outline, and the joint's disk over it
      q.drawImage(mask(P, v.width, v.height, x0, y0, true), 0, 0); q.beginPath(); disk(q, P, x0, y0); q.fill();
      q.globalCompositeOperation = 'source-in'; q.drawImage(src, -x0, -y0);
      return { P, v, x0, y0, x: x0 / W, y: y0 / H, w: v.width / W, h: v.height / H };
    });
    cut.set(src, m = { body, parts }); seen.set(R, new WeakRef(m)); return m; };

  // how one part stands now: a turn about its joint (radians, + clockwise), a shift (in heights of the painting), a swelling
  const pose = (P, s, R) => {
    const a = (s.ph / TAU + P.at) * TAU, w = s.walk, idle = Math.sin(s.ph + P.at * TAU), hit = s.hit, wind = s.wind, o = P.o;
    let r = 0, x = 0, y = 0, k = 1;
    switch (P.t) {
      case 'F': r = w * .5 * Math.sin(a) + wind * .45 - hit * .6; y = -w * .06 * Math.max(0, Math.cos(a)) - hit * .03; break; // fore leg: reaches out with its claws
      case 'H': r = w * .5 * Math.sin(a) - wind * .25 + hit * .5; y = -w * .05 * Math.max(0, Math.cos(a)); break;             // hind leg: pushes off behind
      case 'L': r = w * .3 * Math.sin(a); y = -w * .075 * Math.max(0, Math.cos(a)); break;                                     // a leg to walk on upright
      case 'A': r = (.12 + .1 * w) * Math.sin(s.ph - 1.3 + P.at * TAU) + wind * .3 - hit * .25 - (s.jig || 0) * .55; break;                                                     // tail, a hanging end of cloth
      case 'D': r = .025 * idle * (1 - w) + w * .04 * Math.sin(s.ph * 2 + P.at * TAU) + wind * .09 - hit * .09; x = hit * .04; y = wind * .015 + hit * .012 + (s.jig || 0) * .01; r -= (s.jig || 0) * .06; k = 1 + hit * .13; break; // head: dips, then lunges
      case 'P': r = w * .28 * Math.sin(a) + .03 * idle + wind * (o ? o[0] : .35) + hit * (o ? o[1] : -.45); break;             // an empty arm
      case 'W': { const [w0, h0, hx, hy, hk] = o || [-.6, 2.3, .1, .06, 1.3];                                                  // an arm with a weapon: drawn back, then through
        r = -w * .16 * Math.sin(s.ph) + .04 * idle + wind * w0 + hit * h0; x = hit * hx; y = hit * hy; k = 1 + hit * (hk - 1); break; }
      case 'T': r = w * .035 * Math.sin(s.ph * 2) + .015 * idle * (1 - w) - wind * .28 + hit * .36; x = -wind * .02 + hit * .035; y = -w * .012 * Math.abs(Math.sin(s.ph)) + hit * .012; break; // all above the waist, for a weapon held in both hands
      case 'G': r = P.side * (.3 * Math.sin(s.flap + P.at * TAU) * (1 - wind - hit) + wind * .45 - hit * .4); break;           // wing: up on the back stroke
      case 'C': r = w * .2 * Math.sin(a * 1.4) + .04 * idle * (1 - w) - hit * .35 * P.side * (P.back ? 0 : 1) + wind * .15; y = -w * .05 * Math.max(0, Math.cos(a * 1.4)); break; // one of many legs
      case 'S': r = .1 * idle + wind * -.45 + hit * .75; x = hit * .06; k = 1 + hit * .12; break;                              // a sting: cocked, then over
      case 'N': { const t = s.ph * .75, f = 1, amp = 1 + 1.2 * w; // the stride's own phase: it runs on smoothly as the pace changes                                                           // a dragon's head: weaves, draws back, is thrown
        x = .01 * amp * Math.sin(t * f - P.at * TAU) - wind * .03 + hit * .07; y = .012 * amp * Math.sin(t * f - 1.2 - P.at * TAU) - wind * .02 + hit * .08;
        r = .06 * Math.sin(t * f - .6 - P.at * TAU) + wind * .3 - hit * .3; k = 1 + hit * (o ? o[0] : .5) - wind * .1; break; }
    }
    return [r, x, y, k];
  };

  // the body bent: each bone [x, y, reach, sway x, its lag, sway y, its lag, push on the blow x, y] pulls the paint near it
  const N = 12, OVER = 1.6;
  const bend = (g, c, src, F, R, s, bx, by, lean) => {
    const W = c.width, H = c.height, M = g.getTransform(), K = src.width / W, t = s.ph * .75, f = 1, amp = 1 + 1.2 * s.walk, P = [];
    const pull = R.bones.map(([x, y, reach, ax = 0, lx = 0, ay = 0, ly = 0, px = 0, py = 0]) => [x / 100 * W, y / 100 * H, reach / 100 * H, ax * amp * Math.sin(t * f - lx) + px * s.hit, ay * amp * Math.sin(t * f - ly) + py * s.hit]);
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const x = i / N * W, y = j / N * H; let sum = 0, X = 0, Y = 0;
      for (const [x0, y0, reach, dx, dy] of pull) { const d = Math.hypot(x - x0, y - y0) / reach, v = Math.exp(-d * d * 1.6); sum += v; X += dx * v; Y += dy * v; }
      const q = Math.max(1, sum);
      P.push([x + X / q * H - F[0] + (1 - j / N) * lean * H + bx, y + Y / q * H - F[1] + by]);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const n = j * (N + 1) + i, a = P[n], b = P[n + 1], d = P[n + N + 1], e = P[n + N + 2], sw = W / N, sh = H / N, x = i * sw, y = j * sh;
      const ux = (b[0] - a[0] + e[0] - d[0]) / 2 / sw, uy = (b[1] - a[1] + e[1] - d[1]) / 2 / sw, vx = (d[0] - a[0] + e[0] - b[0]) / 2 / sh, vy = (d[1] - a[1] + e[1] - b[1]) / 2 / sh;
      const ox = (a[0] + b[0] + d[0] + e[0]) / 4 - (ux * sw + vx * sh) / 2, oy = (a[1] + b[1] + d[1] + e[1]) / 4 - (uy * sw + vy * sh) / 2;
      const ow = Math.min(W - x, sw + OVER), oh = Math.min(H - y, sh + OVER);
      g.setTransform(M.a * ux + M.c * uy, M.b * ux + M.d * uy, M.a * vx + M.c * vy, M.b * vx + M.d * vy, M.a * ox + M.c * oy + M.e, M.b * ox + M.d * oy + M.f);
      g.drawImage(src, x * K, y * K, ow * K, oh * K, 0, 0, ow, oh);
    }
    g.setTransform(M);
  };

  const paint = (g, c, F, R, s) => {
    const m = pieces(c, R), W = c.width, H = c.height, ox = -F[0], oy = -F[1], w = s.walk;
    // the whole of it: off the ground if it flies; a bound in the run, a crouch before the blow, the weight thrown into it
    const lift = R.fly ? R.fly + (.03 + .015 * w) * Math.sin(s.ph * .8) : 0;
    const hop = R.hop ? R.hop * w * Math.abs(Math.sin(s.ph / 2)) : 0;
    const lean = R.fly ? w * .12 + s.hit * .07 - s.wind * .1 : 0;
    const bx = (s.hit * (R.fly ? .06 : .13) - s.wind * .07 - s.flinch * .06) * H;
    const by = (s.wind * .035 - w * .03 * Math.abs(Math.sin(s.ph)) - .006 * Math.sin(s.ph) * (1 - w) - lift - hop) * H;
    const part = q => { const [r, x, y, k] = pose(q.P, s, R), px = ox + q.P.pivot[0] / 100 * W, py = oy + q.P.pivot[1] / 100 * H;
      g.save(); g.translate(px + x * H + bx + (1 - q.P.pivot[1] / 100) * lean * H, py + y * H + by); g.rotate(r); g.scale(k, k); g.translate(-px, -py); g.drawImage(q.v, ox + q.x * W, oy + q.y * H, q.w * W, q.h * H); g.restore(); };
    // squash and stretch (Ahn 2/1: mềm mại): it gathers low and wide before the blow, stretches long into it, gives on each footfall;
    // a four-legged beast rocks fore and aft with the gallop, an upright one rolls a little from foot to foot
    const four = R.parts.some(q => q.t === 'F' || q.t === 'H'), up = !four && R.parts.some(q => q.t === 'L');
    const sq = s.wind * .07 - s.hit * .06 + (R.fly ? 0 : w * .03 * Math.abs(Math.cos(s.ph))) + s.flinch * .04 - (s.jig || 0) * .03;
    const rock = R.fly ? 0 : four ? w * .05 * Math.sin(s.ph - .5) - s.wind * .06 + s.hit * .05 : up ? w * .025 * Math.sin(s.ph) : 0;
    g.save(); const cx = ox + W * .5, fy = oy + H * (R.fly ? .6 : .95); g.translate(cx, fy); g.rotate(rock); g.scale(1 + sq * .7, 1 - sq); g.translate(-cx, -fy);
    for (const q of m.parts) if (q.P.back) part(q);
    if (R.bones) bend(g, c, m.body, F, R, s, bx, by, lean); else g.drawImage(m.body, ox + bx, oy + by, W, H);
    for (const q of m.parts) if (!q.P.back) part(q);
    g.restore();
  };

  // these fly: tranh.js hangs their names higher
  window.TRANH_BAY = Object.fromEntries(Object.keys(RIG).filter(k => RIG[k].fly).map(k => [k, 1]));
  // for tranhdong.js: the painter of a jointed beast, or nothing if this one has no joints
  window.TRANH_KHOP = (k, s, stroke) => {
    const R = RIG[k]; if (!R) return null;
    return (g, c, F) => { paint(g, c, F, R, s); if (!R.quiet) stroke(g, c, F); };
  };
}
