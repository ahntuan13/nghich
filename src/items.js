// Grades, tâm pháp and thân pháp manuals (bí tịch), materials, bosses and the beasts of each realm. Own names and numbers;
// the reference game only showed what kinds of things such a game needs.
'use strict';
// four grades, each covering two realms
const GRADES = [['Phàm phẩm', '#b8b0a0', [1, 0]], ['Linh phẩm', '#5ac07a', [2, 0]], ['Địa phẩm', '#5a9aff', [4, 0]], ['Thiên phẩm', '#f0c040', [6, 0]]];
const HE = { kim: ['Kim', '#e8d070'], moc: ['Mộc', '#6ac04a'], bang: ['Băng', '#7ac8f0'], hoa: ['Hỏa', '#f0703a'], tho: ['Thổ', '#c09a5a'], loi: ['Lôi', '#b0a0ff'], phong: ['Phong', '#9ae8b0'], kiem: ['Kiếm', '#c8d8e8'] };
// tâm pháp: help meditation; thân pháp: help the body
const PASSIVES = [
  ['tp_dankhi', 'Dẫn Khí Quyết', 0, 'Tâm pháp nhập môn: biết ngồi thiền.', 'Thư Tử Vân, nhặt bên thác trong thôn.'],
  ['tp_tunguyen', 'Tụ Nguyên Quyết', 1, 'Tâm pháp: ngồi thiền nhanh thêm 25%.', 'Quái Vương Động Hỏa Thú tầng 2 rơi 8%, Chưởng môn Hỏa Quốc 10%.'],
  ['tp_thaihu', 'Thái Hư Tâm Pháp', 2, 'Tâm pháp: ngồi thiền nhanh thêm 50%.', 'Tinh Anh ở ba bãi chương II rơi 6–12%, Chưởng môn Đấu Tà 10%.'],
  ['tp_honnguyen', 'Hỗn Nguyên Đạo Kinh', 3, 'Tâm pháp: ngồi thiền nhanh thêm 90%.', 'Tiên môn ở Thiên Vận tinh (chương 5).'],
  ['tp_kimcang', 'Kim Cang Thể', 1, 'Thân pháp: giảm 15% sát thương nhận vào.', 'Rơi từ Man Ngưu Vương, Quái Vương và Tinh Anh chương II (hiếm).'],
  ['tp_hoixuan', 'Thanh Mộc Hồi Xuân', 0, 'Thân pháp: khí huyết hồi nhanh gấp đôi khi không đánh nhau.', 'Đan sư Hằng Hà, đổi bằng 10 Linh Chi.'],
];
// materials dropped by beasts and bosses: key, name, icon shape, colour, use
const MATS = [
  ['dasoi', 'Da sói', 'hide', '#8a8a92', 'Rơi từ sói gió. Đan sư Huyệt Phù và Trưởng lão Âm Phiến cần lúc mới nhập môn.'], ['ngugiac', 'Ngưu giác', 'horn', '#e8dcc0', 'Sừng yêu ngưu, luyện Kim Cang đan.'],
  ['xadam', 'Xà đảm', 'gall', '#3aa86a', 'Mật rắn xanh, luyện giải độc đan.'], ['bucdu', 'Bức dực', 'wing', '#5a3a4a', 'Cánh dơi máu, làm bùa ẩn thân.'],
  ['huyettinh', 'Huyết tinh', 'gem', '#e0303a', 'Tinh thể máu của yêu thú đầu đàn. Luyện vũ khí Huyết Văn.'], ['langnha', 'Lang vương nha', 'fang', '#f4ecd8', 'Nanh sói vương, cực bền. Rèn Hàn Ảnh kiếm.'],
  ['thietkhoang', 'Thiết khoáng', 'ore', '#8a96a6', 'Quặng sắt có linh khí, rèn vũ khí phàm phẩm.'], ['trumao', 'Trư mao cương', 'hide', '#3a3030', 'Lông cứng của heo yêu, làm bút phù.'],
  ['daho', 'Da bạch hổ', 'hide', '#e4e8ee', 'Da hổ trắng vằn đen, may giáp nhẹ chịu đòn.'], ['tonhen', 'Tơ bạch chu', 'gem', '#d8f4ec', 'Tơ nhện bạch dai như dây cung, dệt bùa trói.'],
  ['nganmao', 'Ngân mao', 'hide', '#b8b0d0', 'Lông bờm bạc của Ngân Mao Hống, làm chổi phù.'], ['madu', 'Ma báo dực', 'wing', '#5a3088', 'Cánh Song Dực Ma Báo, làm bùa phi hành.'],
];
// bosses of chapter 1: key, beast art, name, level, map, x, y, scale, drops [item, chance][], tier (BOSS_TIER)
const BOSSES = [
  ['b_tru', 'boar', 'Hắc Mao Trư Vương', 4, 'heo', 0, 0, 2, [['trumao', 1], ['yeudan1', .6], ['thietkhoang', .5]], 0],
  ['b_nguu', 'bull', 'Man Ngưu Vương', 11, 'dong', 0, 0, 1, [['ngugiac', 1], ['tp_kimcang', .1], ['yeudan1', 1], ['robe_bach', 0.06]], 1],
  ['b_lang', 'blood', 'Huyết Lang Vương', 11, 'dong', 0, 0, 2, [['langnha', 1], ['huyettinh', .4], ['robe_bach', 0.06]], 1],
  // each beast ground has its own king, on the same map as its beasts (region = the ground's id; x, y are picked when the map is made)
  ['b_soi', 'grey', 'Phong Lang Vương', 2, 'soi', 0, 0, 2, [['nanhsoi', 1], ['dasoi', 1]], 0],
  ['b_gau', 'bear', 'Thạch Giáp Hùng Vương', 7, 'gau', 0, 0, 2, [['dagau', 1], ['yeudan1', .6], ['hungqua', .4], ['robe_hac', 0.08]], 1],
  ['b_xa', 'snake', 'Độc Nhãn Xà Vương', 9, 'ran', 0, 0, 2, [['xadam', 1], ['yeudan1', .6], ['xalinh', .4], ['robe_hac', 0.08]], 1],
  ['b_suong', 'frost', 'Hàn Sương Lang Vương', 6, 'song', 0, 0, 2, [['langnha', 1], ['yeudan1', .6], ['hungqua', .4], ['robe_tulan', .05], ['robe_hac', 0.08]], 1],
  // Huyệt Phù's red toad king guards the valley; the flood dragon sleeps at its far end, the valley's strongest
  ['b_thiem', 'toad_v', 'Kim Thiềm Vương', 7, 'thucoc', 0, 0, 1, [['yeudan1', 1], ['huyettinh', .5]], 1],
  ['b_giao', 'thuonggiao', 'Thương Giao', 8, 'thucoc', 0, 0, 1, [['yeudan1', 1], ['huyettinh', 1], ['ngugiac', .6], ['robe_lukim', .05]], 2],
  // Hằng Hà's back mountain: a red sword spirit king among the sword spirits
  // the beasts Ahn added: a white tiger king on the scree, a spider mother in the boar wood, a winged demon panther leading the howlers
  ['b_ho', 'hovuong', 'Hổ Vương', 7, 'gau', 0, 0, 2, [['daho', 1], ['yeudan1', .6], ['chuty', .4], ['robe_tulan', .06]], 1],
  ['b_chu', 'nhenbach', 'Bạch Chu Mẫu', 10, 'hangnhen', 0, 0, 2, [['tonhen', 1], ['yeudan1', .6], ['chuty', .4]], 1],
  ['b_bao', 'songduc', 'Song Dực Ma Báo', 11, 'dong', 0, 0, 1.5, [['madu', 1], ['huyettinh', .4], ['robe_kimgiap', .04], ['robe_bach', 0.06]], 1],
  ['b_kiem', 'kiemlinh_v', 'Huyết Kiếm Linh Vương', 3, 'rungcui', 0, 0, 1, [['yeudan1', 1], ['thietkhoang', .8]], 1],
  ['b_buc', 'bat', 'Huyết Bức Vương', 11, 'bucdoi', 0, 0, 2, [['bucdu', 1], ['huyettinh', .3], ['robe_bach', 0.06]], 1],
  // Ahn's black hell-hound: horns, a collar of gold bells, a tail of fire, loose among the graves
  ['b_cau', 'hacacau', 'Hắc A Cẩu', 9, 'modia', 0, 0, 1.5, [['yeudan1', 1], ['huyettinh', .6], ['xalinh', .4], ['robe_lukim', .05], ['robe_hac', 0.08]], 1],
  ['b_mang', 'snake', 'Thanh Lân Mãng', 11, 'hangnhac', 2060, 1880, 2, [['xadam', 1], ['yeudan1', 1], ['robe_kimgiap', .04]], 2],
  // hunt bosses and the sect masters can drop a Ngũ Hành Châu (orbDrop in index.html): a random one the player lacks, at ORB_DROP
  // hunt bosses (tier 3, 'săn'): one or two a chapter, far above their ground, left alone until struck, back after 15 minutes;
  // the realm each is meant for: Ngưng Khí late · Trúc Cơ ×3 · Kết Đan ×2 · Nguyên Anh (the hardest content this build has)
  ['b_oanhon', 'oanhon', 'Oán Hồn Nữ', 10, 'modia', 0, 0, 2, [['yeudan1', 1], ['huyettinh', 1], ['robe_tulan', .15]], 3],
  ['b_khoiloi', 'khoiloi', 'Khôi Lỗi Sư', 12, 'hangnhen', 0, 0, 2, [['yeudan1', 1], ['tonhen', 1], ['robe_lukim', .15], ['robe_xich', 0.06]], 3],
  ['b_hinhthien', 'hinhthien', 'Hình Thiên', 13, 'dong', 0, 0, 2.2, [['yeudan1', 1], ['huyettinh', 1], ['robe_kimgiap', .12], ['robe_xich', 0.06]], 3],
  ['b_daxoa', 'daxoa', 'Dạ Xoa', 14, 'bucdoi', 0, 0, 2, [['yeudan3', .6], ['huyettinh', 1], ['robe_xichlong', .1], ['robe_xich', 0.06]], 3],
  ['b_baohao', 'baohao', 'Bào Hào', 15, 'hoadong', 0, 0, 1.8, [['yeudan3', 1], ['huyettinh', 1], ['robe_xichlong', .12], ['robe_tu', 0.05]], 3],
  ['b_tamdien', 'tamdien', 'Tam Diện Quỷ Tướng', 16, 'song', 0, 0, 2.2, [['yeudan3', 1], ['robe_kimgiap', .15], ['robe_xichlong', .1], ['robe_tu', 0.05]], 3],
  ['b_tuonglieu', 'tuonglieu', 'Tương Liễu', 18, 'ran', 0, 0, 1.4, [['yeudan4', .5], ['yeudan3', 1], ['robe_xichlong', .2], ['robe_tu', 0.05]], 3],
];
const BOSS_RESPAWN = 180;
const ORB_DROP = { hunt: .3, cm: .1 }; // a hunt boss about one kill in three; a sect master, fought again every 15 minutes, one win in ten
// boss tiers: name, health as a multiple of a plain beast of the same level, bite as a multiple of its bite
const BOSS_TIER = [['thường', 1.5, 1.3], ['trung', 2, 1.6], ['cao', 2.5, 2], ['SĂN', 4, 2.6]];
const beastHp = lv => Math.round(80 * Math.pow(2.1, lv - 1));
// a boss should take about half a minute of auto-fight at the realm it is meant for (measured: ~110 dps at Ngưng Khí 3, ~340 at Trúc Cơ with the sect sword);
// its hp grows 1.36x a level, the same pace as the player's damage, not the 2.1x of plain beasts
const bossHp = (lv, tier) => Math.round(1373 * Math.pow(1.36, lv - 2) * [1, 1.3, 1.6, 3][tier]);
console.assert(bossHp(4, 1) > 3000 && bossHp(4, 1) < 3600, 'boss hp');
// what every beast leaves behind
const DROPS = { baho: [['daho', .4], ['yeudan1', .2]], nhenbach: [['tonhen', .4], ['yeudan1', .2]], nganmao: [['nganmao', .5], ['nanhsoi', .3]], songduc: [['madu', .5]], uminh: [['vay', .5], ['xadam', .4], ['yeudan1', .2]], grey: [['nanhsoi', .6], ['dasoi', .4]], frost: [['nanhsoi', .5], ['dasoi', .4]], blood: [['yeudan1', .35], ['dasoi', .5]], boar: [['thit', .6], ['trumao', .3]], bear: [['dagau', .5]], snake: [['vay', .5], ['xadam', .2]], mosquito: [['yeudan1', .15]], bat: [['yeudan1', .2], ['bucdu', .3]], spider: [['yeudan1', .2]], scorpion: [['yeudan1', .25], ['thietkhoang', .2]], bull: [['ngugiac', .4], ['yeudan1', .5]] };
// beasts of every realm: art key, name, level, where, tint (null = as drawn)
const BEAST_TIERS = [
  ['Phàm Nhân', [['grey', 'Sói gió', 1, 'Thôn dưới núi'], ['boar', 'Thiết bối trư', 1, 'Bãi heo rừng'], ['bat', 'Huyết bức', 11, 'Khe Huyết Bức'], ['spider', 'Độc chu', 2, 'Hang viên châu'], ['snake', 'Thanh lân xà', 2, 'Hốc rắn, rừng củi Hằng Hà']]],
  ['Ngưng Khí', [['frost', 'Hàn sương lang', 3, 'Bờ sông đông'], ['bear', 'Hắc nguyệt hùng', 3, 'Bãi gấu tây'], ['scorpion', 'Xích vĩ hạt', 3, 'Hẻm núi đông'], ['mosquito', 'Huyết văn', 4, 'Rừng bắc'], ['blood', 'Huyết lang', 4, 'Bên kia núi'], ['bull', 'Man ngưu yêu', 5, 'Mé đông']]],
  ['Trúc Cơ', [['bear', 'Thạch giáp hùng', 6, 'Hậu sơn các tông', '#8a96a6'], ['snake', 'Xích lân mãng', 7, 'Đầm Âm Phiến', '#e04a2a'], ['bat', 'Thiết dực bức', 7, 'Hang viên châu tầng sâu', '#3a3a4a'], ['grey', 'Phong lang', 8, 'Đất Huyệt Phù', '#6ad08a'], ['spider', 'Ngọc chu', 9, 'Hang viên châu tầng sâu', '#9ae8ff']]],
  ['Kết Đan', [['bull', 'Hỏa ngưu', 10, 'Hỏa Phần Quốc', '#ff6a2a'], ['scorpion', 'Băng yết', 11, 'Hỏa Phần Quốc, hang băng', '#7ad0ff'], ['boar', 'Phong địa trư', 12, 'Ngoại vi Tu Ma Hải', '#c09a5a'], ['blood', 'Huyết ma lang', 13, 'Loạn Tinh', '#a01020']]],
  ['Nguyên Anh', [['bear', 'Tuyết vực bạo hùng', 14, 'Tuyết Vực', '#e8f0f8'], ['snake', 'Giao long con', 15, 'Biển mây Sở Quốc', '#3a7ad0'], ['mosquito', 'Độc phong vương', 16, 'Rừng Sở Quốc', '#e0c030']]],
  ['Hóa Thần', [['bull', 'Địa hồn ngưu', 18, 'Chu Tước Quốc', '#6a4a2a'], ['bat', 'U minh bức', 19, 'Chu Tước mộ', '#5a2a8a']]],
  ['Anh Biến', [['frost', 'Lôi lang', 22, 'Lôi Tiên Điện', '#b0a0ff'], ['spider', 'Thiên ma chu', 24, 'Thiên Vận tinh', '#202030']]],
];

