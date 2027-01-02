// Bí tịch (Ahn 31/12: vũ khí không đi kèm chiêu, chiêu là học): the forty skills, each a book of its own that beasts and bosses leave behind.
// bt1..bt32 are the rows of Ahn's table, bt33 Bạch Kim Tam Long Phá, bt34..bt40 the seven of ours that weapons used to carry.
// id: [name, line, element, shape, % ATK a hit, hits, reach, sheet (fxsheets.js), marks, colour (QUAL in loot.js), realm that can use it, the weapon that carried it]
// 100% ATK = one plain volley (WSK_ATK). shape: one = the foe alone; ring = all within reach of the foe; line = all on the way, reach wide; fan = three lanes (wskFan)
// colour: written 0 here and set below from the number of gifts (wskFeat), as for weapons and robes (byN in loot.js): 1 trắng ... 5 and more vàng; whatever asks for Nguyên Anh or more has at least four
// marks on the foe: slow, stun (seconds; half on a boss), dot [% ATK a second, seconds], pile (the dot adds up, three times at most), weak [share more it takes, seconds], push (px, minus pulls in), max (foes struck),
//   purge (a boss stops healing), noheal (its healing a third less, seconds)
// marks on the blow: pierce, beast, ghost, vsBoss, high (over 80% khí huyết), low (under half), lost (up to that much more as khí huyết runs out), crit (chance to double), haste (a crit gives back a quarter of the cost), burst (a kill bursts on those near)
// marks on the hero: heal, shield (shares of khí huyết), hot [share a second, seconds], mp (share of linh lực), mpHit (the same for each foe struck), up [share, seconds], dodge, guard [share, seconds], sure (the next blow crits), blink, thrift (cost times)
// The game has no armour, so xuyên giáp and phá giáp are that much more damage; nothing pushes, freezes or shields but the hero, so miễn đẩy lùi, miễn băng giá and phá khiên have nothing to act on yet.
'use strict';
const WSK = {
  bt1: ['Thanh Mộc Trảm', 'Vòng cung mộc khí, hồi 2% linh lực, +8% sát thương trong 3 giây.', 'moc', 'ring', 140, 1, 44, 'melee-blade-beam-slash', { mp: .02, up: [.08, 3] }, 0, [1, 0], 'g_moc'],
  bt2: ['Xích Hỏa Liêm Đao', 'Quét lửa hình bán nguyệt, thiêu đốt 20% ATK mỗi giây trong 3 giây.', 'hoa', 'ring', 165, 1, 56, 'fire-fire-pillar', { dot: [20, 3] }, 0, [1, 6], 'g_hoa'],
  bt3: ['Huyền Thiết Phá Sơn', 'Đập xuống đất, phá giáp 10% và đẩy lùi quái thường.', 'tho', 'ring', 190, 1, 64, 'xf-stone_spike', { weak: [.1, 3], push: 34 }, 0, [2, 0], 'g_huyen'],
  bt4: ['Hàn Băng Phiến Vũ', 'Quạt luồng tinh thể băng, làm chậm 2,5 giây.', 'thuy', 'line', 175, 1, 44, 'xf-frost_shard', { slow: 2.5 }, 0, [2, 2], 'g_bang'],
  bt5: ['Kim Lân Phá Giáp', 'Đâm thẳng xuyên thấu, xuyên giáp 15%, +20% sát thương lên yêu thú.', 'kim', 'line', 210, 1, 26, 'dt-kiem', { pierce: .15, beast: .2 }, 0, [3, 0], 'g_lan'],
  bt6: ['U Minh Phệ Hồn', 'Xoáy hồn phách hút địch lại, giảm 12% phòng thủ, hồi 1% linh lực mỗi mục tiêu trúng đòn.', 'ma', 'ring', 185, 1, 80, 'tr-hon', { push: -30, weak: [.12, 4], mpHit: .01 }, 0, [3, 1], 'g_uminh'],
  bt7: ['Thiên Cương Khai Địa', 'Bổ rìu chấn động quanh mục tiêu, choáng 1,2 giây, +10% sát thương khi khí huyết trên 80%.', 'tho', 'ring', 240, 1, 110, 'nature-earth-spike', { stun: 1.2, high: .1 }, 0, [3, 3], 'g_cuong'],
  bt8: ['Tử Tiêu Lôi Ngục', 'Trận lôi đánh lan 5 mục tiêu, tê liệt 1 giây. Chí mạng thì hồi chiêu nhanh hơn 1 giây.', 'loi', 'ring', 250, 1, 90, 'tr-loi', { stun: 1, max: 5, crit: .18, haste: 1 }, 0, [4, 0], 'g_loi'],
  bt9: ['Thanh Liên Song Trảm', 'Hai đạo kiếm khí hoa sen đan chéo, +15% né trong 2 giây.', 'moc', 'line', 145, 2, 28, 'xf-lotus', { dodge: [.15, 2], heal: .03 }, 0, [4, 1], 'g_lien'],
  bt10: ['Huyết Sát Đoạt Mệnh', 'Hút 10% khí huyết, xuất huyết 3 giây, càng mất máu đánh càng đau.', 'ma', 'one', 270, 1, 0, 'melee-blood-slash', { heal: .1, dot: [20, 3], lost: .3, pierce: .1, crit: .15 }, 0, [4, 2], 'g_sat'],
  bt11: ['Cực Cảnh Diệt Hồn', 'Bộc phát Huyết Thiêu, xuyên giáp 22%, nổ máu lan khi hạ gục.', 'ma', 'one', 310, 1, 0, 'impacts-crit-hit', { pierce: .22, burst: 60, heal: .03, dot: [15, 3] }, 0, [5, 0], 'g_kich'],
  bt12: ['Vạn Thú Triệu Lai', 'Linh ảnh yêu thú cắn xé, trói chân 2 giây, hồi 8% khí huyết.', 'moc', 'ring', 280, 1, 70, 'xf-tiger_claw', { stun: 2, heal: .08, slow: 3 }, 0, [5, 1], 'g_roi'],
  bt13: ['Tinh Thần Vẫn Lạc', 'Mưa sao băng diện rộng, khiên Tinh Quang bằng 10% khí huyết.', 'tinh', 'ring', 80, 4, 90, 'tr-sao', { shield: .1, stun: .5 }, 0, [5, 3], 'g_truong'],
  bt14: ['Hư Không Đoạn Nhai', 'Dịch chuyển tới chém rách không gian, xuyên giáp 25%, giảm 35% hồi máu của địch.', 'tinh', 'line', 350, 1, 40, 'dt-rift', { pierce: .25, blink: 1, noheal: 5 }, 0, [6, 0], 'g_dao'],
  bt15: ['Thái Dương Chân Hỏa', 'Nổ vòng sáng thái dương quanh mục tiêu, +40% sát thương lên Ma và Quỷ.', 'hoa', 'ring', 380, 1, 130, 'tr-duong', { ghost: .4, dot: [20, 3], weak: [.1, 3] }, 0, [6, 1]],
  bt16: ['Cửu U Hắc Diễm', 'Sóng hắc diễm xuyên 30% giáp, hút 10% khí huyết, giảm 20% phòng thủ.', 'ma', 'line', 410, 1, 48, 'dt-flame', { pierce: .3, heal: .1, weak: [.2, 4], dot: [20, 3] }, 0, [6, 3]],
  bt17: ['Hỗn Độn Khai Thiên', 'Kiếm khí hỗn độn xóa phép hồi máu của địch, giảm 20% sát thương nhận trong 3 giây.', 'tinh', 'line', 460, 1, 48, 'dt-twin', { purge: 1, guard: [.2, 3], pierce: .2, slow: 2 }, 0, [7, 0]],
  bt18: ['Cổ Thần Phá Tinh', 'Địa chấn khắp màn hình, choáng 1,8 giây, +40% sát thương lên boss.', 'tho', 'ring', 500, 1, 480, 'tr-quyen', { stun: 1.8, vsBoss: .4, weak: [.15, 4], push: 40 }, 0, [7, 0]],
  bt19: ['Vô Cực Kiếm Trận', 'Kiếm trận tự động trảm kích, hồi 20% linh lực, đòn kế tiếp chắc chắn chí mạng.', 'tinh', 'ring', 110, 5, 90, 'tr-kiem', { mp: .2, sure: 1, crit: .2 }, 0, [7, 2]],
  bt20: ['Đạp Thiên Nhất Kiếm', 'Kiếm khí xuyên cả bản đồ, xuyên giáp 50%.', 'kim', 'line', 680, 1, 60, 'dt-thien', { pierce: .5, far: 2000, crit: .25, weak: [.2, 4], slow: 2 }, 0, [7, 3]],
  bt21: ['Tinh Vân Xuyên Phá', 'Giáo tinh vân xoáy xuyên thấu, vệt sao để lại làm chậm địch.', 'tinh', 'line', 340, 1, 34, 'dt-star', { slow: 3, pierce: .1, weak: [.1, 3] }, 0, [5, 3]],
  bt22: ['Thái Bạch Kiếm Trận', 'Bốn phi kiếm vây chém mục tiêu, xuyên giáp 18%.', 'kim', 'ring', 65, 4, 110, 'tr-kiemtran', { pierce: .18, guard: [.1, 3] }, 0, [4, 0]],
  bt23: ['Vạn Mộc Trường Sinh', 'Hào quang sinh mệnh hồi 2,5% khí huyết mỗi giây trong 4 giây, trói chân địch.', 'moc', 'ring', 190, 1, 110, 'tr-moc', { hot: [.025, 4], stun: 1.5, slow: 2.5 }, 0, [4, 1]],
  bt24: ['Huyền Minh Hàn Triều', 'Sóng hàn triều quanh mục tiêu, đóng băng 1,5 giây rồi làm chậm.', 'thuy', 'ring', 240, 1, 110, 'ice-frost-nova', { stun: 1.5, slow: 3.5, weak: [.1, 3] }, 0, [4, 0], 'phienlam'],
  bt25: ['Phần Thiên Hỏa Hải', 'Biển lửa quanh mục tiêu thiêu đốt 4 giây, +15% sát thương khi khí huyết dưới một nửa.', 'hoa', 'ring', 290, 1, 120, 'tr-haihoa', { dot: [20, 4], low: .15, weak: [.1, 3] }, 0, [4, 2]],
  bt26: ['Hậu Thổ Bất Động', 'Khiên đá bằng 18% khí huyết, chấn động làm choáng 0,6 giây.', 'tho', 'ring', 220, 1, 110, 'tr-khien', { shield: .18, stun: .6, guard: [.15, 3] }, 0, [4, 2]],
  bt27: ['Canh Kim Phù Kiếm', 'Ba đạo phù kiếm xuyên thấu, 20% chí mạng.', 'kim', 'line', 73, 3, 28, 'dt-phu', { crit: .2 }, 0, [3, 0]],
  bt28: ['Mộc Phược Hồn Phù', 'Dán phù dây leo trói 2 giây, độc cộng dồn và hút lại khí huyết.', 'moc', 'one', 180, 1, 0, 'nature-vine-snare', { stun: 2, dot: [15, 3], pile: 1, heal: .03 }, 0, [3, 1], 'thapluc'],
  bt29: ['Huyền Thủy Băng Ấn', 'Mảnh băng nảy thêm 2 mục tiêu, làm chậm, tốn ít linh lực hơn 10%.', 'thuy', 'ring', 200, 1, 90, 'tr-bangan', { slow: 2.5, max: 3, thrift: .9 }, 0, [3, 0], 'thaplam'],
  bt30: ['Xích Viêm Bạo Phù', 'Trận phù lửa nổ lan, thiêu đốt 4 giây, giảm 10% phòng thủ.', 'hoa', 'ring', 245, 1, 70, 'tr-phu', { dot: [20, 4], weak: [.1, 4] }, 0, [3, 2]],
  bt31: ['Trấn Nhạc Thạch Ấn', 'Ấn đá từ trên cao đè xuống, choáng 1 giây, bớt 15% sát thương nhận trong 3 giây.', 'tho', 'ring', 210, 1, 64, 'tr-an', { stun: 1, guard: [.15, 3] }, 0, [3, 3]],
  bt32: ['Vạn Tượng Đồng Quy', 'Năm linh châu hợp nhất nổ đa hệ, hồi 5% khí huyết và linh lực, bớt 25% sát thương nhận trong 3 giây.', 'tinh', 'ring', 84, 5, 100, 'tr-amduong', { heal: .05, mp: .05, guard: [.25, 3] }, 0, [6, 0]],
  bt33: ['Bạch Kim Tam Long Phá', 'Ba luồng chưởng hình rồng bạch kim lao theo hình quạt hẹp, xuyên qua mục tiêu, mỗi mục tiêu sau yếu đi 30%. Toái Giáp: địch chịu thêm 15% sát thương trong 4 giây; chí mạng xuyên thêm giáp. Cả ba rồng trúng một mục tiêu thì nó bị khựng, đẩy lùi và nổ kiếm khí ra xung quanh.', 'kim', 'fan', 110, 1, 24, 'impacts-magic-hit', { weak: [.15, 4], crit: .2, crush: .3, stun: .6, push: 26, blast: [60, 56] }, 0, [4, 0]],
  bt34: ['Liên Hoàn Tam Trảm', 'Ba nhát kiếm nối nhau.', 'kim', 'one', 45, 3, 0, 'melee-x-slash', {}, 0, [1, 1], 'thanhcuong'],
  bt35: ['Xích Đồng Phá Quân', 'Kiếm quang xẻ một đường thẳng, để lại vết cháy.', 'hoa', 'line', 150, 1, 26, 'dt-arrow', { dot: [10, 2] }, 0, [1, 3], 'xichdong'],
  bt36: ['Huyền Thiết Đoạn Nhạc', 'Kiếm khí nặng bổ xuống, đất quanh mục tiêu nứt ra.', 'tho', 'ring', 165, 1, 60, 'tr-doan', { stun: .8 }, 0, [1, 6], 'huyenthiet'],
  bt37: ['Tử Lôi Liên Phù', 'Ba lá lôi phù gọi sét đánh lan.', 'loi', 'ring', 58, 3, 60, 'tr-loiphu', { stun: .4 }, 0, [1, 6], 'thaptim'],
  bt38: ['Âm Phong Quét Hồn', 'Gió âm quanh mục tiêu thổi bật kẻ địch.', 'ma', 'ring', 140, 1, 110, 'wind-tornado', { push: 34, slow: 2 }, 0, [1, 1], 'phienluc'],
  bt39: ['Vạn Quỷ Dạ Hành', 'Bầy quỷ tràn qua, hút khí huyết về.', 'ma', 'ring', 100, 2, 66, 'tr-quy', { heal: .05 }, 0, [1, 6], 'phientim'],
  bt40: ['Chấn Nhạc Nhất Kích', 'Đất quanh mục tiêu rung lên, làm choáng cả đám.', 'tho', 'ring', 180, 1, 100, 'tr-chan', { stun: 1 }, 0, [2, 3], 'g_nhac'],
  // chapter III: the Sở Vương's sword art, and the red art put together from three torn pages (ch3end.js); no beast's roll leaves them
  bt41: ['Chấp Niệm Kiếm', 'Chấp niệm Sở Vương hóa kiếm, hai vòng chém quanh địch.', 'ma', 'ring', 260, 2, 80, 'tr-niem', { heal: .06, pierce: .2, ghost: .3 }, 0, [5, 0]],
  bt42: ['Hóa Thần Quyết', 'Thần hồn xuất khiếu, ba lượt sao giáng khắp quanh địch.', 'tinh', 'ring', 150, 3, 120, 'tr-thanhon', { stun: .8, crit: .2, heal: .08, shield: .1 }, 0, [5, 0]],
};
const BT_ONLY = { bt41: 'Rơi từ Sở Vương Chấp Niệm trong U Minh Sở Miếu (5%).', bt42: 'Ghép 3 Tàn Trang Hóa Thần Quyết ở Thợ rèn Sở Cổ; Tàn Trang rơi từ Hàn Uyên Băng Hoàng.' };
// no wait between casts (Ahn 31/12: linh lực is the price); a foe cannot be held for good because stun and root leave it immune for a while (stunFor in index.html)
const WSK_ATK = 32; // four flying swords of 8
const WSK_MAX = 3, WSK_UP = .2; // the same book again: the skill climbs a tầng, a fifth stronger each
const WSK_KEYS = 5; // key slots 1 to 5, each holding any skill the player picks
const WSK_COL = { kim: '#ffe9a0', moc: '#7ae8a0', thuy: '#a8e4ff', hoa: '#ff8a40', tho: '#ffc060', loi: '#c090ff', ma: '#ff5a6a', tinh: '#a8c0ff' };
const GHOSTS = /^(thima|lamthi|hacquy|tuthan|oanhon|daxoa|hoama|jiangshi|hoatinh|hoanguyen|nh_kim|thigiao|laohuyet|hc_|ct_|c2_ta|tamdien)/; // the dead, demons and devils
const wskMul = t => 1 + WSK_UP * (Math.min(WSK_MAX, Math.max(1, t | 0)) - 1);
// the price as a share of the pool, by what the skill does (its damage, reaching many, each gift, what it heals); wskMp turns it into points
// (what a skill gives back is a gift like any: castWep never returns more than half the price)
// linh lực in fixed points (Ahn 31/12: every skill in points, none in %, balanced by realm): wskPct of the pool a hero has on reaching the skill's own realm, so a skill is dear when new and grows cheap as the pool grows
const mpAt = (r, s) => 40 + 18 * (r === 0 ? 0 : r === 1 ? 1 + s : 11 + (r - 2) * 4 + s); // the base pool at a realm and stage, as mpBase in index.html has it
const wskMp = k => Math.max(3, Math.round(wskPct(k) * mpAt(...WSK[k][10]) / 100));
function wskPct(k) {
  const [, , , shape, pct, n, , , E] = WSK[k], gifts = Object.keys(E).filter(m => !['max', 'far', 'thrift', 'pile', 'haste'].includes(m)).length;
  return Math.max(3, Math.round((pct * n * (shape === 'fan' ? 3 : 1) / 60 + (shape === 'one' ? 0 : 1) + gifts * .5 + ((E.heal || 0) + (E.shield || 0) + (E.hot ? E.hot[0] * E.hot[1] : 0)) * 10) * (E.thrift || 1)));
}
// every gift of a skill in words: their number is its colour, and the list is what the player reads
const pc_ = x => String(Math.round(x * 1000) / 10).replace('.', ',') + '%', sec_ = x => String(x).replace('.', ',') + ' giây';
const WSK_SAY = { slow: v => `làm chậm ${sec_(v)}`, stun: v => `choáng ${sec_(v)}`, dot: v => `gây thương tích ${v[0]}% ATK mỗi giây trong ${sec_(v[1])}`, pile: () => 'thương tích cộng dồn 3 lần', weak: v => `giảm ${pc_(v[0])} phòng thủ địch trong ${sec_(v[1])}`,
  push: v => v < 0 ? 'hút địch lại gần' : 'đẩy lùi', purge: () => 'xóa phép hồi máu của địch', noheal: () => 'giảm 35% hồi máu của địch', pierce: v => `xuyên giáp ${pc_(v)}`, beast: v => `+${pc_(v)} lên yêu thú`, ghost: v => `+${pc_(v)} lên Ma, Quỷ`, vsBoss: v => `+${pc_(v)} lên boss`,
  high: v => `+${pc_(v)} khi máu trên 80%`, low: v => `+${pc_(v)} khi máu dưới một nửa`, lost: () => 'càng mất máu đánh càng đau', crit: v => `${pc_(v)} chí mạng`, haste: () => 'chí mạng thì hoàn 25% linh lực', burst: () => 'hạ gục thì nổ lan', crush: () => 'chí mạng xuyên thêm giáp', blast: () => 'nổ kiếm khí ra xung quanh',
  heal: v => `hồi ${pc_(v)} khí huyết`, shield: v => `khiên ${pc_(v)} khí huyết`, hot: v => `hồi ${pc_(v[0])} khí huyết mỗi giây trong ${sec_(v[1])}`, mp: v => `hồi ${pc_(v)} linh lực (tối đa nửa phần tốn)`, mpHit: v => `hồi ${pc_(v)} linh lực mỗi mục tiêu (tối đa nửa phần tốn)`, up: v => `+${pc_(v[0])} sát thương trong ${sec_(v[1])}`,
  dodge: v => `+${pc_(v[0])} né trong ${sec_(v[1])}`, guard: v => `bớt ${pc_(v[0])} sát thương nhận trong ${sec_(v[1])}`, sure: () => 'chiêu sau chắc chắn chí mạng', blink: () => 'dịch chuyển tới mục tiêu', thrift: v => `tốn ít linh lực hơn ${pc_(1 - v)}` };
