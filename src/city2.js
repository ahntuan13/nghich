// Thành Lương Quốc, redrawn after Ahn's picture (25/12/2026): a square walled town inside a moat. Bridges over the moat to a
// three-arched gate tower in the south wall; a stone avenue north from it through a round plaza with the yin-yang at its heart
// (the teleport circle) to the lord's hall in its own walled court; canals with arched bridges either side of the middle; on the
// west a lantern street of tiled shophouses and the inn, on the east the Dược Đường's pagoda court with its cauldrons, and below
// it the drill ground with weapon racks and wooden men. Corner towers, willows by the water, bamboo by the walls.
// city2Build(season) returns the ground, what stands on it, the lights and named spots; index.html's cityField() wires it in.
'use strict';
const C2W = 2000, C2H = 1500;
// the town's frame: the wall's inner edge, its thickness, the moat beyond it
const C2 = { x0: 150, x1: 1850, y0: 250, y1: 1210, top: 34, face: 64, moat: 64 };
const C2_GATE = [1000, 1210];              // the south gate: the middle of the wall's inner edge
const C2_PLAZA = [1000, 860, 230, 150];    // the round plaza: centre, radii
const C2_PALACE = [700, 300, 1300, 650];   // the lord's court, within its own wall
const C2_DAN = [1410, 330, 1800, 760];     // the Dược Đường's pagoda court
const C2_VO = [1410, 930, 1800, 1170];     // the drill ground
const C2_CANALS = [660, 1340];             // the two canals, x of their middles
const C2_NPC = [
  { who: 'thanhchu', x: 1000, y: 502, n: 'Thành chủ Lương Quốc', line: 'Ta giữ thành này cho Lương Quốc. Ba tông trên núi muốn gì cũng phải qua cửa phủ ta trước.' },
  { who: 'trutri', x: 1605, y: 600, n: 'Trụ trì Chùa Vàng', line: 'A Di Đà Phật. Tu tiên hay tu Phật, gốc cũng ở cái tâm. Thí chủ muốn tĩnh tọa thì vào tĩnh thất sau tháp.' },
  { who: 't3', x: 1605, y: 800, n: 'Chưởng quỹ Dược Đường', shop: 'med', line: '' },
  { who: 't1', x: 470, y: 788, n: 'Tiểu nhị khách điếm', line: 'Khách quan nghỉ chân? Trên lầu có phòng sạch, dưới nhà có rượu Lương Quốc.' },
  { who: 'linhgac', x: 962, y: 688, n: 'Quan binh', line: 'Phủ thành chủ. Không có việc thì đi chỗ khác.' },
  { who: 'linhgac', x: 1038, y: 688, n: 'Quan binh', line: 'Tu sĩ vào thành phải giữ phép. Đánh nhau trong thành là bị đuổi ra.' },
  { who: 't2', x: 838, y: 770, n: 'Người bán vải', line: 'Lụa Sở Quốc, vải bông Lương Quốc, rẻ đây!' },
  { who: 't4', x: 1162, y: 770, n: 'Người bán trà', line: 'Trà núi Hằng Hà, mỗi năm chỉ hái một lứa.' },
  { who: 't1', x: 1120, y: 990, n: 'Người kể chuyện', line: 'Nghe nói có kẻ phàm nhân bước lên tiên lộ, nghịch thiên mà đi...' },
  { who: 't2', x: 880, y: 990, n: 'Thương nhân', shop: 'thuong', toc: 1, line: '' }, // sells the hair dew (index.html, openHair); buys what beasts leave (ch2.js)
  // people going about the town, straight along the avenues
  { who: 't5', x: 1250, y: 862, n: 'Thư sinh thành Triệu', path: [[1250, 862], [1800, 862]], line: 'Năm trăm năm trước Hằng Hà phái thống nhất Lương Quốc. Giờ ba tông chia nhau, thành chủ chỉ giữ lấy cái thành này.' },
  { who: 'linhgac', x: 975, y: 1180, n: 'Quan binh tuần thành', path: [[975, 1180], [975, 1040], [975, 1180]], line: 'Đi đứng cho đàng hoàng.' },
  { who: 't2', x: 425, y: 320, n: 'Người đi chợ', path: [[425, 320], [425, 1160]], line: 'Chợ sáng nay đông quá.' },
  { who: 't4', x: 200, y: 870, n: 'Người gánh hàng', path: [[200, 870], [620, 870]], line: 'Tránh ra, tránh ra, hàng nặng!' },
  { who: 't3', x: 1025, y: 1040, n: 'Bà lão', path: [[1025, 1040], [1025, 1180]], line: 'Con nhà ai mà đẹp trai thế.' },
  { who: 't1', x: 1600, y: 872, n: 'Phu xe', path: [[1600, 872], [1390, 872]], line: 'Xe lên phủ thành chủ, năm đồng một chuyến.' },
  { who: 't5', x: 436, y: 1150, n: 'Người khách lạ', path: [[436, 1150], [436, 420]], line: 'Ta từ Sở Quốc tới, nghe nói Lương Quốc có ba tông thu đồ.' },
  // soldiers walking the top of the wall (Ahn 1/1/2027: tường thành có lối tuần cho lính); z, zk: how high they walk and how far in front of the wall's foot they count, in the slanting view
  { who: 'linhgac', x: 300, y: 1227, n: 'Lính tuần thành', quiet: 1, z: 52, zk: 10, path: [[300, 1227], [880, 1227]], line: 'Trên thành gió lớn lắm.' },
  { who: 'linhgac', x: 1700, y: 1227, n: 'Lính tuần thành', quiet: 1, z: 52, zk: 10, path: [[1700, 1227], [1120, 1227]], line: 'Canh hết đêm nay là được về.' },
  { who: 'linhgac', x: 500, y: 169, n: 'Lính tuần thành', quiet: 1, z: 52, zk: 10, path: [[500, 169], [1500, 169]], line: 'Phía bắc yên ổn.' },
];

