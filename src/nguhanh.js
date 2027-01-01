// Five Ngũ Hành hunting grounds for Trúc Cơ (Ahn's list), one per element. Each has two packs of common beasts, Hậu Kỳ (cấp 13)
// and Viên Mãn (cấp 14), each with its Quái Vương standing in the middle of them: twice their height, ringed in the element's colour,
// several times as hard to bring down, and worth x10 tu vi like every king. To tune a ground, change its row below.
'use strict';
// a common beast's health grows from the cấp 12 beast in step with the tu vi it pays (both follow lvPow), so farming here is
// no slower than at Động Hỏa Thú; plain beasts' 2.1x a level would make cấp 14 a wall
const NH_HP = lv => Math.round(beastHp(lvPow(12)) * lvPow(lv) / lvPow(12)), NH_KING_HP = 5; // the king: this many times a common beast

// id, element, cấp, ground, art, common beast, king, [frame w, h] of the common beast, of the king
const NH_ROWS = [
  ['nh_moc', 'moc', 13, 'Thanh Mộc Thụ Quật', 'nh_moc', 'Mộc khôi lỗi', 'Thanh Mộc Thụ Vương', [56, 58], [76, 112]],
  ['nh_thuy', 'thuy', 13, 'Hàn Tuyền Bích Động', 'nh_thuy', 'Hàn giáp quy', 'Hàn Tuyền Huyền Quy Vương', [66, 46], [128, 92]],
  ['nh_hoa', 'hoa', 13, 'Xích Viêm Dung Quật', 'nh_hoa', 'Tất Phương', 'Xích Viêm Tất Phương Vương', [46, 58], [73, 112]],
  ['nh_kim', 'kim', 13, 'Canh Kim Kiếm Trủng', 'nh_kim', 'Oán giáp binh', 'Canh Kim Quỷ Tướng', [47, 58], [73, 112]],
  ['nh_tho', 'tho', 13, 'Huyền Thổ Trấn Nhai', 'nh_tho', 'Thạch khôi lỗi', 'Huyền Thổ Khôi Lỗi Vương', [51, 58], [127, 112]],
  ['vm_moc', 'moc', 14, 'Thanh Mộc Cổ Quật', 'vm_moc', 'Thanh phong lang', 'Thanh Mộc Lang Vương', [67, 42], [132, 84]],
  ['vm_thuy', 'thuy', 14, 'Hàn Tuyền Giao Đàm', 'vm_thuy', 'Hàn đàm ngạc', 'Hàn Đàm Cự Ngạc', [84, 34], [150, 64]],
  ['vm_hoa', 'hoa', 14, 'Xích Viêm Liệt Đàn', 'vm_hoa', 'Xích viêm ngô công', 'Liệt Đàn Ngô Công Vương', [70, 52], [130, 100]],
  ['vm_kim', 'kim', 14, 'Canh Kim Cốt Trủng', 'vm_kim', 'Phệ kim trùng', 'Phệ Kim Trùng Mẫu', [53, 58], [101, 112]],
  ['vm_tho', 'tho', 14, 'Huyền Thổ Trấn Mạch', 'vm_tho', 'Thiết giáp tê', 'Trấn Mạch Tê Vương', [69, 50], [130, 96]],
];

// how each element's ground looks: the map options of FIELD (index.html)
const NH_LOOK = {
  moc: { gl: [700, 430, 580, 360, .3], tint: [34, 92, 44, .34], patch: 'swamp', trees: ['willow', 'oak', 'maple'], plants: ['fern', 'leafy', 'mush', 'mushB', 'sprout'], rocks: 10, rockSet: ['rockD', 'pebD'] },
  thuy: { cave: 1, ponds: 1, crystal: '#7ad8ff', gl: [700, 440, 600, 340, .3], tint: [40, 110, 170, .3], trees: [], plants: [], rocks: 14, rockSet: ['rockD', 'rockTallD', 'pebD'] },
  hoa: { layout: 'canyon', cave: 1, lava: 1, gl: [700, 430, 560, 340, .5], trees: [], plants: [], rocks: 10, rockSet: ['rockD', 'rockTallD', 'pebD'] },
  kim: { layout: 'canyon', gl: [700, 430, 560, 340, .5], tint: [150, 162, 184, .46], patch: 'scree', wall: ['rockTallG', 'rockG', 'rockTallD'], trees: ['pine'], plants: ['twigs', 'twigs2', 'pebbles'], rocks: 34, rockSet: ['rockG', 'rockTallG', 'pebG', 'pebG2'], dry: 1 },
  tho: { layout: 'canyon', gl: [700, 430, 560, 340, .5], tint: [196, 140, 60, .36], patch: 'scree', wall: ['rockTallB', 'rockB', 'rockTallD'], trees: ['pine', 'maple'], plants: ['twigs', 'twigs2', 'pebbles'], rocks: 44, rockSet: ['rockB', 'rockTallB', 'pebB', 'pebD'], dry: 1 },
};
const NH_GLOW = { moc: '#7aff8a', thuy: '#7ad0ff', hoa: '#ff8a3a', kim: '#e8f0ff', tho: '#ffc24a' };

