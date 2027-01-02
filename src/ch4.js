// Chapter IV (KE-HOACH-CHUONG-4.md): Xích Tước, Anh Biến. Two lands (Xích Tước Quốc, Núi Xích Tước), the arenas of three sects
// that pay Vật phẩm tiên môn, two instances (Xích Tước Mộ, Thiên Lôi Điện), their pieces and the chapter's main quests.
// Ahn has written no scenario for it: every name, number and way a fight goes here is Claude's choice, listed in GHI-CHU-CAP-NHAT.md.
// It hangs on chapter III's hooks (C3.built, step, loot ...), so it loads after ch3night.js.
'use strict';

// [code, name, frame w, h, element, cấp, floats]. ck_nguu, mo_buc and ld_lang wear the paintings of bull, bat and frost (tranh.js)
const C4_BEASTS = {
  chutuocquoc: { mob: [['ck_nguu', 'Địa hồn ngưu', 150, 120, 'tho', 27], ['ck_lang', 'Hỏa vân lang', 140, 96, 'hoa', 27], ['ck_xa', 'Xích diễm xà', 140, 104, 'hoa', 28]],
    king: ['ck_v', 'Liệt Hỏa Hổ Vương', 220, 170, 'hoa', 28], elite: ['ck_t', 'Xích Tước Tán Nhân', 220, 184, 'hoa', 28] },
  chutuocson: { mob: [['cs_giao', 'Hỏa lân giao', 150, 112, 'hoa', 29], ['cs_giap', 'Dung nham cự giáp', 170, 160, 'tho', 29], ['cs_hon', 'Hỏa diễm oán linh', 110, 116, 'hoa', 30, 6]],
    king: ['cs_v', 'Xích Vũ Loan Vương', 260, 220, 'hoa', 29, 10], elite: ['cs_t', 'Viêm Ma Lão Tổ', 220, 184, 'hoa', 30] },
};
const C4_INSIDE = [['mo_buc', 'U minh bức', 110, 90, 'thuy', 28, 10], ['mo_tuong', 'Thủ Mộ Chiến Tướng', 190, 180, 'kim', 28], ['mo_linh', 'Thủ Mộ Linh Quan', 200, 180, 'hoa', 28, 4], ['mo_chu', 'Xích Tước Mộ Chủ', 280, 260, 'hoa', 28],
  ['ld_lang', 'Lôi lang', 130, 100, 'kim', 30], ['ld_ve', 'Lôi Giáp Vệ', 200, 184, 'kim', 30], ['ld_lan', 'Lôi Kỳ Lân', 240, 190, 'kim', 30], ['ld_chu', 'Thiên Lôi Điện Chủ', 280, 260, 'kim', 30]];

const C4_FIELDS = {
  chutuocquoc: { n: 'Xích Tước Quốc', land: 1, lv: 27, req: [5, 3], w: 2400, h: 1600, tp: 10, npc: [
    { who: 'ta1', x: 500, y: 450, n: 'Tiếp dẫn Xích Diễm Tông', sect4: 'xichdiem', line: '' }, { who: 'linhgac', x: 1200, y: 390, n: 'Tiếp dẫn Thiên Kiếm Tông', sect4: 'thienkiem', line: '' },
    { who: 'ta2', x: 1900, y: 450, n: 'Tiếp dẫn Bách Linh Cốc', sect4: 'bachlinh', line: '' },
    { who: 't4', x: 1060, y: 870, n: 'Đan sư Xích Tước', shop: 'med', line: '' }, { who: 't2', x: 1340, y: 870, ...C2_TRADER },
    { who: 't3', x: 1200, y: 1010, n: 'Thợ rèn Xích Tước', shop: 'ghep4', line: '' }] },
  chutuocson: { n: 'Núi Xích Tước', land: 1, lv: 29, req: [6, 1], w: 2200, h: 1700, tp: 12, npc: [
    { who: 't4', x: 960, y: 1450, n: 'Dược sư chân núi', shop: 'med', line: '' }, { who: 't2', x: 1240, y: 1450, ...C2_TRADER },
    { who: 't3', x: 1100, y: 1380, n: 'Thợ rèn Xích Tước', shop: 'ghep4', line: '' }] },
  chutuocmo: { n: 'Xích Tước Mộ', from: 'chutuocquoc', door: [2140, 900], back: [2140, 975], lv: 28, req: [6, 0], w: 1100, h: 2400, tp: 10, dg: 1 },
  loidien: { n: 'Thiên Lôi Điện', from: 'chutuocson', door: [1100, 200], back: [1100, 275], lv: 30, req: [6, 2], w: 1300, h: 2400, tp: 12, dg: 1 },
};