const wskFeat = k => { const [, , , shape, , n, R, , E] = WSK[k]; return [shape === 'one' ? '' : shape === 'line' ? (E.far ? 'xuyên cả bản đồ' : 'xuyên thẳng một hàng') : shape === 'fan' ? 'xuyên qua, yếu dần 30%' : E.max ? `đánh lan ${E.max} mục tiêu` : R > 200 ? 'đánh khắp màn hình' : 'đánh lan', n > 1 ? `${n} nhát liên tiếp` : '', ...Object.keys(E).filter(m => WSK_SAY[m]).map(m => WSK_SAY[m](E[m]))].filter(Boolean); };
for (const k in WSK) WSK[k][9] = byN(wskFeat(k).length);
const wskText = k => { const r = WSK[k], F = wskFeat(k); return `${r[3] === 'fan' ? '3 rồng, mỗi rồng ' : r[5] > 1 ? r[5] + '×' : ''}${r[4]}% ATK, tốn ${wskMp(k)} linh lực. ${F.length} tính năng: ${F.join('; ')}.`; };
// who is struck: L foes, w the one aimed at, h the hero
function wskHits(k, L, w, h) {
  const [, , , shape, , , R, , E] = WSK[k], near = (o, c) => Math.hypot(o.x - c.x, o.y - c.y) <= R; if (shape === 'one') return [w]; if (shape === 'fan') return [...wskFan(L, w, h).keys()];
  const dx = w.x - h.x, dy = w.y - h.y, D = Math.hypot(dx, dy) || 1, len = Math.max(D, E.far || 200);
  const hit = L.filter(o => o === w || (shape === 'ring' ? near(o, w) : (() => { const px = o.x - h.x, py = o.y - h.y, a = (px * dx + py * dy) / D; return a > 0 && a <= len && Math.abs(px * dy - py * dx) / D <= R; })()));
  return E.max && hit.length > E.max ? hit.sort((a, b) => (b === w) - (a === w) || Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y)).slice(0, E.max) : hit;
}
// the three dragons: lanes a little apart, each going through whoever is on it, .7 of its strength left after each. foe -> [dragons that struck it, their strength together]
const FAN = [-.2, 0, .2], FAN_LEN = 260, FAN_KEEP = .7;
function wskFan(L, w, h) {
  const M = new Map(), a0 = Math.atan2(w.y - h.y, w.x - h.x), R = WSK.bt33[6];
  for (const da of FAN) { const c = Math.cos(a0 + da), s = Math.sin(a0 + da), at = o => (o.x - h.x) * c + (o.y - h.y) * s;
    L.filter(o => { const a = at(o); return (a > 0 && a <= FAN_LEN && Math.abs((o.x - h.x) * s - (o.y - h.y) * c) <= R) || (o === w && !da); }).sort((p, q) => at(p) - at(q)).forEach((o, i) => { const v = M.get(o) || [0, 0]; M.set(o, [v[0] + 1, v[1] + FAN_KEEP ** i]); }); }
  return M;
}

