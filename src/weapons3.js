// Big upright weapons, about as tall as a person (72-80 px), after Ahn's reference sheet: own designs, each with the
// silhouette its kind should have (a saw-toothed jade greatsword, a banner on a pole, a three-skull staff...).
// weapon(k, true) gives the upright weapon; weapon(k) a 34 px icon of it, tilted like the old icons.
// Also the strongest treasures named in the novel (Huyết Sát Kiếm, Cấm Phiên, Diệt Thần Mâu...), drawn our own way.
'use strict';
const WBIG = {};
{
  const R6 = (...h) => ramp(...h), GOLD = R6('#4a2e0a', '#8a5e18', '#c8922a', '#f0c850', '#fff0a0', '#ffffff');
  const SILV = R6('#2e343c', '#5a646e', '#8a96a2', '#bcc6d0', '#e2e8ee', '#ffffff'), DK = R6('#0e0a0e', '#22181e', '#3a2c30', '#56443e', '#76604e', '#a08a6a');
  const WOOD = R6('#2a160c', '#4a2a16', '#6e4224', '#925c34', '#b47a48', '#d8a06a');
  const H = hexv, P = (s, x, y, c) => s.px(x, y, typeof c === 'string' ? H(c) : c);
  // a blade along a vertical axis: tip at y0, base at y1, half width hw(t, y) with t 0 at the tip; lit from the left
  function blade(s, y0, y1, hw, R, o = {}) {
    const cxf = typeof o.cx === 'function' ? o.cx : () => o.cx ?? s.w / 2;
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0), w = hw(t, y), c0 = cxf(t); if (w <= .2) continue;
      for (let x = Math.floor(c0 - w); x <= Math.ceil(c0 + w); x++) {
        const d = (x + .5 - c0) / w; if (Math.abs(d) > 1) continue;
        let c = Math.abs(d) < (o.ridge ?? .16) ? R[5] : d < 0 ? (d < -.7 ? R[4] : R[3]) : (d > .7 ? R[1] : R[2]);
        if (o.paint) c = o.paint(x, y, d, t, c); if (c) s.px(x, y, typeof c === 'string' ? H(c) : c);
      }
    }
  }
  const grip = (s, cx, y0, y1, w, a, b) => s.rect(cx - w, y0, w * 2, y1 - y0, (x, y) => (((x | 0) + (y | 0)) % 3 === 0 ? H(a) : H(b)));
  const tassel = (s, x, y, len, cs) => { for (let k = 0; k < 5; k++) s.line(x, y, x - 2.4 + k * 1.2, y + len - Math.abs(k - 2), H(cs[k % cs.length])); s.ell(x, y, 1.4, 1.2, GOLD[3]); };
  const knob = (s, x, y, rx, ry, R) => s.ell(x, y, rx, ry, (nx, ny) => lit(R, nx, ny));
  const polyR = (s, pts, R, b = 0) => s.poly(pts, (nx, ny) => lit(R, nx, ny, b));
  // an open fan: feathers spread around a pivot near the bottom
  function fan(s, cx, cy, r, n, col) {
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const dx = x + .5 - cx, dy = y + .5 - cy, rr = Math.hypot(dx, dy), a = Math.atan2(dy, dx), a0 = -2.8, a1 = -.34;
      if (a < a0 || a > a1 || rr < 5) continue;
      const f = (a - a0) / (a1 - a0) * n, i = f | 0, u = f - i, tip = r - 3.2 * (2 * u - 1) ** 2;
      if (rr > tip) continue;
      const c = u < .1 ? H(col.rib) : col.at(rr / r, u, i, rr > tip - 1.2); if (c) s.px(x, y, c);
    }
  }
  const D = {
    tulong(s) { // Tử Long kiếm, Hằng Hà's sword: a slim blade of blue steel, a dragon coiled round the guard, a blue tassel
      const V = R6('#061a3a', '#0c3266', '#14509a', '#1e72cc', '#3a9aff', '#a8dcff');
      blade(s, 2, 52, (t, y) => t < .1 ? t / .1 * 4.4 : 4.6 - t * 1.2, V, { cx: 17, ridge: 0, paint: (x, y, d, t, c) => Math.abs(d) < .18 && t > .1 ? (y % 7 === 0 ? '#dff2ff' : V[1]) : c });
      for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283 * 1.4, x = 17 + Math.cos(a) * 7, y = 53 + Math.sin(a) * 2.6 - k * .12; s.ell(x, y, 1.6, 1.4, k % 3 ? V[3] : V[4]); }
      knob(s, 24.5, 50.5, 2, 1.8, V); s.px(25.4, 50, H('#ffd040')); polyR(s, [[24, 49], [27.5, 47.5], [26, 50]], V, .2);
      grip(s, 17, 56, 68, 1.6, '#1a0a2a', '#7a44b0'); knob(s, 17, 70, 2.6, 2.2, GOLD);
      for (let y = 71; y < 82; y++) s.px(17 + Math.sin(y / 2) * .8, y, y > 78 ? V[4] : V[3]); },
    amthi(s) { // Âm Thi Phiên, Âm Phiến's banner: grey-green cloth worked with a corpse sigil on a bone pole, green ghost fire at the top
      const CL = R6('#0a100c', '#16201a', '#223028', '#30423a', '#42584e', '#5e7a6c'), BN = R6('#4a4438', '#7a7262', '#aaa290', '#d4ceb8', '#eee8d6', '#ffffff');
      s.rect(19, 12, 3, 68, (x, y) => (y % 9 === 0 ? BN[1] : x < 20 ? BN[3] : BN[2])); polyR(s, [[19, 78], [22, 78], [20.5, 83]], BN);
      s.rect(4, 13, 33, 2, BN[2]); for (const x of [4, 37]) knob(s, x, 14, 1.8, 1.8, BN);
      for (let y = 15; y < 66; y++) for (let x = 6; x < 35; x++) { const bot = 60 + Math.sin((x - 6) / 29 * Math.PI * 3) * 4; if (y > bot) continue; let c = lit(CL, (x - 20) / 15, (y - 38) / 26, 0);
        if (x === 6 || x === 34 || y >= Math.floor(bot) - 1) c = H('#4ac080'); s.px(x, y, c); }
      knob(s, 20.5, 32, 6, 5.4, BN); s.rect(16.5, 35, 8, 3, BN[2]); s.rect(17, 30, 2.4, 2.4, H('#0a0806')); s.rect(21.6, 30, 2.4, 2.4, H('#0a0806')); P(s, 18, 31, '#6aff9a'); P(s, 22.6, 31, '#6aff9a');
      for (const [x, y] of [[12, 48], [28, 46], [20.5, 52]]) { s.ell(x, y, 1.8, 2.4, H('#3aff8a')); s.px(x, y - 3, H('#c0ffd8')); }
      for (const [dx, dy, c] of [[0, 0, '#e0ffe8'], [-1, 2, '#6aff9a'], [1, 2, '#3ad07a'], [0, 4, '#8affb0'], [0, -2, '#b0ffd0'], [-1, 5, '#2aa060']]) s.px(20.5 + dx, 4 + dy, H(c)); },
    phuto(s) { // Huyệt Phù Lệnh: a long strip of yellow talisman paper, red border, a red rune written down it, a red tassel hanging from the top
      const PA = R6('#5a3a10', '#a87a2a', '#d8b450', '#f0d880', '#fcecb0', '#fffbe8'), RD = H('#b81e14'), RD2 = H('#e04a2a');
      s.rect(3, 8, 16, 46, (x, y) => { const e = x === 3 || x === 18 || y === 8 || y === 53; return e ? PA[1] : lit(PA, (x - 11) / 8, (y - 30) / 23, .05); });
      s.rect(5, 10, 12, 1, RD); s.rect(5, 51, 12, 1, RD); s.rect(5, 10, 1, 42, RD); s.rect(16, 10, 1, 42, RD);
      for (const [x, y, w, h] of [[8, 14, 6, 1], [10, 15, 2, 5], [7, 20, 8, 1], [9, 22, 1, 6], [12, 22, 1, 6], [8, 28, 6, 1], [10, 30, 2, 8], [7, 34, 3, 1], [12, 34, 3, 1], [9, 40, 4, 1], [10, 41, 2, 6], [8, 46, 6, 1]]) s.rect(x, y, w, h, y % 2 ? RD : RD2);
      s.ell(11, 5, 2.4, 2.4, RD); s.rect(10.5, 0, 1, 4, RD2); s.rect(10, 54, 2, 5, RD); },
  };
  // the two scrolls as handscrolls, unrolled side to side: they float beside the hero instead of being held
  const SIZE = { phuto: [22, 60], tulong: [34, 82], amthi: [42, 84] };
  const FLAT = new Set();
  for (const k in D) { const [w, h] = SIZE[k] || [32, 72]; WBIG[k] = () => { const s = Spr(w, h); D[k](s); return s.done(); }; }
  const cache = {};
  const big = k => cache[k] || (cache[k] = WBIG[k]());
  // the icon: the upright weapon tilted onto the diagonal and shrunk to 34 px; flat things only shrunk
  const icon = k => { const b = big(k), c = document.createElement('canvas'); c.width = c.height = 34; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    if (FLAT.has(k)) { const q = Math.min(32 / b.width, 32 / b.height); g.drawImage(b, (34 - b.width * q) / 2, (34 - b.height * q) / 2, b.width * q, b.height * q); }
    else { const q = 44 / b.height; g.translate(17, 17); g.rotate(Math.PI / 4); g.drawImage(b, -b.width * q / 2, -b.height * q / 2, b.width * q, b.height * q); } return c; };
  window.weaponSmall = k => { if (!D[k]) return weapon(k, true); if (cache['s' + k]) return cache['s' + k]; const o = SPK; SPK = .6; try { cache['s' + k] = WBIG[k](); } finally { SPK = o; } return cache['s' + k]; };
  const w0 = weapon;
  weapon = (kind, vert = false) => !D[kind] ? w0(kind, vert) : vert ? big(kind) : (cache['i' + kind] || (cache['i' + kind] = icon(kind)));
}
// the encyclopedia: three more from the reference sheet, and the novel's treasures (shown, not yet to be had in chapter 1)
CX_WEP.push(
  // the plain iron a sect hands each new disciple (Ahn: nhập môn tặng vũ khí thường); no element, the weakest there is
  ['kiemthuong', 'Kiếm sắt', 'Phàm phẩm', 'Phi kiếm', 200, '5 đòn/giây', 'Kiếm sắt trơn, không thuộc hệ nào.', 'Hằng Hà phái phát khi nhập môn.', '#c8d2dc'],
  ['phuthuong', 'Phù giấy', 'Phàm phẩm', 'Phù lục', 190, '5 đòn/giây', 'Bùa giấy vàng mực đen, chưa luyện hệ nào.', 'Huyệt Phù Phái phát khi nhập môn.', '#d8ccb0'],
  ['phienthuong', 'Phiên vải', 'Phàm phẩm', 'Hồn phiên', 190, '5 đòn/giây', 'Phiên vải xám cán gỗ, chưa nhốt hồn nào.', 'Âm Phiến Phái phát khi nhập môn.', '#a8b0b8'],
  // the sect smiths' wares: each sect sells its own kind of weapon, coloured by how hard it hits: green, blue, purple
  ['thanhcuong', 'Thanh Cương kiếm', 'Phàm phẩm', 'Phi kiếm', 210, '5 đòn/giây', 'Kiếm thép xanh, rẻ nhất ở Binh Khí Các.', 'Binh Khí Các của Hằng Hà, 300 bạc.', '#7ad070'],
  ['xichdong', 'Xích Đồng cung', 'Linh phẩm', 'Linh cung', 210, '5 đòn/giây', 'Cung đồng đỏ cánh lửa, tên bắn ra kéo theo lửa, mạnh hơn Thanh Cương.', 'Binh Khí Các của Hằng Hà, 500 bạc.', '#7aaaff'],
  ['huyenthiet', 'Huyền Thiết giản', 'Linh phẩm', 'Giản', 220, '5 đòn/giây', 'Roi sắt bảy đốt, không lưỡi, nặng tay. Mạnh nhất trong ba món.', 'Binh Khí Các của Hằng Hà, 700 bạc.', '#a87ae0'],
  ['thapluc', 'Thanh Mộc phù', 'Phàm phẩm', 'Phù lục', 200, '5 đòn/giây', 'Bùa giấy mực lục, nổ ra dây leo trói chân kẻ địch.', 'Thợ rèn Huyệt Phù Phái, 300 bạc.', '#7ad070'],
  ['thaplam', 'Lam Thủy phù', 'Linh phẩm', 'Phù lục', 200, '5 đòn/giây', 'Bùa giấy mực lam, nổ thành vòng nước lạnh buốt.', 'Thợ rèn Huyệt Phù Phái, 500 bạc.', '#7aaaff'],
  ['thaptim', 'Tử Lôi phù', 'Linh phẩm', 'Phù lục', 210, '5 đòn/giây', 'Bùa giấy mực tím vẽ lôi văn, nổ ra sét đánh lan.', 'Thợ rèn Huyệt Phù Phái, 700 bạc.', '#a87ae0'],
  ['phuto', 'Huyệt Phù Lệnh', 'Địa phẩm', 'Phù lục', 220, '1,2 đòn/giây', 'Lá bùa vàng dài viết huyết phù văn, tua đỏ trên đầu. Vũ khí riêng của Huyệt Phù Phái, tung ra là ba lá bùa lửa nổ thành trận.', 'Đoạt từ Phó chưởng môn Huyệt Phù trên võ đài (từ chân truyền). Chiêu của nó cần bí tịch, đoạt từ Chưởng môn Huyệt Phù (từ trưởng lão). Người phái khác dùng mạnh 80%.', '#f0c040'],
  ['phienluc', 'Âm Phong phiên', 'Phàm phẩm', 'Hồn phiên', 200, '5 đòn/giây', 'Phiên vải lục, phất lên là gió âm lạnh gáy.', 'Thợ rèn Âm Phiến Phái, 300 bạc.', '#7ad070'],
  ['phienlam', 'U Hồn phiên', 'Linh phẩm', 'Hồn phiên', 200, '5 đòn/giây', 'Phiên lam, hồn trong phiên lạnh như nước giếng sâu.', 'Thợ rèn Âm Phiến Phái, 500 bạc.', '#7aaaff'],
  ['phientim', 'Vạn Quỷ phiên', 'Linh phẩm', 'Hồn phiên', 210, '5 đòn/giây', 'Phiên tím đen, đêm xuống nghe tiếng khóc trong vải.', 'Thợ rèn Âm Phiến Phái, 700 bạc.', '#a87ae0'],
  ['tulong', 'Tử Long kiếm', 'Địa phẩm', 'Phi kiếm', 220, '1,3 đòn/giây', 'Kiếm băng tinh xanh mảnh, gai băng tua tủa quanh chắn tay. Vũ khí riêng của Hằng Hà phái.', 'Đoạt từ Phó chưởng môn Hằng Hà trên võ đài (từ chân truyền). Chiêu của nó cần bí tịch, đoạt từ Chưởng môn Hằng Hà (từ trưởng lão). Người phái khác dùng mạnh 80%.', '#3a9aff'],
  ['amthi', 'Âm Thi Phiên', 'Địa phẩm', 'Hồn phiên', 200, '1,0 đòn/giây', 'Phiên vải xám lục vẽ ấn thi, cán bằng xương, lửa ma xanh trên đỉnh. Vũ khí riêng của Âm Phiến Phái.', 'Đoạt từ Phó chưởng môn Âm Phiến trên võ đài (từ chân truyền). Chiêu của nó cần bí tịch, đoạt từ Chưởng môn Âm Phiến (từ trưởng lão). Người phái khác dùng mạnh 80%.', '#4ac080'],
);
// the smiths' wares and the sect weapons follow the hero's element (Ahn: thuộc tính nv nhận như nào thì mua vũ khí theo thuộc tính đó):
// swords, small paper talismans and spear-headed banners after his five-element sheets (our own pixel drawings, style only);
// the three wares of a sect only differ in damage, a dearer one just gets more runes and a fuller aura
{ const R6 = (...h) => ramp(...h), H = hexv, P = (s, x, y, c) => s.px(x, y, typeof c === 'string' ? H(c) : c);
  const E = {
    thuong: { B: R6('#2e3236', '#4e545a', '#767e86', '#a2aab2', '#c8ced4', '#eef2f4'), A: R6('#2a2420', '#4a3e34', '#6e5e4e', '#8e7c68', '#b0a08a', '#d8ccb8'), paper: R6('#6a6450', '#948c70', '#b8ae8e', '#d4caa8', '#e8dfc0', '#f8f2dc'), ink: '#2a2420', cloth: R6('#24262a', '#3a3e44', '#545a62', '#6e767e', '#8e969e', '#b8bec4'), rune: '#9aa2aa', pole: 'wood', fx: 'none', ramp: ['#222428', '#4e545a', '#8a929a', '#c8ced4', '#f4f6f8'] }, // plain iron: the weapon a sect hands a new disciple, no element
    kim: { B: R6('#4a3e1e', '#8a7a4a', '#c8b880', '#ece0b0', '#fff6d8', '#ffffff'), A: R6('#4a2e0a', '#8a5e18', '#c8922a', '#f0c850', '#fff0a0', '#ffffff'), paper: R6('#7a5a1a', '#b8902e', '#dcb850', '#f0d878', '#fbeaa0', '#fff8d0'), ink: '#8a5a10', cloth: R6('#5a5040', '#8a7e62', '#b8ac88', '#d8cca8', '#eee4c4', '#fffbe8'), rune: '#fff0a0', pole: 'wood', fx: 'spark', ramp: ['#3a2a0a', '#8a6a1a', '#d0a830', '#f8e070', '#fffbe0'] },
    moc: { B: R6('#2a160c', '#4a2a16', '#6e4224', '#925c34', '#b47a48', '#d8a06a'), A: R6('#0a2a10', '#1e5222', '#3a8a3a', '#6ac05a', '#a8e890', '#e0ffd0'), paper: R6('#4a5a30', '#7a8a50', '#a8b878', '#c8d8a0', '#e0ecc0', '#f4ffe0'), ink: '#1e6a22', cloth: R6('#06180a', '#0e2a14', '#1a4222', '#285a30', '#3a7a42', '#5aa060'), rune: '#9aff8a', pole: 'wood', fx: 'vine', ramp: ['#0c2a14', '#1e5a2a', '#3a9a48', '#7ad070', '#d8ffc8'] },
    thuy: { B: R6('#0a1e3e', '#1a3e7a', '#2e6ab8', '#5aa0e8', '#a0d0ff', '#eaf8ff'), A: R6('#2a3440', '#4a5a6e', '#7a8ea4', '#a8bed4', '#d4e6f4', '#ffffff'), paper: R6('#5a6a7a', '#8a9aac', '#b4c2d0', '#d2dce6', '#e8eef4', '#ffffff'), ink: '#1e4ac8', cloth: R6('#0a0c2a', '#141a4a', '#20286a', '#2e3a8e', '#4250b0', '#6070d8'), rune: '#7ac8ff', pole: 'metal', fx: 'water', ramp: ['#0a1a3a', '#1a3a7a', '#3a6ad0', '#7aaaff', '#e0ecff'] },
    hoa: { B: R6('#3a0806', '#7a1a0a', '#c8401a', '#f0782a', '#ffb040', '#fff0b0'), A: R6('#2a0e06', '#5a1c0a', '#8a3010', '#b84a1a', '#e07030', '#ffb060'), paper: R6('#7a3a10', '#b0602a', '#d88a44', '#ecaa60', '#f8c888', '#ffe8c0'), ink: '#b81e10', cloth: R6('#0e0606', '#1e0c0a', '#2e1410', '#421c16', '#5a281e', '#7a3a2a'), rune: '#ff7a2a', pole: 'wood', fx: 'flame', ramp: ['#3a0806', '#8a1e0a', '#e0501a', '#ffb040', '#fff0c0'] },
    tho: { B: R6('#241a10', '#4a3a26', '#6e5a3e', '#927a56', '#b8a078', '#e0d0a8'), A: R6('#3a2a10', '#6a4e1e', '#9a7430', '#c89a48', '#e8c070', '#fff0b0'), paper: R6('#5a4024', '#86663e', '#a88a5a', '#c4a87a', '#dcc49a', '#f0e0c0'), ink: '#4a2a10', cloth: R6('#3a2a14', '#5a4222', '#7a5a32', '#9a7444', '#ba9058', '#d8b070'), rune: '#ffe080', pole: 'stone', fx: 'rock', ramp: ['#241a10', '#5a4428', '#927a56', '#c8b088', '#f0e4c8'] } };
  // the element's touch round a weapon: (cx, y0..y1) the axis it wraps, amp how far out; more of it with each tier
  function aura(s, fx, cx, y0, y1, amp, tier) {
    if (fx === 'spark') { const pts = [[-1, .15], [1, .3], [-1.1, .55], [1.05, .72], [-.9, .88], [.8, .05]].slice(0, 2 + tier * 2); for (const [sx, ty] of pts) { const x = cx + sx * amp, y = y0 + (y1 - y0) * ty; P(s, x, y, '#ffffff'); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(s, x + dx, y + dy, '#fff0a0'); if (tier > 1) for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) P(s, x + dx, y + dy, '#e8c860'); } }
    if (fx === 'vine') for (let y = y0; y < y1; y++) { const x = cx + Math.sin(y * .32) * amp * .8; P(s, x, y, y % 3 ? '#2e8a2e' : '#1e5a1e'); if (y % (8 - tier * 2) === 0) { const lx = x + (Math.cos(y * .32) > 0 ? 2 : -2); s.ell(lx, y, 1.6, 1, H('#6ad050')); P(s, lx, y, '#b0f090'); } }
    if (fx === 'water') { for (let y = y0; y < y1; y++) { const x = cx + Math.sin(y * .2) * amp; P(s, x, y, '#a0dcff'); P(s, x + 1, y, '#e0f6ff'); if (tier > 1) P(s, cx - Math.sin(y * .2 + 1.5) * amp * .7, y, '#6ab0f0'); } for (let k = 0; k < 2 + tier * 2; k++) P(s, cx + Math.sin(k * 2.3) * (amp + 2), y0 + (y1 - y0) * ((k * .37) % 1), '#d0f0ff'); }
    if (fx === 'flame') for (let y = y0; y < y1; y += 2) for (const sd of [-1, 1]) { const h = 1 + ((Math.sin(y * 1.7 + sd) + 1) * (1 + tier)) | 0; for (let k = 0; k < h; k++) P(s, cx + sd * (amp + k * .5), y - k, k === 0 ? '#ffd060' : k < 2 ? '#ff7a2a' : '#c8301a'); }
    if (fx === 'rock') { for (let k = 0; k < 2 + tier * 2; k++) { const x = cx + (k % 2 ? 1 : -1) * (amp + 1 + (k % 3)), y = y0 + (y1 - y0) * ((k * .29 + .1) % 1); s.ell(x, y, 1.6, 1.3, (nx, ny) => H(nx + ny < 0 ? '#c0b090' : '#7a6a4e')); } for (let y = y0 + 4; y < y1 - 2; y += 7) P(s, cx + Math.sin(y) * 1.5, y, '#2a1e10'); } }
  const PAINT = {
    kiem(s, e, t) { const X = E[e], cx = 17;
      for (let y = 4; y <= 50; y++) { const tt = (y - 4) / 46, w = tt < .08 ? tt / .08 * 3.8 : 3.8 + (t > 1 ? Math.sin(tt * 9) * .3 : 0); for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) { const d = (x + .5 - cx) / w; if (Math.abs(d) > 1) continue;
          let c = Math.abs(d) < .18 ? X.B[5] : d < 0 ? (d < -.7 ? X.B[4] : X.B[3]) : (d > .7 ? X.B[1] : X.B[2]);
          if (e === 'moc' && Math.abs(d) > .75) c = H('#4ab040'); if (e === 'tho' && ((x * 7 + y * 3) % 11 === 0 || (y % 9 === 0 && Math.abs(d) < .6))) c = H('#2a1e10'); if (e === 'hoa' && Math.abs(d) < .4) c = H(y % 4 ? '#ffd060' : '#fff0b0');
          if (t > 0 && Math.abs(d) < .3 && y > 14 && y < 46 && y % 7 < 2) c = H(X.rune); s.px(x, y, c); } }
      s.poly([[cx - 9, 50], [cx + 9, 50], [cx + 7, 55], [cx - 7, 55]], (nx, ny) => lit(X.A, nx, ny)); for (const sd of [-1, 1]) s.ell(cx + sd * 9.5, 51.5, 1.6, 2, (nx, ny) => lit(X.A, nx, ny));
      s.ell(cx, 52.5, 1.8, 1.8, H(X.rune)); P(s, cx - .6, 51.8, '#ffffff');
      s.rect(cx - 1.6, 55, 3.2, 14, (x, y) => H((x + y) % 3 ? (e === 'moc' ? '#4a2a16' : '#2a2018') : X.ink)); s.ell(cx, 71, 2.4, 2.2, (nx, ny) => lit(X.A, nx, ny));
      aura(s, X.fx, cx, 6, 48, 6.5, t); },
    phu(s, e, t) { const X = E[e];
      for (let y = 3; y < 42; y++) for (let x = 3; x < 17; x++) { const jag = y > 38 && ((x * 5) % 3) < (y - 38); if (jag || ((x === 3 || x === 16) && (y * 7) % 5 === 0)) continue; s.px(x, y, lit(X.paper, (x - 10) / 7, (y - 22) / 19, .05)); }
      s.rect(6, 5, 6, 5, H('#b81e14')); s.rect(7, 6, 4, 3, H('#f0c8a0')); P(s, 8, 7, '#b81e14'); P(s, 9, 7, '#b81e14');
      const I = H(X.ink); for (const [x, y, w, h] of [[7, 13, 6, 1], [9, 14, 2, 5], [6, 19, 8, 1], [8, 21, 1, 6], [11, 21, 1, 6], [7, 27, 6, 1], [9, 29, 2, 6], [6, 32, 3, 1], [11, 32, 3, 1], [8, 36, 4, 1]]) s.rect(x, y, w, h, I);
      if (t > 1) { s.rect(4, 4, 12, 1, H(X.rune)); s.rect(4, 39, 12, 1, H(X.rune)); }
      aura(s, X.fx, 10, 5, 40, 7.5, t); },
    phien(s, e, t) { const X = E[e], cl = X.cloth;
      const pc = X.pole === 'metal' ? ['#5a6878', '#9aa8b8'] : X.pole === 'stone' ? ['#4a3e30', '#7a6a54'] : ['#4a2a16', '#7a4a26']; s.rect(19, 12, 3, 68, (x) => H(x < 20 ? pc[1] : pc[0])); s.poly([[19, 79], [22, 79], [20.5, 83]], (nx, ny) => lit(X.A, nx, ny));
      s.poly([[20.5, 0], [23, 8], [20.5, 11], [18, 8]], (nx, ny) => lit(X.A, nx, ny)); s.poly([[14, 10], [27, 10], [25, 13], [16, 13]], (nx, ny) => lit(X.A, nx, ny)); s.ell(20.5, 11.2, 1.4, 1.2, H(X.rune));
      if (e === 'moc') for (let y = 14; y < 78; y++) P(s, 20.5 + Math.sin(y * .4) * 1.8, y, y % 4 ? '#3a9a3a' : '#6ad050');
      for (let y = 15; y < 62; y++) for (let x = 6; x < 36; x++) { if (x > 18 && x < 23) continue; const strip = (x - 6) / 5 | 0, bot = 52 + (strip * 3 % 4) * 2.4 - Math.abs(((x - 6) % 5) - 2) * 1.6; if (y > bot || (x < 9 && y < 18 + (9 - x))) continue;
        let c = lit(cl, (x - 20) / 15, (y - 34) / 26, 0); const dd = Math.hypot(x + .5 - 20.5, y + .5 - 32), a = Math.atan2(y - 32, x - 20.5);
        if (Math.abs(dd - 7) < .6 || (dd < 4.5 && Math.abs(((a + dd * .7) % 2.1)) < .45)) c = H(X.rune); else if (t > 0 && dd > 8 && dd < 10 && ((a * 4 / Math.PI + 8) | 0) % 2 === 0) c = H(X.rune); else if (t > 1 && dd > 11 && dd < 12.5 && ((a * 6 / Math.PI + 12) | 0) % 3 === 0) c = H(X.rune);
        s.px(x, y, c); }
      s.rect(5, 15, 32, 1.4, H(X.rune)); aura(s, X.fx, 20.5, 14, 64, 17, t); } };
  const SZ = { kiem: [34, 78], phu: [20, 44], phien: [42, 84] };
  const EW = { kiemthuong: ['kiem', 0, 'thuong'], phuthuong: ['phu', 0, 'thuong'], phienthuong: ['phien', 0, 'thuong'], thanhcuong: ['kiem', 0], xichdong: ['kiem', 1], huyenthiet: ['kiem', 2], thapluc: ['phu', 0], thaplam: ['phu', 1], thaptim: ['phu', 2], phuto: ['phu', 2], phienluc: ['phien', 0], phienlam: ['phien', 1], phientim: ['phien', 2] };
  const he = () => window.heMain ? window.heMain() : 'kim', paint = k => { const [kind, t, fe] = EW[k], s = Spr(...SZ[kind]); PAINT[kind](s, fe || he(), t); return s.done(); },
    art = (k, sc) => { if (typeof SPK === 'undefined') return paint(k); const o = SPK; SPK = sc; try { return paint(k); } finally { SPK = o; } }; // the load-time checks run before scale.js
  const tilt = b => { const c = document.createElement('canvas'); c.width = c.height = 34; const g = c.getContext('2d'), q = 44 / b.height; g.translate(17, 17); g.rotate(Math.PI / 4); g.drawImage(b, -b.width * q / 2, -b.height * q / 2, b.width * q, b.height * q); return c; };
  // the sect's own sword and banner keep their drawing, recoloured onto the element's ramp by brightness
  const RECOL = new Set(['tulong', 'amthi']), recol = (src, R0) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const x = c.getContext('2d'); x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, c.width, c.height), d = im.data, R = R0.map(hexv);
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const f = Math.min(3.999, Math.pow((d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, .75) * 4), k = f | 0, u = f - k; for (let j = 0; j < 3; j++) d[i + j] = R[k][j] + (R[k + 1][j] - R[k][j]) * u; }
    x.putImageData(im, 0, 0); return c; };
  const c2 = {}, ws = window.weaponSmall, w1 = weapon, mem = (k, f) => c2[k] || (c2[k] = f());
  window.weaponSmall = k => EW[k] ? mem('s' + k + he(), () => art(k, .6)) : RECOL.has(k) ? mem('s' + k + he(), () => recol(ws(k), E[he()].ramp)) : ws(k);
  weapon = (k, vert = false) => EW[k] ? mem((vert ? 'v' : 'i') + k + he(), () => vert ? art(k, 1) : tilt(art(k, 1))) : RECOL.has(k) ? mem((vert ? 'v' : 'i') + k + he(), () => recol(w1(k, vert), E[he()].ramp)) : w1(k, vert);
  window.isPhu = k => !!EW[k] && EW[k][0] === 'phu';
  window.isKiem = k => (!!EW[k] && EW[k][0] === 'kiem') || k === 'tulong'; // Hằng Hà's blades, which hang in the air beside their owner
  addEventListener('load', () => { for (const e in E) for (const k of ['thanhcuong', 'thapluc', 'phientim']) { const o = window.heMain; window.heMain = () => e; try { console.assert(weapon(k, true).height > 40 && weapon(k).width === 40, 'element weapon', k, e); } finally { window.heMain = o; } } }); } // after scale.js has set up SPK
{ for (const w of CX_WEP) { const b = weapon(w[0], true), i = weapon(w[0]); console.assert(b.width > 6 && b.height > 20 && i.width === 34, 'weapon art', w[0]); } }