// the three sects of Xích Tước: [name, level, tier of its health]; each fights on one of the three arenas the game already has, in one of its figures, dyed
const C4_SECTS = {
  xichdiem: { n: 'Xích Diễm Tông', arena: 'huyendao', el: 'hoa', at: [500, 450], tint: '#b02810', pho: ['Phó tông chủ Xích Diễm', 26, 1, 'pho_hd'], cm: ['Tông chủ Xích Diễm', 28, 2, 'phuclang'] },
  thienkiem: { n: 'Thiên Kiếm Tông', arena: 'hangnhac', el: 'kim', at: [1200, 390], tint: '#c8a428', pho: ['Phó tông chủ Thiên Kiếm', 26, 1, 'pho_hn'], cm: ['Tông chủ Thiên Kiếm', 28, 2, 'chuongmon'] },
  bachlinh: { n: 'Bách Linh Cốc', arena: 'thiam', el: 'moc', at: [1900, 450], tint: '#148850', pho: ['Phó cốc chủ Bách Linh', 26, 1, 'pho_ta'], cm: ['Cốc chủ Bách Linh', 28, 2, 'cm_ta'] },
};

{ const reg = ([k, n, w, h, el, lv, fly]) => { const a = Math.round(w / 1.5), b = Math.round(h / 1.5); XB[k] = [a, b, 3, n, Math.round(a * .3), fly || 0]; XB_FULL[k] = [w, h, 13]; BEAST[k] = { w: a, h: b, sh: XB[k][4], label: b + 6, name: n, fly: fly || 0, eyes: [] }; XB_IMG[k] = new Image(); NH_KIND[k] = el; }; // an empty picture, not a canvas: a blank canvas would hold memory for nothing
  for (const id in C4_BEASTS) { const B = C4_BEASTS[id]; [...B.mob, B.king, B.elite].forEach(reg);
    for (const [k, n, , , , lv] of B.mob) { DROPS[k] = [['tuyetnam', .05], ['huyetsam', .15]]; CX_BEAST.push([k, n, lv, C4_FIELDS[id].n, 'Linh thạch trung phẩm, tu vi']); } }
  C4_INSIDE.forEach(reg); for (const [k, n, , , , lv] of C4_INSIDE) { DROPS[k] = [['tuyetnam', .05]]; CX_BEAST.push([k, n, lv, C4_FIELDS[k[0] === 'm' ? 'chutuocmo' : 'loidien'].n, 'Tu vi, linh thạch trung phẩm']); }
  for (const id in C4_FIELDS) { const F = C4_FIELDS[id], B = C4_BEASTS[id]; Object.assign(F, { ch: 4, c2: 1, hp: NH_HP(F.lv), mon: B ? B.mob.map(([k, n]) => [k, 9, n]) : [] }); }
  Object.assign(C2_FIELDS, C4_FIELDS);
  for (const k in C4_SECTS) { const T = C4_SECTS[k]; C2_FIELDS['vd_c4_' + k] = { arena: T.arena, ct: k, n: 'Võ đài ' + T.n, from: 'chutuocquoc', back: [T.at[0], T.at[1] + 40], w: 1800, h: 1340, req: [5, 3] }; } }
for (const [id, p, shard] of [['chutuocquoc', 'ck', 'longchutuoc'], ['chutuocson', 'cs', 'manhloi']]) { const { king, elite } = C4_BEASTS[id];
  BOSSES.push(['b_' + p, king[0], king[1], king[5], id, 0, 0, 1, [['tuyetnam', .4], ['tiloi3', .08]], 2],
    ['e_' + p, elite[0], elite[1], elite[5], id, 0, 0, 1, [[shard, .6], ['tuyetnam', .6], ['huyenvu3', .12], ['tp_thaihu', .12]], 3]); }

// ---------- things ----------
Object.assign(ITEM, {
  longchutuoc: ['Lông Xích Tước', 'core', '10 chiếc ghép thành Niết Bàn Hỏa Y ở Thợ rèn Xích Tước. Rơi từ Tinh Anh Xích Tước Quốc (60%) và hai hộ vệ trong Xích Tước Mộ (35%).'],
  manhloi: ['Mảnh Lôi Tinh', 'crystal', '10 mảnh ghép thành Thiên Lôi Trượng ở Thợ rèn Xích Tước. Rơi từ Tinh Anh Núi Xích Tước (60%) và hai hộ vệ trong Thiên Lôi Điện (35%).'],
});