function city2Build(season) {
  const S = SEASON[season], G = S.grass, snow = season === 'winter', cv = document.createElement('canvas'); cv.width = C2W; cv.height = C2H;
  const g = cv.getContext('2d'), BW = C2W >> 2, block = new Uint8Array(BW * (C2H >> 2));
  const spr = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; f(q); return c; };
  const rgb = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const mark = (x, y, w, h, k = 1) => { for (let yy = Math.max(0, y); yy < Math.min(C2H, y + h); yy += 2) for (let xx = Math.max(0, x); xx < Math.min(C2W, x + w); xx += 2) block[(yy >> 2) * BW + (xx >> 2)] = k; };
  const clear = (x, y, w, h) => mark(x, y, w, h, 0);
  // ground textures as patterns: grass, big paving slabs, small courtyard bricks, water
  const tile = (w, h, f) => g.createPattern(spr(w, h, q => { const im = q.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y), i = (y * w + x) * 4; im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); }), 'repeat');
  const GRASS = tile(96, 96, (x, y) => { const n = noise(x / 12, y / 12) + hash(x, y) * .5; return snow ? mixv([214, 220, 226], [240, 244, 248], n * .6) : G[clamp(1 + Math.round(n * 1.6), 1, G.length - 1)]; });
  const SLAB = tile(48, 28, (x, y) => { const r = Math.floor(y / 14), xs = x + (r % 2) * 12, u = xs % 24, v = y % 14, h = hash(Math.floor(xs / 24), r); if (u === 0 || v === 0) return [112, 108, 100]; return mixv([150, 146, 136], [182, 178, 166], h * .7 + (v < 3 ? .3 : 0) - (u > 20 ? .2 : 0)); });
  const BRICK = tile(32, 16, (x, y) => { const r = Math.floor(y / 8), xs = x + (r % 2) * 8, u = xs % 16, v = y % 8, h = hash(Math.floor(xs / 16), r + 3); if (u === 0 || v === 0) return [122, 116, 106]; return mixv([162, 156, 144], [190, 184, 170], h * .6); });
  const WALLF = tile(28, 14, (x, y) => { const r = Math.floor(y / 7), xs = x + (r % 2) * 7, u = xs % 14, v = y % 7, h = hash(Math.floor(xs / 14), r + 9); if (u === 0 || v === 0) return [70, 66, 60]; return mixv([118, 112, 100], [150, 142, 126], h * .7 + (v < 2 ? .25 : 0)); });
  const _W = tile(2, 2, (x, y) => { const w = Math.sin(x / 6 + y / 3) + Math.sin(x / 11 - y / 5); return mixv([30, 74, 106], [60, 118, 150], clamp(.35 + w * .12 + (w > 1.5 ? .4 : 0), 0, 1)); });
  const DIRT = tile(64, 64, (x, y) => mixv([132, 104, 70], [168, 136, 94], noise(x / 7, y / 7) * .7 + hash(x, y) * .3));
  const BANK = tile(10, 8, (x, y) => { const u = x % 5, v = y % 4, h = hash(Math.floor(x / 5) + Math.floor(y / 4) * 7, 2); return u === 0 || v === 3 ? WSTN[1] : WSTN[clamp(Math.round(3 + h * 1.6 - (u > 2 ? .6 : 0) - (v > 1 ? .5 : 0)), 2, 5)]; });
  const wd = new Uint8Array(C2W * C2H), streams = [];
  // water: the village stream's own blue (the game ripples exactly that colour), how near the bank each pixel is (0 mid, 255 edge)
  const wet = (x, y, w, h, along) => { R(x, y, w, h, 'rgb(30,74,106)'); for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) { const d = along === 'y' ? Math.min(xx - x, x + w - 1 - xx) / (w / 2) : Math.min(yy - y, y + h - 1 - yy) / (h / 2), i = yy * C2W + xx; wd[i] = Math.max(wd[i], (1 - Math.min(1, d)) * 255); } mark(x, y, w, h, 2); };
  const fill = (pat, f) => { g.fillStyle = pat; g.beginPath(); f(); g.fill(); };
  const R = (x, y, w, h, pat) => { g.fillStyle = pat; g.fillRect(x, y, w, h); };
  // ---- the ground ----
  R(0, 0, C2W, C2H, GRASS);
  const { x0, x1, y0, y1, top, face, moat } = C2, OX0 = x0 - top - 20 - moat, OX1 = x1 + top + 20 + moat, OY0 = y0 - top - face - moat - 16, OY1 = y1 + top + face + moat;
  // the moat: a ring of water with stone banks, beyond the wall's foot
  const moatRing = [[OX0, OY0, OX1 - OX0, moat], [OX0, OY1 - moat, OX1 - OX0, moat], [OX0, OY0, moat, OY1 - OY0], [OX1 - moat, OY0, moat, OY1 - OY0]];
  for (const [x, y, w, h] of moatRing) R(x - 7, y - 7, w + 14, h + 14, BANK);
  for (const [x, y, w, h] of moatRing) wet(x, y, w, h, w > h ? 'x' : 'y');
  streams.push([[OX0 + 40, OY1 - moat / 2], [OX1 - 40, OY1 - moat / 2], moat / 2 - 4]); // leaves drift along the moat before the gate
  // outside the moat nobody walks, except the bank before the south gate
  mark(0, 0, C2W, OY0 - 6); mark(0, 0, OX0 - 6, C2H); mark(OX1 + 6, 0, C2W, C2H); mark(0, C2H - 20, C2W, 20);
  fill(DIRT, () => { g.rect(C2_GATE[0] - 44, OY1 + 4, 88, C2H - OY1); g.rect(300, OY1 + 30, C2W - 600, 34); }); // the road away, along the bank
  // the wall: a walkway of stone on top with merlons on both edges, a brick face below it on the south and north
  const wallTop = (x, y, w, h) => { R(x, y, w, h, rgb([150, 144, 130])); g.fillStyle = rgb([176, 170, 154]); g.fillRect(x, y, w, 3); g.fillStyle = rgb([98, 92, 82]); g.fillRect(x, y + h - 3, w, 3);
    g.fillStyle = rgb([120, 114, 102]); if (w > h) for (let a = x; a < x + w; a += 14) { g.fillRect(a, y, 8, 6); g.fillRect(a, y + h - 6, 8, 6); } else for (let b = y; b < y + h; b += 14) { g.fillRect(x, b, 6, 8); g.fillRect(x + w - 6, b, 6, 8); } mark(x, y, w, h); };
  const wallFace = (x, y, w, h) => { R(x, y, w, h, WALLF); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, y, w, 6); g.fillStyle = rgb([84, 78, 70]); g.fillRect(x, y + h - 5, w, 5); mark(x, y, w, h); };
  const WN = y0 - top - face, WS = y1;     // north wall's top edge, south wall's top edge
  wallTop(x0 - top, WN, x1 - x0 + top * 2, top); wallFace(x0, WN + top, x1 - x0, face);       // north: its inner face shows, facing the town
  wallTop(x0 - top, WS, x1 - x0 + top * 2, top); wallFace(x0 - top, WS + top, x1 - x0 + top * 2, face); // south: its outer face shows, over the moat
  wallTop(x0 - top, WN, top, WS - WN + top); wallTop(x1, WN, top, WS - WN + top);             // west and east
  // the gate's three arches through the south face; the middle one is the way in
  const arch = (cx, w, h) => { const yb = WS + top + face; g.fillStyle = rgb([26, 22, 20]); g.beginPath(); g.moveTo(cx - w / 2, yb); g.lineTo(cx - w / 2, yb - h + w / 2); g.arc(cx, yb - h + w / 2, w / 2, Math.PI, 0); g.lineTo(cx + w / 2, yb); g.fill();
    g.strokeStyle = rgb([176, 170, 154]); g.lineWidth = 3; g.beginPath(); g.arc(cx, yb - h + w / 2, w / 2 + 2, Math.PI, 0); g.stroke(); };
  arch(C2_GATE[0], 60, 56); arch(C2_GATE[0] - 92, 34, 40); arch(C2_GATE[0] + 92, 34, 40);
  clear(C2_GATE[0] - 26, WS - 4, 52, top + face + 8);
  fill(SLAB, () => g.rect(C2_GATE[0] - 26, WS, 52, top));
  // the side gates in the west and east walls, closed with studded doors
  for (const sx of [x0 - top, x1]) { g.fillStyle = rgb([70, 40, 24]); g.fillRect(sx + 6, 830, top - 12, 60); g.fillStyle = rgb([200, 160, 70]); for (let k = 0; k < 4; k++) g.fillRect(sx + 10 + (k % 2) * 10, 842 + (k >> 1) * 26, 3, 3); }
  // stone bridges: over the moat to the gate (and to the two side arches, for the look), over the canals
  const bridges = [], bridge = (cx, cy, len, w, vert) => { bridges.push([cx, cy, vert ? 'v' : 'h', vert ? len : len + 4, w / 2 + 4]); const c = spr(vert ? w + 12 : len, vert ? len : w + 12, q => { const along = vert ? len : len, P = (a, b, aw, bw, col) => { q.fillStyle = col; vert ? q.fillRect(b, a, bw, aw) : q.fillRect(a, b, aw, bw); };
      P(0, 0, along, w + 12, rgb([92, 88, 80])); for (let a = 0; a < along; a += 6) P(a, 6, 5, w, rgb(mixv([150, 146, 136], [186, 182, 170], Math.sin(a / along * Math.PI) * .7)));
      for (const b of [0, w + 6]) { P(0, b, along, 6, rgb([200, 196, 184])); for (let a = 4; a < along - 4; a += 12) P(a, b, 4, 6, rgb([120, 116, 108])); } });
    g.drawImage(c, Math.round(cx - c.width / 2), Math.round(cy - c.height / 2)); clear(cx - (vert ? w / 2 : len / 2), cy - (vert ? len / 2 : w / 2), vert ? w : len, vert ? len : w);
    if (vert) { mark(cx - w / 2 - 6, cy - len / 2, 5, len); mark(cx + w / 2 + 1, cy - len / 2, 5, len); } else { mark(cx - len / 2, cy - w / 2 - 6, len, 5); mark(cx - len / 2, cy + w / 2 + 1, len, 5); } };
  bridge(C2_GATE[0], OY1 - moat / 2, moat + 24, 52, 1);
  // ---- inside the walls ----
  const IN = [x0, WN + top + face, x1, WS]; // the walkable town
  // avenues of big slabs: south gate to the lord's court; west gate to east gate through the plaza; the west lantern street
  fill(SLAB, () => { g.rect(C2_GATE[0] - 50, C2_PALACE[3], 100, WS - C2_PALACE[3]); g.rect(x0, 832, x1 - x0, 60); g.rect(400, IN[1], 50, WS - IN[1]); g.rect(1390, 892, 28, 40); });
  // the round plaza: rings of slabs, a dark rim, the yin-yang in the middle (drawn by cityField as the teleport circle)
  { const [px, py, rx, ry] = C2_PLAZA; fill(SLAB, () => g.ellipse(px, py, rx, ry, 0, 0, 7)); g.strokeStyle = rgb([104, 100, 92]); g.lineWidth = 4; g.beginPath(); g.ellipse(px, py, rx - 2, ry - 2, 0, 0, 7); g.stroke();
    g.lineWidth = 2; for (const k of [.78, .58]) { g.beginPath(); g.ellipse(px, py, rx * k, ry * k, 0, 0, 7); g.stroke(); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; g.beginPath(); g.moveTo(px + Math.cos(a) * rx * .58, py + Math.sin(a) * ry * .58); g.lineTo(px + Math.cos(a) * rx * .78, py + Math.sin(a) * ry * .78); g.stroke(); } }
  // courts of small bricks: the lord's, the pagoda's, the drill ground; earth yards elsewhere
  fill(BRICK, () => { g.rect(C2_PALACE[0], C2_PALACE[1], C2_PALACE[2] - C2_PALACE[0], C2_PALACE[3] - C2_PALACE[1]); g.rect(C2_DAN[0], C2_DAN[1], C2_DAN[2] - C2_DAN[0], C2_DAN[3] - C2_DAN[1]); g.rect(C2_VO[0], C2_VO[1], C2_VO[2] - C2_VO[0], C2_VO[3] - C2_VO[1]); });
  // the canals: water between stone banks, north from the south wall to the lord's court's corners
  for (const cx of C2_CANALS) { const ya = 520, yb = WS - 2; R(cx - 31, ya, 62, yb - ya, BANK); wet(cx - 24, ya + 6, 48, yb - ya - 6, 'y'); mark(cx - 27, ya + 2, 54, yb - ya); streams.push([[cx, ya + 10], [cx, yb - 4], 20]); }
  for (const cx of C2_CANALS) { bridge(cx, 862, 76, 54, 0); bridge(cx, 1100, 70, 34, 0); bridge(cx, 640, 70, 34, 0); }
  // little lanes off the avenues
  fill(DIRT, () => { for (const cx of C2_CANALS) { g.rect(cx - 50, 1092, 100, 18); g.rect(cx - 50, 632, 100, 18); } g.rect(450, 1092, 160, 16); g.rect(450, 632, 160, 16); g.rect(1390, 632, 20, 16); g.rect(1390, 1092, 20, 16); });

  // ---- what stands on the ground ----
  const P = [], solid = [], T = { lamps: [], windows: [], names: [], glows: [], smoke: [], seclude: null };
  T.rampart = { x0: C2.x0 - C2.top, x1: C2.x1 + C2.top, xi: [C2.x0, C2.x1], yN: [C2.y0 - C2.top - C2.face, C2.y0], yS: [C2.y1, C2.y1 + C2.top + C2.face], gate: [C2_GATE[0] - 26, C2_GATE[0] + 26], arches: [[C2_GATE[0], 60, 56], [C2_GATE[0] - 92, 34, 40], [C2_GATE[0] + 92, 34, 40]], doors: [830, 890], face: C2.face, top: C2.top }; // the wall as it stands, for the slanting view (iso.js)
  const at = (img, x, y, fw, fh = 6) => { P.push([img, x, y]); if (fw) solid.push([x - fw / 2, y - fh, fw, fh]); return img; };
  const win = (img, x, y) => { for (const [a, b] of img.win || []) T.windows.push([x + a, y + b]); };
  const TH = [0, 1, 2, 3].map(k => BLD.townHouse(season, k)), TW = TH.map(t => t.width - 8);
  const house = (k, x, y) => { at(TH[k], x, y, TW[k], 26); win(TH[k], x, y); };
  const pav = (w, big) => hall(season, w, big, SLATE);
  // the gate tower on the south wall, the north gate's tower, towers on the corners and over the side gates
  { const gt = pav(230, true); gt.tree = 1; at(gt, C2_GATE[0], WS + top - 2); /* see-through when someone walks under it, like a tree */ win(gt, C2_GATE[0], WS + top - 2); T.names.push([C2_GATE[0], WS + top, 'Cổng Nam', 190]); }
  { const nt = pav(190, true); at(nt, 1000, WN + top - 2); }
  { const ct = pav(76, false); ct.tree = 1; for (const [x, y] of [[x0 - top / 2, WN + top - 2], [x1 + top / 2, WN + top - 2], [x0 - top / 2, WS + top - 2], [x1 + top / 2, WS + top - 2], [600, WN + top - 2], [1400, WN + top - 2], [600, WS + top - 2], [1400, WS + top - 2]]) at(ct, x, y); }
  { const st = pav(96, false); for (const x of [x0 - top / 2, x1 + top / 2]) at(st, x, 862); }
  // banners on the gate, guards' lanterns
  for (const dx of [-58, 58]) { at(banner(), C2_GATE[0] + dx, WS - 4, 6); T.lamps.push([C2_GATE[0] + dx, WS - 40, '#ffb060', 26]); }
  // red lanterns on posts, every so often along the avenues and the west street
  const POST = asThing(spr(12, 48, q => { q.fillStyle = rgb(WOOD[1]); q.fillRect(5, 8, 3, 40); q.fillStyle = rgb(WOOD[3]); q.fillRect(5, 8, 1, 40); q.fillStyle = rgb(WOOD[0]); q.fillRect(2, 6, 9, 3);
    q.fillStyle = '#7a1a10'; q.fillRect(2, 10, 8, 12); q.fillStyle = '#d0402a'; q.fillRect(3, 11, 6, 10); q.fillStyle = '#ff9a5a'; q.fillRect(4, 13, 3, 5); q.fillStyle = '#e0b040'; q.fillRect(5, 22, 2, 3); }), 'redlamp', { p: 14 });
  const post = (x, y) => { at(POST, x, y, 4, 4); T.lamps.push([x, y - 32, '#ff9050', 26]); };
  for (let y = 700; y < 1190; y += 110) if (Math.abs(y - 862) > 60 && Math.abs(y - C2_PLAZA[1]) > C2_PLAZA[3] + 20) { post(C2_GATE[0] - 60, y); post(C2_GATE[0] + 60, y); }
  for (let y = 330; y < 1190; y += 120) if (Math.abs(y - 862) > 50) { post(390, y); post(460, y); }
  for (const x of [250, 560, 1500, 1720]) { post(x, 826); post(x, 900); }
  // ---- the lord's court: a white wall round it, the great hall, two side halls, a gate hall, stone lions, banners ----
  { const [ax, ay, bx, by] = C2_PALACE, WW = BLD.whiteWall(100);
    for (let x = ax; x < bx - 10; x += 96) { if (Math.abs(x + 48 - 1000) < 90) continue; at(WW, x + 48, by, 96, 10); }
    for (let y = ay + 30; y <= by - 20; y += 26) { at(asThing(spr(10, 30, q => { q.fillStyle = '#d8d4c8'; q.fillRect(1, 6, 8, 24); q.fillStyle = rgb(SLATE[3]); q.fillRect(0, 2, 10, 5); q.fillStyle = rgb(SLATE[1]); q.fillRect(0, 6, 10, 1); }), 'stake', { stone: 1, p: 1 }), ax + 5, y, 10, 26); at(asThing(spr(10, 30, q => { q.fillStyle = '#c8c4b8'; q.fillRect(1, 6, 8, 24); q.fillStyle = rgb(SLATE[3]); q.fillRect(0, 2, 10, 5); }), 'stake', { stone: 1, p: 1 }), bx - 5, y, 10, 26); }
    const gh = pav(150, false); at(gh, 1000, by + 6); win(gh, 1000, by + 6); solid.push([1000 - 75, by - 40, 50, 46], [1000 + 25, by - 40, 50, 46]); // the gate hall: its middle bay is the way through
    const mh = pav(270, true); at(mh, 1000, 470, 250, 50); win(mh, 1000, 470); T.names.push([1000, 470, 'Phủ Thành Chủ', 215]);
    for (const [x, f] of [[800, 1], [1200, -1]]) { const sh = pav(130, false); at(sh, x, 560, 120, 36); win(sh, x, 560); }
    fill(SLAB, () => g.rect(960, 470, 80, by - 470));
    const LION = asThing(spr(22, 24, q => { const C = ['#4a4a4e', '#7a7a80', '#a4a4aa', '#c8c8cc']; q.fillStyle = C[0]; q.fillRect(2, 18, 18, 6); q.fillStyle = C[1]; q.fillRect(4, 8, 14, 11); q.fillStyle = C[2]; q.fillRect(5, 2, 12, 9); q.fillStyle = C[3]; q.fillRect(6, 3, 5, 3); q.fillStyle = C[0]; for (let k = 0; k < 4; k++) q.fillRect(5 + k * 3, 1 + (k % 2), 2, 2); q.fillStyle = '#1a1a1a'; q.fillRect(8, 6, 1, 1); q.fillRect(13, 6, 1, 1); }), 'lion');
    for (const x of [950, 1050]) { at(LION, x, by + 20, 16, 6); at(LION, x, 512, 16, 6); }
    for (const x of [905, 1095]) at(banner(), x, by + 26, 6);
    at(BLD.cauldron(), 1000, 560, 26, 8); T.glows.push([1000, 540, '255,160,70', 16]); T.smoke.push([1000, 528]);
    for (const [x, y] of [[760, 380], [1240, 380], [760, 620], [1240, 620]]) { at(tree(season, 'pine', .78, 1), x, y, 10, 5); }
    for (const [x, y] of [[880, 600], [1120, 600]]) at(prop('jar', season), x, y, 8); }
  // ---- the round plaza: stalls round its rim, a few willows ----
  { const [px, py, rx, ry] = C2_PLAZA; T.plaza = [px, py];
    for (const [a, k] of [[-2.35, 'vai'], [-.8, 'tra'], [2.5, 'rau'], [.62, 'dan'], [-1.95, 'binh'], [-1.2, 'rau']]) { const x = px + Math.cos(a) * (rx - 30), y = py + Math.sin(a) * (ry - 22) + 14; at(ambProp(k), x, y, 40, 8); }
    for (const [x, y] of [[730, 980], [1270, 980], [760, 720], [1240, 720]]) at(tree(season, 'willow', .8, x > 900 & 1), x, y, 12, 5); }
  // ---- the west: shophouses along the lantern street and the avenue, the inn by the crossing ----
  { const inn = TH[0]; at(inn, 540, 780, TW[0], 26); win(inn, 540, 780); T.names.push([540, 780, 'Khách điếm', 140]);
    for (const [x, y, k] of [[290, 420, 1], [540, 420, 2], [290, 560, 3], [540, 560, 1], [290, 780, 2], [290, 1010, 1], [540, 1010, 3], [290, 1170, 0], [540, 1170, 2]]) house(k, x, y);
    for (const [k, x, y] of [['barrel', 600, 800], ['crate', 610, 790], ['jar', 350, 790], ['barrel', 230, 1030], ['crate', 360, 430]]) at(prop(k, season), x, y, 8);
    for (const [k, x, y, w] of [['bowl', 800, 598, 50], ['bowl', 1200, 598, 50], ['rocks', 1200, 1090, 48], ['rocks', 812, 1090, 48], ['orchid', 740, 664], ['orchid', 1290, 1050]]) at(SC(k, season === 'winter' ? season : ''), x, y, w); // ornaments of the pack
    for (const [x, y] of [[620, 990], [620, 560]]) at(tree(season, 'sakura', .9, 1), x, y, 10, 5); }
  // north strip behind the court and both canals' heads: bamboo and pines by the wall
  for (let x = x0 + 30; x < x1 - 20; x += 64) { const y = WN + top + face + 46; if (Math.abs(x - 1000) < 330 || Math.abs(x - 425) < 50) continue; at(hash(x, 5) > .5 ? bambooClump(season) : tree(season, 'pine', .8, 1), x, y, 12, 5); }
  for (const cx of C2_CANALS) for (const y of [560, 760, 990, 1160]) for (const sd of [-1, 1]) if (Math.abs(y - 862) > 70 && hash(cx + sd, y) > .3) at(tree(season, 'willow', .74, sd < 0 ? 0 : 1), cx + sd * 50, y, 12, 5);
  // ---- the Dược Đường: a walled court, the pagoda in it, cauldrons smoking, beds of herbs, drying racks ----
  { const [ax, ay, bx, by] = C2_DAN, WW = BLD.whiteWall(100);
    for (let x = ax; x < bx - 10; x += 96) { if (Math.abs(x + 48 - 1605) < 70) continue; at(WW, x + 48, by, 96, 10); }
    for (let y = ay + 30; y <= by - 20; y += 26) for (const x of [ax + 5, bx - 5]) at(asThing(spr(10, 30, q => { q.fillStyle = '#d8d4c8'; q.fillRect(1, 6, 8, 24); q.fillStyle = rgb(SLATE[3]); q.fillRect(0, 2, 10, 5); }), 'stake', { stone: 1, p: 1 }), x, y, 10, 26);
    { const gh = pav(110, false); at(gh, 1605, by + 6); solid.push([1605 - 55, by - 34, 34, 40], [1605 + 21, by - 34, 34, 40]); }
    const pg = BLD.pagoda(season, 'city'); at(pg, 1605, 560, pg.fw, 36); win(pg, 1605, 560); T.lamps.push([1605, 440, '#ffb060', 40]); T.names.push([1605, 560, 'Chùa Vàng', pg.height + 8]);
    for (const [x, y] of [[1480, 470], [1730, 470], [1500, 640], [1710, 640]]) { at(BLD.cauldron(), x, y, 26, 8); T.glows.push([x, y - 18, '255,150,60', 18]); T.smoke.push([x, y - 30]); }
    const BED = asThing(spr(60, 22, q => { q.fillStyle = '#4a3a26'; q.fillRect(0, 2, 60, 20); q.fillStyle = '#6e5636'; q.fillRect(1, 3, 58, 18); for (let r = 0; r < 3; r++) for (let x = 4; x < 58; x += 6) { q.fillStyle = (x + r) % 4 ? '#3e8a3a' : '#62b04a'; q.fillRect(x, 6 + r * 5, 4, 3); q.fillStyle = '#8ad060'; q.fillRect(x + 1, 6 + r * 5, 1, 1); } }), 'herbbed');
    for (const [x, y] of [[1470, 720], [1540, 720], [1670, 720], [1740, 720]]) at(BED, x, y, 56, 18);
    const RACK = asThing(spr(30, 34, q => { q.fillStyle = rgb(WOOD[1]); q.fillRect(1, 4, 3, 30); q.fillRect(26, 4, 3, 30); q.fillRect(0, 4, 30, 3); q.fillRect(0, 18, 30, 2); for (let x = 4; x < 26; x += 5) { q.fillStyle = x % 2 ? '#7a8a3a' : '#a87a3a'; q.fillRect(x, 7, 3, 10); q.fillRect(x + 1, 20, 3, 8); } }), 'basketrack');
    for (const [x, y] of [[1460, 400], [1750, 400]]) at(RACK, x, y, 28, 8);
    T.seclude = { x: 1605, y: 650, n: 'Tĩnh thất Chùa Vàng' }; }
  // ---- the drill ground: a gate hall, racks of weapons, wooden men, banners ----
  { const [ax, ay, bx, by] = C2_VO, WW = BLD.whiteWall(100);
    for (let x = ax; x < bx - 10; x += 96) { if (Math.abs(x + 48 - 1470) < 60) continue; at(WW, x + 48, ay, 96, 10); }
    for (let y = ay + 40; y <= by; y += 26) at(asThing(spr(10, 30, q => { q.fillStyle = '#d8d4c8'; q.fillRect(1, 6, 8, 24); q.fillStyle = rgb(SLATE[3]); q.fillRect(0, 2, 10, 5); }), 'stake', { stone: 1, p: 1 }), bx - 5, y, 10, 26);
    const hq = pav(150, false); at(hq, 1640, ay + 4, 140, 30); win(hq, 1640, ay + 4); T.names.push([1640, ay + 4, 'Võ Trường', 120]);
    const WRACK = asThing(spr(40, 40, q => { q.fillStyle = rgb(WOOD[1]); q.fillRect(2, 8, 3, 32); q.fillRect(35, 8, 3, 32); q.fillRect(0, 8, 40, 3); q.fillRect(0, 30, 40, 3);
      for (let k = 0; k < 6; k++) { const x = 6 + k * 5; q.fillStyle = rgb(WOOD[2]); q.fillRect(x, 4, 2, 30); q.fillStyle = k % 2 ? '#c0c4cc' : '#8a8e96'; k % 3 === 0 ? q.fillRect(x - 1, 0, 4, 6) : q.fillRect(x, 0, 2, 5); } }), 'rackw');
    const DUMMY = asThing(spr(24, 44, q => { q.fillStyle = rgb(WOOD[1]); q.fillRect(10, 6, 5, 38); q.fillStyle = rgb(WOOD[3]); q.fillRect(10, 6, 2, 38); q.fillStyle = rgb(WOOD[2]); q.fillRect(2, 14, 20, 3); q.fillRect(4, 24, 16, 3); q.fillStyle = rgb(WOOD[0]); q.fillRect(9, 2, 7, 6); q.fillRect(6, 42, 13, 2); }), 'dummy');
    for (const x of [1450, 1500, 1760]) at(WRACK, x, ay + 60, 36, 8);
    for (let k = 0; k < 6; k++) at(DUMMY, 1460 + k * 56, by - 14, 8, 6);
    for (const x of [1540, 1740]) at(banner(), x, ay + 40, 6);
    // three sparring rings painted on the ground
    g.strokeStyle = 'rgba(70,64,56,.6)'; g.lineWidth = 2; for (const x of [1500, 1620, 1740]) { g.beginPath(); g.ellipse(x, 1060, 40, 22, 0, 0, 7); g.stroke(); } }
  // ---- the south-west and the strip between the canals and the court: more houses ----
  { for (const [x, y, k] of [[760, 1170, 3], [1236, 1170, 3]]) house(k, x, y);
    at(tree(season, 'sakura', .95, 0), 900, 1150, 10, 5); at(tree(season, 'sakura', .95, 1), 1100, 1150, 10, 5); }
  // outside: willows along the far bank, a boat on the moat, the two guards' posts by the bridge
  for (let x = 120; x < C2W - 100; x += 140) if (Math.abs(x - C2_GATE[0]) > 160) at(tree(season, 'willow', .8, x < C2_GATE[0] ? 0 : 1), x, C2H - 30);
  for (let y = 120; y < C2H - 80; y += 150) { at(tree(season, 'willow', .8, 1), 40, y); at(tree(season, 'willow', .8, 0), C2W - 40, y); }
  for (let x = 60; x < C2W; x += 120) at(tree(season, 'oak', .8, 1), x, OY0 - 12);
  { const bx = 1640, by = OY1 - moat / 2; g.fillStyle = rgb(WOOD[0]); g.beginPath(); g.moveTo(bx - 26, by - 4); g.lineTo(bx + 26, by - 4); g.lineTo(bx + 18, by + 6); g.lineTo(bx - 18, by + 6); g.fill();
    g.fillStyle = rgb(WOOD[2]); g.fillRect(bx - 24, by - 5, 48, 2); g.fillStyle = rgb([90, 74, 50]); g.beginPath(); g.ellipse(bx + 4, by - 8, 10, 6, 0, Math.PI, 0); g.fill(); } // a covered boat moored on the moat
  // block what stands
  for (const [x, y, w, h] of solid) mark(x | 0, y | 0, Math.ceil(w), Math.ceil(h));
  T.streams = streams; T.bridgesAt = bridges;
  return { cv, block, P, T, IN, wd };
}

