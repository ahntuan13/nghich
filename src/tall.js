// columns: stand 0-3, walk 4-15, strike 16-19, cast 20-23 (both only in the side rows), sit 24-25 (fly uses stand). Built by tools/tall/pose.py.
// The tall hero (Ahn 26/12: nhân vật cao theo hình Phàm Nhân, avatar chi tiết): the front and back drawn offline, the side from the CC0 Xianxia Pixel Pack,
// recoloured here to each look's robe and hair. Sheet img/xp/tall.png: 104x106 frames, rows front/back/side for a man then a
// woman. Avatar img/xp/ava.png: 80x80, man then woman. Each has a part map beside it:
// red = part id x20 (1 hair, 2 skin, 3 robe, 4 robe darks, 5 inner, 6 sash, 7 trousers, 8 kept), green = the drawn brightness.
'use strict';
const TALL = { FW: 104, FH: 106, AV: 80 };
const tallImg = k => { const i = new Image(); i.src = (window.XP_IMG && XP_IMG[k]) || 'img/xp/' + k + '.png'; return i; };
TALL.src = { tall: tallImg('tall'), tall_map: tallImg('tall_map'), ava: tallImg('ava'), ava_map: tallImg('ava_map'), npc: tallImg('npc') };
// The common folk of Thôn and Thành (Ahn 28/12: NPC phải khác hẳn nhân vật trong game): ready-painted people from Ahn's sheets
// (tools/npcart), a look with `art` takes one of them. img/xp/npc.png: 80x112 frames, feet at (40,108), one row per person,
// columns front 0-2, back 3-5, side (facing right) 6-8. Those carrying a hoe, cane, spear or staff keep it in the same hand.
// Rows: 0 youth, 1 smith, 2 woman, 3 old man, 4 farmer, 5 soldier, 6 official, 7 pedlar, 8 wanderer, 9 sage.
const NPC_FW = 80, NPC_FH = 112, NPC_FOOT = [40, 108];
const NPC_PLAIN = { front: [1, [0, 1, 2, 1]], back: [4, [3, 4, 5, 4]], side: [7, [8, 7, 6, 7]] }; // [standing, walking] columns
const NPC_HELD = { 3: { front: [1, [0, 1, 2, 1]], back: [3, [3, 5]], side: [8, [8, 6]] }, 4: { front: [1, [0]], back: [3, [3, 5]], side: [8, [8, 6]] },
  5: { front: [0, [0, 2]], back: [3, [3, 5]], side: [7, [8, 7, 6, 7]] }, 9: { front: [0, [0]], back: [3, [3, 5]], side: [8, [8, 6]] } };