// ---------- the four maps ----------
Object.assign(C2_MAPS, {
  // a red-earth capital between rivers of fire: the three sects' gates along the north, the city in the middle, the tomb to the east
  chutuocquoc: { floor: ramp('#5a2418', '#7a3420', '#9a4a2a', '#b8683a', '#d48a52'), pave: ramp('#3a2a26', '#54403a', '#705850', '#907468', '#b49a8c'), cliff: ramp('#24100c', '#3a1a12', '#54281a', '#743a24', '#985034'), drop: 50, liq: LAVA_R, sky: 'rock', glow: '#ff9a4a', wob: 12,
    ground: q => { for (const [x, y, rx, ry] of [[1200, 1440, 300, 130], [1200, 900, 520, 300], [450, 950, 340, 230], [1980, 950, 340, 230], [500, 370, 300, 200], [1200, 300, 340, 200], [1900, 370, 300, 200]]) q.el(x, y, rx, ry);
      c3Ways(q, 120, [[[1200, 1600], [1200, 900], [1200, 300]], [[1200, 900], [450, 950], [500, 370]], [[1200, 900], [1980, 950], [1900, 370]], [[500, 370], [1200, 300], [1900, 370]]]); },
    liquid: q => { for (const [x, y, rx, ry] of [[820, 590, 130, 70], [1580, 590, 130, 70], [820, 1280, 110, 56], [1580, 1280, 110, 56]]) q.el(x, y, rx, ry); },
    road: q => { c3Ways(q, 42, [[[1200, 1600], [1200, 900], [1200, 300]], [[1200, 900], [450, 950], [500, 370]], [[1200, 900], [1980, 950], [2140, 900]], [[1980, 950], [1900, 370]]]); q.el(1200, 900, 230, 120); },
    props: [['totem', 1060, 660, 20], ['totem', 1340, 660, 20], ['forge', 1000, 1120, 50], ['forge', 1400, 1120, 50], ['forge', 2060, 860, 50], ['forge', 2240, 880, 50], ['stele', 1090, 1400, 20], ['skull', 2240, 1060, 40], ['sword', 330, 1040, 40]],
    bits: ['tree', 'c:#ff8a3a', 'tree', 'c:#ffd060'], rings: [[1200, 900, 180, 94]], king: [360, 1000],
    halls: [[500, 300, 150, 0, 'Xích Diễm Tông'], [1200, 220, 170, 0, 'Thiên Kiếm Tông'], [1900, 300, 150, 0, 'Bách Linh Cốc']], towers: [[240, 900], [2250, 760]] },
  // the fire mountain: a road that circles the crater and climbs to the hall of thunder
  chutuocson: { floor: ramp('#241a1c', '#352628', '#4a3436', '#624446', '#7e5a58'), pave: ramp('#5a2c14', '#7e401a', '#a45a24', '#c87a34', '#e8a050'), cliff: ramp('#100808', '#1e1010', '#301a18', '#482822', '#64382c'), drop: 70, liq: LAVA_R, sky: 'rock', glow: '#ff6a2a', wob: 22,
    ground: q => { for (const [x, y, rx, ry] of [[1100, 1540, 290, 140], [1100, 900, 700, 460], [320, 720, 250, 210], [1880, 720, 250, 210], [1100, 290, 390, 180]]) q.el(x, y, rx, ry);
      c3Ways(q, 140, [[[1100, 1700], [1100, 1300]], [[1100, 1300], [600, 1150], [320, 720], [600, 450], [1100, 290], [1600, 450], [1880, 720], [1600, 1150], [1100, 1300]]]); },
    liquid: q => { q.el(1100, 880, 330, 190); },
    road: q => { c3Ways(q, 44, [[[1100, 1700], [1100, 1300]], [[1100, 1300], [600, 1150], [320, 720], [600, 450], [1100, 290], [1600, 450], [1880, 720], [1600, 1150], [1100, 1300]], [[1100, 290], [1100, 200]]]); },
    props: [['titan', 1880, 560, 200, 36], ['ribs', 300, 820, 70], ['ribs', 1500, 1220, 70], ['skull', 700, 1220, 40], ['skull', 520, 520, 40], ['skull', 1700, 520, 40], ['sword', 760, 500, 40], ['totem', 960, 240, 20], ['totem', 1240, 240, 20]],
    bits: ['bones', 'c:#ff6a2a', 'c:#ffd060', 'bones'], king: [420, 780] },
  // under the capital: a narrow passage of fire vents, a hall of three lamps, the round chamber of the tomb's master
  chutuocmo: { floor: ramp('#201008', '#301a10', '#442618', '#5a3422', '#744630'), pave: ramp('#3a1408', '#5a200c', '#7c3012', '#a0461c', '#c4642a'), cliff: ramp('#0a0604', '#160c08', '#24140c', '#382014', '#4e2e1e'), walls: 66, liq: LAVA_R, sky: 'rock', dark: 1, glow: '#ff8a2a', wob: 3,
    ground: q => { q.box(400, 1760, 700, 2400); q.box(480, 1640, 620, 1780); q.box(170, 1180, 930, 1660); q.box(480, 990, 620, 1200); q.el(550, 570, 430, 420); },
    road: q => { q.way(60, [550, 2400], [550, 1700], [550, 1100], [550, 560]); q.el(550, 560, 190, 110); },
    props: [['totem', 230, 1220, 20], ['totem', 870, 1220, 20], ['skull', 240, 1620, 40], ['skull', 860, 1620, 40], ['totem', 380, 260, 20], ['totem', 720, 260, 20], ['skull', 250, 760, 40], ['skull', 850, 760, 40]],
    bits: ['bones', 'c:#ff8a2a', 'bones'], rings: [[550, 540, 210, 120]], king: [550, 460] },
  // a hall in the clouds, its floors joined by short bridges, thunder posts standing in each
  loidien: { floor: ramp('#1c1830', '#2a2446', '#3c3462', '#524886', '#6e62aa'), pave: ramp('#3a3060', '#54488a', '#7264b4', '#9a8cd8', '#ccc0ff'), cliff: ramp('#0a0818', '#141028', '#221c40', '#342c5c', '#4a407c'), drop: 70, liq: SEA_R, sky: 'cloud', glow: '#c8a0ff', wob: 4,
    ground: q => { q.el(650, 2200, 260, 180); q.box(575, 1830, 725, 2060); q.el(650, 1650, 370, 210); q.box(575, 1380, 725, 1470); q.el(650, 1200, 430, 200); q.box(575, 870, 725, 1030); q.el(650, 520, 500, 380); },
    road: q => { q.way(44, [650, 2380], [650, 1650], [650, 1200], [650, 520]); q.el(650, 450, 210, 120); },
    props: [['stele', 470, 2140, 20], ['stele', 830, 2140, 20], ['jade', 400, 1560, 26], ['jade', 900, 1560, 26], ['jade', 360, 1100, 26], ['jade', 940, 1100, 26], ['jade', 330, 360, 26], ['jade', 970, 360, 26]],
    bits: ['c:#c8a0ff', 'c:#8ad0ff'], rings: [[650, 450, 220, 130]], king: [650, 380] },
});

