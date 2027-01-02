// The people (Ahn 26/12 and 31/12: nhìn ngang, nhìn nghiêng phải là một người; NPC theo Xianxia Pixel Pack). One set of figures turned
// three quarters serves the side and the front; tools/tall/back.py draws the true back of each (Ahn 31/12: sau lưng phải quay hẳn).
// Built by tools/tall/pose.py from the CC0 pack:
// img/xp/tall.png: 104x106 cells, a row a body without its head (rows 5-9: their backs, 10-14: walking towards us), columns stand 0-3, walk 4-15, strike 16-19, cast 20-23, sit 24-25.
// tall_map.png beside it: red = part id x20 (2 skin, 3 robe, 4 robe darks and outline, 6 sash, 7 trousers, 8 kept), green = the drawn
// brightness, blue = the brightness of long hair blowing over the figure. heads.png: 64x64, a column a head, neck at (30,50); rows
// front, back and the hair of each in white. Avatar img/xp/ava.png: 80x80 with its own map.
const TALL = { FW: 104, FH: 106, AV: 80, HC: 64 };
const BODY = { robe: 0, heroine: 1, tunic: 2, vest: 3, poor: 4 }, HEADS = 'abbot alchemist beggar blacksmith boatman bookboy child constable demonlord doctor drunkard elder fairy fortune general granny herbalist hermit hunter immortalboy innkeeper maid nun peddler princess scholar storyteller swordsman taoist teahouse heroine'.split(' ');
const tallImg = k => { const i = new Image(); i.src = (window.XP_IMG && XP_IMG[k]) || 'img/xp/' + k + '.png'; return i; };
TALL.src = { tall: tallImg('tall'), tall_map: tallImg('tall_map'), ava: tallImg('ava'), ava_map: tallImg('ava_map'), heads: tallImg('heads') };
// what a look wears on its shoulders and under its head, when it does not say: a man of learning in a robe
const HEAD_BODY = { blacksmith: 'vest', hunter: 'vest', boatman: 'poor', beggar: 'poor', peddler: 'poor', drunkard: 'poor', constable: 'tunic', general: 'tunic', swordsman: 'tunic', heroine: 'heroine' };
const tallHeadOf = L => L.head || (L.hair === 'bald' ? 'abbot' : L.g === 'nu' ? (L.bun ? 'maid' : L.long === 2 ? 'heroine' : 'fairy') : L.tail ? 'pony' : L.beard ? (L.hair === 'white' ? 'elder' : 'alchemist') : L.long === 2 ? 'demonlord' : L.long ? 'scholar' : 'taoist');
const GREY = new Set('abbot beggar doctor elder fortune granny herbalist hermit'.split(' ')); // heads already grey or white
const tallBody = L => BODY[L.body || (L.cut === 'vo' ? L.g === 'nu' ? 'heroine' : 'tunic' : L.g !== 'nu' && L.short ? 'poor' : HEAD_BODY[L.head]) || 'robe'];
TALL.ready = () => Object.values(TALL.src).every(i => i.complete && i.naturalWidth);
TALL.px = {}; // decoded pixels of each sheet, read once
function tallPixels(k) {
  if (TALL.px[k]) return TALL.px[k];
  const i = TALL.src[k], c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0);
  const o = TALL.px[k] = { w: c.width, h: c.height, d: q.getImageData(0, 0, c.width, c.height).data }; c.width = 0; return o; // read on the CPU and let go at once: each sheet is a 17 MB picture, and at the start the card held several
}
// the brightness range each part was drawn in, so any ramp spreads over it
function tallRange(map) {
  if (map.rng) return map.rng; const lo = Array(9).fill(255), hi = Array(9).fill(0), d = map.d;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const p = d[i] / 20 | 0, l = d[i + 1]; if (l < lo[p]) lo[p] = l; if (l > hi[p]) hi[p] = l; }
  return map.rng = { lo, hi };
}
function tallRamps(L) {
  const ink = [20, 14, 18], dk = (r, k) => r.map(v => v * k);
  let low = (typeof lowerOf === 'function' ? lowerOf(L) : L.lower) || L.robe.slice(0, 3); const lum = r => r[r.length >> 1].reduce((a, b) => a + b, 0);
  if (tallBody(L) === BODY.robe && lum(low) > lum(L.robe) + 60) low = L.robe.slice(0, 3).map(c => dk(c, .8)); // a pale under-robe flashed white between the legs at every step
  return { 1: HAIR[L.hair] || HAIR.black, 3: L.robe, 4: [ink, ...(L.trim || L.robe.slice(0, 3).map(c => dk(c, .6)))], 5: L.inner || L.robe.slice(2), 6: L.sash || L.trim || L.robe.slice(0, 3), 7: low };
}
// one recoloured cell of a sheet
function tallCut(sheet, map, sx, sy, w, h, L) {
  const S = tallPixels(sheet), M = tallPixels(map), { lo, hi } = tallRange(M), R = tallRamps(L), c = document.createElement('canvas'), big = sheet === 'tall'; c.width = w; c.height = h;
  const q = c.getContext('2d'), out = q.createImageData(w, h), o = out.data, H = R[1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((sy + y) * S.w + sx + x) * 4, j = (y * w + x) * 4, hl = big && L.long && M.d[i + 2]; let p = S.d[i + 3] ? M.d[i] / 20 | 0 : 0, t;
    if (!p && !hl) continue;
    if (hl) { p = 1; t = (hl - 8) / 50; } else t = (M.d[i + 1] - lo[p]) / Math.max(1, hi[p] - lo[p]);
    const r = p === 1 ? H : R[p], n = r && r.length - 1, col = r && r[Math.max(0, Math.min(n, Math.round(t * n)))];
    if (col) { o[j] = col[0]; o[j + 1] = col[1]; o[j + 2] = col[2]; } else { o[j] = S.d[i]; o[j + 1] = S.d[i + 1]; o[j + 2] = S.d[i + 2]; }
    o[j + 3] = 255;
  }
  q.putImageData(out, 0, 0); return c;
}
// the head of a look, front (0) or back (1); only heads of black hair take another colour
const HEAD_C = {};
function tallHeadCv(L, back) {
  const n = Math.max(0, HEADS.indexOf(L.tail && !L.head ? 'taoist' : tallHeadOf(L))), dye = L.dye !== false && !GREY.has(tallHeadOf(L)) && L.hair && L.hair !== 'black' && L.hair !== 'bald' && HAIR[L.hair] ? L.hair : '', under = back && L.long ? 51 : 99, k = n + ',' + back + dye + under; // long hair hangs over the nape
  if (HEAD_C[k]) return HEAD_C[k];
  const S = tallPixels('heads'), HC = TALL.HC, c = document.createElement('canvas'); c.width = c.height = HC; const q = c.getContext('2d'), out = q.createImageData(HC, HC), o = out.data, H = HAIR[dye];
  for (let y = 0; y < HC; y++) for (let x = 0; x < HC; x++) { const i = ((back * HC + y) * S.w + n * HC + x) * 4, j = (y * HC + x) * 4, m = (((back + 2) * HC + y) * S.w + n * HC + x) * 4; if (!S.d[i + 3] || y >= under && !S.d[m]) continue;
    const l = S.d[i] * .3 + S.d[i + 1] * .59 + S.d[i + 2] * .11, col = H && S.d[m] ? H[Math.min(4, Math.max(0, Math.round((l - 6) / 13)))] : [S.d[i], S.d[i + 1], S.d[i + 2]]; o[j] = col[0]; o[j + 1] = col[1]; o[j + 2] = col[2]; o[j + 3] = 255; }
  q.putImageData(out, 0, 0); return HEAD_C[k] = c;
}
// a tool in the hand, drawn at the sheet's own fineness (Ahn: cuốc, gậy, búa cho dáng cao). Idle (cols 0-15): held upright at the
// hand; work: the strike profile, raised (f 0) or brought down (f 1) into the ground or onto the anvil before the figure
const WOODC = ['#3a2614', '#6a4a26', '#9a7040'], IRON = ['#2e3036', '#5a5e66', '#a8aeb8'];
function tallStick(q, x0, y0, x1, y1, C) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); q.fillStyle = C[0]; q.fillRect(x - 1, y, 3, 1); q.fillStyle = C[1]; q.fillRect(x, y, 1, 1); q.fillStyle = C[2]; q.fillRect(x - 1, y, 1, 1); } }
function tallTool(c, kind, v, col, work, f) {
  const q = c.getContext('2d'), side = true;
  if (work) { // [hand, far end] for raised and lowered, in the strike cells (first up, third down), facing right
    const up = f === 0, [hx, hy] = tallPalm(c.b, up ? 16 : 18), [ex, ey] = kind === 'hoe' ? (up ? [hx - 9, Math.max(2, hy - 27)] : [hx + 11, 100]) : (up ? [hx - 6, hy - 16] : [hx + 9, 88]);
    tallStick(q, hx, hy, ex, ey, WOODC);
    if (kind === 'hoe') { q.fillStyle = IRON[1]; if (up) { q.fillRect(ex, ey, 8, 3); q.fillStyle = IRON[2]; q.fillRect(ex + 1, ey, 7, 1); } else { q.fillRect(ex - 7, ey - 1, 8, 3); q.fillStyle = IRON[2]; q.fillRect(ex - 7, ey - 1, 8, 1); } }
    else { q.fillStyle = IRON[0]; q.fillRect(ex - 3, ey - 3, 7, 6); q.fillStyle = IRON[1]; q.fillRect(ex - 3, ey - 3, 7, 2); q.fillStyle = IRON[2]; q.fillRect(ex - 3, ey - 3, 7, 1); }
    return c; }
  const [hx, hy] = side ? tallPalm(c.b, col) : [29, 67], x = side ? hx + 3 : hx - 3;
  if (kind === 'cane') { tallStick(q, x, hy - 6, x - 1, 103, WOODC); q.fillStyle = WOODC[1]; q.fillRect(x - 3, hy - 8, 5, 2); }
  else if (kind === 'staff') { tallStick(q, x, 22, x, 103, ['#5a3010', '#9a6a2a', '#d0a050']); q.strokeStyle = '#d8b040'; q.lineWidth = 1; q.beginPath(); q.arc(x + .5, 17.5, 5, 0, 6.283); q.stroke(); q.fillStyle = '#fff0a0'; q.fillRect(x - 4, 21, 1, 2); q.fillRect(x + 5, 21, 1, 2); } // the monk's ringed staff
  else if (kind === 'spear') { tallStick(q, x, 10, x, 103, WOODC); q.fillStyle = IRON[1]; q.beginPath(); q.moveTo(x + .5, 0); q.lineTo(x + 3, 9); q.lineTo(x - 2, 9); q.fill(); q.fillStyle = IRON[2]; q.fillRect(x, 2, 1, 6); q.fillStyle = '#b02a1a'; q.fillRect(x - 2, 10, 5, 4); q.fillStyle = '#e04a2a'; q.fillRect(x - 1, 10, 2, 5); }
  else if (kind === 'hoe') { tallStick(q, x, 30, x, 100, WOODC); q.fillStyle = IRON[1]; q.fillRect(side ? x : x - 7, 28, 8, 3); q.fillStyle = IRON[2]; q.fillRect(side ? x : x - 7, 28, 8, 1); }
  else if (kind === 'axe') { tallStick(q, x, hy - 2, x, hy + 22, WOODC); q.fillStyle = IRON[1]; q.fillRect(side ? x + 1 : x - 7, hy + 15, 7, 7); q.fillStyle = IRON[2]; q.fillRect(side ? x + 7 : x - 7, hy + 15, 1, 7); }
  else if (kind === 'hammer') { tallStick(q, x, hy - 2, x, hy + 16, WOODC); q.fillStyle = IRON[0]; q.fillRect(x - 3, hy + 14, 7, 5); q.fillStyle = IRON[2]; q.fillRect(x - 3, hy + 14, 7, 1); }
  return c;
}
const TALL_C = new WeakMap(); // per look object: a new look (new robe, new rank) starts a fresh cache
// what the brush draws in place of a frame (figure.js, hd.js)
function tallFig(c, L, p, f, view) { c.hdp = { p: 28, s: 5, fig: 1, f: (w, h, q) => { q.translate(-12, -8); FIG.draw(L, tallBody(L), p, f, view, q); } }; }
// a frame of the tall figure for a look: pose 'walk' (f 0-11) or anything else (stand, f 0-3); view back shows the back, any other the front
function tallSprite(L, pose, f, view) {
  if (!L || !TALL.ready() || TALL.off) return null;
  const act = pose === 'strike' || pose === 'cast' || pose === 'hoe' || pose === 'hammer', back = view === 'back' ? 1 : 0, row = back ? 5 : view === 'front' && (act || pose === 'walk' || pose === 'stand') ? 10 : 0, b = tallBody(L) + row;
  let m = TALL_C.get(L); if (!m) TALL_C.set(L, m = {});
  if (pose === 'hoe' || pose === 'hammer') { const k = pose + (f & 1); if (m[k]) return m[k]; const s = tallSprite({ ...L, tool: 0 }, 'strike', f & 1 ? 2 : 0, 'side'), c = document.createElement('canvas'); c.b = b; c.width = TALL.FW; c.height = TALL.FH; c.getContext('2d').drawImage(s, 0, 0); tallFig(c, { ...L, tool: pose }, 'strike', f & 1 ? 2 : 0, 'side'); return m[k] = tallTool(c, pose, 2, 0, 1, f & 1); }
  const col = pose === 'walk' ? 4 + (f % 12) : pose === 'strike' ? 16 + Math.min(3, f) : pose === 'cast' ? 20 + Math.min(3, f) : pose === 'sit' ? 24 + (f % 2) : f % 4;
  const k = row + ',' + col; if (m[k]) return m[k];
  const sx = col * TALL.FW, sy = b * TALL.FH, c = tallCut('tall', 'tall_map', sx, sy, TALL.FW, TALL.FH, L), [nx, ny] = TALL_HEAD[b][col]; c.b = b;
  if (L.gear && col < 24) tallGear(c, L.gear, sx, sy, back, row);
  c.getContext('2d').drawImage(tallHeadCv(L, back), nx - 30, ny - 50); PL.figure(c); tallFig(c, L, pose === 'strike' || pose === 'cast' || pose === 'sit' || pose === 'walk' ? pose : 'stand', col - (col < 4 ? 0 : col < 16 ? 4 : col < 20 ? 16 : col < 24 ? 20 : 24), view);
  return m[k] = L.tool && col < 16 ? tallTool(c, L.tool, 2, col, 0) : c;
}
// the detailed bust for the HUD, the slots and the talk box: the portrait the head was cut from, in the wearer's colours
const AVA_X = { scholar: 71, demonlord: 79, taoist: 76, fairy: 79, maid: 66 };
function tallAva(L) { const c = tallAva0(L); if (c && !c.hdp) c.hdp = { p: 0, s: 5, f: (w, h, q) => q.drawImage(playerBust(L), -w * .74, -h * 1.12, w * 1.5, w * 1.5 * 384 / 432) }; return c; }
function tallAva0(L) {
  if (!L || !TALL.ready()) return null;
  let m = TALL_C.get(L); if (!m) TALL_C.set(L, m = {}); if (m.ava) return m.ava;
  const hd = tallHeadOf(L), cx = AVA_X[hd]; if (!cx || !FACE_IM.complete || !FACE_IM.naturalWidth) return tallCut('ava', 'ava_map', L.g === 'nu' ? TALL.AV : 0, 0, TALL.AV, TALL.AV, L);
  const A = TALL.AV, c = document.createElement('canvas'); c.width = c.height = A; const q = c.getContext('2d'); q.drawImage(FACE_IM, cx - 40, FACE_ROW.indexOf(hd) * FACE_H, A, A, 0, 0, A, A);
  const im = q.getImageData(0, 0, A, A), d = im.data, H = L.hair !== 'black' && HAIR[L.hair], R = tallRamps(L);
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const y = i / 4 / A | 0, r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = r * .3 + g * .59 + b * .11, skin = r > b + 18 && r > 104 || r > 214 && g > 180 && r >= b;
    const to = H && !skin && mx < 92 && mx - mn < 46 && y < 64 ? H[Math.min(4, Math.max(0, Math.round((l - 6) / 13)))] : y > 60 && !skin && mx > 26 ? L.robe[Math.min(4, Math.round(l / 255 * 5))] : null; if (to) { d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2]; } }
  q.putImageData(im, 0, 0); return m.ava = c;
}

