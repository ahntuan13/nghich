// Chapter II, Đại Chiến Nhị Phái (Ahn's sheet and pictures, 31/12): five maps, fifteen beasts, two sect masters, what they drop,
// and who buys it. Everything to tune is in the tables below; the beasts and landmarks are drawn by tools/ch2 (own drawings).
'use strict';
// id: common beasts, king and elite [art, name, frame w, h, element, floats]. The frame sizes are those of tools/ch2/beasts.py
const C2_BEASTS = {
  hoadong2: { mob: [['hc_cot', 'Hỏa cốt thú', 132, 92, 'hoa'], ['hc_bung', 'Dung nham quái', 136, 108, 'hoa'], ['hc_thach', 'Hỏa thạch nhân', 120, 78, 'tho']], king: ['hc_v', 'Phần Thiên Hỏa Vương', 196, 166, 'hoa', 4], elite: ['hc_t', 'Viêm Giác Cự Ma', 236, 184, 'hoa'] },
  loantinh: { mob: [['lt_ngu', 'Đăng ngư nhân', 116, 100, 'thuy'], ['lt_muc', 'Ma mực tinh', 120, 100, 'thuy'], ['lt_sao', 'Hải tinh binh', 140, 92, 'tho']], king: ['lt_v', 'Lam Tinh Giải Vương', 220, 146, 'thuy'], elite: ['lt_t', 'Triều Sinh Hải Thần', 204, 166, 'thuy'] },
  cothan: { mob: [['ct_thi', 'Cổ thi', 112, 104, 'moc'], ['ct_mat', 'Bách nhãn ma', 124, 98, 'hoa', 6], ['ct_tram', 'Hắc tinh nhãn', 140, 92, 'kim', 6]], king: ['ct_v', 'Cổ Thần Thủ Vương', 200, 188, 'tho'], elite: ['ct_t', 'U Minh Quỷ Tướng', 200, 162, 'kim'] },
};
// how rich each ground is: tp, linh thạch trung phẩm against a plain beast's; core, the yêu đan of its realm and how often a common beast leaves one;
// gear, the place in GEAR14 (gear.js) that common beasts, the king and the elite leave: thường, vừa, mạnh, as Ahn asked
const C2_PAY = {
  hoadong2: { tp: 1, core: ['yeudan3', .03], gear: [4, 5, 6] },
  loantinh: { tp: 2, core: ['yeudan4', .03], gear: [5, 7, 8] },
  cothan: { tp: 2.6, core: null, gear: [7, 8, 9] },
};
// chapter I has five sets: 0 and 1 at the smith's and by realm, 2, 3 and 14 on the Ngũ Hành grounds. [common beast's, king's]
const C1_GEAR = { nh: [2, 3], vm: [3, 14] };
const GEAR_CH = [.003, .08, .3], C2_ELITE = { ch: .02, stay: 300 }; // chances of a piece from a common beast, a king, an elite; an elite comes after one common kill in fifty and stays five minutes
const C2_HP = { king: NH_KING_HP, elite: 15, chief: 4 }; // times a common beast's
const C2_CHIEF = { c2_hoa: { title: 'Cường địch', tp: 60, back: 900 }, c2_ta: { title: 'Cường địch', tp: 120, back: 900 } };

{ const c = (...h) => R5(...h);
  LOOK.c2_hoa = { g: 'nam', hair: 'white', knot: 1, long: 1, cap: 'kim', wep: 'g_kich', robe: c('#4a0806', '#7a120c', '#aa2214', '#d63c1e', '#f46a38'), inner: c('#c08a20', '#e8bc40', '#fff0a0'), trim: c('#5a3808', '#906014', '#d09c2c', '#ffe080'), sash: c('#5a3808', '#906014', '#d09c2c'), lower: c('#2a0604', '#480c08', '#6a160e', '#8e2416'), collar: '#ffe080', tassel: '#ff8a30',
    gear: { plate: ['#4a2c08', '#8a5c14', '#c89028', '#f4cc60'], big: 1, chest: 1, hem: '#ffb040', belt: '#ffe080', tails: '#c42a20', wisps: '#ff7a30' } };
  LOOK.c2_ta = { g: 'nam', hair: 'black', long: 2, cap: 'sat', wep: 'g_sat', robe: c('#0c0616', '#180c28', '#26143e', '#381e58', '#503078'), inner: c('#5a1420', '#8a2030', '#c03848'), trim: c('#2a0a3a', '#4c1666', '#7a2aa0', '#b860e0'), sash: c('#3a0a14', '#6a1424', '#a02238'), lower: c('#08040e', '#100818', '#1a0e28', '#26163a'), collar: '#b860e0', tassel: '#d080ff',
    gear: { plate: ['#1a1024', '#3c2654', '#6a4690', '#c0a0e8'], big: 1, spikes: 1, hem: '#9a40d0', belt: '#c03848', tails: '#4c1666', wisps: '#b060ff', gem: '#ff4060' } };
  for (const [k, n] of [['c2_hoa', 'Chưởng môn Hỏa Quốc'], ['c2_ta', 'Chưởng môn Đấu Tà']]) BEAST[k] = { w: 36, h: 64, sh: 10, label: 70, name: n, eyes: [] };
  const beast1 = beast; beast = (kind, f = 4) => C2_CHIEF[kind] ? duelSprite(kind, f) : beast1(kind, f); }
NH_KIND.c2_hoa = 'hoa'; NH_KIND.c2_ta = 'kim';