// ---------- what is drawn and used inside ----------
Object.assign(C3_DRAW, {
  basin: (o, g, x, y, t) => { c3Glow(g, x, y - 4, 60, 'rgba(110,200,255,.3)'); g.beginPath(); g.ellipse(x, y, 30, 13, 0, 0, 7); g.fillStyle = '#5a6a78'; g.fill(); c3Ink(g); g.beginPath(); g.ellipse(x, y - 3, 23, 9, 0, 0, 7); g.fillStyle = '#7ad0f0'; g.fill(); c3Ink(g, 1);
    g.strokeStyle = '#f0fcff'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y - 3, 6 + (t * 14) % 14, 2 + (t * 5) % 5, 0, 0, 7); g.stroke(); },
  post: (o, g, x, y, t) => { c3Box(g, x - 11, y - 8, 22, 8, '#3a3450'); c3Box(g, x - 3, y - 52, 6, 44, '#8a80b0'); c3Glow(g, x, y - 58, 22, 'rgba(190,160,255,.6)'); g.beginPath(); g.arc(x, y - 58, 7, 0, 7); g.fillStyle = '#e0d0ff'; g.fill(); c3Ink(g);
    g.strokeStyle = '#c8a0ff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 58); g.lineTo(x + Math.sin(t * 9 + x) * 14, y - 70); g.lineTo(x + Math.sin(t * 7) * 8, y - 78); g.stroke(); },
});

// ---------- what each map holds once it is painted ----------
const c4Mark = (D, x, y, r, t, dmg, heat) => { D.marks.push({ x, y, r, t, dmg, heat }); C3.api.sheet('telegraphs-aoe-circle-warn', x, y, { s: r / 46 }); };
const c4Summon = (M, k, x, y, n) => { const F = C4_FIELDS[M.field]; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .6, X = x + Math.cos(a) * 90, Y = y + Math.sin(a) * 60, on = !M.block[(Y >> 2) * (M.w >> 2) + (X >> 2)], o = C3.api.MON(k, Math.round(on ? X : x), Math.round(on ? Y : y), BEAST[k].name); o.lv = F.lv; o.max = NH_HP(F.lv); o.aggro = 1; M.mon.push(o); } };
function c4Build(id, M, E) {
  const F = C4_FIELDS[id], B = C4_BEASTS[id]; M.c3 = [];
  if (B) { for (const o of M.mon) if (!o.boss) { const m = B.mob.find(m => m[0] === o.k); if (m) { o.lv = m[5]; o.max = NH_HP(o.lv); } } return; }
  M.T.herbs.length = 0;
  const D = M.dg = { id, t: 0, bar: 0, phase: 1, marks: [], next: 6, done: 0, vent: 1, ward: false };
  D.run = dt => c4Run(D, M, dt);
  const mon = (k, x, y) => { const o = E.MON(k, x, y, BEAST[k].name); o.lv = F.lv; o.max = NH_HP(F.lv); M.mon.push(o); };
  const chief = (key, k, x, y, hp, title, drops) => { const o = E.BOSS_MON([key, k, BEAST[k].name, F.lv, id, x, y, 1, kiepRow(drops, true, F.lv), 3]); o.max = hp; Object.assign(o.boss, { title, once: 1, back: 1e9 }); M.mon.push(o); return o; };
  if (id === 'chutuocmo') c4Tomb(M, D, mon, chief); else c4Hall(M, D, mon, chief);
}
const C4_VENTS = [[470, 2200], [630, 2200], [550, 2050], [470, 1900], [630, 1900]];
function c4Tomb(M, D, mon, chief) {
  for (const [x, y] of [[470, 2130], [630, 2030], [470, 1960], [630, 1850], [330, 1520], [770, 1520], [300, 1330], [800, 1330]]) mon('mo_buc', x, y);
  D.guard = chief('mo_g', 'mo_tuong', 550, 1830, 360000, 'Tinh Anh', [['longchutuoc', .35]]);
  D.judge = chief('mo_j', 'mo_linh', 550, 1400, 360000, 'Tinh Anh', [['longchutuoc', .35]]);
  D.boss = chief('mo_b', 'mo_chu', 550, 460, 2800000, 'Boss phụ bản', [['tuyetnam', 1], ['tiloi3', 1]]);
  D.g1 = c3Gate(M, 480, 620, 1710, '#ff7a2a'); D.g2 = c3Gate(M, 480, 620, 1095, '#ff7a2a');
  // three lamps: each burns twenty seconds, and the way on opens only while all three are alight
  D.lamps = [[250, 1240], [850, 1240], [250, 1560]].map(([x, y]) => { M.T.names.push([x, y, 'Hỏa đăng', 58]); const f = c3Thing(x, y, 'fire', { left: 0, on: () => f.left > 0, act: () => !D.g2.shut || f.left > 5 ? null : 'F  Thắp Hỏa đăng', go: () => { f.left = 20; C3.api.toast(`Hỏa đăng sáng 20 giây (${D.lamps.filter(l => l.left > 0).length}/3).`); } }); M.c3.push(f); return f; });
  D.basins = [[270, 640], [830, 640]]; for (const [x, y] of D.basins) { M.T.names.push([x, y, 'Tịnh Thủy Đàn', 30]); M.c3.push(c3Thing(x, y, 'basin')); }
  D.pyres = [[330, 340], [770, 340]].map(([x, y]) => { const f = c3Thing(x, y, 'stove', { lit: 0, on: () => f.lit > 0, act: () => D.ward && f.lit ? 'F  Dập Niết Bàn Hỏa' : null, go: () => { f.lit = 0; } }); M.c3.push(f); return f; });
}
function c4Hall(M, D, mon, chief) {
  for (const [x, y] of [[560, 2150], [740, 2100], [450, 1680], [850, 1640], [420, 1230], [880, 1180]]) mon('ld_lang', x, y);
  D.guard = chief('ld_g', 'ld_ve', 650, 1580, 420000, 'Tinh Anh', [['manhloi', .35]]);
  D.judge = chief('ld_j', 'ld_lan', 650, 1150, 900000, 'Tinh Anh', [['manhloi', .35]]);
  D.boss = chief('ld_b', 'ld_chu', 650, 380, 4500000, 'Boss phụ bản', [['tuyetnam', 1], ['tiloi3', 1]]);
  D.g1 = c3Gate(M, 560, 740, 1425, '#b48aff'); D.g2 = c3Gate(M, 560, 740, 950, '#b48aff');
  D.posts = [[380, 1670], [920, 1670], [340, 1220], [960, 1220], [300, 520], [1000, 520]];
  for (const [x, y] of D.posts) { M.T.names.push([x, y, 'Trụ tiếp địa', 84]); M.c3.push(c3Thing(x, y, 'post')); }
  // the shield of thunder breaks when one of his own bolts lands on him
  D.onMark = m => { const B = D.boss; if (D.ward && !B.dead && Math.hypot(m.x - B.x, (m.y - B.y) / .6) < m.r + 20) { D.ward = false; B.daze = 5; C3.api.banner('Phá thuẫn!', '#ffd860'); } };
}