const NPC_C = {};
function npcSprite(who, pose, f, view) {
  const V = (NPC_HELD[who] || NPC_PLAIN)[view] || NPC_PLAIN.front, col = pose === 'walk' ? V[1][(f = f / 3 | 0) % V[1].length] : V[0]; // walk frames count to twelve, these people have four
  const bob = pose === 'walk' && V[1].length < 4 && f % 2 ? 1 : 0, k = who + ',' + col + ',' + bob;
  if (NPC_C[k]) return NPC_C[k];
  const c = document.createElement('canvas'); c.width = NPC_FW; c.height = NPC_FH; c.foot = NPC_FOOT;
  c.getContext('2d').drawImage(TALL.src.npc, col * NPC_FW, who * NPC_FH, NPC_FW, NPC_FH, 0, -bob, NPC_FW, NPC_FH);
  return NPC_C[k] = PL.figure(c);
}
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
const SKULL = [[125, 98, 75], [184, 152, 122], [213, 179, 146], [232, 200, 162], [248, 218, 178]]; // the sheet's own skin tones, dark to light
function tallCut(sheet, map, sx, sy, w, h, L, sit) {
  const big = sheet === 'tall', side = big && (sy / TALL.FH | 0) % 3 === 2, hd = side && TALL_HEAD[sy > TALL.FH * 3 ? 1 : 0][sx / TALL.FW | 0], [kx, ky, krx, kry] = side ? [hd[0] - 1, hd[1] - 10, 9, 9.5] : [46.5, 21 + sit, 9.5, 11], neck = side ? hd[1] - 2 : 27 + sit; // the skull under the hair
  const S = tallPixels(sheet), M = tallPixels(map), { lo, hi } = tallRange(M), R = tallRamps(L), c = document.createElement('canvas'); c.width = w; c.height = h;
  const q = c.getContext('2d'), out = q.createImageData(w, h), o = out.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((sy + y) * S.w + sx + x) * 4, j = (y * w + x) * 4; if (!S.d[i + 3]) continue;
    let p = M.d[i] / 20 | 0, bare = 0;
    if (L.hair === 'bald' && big && !side && p !== 1 && p !== 2 && (p !== 8 ? y < 16 + sit : y < 28 + sit && ((x - kx) / krx) ** 2 + ((y - ky) / kry) ** 2 > 1)) p = 1; // the knot's band and the hair's outline are shaved with it
    if (p === 1 && L.hair === 'bald' && big) { // a shaven head: hair inside the skull turns to skin lit from the upper left; below it the collar; the rest goes
      const ex = (x - kx) / krx, ey = (y - ky) / kry;
      if (ex * ex + ey * ey <= 1) { const k = Math.max(0, Math.min(4, Math.round(3.2 - (ex + ey) * 1.3 - (ex * ex + ey * ey > .8 ? 1.4 : 0)))), sk = SKULL[k]; o[j] = sk[0]; o[j + 1] = sk[1]; o[j + 2] = sk[2]; o[j + 3] = 255; continue; }
      if (y > neck) { p = 3; bare = 1; } else continue; }
    const r = R[p]; let col;
    if (r) { const t = bare ? .5 : (M.d[i + 1] - lo[p]) / Math.max(1, hi[p] - lo[p]); col = r[Math.max(0, Math.min(r.length - 1, Math.round(t * (r.length - 1))))]; }
    if (col) { o[j] = col[0]; o[j + 1] = col[1]; o[j + 2] = col[2]; } else { o[j] = S.d[i]; o[j + 1] = S.d[i + 1]; o[j + 2] = S.d[i + 2]; }
    o[j + 3] = 255;
  }
  q.putImageData(out, 0, 0); return PL.figure(c);
}
// a beard that leaves the face its mouth: two thin moustaches, the lips between them, and a tuft that starts at the chin
// and narrows to a point (a solid block from the nose down read as a cloth mask). Rows are [first column, width] from the chin.
const BEARD_FRONT = { short: [[31, 5], [32, 3], [33, 1], [33, 1]], long: [[30, 7], [30, 7], [30, 7], [31, 5], [31, 5], [31, 5], [32, 3], [32, 3], [32, 3], [33, 1], [33, 1]] };
const BEARD_SIDE = { short: [[38, 4], [39, 3], [40, 2], [40, 1]], long: [[38, 4], [38, 4], [38, 4], [39, 3], [39, 3], [39, 3], [39, 2], [40, 2], [40, 1], [40, 1], [40, 1]] };
function tallBeard(q, H, long, side, hx, hy) {
  const rgb = c => `rgb(${c.map(Math.round)})`, dot = (x, y, w, c) => { q.fillStyle = c; q.fillRect(x + hx, y + hy, w, 1); };
  const dark = rgb(H[1]), mid = rgb(H[2]), lit = rgb(H[3]), lips = '#8a4a40', top = 32;
  (side ? BEARD_SIDE : BEARD_FRONT)[long ? 'long' : 'short'].forEach(([x, w], i) => { dot(x, top + i, w, mid); if (w > 1) { dot(x, top + i, 1, dark); dot(x + w - 1, top + i, 1, dark); } if (w > 2 && i % 4 !== 3) dot(x + (w >> 1), top + i, 1, lit); });
  if (side) { dot(39, 29, 3, mid); dot(38, 30, 1, mid); dot(38, 31, 1, dark); dot(41, 30, 1, lips); return; }
  dot(30, 29, 3, mid); dot(34, 29, 3, mid); dot(29, 30, 1, mid); dot(37, 30, 1, mid); dot(32, 30, 3, lips);
  if (long) { dot(29, 31, 1, dark); dot(37, 31, 1, dark); }
}
// what a look wears beyond robe and hair, laid over the recoloured frame: the farmers' nón lá, beards (the elders, the abbot).
// v: 0 front, 1 back, 2 profile; sit: how far the head is lowered when sitting
function tallDeco(c, L, v, sit, col) {
  if (!L.hat && !L.beard) return c;
  const q = c.getContext('2d'), hd = v === 2 && TALL_HEAD[L.g === 'nu' ? 1 : 0][col], bob = col === 2 || col === 3 || col === 25 ? 1 : col > 3 && col < 16 && Math.abs(Math.sin((col - 4) / 6 * Math.PI)) > .7 ? -1 : 0;
  const cx = hd ? hd[0] - .5 : 46.5, hy = hd ? hd[1] - 29 : sit + bob; // where this frame holds its head
  if (L.beard && v !== 1) tallBeard(q, HAIR[L.beardHair || L.hair] || HAIR.white, L.beard === 2, v === 2, hd ? hd[0] - 35 : 13, hd ? hd[1] - 35 : hy);
  if (L.hat === 'non') { // a conical hat of straw, its brim shading the brow
    const ST = ['#5a4422', '#8a6c34', '#b89850', '#dcc078'], by = 14 + hy, top = Math.max(0, by - 13);
    q.fillStyle = ST[2]; q.beginPath(); q.moveTo(cx, top); q.lineTo(cx + 20, by); q.lineTo(cx - 20, by); q.closePath(); q.fill();
    q.fillStyle = ST[3]; q.beginPath(); q.moveTo(cx, top); q.lineTo(cx - 3, by); q.lineTo(cx - 20, by); q.closePath(); q.fill();
    q.fillStyle = ST[1]; for (let k = 1; k < 4; k++) { const y = top + (by - top) * k / 4, hw = 20 * k / 4; q.fillRect(Math.round(cx - hw), Math.round(y), Math.round(hw * 2), 1); }
    q.fillStyle = ST[0]; q.fillRect(Math.round(cx - 21), by, 42, 1); q.fillStyle = 'rgba(20,14,10,.35)'; q.fillRect(Math.round(cx - 12), by + 1, 24, 2);
  }
  return c;
}
// a tool in the hand, drawn at the sheet's own fineness (Ahn: cuốc, gậy, búa cho dáng cao). Idle (cols 0-15): held upright at the
// hand; work: the strike profile, raised (f 0) or brought down (f 1) into the ground or onto the anvil before the figure
const WOODC = ['#3a2614', '#6a4a26', '#9a7040'], IRON = ['#2e3036', '#5a5e66', '#a8aeb8'];
function tallStick(q, x0, y0, x1, y1, C) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); q.fillStyle = C[0]; q.fillRect(x - 1, y, 3, 1); q.fillStyle = C[1]; q.fillRect(x, y, 1, 1); q.fillStyle = C[2]; q.fillRect(x - 1, y, 1, 1); } }
function tallTool(c, kind, v, col, work, f) {
  const q = c.getContext('2d'), side = v === 2;
  if (work) { // [hand, far end] for raised and lowered, in the strike cells (first up, third down), facing right
    const up = f === 0, [hx, hy] = tallPalm(c.g, up ? 16 : 18), [ex, ey] = kind === 'hoe' ? (up ? [hx - 9, Math.max(2, hy - 27)] : [hx + 11, 100]) : (up ? [hx - 6, hy - 16] : [hx + 9, 88]);
    tallStick(q, hx, hy, ex, ey, WOODC);
    if (kind === 'hoe') { q.fillStyle = IRON[1]; if (up) { q.fillRect(ex, ey, 8, 3); q.fillStyle = IRON[2]; q.fillRect(ex + 1, ey, 7, 1); } else { q.fillRect(ex - 7, ey - 1, 8, 3); q.fillStyle = IRON[2]; q.fillRect(ex - 7, ey - 1, 8, 1); } }
    else { q.fillStyle = IRON[0]; q.fillRect(ex - 3, ey - 3, 7, 6); q.fillStyle = IRON[1]; q.fillRect(ex - 3, ey - 3, 7, 2); q.fillStyle = IRON[2]; q.fillRect(ex - 3, ey - 3, 7, 1); }
    return c; }
  const [hx, hy] = side ? tallPalm(c.g, col) : [29, 67], x = side ? hx + 3 : hx - 3;
  if (kind === 'cane') { tallStick(q, x, hy - 6, x - 1, 103, WOODC); q.fillStyle = WOODC[1]; q.fillRect(x - 3, hy - 8, 5, 2); }
  else if (kind === 'staff') { tallStick(q, x, 22, x, 103, ['#5a3010', '#9a6a2a', '#d0a050']); q.strokeStyle = '#d8b040'; q.lineWidth = 1; q.beginPath(); q.arc(x + .5, 17.5, 5, 0, 6.283); q.stroke(); q.fillStyle = '#fff0a0'; q.fillRect(x - 4, 21, 1, 2); q.fillRect(x + 5, 21, 1, 2); } // the monk's ringed staff
  else if (kind === 'spear') { tallStick(q, x, 10, x, 103, WOODC); q.fillStyle = IRON[1]; q.beginPath(); q.moveTo(x + .5, 0); q.lineTo(x + 3, 9); q.lineTo(x - 2, 9); q.fill(); q.fillStyle = IRON[2]; q.fillRect(x, 2, 1, 6); q.fillStyle = '#b02a1a'; q.fillRect(x - 2, 10, 5, 4); q.fillStyle = '#e04a2a'; q.fillRect(x - 1, 10, 2, 5); }
  else if (kind === 'hoe') { tallStick(q, x, 30, x, 100, WOODC); q.fillStyle = IRON[1]; q.fillRect(side ? x : x - 7, 28, 8, 3); q.fillStyle = IRON[2]; q.fillRect(side ? x : x - 7, 28, 8, 1); }
  else if (kind === 'axe') { tallStick(q, x, hy - 2, x, hy + 22, WOODC); q.fillStyle = IRON[1]; q.fillRect(side ? x + 1 : x - 7, hy + 15, 7, 7); q.fillStyle = IRON[2]; q.fillRect(side ? x + 7 : x - 7, hy + 15, 1, 7); }
  else if (kind === 'hammer') { tallStick(q, x, hy - 2, x, hy + 16, WOODC); q.fillStyle = IRON[0]; q.fillRect(x - 3, hy + 14, 7, 5); q.fillStyle = IRON[2]; q.fillRect(x - 3, hy + 14, 7, 1); }
  return c;
}
const TALL_C = new WeakMap(); // per look object: a new look (new robe, new rank) starts a fresh cache
// a frame of the tall figure for a look: pose 'walk' (f 0-11) or anything else (stand, f 0-3); view front, back or side (facing right)
function tallSprite(L, pose, f, view) {
  if (!L || !TALL.ready() || TALL.off) return null;
  if (L.art !== undefined) return pose === 'hoe' || pose === 'hammer' ? null : npcSprite(L.art, pose, f, view); // at work the tool is drawn on top
  const act = pose === 'strike' || pose === 'cast', nu = L.g === 'nu', v = act ? 2 : pose === 'sit' && view !== 'back' ? 0 : { front: 0, back: 1, side: 2 }[view] || 0, row = v + (nu ? 3 : 0);
  const col = pose === 'walk' ? 4 + (f % 12) : pose === 'strike' ? 16 + Math.min(3, f) : pose === 'cast' ? 20 + Math.min(3, f) : pose === 'sit' ? 24 + (f % 2) : f % 4;
  let m = TALL_C.get(L); if (!m) TALL_C.set(L, m = {});
  if (pose === 'hoe' || pose === 'hammer') { const k = pose + (f & 1) + row; if (m[k]) return m[k]; const b = tallSprite({ ...L, tool: 0 }, 'strike', f & 1 ? 2 : 0, 'side'), c = document.createElement('canvas'); c.g = nu; c.width = TALL.FW; c.height = TALL.FH; c.getContext('2d').drawImage(b, 0, 0); return m[k] = tallTool(c, pose, 2, 0, 1, f & 1); }
  const k = row + ',' + col; if (m[k]) return m[k];
  const sit = col > 23 ? 24 : 0, c = tallDeco(tallCut('tall', 'tall_map', col * TALL.FW, row * TALL.FH, TALL.FW, TALL.FH, L, sit), L, v, sit, col); c.g = nu;
  if (L.gear && !sit) tallGear(c, L.gear, col * TALL.FW, row * TALL.FH, v);
  return m[k] = L.tool && col < 16 ? tallTool(c, L.tool, v, col, 0) : c;
}
// the detailed bust for the HUD, the slots and the talk box
function tallAva(L) {
  if (!L || !TALL.ready()) return null;
  if (L.art !== undefined) { const k = 'ava' + L.art; if (NPC_C[k]) return NPC_C[k]; // the portrait: head and shoulders of the standing figure
    const fr = npcSprite(L.art, 'stand', 0, 'front'), d = fr.getContext('2d').getImageData(0, 0, NPC_FW, NPC_FH).data; let top = 0;
    while (top < NPC_FH - 40 && ![...Array(20)].some((_, x) => d[(top * NPC_FW + 30 + x) * 4 + 3])) top++;
    const c = document.createElement('canvas'); c.width = c.height = TALL.AV; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(fr, 20, Math.max(0, top - 2), 40, 40, 0, 0, TALL.AV, TALL.AV); return NPC_C[k] = c; }
  let m = TALL_C.get(L); if (!m) TALL_C.set(L, m = {});
  return m.ava || (m.ava = tallCut('ava', 'ava_map', L.g === 'nu' ? TALL.AV : 0, 0, TALL.AV, TALL.AV, L, 0));
}

