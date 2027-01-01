// Beasts from the Xianxia Pixel Pack (CC0) and beasts redrawn offline from its wolf, turned to face right like the hand-drawn beasts.
// Those in XB_FULL (tools/beastgen/full.py) keep the pack's full size and stand on the fine people layer, 1.5 pixels to one of the scene;
// w and h below are what they take up in the scene. Each image is a strip: idle x3, move x3, and where the pack has them attack x3, death x4.
'use strict';
// art key: [frame width, frame height, frames per action, name, shadow width, flies]
const XB = {
  toad: [62, 54, 3, 'Kim thiềm', 22], loidieu: [39, 53, 3, 'Lôi điểu', 10, 22], hoyeu: [76, 53, 3, 'Hồ yêu', 16], luchoa: [51, 51, 3, 'Lục hồ hỏa', 10, 12],
  thomoc: [46, 49, 3, 'Thụ yêu', 14], daotinh: [37, 41, 3, 'Đào tinh', 10, 8], thachnhan: [47, 50, 3, 'Thạch nhân', 16], hacbuc: [42, 53, 3, 'Hắc dực bức', 8, 22],
  thuyquy: [62, 53, 3, 'Thủy quỷ', 14], lucxa: [127, 53, 3, 'Lục lân xà', 18], haclang: [84, 53, 3, 'Hắc phong lang', 18], hohoa: [51, 51, 3, 'Hồ hỏa', 10, 12],
  xichhoa: [51, 51, 3, 'Xích hồ hỏa', 10, 12], kiemlinh: [99, 45, 3, 'Kiếm linh', 14, 16], kimkiem: [99, 45, 3, 'Kim kiếm linh', 14, 16],
  // the four-legged beasts redrawn on the pack's wolf (Ahn, 25/12: sói đen làm chuẩn): its legs and gait, repainted, reshaped, new heads
  grey: [84, 53, 3, 'Sói gió', 18], frost: [84, 53, 3, 'Hàn sương lang', 18], blood: [84, 53, 3, 'Huyết lang', 18], nganmao: [84, 53, 3, 'Ngân Mao Hống', 18],
  tamkhuyen: [85, 61, 3, 'Tam đầu khuyển', 20], hovuong: [99, 57, 3, 'Hổ Vương', 22], baho: [99, 57, 3, 'Bạch hổ', 22], ho: [99, 57, 3, 'Sơn hổ', 22], songduc: [99, 77, 3, 'Song Dực Ma Báo', 22],
  bear: [93, 66, 3, 'Hắc nguyệt hùng', 30], boar: [74, 52, 3, 'Thiết bối trư', 20],
  snake: [127, 53, 3, 'Thanh lân xà', 20], hacacau: [90, 59, 3, 'Hắc A Cẩu', 24],
  // the seven hunt bosses (Ahn 26/12: boss SĂN theo chương), after Sơn Hải Kinh and old ghost tales, our own drawings (beastgen: baohao, tuonglieu, humans)
  baohao: [89, 70, 3, 'Bào Hào', 30], tuonglieu: [132, 113, 3, 'Tương Liễu', 40], oanhon: [30, 67, 3, 'Oán Hồn Nữ', 10, 4], khoiloi: [50, 65, 3, 'Khôi Lỗi Sư', 12],
  hinhthien: [48, 65, 3, 'Hình Thiên', 14], daxoa: [38, 69, 3, 'Dạ Xoa', 12], tamdien: [46, 65, 3, 'Tam Diện Quỷ Tướng', 14],
  toad_v: [93, 81, 3, 'Kim Thiềm Vương', 40], kiemlinh_v: [149, 67, 3, 'Huyết Kiếm Linh Vương', 24, 20], thuonggiao: [194, 133, 3, 'Thương Giao', 46, 18], jiangshi: [26, 58, 3, 'Thi khôi', 10],
};
// Drawn at the size they are shown on screen (tools/beastgen/humans_hd.py): the picture is this many times the w, h above,
// and the render must not blow it up again. w and h stay as they were, so reach, shadow and name sit where they did.
const XB_HD = { oanhon: 2, khoiloi: 2, hinhthien: 2.2, daxoa: 2, tamdien: 2.2 };
// [cell width, cell height, frames, enlarged by]
const XB_FULL = {
  toad: [236, 81, 13], loidieu: [170, 80, 13], hoyeu: [196, 80, 13], luchoa: [178, 77, 13], thomoc: [120, 74, 13], daotinh: [132, 61, 13],
  thachnhan: [130, 75, 13], hacbuc: [98, 80, 13], thuyquy: [186, 80, 13], lucxa: [216, 80, 13], haclang: [164, 80, 13], hohoa: [178, 77, 13],
  xichhoa: [178, 77, 13], kiemlinh: [304, 67, 13], kimkiem: [304, 67, 13], toad_v: [236, 81, 13, 1.5], kiemlinh_v: [304, 67, 13, 1.5], jiangshi: [144, 87, 13],
  thuonggiao: [392, 200, 13], snake: [216, 80, 13], grey: [164, 80, 13], frost: [164, 80, 13], blood: [164, 80, 13], nganmao: [164, 80, 13],
  tamkhuyen: [130, 92, 6], hovuong: [154, 85, 6], baho: [154, 85, 6], ho: [154, 85, 6], songduc: [154, 115, 6], bear: [128, 83, 6, 1.2], boar: [120, 78, 6],
  hacacau: [138, 89, 6], baohao: [124, 87, 6, 1.2], tuonglieu: [144, 121, 6, 1.4],
};
const XB_IMG = {}, XB_C = {};
for (const k in XB) { const [w, h, , name, sh, fly] = XB[k]; BEAST[k] = { w, h, sh, label: h + 4, name, fly: fly || 0, eyes: [] }; const im = new Image(); { const f = k === 'ho' ? 'baho' : k; im.src = (window.XP_IMG && XP_IMG[f]) || 'img/xp/' + f + '.png'; } /* the tiger has no small sheet: without ink.js it is the white one */ XB_IMG[k] = im; }
// the beast frames the game asks for: 0-3 on the move, 4-5 standing; a blank frame until the picture has loaded
function xbeast(k, f) {
  if (XB_FULL[k]) { const key = k + (f < 4), a = xfull(k, f < 4 ? 3 : 0), c = XB_C[key] || document.createElement('canvas'); if (XB_C[key]) return c; // a small likeness for the codex and the menus
    c.width = XB[k][0] + 8; c.height = XB[k][1]; if (!a.ok) return c; const q = c.getContext('2d'), w = a.width / TALL_K; q.imageSmoothingQuality = 'high'; q.drawImage(a, (c.width - w) / 2, c.height - a.height / TALL_K, w, a.height / TALL_K); return XB_C[key] = c; }
  const [w0, h0, n] = XB[k], z = XB_HD[k] || 1, w = Math.round(w0 * z), h = Math.round(h0 * z), im = XB_IMG[k], key = k + f; if (XB_C[key]) return XB_C[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; if (!im.complete || !im.naturalWidth) return c;
  const i = f < 4 ? n + (f % n) : (f - 4) % n; c.getContext('2d').drawImage(im, i * w, 0, w, h, 0, 0, w, h); return XB_C[key] = PL.figure(c);
}
// a full-size frame i of the strip, sc times over (a boss), its feet in the middle of the bottom edge
function xfull(k, i, sc = 1, king) {
  const [w, h, , z0 = 1] = XB_FULL[k], z = z0 * sc, key = k + '|' + i + '|' + z + (king ? 'v' : ''); if (XB_C[key]) return XB_C[key];
  const im = XB_IMG[k]; let c = document.createElement('canvas'); c.width = w; c.height = h; c.foot = [w / 2, h]; if (!im.complete || !im.naturalWidth) return c;
  c.getContext('2d').drawImage(im, i * w, 0, w, h, 0, 0, w, h); c = PL.figure(c); if (z !== 1) c = smoothBig(c, z); if (king && !(i >= 10 && XB_FULL[k][2] > 9)) c = PL.king(c); // the last frames of a fall are loose dust: washed red they turned into a blot
  c.foot = [c.width / 2 | 0, c.height]; c.ok = 1; return XB_C[key] = c;
}
// which frame a beast shows: gathering itself, striking, running, breathing, or falling; -1 when it lies no more
function xframe(w, mv) {
  const n = XB_FULL[w.k][2], d = w.dead ? window.GT - w.deadT : 0;
  if (w.dead) return n > 9 ? (d < .75 ? 9 + Math.min(3, d / .19 | 0) : -1) : d < .5 ? 0 : -1;
  if (n > 6 && w.ice <= 0) { if (w.sk) return w.sk.ph === 'wind' ? 6 : 7; if (w.cd > .9) return w.cd > 1.02 ? 7 : 8; }
  return mv ? 3 + ((w.t * 9 | 0) % 3) : (w.t * 4 | 0) % 3;
}
console.assert(Object.keys(XB).every(k => BEAST[k] && BEAST[k].w > 0), 'xianxia beasts');