// ---------- playing an instance ----------
function c4Run(D, M, dt) {
  const A = C3.api, S = A.S, hero = A.hero, tomb = D.id === 'chutuocmo';
  if ((D.t += dt) > 1800) { A.toast('Hết 30 phút, trận pháp đẩy bạn ra ngoài.'); return A.leave(); }
  for (const w of M.mon) { if (w.dead > 0 && w.dead < 1e8) w.dead = 1e9; // nothing comes back during a run
    if (!w.dead && w.boss && !w.aggro && Math.hypot(w.x - hero.x, w.y - hero.y) < 130) w.provoked = 1; }
  if (D.g1.shut && D.guard.dead) { D.g1.set(false); A.toast('Cấm chế thứ nhất đã tan.'); }
  (tomb ? c4TombStep : c4HallStep)(dt, A, M, D, hero);
  for (const m of D.marks) if ((m.t -= dt) <= 0) { A.sheet(tomb ? 'nature-earth-spike' : 'lightning-lightning-strike', m.x, m.y, { s: m.r / 46 });
    if (!hero.fly && Math.hypot(hero.x - m.x, (hero.y - m.y) / .6) < m.r) { A.hit(Math.round(m.dmg)); D.bar = Math.min(100, D.bar + (m.heat || 0)); }
    if (D.onMark) D.onMark(m); }
  D.marks = D.marks.filter(m => m.t > 0);
  const B = D.boss; if (B.dead && !D.done) { D.done = 1; D.ward = false; (S.c3day || (S.c3day = {}))[D.id] = c3Day(); S[tomb ? 'c4mo' : 'c4loi'] = 1; A.banner('Phụ bản hoàn thành'); A.toast('Ra cửa ở đầu phụ bản để về.'); A.save(); }
  c4Hud(D);
}
function c4TombStep(dt, A, M, D, hero) {
  const B = D.boss;
  if ((D.vent -= dt) <= 0) { D.vent = 2.4; D.vn = (D.vn | 0) + 1; if (hero.y > 1760) C4_VENTS.forEach(([x, y], i) => { if ((i + D.vn) % 2) c4Mark(D, x, y, 46, 1.2, A.hpMax() * .08, 12); }); }
  for (const f of D.lamps) if (f.left > 0) f.left -= dt;
  if (D.g2.shut && D.judge.dead && D.lamps.every(f => f.left > 0)) { D.g2.set(false); A.toast('Ba đèn cùng sáng: cửa mộ thất đã mở.'); }
  const wet = D.basins.some(([x, y]) => Math.hypot(hero.x - x, hero.y - y) < 64);
  D.bar = Math.max(0, Math.min(100, D.bar + (wet ? -22 : B.aggro && !B.dead ? 2.2 : -1.5) * dt));
  if (D.bar >= 100) { D.bar = 45; A.banner('Hỏa độc công tâm', '#ff8a4a'); A.hit(Math.round(A.hpMax() * .3)); }
  if (B.dead) return;
  if (D.ward) B.hp = D.wardHp; // while he is being reborn, no blow, burn or bleed gets through
  if (D.phase === 1 && B.hp <= .55) { D.phase = 2; c4Summon(M, 'mo_buc', B.x, B.y + 70, 3); A.banner('U minh bức kéo tới', '#ff8a4a'); }
  if (D.phase === 2 && B.hp <= .2) { D.phase = 3; D.ward = true; D.wardHp = B.hp; D.rebirth = 18; for (const f of D.pyres) f.lit = 1; A.banner('Niết Bàn', '#ffb040'); A.toast('Mộ Chủ không mất máu. Dập cả hai Niết Bàn Hỏa trong 18 giây, không thì hắn sống lại.'); }
  if (D.ward) {
    if (D.pyres.every(f => !f.lit)) { D.ward = false; B.daze = 4; A.banner('Niết Bàn bị phá', '#ffd860'); }
    else if ((D.rebirth -= dt) <= 0) { D.ward = false; B.hp = .55; D.phase = 2; for (const f of D.pyres) f.lit = 0; A.banner('Niết Bàn trùng sinh', '#ff6a4a'); A.toast('Hắn hồi lại hơn nửa máu. Lần sau dập lửa nhanh hơn.'); }
  }
  if (B.aggro && (D.next -= dt) <= 0) { D.next = D.phase === 3 ? 3 : 6; c4Mark(D, hero.x, hero.y, 60, 1.1, c3Bite(B) * 1.7, 15);
    if (D.phase >= 2) for (let i = 0; i < 2; i++) c4Mark(D, hero.x + (Math.random() - .5) * 230, hero.y + (Math.random() - .5) * 150, 44, 1.3, c3Bite(B) * 1.3, 10); }
}
function c4HallStep(dt, A, M, D, hero) {
  const B = D.boss;
  if (D.g2.shut && D.judge.dead) { D.g2.set(false); A.toast('Cửa chính điện đã mở.'); }
  const grounded = D.posts.some(([x, y]) => Math.hypot(hero.x - x, hero.y - y) < 60), inside = hero.y < 1900;
  D.bar = Math.max(0, Math.min(100, D.bar + (grounded ? -26 : !inside ? -4 : B.aggro && !B.dead ? 4 : 2.2) * dt));
  if (D.bar >= 100) { D.bar = 30; A.banner('Lôi tích bùng nổ', '#c8a0ff'); A.sheet('lightning-lightning-strike', hero.x, hero.y - 10); A.hit(Math.round(A.hpMax() * .3)); }
  if (B.dead) return;
  if (!D.ward && ((D.phase === 1 && B.hp <= .66) || (D.phase === 2 && B.hp <= .33))) { D.phase++; D.ward = true; D.wardHp = B.hp; D.next = 1.5; c4Summon(M, 'ld_lang', B.x, B.y + 90, 2); A.banner('Lôi thuẫn', '#c8a0ff'); A.toast('Điện Chủ không mất máu. Đứng sát hắn để sét của hắn đánh trúng chính hắn.'); }
  if (D.ward) B.hp = D.wardHp;
  if (inside && (D.next -= dt) <= 0) { const boss = B.aggro, bite = boss ? c3Bite(B) : lvPow(30) * 9; D.next = D.ward ? 3 : boss ? 5 : 7; c4Mark(D, hero.x, hero.y, D.ward ? 62 : 52, 1.1, bite * 1.5, 18);
    if (boss && D.phase === 3) c4Mark(D, hero.x + (Math.random() - .5) * 220, hero.y + (Math.random() - .5) * 140, 44, 1.3, bite * 1.3, 10); }
}
// the strip at the top of an instance: the rising bar, time left, and what the room is asking for
let c4El = null;
function c4Hud(D) {
  if (!D) { if (c4El) c4El.hidden = true; return; }
  if (!c4El) { c4El = document.createElement('div'); c4El.style.cssText = 'position:absolute;left:50%;top:96px;transform:translateX(-50%);width:240px;padding:5px 10px;background:rgba(20,14,8,.84);border:1px solid #c8a060;color:#fff3d6;font:600 12px "Be Vietnam Pro",system-ui;text-align:center;pointer-events:none;z-index:4';
    c4El.innerHTML = '<div></div><div style="height:6px;margin:3px 0;background:#3a2c20"><i style="display:block;height:6px"></i></div><div></div>'; document.getElementById('frame').append(c4El); }
  const tomb = D.id === 'chutuocmo', left = Math.max(0, 1800 - D.t | 0), [top, mid, low] = c4El.children, bar = mid.firstChild, hero = C3.api.hero;
  const a = `${tomb ? 'Hỏa Độc' : 'Lôi Tích'} ${D.bar | 0}/100 · còn ${left / 60 | 0}:${String(left % 60).padStart(2, '0')}`;
  const b = D.done ? 'Đã hạ boss' : tomb ? (D.ward ? `Dập Niết Bàn Hỏa: còn ${Math.ceil(D.rebirth)} giây` : !D.g2.shut ? 'Đứng ở Tịnh Thủy Đàn để giải độc' : D.judge.dead ? `Thắp ba đèn cùng lúc (${D.lamps.filter(f => f.left > 0).length}/3)` : D.g1.shut && hero.y > 1760 ? 'Né lửa phun từ nền' : 'Hạ Thủ Mộ Linh Quan')
    : D.ward ? 'Dụ sét đánh trúng Điện Chủ' : 'Đứng cạnh Trụ tiếp địa để xả lôi';
  c4El.hidden = false; if (top.textContent !== a) top.textContent = a; if (low.textContent !== b) low.textContent = b; bar.style.width = D.bar + '%'; bar.style.background = tomb ? '#f07828' : '#a878f0';
}