// ---------- where the books fall ----------
const wskQ = k => WSK[k][9], wskLvAt = k => heroLvOf(...WSK[k][10]), wskSoon = k => WSK[k][10][0] > GEAR_OPEN; // the rest waits, ready, with its chapter
const BT_MOB = [.012, .006, .002], BT_KING = [.05, .085], BT_KING_GOLD = [.006, .012], BT_ELITE = [[.02, .035], [.06, .10]]; /* purple and up cut by about 40% on 2/1/2027, like the gear (loot.js) */ // a common beast's white, green, blue book; a king's purple; an elite's gold, then purple
// have: { id: tầng }. A book of colour q for a beast of level L: one not yet at its last tầng if there is any. null: none of that colour at that level
function wskPick(L, q, have, rnd = Math.random) {
  const P = Object.keys(WSK).filter(k => (wskQ(k) === q || (q === 4 && wskQ(k) === 5)) && !BT_ONLY[k] && !wskSoon(k) && wskLvAt(k) <= L + 2), T = P.filter(k => (have[k] | 0) < WSK_MAX), N = T.length ? T : P; return N.length ? N[rnd() * N.length | 0] : null;
}
function wskRoll(rank, L, have, rnd = Math.random) {
  let r = rnd(), q; const best = q => { for (; q >= 0; q--) { const k = wskPick(L, q, have, rnd); if (k) return k; } return null; };
  if (!rank) { for (q = 0; q < 3; q++) { if (r < BT_MOB[q]) return wskPick(L, q, have, rnd); r -= BT_MOB[q]; } return null; }
  if (rank === 1) { const g = byLv(...BT_KING_GOLD, L); if (r < g) return wskPick(L, 4, have, rnd); r -= g; return r < byLv(...BT_KING, L) ? best(3) : null; }
  const gold = byLv(...BT_ELITE[0], L); return r < gold ? best(4) : r < gold + byLv(...BT_ELITE[1], L) ? best(3) : null;
}
const wskFrom = k => BT_ONLY[k] ? BT_ONLY[k] : wskSoon(k) ? 'Mở ở chương sau.' : `Rơi từ ${[...BT_MOB.map((p, q) => `quái thường (${QUAL[q][1]} ${String(p * 100).replace('.', ',')}%)`), 'Quái Vương (8–14%)', 'Tinh Anh, boss SĂN, boss theo giờ (3–6%), Quái Vương (1–2%)'][Math.min(4, wskQ(k))]}${wskQ(k) === 3 ? ', Tinh Anh và boss SĂN (10–16%)' : ''}, bãi từ cấp ${Math.max(1, wskLvAt(k) - 2)}.`;
for (const k in WSK) { const [n, , he, , , , , , , q, at] = WSK[k], bk = { thuy: 'bang', ma: 'kiem', tinh: 'phong' }[he] || he; ITEM[k] = [`Bí tịch ${n}`, `bk:${bk}:${Math.min(3, q)}`, `${qText(q)}, dùng từ ${rname(...at)}. ${wskText(k)} ${wskFrom(k)}`]; }
{ const i0 = itemIcon; itemIcon = k => { if (!WSK[k]) return i0(k); if (window.btIcon) return btIcon(WSK[k][2], WSK[k][9]); const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 40; q.imageSmoothingEnabled = false; q.drawImage(i0(k), 0, 0, 40, 40); return c; }; } // the bamboo scroll: btIcon(element, colour) draws it, the old manuals' picture stands in where there is none