// people of the two sects' towns; the merchant buys what beasts leave (also in Thành Triệu, city2.js)
const C2_TRADER = { n: 'Thương nhân', shop: 'thuong', line: '' };
const C2_FIELDS = {
  hoadong2: { n: 'Động Hỏa Thú tầng 2', from: 'hoadong', door: [930, 118], back: [930, 176], lava: 1, lv: 15, req: [2, 3], w: 1960, h: 1400 },
  hoaquoc: { n: 'Hỏa Quốc', land: 1, chief: 'c2_hoa', req: [3, 0], w: 1900, h: 1500, npc: [
    { who: 'linhgac', x: 880, y: 1230, n: 'Vệ binh Hỏa Quốc', line: 'Chưởng môn đứng trước Hỏa Điện, đợi người tới thách đấu. Hạ được ngài thì được Anh Nguyên Quả.' },
    { who: 'linhgac', x: 1020, y: 1230, n: 'Vệ binh Hỏa Quốc', line: 'Thành này xây trên dung nham. Đi đường cầu, đừng bước xuống kênh.' },
    { who: 't4', x: 640, y: 1070, n: 'Dược sư Hỏa Quốc', shop: 'med', line: '' }, { who: 't2', x: 1260, y: 1070, ...C2_TRADER },
    { who: 'smith', x: 1300, y: 690, n: 'Thợ đúc Hỏa Quốc', line: 'Phượng Hoàng Đài giữ lửa cho cả nước. Lửa tắt thì nước cũng mất.' },
    { who: 't3', x: 590, y: 690, n: 'Dân Hỏa Quốc', line: 'Đấu Tà phái ở tận trong Cổ Thần Chi Địa, mà năm nào cũng sang cướp linh mạch.' }] },
  loantinh: { n: 'Loạn Tinh', land: 1, lv: 18, req: [3, 3], w: 1500, h: 2100 },
  cothan: { n: 'Cổ Thần Chi Địa', land: 1, lv: 20, req: [4, 0], w: 2100, h: 1500 },
  dauta: { n: 'Đấu Tà phái', from: 'cothan', door: [1830, 262], back: [1790, 330], chief: 'c2_ta', req: [4, 0], w: 2000, h: 1500, npc: [
    { who: 'ta1', x: 940, y: 1330, n: 'Đệ tử Đấu Tà', line: 'Chưởng môn ở đấu trường giữa đảo. Ngươi muốn chết thì cứ lên.' },
    { who: 'ta2', x: 420, y: 700, n: 'Đệ tử hái thuốc', line: 'Hai phái đánh nhau mấy trăm năm, chỉ thuốc trị thương là không bao giờ đủ.' },
    { who: 'ta1', x: 1560, y: 700, n: 'Thợ rèn Đấu Tà', line: 'Kiếm khổng lồ ngoài Cổ Thần Chi Địa, tổ sư ta từng thử rút lên. Không nhúc nhích.' }] },
};
for (const id in C2_BEASTS) { const F = C2_FIELDS[id], B = C2_BEASTS[id]; Object.assign(F, { hp: NH_HP(F.lv), mon: B.mob.map(([k, n]) => [k, 9, n]) }, C2_PAY[id]);
  for (const [k, n, w, h, el, fly] of [...B.mob, B.king, B.elite]) { const W = Math.round(w / 1.5), H = Math.round(h / 1.5);
    XB[k] = [W, H, 3, n, Math.round(W * .3), fly || 0]; XB_FULL[k] = [w, h, 13]; BEAST[k] = { w: W, h: H, sh: XB[k][4], label: H + 6, name: n, fly: fly || 0, eyes: [] };
    const im = new Image(); im.src = (window.XP_IMG && XP_IMG[k]) || 'img/xp/' + k + '.png'; XB_IMG[k] = im; NH_KIND[k] = el; }
  for (const [k, n] of B.mob) { DROPS[k] = F.core ? [F.core, ['tuyetnam', .03]] : [['tuyetnam', .04]]; CX_BEAST.push([k, n, F.lv, F.n, F.core ? ITEM[F.core[0]][0] + ', linh thạch trung phẩm' : 'Linh thạch trung phẩm, tu vi']); } }
for (const id in C2_FIELDS) { C2_FIELDS[id].ch = 2; C2_FIELDS[id].c2 = 1; C2_FIELDS[id].mon ||= []; }
// kings: yêu đan, bí tịch now and then; elites: more of each, and the rarest manual. Row as in items.js
BOSSES.push(
  ['b_hc', 'hc_v', C2_BEASTS.hoadong2.king[1], 16, 'hoadong2', 0, 0, 1, [['yeudan3', 1], ['tuyetnam', .3], ['tp_tunguyen', .08], ['tiloi2', .06]], 2],
  ['e_hc', 'hc_t', C2_BEASTS.hoadong2.elite[1], 17, 'hoadong2', 0, 0, 1, [['yeudan3', 1], ['tuyetnam', .5], ['tp_kimcang', .12], ['tp_thaihu', .06], ['huyenvu2', .12]], 3],
  ['b_lt', 'lt_v', C2_BEASTS.loantinh.king[1], 19, 'loantinh', 0, 0, 1, [['yeudan4', 1], ['tuyetnam', .3], ['tp_kimcang', .08], ['tiloi3', .05]], 2],
  ['e_lt', 'lt_t', C2_BEASTS.loantinh.elite[1], 20, 'loantinh', 0, 0, 1, [['yeudan4', 1], ['tuyetnam', .5], ['tp_thaihu', .1], ['tiloi3', .1]], 3],
  ['b_ct', 'ct_v', C2_BEASTS.cothan.king[1], 21, 'cothan', 0, 0, 1, [['tuyetnam', .5], ['tp_kimcang', .08], ['huyenvu3', .05]], 2],
  ['e_ct', 'ct_t', C2_BEASTS.cothan.elite[1], 22, 'cothan', 0, 0, 1, [['tuyetnam', .5], ['tp_thaihu', .12], ['huyenvu3', .1], ['robe_tu', .1]], 3],
  ['b_hoaquoc', 'c2_hoa', 'Chưởng môn Hỏa Quốc', 17, 'hoaquoc', 0, 0, 1, [['anhnguyen', 1], ['tp_tunguyen', .1]], 2],
  ['b_dauta', 'c2_ta', 'Chưởng môn Đấu Tà', 21, 'dauta', 0, 0, 1, [['hoathanlenh', 1], ['tp_thaihu', .1]], 2]);