// ---------- the three sects ----------
const c4Won = (S, kind) => Object.keys(C4_SECTS).filter(k => (S.c4vd || {})[k + kind]).length;
function c4SectPanel(n) {
  const A = C3.api, S = A.S, k = n.sect4, T = C4_SECTS[k], vd = S.c4vd || {}, used = S.c4ngay === c3Day();
  const row = (kind, ok) => { const [name, lv] = T[kind]; return [`${name} (cấp ${lv})`, !ok ? 'Thắng Phó trước đã.' : !vd[k + kind] ? 'Thắng lần đầu được 2 Vật phẩm tiên môn.' : used ? 'Hôm nay đã nhận Vật phẩm tiên môn, đấu lại chỉ để luyện.' : 'Thắng lại được 1 Vật phẩm tiên môn (mỗi ngày một lần).', 'Khiêu chiến', ok,
    () => { document.getElementById('cult').hidden = true; A.duel('vd_c4_' + k, kind); }]; };
  c3Panel(T.n, `Bạn có ${S.items.tienvat || 0} Vật phẩm tiên môn. Lên võ đài là đấu thật, thấy vòng đỏ dưới chân thì né.`, [row('pho', true), row('cm', !!vd[k + 'pho'])]);
}
// the arena is ready: put the sect's own master on it, and its own disciples round it
C3.master = (W, k, kind) => {
  const T = C4_SECTS[k], w = W.mon[0], [name, lv, tier, look] = T[kind];
  w.n = name; w.lv = lv; w.max = bossHp(lvPow(lv), tier); w.boss.tier = tier; w.look = look; w.tint = T.tint; w.he = T.el; w.duel.ct = k;
  for (const p of W.npc) p.n = 'Đệ tử ' + T.n;
};
C3.masterDown = w => {
  const A = C3.api, S = A.S, { ct, kind } = w.duel, key = ct + kind, vd = S.c4vd || (S.c4vd = {});
  w.dead = 1e9; A.W.cheer = 0;
  let n = 0; if (!vd[key]) { vd[key] = 1; n = 2; } else if (S.c4ngay !== c3Day()) { S.c4ngay = c3Day(); n = 1; }
  if (n) A.gain('tienvat', n);
  A.banner('Thắng ' + w.n, '#ffd860'); A.toast(n ? `Được ${n} Vật phẩm tiên môn (đang có ${S.items.tienvat || 0}).` : 'Hôm nay đã nhận Vật phẩm tiên môn rồi.'); A.updQuest(); A.save();
};