// the Viên Mãn rows share the Hậu Kỳ ground of their element (Ahn 1/1/2027: 10 map trùng, gộp lại): a second herd with its king, deeper in
const NH_FIELDS = {}, NH_KIND = {};
for (const [id0, el, lv, name0, art, mob, king, a, b] of NH_ROWS) {
  const id = 'nh_' + el, F = NH_FIELDS[id] || (NH_FIELDS[id] = { ...NH_LOOK[el], n: name0, lv, hp: NH_HP(lv), herd: 1, deco: el, noweb: 1, mon: [] }), name = F.n;
  F.mon.push([art, 8, mob, lv, NH_HP(lv)]);
  const kingArt = art + '_v';
  for (const [k, [w, h], n] of [[art, a, mob], [kingArt, b, king]]) {
    XB[k] = [w, h, 3, n, Math.round(w * .34)]; BEAST[k] = { w, h, sh: XB[k][4], label: h + 4, name: n, fly: 0, eyes: [] };
    const im = new Image(); im.src = (window.XP_IMG && XP_IMG[k]) || 'img/xp/' + k + '.png'; XB_IMG[k] = im; NH_KIND[k] = el;
  }
  DROPS[art] = [['yeudan1', .3]];
  CX_BEAST.push([art, mob, lv, name, 'Yêu đan']);
  BOSSES.push(['b_' + id0, kingArt, king, lv, id, 0, 0, 1, [['yeudan1', 1], ['tuyetnam', .5]], 2]);
}

// the things that make each ground its element: roots and glowing caps, ice, smoking rock, swords left in the stone, carved pillars
const NH_DECO = {};
function nhDeco(el, v) {
  const key = el + v; if (NH_DECO[key]) return NH_DECO[key];
  const c = document.createElement('canvas'); c.width = 40; c.height = 46; const x = c.getContext('2d');
  const poly = (col, pts) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
  const box = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  if (el === 'moc') {
    for (const [a, b] of [[4, 40], [12, 44], [30, 43], [37, 38]]) poly('#4a3020', [[18, 22], [a, b], [a + 4, b + 1], [23, 24]]);
    poly('#5a3c26', [[16, 45], [18, 18], [24, 14], [25, 45]]); box('#5a7a34', 17, 30, 3, 5);
    for (const [a, b, r] of [[10, 34, 4], [29, 30 + v * 3, 5], [22, 12, 6]]) { box('#d8f0c0', a - 1, b, 3, 6); poly('#46c060', [[a - r, b + 1], [a, b - r], [a + r, b + 1]]); box('#b8ffb0', a - 1, b - r + 2, 2, 2); }
  } else if (el === 'thuy') {
    for (const [a, h, w] of [[11, 24 + v * 4, 6], [21, 38 - v * 5, 8], [31, 18 + v * 3, 5]]) { poly('#3a86c0', [[a - w, 45], [a, 45 - h], [a + w, 45]]); poly('#a8e4ff', [[a - w, 45], [a, 45 - h], [a, 45]]); box('#ffffff', a - 1, 49 - h, 2, 5); }
  } else if (el === 'hoa') {
    poly('#241412', [[4, 45], [8, 28 - v * 3], [17, 20], [27, 24 + v * 2], [36, 45]]); poly('#3a201a', [[8, 45], [14, 30], [22, 28], [30, 45]]);
    for (const [a, b, h] of [[14, 30, 12], [23, 26, 8], [27, 36, 8]]) { box('#ff5a14', a, b, 2, h); box('#ffc23a', a, b + 2, 1, h - 5); box('#ff5a14', a + 2, b + h - 3, 4, 1); }
  } else if (el === 'kim') {
    poly('#5a5e68', [[5, 45], [10, 38], [30, 37], [36, 45]]);
    for (const [a, top, t] of [[13, 10 + v * 4, -3], [24, 4 + v * 2, 2], [31, 20 - v * 3, 4]]) { poly('#aab4c6', [[a, 40], [a + t - 2, top + 6], [a + t + 2, top + 6], [a + 4, 40]]); poly('#eef4ff', [[a + 1, 40], [a + t, top + 6], [a + t + 1, top + 6], [a + 2, 40]]);
      box('#c8a040', a + t - 5, top + 4, 11, 3); box('#4a2a1a', a + t - 1, top - 2, 3, 6); box('#c8a040', a + t - 1, top - 4, 3, 3); }
  } else {
    box('#4e3a24', 8, 40, 24, 5); box('#8a6a3a', 12, 10 + v * 4, 16, 31 - v * 4); box('#b08a48', 12, 10 + v * 4, 4, 31 - v * 4); box('#6a4e2a', 10, 6 + v * 4, 20, 5); box('#c8a056', 10, 6 + v * 4, 20, 2);
    for (const b of [17, 25, 33]) if (b > 12 + v * 4) { box('#ffd870', 18, b, 6, 2); box('#ffd870', 20, b + 2, 2, 3); }
  }
  return NH_DECO[key] = c;
}
console.assert(NH_ROWS.length === 10 && Object.keys(NH_FIELDS).length === 5 && BOSSES.filter(b => NH_FIELDS[b[4]]).length === 10 && NH_FIELDS.nh_moc.mon[1][3] === 14, 'ngũ hành grounds');