// what the merchant pays, in linh thạch hạ phẩm; in bạc three times that. Nothing here can be bought or brewed for less (rules.js, brew)
const C2_SELL = { yeudan1: 3, yeudan3: 40, yeudan4: 150, anhnguyen: 500, hoathanlenh: 1500, tuyetnam: 4, huyetsam: 3, dasoi: 1, nanhsoi: 1 }, C2_BAC = 3;
// things that left the game with nothing to do (Ahn 31/12): what is still in an old bag turns into linh thạch at the merchant's old price
const C2_GONE = { ketkim: 100, huyettinh: 8, madu: 8, langnha: 6, ngugiac: 6, daho: 6, tonhen: 6, nganmao: 6, thietkhoang: 3, trumao: 3, bucdu: 3, xadam: 3, vay: 2, dagau: 2, thit: 1 };
const c2Clean = items => { let v = 0; for (const k in C2_GONE) { v += (items[k] || 0) * C2_GONE[k]; delete items[k]; } return v; };
{ const it = { ketkim: 2, thit: 1, yeudan1: 3 }; console.assert(c2Clean(it) === 201 && Object.keys(it).join() === 'yeudan1' && Object.keys(C2_GONE).every(k => !ITEM[k]), 'old items'); }
console.assert(C2_SELL.yeudan3 < 5 * C2_SELL.yeudan1 + 50 && Object.keys(C2_SELL).every(k => ITEM[k]), 'merchant');

// which piece a fallen beast leaves: a place in GEAR14, or -1. rank: 0 common, 1 king, 2 elite
const gearOf = id => C2_FIELDS[id] ? C2_FIELDS[id].gear : /^(nh|vm)_/.test(id) ? C1_GEAR[id.slice(0, 2)] : null;
const gearRoll = (id, rank, r) => { const G = gearOf(id || ''); return G && G[rank] != null && r < GEAR_CH[rank] ? G[rank] : -1; };
for (const i of HUNTED) { const L = []; for (const id in C2_BEASTS) { const j = C2_PAY[id].gear.indexOf(i); if (j >= 0) L.push(`${['quái thường', 'Quái Vương', 'Tinh Anh'][j]} ${C2_FIELDS[id].n}`); }
  if (C1_GEAR.nh.includes(i)) L.push(`${['quái thường', 'Quái Vương'][C1_GEAR.nh.indexOf(i)]} bãi Ngũ Hành cấp 13`); if (C1_GEAR.vm.includes(i)) L.push(`${['quái thường', 'Quái Vương'][C1_GEAR.vm.indexOf(i)]} bãi Ngũ Hành cấp 14`);
  if (CO_ROWS.some(r => r[8].includes(i))) L.push('bãi săn chung (có Tinh phẩm, Vương phẩm, giao dịch được)'); CX_WEP.find(r => r[0] === GEAR14[i].wep)[7] = 'Rơi từ ' + L.join(', ') + '.'; }
console.assert(gearRoll('hoadong2', 0, 0) === 4 && gearRoll('cothan', 2, .1) === 9 && gearRoll('vm_kim', 1, 0) === 14 && gearRoll('vm_kim', 2, 0) === -1 && gearRoll('soi', 1, 0) === -1 && gearRoll('hoadong2', 0, .01) === -1, 'gear roll');
console.assert([...HUNTED].every(i => Object.keys(C2_PAY).concat('nh_moc', 'vm_moc').some(id => gearOf(id).includes(i))), 'every hunted piece falls somewhere');