// ---- the people layer (Ahn 26/12, cách A): the tall hero is laid on a canvas 1.5x finer than the scene, so it keeps its detail
// while the map stays as it is. Whatever the scene draws after the hero's turn (a roof, a tree in front, a blade) is noted as
// it is drawn and cut out of the people layer in the same order, so the scene shows there; spell light is copied on top, and
// the hero takes the light of the pixels around it (night, lanterns). Nothing is read back from the scene canvas for each
// figure: with a village full of people that readback was most of the frame.
const TALL_K = 1.5, TALL_FOOT = [46, 102];
// from tools/tall/pose.py, for each side frame (stand, walk, strike, cast) of the man and the woman: the hand that holds the weapon,
// less the foot and over 1.5, and the neck in the cell
const TALL_HAND = [[[6.1,-33.8],[6.1,-33.8],[6.1,-33.8],[6.1,-33.8],[-5.2,-31.2],[-5.2,-30.3],[-5.2,-29.5],[-5.2,-29.5],[-5.2,-29.5],[-5.2,-29.5],[-5.2,-29.5],[-5.2,-30.3],[-5.2,-31.2],[-5.2,-31.2],[-5.2,-31.2],[-5.2,-31.2],[-13.9,-50.3],[24.3,-40.7],[10.4,-23.4],[-5.2,-29.5],[3.5,-45.1],[29.5,-45.9],[24.3,-42.5],[28.6,-40.7]],[[-6.1,-28.6],[-6.1,-28.6],[-6.1,-28.6],[-6.1,-28.6],[2.6,-29.5],[0.9,-29.5],[-3.5,-29.5],[-3.5,-29.5],[-6.1,-28.6],[-8.7,-28.6],[-10.4,-29.5],[-9.5,-29.5],[-6.9,-29.5],[-4.3,-29.5],[-4.3,-29.5],[0.0,-29.5],[-13.9,-37.3],[27.7,-36.4],[22.5,-24.3],[-6.9,-29.5],[-4.3,-45.9],[26.0,-41.6],[20.8,-43.3],[27.7,-36.4]]];
const TALL_HEAD = [[[47,29],[49,29],[49,29],[49,29],[52,29],[54,30],[54,32],[54,30],[51,30],[50,30],[49,32],[49,30],[49,29],[50,29],[51,28],[52,28],[52,38],[55,36],[52,37],[50,30],[49,29],[56,30],[55,36],[58,40]],[[50,30],[50,30],[50,30],[50,29],[41,32],[42,32],[42,30],[47,29],[49,32],[50,33],[51,32],[50,32],[50,30],[46,29],[40,30],[42,32],[54,37],[62,45],[62,44],[50,30],[55,36],[59,34],[60,41],[62,45]]];
const tallPalm = (nu, col) => { const h = TALL_HAND[nu ? 1 : 0][col]; return [Math.round(TALL_FOOT[0] + h[0] * TALL_K), Math.round(TALL_FOOT[1] + h[1] * TALL_K)]; };
const tallHand = (L, pose, f) => L && L.art !== undefined ? [2.7, -21.3] : TALL_HAND[L && L.g === 'nu' ? 1 : 0][pose === 'walk' ? 4 + f % 12 : pose === 'strike' ? 16 + f : pose === 'cast' ? 20 + f : f % 4];
const TALL_CUT = [-2.3, -.1, 1, -2.19]; // the blade's slant through a strike
const TQ = [];
// o: a beast, with how it leans and stretches (rot, kx, ky) and how solid it is (al)
function tallQ(g, c, sx, sy, f, VW, VH, under, o) {
  const hw = o ? Math.ceil(c.foot[0] / TALL_K) + 4 : 24, x0 = Math.max(0, sx - hw), y0 = Math.max(0, sy - (o ? Math.ceil(c.foot[1] / TALL_K) + 6 : 70)), w = Math.min(VW, sx + hw) - x0, h = Math.min(VH, sy + 2) - y0;
  tallWatch(g); if (w > 0 && h > 0) TQ.push({ c, sx, sy, f, x0, y0, w, h, under, o, nofx: !!o || !!(TALL.pz && Math.abs(sx - TALL.pz[0]) < 70 && Math.abs(sy - TALL.pz[1]) < 46) }); // a falling body is drawn turned, so its own lit copy no longer matches; on the teleport circle its glow is light, not something in front
}
// listen to the scene canvas once: while figures are waiting, every picture, rectangle and shape drawn may stand in front of one
function tallWatch(g) {
  if (g.tallWatched) return; g.tallWatched = true;
  let path = null, clipped = false; const saved = []; // inside a clip the outline has been filled already, so what follows adds nothing
  const wrap = (name, note) => { const f = g[name]; g[name] = function (...a) { note(a); return f.apply(g, a); }; };
  const alphaOf = s => { if (typeof s !== 'string') return s && s.solid ? 1 : 0; const m = /^rgba\([^)]*,\s*([\d.]+)\)$/.exec(s) || /^#[\da-f]{6}([\da-f]{2})$/i.exec(s); return !m ? 1 : s[0] === '#' ? parseInt(m[1], 16) / 255 : +m[1]; };
  // a gradient that fades out is a glow or a light streak and stands in front of nobody; a beast's shaded body is solid all through
  for (const n of ['createLinearGradient', 'createRadialGradient']) { const make = g[n]; g[n] = function (...a) { const gr = make.apply(g, a), add = gr.addColorStop; gr.solid = true; gr.addColorStop = (o, c) => { if (alphaOf(c) < 1) gr.solid = false; add.call(gr, o, c); }; return gr; }; }
  wrap('save', () => saved.push(clipped)); wrap('restore', () => { clipped = !!saved.pop(); }); wrap('clip', () => { clipped = true; });
  wrap('drawImage', a => { if (!TQ.length || clipped) return; const [x, y, w, h] = a.length > 5 ? a.slice(5) : a.length > 3 ? a.slice(1) : [a[1], a[2], a[0].width, a[0].height];
    const al = g.globalAlpha; tallCover(g, al >= .4 ? 1 : al, c => c.drawImage(...a), x, y, w, h); }); // a tree gone see-through still hides, faint rain and petals only veil
  wrap('fillRect', a => { if (TQ.length && !clipped) tallCover(g, g.globalAlpha * alphaOf(g.fillStyle), c => c.fillRect(...a), ...a); });
  wrap('beginPath', () => { path = TQ.length ? new Path2D() : null; });
  for (const n of ['moveTo', 'lineTo', 'arc', 'ellipse', 'rect', 'closePath', 'quadraticCurveTo', 'bezierCurveTo', 'arcTo']) wrap(n, a => { if (path) path[n](...a); });
  wrap('fill', () => { const p = path; if (p && TQ.length && !clipped) tallCover(g, g.globalAlpha * alphaOf(g.fillStyle), c => c.fill(p)); });
  wrap('stroke', () => { const p = path, lw = g.lineWidth, cap = g.lineCap; if (p && TQ.length && !clipped) tallCover(g, g.globalAlpha * alphaOf(g.strokeStyle), c => { c.lineWidth = lw; c.lineCap = cap; c.stroke(p); }); });
}
function tallCover(g, a, paint, x, y, w, h) {
  if (a <= .02 || g.globalCompositeOperation !== 'source-over') return; // light added on top is not something in front
  const m = g.getTransform();
  if (w !== undefined) { // a picture or rectangle that touches no figure so far need not be kept
    const xs = [x, x + w, x, x + w], ys = [y, y, y + h, y + h];
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) { const px = m.a * xs[i] + m.c * ys[i] + m.e, py = m.b * xs[i] + m.d * ys[i] + m.f; l = Math.min(l, px); r = Math.max(r, px); t = Math.min(t, py); b = Math.max(b, py); }
    if (!TQ.some(q => q.c && r > q.x0 && l < q.x0 + q.w && b > q.y0 && t < q.y0 + q.h)) return;
  }
  TQ.push({ m, a, paint });
}
// the scene under each tall figure after the water ripples, which change every frame and are not in front of anyone: the light of the
// hour and the spell-light test are measured against it (Ahn 27/12: mất người khi qua cầu)
function tallPost(d8, VW) { for (const q of TQ) { if (!q.c) continue; const a = new Uint8ClampedArray(q.w * q.h * 4); for (let y = 0; y < q.h; y++) a.set(d8.subarray(((q.y0 + y) * VW + q.x0) * 4, ((q.y0 + y) * VW + q.x0 + q.w) * 4), y * q.w * 4); q.lit = a; } }
function tallFlush(pc, outd, VW) {
  const t0 = performance.now(); TALL.ms = (TALL.ms || 0); TALL.n = (TALL.n || 0) + 1; // cost of the people layer, read by the speed test
  const pg = pc.getContext('2d'); pg.imageSmoothingEnabled = false; pg.clearRect(0, 0, pc.width, pc.height);
  const list = TQ.splice(0); let ghost = null;
  for (let n = 0; n < list.length; n++) {
    const q = list[n];
    if (!q.c) { const m = q.m; pg.save(); pg.globalCompositeOperation = 'destination-out'; pg.globalAlpha = q.a; pg.fillStyle = pg.strokeStyle = '#000';
      pg.setTransform(m.a * TALL_K, m.b * TALL_K, m.c * TALL_K, m.d * TALL_K, m.e * TALL_K, m.f * TALL_K); q.paint(pg); pg.restore(); continue; } // cut away what stands in front
    const { x0, y0, w, h, lit } = q; let rs = 0, gs = 0, bs = 0, rb = 1, gb = 1, bb = 1;
    for (let y = 0; y < h; y += q.o ? 3 : 1) for (let x = 0; x < w; x += q.o ? 2 : 1) { const i = ((y0 + y) * VW + x0 + x) * 4, j = (y * w + x) * 4; rs += outd[i]; gs += outd[i + 1]; bs += outd[i + 2]; rb += lit[j]; gb += lit[j + 1]; bb += lit[j + 2]; }
    const lr = Math.min(1, rs / rb), lg = Math.min(1, gs / gb), lb = Math.min(1, bs / bb);
    // in front of the figure: spell light that the compositor added beyond the general tint.
    // One scratch canvas and one buffer serve every figure (a village has twenty or thirty on screen)
    const sc = TALL.scr || (TALL.scr = document.createElement('canvas')); if (!TALL.sb || w > sc.width || h > sc.height) { sc.width = Math.max(48, w, TALL.sb ? sc.width : 0); sc.height = Math.max(72, h, TALL.sb ? sc.height : 0); TALL.sg = sc.getContext('2d'); TALL.sb = TALL.sg.createImageData(sc.width, sc.height); }
    const od = TALL.sb.data, SW = sc.width; od.fill(0, 0, h * SW * 4); let any = 0;
    if (!q.nofx) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * VW + x0 + x) * 4, j = (y * SW + x) * 4, k = (y * w + x) * 4;
      if (Math.abs(outd[i] - lit[k] * lr) + Math.abs(outd[i + 1] - lit[k + 1] * lg) + Math.abs(outd[i + 2] - lit[k + 2] * lb) > 60) { od[j] = outd[i]; od[j + 1] = outd[i + 1]; od[j + 2] = outd[i + 2]; od[j + 3] = 255; any = 1; }
    }
    // the figure, in the light around it (a tint only when it is darker than day)
    let fig = q.c;
    if (lr < .97 || lg < .97 || lb < .97) { const tc = TALL.tc || (TALL.tc = document.createElement('canvas')); if (tc.width !== q.c.width || tc.height !== q.c.height) { tc.width = q.c.width; tc.height = q.c.height; } const hg = tc.getContext('2d'); hg.clearRect(0, 0, tc.width, tc.height); /* resizing a canvas per figure reallocates it */
      hg.drawImage(q.c, 0, 0); hg.globalCompositeOperation = 'multiply'; hg.fillStyle = `rgb(${lr * 255 | 0},${lg * 255 | 0},${lb * 255 | 0})`; hg.fillRect(0, 0, tc.width, tc.height); hg.globalCompositeOperation = 'destination-in'; hg.drawImage(q.c, 0, 0); hg.globalCompositeOperation = 'source-over'; fig = tc; }
    if (q.under) q.under(pg, Math.round(q.sx * TALL_K), Math.round(q.sy * TALL_K)); // drawn behind the figure (Vạn Tượng Đồng Quy)
    const foot = q.c.foot || TALL_FOOT;
    pg.save(); pg.translate(Math.round(q.sx * TALL_K), Math.round(q.sy * TALL_K)); if (q.f < 0) pg.scale(-1, 1); if (q.o) { pg.globalAlpha = q.o.al; pg.rotate(q.o.rot); pg.scale(q.o.kx, q.o.ky); } pg.drawImage(fig, -foot[0], -foot[1]); pg.restore();
    if (any) { TALL.sg.putImageData(TALL.sb, 0, 0, 0, 0, w, h); pg.drawImage(sc, 0, 0, w, h, Math.round(x0 * TALL_K), Math.round(y0 * TALL_K), Math.round(w * TALL_K), Math.round(h * TALL_K)); }
    if (q.ghost) { const c = tallSpare('gc', fig); c.getContext('2d').drawImage(fig, 0, 0); ghost = { q, c, after: n }; } // copied now: the tint canvas is reused by the next figure
  }
  if (ghost) tallGhost(pg, ghost, list);
  TALL.ms += performance.now() - t0;
}
// a cleared canvas the size of the figure, kept from frame to frame
function tallSpare(key, like) { const c = TALL[key] || (TALL[key] = document.createElement('canvas')); if (c.width !== like.width || c.height !== like.height) { c.width = like.width; c.height = like.height; } else c.getContext('2d').clearRect(0, 0, c.width, c.height); return c; }
// the hero shows through a tree or rock in front, half seen (Ahn: vòng tròn ăn hết người), but never through a person standing nearer
function tallGhost(pg, { q, c, after }, list) {
  const foot = f => f.c.foot || TALL_FOOT, left = f => Math.round(f.sx * TALL_K) - (f.f < 0 ? f.c.width - foot(f)[0] : foot(f)[0]), top = f => Math.round(f.sy * TALL_K) - foot(f)[1];
  const s = tallSpare('gs', c), sg = s.getContext('2d'); sg.imageSmoothingEnabled = false;
  const put = (img, f) => { sg.save(); sg.translate(left(f) - left(q), top(f) - top(q)); if (f.f < 0) { sg.translate(f.c.width, 0); sg.scale(-1, 1); } sg.drawImage(img, 0, 0); sg.restore(); };
  put(c, q); sg.globalCompositeOperation = 'destination-out'; for (let n = after + 1; n < list.length; n++) if (list[n].c) put(list[n].c, list[n]);
  sg.globalCompositeOperation = 'source-over';
  pg.save(); pg.globalAlpha = .5; pg.drawImage(s, left(q), top(q)); pg.restore();
}