// ---------- icons ----------
const ICO = {};
function bookIcon(he, t) {
  const s = Spr(16, 16), C = ramp(...[0, 1, 2].map(i => '#' + hexv(HE[he][1]).map(v => Math.round(v * [.35, .6, .9][i]).toString(16).padStart(2, '0')).join(''))), B = hexv(GRADES[t][1]);
  s.rect(3, 1, 11, 14, (x, y) => x === 3 ? C[0] : y === 1 || y === 14 ? C[0] : C[1]); s.rect(4, 2, 1, 12, C[0]); s.rect(13, 2, 1, 12, hexv('#efe2c0'));
  s.rect(6, 4, 6, 7, (x, y) => (x === 6 || x === 11 || y === 4 || y === 10) ? B : C[2]);
  const m = hexv(HE[he][1]); s.rect(8, 6, 2, 3, m); s.px(7, 7, m); s.px(10, 7, m);
  for (let k = 0; k <= t; k++) s.px(6 + k * 2, 12, B);
  return s.done();
}
function matIcon(shape, col) {
  const s = Spr(16, 16), c = hexv(col), d = mixv(c, [0, 0, 0], .4), l = mixv(c, [255, 255, 255], .4);
  if (shape === 'hide') s.poly([[2, 4], [6, 2], [10, 3], [14, 2], [13, 8], [14, 13], [9, 12], [4, 14], [3, 9]], (nx, ny) => ny < -.3 ? l : nx > .3 ? d : c);
  if (shape === 'horn') s.poly([[3, 14], [5, 9], [9, 5], [13, 2], [12, 6], [8, 11], [6, 14]], (nx, ny) => nx < 0 ? l : c);
  if (shape === 'gall') { s.ell(8, 9, 5, 5, (nx, ny) => ny < -.3 ? l : nx > .3 ? d : c); s.rect(7, 2, 2, 4, d); }
  if (shape === 'wing') s.poly([[1, 6], [8, 3], [15, 6], [12, 9], [10, 7], [8, 11], [6, 7], [4, 9]], (nx, ny) => ny < -.2 ? l : c);
  if (shape === 'gem') s.poly([[8, 1], [14, 7], [8, 15], [2, 7]], (nx, ny) => ny < -.2 ? l : nx > 0 ? d : c);
  if (shape === 'fang') s.poly([[5, 2], [11, 2], [10, 8], [8, 15], [6, 8]], (nx) => nx < 0 ? l : c);
  if (shape === 'leaf') { s.poly([[3, 13], [6, 6], [11, 2], [14, 3], [12, 9], [6, 13]], (nx, ny) => ny < -.2 ? l : nx > .3 ? d : c); s.line(3, 14, 12, 4, d); }
  if (shape === 'root') { s.ell(8, 5, 3, 3, (nx, ny) => ny < -.3 ? l : c); for (const [x0, x1] of [[7, 4], [9, 12], [8, 8]]) s.line(x0, 7, x1, 14, d); s.rect(7, 1, 2, 2, hexv('#4aa04a')); }
  // a bottle: glass shoulders, the draught's colour inside, a cork; a mushroom: a lit cap on a pale stem
  if (shape === 'robe') { s.poly([[4, 2], [12, 2], [15, 7], [12, 8], [12, 15], [4, 15], [4, 8], [1, 7]], (nx, ny) => ny < -.5 ? l : nx > .4 ? d : c); s.line(8, 2, 8, 15, d); s.line(6, 2, 10, 6, hexv('#ffffff')); }
  if (shape === 'vial') { const g = hexv('#d8eef4'); s.rect(6, 1, 4, 2, hexv('#8a5a2a')); s.rect(7, 3, 2, 3, g); s.ell(8, 10, 5, 5, (nx, ny) => ny < -.45 ? g : Math.hypot(nx + .45, ny + .2) < .25 ? hexv('#ffffff') : nx > .35 ? d : ny < -.1 ? l : c); }
  if (shape === 'mush') { s.rect(7, 8, 3, 6, hexv('#efe6d4')); s.rect(9, 8, 1, 6, hexv('#c8bca4')); s.ell(8, 7, 6.5, 4, (nx, ny) => ny > .5 ? d : Math.hypot(nx + .3, ny + .4) < .3 ? hexv('#ffffff') : ny < -.2 ? l : c); s.px(5, 6, hexv('#ffffff')); s.px(10, 5, hexv('#ffffff')); }
  if (shape === 'pill') { s.ell(8, 9, 5.5, 5.5, (nx, ny) => Math.hypot(nx + .4, ny + .4) < .35 ? hexv('#ffffff') : ny < -.2 ? l : nx > .3 ? d : c); }
  if (shape === 'ore') { s.ell(8, 9, 6, 5, (nx, ny) => ny < -.3 ? l : nx > .3 ? d : c); for (const [x, y] of [[6, 8], [10, 10], [8, 6]]) s.px(x, y, hexv('#e8f0ff')); }
  return s.done();
}
// icons cut from Ahn's own pictures (img/items): the treasures and the pill against the tribulation
const IT_IM = {}; for (const k of ['huyenvu', 'danloi', 'tiloi', 'bothien', 'chau_moc', 'chau_thuy', 'chau_hoa', 'chau_kim', 'chau_tho', 'chau_all']) { const im = new Image(); im.src = (window.IT_IMG && IT_IMG[k]) || 'img/items/' + k + '.png'; IT_IM[k] = im; }
function itemIcon(k) {
  if (ICO[k]) return ICO[k];
  const ic = ITEM[k] ? ITEM[k][1] : 'stone';
  let c;
  if (ic.startsWith('img:')) { const im = IT_IM[ic.slice(4)], ref = matIcon('leaf', '#888888'); c = document.createElement('canvas'); c.width = ref.width; c.height = ref.height;
    if (!im || !im.complete || !im.naturalWidth) return c; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(im, 0, 0, c.width, c.height); return ICO[k] = c; } // not cached until the picture is in
  if (ic.startsWith('bk:')) { const [, he, t] = ic.split(':'); c = bookIcon(he, +t); }
  else if (ic.startsWith('m:')) { const [, sh, col] = ic.split(':'); c = matIcon(sh, col); }
  else if (ic === 'tp') c = bookIcon('kiem', 0);
  else c = ['chest', 'talisman', 'crystal', 'iceshard', 'jade', 'pill_g', 'pill_b', 'pill_r', 'core'].includes(ic) ? icon2(ic) : icon(ic);
  return ICO[k] = c;
}
// everything above becomes an item
for (const [k, n, t, d] of PASSIVES) ITEM[k] = [`Bí tịch ${n}`, `bk:kiem:${t}`, `${GRADES[t][0]}. ${d}`];
for (const [k, n, sh, col, d] of MATS) ITEM[k] = [n, `m:${sh}:${col}`, d];

