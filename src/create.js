// The character creation court, after Ahn's reference: a stone court with a great carved circle (clouds round a coiled
// dragon), water channels with lilies on both sides, mossy walls; cultivators stand round it with their weapons and auras.
'use strict';
Object.assign(HAIR, { red: ramp('#3a0a0a', '#6a1612', '#9a2a1e', '#c8462e', '#ea7a52'), silver: ramp('#5a6070', '#8a92a2', '#b8c0ce', '#dde2ea', '#ffffff') });
Object.assign(LOOK, {
  tim: { g: 'nu', hair: 'black', knot: 1, long: 2, pin: '#c8a0f0', robe: R5('#140a1e', '#24143a', '#3a2258', '#563680', '#7a54a8'), inner: R5('#4a4a58', '#8a8a9a', '#c8c8d8'), trim: R5('#3a1a5a', '#6a3a9a', '#9a6ad0', '#c8a0f0'), sash: R5('#2a1240', '#4a2470', '#6a3aa0'), lower: R5('#0e0a14', '#1a1424', '#2a2036') },
  xich: { hair: 'red', knot: 1, long: 1, pin: '#ffd060', robe: R5('#3a0a0a', '#6a1410', '#9a2418', '#c83c22', '#e8683a'), inner: R5('#2a1a10', '#4a3020', '#6a4a30'), trim: R5('#6a4a10', '#a8801e', '#e0b440', '#fff0a0'), sash: R5('#6a4a10', '#a8801e', '#e0b440'), lower: R5('#1a0e0a', '#2e1810', '#44241a') },
  bang: { g: 'nu', hair: 'silver', long: 2, bun: 1, pin: '#9ad6f6', skirt: 1, robe: R5('#8a9aac', '#b4c2d2', '#d6e2ec', '#eef4fa', '#ffffff'), inner: R5('#4a6a8a', '#7a9aba', '#b0cae0'), trim: R5('#1e4a7a', '#2e6aa8', '#5aa2e0', '#9ad6f6'), sash: R5('#1e4a7a', '#2e6aa8', '#5aa2e0'), lower: R5('#2a3a5a', '#3a5078', '#506aa0') },
  luc: { hair: 'black', band: '#2a6a3a', long: 1, robe: R5('#0e2a18', '#1a4426', '#2a6036', '#3e7e4a', '#5aa064'), inner: R5('#b8b2a4', '#e8e2d2', '#ffffff'), trim: R5('#6a5020', '#a07c30', '#d0aa50', '#f0d080'), sash: R5('#0e2a18', '#1a4426', '#2a6036'), lower: R5('#141a14', '#222c22', '#323e32') },
  kimy: { g: 'nu', hair: 'brown', bun: 1, long: 1, pin: '#ffe080', robe: R5('#8a7a5a', '#b8a882', '#ddd0aa', '#f4ead0', '#fffbea'), inner: R5('#8a5a1a', '#c08a2a', '#f0c050'), trim: R5('#6a4a10', '#a8801e', '#e0b440', '#fff0a0'), sash: R5('#6a4a10', '#a8801e', '#e0b440'), lower: R5('#5a3a10', '#8a5a1a', '#b07a2a') },
});
// cultivators round the court: look, pose, weapon, aura colour, feet x and y in a 720 x 405 court
const SHOWCASE = [
  ['tim', 'stand', 'tuhon', '#b070ff', 58, 118], ['xich', 'stand', 'viemlong', '#ff7a2a', 128, 176], ['bang', 'stand', 'bangtinh', '#7ad0ff', 54, 240], ['elder', 'sit', 'hacvu', '#ffe890', 126, 296], ['maiden', 'stand', 'xichxa', '#ff6a8a', 56, 372],
  ['luc', 'stand', 'bichlinh', '#4ad070', 662, 118], ['hero', 'stand', 'huyetnhan', '#ff3a3a', 594, 176], ['kimy', 'sit', 'thienthu', '#ffd860', 664, 240], ['disciple', 'stand', 'hanying', '#9ae8ff', 596, 296], ['nun', 'stand', 'bichtieu', '#7ae8a0', 662, 372],
  ['scholar', 'stand', 'kimphuong', '#f6d060', 250, 92], ['hunter', 'stand', 'phongvu', '#9ae8b0', 470, 92],
];
function courtBackdrop() {
  const W = 720, H = 405, s = Spr(W, H), cx = 360, cy = 214;
  const ST = ramp('#3a4450', '#4e5a68', '#62707e', '#788694', '#909eaa', '#aab6c0'), WALL = ramp('#141a16', '#1e2820', '#2a382c', '#3a4a3a', '#4e604a');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c;
    const chan = (x > 92 && x < 150) || (x > 570 && x < 628), wall = x <= 92 || x >= 628;
    if (wall) { const n = noise(x / 16, y / 16) + noise(x / 5, y / 5) * .4; c = WALL[clamp(band(.5 + n * .5, 5, x, y), 0, 4)]; if (n > .55 && hash(x >> 2, y >> 2) > .5) c = mixv(c, hexv('#3a6a2a'), .5); }
    else if (chan) { const e = Math.min(Math.abs(x - 92), Math.abs(x - 150), Math.abs(x - 570), Math.abs(x - 628)); if (e < 4) c = e < 1 ? ST[0] : ST[4]; else { const r = Math.sin(x * .3 + y * .5 + Math.sin(y * .05) * 3) * .5 + noise(x / 9, y / 6) * .5; c = r > .66 ? hexv('#5aa0b8') : r > .3 ? hexv('#2a6a84') : hexv('#1e4e66'); } }
    else if (y < 34) { const r = Math.sin(x * .2 + y * .7) * .5 + noise(x / 10, y / 5) * .5; c = y > 30 ? ST[4] : r > .62 ? hexv('#5aa0b8') : hexv('#24607a'); }
    else {
      // court tiles; the great circle carved into them
      const dx = x - cx, dy = (y - cy) * 1.06, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const u = x % 30, v = (y - 4) % 30, id = Math.floor(x / 30) * 31 + Math.floor((y - 4) / 30);
      c = ST[clamp(Math.round(2.6 + (hash(id, 3) - .5) * 1.2), 1, 4)]; if (u === 0 || v === 0) c = ST[0]; else if (u === 1 || v === 1) c = ST[4];
      if (r < 156) {
        c = ST[3]; if (hash(x >> 2, y >> 2) > .9) c = ST[2];
        if (r > 146) c = r > 154 ? ST[0] : ST[4];
        else if (r > 128) { c = ST[2]; if (Math.abs(Math.sin(a * 24)) < .12) c = ST[5]; if (r > 144 || r < 130) c = ST[1]; }
        else if (r > 92) {
          // a band of cloud scrolls: spirals set round the ring
          const k = Math.round(a / (Math.PI / 6)), ca = k * Math.PI / 6, sx = cx + Math.cos(ca) * 110, sy = cy + Math.sin(ca) * 110 / 1.06, ddx = x - sx, ddy = (y - sy) * 1.06, rr = Math.hypot(ddx, ddy), aa = Math.atan2(ddy, ddx);
          const spiral = Math.abs(((rr - aa * 2.4 + 100) % 7.5) - 3.75); c = rr < 16 && spiral < 1.1 ? ST[5] : rr < 16 && spiral < 1.8 ? ST[1] : ST[3];
          if (r < 94 || r > 126) c = ST[1];
        } else {
          // the coiled dragon: a scaly body winding round the centre, a head with horns
          const body = 58 + Math.sin(a * 3 + 1) * 16, d = Math.abs(r - body);
          if (d < 9 && a > -2.6) { c = d > 7 ? ST[1] : ((Math.round(r * .6 + a * 18)) % 3 === 0 ? ST[2] : ST[5]); }
          else if (r < 24) c = Math.abs(Math.sin(a * 4 + r * .3)) < .25 ? ST[5] : ST[3];
          const hx = cx + Math.cos(-2.75) * 66, hy = cy + Math.sin(-2.75) * 66 / 1.06; if (Math.hypot(x - hx, (y - hy) * 1.2) < 11) c = Math.hypot(x - hx - 3, y - hy + 2) < 2 ? ST[0] : ST[5];
          if (Math.abs(x - hx - 4 - (hy - y) * .5) < 1 && y < hy - 6 && y > hy - 18) c = ST[5];
        }
      }
    }
    // a soft dark ring round the court
    const vig = clamp((Math.hypot((x - cx) / 360, (y - cy) / 230) - .62) * 1.3, 0, .7); s.px(x, y, mixv(c, [6, 8, 10], vig));
  }
  // lilies in the channels and the pool at the top
  for (let k = 0; k < 22; k++) { const x = k < 8 ? 100 + hash(k, 1) * 44 : k < 16 ? 578 + hash(k, 1) * 44 : 160 + hash(k, 1) * 400, y = k < 16 ? 30 + hash(k, 2) * 360 : 8 + hash(k, 2) * 18; s.ell(x, y, 4, 2.6, hexv('#3a8a3a')); s.px(x + 1, y - 1, hexv('#6ac050')); if (k % 3 === 0) { s.px(x, y - 2, hexv('#f8a0c0')); s.px(x + 1, y - 2, hexv('#ffd0e0')); } }
  return s.done(false);
}