// what an old save knew by its weapons, it knows by the book: { id: tầng } from the weapons held and their old tầng
const wskOfOld = (weps, lv) => { const o = {}; for (const k in WSK) if (WSK[k][11] && weps.includes(WSK[k][11])) o[k] = Math.max(1, (lv || {})[WSK[k][11]] | 0); return o; };

{ const o = (x, y) => ({ x, y }), h = o(0, 0), a = o(100, 0), b = o(150, 10), c = o(-50, 0), d = o(100, 50), n = (k, w) => wskHits(k, [a, b, c, d], w, h).length, F = wskFan([a, b, c, d], a, h);
  console.assert(n('bt5', a) === 2 && n('bt10', a) === 1 && n('bt6', a) === 3 && wskHits('bt29', [d, c, b, o(110, 0), a], a, h)[0] === a && wskHits('bt29', [d, c, b, o(110, 0), a], a, h).length === 3 && n('bt40', a) === 2 && wskMul(0) === 1 && wskMul(9) === 1.4, 'skills');
  console.assert(F.get(a)[0] === 3 && F.get(a)[1] === 3 && F.get(b)[1] < F.get(b)[0] && !F.has(c), 'three dragons');
  console.assert(Object.keys(WSK).length === 42 && Object.values(WSK).every(r => FXS[r[7]] && WSK_COL[r[2]]) && Object.keys(WSK).every(k => wskMp(k) >= 3 && wskMp(k) <= 120) && mpAt(3, 3) === 364 && wskMp("bt1") === 3, 'skill rows and prices');
  console.assert(Object.values(WSK).every(r => r[10][0] < 4 || r[9] >= 3) && Object.keys(WSK).every(k => Object.keys(WSK[k][8]).every(m => WSK_SAY[m] || m === 'max' || m === 'far')) && new Set(Object.keys(WSK).filter(k => !wskSoon(k)).map(wskQ)).size === 6, 'colours of the skills'); const old = wskOfOld(['g_moc', 'thapluc'], { g_moc: 3 }); console.assert(old.bt1 === 3 && old.bt28 === 1 && Object.keys(old).length === 2, 'old skills kept');
  const seen = new Set(); for (const L of [1, 8, 14, 15, 18, 22, 24, 28]) for (const rk of [0, 1, 2]) for (let i = 0; i < 40; i++) for (const lo of [.001, .015, .019, .035, .07]) { let t = 0; const k = wskRoll(rk, L, {}, () => t++ ? (i + .5) / 40 : lo); if (k) seen.add(k); }
  console.assert(seen.size === Object.keys(WSK).filter(k => !wskSoon(k) && !BT_ONLY[k]).length, 'every open book falls somewhere', seen.size); }