// ---------- putting shards together ----------
const C4_FORGE = [['Niết Bàn Hỏa Y', 'longchutuoc', 10, 'robe', 31], ['Thiên Lôi Trượng', 'manhloi', 10, 'wep', 'g_loithuong']];
function c4Forge() {
  const A = C3.api, S = A.S;
  c3Panel('Thợ rèn Xích Tước', 'Ghép mảnh thành đồ Anh Biến. Nguyên liệu mất khi ghép.', C4_FORGE.map(([name, item, n, kind, id]) => {
    const have = S.items[item] || 0, owned = kind === 'robe' ? (S.robes || []).includes(id) : c3Own(S, id);
    return [name, `${ITEM[item][0]} ${have}/${n}`, owned ? 'Đã có' : 'Ghép', !owned && have >= n, () => {
      if (!(S.items[item] -= n)) delete S.items[item];
      if (kind === 'robe') c3GiveRobe(id); else c3GiveWep(id);
      A.renderBag(); A.save(); c4Forge(); }];
  }));
}

// ---------- the main quests (always added at the end: a save holds its place in this list by number) ----------
const C4_EV = { c4pho: S => c4Won(S, 'pho'), c4cm: S => c4Won(S, 'cm'), c4mo: S => S.c4mo | 0, c4loi: S => S.c4loi | 0 };
const C4_Q = (id, title, text, goal, more) => ({ id: 'c4_' + id, from: null, to: null, title, text, goal, pay: { stone2: 600 }, ...more });
QUESTS.push(
  C4_Q('ct', 'Đường lên phương bắc', 'Bấm M hai lần, qua Xích Tước Quốc ở phương bắc, diệt 10 Địa hồn ngưu.', { kill: 'ck_nguu', n: 10 }),
  C4_Q('pho', 'Ba tông thử sức', 'Đầu bắc Xích Tước Quốc có người tiếp dẫn của ba tông. Lên võ đài thắng đủ ba Phó.', { ev: 'c4pho', n: 3 }),
  C4_Q('ab', 'Anh Biến', 'Đầy tu vi Hóa Thần Viên Mãn, đủ 3 Vật phẩm tiên môn và linh thạch trung phẩm thì bấm B độ kiếp (15 đạo lôi).', { realm: [6, 0] }, { ground: 'chutuocquoc' }),
  C4_Q('mo', 'Xích Tước Mộ', 'Vào Xích Tước Mộ ở phía đông Xích Tước Quốc, hạ Mộ Chủ.', { ev: 'c4mo', n: 1 }),
  C4_Q('son', 'Núi lửa Xích Tước', 'Tu tới Anh Biến Trung Kỳ, lên Núi Xích Tước (bấm M), diệt 10 Hỏa lân giao.', { kill: 'cs_giao', n: 10 }, { need: [6, 1], ground: 'chutuocquoc' }), // need: G cultivates first instead of standing at a gate that refuses
  C4_Q('cm', 'Ba vị Tông chủ', 'Trở lại ba tông ở Xích Tước Quốc, thắng đủ ba Tông chủ.', { ev: 'c4cm', n: 3 }),
  C4_Q('loi', 'Thiên Lôi Điện', 'Tu tới Anh Biến Hậu Kỳ, vào Thiên Lôi Điện trên đỉnh Núi Xích Tước, hạ Điện Chủ lấy Thiên Lôi Ấn.', { ev: 'c4loi', n: 1 }, { need: [6, 2], ground: 'chutuocson' }),
  C4_Q('vm', 'Anh Biến Viên Mãn', 'Đầy tu vi Anh Biến Hậu Kỳ, đủ 3 Vật phẩm tiên môn, Thiên Lôi Ấn và linh thạch trung phẩm thì bấm B đột phá.', { realm: [6, 3] }, { ground: 'chutuocson' }));