// ---------- the maps ----------
const C2_IM = {}; for (const k of ['skull', 'ribs', 'cone', 'titan', 'sword', 'stele', 'coral', 'jelly', 'jade', 'phoenix', 'forge', 'boat', 'totem']) { const im = new Image(); im.src = (window.XP_IMG && XP_IMG['c2_' + k]) || 'img/xp/c2_' + k + '.png'; C2_IM[k] = im; }
let c2Pic = k => { const im = C2_IM[k], c = document.createElement('canvas'); c.width = im.naturalWidth || 1; c.height = im.naturalHeight || 1; if (im.naturalWidth) c.getContext('2d').drawImage(im, 0, 0); return c; };
// a shape painted at half size and asked pixel by pixel; its rim wanders by `wob` so nothing is ruler-straight
function c2Mask(w, h, wob, draw) {
  const W = w >> 1, H = h >> 1, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d', { willReadFrequently: true }); q.scale(.5, .5); q.fillStyle = q.strokeStyle = '#fff'; q.lineCap = q.lineJoin = 'round';
  draw({ el: (x, y, rx, ry) => { q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, 7); q.fill(); }, way: (wd, ...P) => { q.lineWidth = wd; q.beginPath(); P.forEach(([x, y], i) => { const n = P[i + 1]; if (!i) q.moveTo(x, y); else if (n) q.quadraticCurveTo(x, y, (x + n[0]) / 2, (y + n[1]) / 2); else q.lineTo(x, y); }); q.stroke(); }, box: (x, y, a, b) => q.fillRect(x, y, a - x, b - y), cut: f => { q.globalCompositeOperation = 'destination-out'; f(); q.globalCompositeOperation = 'source-over'; } });
  const d = q.getImageData(0, 0, W, H).data, M = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = x, b = y; if (wob) { a += Math.round(noise(x / 26, y / 26 + 7) * wob); b += Math.round(noise(x / 26 + 9, y / 26) * wob * .7); } a >>= 1; b >>= 1; if (a >= 0 && b >= 0 && a < W && b < H && d[(b * W + a) * 4 + 3] > 127) M[y * w + x] = 1; }
  return M;
}
const c2Ramp = (R, v) => R[Math.max(0, Math.min(R.length - 1, Math.floor(v * R.length)))];
const LAVA_R = ramp('#8a1a08', '#c83210', '#f0601a', '#ff9a30', '#ffd460', '#fff2b0'), GOLD_R = ramp('#8a5a10', '#c08a1c', '#e8b838', '#ffdc70', '#fff4b8'), SEA_R = ramp('#0a2c4a', '#12446a', '#1c608a', '#2c80a8', '#58acc8', '#b0e4ee');
// ground, liquid, paving: the masks; floor, pave, cliff: ramps from dark to light; drop: how tall the rock face is, below the ground's edge (islands) or above it (walls)
const C2_MAPS = {
  hoadong2: { floor: ramp('#241a1c', '#36282a', '#4a3836', '#5e4842', '#76594e'), pave: ramp('#2a2426', '#463c3c', '#62544e', '#7c6a5e', '#988472'), cliff: ramp('#0e090b', '#1c1214', '#2e1e20', '#44302e', '#5e443c'), walls: 54, liq: LAVA_R, sky: 'rock', dark: 1, glow: '#ff6a1a', wob: 22,
    ground: q => { for (const [x, y, rx, ry] of [[980, 1210, 330, 150], [500, 960, 340, 190], [1460, 960, 340, 190], [980, 740, 340, 200], [420, 480, 300, 180], [1540, 480, 300, 180], [980, 290, 390, 170]]) q.el(x, y, rx, ry); q.way(150, [980, 1200], [900, 1000], [980, 740], [1040, 520], [980, 290]); q.way(130, [980, 1200], [700, 1130], [500, 960], [360, 720], [420, 480], [660, 330], [980, 290]); q.way(130, [980, 1200], [1260, 1130], [1460, 960], [1600, 720], [1540, 480], [1300, 330], [980, 290]); q.way(120, [500, 960], [760, 860], [980, 740], [1220, 860], [1460, 960]); q.way(90, [980, 1200], [980, 1400]); },
    liquid: q => { for (const [x, y, rx, ry] of [[720, 610, 90, 44], [1250, 610, 90, 44], [300, 1010, 80, 34], [1650, 1010, 80, 34], [700, 1010, 60, 26], [1270, 1000, 60, 26], [420, 420, 90, 36], [1540, 420, 90, 36], [760, 250, 70, 28], [1210, 250, 70, 28], [180, 720, 110, 80], [1790, 720, 110, 80], [720, 1330, 150, 40], [1260, 1330, 150, 40]]) q.el(x, y, rx, ry); q.way(34, [180, 0], [230, 200], [120, 460], [180, 720], [120, 1000], [300, 1180], [500, 1330], [720, 1330]); q.way(34, [1780, 0], [1730, 200], [1850, 460], [1790, 720], [1850, 1000], [1660, 1180], [1460, 1330], [1260, 1330]); },
    road: q => { q.way(44, [980, 1400], [980, 1200], [900, 1000], [980, 740], [1040, 520], [980, 290]); q.way(34, [980, 1200], [700, 1130], [500, 960], [360, 720], [420, 540]); q.way(34, [980, 1200], [1260, 1130], [1460, 960], [1600, 720], [1540, 540]); q.el(980, 300, 170, 74); },
    props: [['cone', 640, 180, 90, 30], ['cone', 1330, 180, 90, 30], ['cone', 230, 880, 90, 30], ['cone', 1740, 880, 90, 30], ['ribs', 560, 890, 70], ['ribs', 1400, 880, 70], ['skull', 980, 180, 40], ['skull', 330, 560, 40], ['skull', 1630, 560, 40], ['skull', 1150, 790, 40], ['ribs', 830, 700, 70], ['stele', 880, 1180, 20], ['stele', 1080, 1180, 20], ['forge', 860, 230, 40], ['forge', 1100, 230, 40]], bits: ['bones', 'c:#ff6a2a', 'bones', 'c:#ffb040', 'c:#ff6a2a', 'bones', 'c:#ff6a2a', 'skull'], king: [980, 330] },
  hoaquoc: { floor: ramp('#4a2e26', '#603c30', '#784c3a', '#8e5e46', '#a87656'), pave: ramp('#3e3836', '#5e5652', '#7e746c', '#9a8e82', '#b8aa98'), cliff: ramp('#1c1210', '#38241e', '#56382c', '#74503c', '#96705a'), walls: 46, liq: LAVA_R, sky: 'rock', glow: '#ff7a2a', wob: 5, city: 1,
    ground: q => { q.box(110, 200, 1790, 1360); q.box(890, 1340, 1010, 1500); },
    liquid: q => { for (const x of [250, 1650]) q.box(x - 24, 300, x + 24, 1290); q.box(250, 1180, 830, 1226); q.box(1070, 1180, 1650, 1226); q.box(250, 560, 800, 604); q.box(1100, 560, 1650, 604); q.el(950, 830, 214, 122); q.cut(() => { q.el(950, 830, 176, 98); q.box(914, 700, 986, 960); q.box(730, 806, 1180, 854); for (const x of [470, 700, 1200, 1430]) q.box(x - 28, 540, x + 28, 1240); q.box(210, 806, 290, 864); q.box(1610, 806, 1690, 864); }); },
    road: q => { q.box(900, 420, 1000, 1500); q.box(130, 808, 1770, 860); q.box(420, 1080, 1480, 1124); q.box(300, 690, 1600, 734); for (const x of [470, 700, 1200, 1430]) q.box(x - 22, 520, x + 22, 1290); q.el(950, 830, 176, 98); q.box(690, 400, 1210, 530); },
    props: [['phoenix', 950, 830, 60, 20], ['forge', 760, 470, 50], ['forge', 1140, 470, 50], ['forge', 1360, 660, 50], ['stele', 850, 1290, 20], ['stele', 1050, 1290, 20], ['totemF', 830, 420, 16], ['totemF', 1070, 420, 16]], king: [950, 520],
    halls: [[950, 390, 300, 1, 'Hỏa Điện'], [590, 420, 130, 0, 'Phượng Các'], [1310, 420, 130, 0, 'Đan Viện'], [380, 440, 104], [1520, 440, 104], [380, 700, 104, 0, 'Dược Đường'], [560, 1030, 100, 0, 'Khách Điếm'], [1340, 1030, 100, 0, 'Thương Hội'], [380, 1030, 100], [1520, 1030, 100], [1520, 700, 104, 0, 'Lò Đúc'], [380, 1330, 96], [560, 1330, 96], [1340, 1330, 96], [1520, 1330, 96]], towers: [[164, 420], [1736, 420], [164, 1100], [1736, 1100]] },
  loantinh: { floor: ramp('#3a4a4c', '#52666a', '#6c8286', '#8a9ea0', '#aebcba'), pave: ramp('#1e4a44', '#2e6a5e', '#46907e', '#6cb49c', '#a4dcc4'), cliff: ramp('#1c2630', '#2e3c48', '#465866', '#647884', '#8a9ca4'), drop: 46, liq: SEA_R, sky: 'cloud', glow: '#6ad8ff', wob: 9,
    ground: q => { for (const [x, y, rx, ry] of [[750, 1950, 260, 130], [400, 1610, 270, 160], [1090, 1500, 280, 170], [420, 1160, 280, 170], [1070, 960, 290, 180], [450, 660, 280, 170], [1040, 450, 280, 160], [700, 170, 330, 120]]) q.el(x, y, rx, ry); q.way(76, [750, 1950], [600, 1800], [400, 1610]); q.way(76, [750, 1950], [950, 1730], [1090, 1500]); q.way(70, [400, 1610], [760, 1600], [1090, 1500]); q.way(70, [400, 1610], [330, 1380], [420, 1160]); q.way(70, [1090, 1500], [1180, 1240], [1070, 960]); q.way(70, [420, 1160], [760, 1110], [1070, 960]); q.way(70, [420, 1160], [360, 900], [450, 660]); q.way(70, [1070, 960], [1160, 700], [1040, 450]); q.way(70, [450, 660], [750, 600], [1040, 450]); q.way(70, [450, 660], [460, 380], [700, 170]); q.way(70, [1040, 450], [960, 260], [700, 170]); q.way(84, [750, 1950], [750, 2100]); },
    river: q => { q.way(210, [700, 0], [560, 330], [860, 700], [640, 1080], [840, 1450], [620, 1800], [700, 2100]); }, // under the platforms, seen between them
    liquid: q => { for (const [x, y, rx, ry] of [[300, 1580, 76, 36], [1200, 1480, 80, 38], [320, 1130, 80, 38], [1190, 930, 84, 40], [340, 630, 76, 36], [1160, 430, 76, 34], [930, 1985, 50, 22]]) q.el(x, y, rx, ry); },
    road: q => { for (const [x, y, rx, ry] of [[750, 1940, 150, 74], [470, 1630, 108, 62], [1020, 1515, 108, 62], [500, 1180, 108, 62], [1000, 975, 112, 66], [520, 680, 108, 62], [980, 465, 108, 60], [700, 180, 220, 76]]) q.el(x, y, rx, ry); }, ring: 1,
    props: [['jade', 560, 1890, 26], ['jade', 940, 1890, 26], ['jade', 260, 1700, 26], ['jade', 1290, 1590, 26], ['jade', 210, 1250, 26], ['jade', 1290, 1060, 26], ['jade', 230, 750, 26], ['jade', 1260, 540, 26], ['jade', 470, 130, 26], ['jade', 930, 130, 26], ['coral', 210, 1560, 30], ['coral', 1300, 1450, 30], ['coral', 240, 1090, 30], ['coral', 1290, 890, 30], ['coral', 230, 600, 30], ['coral', 1270, 400, 30], ['coral', 570, 230, 30], ['coral', 850, 230, 30]], bits: ['coral', 'c:#5ad8ff', 'c:#c8a0ff'], air: ['jelly', 26], king: [700, 190] },
  cothan: { floor: ramp('#4a1c12', '#682818', '#863a20', '#a4502c', '#c06c3c'), pave: ramp('#3c2018', '#5c3626', '#7e4e36', '#a06c4a', '#c49066'), cliff: ramp('#200a08', '#3e140e', '#602216', '#843622', '#ac5436'), walls: 66, liq: GOLD_R, sky: 'canyon', glow: '#ffd050', wob: 26,
    ground: q => { for (const [x, y, rx, ry] of [[1050, 1290, 420, 170], [480, 1080, 390, 230], [1640, 1080, 390, 230], [1050, 760, 480, 250], [400, 580, 330, 230], [1700, 600, 330, 220], [1050, 380, 420, 200], [1790, 300, 220, 120]]) q.el(x, y, rx, ry); q.way(180, [1050, 1290], [1050, 760], [1050, 380]); q.way(160, [480, 1080], [400, 580], [1050, 380], [1700, 600], [1640, 1080], [1050, 1290], [480, 1080]); q.way(150, [480, 1080], [800, 900], [1050, 760], [1300, 900], [1640, 1080]); q.way(110, [1050, 1290], [1050, 1500]); },
    liquid: q => { for (const [x, y, rx, ry] of [[330, 1160, 90, 40], [1800, 1150, 90, 40], [330, 470, 84, 36], [1560, 700, 80, 34], [800, 620, 66, 28], [1310, 620, 66, 28], [620, 900, 60, 26], [1470, 1010, 60, 26]]) q.el(x, y, rx, ry); },
    road: q => { q.way(50, [1050, 1500], [1050, 1290], [1050, 900]); q.way(40, [1050, 1290], [1640, 1080], [1760, 640], [1830, 250]); q.way(40, [1050, 1290], [480, 1080], [400, 600]); },
    props: [['titan', 1050, 520, 230, 40], ['sword', 620, 1000, 40], ['sword', 1500, 860, 40], ['sword', 520, 420, 40], ['sword', 1280, 1210, 40], ['sword', 300, 780, 40], ['stele', 940, 1210, 20], ['stele', 1160, 1210, 20], ['stele', 1700, 300, 20], ['stele', 1890, 380, 20], ['ribs', 760, 1140, 70], ['ribs', 1700, 900, 70], ['skull', 460, 760, 40], ['skull', 1800, 760, 40], ['skull', 1400, 480, 40]], bits: ['bones', 'c:#ffc040', 'bones', 'c:#ff7a50', 'c:#ffc040', 'bones', 'c:#ffc040', 'skull'], rings: [[1050, 900, 150, 70], [480, 1060, 110, 50], [1660, 1060, 110, 50]], king: [1050, 800] },
  dauta: { floor: ramp('#2c4a34', '#3a6040', '#4c784c', '#64905a', '#86ac70'), pave: ramp('#2c2834', '#48424e', '#665e6c', '#847a88', '#a89eaa'), cliff: ramp('#1a1820', '#302c38', '#4a4452', '#686070', '#8c8492'), drop: 40, liq: SEA_R, sky: 'sea', glow: '#b060ff', wob: 9,
    ground: q => { for (const [x, y, rx, ry] of [[1000, 1330, 260, 120], [1000, 860, 370, 210], [1000, 330, 390, 170], [380, 640, 260, 170], [1620, 640, 260, 170], [420, 1150, 230, 140], [1580, 1150, 230, 140]]) q.el(x, y, rx, ry); q.box(955, 1330, 1045, 1500); },
    bridge: q => { q.way(54, [1000, 1330], [1000, 860]); q.way(54, [1000, 860], [1000, 330]); for (const [a, b] of [[380, 640], [1620, 640], [420, 1150], [1580, 1150]]) q.way(46, [1000, 860], [a, b]); q.way(46, [380, 640], [420, 1150]); q.way(46, [1620, 640], [1580, 1150]); },
    road: q => { q.el(1000, 860, 250, 138); q.el(1000, 370, 250, 90); q.way(50, [1000, 1500], [1000, 1330]); q.el(420, 1150, 120, 66); },
    props: [['totem', 760, 800, 20], ['totem', 1240, 800, 20], ['totem', 800, 980, 20], ['totem', 1200, 980, 20], ['totem', 880, 710, 20], ['totem', 1120, 710, 20], ['boat', 1330, 1420, 0], ['boat', 660, 1440, 0], ['forge', 1690, 640, 50], ['forge', 1580, 590, 50], ['skull', 910, 1290, 40], ['skull', 1090, 1290, 40], ['stele', 330, 1110, 20], ['stele', 510, 1110, 20]], bits: ['tree', 'tree', 'c:#b060ff'], rings: [[420, 1150, 96, 48], [1000, 860, 170, 90]], king: [1000, 840],
    halls: [[1000, 290, 260, 1, 'Đấu Tà Điện'], [720, 340, 110, 0, 'Tà Kinh Các'], [1280, 340, 110, 0, 'Luyện Hồn Thất'], [330, 580, 104, 0, 'Dược Viên'], [1560, 1110, 104, 0, 'Đệ Tử Xá'], [1700, 1140, 92]], towers: [[1480, 560]] },
};
function c2Map(id, E) {
  const F = E.F, M = C2_MAPS[id], w = F.w, h = F.h, s = E.season, EX = E.exit; SEED = 900 + id.length * 7 + id.charCodeAt(0);
  const G = c2Mask(w, h, M.wob, M.ground), none = new Uint8Array(w * h), mk = (f, wob) => f ? c2Mask(w, h, wob, f) : none, L = mk(M.liquid, M.city ? 0 : 5), R = mk(M.road, M.city ? 0 : 6), B = mk(M.bridge, 0), V = mk(M.river, 26);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g2 = cv.getContext('2d'), im = g2.createImageData(w, h), d = im.data, BW = w >> 2, block = new Uint8Array(BW * (h >> 2));
  const at = (A, x, y) => x >= 0 && y >= 0 && x < w && y < h ? A[y * w + x] : 0, H = M.walls || M.drop, far = new Uint8Array(w * h); // how far from the open ground, down (islands) or up (walls); 255: farther than the face is tall
  for (let x = 0; x < w; x++) { let n = 255; for (let j = 0; j < h; j++) { const y = M.walls ? h - 1 - j : j, i = y * w + x; n = G[i] ? 0 : Math.min(255, n + 1); far[i] = n; } }
  const flow = (x, y, K) => { const n = noise(x / 34, y / 22 + 5) * .5 + noise(x / 11, y / 8) * .3; return c2Ramp(K, .42 + n * .62); };
  const sky = (x, y) => { const n = noise(x / 60, y / 44), m = noise(x / 17, y / 13);
    if (M.sky === 'cloud') { if (V[y * w + x]) return flow(x, y, SEA_R); return mixv([74, 98, 122], [206, 222, 232], Math.max(0, Math.min(1, .45 + n * .5 + m * .16))); }
    if (M.sky === 'sea') { const v = noise(x / 46 + 3, y / 9) + noise(x / 15, y / 5) * .4; return c2Ramp(SEA_R, .3 + n * .16 + (v > .55 ? .34 : v * .08)); }
    const e = Math.abs(noise(x / 38 + 4, y / 38)), k = .34 + n * .3 + m * .18 - (e < .05 ? .25 : 0); // the tops of the rock: plates with dark seams
    const c = c2Ramp(M.cliff, k); return M.sky === 'canyon' ? mixv(c, [150, 62, 34], .12 + (Math.floor((y + n * 26) / 9) % 3 === 0 ? .1 : 0)) : mixv(c, [8, 6, 8], .35); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, u = far[i], hs = hash(x >> 1, y >> 1); let c, k = 0;
    if (G[i]) { const n = noise(x / 52, y / 40), m = noise(x / 13, y / 10), e = Math.abs(noise(x / 30 + 11, y / 24 + 2));
      c = c2Ramp(M.floor, .46 + n * .26 + m * .2 + (hs - .5) * .12); if (e < .035) c = mixv(c, M.floor[0], .7); else if (hash(x, y) > .994) c = M.floor[4];
      if (R[i]) { const edge = !at(R, x - 3, y) || !at(R, x + 3, y) || !at(R, x, y - 3) || !at(R, x, y + 3); c = edge ? M.pave[1] : mixv(brick(x, y, M.city ? 20 : 26, M.city ? 12 : 15, M.pave), c, M.city ? .06 : .22 + Math.max(0, m) * .4); }
      if (M.ring && R[i]) { const q = at(R, x - 14, y) && at(R, x + 14, y) && at(R, x, y - 9) && at(R, x, y + 9), q2 = at(R, x - 18, y) && at(R, x + 18, y) && at(R, x, y - 12) && at(R, x, y + 12); if (q && !q2) c = GOLD_R[2]; } // the gold band round each jade court
      if (L[i]) { c = flow(x, y, M.liq); k = 2; if (!at(L, x, y - 5)) c = mixv(c, M.floor[0], .45); } else if (M.liquid && (at(L, x - 5, y) || at(L, x + 5, y) || at(L, x, y - 4) || at(L, x, y + 5))) c = M.city ? M.pave[3] : M.liq === GOLD_R ? mixv(c, GOLD_R[1], .5) : mixv(M.cliff[1], M.cliff[3], hs);
      else if (u === 0 && (M.walls ? !at(G, x, y - 5) : !at(G, x, y + 4) || !at(G, x - 3, y) || !at(G, x + 3, y))) c = M.walls ? mixv(c, [0, 0, 0], .45) : M.cliff[4]; } // shade at a wall's foot, a lit lip on an island
    else if (B[i]) { const side = !at(B, x, y - 3) && !at(G, x, y - 3) || !at(B, x, y + 3) && !at(G, x, y + 3) || !at(B, x - 3, y) || !at(B, x + 3, y); c = side ? hexv('#8a2a1c') : (x + y) % 7 < 1 ? hexv('#3a2416') : mixv(hexv('#7a5230'), hexv('#9a6c42'), hash((x + y) / 7 | 0, 3)); }
    else if (u <= H) { const v = u / H, st = noise(x / 5, 40) * .5 + noise(x / 16, u / 30) * .5, lay = Math.floor((u + noise(x / 24, 9) * 8) / 11) % 2; k = 1;
      c = c2Ramp(M.cliff, M.walls ? .18 + v * .55 + st * .3 + lay * .06 : .82 - v * .6 + st * .3 + lay * .06); if (M.walls && u > H - 3) c = M.cliff[4]; if (M.walls && L[i]) c = flow(x, y * .5, M.liq); // lava falls down the wall
      if (!M.walls && M.sky === 'sea' && u > H - 5) c = SEA_R[5]; }
    else { c = sky(x, y); k = M.sky === 'sea' || V[i] ? 2 : 1; if (M.walls && L[i]) c = flow(x, y, M.liq); else if (M.walls && M.liquid && (at(L, x - 7, y) || at(L, x + 7, y) || at(L, x, y - 6) || at(L, x, y + 6))) c = mixv(c, [150, 50, 20], .4); }
    d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; if (k) { const bi = (y >> 2) * BW + (x >> 2); if (k > block[bi]) block[bi] = k; } }
  g2.putImageData(im, 0, 0);
  const P = [], T = { lamps: [], windows: [], exit: EX, names: [], glows: [], herbs: [] }; if (M.dark) T.dark = 1;
  const blk = (x, y) => block[(y >> 2) * BW + (x >> 2)], put = (c, x, y, fw, fh = 8) => { P.push([c, x, y]); if (fw) for (let b = y - fh; b <= y; b += 2) for (let a = x - fw / 2; a <= x + fw / 2; a += 2) if (a > 0 && b > 0 && a < w && b < h) block[(b >> 2) * BW + (a >> 2)] = 1; };
  const pics = {}, pic = k => pics[k] || (pics[k] = k === 'bones' ? bones() : k.startsWith('c:') ? crystalArt(k.slice(2)) : k === 'totemF' ? c2Pic('stele') : c2Pic(k)), rgb = v => hexv(v).map(Math.round).join();
  // the great circles of light: two rings and a star between them
  for (const [x, y, rx, ry] of M.rings || []) { const col = M.glow; g2.strokeStyle = col; for (const [z, lw, al] of [[1, 5, .25], [1, 2, .9], [.82, 1.5, .8], [.4, 1.5, .8]]) { g2.globalAlpha = al; g2.lineWidth = lw; g2.beginPath(); g2.ellipse(x, y, rx * z, ry * z, 0, 0, 7); g2.stroke(); }
    g2.globalAlpha = .7; g2.lineWidth = 1.5; for (let j = 0; j < 8; j++) { const a = j / 8 * 6.283, b = a + 6.283 * 3 / 8; g2.beginPath(); g2.moveTo(x + Math.cos(a) * rx * .82, y + Math.sin(a) * ry * .82); g2.lineTo(x + Math.cos(b) * rx * .82, y + Math.sin(b) * ry * .82); g2.stroke(); } g2.globalAlpha = 1;
    for (let j = 0; j < 6; j++) { const a = j / 6 * 6.283; T.glows.push([x + Math.cos(a) * rx * .9, y + Math.sin(a) * ry * .9, rgb(col), 20]); } }
  if (F.land) { const pa = BLD.cityPortal(), x = EX[0] - (id === 'hoaquoc' ? 0 : 130), y = EX[1] - (id === 'hoaquoc' ? 100 : 90), [px, py] = E.pad = [x, y]; g2.drawImage(pa, px - pa.width / 2, py - pa.height / 2); T.portal = [px, py]; T.portalTh = 'city'; T.portalFire = pa.fire; T.lamps.push([px, py, '#ffd27a', 40]); }
  const roof = Object.assign(id === 'dauta' ? ramp('#0a0812', '#16101f', '#261a34', '#38284a', '#4e3a62', '#6c5684') : ramp('#3a0a06', '#5e140c', '#8a2214', '#b0361e', '#d2562e', '#f08a50'), { style: id === 'dauta' ? 'double' : 'gable' }), wall = { wall: ramp('#8a6a50', '#a88666', '#c4a280', '#dcc0a0', '#f0dcc0'), pillar: ramp('#3a0e0a', '#5a1a12', '#7a2818', '#9a3a22', '#f0c860') };
  for (const [x, y, wd, big, name] of M.halls || []) { put(hall(s, wd, !!big, roof, wall), x, y, wd - 6, big ? 44 : 32); for (const [a, b] of HALL_WIN(wd, big)) T.windows.push([x + a, y + b]); if (name) T.names.push([x, y, name, big ? 128 : 84]); }
  for (const [x, y] of M.towers || []) { const pg = BLD.pagoda(s, 'city'); put(pg, x, y, pg.fw, 36); for (const [a, b] of pg.win) T.windows.push([x + a, y + b]); T.lamps.push([x, y - 120, M.glow, 40]); }
  for (const [k, x, y, fw, fh] of M.props) { put(pic(k), x, y, fw, fh); if (/cone|forge|totem|stele|sword|phoenix/.test(k)) T.lamps.push([x, y - pic(k).height * .6, M.glow, k === 'cone' || k === 'phoenix' ? 60 : 26]); if (k === 'totem') T.glows.push([x, y - 92, rgb(M.glow), 20]); }
  if (M.city) for (const [x, y] of [[770, 1140], [890, 1140], [1010, 1140], [1130, 1140], [360, 800], [540, 800], [1360, 800], [1540, 800], [880, 660], [1020, 660]]) { put(stoneLantern(s), x, y, 8); T.lamps.push([x, y - 20, '#ffb060', 26]); }
  put(E.gateArt(), EX[0], EX[1] + 30, 0); for (const [k, D] of E.doors) { P.push([E.gateArt(), D.door[0], D.door[1] + 6]); T.lamps.push([D.door[0], D.door[1] - 40, M.glow, 40]); }
  // light over the pools, small things on open ground, jellyfish adrift
  if (M.liquid && M.liq !== SEA_R) for (let y = 30; y < h; y += 60) for (let x = 30 + (y % 120 ? 34 : 0); x < w; x += 68) if (L[y * w + x]) T.lamps.push([x, y, M.glow, 46]);
  const free = (x, y) => x > 30 && y > 60 && x < w - 30 && y < h - 30 && !blk(x, y) && !blk(x - 14, y) && !blk(x + 14, y) && !blk(x, y - 12), clear = (x, y) => free(x, y) && Math.hypot(x - EX[0], y - EX[1]) > 110 && !(T.portal && Math.hypot(x - T.portal[0], y - T.portal[1]) < 120) && !E.doors.some(([, D]) => Math.hypot(x - D.door[0], y - D.door[1]) < 90) && Math.hypot(x - M.king[0], y - M.king[1]) > 110 && !(F.npc || []).some(n => Math.hypot(x - n.x, y - n.y) < 40);
  const pt = () => [60 + rnd() * (w - 120) | 0, 80 + rnd() * (h - 140) | 0];
  if (M.bits) for (let n = 0, m = 0; n < 4000 && m < 60; n++) { const [x, y] = pt(); if (!clear(x, y) || R[y * w + x]) continue; const k = M.bits[m % M.bits.length]; m++; if (k === 'tree') { if (at(R, x, y - 50) || at(R, x + 30, y - 30) || at(R, x - 30, y - 30)) continue; put(tree(s, m % 2 ? 'pine' : 'willow', .8), x, y, 12); continue; } put(pic(k), x, y, k === 'bones' ? 0 : k[0] === 'c' && k[1] === ':' ? 10 : 34); if (k.startsWith('c:')) T.lamps.push([x, y - 10, k.slice(2), 20]); }
  if (M.air) for (let n = 0, m = 0; n < 900 && m < M.air[1]; n++) { const [x, y] = pt(); if (!blk(x, y)) continue; P.push([pic(M.air[0]), x, y]); T.glows.push([x, y - 48, rgb(M.glow), 22]); m++; }
  if (F.lv) for (let n = 0; n < 900 && T.herbs.length < 7; n++) { const [x, y] = pt(); if (clear(x, y)) T.herbs.push({ x, y, t: 0, k: ['tuyetnam', 'huyetsam', 'thanhdiep'][T.herbs.length % 3] }); }
  // the beasts, all over the open ground but not by the way in; the king on his place; the elite waits unseen (c2Lure)
  const mon = [], spot = () => { for (let n = 0; n < 800; n++) { const [x, y] = pt(); if (clear(x, y) && Math.hypot(x - EX[0], y - EX[1]) > 300) return [x, y]; } return M.king; };
  for (const [k, n, nm] of F.mon) for (let j = 0; j < n; j++) { const [x, y] = spot(), o = E.MON(k, x, y, nm); o.lv = F.lv; o.max = F.hp; mon.push(o); }
  for (const b0 of BOSSES.filter(b => b[4] === id)) { const b = b0.slice(), el = b[0][0] === 'e', ch = C2_CHIEF[b[1]]; [b[5], b[6]] = el ? spot() : M.king; const o = E.BOSS_MON(b);
    o.max = Math.round((ch ? NH_HP(b[3]) * C2_HP.chief : F.hp * C2_HP[el ? 'elite' : 'king'])); o.boss.title = ch ? ch.title : el ? 'Tinh Anh' : 'Quái Vương'; if (ch) { o.look = b[1]; o.boss.back = ch.back; o.boss.tp = ch.tp; } if (el) { o.dead = 1e9; o.boss.lure = 1; } mon.push(o); }
  const bins = new Map(); for (const p of P) { const k = (p[1] >> 8) + ',' + (p[2] >> 8); (bins.get(k) || bins.set(k, []).get(k)).push(p); }
  const mini = document.createElement('canvas'); mini.width = 240; mini.height = Math.round(240 * h / w); PL.ground(cv, block, P, s, false); mini.getContext('2d').drawImage(cv, 0, 0, mini.width, mini.height);
  T.glint = M.liq === LAVA_R ? [] : E.glintsOn(w, h, (x, y) => blk(x, y) === 2);
  const rock = { G: EARTH.cov(w, h, i => G[i]), L: EARTH.cov(w, h, i => L[i]), R: EARTH.cov(w, h, i => R[i] || B[i] && !G[i]), up: M.walls ? 1 : 0, H: M.dark ? 140 : M.walls ? M.walls * 1.35 : M.drop, dark: M.dark, mist: M.sky === 'cloud', lava: M.liq === LAVA_R || M.liq === GOLD_R, C: M.dark ? M.cliff.map(c => c.map(v => Math.min(255, v * 1.6))) : M.cliff,
    off: (x, y) => at(L, x | 0, y | 0) || at(B, x | 0, y | 0), keep: [...(M.rings || []).map(([x, y, a, b]) => [x, y, a + 5, b + 5]), T.portal && [...T.portal, 76, 50]].filter(Boolean) };
  return { cv, block, bins, T, mini, w, h, field: id, name: F.n, mon, npc: (F.npc || []).map(n => ({ ...n })), rock };
}
// a common beast has just fallen at (x, y): now and then the elite of the ground answers. True when it comes
function c2Lure(mon, x, y, now, r = Math.random()) { const e = mon.find(w => w.boss && w.boss.lure); if (!e || !e.dead || r >= C2_ELITE.ch) return null; Object.assign(e, { dead: 0, hp: 1, x, y, hx: x, hy: y, aggro: 0, picked: 0, provoked: 0, ice: 0, burn: 0, till: now + C2_ELITE.stay }); return e; }
// it leaves when its time is up, unless someone is fighting it
const c2Gone = (mon, now) => { const e = mon.find(w => w.boss && w.boss.lure && !w.dead && !w.aggro && now > w.till); if (e) e.dead = 1e9; return e; };
{ const m = [{ boss: { lure: 1 }, dead: 1e9 }]; console.assert(!c2Lure(m, 5, 5, 0, .5) && c2Lure(m, 5, 6, 0, 0) && m[0].y === 6 && !m[0].dead && !c2Lure(m, 0, 0, 0, 0) && !c2Gone(m, 10) && c2Gone(m, 301) && m[0].dead, 'elite'); }
