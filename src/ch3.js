// Chapter III (KE-HOACH-CHUONG-3.md, KICH-BAN-CHUONG-3.md): two lands, Sở Quốc and Băng Nguyên, and their two instances,
// U Minh Sở Miếu and Hàn Uyên Băng Cốc. The beasts are drawn by yao.js; the maps are painted by c2Map (ch2.js).
// The night chain, daily and weekly tasks and tickets are in ch3night.js; the new pieces, tâm ma and the last tasks in ch3end.js.
'use strict';

// [code, name, frame w, h, element, cấp, floats]; the codes and names are fixed in KE-HOACH-CHUONG-3.md
const C3_BEASTS = {
  soquoc: { mob: [['sq_giao', 'Vân hải giao', 140, 104, 'thuy', 22], ['sq_phong', 'Độc vân phong', 110, 92, 'moc', 23, 8], ['sq_hon', 'Sở miếu du hồn', 110, 116, 'kim', 24, 6]], king: ['sq_v', 'Vân Hải Giao Vương', 230, 180, 'thuy', 23], elite: ['sq_t', 'Sở Cung Lão Quỷ', 220, 180, 'kim', 24] },
  tuyetvuc: { mob: [['tv_hung', 'Tuyết nguyên bạo hùng', 140, 106, 'thuy', 24], ['tv_lang', 'Băng nguyên lang', 136, 90, 'thuy', 25], ['tv_hon', 'Hàn băng oán linh', 110, 116, 'kim', 26, 6]], king: ['tv_v', 'Tuyết Mãng Vương', 230, 180, 'thuy', 25], elite: ['tv_t', 'Băng Phách Lão Tổ', 220, 184, 'thuy', 26] },
};
const C3_INSIDE = [['um_quy', 'Quỷ Sai Tuần Tra', 104, 112, 'kim', 24], ['um_amve', 'Âm Vệ Hộ Môn', 190, 180, 'kim', 24], ['um_phan', 'Phán Quan Bùa Giấy', 200, 180, 'hoa', 24, 4], ['um_boss', 'Sở Vương Chấp Niệm', 280, 260, 'kim', 24],
  ['hb_soi', 'Sói tuyết', 130, 86, 'thuy', 26], ['hb_lang', 'Phong Lang Vệ Trưởng', 200, 136, 'thuy', 26], ['hb_khoi', 'Băng Giáp Khôi Lỗi', 200, 184, 'tho', 26], ['hb_boss', 'Hàn Uyên Băng Hoàng', 300, 240, 'thuy', 26, 8]];

const C3_FIELDS = {
  soquoc: { n: 'Sở Quốc', land: 1, lv: 22, req: [4, 0], w: 2200, h: 1600, tp: 3.5, npc: [
    { who: 'nonden', x: 1250, y: 1440, n: 'Người Bí Ẩn', line: 'Muốn hóa thần thì phải lấy được hai lõi: một chấp niệm đã chết, một hàn ý còn sống.' },
    { who: 't4', x: 960, y: 900, n: 'Đan sư Vân Đan', shop: 'med', line: '' }, { who: 't2', x: 1260, y: 900, ...C2_TRADER },
    { who: 'ta1', x: 1100, y: 380, n: 'Đệ tử Vân Đan Tông', line: 'Miếu Sở Vương ở ngay sau lưng ta. Chưa Nguyên Anh Viên Mãn thì đừng vào.' }] },
  tuyetvuc: { n: 'Băng Nguyên', land: 1, lv: 24, req: [4, 0], w: 2400, h: 1500, tp: 5.5, npc: [
    { who: 'nonden', x: 1360, y: 1320, n: 'Người Bí Ẩn', line: 'Băng Hoàng đã tỉnh. Lò sưởi tắt hết thì cả băng nguyên này không còn ai sống.' },
    { who: 't4', x: 880, y: 1270, n: 'Dược sư Hàn Môn', shop: 'med', line: '' }, { who: 't2', x: 1000, y: 1290, ...C2_TRADER },
    { who: 'linhgac', x: 1200, y: 330, n: 'Vệ binh Hàn Môn', line: 'Dưới cốc lạnh cắt xương. Thắp Hỏa Linh Trụ mà sưởi, bão tới thì nấp sau vách băng.' }] },
  umieu: { n: 'U Minh Sở Miếu', from: 'soquoc', door: [1100, 190], back: [1100, 262], lv: 24, req: [4, 3], w: 1100, h: 2400, tp: 3.5, dg: 1 },
  bangcoc: { n: 'Hàn Uyên Băng Cốc', from: 'tuyetvuc', door: [1200, 190], back: [1200, 262], lv: 26, req: [4, 3], w: 1300, h: 2600, tp: 5.5, dg: 1 },
};

{ const reg = ([k, n, w, h, el, lv, fly]) => { const a = Math.round(w / 1.5), b = Math.round(h / 1.5); XB[k] = [a, b, 3, n, Math.round(a * .3), fly || 0]; XB_FULL[k] = [w, h, 13]; BEAST[k] = { w: a, h: b, sh: XB[k][4], label: b + 6, name: n, fly: fly || 0, eyes: [] }; XB_IMG[k] = document.createElement('canvas'); /* no sheet: yao.js draws them */ NH_KIND[k] = el; };
  for (const id in C3_BEASTS) { const B = C3_BEASTS[id]; [...B.mob, B.king, B.elite].forEach(reg);
    for (const [k, n, , , , lv] of B.mob) { DROPS[k] = [['tuyetnam', .05], ['huyetsam', .15]]; CX_BEAST.push([k, n, lv, C3_FIELDS[id].n, 'Linh thạch trung phẩm, tu vi']); } }
  C3_INSIDE.forEach(reg); for (const [k, n, , , , lv] of C3_INSIDE) { DROPS[k] = [['tuyetnam', .05]]; CX_BEAST.push([k, n, lv, C3_FIELDS[k[0] === 'u' ? 'umieu' : 'bangcoc'].n, 'Tu vi, linh thạch trung phẩm']); }
  for (const id in C3_FIELDS) { const F = C3_FIELDS[id], B = C3_BEASTS[id]; Object.assign(F, { ch: 3, c2: 1, hp: NH_HP(F.lv), mon: B ? B.mob.map(([k, n]) => [k, 9, n]) : [] }); }
  Object.assign(C2_FIELDS, C3_FIELDS); }