console.assert(QUESTS.findIndex(q => q.id === 'c4_ct') === QUESTS.findIndex(q => q.id === 'c3_vm') + 1, 'chapter IV tasks come after chapter III\'s last');

// ---------- hanging it on chapter III's hooks ----------
{ const built = C3.built, refuse = C3.refuse, inside = C3.inside, target = C3.target, loot = C3.loot, npc = C3.npc, step = C3.step;
  C3.built = (id, M) => { if (C4_FIELDS[id]) c4Build(id, M, C3.api); return built(id, M); };
  C3.refuse = (id, S) => C4_FIELDS[id] && C4_FIELDS[id].dg ? ((S.c3day || {})[id] === c3Day() ? `Hôm nay bạn đã hạ boss ở ${C4_FIELDS[id].n}. Mai quay lại.` : null) : refuse(id, S);
  C3.inside = id => !!(C4_FIELDS[id] && C4_FIELDS[id].dg) || inside(id);
  C3.target = (q, S, W, fieldId, wayTo) => {
    const ev = q.goal.ev; if (!C4_EV[ev]) return target(q, S, W, fieldId, wayTo);
    if (C4_EV[ev](S) >= q.goal.n) return;
    if (ev === 'c4mo' || ev === 'c4loi') { const to = ev === 'c4mo' ? 'chutuocmo' : 'loidien'; return fieldId === to ? null : wayTo(to); }
    if (W.arena) return null;
    const kind = ev === 'c4pho' ? 'pho' : 'cm', k = Object.keys(C4_SECTS).find(k => !(S.c4vd || {})[k + kind]);
    return fieldId === 'chutuocquoc' ? C4_SECTS[k].at : wayTo('chutuocquoc');
  };
  C3.loot = w => {
    loot(w);
    const A = C3.api, S = A.S, key = w.boss && w.boss.key; if (!S) return;
    if (key === 'mo_b' && Math.random() < .12) c3GiveWep('g_chutuoc');
    if (key === 'ld_b') { if (!(S.items.loitienan > 0) && (S.r < 6 || (S.r === 6 && S.s < 3))) A.gain('loitienan', 1); if (Math.random() < .12) c3GiveRobe(32); }
  };
  C3.npc = n => n.shop === 'ghep4' ? { t: 'F  Ghép mảnh · ' + n.n, go: c4Forge } : n.sect4 ? { t: 'F  Vào tông · ' + n.n, go: () => c4SectPanel(n) } : npc(n);
  C3.step = dt => {
    step(dt);
    const A = C3.api, S = A.S; if (!S) return c4Hud(null);
    const q = A.Q(); if (q && A.qActive() && C4_EV[q.goal.ev]) { const n = C4_EV[q.goal.ev](S); if (n !== S.qc) { S.qc = n; A.updQuest(); A.save(); } }
    if (!(A.W.dg && A.W.dg.run)) c4Hud(null);
  };
}
