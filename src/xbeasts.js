// Beasts from the Xianxia Pixel Pack (CC0) and beasts redrawn offline from its wolf, turned to face right like the hand-drawn beasts. Common beasts are cut at half
// size so they stand no taller than a boar; a king (art key ending in _v) is full size and washed red. Each image is a strip:
// idle frames, then move frames. Thương Giao, the flood dragon, keeps its own green: it is a great boss, not a king.
'use strict';
// art key: [frame width, frame height, frames per action, name, shadow width, flies]
const XB = {
  toad: [80, 46, 3, 'Kim thiềm', 22], loidieu: [44, 40, 3, 'Lôi điểu', 10, 22], hoyeu: [57, 40, 3, 'Hồ yêu', 16], luchoa: [38, 40, 3, 'Lục hồ hỏa', 10, 12],
  thomoc: [34, 40, 3, 'Thụ yêu', 14], daotinh: [33, 40, 3, 'Đào tinh', 10, 8], thachnhan: [36, 40, 3, 'Thạch nhân', 16], hacbuc: [33, 40, 3, 'Hắc dực bức', 8, 22],
  thuyquy: [46, 40, 3, 'Thủy quỷ', 14], lucxa: [97, 40, 3, 'Lục lân xà', 18], haclang: [63, 40, 3, 'Hắc phong lang', 18], hohoa: [38, 40, 3, 'Hồ hỏa', 10, 12],
  xichhoa: [38, 40, 3, 'Xích hồ hỏa', 10, 12], kiemlinh: [98, 40, 3, 'Kiếm linh', 14, 16], kimkiem: [98, 40, 3, 'Kim kiếm linh', 14, 16],
  // the four-legged beasts redrawn on the pack's wolf (Ahn, 25/12: sói đen làm chuẩn): its legs and gait, repainted, reshaped, new heads
  grey: [65, 40, 3, 'Sói gió', 18], frost: [65, 40, 3, 'Hàn sương lang', 18], blood: [65, 40, 3, 'Huyết lang', 18], nganmao: [65, 40, 3, 'Ngân Mao Hống', 18],
  tamkhuyen: [66, 46, 3, 'Tam đầu khuyển', 20], hovuong: [89, 49, 3, 'Hổ Vương', 22], baho: [86, 48, 3, 'Bạch hổ', 22], songduc: [90, 67, 3, 'Song Dực Ma Báo', 22],
  bear: [98, 65, 3, 'Hắc nguyệt hùng', 30], boar: [61, 40, 3, 'Thiết bối trư', 20],
  snake: [100, 40, 3, 'Thanh lân xà', 20], hacacau: [79, 51, 3, 'Hắc A Cẩu', 24],
  // the seven hunt bosses (Ahn 26/12: boss SĂN theo chương), after Sơn Hải Kinh and old ghost tales, our own drawings (beastgen: baohao, tuonglieu, humans)
  baohao: [88, 63, 3, 'Bào Hào', 30], tuonglieu: [125, 107, 3, 'Tương Liễu', 40], oanhon: [30, 67, 3, 'Oán Hồn Nữ', 10, 4], khoiloi: [50, 65, 3, 'Khôi Lỗi Sư', 12],
  hinhthien: [48, 65, 3, 'Hình Thiên', 14], daxoa: [38, 69, 3, 'Dạ Xoa', 12], tamdien: [46, 65, 3, 'Tam Diện Quỷ Tướng', 14],
  toad_v: [159, 92, 3, 'Kim Thiềm Vương', 40], kiemlinh_v: [196, 80, 3, 'Huyết Kiếm Linh Vương', 24, 20], thuonggiao: [146, 121, 2, 'Thương Giao', 46, 18], jiangshi: [22, 45, 3, 'Thi khôi', 10],
};
// Drawn at the size they are shown on screen (tools/beastgen/humans_hd.py): the picture is this many times the w, h above,
// and the render must not blow it up again. w and h stay as they were, so reach, shadow and name sit where they did.
const XB_HD = { oanhon: 2, khoiloi: 2, hinhthien: 2.2, daxoa: 2, tamdien: 2.2 };
const XB_IMG = {}, XB_C = {};
for (const k in XB) { const [w, h, , name, sh, fly] = XB[k]; BEAST[k] = { w, h, sh, label: h + 4, name, fly: fly || 0, eyes: [] }; const im = new Image(); im.src = (window.XP_IMG && XP_IMG[k]) || 'img/xp/' + k + '.png'; XB_IMG[k] = im; }
// the beast frames the game asks for: 0-3 on the move, 4-5 standing; a blank frame until the picture has loaded
function xbeast(k, f) {
  const [w0, h0, n] = XB[k], z = XB_HD[k] || 1, w = Math.round(w0 * z), h = Math.round(h0 * z), im = XB_IMG[k], key = k + f; if (XB_C[key]) return XB_C[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; if (!im.complete || !im.naturalWidth) return c;
  const i = f < 4 ? n + (f % n) : (f - 4) % n; c.getContext('2d').drawImage(im, i * w, 0, w, h, 0, 0, w, h); return XB_C[key] = PL.figure(c);
}
console.assert(Object.keys(XB).every(k => BEAST[k] && BEAST[k].w > 0), 'xianxia beasts');