// kings leave a Tàn phiến now and then, elites always one and half the time a second: three are asked for each step of Hóa Thần
for (const [id, p] of [['soquoc', 'sq'], ['tuyetvuc', 'tv']]) { const { king, elite } = C3_BEASTS[id];
  BOSSES.push(['b_' + p, king[0], king[1], king[5], id, 0, 0, 1, [['tanphien', .25], ['tuyetnam', .3], ['tiloi3', .05]], 2],
    ['e_' + p, elite[0], elite[1], elite[5], id, 0, 0, 1, [['tanphien', 1], ['tanphien', .5], ['tuyetnam', .5], ['tp_thaihu', .12], ['huyenvu3', .1]], 3]); }

// ---------- the four maps ----------
const ICE_R = ramp('#2a5a80', '#3a78a0', '#5a9cc0', '#84c0dc', '#b4e0f0', '#e8f8ff');
const c3Ways = (q, wd, L) => { for (const P of L) q.way(wd, ...P); };
Object.assign(C2_MAPS, {
  // golden stone terraces adrift on a sea of cloud, tied by bridges, climbing to the temple door
  soquoc: { floor: ramp('#6a5228', '#8a6c34', '#a88844', '#c4a458', '#dcc078'), pave: ramp('#1e4a44', '#2e6a5e', '#46907e', '#6cb49c', '#a4dcc4'), cliff: ramp('#3a2c18', '#5a4424', '#7c6034', '#a08048', '#c4a468'), drop: 56, liq: SEA_R, sky: 'cloud', glow: '#ffe08a', wob: 7,
    ground: q => { for (const [x, y, rx, ry] of [[1100, 1450, 320, 130], [1100, 930, 420, 220], [430, 1100, 310, 200], [1770, 1100, 310, 200], [420, 560, 310, 200], [1780, 560, 310, 200], [1100, 290, 390, 170]]) q.el(x, y, rx, ry);
      c3Ways(q, 110, [[[1100, 1600], [1100, 1450], [1100, 930], [1100, 290]], [[1100, 930], [430, 1100], [420, 560], [1100, 290]], [[1100, 930], [1770, 1100], [1780, 560], [1100, 290]]]); },
    road: q => { c3Ways(q, 40, [[[1100, 1600], [1100, 930], [1100, 200]], [[1100, 930], [430, 1100], [420, 560]], [[1100, 930], [1770, 1100], [1780, 560]]]); q.el(1100, 930, 210, 110); }, ring: 1,
    props: [['jade', 760, 860, 26], ['jade', 1440, 860, 26], ['jade', 760, 1040, 26], ['jade', 1440, 1040, 26], ['jade', 930, 300, 26], ['jade', 1270, 300, 26], ['forge', 1680, 520, 50], ['forge', 1880, 620, 50], ['forge', 520, 520, 50], ['totem', 960, 220, 20], ['totem', 1240, 220, 20], ['stele', 990, 1420, 20]],
    bits: ['tree', 'c:#ffd860', 'tree', 'c:#5ad8a0'], air: ['jelly', 0], rings: [[1100, 930, 160, 84]], king: [440, 1090],
    halls: [[420, 470, 150, 0, 'Đan Phòng'], [1780, 470, 150, 0, 'Vân Đan Các']], towers: [[250, 1060], [1950, 1060]] },
  // a wide white plain walled with ice, frozen lakes in it, bones of old beasts
  tuyetvuc: { floor: ramp('#8aa0b4', '#a4bacc', '#bcd0de', '#d4e2ec', '#eef6fa'), pave: ramp('#4a6078', '#62809a', '#7c9cb4', '#9cbace', '#c4dce8'), cliff: ramp('#2c4868', '#48688a', '#6c8cac', '#98b4cc', '#cce0ee'), walls: 54, liq: ICE_R, sky: 'rock', glow: '#9ae8ff', wob: 24,
    ground: q => { for (const [x, y, rx, ry] of [[1200, 880, 1000, 500], [560, 620, 420, 270], [1860, 640, 400, 270], [420, 1130, 300, 210], [1990, 1130, 300, 210], [1200, 210, 240, 120]]) q.el(x, y, rx, ry); c3Ways(q, 190, [[[1200, 1500], [1200, 1100]], [[1200, 600], [1200, 210]]]); },
    liquid: q => { for (const [x, y, rx, ry] of [[760, 760, 200, 100], [1680, 930, 230, 110], [1500, 560, 120, 60], [640, 1190, 130, 56]]) q.el(x, y, rx, ry); },
    road: q => { c3Ways(q, 44, [[[1200, 1500], [1200, 1100], [1140, 800], [1240, 520], [1200, 200]], [[1200, 1100], [780, 960], [420, 600]], [[1200, 1100], [1620, 780], [2000, 580]]]); },
    props: [['titan', 1760, 420, 200, 36], ['ribs', 600, 1060, 70], ['ribs', 1880, 760, 70], ['ribs', 960, 470, 70], ['skull', 660, 1090, 40], ['skull', 1940, 790, 40], ['skull', 1020, 500, 40], ['sword', 420, 820, 40], ['sword', 1500, 1180, 40], ['stele', 1090, 250, 20], ['stele', 1310, 250, 20]],
    bits: ['tree', 'c:#9ae8ff', 'c:#d8f4ff', 'bones'], king: [470, 900], halls: [[860, 1160, 120, 0, 'Hàn Môn Trại']] },
  // underground: a lantern corridor, a hall of tablets, an eight-sided throne hall
  umieu: { floor: ramp('#1a1418', '#271e24', '#342a30', '#44363c', '#56444a'), pave: ramp('#2a0c10', '#44141a', '#5e2024', '#7a3030', '#9a4a40'), cliff: ramp('#08060a', '#141016', '#221a22', '#342830', '#4a3a42'), walls: 66, liq: LAVA_R, sky: 'rock', dark: 1, glow: '#ff4a5a', wob: 2,
    ground: q => { q.box(390, 1660, 710, 2400); q.box(480, 1520, 620, 1680); q.box(170, 1010, 930, 1540); q.box(480, 870, 620, 1030);
      for (let y = 100; y < 900; y += 6) { const half = Math.min(420, 590 - Math.abs(y - 500)); q.box(550 - half, y, 550 + half, y + 7); } },
    road: q => { q.way(60, [550, 2400], [550, 1500], [550, 1000], [550, 520]); q.el(550, 500, 190, 110); },
    props: [['totem', 250, 1080, 20], ['totem', 850, 1080, 20], ['skull', 230, 1480, 40], ['skull', 870, 1480, 40], ['totem', 380, 220, 20], ['totem', 720, 220, 20], ['skull', 300, 760, 40], ['skull', 800, 760, 40]],
    bits: ['bones', 'c:#ff4a5a', 'bones'], rings: [[550, 500, 210, 120]], king: [550, 420] },
  // a winding cleft of blue ice that opens onto a round abyss
  bangcoc: { floor: ramp('#24405c', '#345878', '#487494', '#6292ae', '#88b4cc'), pave: ramp('#3a6a8c', '#5088a8', '#6cacc8', '#98d0e4', '#d0f0fa'), cliff: ramp('#081424', '#10243c', '#1c3a58', '#2c567a', '#4a7c9c'), walls: 72, liq: ICE_R, sky: 'rock', glow: '#6ae8ff', wob: 10,
    ground: q => { q.way(240, [650, 2700], [650, 2360], [380, 2120], [350, 1860], [380, 1720], [900, 1560], [920, 1300], [900, 1160], [430, 1000], [430, 780], [640, 640]); q.el(650, 430, 450, 320); },
    road: q => { q.way(40, [650, 2600], [650, 2360], [380, 2120], [350, 1860], [380, 1720], [900, 1560], [920, 1300], [900, 1160], [430, 1000], [430, 780], [650, 560]); },
    props: [['ribs', 500, 2340, 70], ['sword', 920, 1420, 40], ['skull', 340, 940, 40], ['ribs', 860, 520, 70]],
    bits: ['c:#6ae8ff', 'c:#c8f4ff', 'bones'], rings: [[650, 400, 200, 110]], king: [650, 300] },
});

