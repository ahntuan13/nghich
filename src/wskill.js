// The skill of each weapon (key 3; Ahn 31/12: chiêu thức riêng cho từng vũ khí). Rows marked with a number are that row of the sheet
// "Skill (32 Chiêu Thức)" in Ahn's Tong_Hop_20..._v7_CoSkill.xlsx: name, % ATK, linh lực and marks. The unnumbered seven have no row there
// and are ours. The other fifteen rows wait for weapons the game does not have yet. The three sect weapons keep theirs (bí tịch, giftHit).
// key: [name, line, shape, % ATK a hit, hits, reach, linh lực, sheet (fxsheets.js), marks]
// linh lực: the sheet's "Tốn mana", as a share of the pool (4 = 4%), so it weighs the same at every realm (Ahn: lượng linh lực, không phải hồi chiêu)
// 100% ATK = one plain volley (WSK_ATK). shape: one = the foe alone; ring = all within reach of the foe; nova = of the hero; line = all on the way, reach wide
// marks on the foe: slow, stun (seconds; half on a boss), dot [% ATK a second, seconds], weak [share more it takes, seconds], push (px, minus pulls in), max (foes struck)
// marks on the blow: pierce, beast, high (over 80% khí huyết), lost (up to that much more as khí huyết runs out), crit (chance to double), burst (a kill bursts on those near)
// marks on the hero: heal, shield (shares of khí huyết), mp (share of linh lực), mpHit (the same for each foe struck), up [share, seconds], dodge [chance, seconds], blink, thrift (cost times)
// The game has no armour, so xuyên giáp and phá giáp are that much more damage.
'use strict';
const WSK = {
  thanhcuong: ['Liên Hoàn Tam Trảm', 'Ba nhát kiếm nối nhau.', 'one', 45, 3, 0, 5, 'melee-x-slash', {}],
  xichdong: ['Xích Đồng Phá Quân', 'Kiếm quang xẻ một đường thẳng, để lại vết cháy.', 'line', 150, 1, 26, 6, 'melee-blade-beam-slash', { dot: [10, 2] }],
  huyenthiet: ['Huyền Thiết Đoạn Nhạc', 'Kiếm nặng bổ xuống, đất quanh mục tiêu nứt ra.', 'ring', 165, 1, 60, 7, 'nature-earth-spike', { stun: .8 }],
  thapluc: ['Mộc Phược Hồn Phù', 'Dán phù dây leo trói 2 giây, độc cộng dồn và hút lại khí huyết.', 'one', 180, 1, 0, 7, 'nature-vine-snare', { stun: 2, dot: [15, 3], heal: .03 }], // 28
  thaplam: ['Huyền Thủy Băng Ấn', 'Mảnh băng nảy thêm 2 mục tiêu, làm chậm, tốn ít linh lực hơn 10%.', 'ring', 200, 1, 90, 6, 'ice-frost-nova', { slow: 2.5, max: 3, thrift: .9 }], // 29
  thaptim: ['Tử Lôi Liên Phù', 'Ba lá lôi phù gọi sét đánh lan.', 'ring', 58, 3, 60, 7, 'lightning-lightning-strike', { stun: .4 }],
  phienluc: ['Âm Phong Quét Hồn', 'Gió âm quanh mình thổi bật kẻ địch.', 'nova', 140, 1, 110, 7, 'wind-tornado', { push: 34, slow: 2 }],
  phienlam: ['Huyền Minh Hàn Triều', 'Sóng hàn triều quanh mình, đóng băng 1.5 giây rồi làm chậm.', 'nova', 240, 1, 110, 9, 'ice-frost-nova', { stun: 1.5, slow: 3.5 }], // 24
  phientim: ['Vạn Quỷ Dạ Hành', 'Bầy quỷ tràn qua, hút khí huyết về.', 'ring', 100, 2, 66, 8, 'impacts-death-poof', { heal: .05 }],
  g_moc: ['Thanh Mộc Trảm', 'Vòng cung mộc khí, hồi nhẹ linh lực, +8% sát thương trong 3 giây.', 'ring', 140, 1, 44, 4, 'melee-blade-beam-slash', { mp: .02, up: [.08, 3] }], // 1
  g_hoa: ['Xích Hỏa Liêm Đao', 'Quét lửa hình bán nguyệt, thiêu đốt 20% ATK mỗi giây trong 3 giây.', 'ring', 165, 1, 56, 5, 'fire-fire-pillar', { dot: [20, 3] }], // 2
  g_huyen: ['Huyền Thiết Phá Sơn', 'Đập xuống đất, phá giáp 10% và đẩy lùi quái thường.', 'ring', 190, 1, 64, 6, 'xf-stone_spike', { weak: [.1, 3], push: 34 }], // 3
  g_bang: ['Hàn Băng Phiến Vũ', 'Quạt luồng tinh thể băng, làm chậm 2.5 giây.', 'line', 175, 1, 44, 6, 'xf-frost_shard', { slow: 2.5 }], // 4
  g_nhac: ['Chấn Nhạc Nhất Kích', 'Nện chùy, đất quanh mình rung lên, làm choáng cả đám.', 'nova', 180, 1, 100, 7, 'nature-earth-spike', { stun: 1 }],
  g_lan: ['Kim Lân Phá Giáp', 'Đâm thẳng xuyên thấu, xuyên giáp 15%, +20% sát thương lên yêu thú.', 'line', 210, 1, 26, 5, 'melee-blade-beam-slash', { pierce: .15, beast: .2 }], // 5
  g_uminh: ['U Minh Phệ Hồn', 'Xoáy hồn phách hút địch lại, giảm 12% phòng thủ, hồi linh lực theo số mục tiêu trúng.', 'ring', 185, 1, 80, 7, 'wind-tornado', { push: -30, weak: [.12, 4], mpHit: .01 }], // 6
  g_cuong: ['Thiên Cương Khai Địa', 'Bổ rìu chấn động quanh mình, choáng 1.2 giây, +10% sát thương khi khí huyết trên 80%.', 'nova', 240, 1, 110, 8, 'nature-earth-spike', { stun: 1.2, high: .1 }], // 7
  g_loi: ['Tử Tiêu Lôi Ngục', 'Trận lôi đánh lan 5 mục tiêu, tê liệt 1 giây. Chí mạng thì hồi chiêu nhanh hơn 1 giây.', 'ring', 250, 1, 90, 8, 'lightning-lightning-strike', { stun: 1, max: 5, crit: .18, haste: 1 }], // 8
  g_lien: ['Thanh Liên Song Trảm', 'Hai đạo kiếm khí hoa sen đan chéo, +15% né trong 2 giây.', 'line', 145, 2, 28, 6, 'xf-lotus', { dodge: [.15, 2] }], // 9
  g_sat: ['Huyết Sát Đoạt Mệnh', 'Hút 10% khí huyết, xuất huyết 3 giây, càng mất máu đánh càng đau.', 'one', 270, 1, 0, 7, 'melee-x-slash', { heal: .1, dot: [20, 3], lost: .3 }], // 10
  g_kich: ['Cực Cảnh Diệt Hồn', 'Bộc phát Huyết Thiêu, xuyên giáp 22%, nổ máu lan khi hạ gục.', 'one', 310, 1, 0, 9, 'impacts-crit-hit', { pierce: .22, dot: [20, 3], burst: 60 }], // 11
  g_roi: ['Vạn Thú Triệu Lai', 'Linh ảnh yêu thú cắn xé, trói chân 2 giây, hồi 8% khí huyết.', 'ring', 280, 1, 70, 10, 'xf-tiger_claw', { stun: 2, heal: .08 }], // 12
  g_truong: ['Tinh Thần Vẫn Lạc', 'Mưa sao băng diện rộng, khiên Tinh Quang bằng 10% khí huyết.', 'ring', 80, 4, 90, 10, 'xf-tribulation', { shield: .1 }], // 13
  g_dao: ['Hư Không Đoạn Nhai', 'Dịch chuyển tới chém rách không gian, xuyên giáp 25%.', 'line', 350, 1, 40, 9, 'melee-blade-beam-slash', { pierce: .25, blink: 1 }], // 14
};
const WSK_CD = 4; // seconds between two casts, the same for all: the sheet gives none, and with none a 2 s root would hold a foe for good
const WSK_ATK = 32; // four flying swords of 8
const WSK_MAX = 3, WSK_UP = .2; // the weapon falls again: the skill climbs a tầng, a fifth stronger each
const wskMul = t => 1 + WSK_UP * (Math.min(WSK_MAX, Math.max(1, t | 0)) - 1);
const wskText = k => { const r = WSK[k]; return r ? `Chiêu (phím 3) ${r[0]}: ${r[4] > 1 ? r[4] + '×' : ''}${r[3]}% ATK, tốn ${r[6]}% linh lực, hồi ${WSK_CD} giây. ${r[1]}` : ''; };
// who is struck: L foes, w the one aimed at, h the hero
function wskHits(k, L, w, h) {
  const [, , shape, , , R, , , E] = WSK[k], near = (o, c) => Math.hypot(o.x - c.x, o.y - c.y) <= R; if (shape === 'one') return [w];
  const dx = w.x - h.x, dy = w.y - h.y, D = Math.hypot(dx, dy) || 1, len = Math.max(D, 200);
  const hit = L.filter(o => o === w || (shape === 'ring' ? near(o, w) : shape === 'nova' ? near(o, h) : (() => { const px = o.x - h.x, py = o.y - h.y, a = (px * dx + py * dy) / D; return a > 0 && a <= len && Math.abs(px * dy - py * dx) / D <= R; })()));
  return E.max && hit.length > E.max ? hit.sort((a, b) => (b === w) - (a === w) || Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y)).slice(0, E.max) : hit;
}
{ const o = (x, y) => ({ x, y }), h = o(0, 0), a = o(100, 0), b = o(150, 10), c = o(-50, 0), d = o(100, 50), n = (k, w) => wskHits(k, [a, b, c, d], w, h).length;
  console.assert(n('g_lan', a) === 2 && n('g_sat', a) === 1 && n('g_uminh', a) === 3 && wskHits('thaplam', [d, c, b, o(110, 0), a], a, h)[0] === a && wskHits('thaplam', [d, c, b, o(110, 0), a], a, h).length === 3 && n('g_nhac', a) === 2 && wskMul(0) === 1 && wskMul(9) === 1.4, 'weapon skills');
  console.assert(Object.entries(WSK).every(([k, r]) => CX_WEP.some(w => w[0] === k) && FXS[r[7]] && !FXS[r[7]].loop === (r[7] !== 'wind-tornado')) && Object.keys(GEAR_WEP).every(k => WSK[k]), 'weapon skill rows'); }