// the town's folk who are scenery: guards, shoppers and porters on the avenues, pairs sparring on the drill ground,
// a boy and his grandfather by the canal, the alchemist at his cauldrons (they walk by findPath, so any route will do)
AMB.thanh = [
  // on the walls (pace: back and forth along the walkway, no paths needed up there)
  ...[[420, 1228], [1580, 1228], [700, 172], [1300, 172]].map(([x, y], k) => ({ who: 'linhgac', act: 'pace', x, y, ax: 'x', d: 150, sp: 26, ph: k * 1.7 })),
  ...[[133, 520], [133, 1000], [1867, 520], [1867, 1000]].map(([x, y], k) => ({ who: 'linhgac', act: 'pace', x, y, ax: 'y', d: 120, sp: 24, ph: k * 2.1 })),
  ...[[880, 1228], [1120, 1228], [C2W / 2 - 60, 172], [C2W / 2 + 60, 172]].map(([x, y]) => ({ who: 'linhgac', act: 'stand', fix: 1, x, y, n: null })),
  { who: 'linhgac', act: 'stand', x: 944, y: 1396, n: null }, { who: 'linhgac', act: 'stand', x: 1056, y: 1396, n: null },
  { who: 'linhgac', act: 'stand', x: 960, y: 508, n: null }, { who: 'linhgac', act: 'stand', x: 1040, y: 508, n: null },
  { who: 'linhgac', act: 'walk', pts: [[425, 300], [425, 1170]], sp: 24 }, { who: 'linhgac', act: 'walk', pts: [[200, 862], [1800, 862]], sp: 26 },
  { who: 'linhgac', act: 'walk', pts: [[1000, 1180], [1000, 700]], sp: 24 }, { who: 'linhgac', act: 'walk', pts: [[700, 640], [1380, 640], [1380, 1100], [700, 1100]], sp: 24 },
  // the monks: two at prayer in the court, two walking round the pagoda, one sweeping
  { who: 'monk', act: 'med', x: 1545, y: 612, n: null }, { who: 'monk', act: 'med', x: 1665, y: 612, n: null },
  { who: 'monk', act: 'walk', pts: [[1470, 520], [1740, 520], [1740, 680], [1470, 680]], sp: 16 }, { who: 'monk', act: 'walk', pts: [[1740, 680], [1470, 680], [1470, 520], [1740, 520]], sp: 16 },
  { who: 'monk', act: 'stand', x: 1560, y: 690, n: null },
    { who: 'disciple', act: 'train', spar: 1, x: 1484, y: 1060, n: null }, { who: 'dtden', act: 'train', spar: 1, x: 1516, y: 1060, f: -1, ph: .6, n: null },
  { who: 'disciple', act: 'train', spar: 1, x: 1604, y: 1060, n: null }, { who: 'disciple', act: 'train', spar: 1, x: 1636, y: 1060, f: -1, ph: .4, n: null },
  { who: 'dtden', act: 'train', spar: 1, x: 1724, y: 1060, n: null }, { who: 'disciple', act: 'train', spar: 1, x: 1756, y: 1060, f: -1, ph: .9, n: null },
  
  { who: 't2', act: 'walk', pts: [[1000, 1180], [1000, 1040], [880, 900], [700, 862], [460, 862], [700, 862], [880, 900], [1000, 1040]], sp: 30 },
  { who: 't4', act: 'walk', pts: [[425, 400], [425, 1150]], sp: 26 },
  { who: 't1', act: 'walk', pts: [[1120, 900], [1390, 862], [1700, 862], [1390, 862]], sp: 28 },
  { who: 't3', act: 'walk', pts: [[820, 900], [1180, 900], [1180, 820], [820, 820]], sp: 22 },
  { who: 't5', act: 'walk', pts: [[1000, 700], [1000, 1180]], sp: 32 },
  { who: 't2', act: 'walk', pts: [[230, 862], [600, 862]], sp: 24 },
  { who: 't4', act: 'walk', pts: [[1240, 1100], [1700, 1150], [1240, 1100]], sp: 24 },
  { who: 't1', act: 'sit', x: 700, y: 1020, n: null }, { who: 't3', act: 'sit', x: 1300, y: 760, n: null },
  { who: 't2', act: 'stand', x: 870, y: 950, n: null }, { who: 't4', act: 'stand', x: 1140, y: 730, n: null },
];