// ---------- the things that can be used, drawn in ink colours ----------
const c3Ink = (g, w = 2) => { g.lineWidth = w; g.strokeStyle = '#140e0c'; g.stroke(); };
const c3Glow = (g, x, y, r, col) => { const h = g.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, col); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const c3Box = (g, x, y, w, h, col) => { g.beginPath(); g.rect(x, y, w, h); g.fillStyle = col; g.fill(); c3Ink(g); };
const c3Flame = (g, x, y, t, s = 1, col = '#ff8a2a') => { c3Glow(g, x, y - 6 * s, 26 * s, 'rgba(255,170,70,.55)'); for (const [k, c] of [[1, col], [.55, '#ffe490']]) { const f = Math.sin(t * 11 + x) * 2 * s; g.beginPath(); g.moveTo(x - 6 * s * k, y); g.quadraticCurveTo(x - 7 * s * k, y - 9 * s * k, x + f, y - 19 * s * k); g.quadraticCurveTo(x + 7 * s * k, y - 9 * s * k, x + 6 * s * k, y); g.closePath(); g.fillStyle = c; g.fill(); } };
const C3_DRAW = {
  tablet: (o, g, x, y) => { c3Box(g, x - 15, y - 8, 30, 8, '#4a3a30'); g.beginPath(); g.moveTo(x - 11, y - 8); g.lineTo(x - 11, y - 38); g.quadraticCurveTo(x, y - 50, x + 11, y - 38); g.lineTo(x + 11, y - 8); g.closePath(); g.fillStyle = o.on() ? '#c8b070' : '#8a8478'; g.fill(); c3Ink(g);
    g.fillStyle = o.on() ? '#a8140c' : '#241c18'; g.font = '700 13px "Noto Serif",serif'; g.textAlign = 'center'; g.fillText(o.mark, x, y - 24); },
  stove: (o, g, x, y, t) => { c3Box(g, x - 16, y - 12, 32, 12, '#5a4a42'); c3Box(g, x - 20, y - 20, 40, 8, '#7a665a'); if (o.on()) c3Flame(g, x, y - 20, t, 1.3); else c3Box(g, x - 8, y - 24, 16, 4, '#241a16'); },
  incense: (o, g, x, y, t) => { c3Box(g, x - 13, y - 16, 26, 14, '#8a6a2a'); c3Box(g, x - 16, y - 20, 32, 5, '#c8a048'); for (const d of [-6, 0, 6]) { c3Box(g, x + d - 1, y - 34, 2, 14, '#b84a30'); if (o.on()) { g.strokeStyle = 'rgba(220,214,200,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + d, y - 34); g.bezierCurveTo(x + d + 8 * Math.sin(t * 2 + d), y - 46, x + d - 8, y - 56, x + d + 6 * Math.sin(t + d), y - 70); g.stroke(); } } },
  lantern: (o, g, x, y) => { const col = { xanh: '#4ae07a', vang: '#ffd040', do: '#ff3a2a' }[o.light()]; c3Box(g, x - 2, y - 40, 4, 40, '#2a1c16'); c3Glow(g, x, y - 48, 26, col + '88'); g.beginPath(); g.ellipse(x, y - 48, 8, 11, 0, 0, 7); g.fillStyle = col; g.fill(); c3Ink(g); c3Box(g, x - 5, y - 62, 10, 4, '#2a1c16'); },
  seal: (o, g, x, y, t) => { const on = o.on(); if (o.need()) { g.strokeStyle = on ? '#ffd860' : 'rgba(255,90,90,.9)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 26 + Math.sin(t * 5) * 3, 11, 0, 0, 7); g.stroke(); }
    c3Box(g, x - 8, y - 46, 16, 46, on ? '#d8a838' : '#3a2c38'); c3Box(g, x - 5, y - 38, 10, 22, on ? '#fff0b0' : '#e8d8a8'); c3Box(g, x - 1, y - 35, 2, 16, '#a8140c'); if (on) c3Glow(g, x, y - 44, 34, 'rgba(255,220,110,.6)'); },
  fire: (o, g, x, y, t) => { c3Box(g, x - 9, y - 34, 18, 34, '#4a3434'); c3Box(g, x - 13, y - 40, 26, 7, '#7a5048'); if (o.on()) { c3Glow(g, x, y - 6, 80, 'rgba(255,150,60,.2)'); c3Flame(g, x, y - 40, t, 1.4); } },
  icewall: (o, g, x, y) => { for (const [d, h] of [[-36, 34], [-18, 52], [2, 44], [22, 56], [38, 30]]) { g.beginPath(); g.moveTo(x + d - 14, y); g.lineTo(x + d - 6, y - h); g.lineTo(x + d + 4, y - h + 9); g.lineTo(x + d + 13, y); g.closePath(); g.fillStyle = '#a8dcf0'; g.fill(); c3Ink(g); g.beginPath(); g.moveTo(x + d - 6, y - h + 4); g.lineTo(x + d - 8, y - 6); g.strokeStyle = '#f0fcff'; g.lineWidth = 2; g.stroke(); } },
  ward: (o, g, x, y, t) => { if (!o.on()) return; c3Glow(g, x, y - 20, 22, o.col + '66'); g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x - 4, y - 34); g.lineTo(x, y - 42); g.lineTo(x + 4, y - 34); g.lineTo(x + 5, y); g.closePath(); g.fillStyle = o.col; g.fill(); c3Ink(g); c3Box(g, x - 10, y - 26 + Math.sin(t * 3 + x) * 2, 20, 6, '#f0d870'); },
};
const c3Thing = (x, y, kind, more) => ({ x, y, draw(g, X, Y) { C3_DRAW[kind](this, g, X, Y, performance.now() / 1000); }, ...more });

// a run of the ground that can be shut and opened again: what stood there is kept
function c3Wall(M, x0, x1, y, shut = true) {
  const bw = M.w >> 2, cells = [];
  for (let yy = y - 8; yy <= y + 8; yy += 4) for (let x = x0; x <= x1; x += 4) { const i = (yy >> 2) * bw + (x >> 2); cells.push([i, M.block[i]]); }
  const wall = { shut: false, set(v) { this.shut = v; for (const [i, was] of cells) M.block[i] = v ? 1 : was; } };
  if (shut) wall.set(true); return wall;
}
const c3Gate = (M, x0, x1, y, col) => { const wall = c3Wall(M, x0, x1, y); for (let x = x0 + 12; x < x1; x += 24) M.c3.push(c3Thing(x, y, 'ward', { col, on: () => wall.shut })); return wall; };

// ---------- what each map holds once it is painted ----------
const C3_BIA = [['Thiên', '"Trời không nhận kẻ sống mãi."'], ['Địa', '"Đất giữ xương, không giữ được hận."'], ['Vân', '"Mây che miếu cũ, vương chưa chịu đi."']];
const C3_HINT = 'Trên lư khắc: "Trời che trước, đất chở sau, người đứng giữa hai bên mà đến cuối."';
const C3_STELES = [[820, 930], [1870, 640], [330, 1140]], C3_STOVES = [[420, 600], [1990, 560], [380, 1140], [2030, 1150]];
const c3Count = v => { let n = 0; for (; v; v >>= 1) n += v & 1; return n; };
function c3Build(id, M, E) {
  const F = C3_FIELDS[id]; M.c3 = [];
  const mon = (k, x, y, lv = F.lv, hp = NH_HP(lv)) => { const o = E.MON(k, x, y, BEAST[k].name); o.lv = lv; o.max = hp; M.mon.push(o); return o; };
  const chief = (key, k, x, y, hp, title, drops) => { const o = E.BOSS_MON([key, k, BEAST[k].name, F.lv, id, x, y, 1, kiepRow(drops, true, F.lv), 3]); o.max = hp; Object.assign(o.boss, { title, once: 1, back: 1e9 }); M.mon.push(o); return o; };
  const A = () => C3.api, S = () => C3.api.S;
  if (id === 'soquoc' || id === 'tuyetvuc') { for (const o of M.mon) if (!o.boss) { const m = C3_BEASTS[id].mob.find(m => m[0] === o.k); o.lv = m[5]; o.max = NH_HP(o.lv); } }
  if (id === 'soquoc') C3_STELES.forEach(([x, y], i) => { M.T.names.push([x, y, 'Bia cổ', 58]); M.c3.push(c3Thing(x, y, 'tablet', { mark: ['一', '二', '三'][i], on: () => !!(S().c3bia >> i & 1), act: () => c3Calm(i) ? 'F  Trấn bia' : 'F  Đọc bia cổ', go: () => { if (c3Calm(i)) return C3.tran(i, M, x, y); S().c3bia |= 1 << i; A().toast(`Bia ${C3_BIA[i][0]}: ${C3_BIA[i][1]}`); A().save(); } })); });
  if (id === 'tuyetvuc') C3_STOVES.forEach(([x, y], i) => { M.T.names.push([x, y, 'Lò sưởi', 52]); M.c3.push(c3Thing(x, y, 'stove', { on: () => !!(S().c3lo >> i & 1), act: () => S().c3lo >> i & 1 ? null : 'F  Thắp lò sưởi', go: () => { S().c3lo |= 1 << i; A().toast(`Lò sưởi cháy lại (${c3Count(S().c3lo)}/4).`); A().save(); } })); });
  if (F.dg) { M.T.herbs.length = 0; M.dg = { id, t: 0, bar: 0, phase: 1, marks: [], next: 6, done: 0 };
    const t = id === 'umieu' ? 'vesomieu' : 'vebangcoc'; if ((S().c3day || {})[id] === c3Day() && S().items[t] > 0) { if (!--S().items[t]) delete S().items[t]; A().toast('Dùng một vé: vào thêm một lượt.'); A().save(); } } // a weekly ticket
  if (id === 'umieu') c3Temple(M, mon, chief);
  if (id === 'bangcoc') c3Gorge(M, mon, chief);
}
function c3Temple(M, mon, chief) {
  const D = M.dg, A = () => C3.api;
  for (const [x, y] of [[470, 2150], [630, 2060], [470, 1960], [630, 1880], [330, 1440], [770, 1440], [320, 1100], [780, 1100]]) mon('um_quy', x, y);
  D.guard = chief('um_g', 'um_amve', 550, 1740, 280000, 'Tinh Anh', [['tanphien', .5]]);
  D.judge = chief('um_j', 'um_phan', 550, 1120, 280000, 'Tinh Anh', [['tanphien', .5]]);
  D.boss = chief('um_b', 'um_boss', 550, 400, 1700000, 'Boss phụ bản', [['loihon', 1], ['tanphien', 1], ['tuyetnam', 1]]);
  D.g1 = c3Gate(M, 480, 620, 1600, '#c83a3a'); D.g2 = c3Gate(M, 480, 620, 950, '#c83a3a');
  D.light = () => { const c = D.t % 7.5; return c < 4 ? 'xanh' : c < 5 ? 'vang' : 'do'; };
  for (let y = 1760; y <= 2260; y += 125) for (const x of [412, 688]) M.c3.push(c3Thing(x, y, 'lantern', { light: D.light }));
  // the three tablets: Thiên on the left, Địa on the right, Nhân in the middle, read in that order
  D.read = []; const ORDER = ['Thiên', 'Địa', 'Nhân'];
  for (const [name, mark, x, y] of [['Thiên', '天', 330, 1260], ['Nhân', '人', 550, 1250], ['Địa', '地', 770, 1260]]) { M.T.names.push([x, y, 'Bia ' + name, 58]);
    M.c3.push(c3Thing(x, y, 'tablet', { mark, on: () => D.read.includes(name), act: () => D.read.includes(name) ? null : 'F  Đọc bia ' + name,
      go: () => { if (ORDER[D.read.length] === name) { D.read.push(name); A().toast(`Bia ${name} sáng lên (${D.read.length}/3).`); } else { D.read = []; D.bar += 25; A().toast('Sai thứ tự. Các bia tắt hết, Chấp Niệm dâng lên.'); } } })); }
  M.T.names.push([550, 1420, 'Lư hương', 44]);
  M.c3.push(c3Thing(550, 1420, 'incense', { on: () => D.lit, act: () => D.lit ? null : D.read.length === 3 ? 'F  Thắp hương' : 'F  Xem lư hương', go: () => { if (D.read.length < 3) return A().toast(C3_HINT); D.lit = 1; A().toast(D.judge.dead ? 'Hương cháy. Cửa chính điện mở.' : 'Hương cháy. Còn phải hạ Phán Quan.'); } }));
  D.seals = [[260, 500], [840, 500], [550, 200], [550, 760]].map(([x, y]) => { const s = c3Thing(x, y, 'seal', { lit: 0, on: () => s.lit, need: () => D.boss.ward, act: () => D.boss.ward && !s.lit ? 'F  Thắp trụ phong ấn' : null, go: () => { s.lit = 1; D.bar = Math.max(0, D.bar - 15); } }); M.c3.push(s); return s; });
}
function c3Gorge(M, mon, chief) {
  const D = M.dg, A = () => C3.api;
  for (const [x, y] of [[560, 2290], [430, 2160], [400, 1680], [640, 1620], [900, 1480], [760, 1080], [520, 1000], [430, 840]]) mon('hb_soi', x, y);
  D.guard = chief('hb_g', 'hb_lang', 350, 1930, 310000, 'Tinh Anh', [['tanphien', .5]]);
  D.judge = chief('hb_j', 'hb_khoi', 920, 1380, 310000, 'Tinh Anh', [['tanphien', .5]]);
  D.boss = chief('hb_b', 'hb_boss', 650, 270, 3100000, 'Boss phụ bản', [['loibang', 1], ['tanphien', 1], ['tuyetnam', 1]]);
  D.g1 = c3Gate(M, 180, 530, 1840, '#5ac0f0'); D.g2 = c3Gate(M, 740, 1100, 1300, '#5ac0f0');
  D.fires = [[590, 2380], [300, 2060], [620, 1630], [950, 1200], [440, 880], [340, 440], [960, 440], [480, 640], [820, 640]].map(([x, y]) => { const f = c3Thing(x, y, 'fire', { left: 0, on: () => f.left > 0, act: () => f.left > 5 ? null : 'F  Thắp Hỏa Linh Trụ', go: () => { f.left = 25; A().toast('Hỏa Linh Trụ bùng cháy 25 giây.'); } }); M.c3.push(f); return f; });
  D.walls = [[500, 370], [800, 370], [650, 540], [430, 2010], [860, 1460], [470, 920]].map(([x, y]) => { c3Wall(M, x - 36, x + 36, y - 8); M.c3.push(c3Thing(x, y, 'icewall')); return [x, y]; });
}

// ---------- playing them ----------
const c3Now = () => Date.now() + (window.c3Skew || 0) + 7 * 3600e3; // Việt Nam's time, by the server's clock once signed in (ch3night.js)
const c3Day = () => new Date(c3Now()).toISOString().slice(0, 10);
const c3Calm = i => { const q = C3.api.Q(); return !!q && q.id === 'c3_an2' && C3.api.qActive() && !(C3.api.S.c3tran >> i & 1); };
const C3_BITS = { bia: 'c3bia', lo: 'c3lo', tran: 'c3tran' };
const c3Bite = w => (lvPow(w.lv) * 4 + 2) * (w.boss.bite || BOSS_TIER[w.boss.tier][2]);
// the Người Bí Ẩn's tasks: he stands only in Sở Quốc and Băng Nguyên, so from anywhere else the way there; a core, the way to its instance once the night chain opens it
const C3_CORE = { loihon: ['soquoc', 'umieu'], loibang: ['tuyetvuc', 'bangcoc'], tnso: ['soquoc'], tnbang: ['tuyetvuc'] };
function c3Stranger2(q, S, W, fieldId, wayTo) {
  const A = C3.api, col = q.goal.collect, lands = ['soquoc', 'tuyetvuc'];
  if (!A.qActive() || (col ? Object.entries(col).every(([k, n]) => (S.items[k] | 0) >= n) : (S.qc | 0) >= q.goal.n)) return lands.includes(fieldId) ? undefined : wayTo(q.id === 'c3_bc' || q.id === 'c3_an3' ? 'tuyetvuc' : 'soquoc'); // to him, to take or hand in
  const k = col && Object.keys(col).find(k => !(S.items[k] > 0) && C3_CORE[k]); if (!k) return;
  const [land, dg] = C3_CORE[k];
  if (dg && fieldId === dg) { const B = W.dg && W.dg.boss; return B && !B.dead ? [B.x, B.y] : null; } // inside: its master, not the way out
  if (dg && !C3.nightRefuse(dg, S)) return wayTo(dg);
  return fieldId === land ? null : wayTo(land); // the night chain (its own note shows the steps) or the elite that holds the remnant
}
const C3 = { api: null,
  // a map of this chapter gets its tablets, stoves, gates and bosses once it is painted
  built: (id, M) => { if (C3_FIELDS[id]) c3Build(id, M, C3.api); return M; },
  // where the main quest points: a tablet or a stove still cold, or the way to its land; undefined leaves it to the game
  target(q, S, W, fieldId, wayTo) {
    if (q.from === 'Người Bí Ẩn') { const t = c3Stranger2(q, S, W, fieldId, wayTo); if (t !== undefined) return t; }
    const ev = q.goal.ev; if (ev === 'banga') return (S.qc | 0) >= 1 ? undefined : fieldId === 'tuyetvuc' ? [1360, 1320] : wayTo('tuyetvuc');
    if (!C3_BITS[ev] || (ev === 'tran' && (S.qc | 0) >= q.goal.n)) return;
    const land = ev === 'lo' ? 'tuyetvuc' : 'soquoc', got = S[C3_BITS[ev]] | 0;
    return fieldId === land ? (ev === 'lo' ? C3_STOVES : C3_STELES).find((p, i) => !(got >> i & 1)) || null : wayTo(land);
  },
  // why an instance stays shut today, or nothing
  refuse(id, S) {
    if (!(C3_FIELDS[id] && C3_FIELDS[id].dg)) return null; const shut = C3.nightRefuse(id, S); if (shut) return shut;
    return (S.c3day || {})[id] === c3Day() && !(S.items[id === 'umieu' ? 'vesomieu' : 'vebangcoc'] > 0) ? `Hôm nay bạn đã hạ boss ở ${C3_FIELDS[id].n}. Mai quay lại, hoặc dùng vé tuần.` : null;
  },
  inside: id => !!(C3_FIELDS[id] && C3_FIELDS[id].dg),
  // the thing within reach that F would use
  act(M, hero) { for (const o of M.c3 || []) if (o.act && Math.hypot(o.x - hero.x, o.y - hero.y) < 44) { const t = o.act(); if (t) return { x: o.x, y: o.y - 72, t, go: o.go }; } return null; },
  mark(x, y, r, wait, dmg) { C3.api.W.dg.marks.push({ x, y, r, t: wait, dmg }); C3.api.sheet('telegraphs-aoe-circle-warn', x, y, { s: r / 46 }); },
  step(dt) {
    const A = C3.api, M = A.W, S = A.S, hero = A.hero; if (!S) return c3Hud(null);
    const q = A.Q(); if (q && A.qActive() && C3_BITS[q.goal.ev]) { const n = c3Count(S[C3_BITS[q.goal.ev]] | 0); if (n !== S.qc) { S.qc = n; A.updQuest(); A.save(); } }
    C3.frame(dt);
    const D = M.dg; if (!D) return c3Hud(null);
    if (D.run) { c3Hud(null); return D.run(dt); } // a later chapter's instance (ch4.js)
    if ((D.t += dt) > 1800) { A.toast('Hết 30 phút, trận pháp đẩy bạn ra ngoài.'); return A.leave(); }
    for (const w of M.mon) if (w.dead > 0 && w.dead < 1e8) w.dead = 1e9; // nothing comes back during a run
    for (const w of M.mon) if (!w.dead && w.boss && !w.aggro && Math.hypot(w.x - hero.x, w.y - hero.y) < 130) w.provoked = 1;
    if (D.g1.shut && D.guard.dead) { D.g1.set(false); A.toast('Cấm chế thứ nhất đã tan.'); }
    if (D.id === 'umieu') c3TempleStep(dt, A, M, D, hero); else c3GorgeStep(dt, A, M, D, hero);
    for (const m of D.marks) if ((m.t -= dt) <= 0) { A.sheet(D.id === 'umieu' ? 'nature-earth-spike' : 'ice-frost-nova', m.x, m.y, { s: m.r / 46 }); if (!hero.fly && Math.hypot(hero.x - m.x, (hero.y - m.y) / .6) < m.r) A.hit(Math.round(m.dmg)); }
    D.marks = D.marks.filter(m => m.t > 0);
    const B = D.boss; if (B.dead && !D.done) { D.done = 1; B.ward = false; (S.c3day || (S.c3day = {}))[D.id] = c3Day(); A.banner('Phụ bản hoàn thành'); A.toast('Ra cửa ở đầu phụ bản để về.'); C3.nightDungeon(D.id); A.save(); }
    c3Hud(D);
  },
};
const c3Summon = (M, k, x, y, n) => { const F = C3_FIELDS[M.field]; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .6, X = x + Math.cos(a) * 90, Y = y + Math.sin(a) * 60, on = !M.block[(Y >> 2) * (M.w >> 2) + (X >> 2)], o = C3.api.MON(k, Math.round(on ? X : x), Math.round(on ? Y : y), BEAST[k].name); o.lv = F.lv; o.max = NH_HP(F.lv); o.aggro = 1; M.mon.push(o); } };
function c3TempleStep(dt, A, M, D, hero) {
  const B = D.boss, moved = D.px !== undefined && Math.hypot(hero.x - D.px, hero.y - D.py) > .3; D.px = hero.x; D.py = hero.y;
  if (D.g2.shut && D.lit && D.judge.dead) { D.g2.set(false); A.toast('Cửa chính điện đã mở.'); }
  if (hero.y > 1600 && D.light() === 'do' && moved) D.bar += 30 * dt; else if (B.aggro && !B.dead) D.bar += 1.4 * dt; else D.bar = Math.max(0, D.bar - 2 * dt);
  if (D.bar >= 100) { D.bar = 40; A.banner('Chấp niệm phản phệ', '#ff6a6a'); A.hit(Math.round(A.hpMax() * .35)); }
  if (B.dead) return;
  if (B.ward) B.hp = D.wardHp; // while the armour stands, no blow, burn or bleed gets through
  // the two seals of armour, at two thirds and at one third
  if (!B.ward && ((D.phase === 1 && B.hp <= .66) || (D.phase === 2 && B.hp <= .33))) { D.phase++; B.ward = true; D.wardHp = B.hp; for (const s of D.seals) s.lit = 0; c3Summon(M, 'um_quy', B.x, B.y, 2); A.banner('Giáp chấp niệm', '#ff9a7a'); A.toast('Sở Vương không mất máu. Thắp đủ 4 trụ phong ấn để phá giáp.'); }
  if (B.ward && D.seals.every(s => s.lit)) { B.ward = false; B.daze = 5; for (const s of D.seals) s.lit = 0; A.banner('Phá giáp!', '#ffd860'); if (D.phase === 3) { B.boss.bite = BOSS_TIER[3][2] * 1.3; A.toast('Sở Vương nổi giận.'); } }
  if (B.aggro && (D.next -= dt) <= 0) { D.next = D.phase === 3 ? 3.5 : 7; C3.mark(hero.x, hero.y, D.phase === 3 ? 66 : 56, 1.1, c3Bite(B) * 1.8); }
}
function c3GorgeStep(dt, A, M, D, hero) {
  const B = D.boss; if (D.g2.shut && D.judge.dead) { D.g2.set(false); A.toast('Cấm chế thứ hai đã tan.'); }
  for (const f of D.fires) if (f.left > 0) f.left -= dt;
  // the blizzard: twelve seconds of each period, from the north; right behind a wall of ice it cannot reach
  const per = D.phase >= 2 ? 40 : 60, at = D.t % per, was = D.storm; D.storm = at > per - 12;
  if (at > per - 15 && !D.storm && D.warned !== (D.t / per | 0)) { D.warned = D.t / per | 0; A.toast('Bão tuyết sắp tới. Nấp phía nam một vách băng.'); }
  if (D.storm && !was) A.banner('Bão tuyết', '#bfe8ff');
  const hid = D.walls.some(([x, y]) => Math.abs(hero.x - x) < 52 && hero.y > y && hero.y < y + 56), warm = D.fires.some(f => f.left > 0 && Math.hypot(f.x - hero.x, f.y - hero.y) < 95);
  if (D.storm && !hid) { const y = hero.y + 46 * dt; if (A.walkable(hero.x | 0, y | 0)) hero.y = y; }
  D.bar = Math.max(0, Math.min(100, D.bar + (warm ? -18 : (D.storm && !hid ? 7 : 2) * (A.S.items.ankytro > 0 ? 2 / 3 : 1)) * dt));
  if (D.bar >= 100 && (D.bite = (D.bite || 0) + dt) > 1) { D.bite = 0; A.hit(Math.round(A.hpMax() * .06)); }
  if (B.dead) return;
  if (D.phase === 1 && B.hp <= .66) { D.phase = 2; c3Summon(M, 'hb_soi', B.x, B.y + 80, 4); A.banner('Băng Hoàng gọi bầy', '#9ae8ff'); }
  if (D.phase === 2 && B.hp <= .33) { D.phase = 3; c3Summon(M, 'hb_soi', B.x, B.y + 80, 3); A.banner('Vạn băng châm', '#9ae8ff'); }
  if (B.aggro && (D.next -= dt) <= 0) { D.next = D.phase === 3 ? 2.5 : 7; C3.mark(hero.x, hero.y, 52, 1, c3Bite(B) * 1.6);
    if (D.phase === 3) for (let i = 0; i < 2; i++) C3.mark(hero.x + (Math.random() - .5) * 220, hero.y + (Math.random() - .5) * 140, 44, 1.2, c3Bite(B) * 1.4); }
}

// the strip at the top of an instance: time left, the rising bar, and what the room is doing
let c3El = null;
function c3Hud(D) {
  if (!D) { if (c3El) c3El.hidden = true; return; }
  if (!c3El) { c3El = document.createElement('div'); c3El.style.cssText = 'position:absolute;left:50%;top:96px;transform:translateX(-50%);width:230px;padding:5px 10px;background:rgba(20,14,8,.84);border:1px solid #c8a060;color:#fff3d6;font:600 12px "Be Vietnam Pro",system-ui;text-align:center;pointer-events:none;z-index:4';
    c3El.innerHTML = '<div></div><div style="height:6px;margin:3px 0;background:#3a2c20"><i style="display:block;height:6px"></i></div><div></div>'; document.getElementById('frame').append(c3El); }
  const temple = D.id === 'umieu', left = Math.max(0, 1800 - D.t | 0), [top, mid, low] = c3El.children, bar = mid.firstChild;
  const a = `${temple ? 'Chấp Niệm' : 'Hàn Ý'} ${D.bar | 0}/100 · còn ${left / 60 | 0}:${String(left % 60).padStart(2, '0')}`;
  const b = D.done ? 'Đã hạ boss' : temple ? (D.boss.ward ? `Phong ấn ${D.seals.filter(s => s.lit).length}/4` : D.g1.shut && C3.api.hero.y > 1600 ? `Đèn ${({ xanh: 'XANH: đi được', vang: 'VÀNG: sắp đỏ', do: 'ĐỎ: đứng yên' })[D.light()]}` : 'Tiến vào chính điện') : D.storm ? 'Bão tuyết!' : 'Sưởi ở Hỏa Linh Trụ';
  c3El.hidden = false; if (top.textContent !== a) top.textContent = a; if (low.textContent !== b) low.textContent = b; bar.style.width = D.bar + '%'; bar.style.background = temple ? '#d84050' : '#5ac0f0';
}
// snow over the north, thick and driven when the blizzard blows
function c3Sky(p, hex, cx, cy, VW, VH, t, M) {
  if (M.field !== 'tuyetvuc' && M.field !== 'bangcoc') return;
  const storm = M.dg && M.dg.storm, n = storm ? 260 : 80, sp = storm ? 340 : 34, col = hex('#ffffff');
  for (let i = 0; i < n; i++) { const x = cx + ((i * 137.5 + Math.sin(t + i) * 14 - (storm ? t * 90 : 0)) % VW + VW) % VW, y = cy + (i * 71.3 + t * sp * (1 + i % 3 * .25)) % VH; p.dot(x, y, col, .75); if (storm) p.line(x, y, x + 3, y - 12, col, .45); }
}

// ---------- the main quest, after chapter II's last (always added at the end: a save holds its place in this list by number) ----------
const C3_Q = (id, title, text, goal, more) => ({ id: 'c3_' + id, from: null, to: null, title, text, goal, pay: { stone2: 150 }, ...more });
QUESTS.push(
  C3_Q('sq', 'Biển mây Sở Quốc', 'Bấm M hai lần, qua Sở Quốc phía đông bắc, diệt 8 Vân hải giao trên các thềm đá.', { kill: 'sq_giao', n: 8 }),
  C3_Q('bia', 'Ba bia đá cổ', 'Ba tấm bia ở Sở Quốc ghi chuyện Sở Vương. Đứng cạnh từng bia, bấm F.', { ev: 'bia', n: 3 }),
  C3_Q('tv', 'Băng nguyên phía nam', 'Qua Băng Nguyên, diệt 8 Băng nguyên lang.', { kill: 'tv_lang', n: 8 }),
  C3_Q('lo', 'Bốn lò sưởi', 'Bốn lò sưởi ở Băng Nguyên đã tắt. Thắp lại cả bốn (F).', { ev: 'lo', n: 4 }),
  C3_Q('um', 'Lõi Hồn Sở Miếu', 'Tu tới Nguyên Anh Viên Mãn, làm xong chuỗi đêm Sở Quốc (ở Sở Quốc từ 21:00 tới 03:00), rồi vào U Minh Sở Miếu hạ Sở Vương, mang Lõi Hồn về.', { collect: { loihon: 1 } }, { from: 'Người Bí Ẩn', to: 'Người Bí Ẩn', take: true, end: 'Người Bí Ẩn: "Chấp niệm đã tan. Còn hàn ý ở phía nam."' }),
  C3_Q('bc', 'Lõi Băng Hoàng', 'Làm xong chuỗi đêm Băng Nguyên, vào Hàn Uyên Băng Cốc ở phía bắc, hạ Hàn Uyên Băng Hoàng, mang lõi về cho Người Bí Ẩn.', { collect: { loibang: 1 } }, { from: 'Người Bí Ẩn', to: 'Người Bí Ẩn', take: true, pay: { items: { hoathan3: 1 } }, end: 'Người Bí Ẩn: "Đủ hai lõi. Hóa Thần Lệnh này là của ngươi."' }),
  C3_Q('ht', 'Hóa Thần', 'Đầy tu vi Nguyên Anh Viên Mãn, đủ 3 Tàn phiến (Tinh Anh, Quái Vương hai vùng) và linh thạch trung phẩm thì bấm B độ kiếp (12 đạo lôi).', { realm: [5, 0] }, { ground: 'soquoc' }), // ground: where G hunts while the bar fills (Tàn phiến drop there)
  C3_Q('hk', 'Hóa Thần Hậu Kỳ', 'Săn hai vùng và đi phụ bản mỗi ngày, tu tới Hóa Thần Hậu Kỳ. Mỗi bước cần 3 Tàn phiến.', { realm: [5, 2] }, { ground: 'tuyetvuc' }));
