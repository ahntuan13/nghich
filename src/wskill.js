// The skill of each weapon (key 3; Ahn 31/12: chiêu thức riêng cho từng vũ khí). Everything to tune, and every name, is in this table,
// so the list of Ahn's own sheet can take its place row by row. The three sect weapons keep theirs (bí tịch, giftHit in index.html).
// shortcut: names and numbers are ours, written from each weapon's own line; swap in Tong_Hop_20..._v7_CoSkill.xlsx when it arrives.
// key: [name, line, shape, damage a hit, hits, reach, wait in seconds, sheet (fxsheets.js), marks]
// shape: one = the foe alone; ring = all within reach of the foe; nova = all within reach of the hero; line = all on the way, reach wide
// marks: burn, slow, stun (seconds; half on a boss), heal (share of khí huyết a cast), mp (share of linh lực), push (px), crit (chance to double)
'use strict';
const WSK = {
  thanhcuong: ['Liên Hoàn Tam Trảm', 'Ba nhát kiếm nối nhau.', 'one', 9, 3, 0, 7, 'melee-x-slash', {}],
  xichdong: ['Xích Đồng Phá Quân', 'Kiếm quang xẻ một đường thẳng.', 'line', 22, 1, 26, 8, 'melee-blade-beam-slash', { burn: 2 }],
  huyenthiet: ['Huyền Thiết Đoạn Nhạc', 'Kiếm nặng bổ xuống, đất quanh mục tiêu nứt ra.', 'ring', 24, 1, 60, 8, 'nature-earth-spike', { stun: .8 }],
  thapluc: ['Thanh Đằng Phù Trận', 'Bùa nở dây leo, trói chân cả đám.', 'ring', 18, 1, 60, 8, 'nature-vine-snare', { stun: 1.2 }],
  thaplam: ['Lam Thủy Hàn Phù', 'Vòng nước lạnh buốt làm chậm cả đám.', 'ring', 22, 1, 66, 8, 'ice-frost-nova', { slow: 3 }],
  thaptim: ['Tử Lôi Liên Phù', 'Ba lá lôi phù gọi sét đánh lan.', 'ring', 9, 3, 60, 8, 'lightning-lightning-strike', { stun: .4 }],
  phienluc: ['Âm Phong Quét Hồn', 'Gió âm quanh mình thổi bật kẻ địch.', 'nova', 20, 1, 110, 8, 'wind-tornado', { push: 34, slow: 2 }],
  phienlam: ['U Hồn Thực Linh', 'Hồn trong phiên cắn mục tiêu, trả linh lực cho chủ.', 'one', 13, 2, 0, 8, 'impacts-magic-hit', { mp: .12 }],
  phientim: ['Vạn Quỷ Dạ Hành', 'Bầy quỷ tràn qua, hút khí huyết về.', 'ring', 12, 2, 66, 9, 'impacts-death-poof', { heal: .05 }],
  g_moc: ['Thanh Mộc Sinh Cơ', 'Kiếm gỗ hút sinh khí, hồi 8% khí huyết.', 'one', 24, 1, 0, 8, 'xf-lotus', { heal: .08 }],
  g_hoa: ['Liệt Hỏa Tam Đao', 'Ba nhát đao lửa, thiêu đốt mục tiêu.', 'one', 9, 3, 0, 7, 'melee-x-slash', { burn: 3 }],
  g_huyen: ['Trọng Kiếm Phá Sơn', 'Một nhát dồn hết sức nặng, làm choáng.', 'one', 32, 1, 0, 8, 'xf-stone_spike', { stun: 1.2 }],
  g_bang: ['Hàn Phong Tuyết Vũ', 'Quạt ra luồng tuyết dài, làm chậm mọi thứ trên đường.', 'line', 24, 1, 34, 8, 'ice-frost-nova', { slow: 3.5 }],
  g_nhac: ['Chấn Nhạc Nhất Kích', 'Nện chùy, đất quanh mình rung lên, làm choáng cả đám.', 'nova', 26, 1, 100, 9, 'nature-earth-spike', { stun: 1 }],
  g_lan: ['Kim Lân Xuyên Vân', 'Thương đâm xuyên một hàng, 40% chí mạng.', 'line', 25, 1, 26, 8, 'melee-blade-beam-slash', { crit: .4 }],
  g_uminh: ['Bách Quỷ Đoạt Hồn', 'Lửa ma vây mục tiêu, trả linh lực cho chủ.', 'ring', 13, 2, 66, 9, 'impacts-magic-hit', { mp: .15, slow: 2 }],
  g_cuong: ['Khai Thiên Phủ', 'Cự phủ quét một vòng, hất văng kẻ địch.', 'nova', 30, 1, 110, 9, 'impacts-crit-hit', { push: 40, stun: .6 }],
  g_loi: ['Cửu Tiêu Lôi Giáng', 'Bốn đạo sét liên tiếp đánh lan quanh mục tiêu.', 'ring', 8, 4, 56, 9, 'lightning-lightning-strike', { stun: .5 }],
  g_lien: ['Thanh Liên Vạn Kiếm', 'Sáu kiếm ảnh từ đài sen dồn vào một mục tiêu.', 'one', 6, 6, 0, 8, 'xf-sword_rain', { mp: .06 }],
  g_sat: ['Huyết Sát Cuồng Đao', 'Hai vòng đao máu, hút 8% khí huyết.', 'ring', 15, 2, 64, 9, 'melee-x-slash', { heal: .08 }],
  g_kich: ['Huyết Kích Trảm Vương', 'Một kích dồn sức, 50% chí mạng.', 'one', 34, 1, 0, 9, 'impacts-crit-hit', { crit: .5 }],
  g_roi: ['Linh Mãng Triền Thân', 'Roi hóa mãng xà quấn chặt cả đám.', 'ring', 28, 1, 70, 9, 'nature-vine-snare', { stun: 1.6 }],
  g_truong: ['Tinh Vẫn Thiên Hà', 'Sao rơi ba đợt quanh mục tiêu.', 'ring', 12, 3, 80, 10, 'xf-taiji', { mp: .1 }],
  g_dao: ['Phá Giới Nhất Đao', 'Xẻ hư không thành một đường dài, 40% chí mạng.', 'line', 34, 1, 40, 9, 'melee-blade-beam-slash', { crit: .4 }],
};
const WSK_MAX = 3, WSK_UP = .2; // the weapon falls again: the skill climbs a tầng, a fifth stronger each
const wskMul = t => 1 + WSK_UP * (Math.min(WSK_MAX, Math.max(1, t | 0)) - 1);
const wskText = k => WSK[k] ? `Chiêu (phím 3) ${WSK[k][0]}: ${WSK[k][1]}` : '';
// who is struck: L foes, w the one aimed at, h the hero
function wskHits(k, L, w, h) {
  const [, , shape, , , R] = WSK[k], near = (o, c) => Math.hypot(o.x - c.x, o.y - c.y) <= R; if (shape === 'one') return [w];
  const dx = w.x - h.x, dy = w.y - h.y, D = Math.hypot(dx, dy) || 1, len = Math.max(D, 200);
  return L.filter(o => o === w || (shape === 'ring' ? near(o, w) : shape === 'nova' ? near(o, h) : (() => { const px = o.x - h.x, py = o.y - h.y, a = (px * dx + py * dy) / D; return a > 0 && a <= len && Math.abs(px * dy - py * dx) / D <= R; })()));
}
{ const o = (x, y) => ({ x, y }), h = o(0, 0), a = o(100, 0), b = o(150, 10), c = o(-50, 0), d = o(100, 50), n = (k, w) => wskHits(k, [a, b, c, d], w, h).length;
  console.assert(n('g_lan', a) === 2 && n('g_moc', a) === 1 && n('g_sat', a) === 3 && n('g_nhac', a) === 2 && wskMul(0) === 1 && wskMul(9) === 1.4, 'weapon skills');
  console.assert(Object.entries(WSK).every(([k, r]) => CX_WEP.some(w => w[0] === k) && FXS[r[7]] && !FXS[r[7]].loop === (r[7] !== 'wind-tornado')) && Object.keys(GEAR_WEP).every(k => WSK[k]), 'weapon skill rows'); }