// ---- the people layer (Ahn 26/12, cách A): the tall hero is laid on a canvas 1.5x finer than the scene, so it keeps its detail
// while the map stays as it is. Whatever the scene draws after the hero's turn (a roof, a tree in front, a blade) is noted as
// it is drawn and cut out of the people layer in the same order, so the scene shows there; spell light is copied on top, and
// the hero takes the light of the pixels around it (night, lanterns). Nothing is read back from the scene canvas for each
// figure: with a village full of people that readback was most of the frame.
const TALL_K = 1.5, TALL_FOOT = [46, 102];
// from tools/tall/pose.py, for each frame of each body: the hand that holds the weapon,
// less the foot and over 1.5, and the neck in the cell
const TALL_HAND = [[[6.1,-33.8],[6.1,-33.8],[6.1,-33.8],[6.1,-33.8],[-5.2,-31.2],[-5.2,-30.3],[-5.2,-29.5],[-5.2,-29.5],[-5.2,-29.5],[-5.2,-29.5],[-5.2,-29.5],[-5.2,-30.3],[-5.2,-31.2],[-5.2,-31.2],[-5.2,-31.2],[-5.2,-31.2],[-13.9,-50.3],[24.3,-40.7],[24.3,-42.5],[-5.2,-29.5],[3.5,-45.1],[29.5,-45.9],[24.3,-42.5],[28.6,-40.7]],[[-6.1,-28.6],[-6.1,-28.6],[-6.1,-28.6],[-6.1,-28.6],[2.6,-29.5],[0.9,-29.5],[-3.5,-29.5],[-3.5,-29.5],[-6.1,-28.6],[-8.7,-28.6],[-10.4,-29.5],[-9.5,-29.5],[-6.9,-29.5],[-4.3,-29.5],[-4.3,-29.5],[0.0,-29.5],[-13.9,-37.3],[27.7,-36.4],[22.5,-24.3],[-6.9,-29.5],[-4.3,-45.9],[26.0,-41.6],[20.8,-43.3],[27.7,-36.4]],[[1.4,-33.9],[-1.9,-31.4],[-0.1,-32.9],[2.8,-29.7],[-12.4,-30.3],[-12.4,-30.3],[-10.0,-29.7],[-12.7,-30.1],[-12.1,-31.0],[-10.0,-31.4],[-9.5,-30.8],[-9.6,-31.2],[-11.3,-31.6],[-12.2,-31.1],[-12.5,-30.2],[-11.9,-31.2],[-14.4,-49.4],[32.1,-37.7],[14.2,-26.7],[-14.4,-49.4],[2.8,-32.7],[32.1,-37.7],[32.1,-37.7],[32.1,-37.7]],[[-10.0,-22.5],[-10.8,-21.8],[-11.7,-31.8],[-14.1,-33.1],[10.6,-30.2],[13.5,-30.6],[8.0,-26.9],[2.6,-25.6],[-5.3,-25.6],[-3.8,-27.5],[-10.7,-26.8],[-10.5,-27.3],[-10.6,-25.9],[3.3,-26.3],[-6.5,-26.7],[3.7,-29.2],[-20.8,-35.5],[15.0,-26.2],[15.0,-26.2],[-20.8,-35.5],[-4.0,-24.5],[15.0,-26.2],[15.0,-26.2],[15.0,-26.2]],[[12.4,-35.8],[12.5,-38.5],[12.8,-41.2],[12.5,-38.6],[2.2,-33.3],[1.2,-26.3],[1.1,-26.9],[1.6,-32.3],[1.5,-27.6],[0.9,-40.7],[-0.7,-24.8],[3.2,-33.8],[3.0,-43.6],[1.4,-30.1],[2.9,-27.6],[3.8,-22.7],[0.5,-37.6],[34.1,-44.9],[10.2,-35.8],[-3.5,-43.9],[3.1,-28.1],[34.1,-44.9],[34.1,-44.9],[34.1,-44.9]],[[10.8,-25.3],[10.8,-25.3],[10.8,-24.9],[10.8,-24.9],[10.8,-26.4],[10.8,-27.3],[10.8,-27.6],[10.8,-27.3],[10.8,-27.6],[10.8,-27.3],[10.8,-26.4],[10.8,-25.9],[10.8,-25.2],[10.8,-24.5],[10.8,-25.2],[10.8,-25.9],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3]],[[9.7,-26.0],[9.7,-26.0],[9.7,-25.6],[9.7,-25.6],[9.7,-27.1],[9.5,-27.9],[9.4,-28.3],[9.3,-28.0],[9.4,-28.3],[9.5,-27.9],[9.7,-27.1],[9.9,-26.5],[10.1,-25.8],[10.1,-25.2],[10.1,-25.8],[9.9,-26.5],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0]],[[11.7,-26.0],[11.7,-26.0],[11.7,-25.6],[11.7,-25.6],[11.7,-27.1],[11.5,-27.9],[11.4,-28.3],[11.3,-28.0],[11.4,-28.3],[11.5,-27.9],[11.7,-27.1],[11.9,-26.5],[12.1,-25.8],[12.1,-25.2],[12.1,-25.8],[11.9,-26.5],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0]],[[12.1,-26.0],[12.1,-26.0],[12.1,-25.6],[12.1,-25.6],[12.1,-27.1],[11.9,-27.9],[11.7,-28.3],[11.7,-28.0],[11.7,-28.3],[11.9,-27.9],[12.1,-27.1],[12.3,-26.5],[12.4,-25.8],[12.5,-25.2],[12.4,-25.8],[12.3,-26.5],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0]],[[11.1,-26.0],[11.1,-26.0],[11.1,-25.6],[11.1,-25.6],[11.1,-27.1],[10.9,-27.9],[10.7,-28.3],[10.7,-28.0],[10.7,-28.3],[10.9,-27.9],[11.1,-27.1],[11.3,-26.5],[11.4,-25.8],[11.5,-25.2],[11.4,-25.8],[11.3,-26.5],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0]],[[10.8,-25.3],[10.8,-25.3],[10.8,-24.9],[10.8,-24.9],[10.8,-26.4],[10.8,-27.3],[10.8,-27.6],[10.8,-27.3],[10.8,-27.6],[10.8,-27.3],[10.8,-26.4],[10.8,-25.9],[10.8,-25.2],[10.8,-24.5],[10.8,-25.2],[10.8,-25.9],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3],[10.8,-25.3]],[[9.7,-26.0],[9.7,-26.0],[9.7,-25.6],[9.7,-25.6],[9.7,-27.1],[9.5,-27.9],[9.4,-28.3],[9.3,-28.0],[9.4,-28.3],[9.5,-27.9],[9.7,-27.1],[9.9,-26.5],[10.1,-25.8],[10.1,-25.2],[10.1,-25.8],[9.9,-26.5],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0],[9.7,-26.0]],[[11.7,-26.0],[11.7,-26.0],[11.7,-25.6],[11.7,-25.6],[11.7,-27.1],[11.5,-27.9],[11.4,-28.3],[11.3,-28.0],[11.4,-28.3],[11.5,-27.9],[11.7,-27.1],[11.9,-26.5],[12.1,-25.8],[12.1,-25.2],[12.1,-25.8],[11.9,-26.5],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0],[11.7,-26.0]],[[12.1,-26.0],[12.1,-26.0],[12.1,-25.6],[12.1,-25.6],[12.1,-27.1],[11.9,-27.9],[11.7,-28.3],[11.7,-28.0],[11.7,-28.3],[11.9,-27.9],[12.1,-27.1],[12.3,-26.5],[12.4,-25.8],[12.5,-25.2],[12.4,-25.8],[12.3,-26.5],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0],[12.1,-26.0]],[[11.1,-26.0],[11.1,-26.0],[11.1,-25.6],[11.1,-25.6],[11.1,-27.1],[10.9,-27.9],[10.7,-28.3],[10.7,-28.0],[10.7,-28.3],[10.9,-27.9],[11.1,-27.1],[11.3,-26.5],[11.4,-25.8],[11.5,-25.2],[11.4,-25.8],[11.3,-26.5],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0],[11.1,-26.0]]];
const TALL_HEAD = [[[47,29],[49,29],[49,29],[49,29],[52,29],[54,30],[54,32],[54,30],[51,30],[50,30],[49,32],[49,30],[49,29],[50,29],[51,28],[52,28],[54,38],[55,36],[55,36],[50,30],[49,29],[56,30],[55,36],[58,40],[47,53],[47,54]],[[52,30],[52,30],[52,30],[51,29],[43,32],[43,32],[43,30],[49,29],[51,32],[51,33],[52,32],[51,32],[51,30],[47,29],[41,30],[43,32],[54,37],[66,45],[68,44],[51,30],[58,36],[60,34],[63,41],[66,45],[52,54],[52,55]],[[51,28],[50,28],[49,28],[49,29],[47,30],[46,30],[47,29],[47,28],[49,28],[55,28],[58,30],[55,29],[50,28],[47,27],[45,28],[45,27],[50,36],[66,49],[59,38],[50,36],[54,38],[66,49],[66,49],[66,49],[51,52],[51,53]],[[51,30],[51,29],[51,30],[51,29],[55,34],[59,37],[56,38],[54,37],[49,34],[52,34],[59,36],[63,38],[62,38],[55,36],[49,33],[52,32],[58,38],[64,38],[64,38],[58,38],[49,32],[64,38],[64,38],[64,38],[51,54],[51,55]],[[49,29],[47,30],[47,30],[47,30],[52,32],[56,32],[58,32],[55,30],[54,30],[51,33],[50,28],[50,29],[51,29],[52,32],[54,34],[54,32],[54,37],[52,36],[56,44],[54,41],[50,33],[52,36],[52,36],[52,36],[49,53],[49,54]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,53],[47,54]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,53],[47,54]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,53],[47,54]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,53],[47,54]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,53],[47,54]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29]],[[47,29],[47,29],[47,30],[47,30],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,27],[47,28],[47,28],[47,29],[47,28],[47,28],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29],[47,29]]];
const tallPalm = (b, col) => { const h = TALL_HAND[b][col]; return [Math.round(TALL_FOOT[0] + h[0] * TALL_K), Math.round(TALL_FOOT[1] + h[1] * TALL_K)]; };
const tallHand = (L, pose, f) => TALL_HAND[L ? tallBody(L) : 0][pose === 'walk' ? 4 + f % 12 : pose === 'strike' ? 16 + f : pose === 'cast' ? 20 + f : f % 4];
const TQ = [];
// o: a beast, with how it leans and stretches (rot, kx, ky) and how solid it is (al)
function tallQ(g, c, sx, sy, f, VW, VH, under, o) {
  const ft = c.foot || TALL_FOOT, hw = o ? Math.ceil(ft[0] / TALL_K) + 4 : 24, x0 = Math.max(0, sx - hw), y0 = Math.max(0, sy - (o ? Math.ceil(ft[1] / TALL_K) + 6 : 70)), w = Math.min(VW, sx + hw) - x0, h = Math.min(VH, sy + 2) - y0;
  if (MUC.on) { // the fine scene takes the figure at once, in its turn (hd.js)
    if (w <= 0 || h <= 0) return; const F = c.foot || TALL_FOOT, k = 1 / TALL_K; g.save(); g.translate(sx, sy); if (under) { g.save(); g.scale(k, k); under(g, 0, 0); g.restore(); } if (f < 0) g.scale(-1, 1); if (o) { g.globalAlpha *= o.al; g.rotate(o.rot); g.scale(o.kx, o.ky); } g.scale(k, k); if (o && o.rig) o.rig(g, c, F); else g.drawImage(c, -F[0], -F[1]); g.restore(); return; }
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
// outd: the lit scene, or null when ink.js does the light
function tallFlush(pc, outd, VW) {
  const t0 = performance.now(); TALL.ms = (TALL.ms || 0); TALL.n = (TALL.n || 0) + 1; // cost of the people layer, read by the speed test
  const pg = pc.getContext('2d'); pg.imageSmoothingEnabled = false; pg.clearRect(0, 0, pc.width, pc.height);
  const list = TQ.splice(0); let ghost = null;
  for (let n = 0; n < list.length; n++) {
    const q = list[n];
    if (!q.c) { const m = q.m; pg.save(); pg.globalCompositeOperation = 'destination-out'; pg.globalAlpha = q.a; pg.fillStyle = pg.strokeStyle = '#000';
      pg.setTransform(m.a * TALL_K, m.b * TALL_K, m.c * TALL_K, m.d * TALL_K, m.e * TALL_K, m.f * TALL_K); q.paint(pg); pg.restore(); continue; } // cut away what stands in front
    const { x0, y0, w, h, lit } = q; let lr = 1, lg = 1, lb = 1, any = 0, sc;
    if (outd) { // not in ink: the light round the figure falls on it too
    let rs = 0, gs = 0, bs = 0, rb = 1, gb = 1, bb = 1;
    for (let y = 0; y < h; y += q.o ? 3 : 1) for (let x = 0; x < w; x += q.o ? 2 : 1) { const i = ((y0 + y) * VW + x0 + x) * 4, j = (y * w + x) * 4; rs += outd[i]; gs += outd[i + 1]; bs += outd[i + 2]; rb += lit[j]; gb += lit[j + 1]; bb += lit[j + 2]; }
    lr = Math.min(1, rs / rb); lg = Math.min(1, gs / gb); lb = Math.min(1, bs / bb);
    // in front of the figure: spell light that the compositor added beyond the general tint.
    // One scratch canvas and one buffer serve every figure (a village has twenty or thirty on screen)
    sc = TALL.scr || (TALL.scr = document.createElement('canvas')); if (!TALL.sb || w > sc.width || h > sc.height) { sc.width = Math.max(48, w, TALL.sb ? sc.width : 0); sc.height = Math.max(72, h, TALL.sb ? sc.height : 0); TALL.sg = sc.getContext('2d'); TALL.sb = TALL.sg.createImageData(sc.width, sc.height); }
    const od = TALL.sb.data, SW = sc.width; od.fill(0, 0, h * SW * 4);
    if (!q.nofx) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * VW + x0 + x) * 4, j = (y * SW + x) * 4, k = (y * w + x) * 4;
      if (Math.abs(outd[i] - lit[k] * lr) + Math.abs(outd[i + 1] - lit[k + 1] * lg) + Math.abs(outd[i + 2] - lit[k + 2] * lb) > 60) { od[j] = outd[i]; od[j + 1] = outd[i + 1]; od[j + 2] = outd[i + 2]; od[j + 3] = 255; any = 1; }
    }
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