// boatmen on the moat (Ahn 26/12: 2-3 ông chèo thuyền trên sông quanh Thành Lương, có hiệu ứng): a sampan with a woven bamboo
// canopy, the boatman in a nón lá at the stern working a long oar; the boat bobs, the oar dips and splashes, rings spread behind.
// Each runs back and forth on a stretch of moat clear of the bridges: [x from, x to, water y, phase]
const C2_BOATS = (() => { const S = C2.y1 + C2.top + C2.face + C2.moat / 2, N = C2.y0 - C2.top - C2.face - C2.moat / 2 - 16; return [[150, 870, S, 0], [1130, 1560, S, .55], [220, 1780, N, .3]]; })();
let BOATMAN = null;
function boatSprites() {
  if (BOATMAN) return BOATMAN;
  if (!LOOK.chetho) LOOK.chetho = { ...LOOK.v1, tool: null }; // a village farmer's tunic and nón lá, no hoe
  const man = [0, 1].map(f => person('chetho', 'stand', f, 'side'));
  const spr = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); f(q); return c; };
  // the hull, facing right, 100 x 34, waterline at y 26
  const hull = spr(100, 34, q => {
    const P = (pts, c) => { q.fillStyle = c; q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.fill(); };
    P([[0, 14], [8, 19], [20, 24], [82, 24], [93, 19], [100, 12], [97, 18], [86, 30], [14, 30], [3, 20]], '#2a1c12');  // the dark belly
    P([[1, 15], [9, 20], [20, 24], [82, 24], [93, 19], [99, 13], [96, 22], [84, 27], [16, 27], [4, 21]], '#4e3520');   // the planking
    q.fillStyle = '#6e4c2c'; q.fillRect(14, 22, 72, 2); q.fillStyle = '#8c6a40'; q.fillRect(16, 22, 68, 1);            // the gunwale catching light
    for (let x = 24; x < 80; x += 11) { q.fillStyle = '#3a2716'; q.fillRect(x, 24, 1, 4); }                              // plank seams
    // the canopy: an arch of woven bamboo over the middle
    for (let x = 38; x <= 66; x++) { const u = (x - 52) / 14, top = Math.round(22 - Math.sqrt(Math.max(0, 1 - u * u)) * 15); q.fillStyle = (x - 38) % 4 === 0 ? '#7a5c30' : u < -.3 ? '#a88850' : '#c8a868'; q.fillRect(x, top, 1, 22 - top); if ((x & 1) === 0) { q.fillStyle = '#e0c88a'; q.fillRect(x, top, 1, 1); } }
    for (let y = 11; y < 22; y += 3) { q.fillStyle = '#8a6a38'; q.fillRect(39, y, 27, 1); }
    q.fillStyle = '#1a120a'; q.fillRect(62, 14, 4, 8);                                                                    // the dark mouth of the canopy
  });
  return BOATMAN = { man, hull: asThing(hull, 'sampan', { p: 4 }) };
}
function drawBoats(g, cx, cy, VW, VH) {
  const B = boatSprites(), Tn = performance.now() / 1000, dt = Math.min(.1, Tn - (drawBoats.t || Tn)); drawBoats.t = Tn;
  if (!drawBoats.st) drawBoats.st = C2_BOATS.map(([a, b, y, ph]) => ({ x: a + (b - a) * ph, d: ph < .5 ? 1 : -1, rings: [], next: 0 }));
  drawBoats.st.forEach((s, k) => {
    const [a, b, wy] = C2_BOATS[k], stroke = (Tn * .9 + k * .37) % 1, push = stroke < .45;                   // the oar's pull drives the boat
    s.x += s.d * (push ? 20 : 8) * dt; if (s.x > b) { s.x = b; s.d = -1; } if (s.x < a) { s.x = a; s.d = 1; }
    const sx = Math.round(s.x - cx), sy = Math.round(wy - cy), bob = Math.round(Math.sin(Tn * 2.1 + k) * 1.2), stern = sx - s.d * 40;
    if ((s.next -= dt) <= 0) { s.next = .45; s.rings.push({ x: s.x - s.d * 46, y: wy + 3, t: 0 }); }        // rings spread from the stern
    if (push && !s.sp) { s.sp = 1; s.rings.push({ x: s.x - s.d * 58, y: wy + 6, t: 0, splash: 1 }); } else if (!push) s.sp = 0;
    s.rings = s.rings.filter(r => (r.t += dt) < 2.4);
    if (sx < -120 || sx > VW + 120 || sy < -80 || sy > VH + 60) return;
    for (const r of s.rings) { const rx = 6 + r.t * 16, ry = 1.5 + r.t * 3.2; g.globalAlpha = (1 - r.t / 2.4) * .55; g.strokeStyle = '#e8fbff'; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(r.x - cx), Math.round(r.y - cy), rx, ry, 0, 0, 6.283); g.stroke();
      if (r.splash && r.t < .4) { g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) g.fillRect(Math.round(r.x - cx + (i - 1.5) * 3), Math.round(r.y - cy - 2 - Math.sin(r.t / .4 * Math.PI) * (4 + i % 2 * 3)), 1, 1); } }
    // the wake: two lines opening behind, the shadow under the hull
    g.globalAlpha = .35; g.fillStyle = '#e8fbff'; for (let i = 1; i < 9; i++) { const xx = stern - s.d * i * 5; g.fillRect(xx, sy + 4 - Math.round(i * .7), 3, 1); g.fillRect(xx, sy + 6 + Math.round(i * .7), 3, 1); }
    g.globalAlpha = .3; g.fillStyle = '#0a1e28'; g.fillRect(sx - 44, sy + 4, 88, 4); g.globalAlpha = 1;
    g.save(); g.translate(sx, sy + bob); if (s.d < 0) g.scale(-1, 1);
    g.drawImage(B.hull, -50, -24);
    const lean = push ? -1 : 0, ox = -24 + lean;                                                               // the boatman stands on the flat deck aft of the canopy, leaning into each pull
    const tm = MUC.on && tallSprite(LOOK.chetho, 'stand', push ? 2 : 0, 'side');
    if (tm) g.drawImage(tm, ox - TALL_FOOT[0] / TALL_K, -1 - TALL_FOOT[1] / TALL_K, tm.width / TALL_K, tm.height / TALL_K); else g.drawImage(B.man[push ? 1 : 0], ox - 18, -65);
    const hx = ox + 3, hy = -33, ang = (push ? .95 : .7) + Math.sin(stroke * 6.283) * .12, L = 52;             // the oar: from his hands down past the stern into the water
    g.strokeStyle = '#3a2614'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - Math.cos(ang) * L * .55, hy + Math.sin(ang) * L); g.stroke();
    g.strokeStyle = '#8c6a40'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy - 1); g.lineTo(hx - Math.cos(ang) * L * .55, hy - 1 + Math.sin(ang) * L * .7); g.stroke();
    g.globalAlpha = .45; g.fillStyle = '#5a9ab0'; g.fillRect(-36, 4, 72, 2); g.globalAlpha = 1;                // water lapping at the waterline
    g.restore();
  });
}