// ---------- encyclopedia pages ----------
function CODEX_EXTRA(add) {
  for (const [k, art, n, lv, map, , , sc, drops, tier] of BOSSES) add('boss', n, `Boss · ${{ village: 'Thôn dưới núi', cave: 'Hang viên châu', hangnhac: 'Hằng Hà Phái' }[map] || (typeof FIELD !== 'undefined' && FIELD[map] ? FIELD[map].n : map)}`, () => W_BEAST(art), `Yêu thú đầu đàn cấp ${lv}, to gấp ${sc === 2 ? 'đôi' : 'rưỡi'} đồng loại. Hiện lại sau ${BOSS_RESPAWN / 60} phút.`, [['Cấp', 'Yêu thú cấp ' + lv], ['Bậc', `Boss ${BOSS_TIER[tier][0]} · ${bossHp(lv, tier).toLocaleString('vi-VN')} khí huyết`], ['Nơi gặp', { village: 'Thôn dưới núi', cave: 'Hang viên châu', hangnhac: 'Rừng củi Hằng Hà' }[map]], ['Rơi đồ', drops.map(([i, c]) => `${ITEM[i] ? ITEM[i][0].replace('Bí tịch ', '') : i} ${Math.round(c * 100)}%`).join(', ')]], 'Đánh bại để nhặt đồ rơi. Có thể đánh lại.');
  BEAST_TIERS.forEach(([realm, list]) => list.forEach(([art, n, lv, where, tint]) => add('beast', n, `Quái · ${realm}`, () => tint ? W_BEAST(art, tint) : W_BEAST(art), `Yêu thú cấp ${lv}, hợp tu sĩ ${realm}.`, [['Cấp', 'Yêu thú cấp ' + lv], ['Cảnh giới hợp', realm], ['Nơi gặp', where], ['Rơi đồ', (DROPS[art] || []).map(([i]) => ITEM[i] ? ITEM[i][0] : i).join(', ') || 'Linh thạch']], lv <= 5 ? 'Có trong bản này.' : 'Mở ở chương sau.')));
  for (const [k, n, sh, col, d] of MATS) add('item', n, 'Nguyên liệu', () => matIcon(sh, col), d, [['Loại', 'Nguyên liệu'], ['Công dụng', d]], 'Rơi từ yêu thú.');
}
// self-check: every drop names a known item, every boss uses a known beast drawing
(() => { for (const b of BOSSES) { for (const [i] of b[8]) console.assert(ITEM[i], 'boss drop', i); console.assert(BOSS_TIER[b[9]], 'boss tier', b[0]); } for (const k in DROPS) for (const [i] of DROPS[k]) console.assert(ITEM[i], 'drop', i); })();
