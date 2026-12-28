// The first seven steps of Ahn's sheet of robes and weapons (Tong_Hop_20..., 28/12), Ngưng Khí to Kết Đan Viên Mãn. The file's
// big flat numbers (HP 450..12500, ATK 150..4600) are turned into shares of the hero's own, so the game stays balanced.
// Pictures: tools/gear/cut.py -> img/xp/gear.png (row 0: weapons upright, 64x96; row 1 at y=96: robe icons, 34x34).
'use strict';
{
  const R = R5;
  // [name, look, opens at [r, s], line, colours and marks, [khí huyết, element resisted, share], other gifts]
  const ROBES7 = [
    ['Thanh Mộc Phàm Y', 'g1', [1, 0], 'Áo vải xanh thẫm đai nâu của đệ tử ngoại môn.',
      { robe: R('#0e2a2c', '#17403f', '#215652', '#2f6e66', '#44887c'), inner: R('#8a9488', '#b4bcae', '#d8ddd0'), trim: R('#0a1c1e', '#122c2e', '#1c3e3e', '#28524e'), sash: R('#4a3018', '#6e4a26', '#946a38'), lower: R('#0e2226', '#163236', '#1e4446', '#2a5654'), collar: '#c8cebc', tassel: '#946a38' },
      { belt: '#c89a50' }, [.05], { tv: .1 }],
    ['Xích Hỏa Đan Bào', 'g2', [1, 6], 'Đan bào phủ giáp đồng, đai đỏ của luyện đan sư Dược Cốc.',
      { robe: R('#241c14', '#3a2c1c', '#544028', '#705636', '#8c7046'), inner: R('#7a2a14', '#a8421c', '#d0662a'), trim: R('#181008', '#281c0e', '#3a2a16', '#4e3a20'), sash: R('#6a0c0c', '#a81c18', '#e03c28'), lower: R('#1c1612', '#2c241c', '#3e3228', '#524234'), collar: '#e0a040', tassel: '#e03c28' },
      { plate: ['#4a2c08', '#8a5c14', '#c89028', '#f4cc60'], chest: 1, hem: '#c89028', belt: '#e8b040', tails: '#c42a20' }, [.08, 'hoa', .12], { mp: .05 }],
    ['Huyền Thiết Bào', 'g3', [2, 0], 'Đạo bào xám lam, giáp vai huyền thiết, bao tay da.',
      { robe: R('#1c2636', '#2c3a50', '#40526c', '#586c88', '#748aa6'), inner: R('#8a94a4', '#b8c0cc', '#e2e8ee'), trim: R('#10161f', '#1a2230', '#263244', '#34425a'), sash: R('#14161a', '#22262c', '#343a42'), lower: R('#161e2c', '#222c3e', '#303c52', '#404e66'), collar: '#d0d8e4', tassel: '#748aa6' },
      { plate: ['#20242c', '#444c5a', '#727c8c', '#b4bece'], cuff: '#6a4426', belt: '#aab4c4' }, [.1], { def: .06, mpr: .18 }],
    ['Băng Tinh Hàn Y', 'g4', [2, 2], 'Áo trắng ánh ngọc như băng Hàn Tuyền.',
      { robe: R('#6a9e96', '#96c4bc', '#c0e0da', '#e2f4f0', '#ffffff'), inner: R('#7ac0b4', '#b0e0d8', '#e8fbf8'), trim: R('#2a6a62', '#3e8a80', '#5cb0a4', '#88d4c8'), sash: R('#2a7a70', '#44a498', '#72ccc0'), lower: R('#7aa8a2', '#a4ccc6', '#cce6e2', '#eefaf8'), collar: '#5cb0a4', tassel: '#44a498' },
      { hem: '#5cc8c0', belt: '#d8fffa', tails: '#8ae0d8', frost: '#ffffff' }, [.12, 'thuy', .18], { dodge: .1, slow: 1.5 }],
    ['Kim Lân Bảo Y', 'g5', [3, 0], 'Bảo y lam thẫm vảy kim lân, dải lụa vàng quấn vai.',
      { robe: R('#141240', '#201e60', '#2e2c82', '#403ea4', '#5856c4'), inner: R('#8a6a18', '#c09a2c', '#f0d060'), trim: R('#4a3408', '#7a5a10', '#b08a1c', '#e8c040'), sash: R('#7a5a10', '#b08a1c', '#e8c040'), lower: R('#0e0c30', '#18164a', '#242264', '#32307e'), collar: '#f0d060', tassel: '#40c080' },
      { plate: ['#5a4008', '#a07810', '#e0b428', '#fff088'], chest: 2, hem: '#e8c040', belt: '#fff088', ribbon: ['#a07810', '#f0c830'], gem: '#40e090' }, [.18], { def: .1 }],
    ['U Minh Quỷ Bào', 'g6', [3, 1], 'Bào đỏ đen của Thi Âm Tông, gai xương trên vai.',
      { robe: R('#1c0608', '#330a0e', '#4e1016', '#6e181e', '#92242a'), inner: R('#1a1014', '#2a1a20', '#40262e'), trim: R('#0a0406', '#14080a', '#200c10', '#301218'), sash: R('#14080a', '#2a0c10', '#4a1418'), lower: R('#14060a', '#240a0e', '#360e14', '#4a141a'), collar: '#a8303a', tassel: '#e04a4a' },
      { plate: ['#2a2024', '#5a4a4e', '#8a7a7c', '#d8ccc4'], spikes: 1, hem: '#8a1820', belt: '#c8b8b0', tails: '#6a1018', wisps: '#e0303a' }, [.2], { def: .08, kill: .03, atk: .06 }],
    ['Thiên Cương Chiến Giáp', 'g7', [3, 3], 'Chiến giáp đồng nâu cổ lông thú, ngọc lục trước ngực.',
      { robe: R('#2a1a0e', '#442c18', '#604022', '#7e562e', '#9c6e3c'), inner: R('#14402c', '#1e6044', '#2c845c'), trim: R('#1a1008', '#2c1c0e', '#402a14', '#563a1c'), sash: R('#14402c', '#1e6044', '#2c845c'), lower: R('#0e2a1e', '#163e2c', '#1e523a', '#28684a'), collar: '#d8c8a8', tassel: '#2c845c' },
      { plate: ['#3a240c', '#6e4818', '#a87428', '#e0ac50'], big: 1, chest: 2, hem: '#a87428', belt: '#e0ac50', fur: ['#8a7a64', '#d8ccb4'], gem: '#3ae0a0' }, [.22], { def: .14, atk: .08, reflect: .12 }],
  ];
  ROBES7.forEach(([n, key, at, line, look, mark, st, gift], i) => {
    LOOK[key] = { ...look, gear: { ...mark, icon: i } };
    OUTFITS[2 + i] = [n, key, at, line]; // the seven realm robes they take the places of, so a saved choice stays a robe
    OUT_ST[2 + i] = [st[0], st[1], st[2], gift];
  });

  const IMG = tallImg('gear');
  const piece = (x, y, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); if (IMG.complete && IMG.naturalWidth) q.drawImage(IMG, x, y, w, h, 0, 0, w, h); return c; };
  const cache = {}, mem = (k, f) => IMG.complete && IMG.naturalWidth ? cache[k] || (cache[k] = f()) : f();
  window.gearRobeIcon = key => LOOK[key] && LOOK[key].gear && mem('r' + key, () => piece(LOOK[key].gear.icon * 34, 96, 34, 34));

  // [key, name, grade, kind, line, [r, s], price in bạc, hold, grip from the butt, height, gifts]
  const WEPS7 = [
    ['g_moc', 'Thanh Mộc Kiếm', 'Phàm phẩm', 'Kiếm', 'Kiếm gỗ linh ánh lục.', [1, 0], 200, 'kiem', 9, 64, { mul: 1.35, el: ['moc', .08] }, '#a8ffc8'],
    ['g_hoa', 'Xích Hỏa Đoản Đao', 'Phàm phẩm', 'Đoản đao', 'Đoản đao đỏ rực, chém ra lửa.', [1, 6], 600, 'kiem', 8, 50, { mul: 1.55, spd: 1.1, el: ['hoa', .1], burn: 1.5 }, '#ff8a40'],
    ['g_huyen', 'Huyền Thiết Trọng Kiếm', 'Linh phẩm', 'Trọng kiếm', 'Trọng kiếm đen khắc phù văn, nặng mà phá giáp.', [2, 0], 1500, 'kiem', 11, 74, { mul: 2.1, spd: .9, pen: .08 }, '#b4c4d8'],
    ['g_bang', 'Băng Tinh Hàn Phiến', 'Linh phẩm', 'Quạt', 'Quạt băng, quạt đâu chậm đấy.', [2, 2], 2600, 'quat', 7, 40, { mul: 2.2, spd: 1.15, el: ['thuy', .12], slow: 2 }, '#c0f0ff'],
    ['g_lan', 'Kim Lân Thương', 'Địa phẩm', 'Trường thương', 'Trường thương vàng, mũi vảy kim lân.', [3, 0], 4500, 'thuong', 34, 92, { mul: 2.6, spd: 1.05, pen: .12, beast: .15 }, '#ffe080'],
    ['g_uminh', 'U Minh Quỷ Phiên', 'Địa phẩm', 'Quỷ phiên', 'Phiên đầu lâu lửa ma, hút hồn trả linh lực.', [3, 1], 7000, 'thuong', 30, 88, { mul: 2.9, spd: .95, pen: .1, mp: .004 }, '#6affb0'],
    ['g_cuong', 'Thiên Cương Cự Phủ', 'Địa phẩm', 'Cự phủ', 'Cự phủ hai lưỡi, bổ một nhát chấn cả đất.', [3, 3], 11000, 'riu', 18, 74, { mul: 3.3, spd: .85, pen: .15, stun: .5, full: .1 }, '#f0c060'],
  ];
  const W = Object.fromEntries(WEPS7.map((w, i) => [w[0], { i, at: w[5], price: w[6], kind: w[7], grip: w[8], h: w[9], g: w[10], col: w[11] }]));
  window.GEAR_WEP = W;
  const pct = x => Math.round(x * 100) + '%';
  window.gearText = k => { const w = W[k]; if (!w) return ''; const g = w.g;
    return [g.spd ? `tốc đánh ${g.spd > 1 ? '+' : ''}${pct(g.spd - 1)}` : '', g.el ? `+${pct(g.el[1])} sát thương hệ ${({ moc: 'Mộc', hoa: 'Hỏa', thuy: 'Thủy' })[g.el[0]]}` : '', g.burn ? 'thiêu đốt' : '', g.pen ? `phá giáp +${pct(g.pen)}` : '', g.slow ? 'làm chậm' : '', g.beast ? `+${pct(g.beast)} lên yêu thú` : '', g.mp ? 'đánh trúng hồi linh lực' : '', g.stun ? 'làm choáng' : '', g.full ? `+${pct(g.full)} khi đầy máu` : ''].filter(Boolean).join(' · '); };
  for (const [k, n, grade, kind, line, at, price, , , , g, col] of WEPS7) CX_WEP.push([k, n, grade, kind, 200, `x${g.mul} sát thương`, line, `Binh Khí Các của phái, ${price} bạc.`, col]);

  // the weapon upright at k times its drawn size
  const art = (k, z) => mem('a' + k + z, () => { const w = W[k], src = piece(w.i * 64 + 8, 96 - w.h, 48, w.h), c = document.createElement('canvas'); c.width = Math.round(48 * z); c.height = Math.round(w.h * z); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, c.width, c.height); return c; });
  const icon = k => mem('i' + k, () => { const b = art(k, 1), c = document.createElement('canvas'); c.width = c.height = 34; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.translate(17, 17);
    const fan = W[k].kind === 'quat', z = fan ? 32 / Math.max(48, b.height) : 42 / b.height; if (!fan) q.rotate(Math.PI / 4); q.drawImage(b, -b.width * z / 2, -b.height * z / 2, b.width * z, b.height * z); return c; });
  const w4 = weapon, s4 = window.weaponSmall, h4 = window.heldWeapon;
  weapon = (k, vert = false) => !W[k] ? w4(k, vert) : vert ? art(k, 1) : icon(k);
  window.weaponSmall = k => !W[k] ? s4(k) : art(k, .55);
  window.heldWeapon = k => { const w = W[k]; if (!w) return h4(k); const c = w.col; return { img: art(k, 1), grip: w.grip, kind: w.kind, grade: w.i < 2 ? 1 : w.i < 4 ? 2 : 3, col: [c, c, c] }; };
}
// the marks of a robe on the tall figure, placed from the part map of the frame (so every pose and both sexes carry them)
function tallGear(c, m, sx, sy, view) {
  const M = tallPixels('tall_map'), W = TALL.FW, H = TALL.FH, q = c.getContext('2d');
  const part = (x, y) => { const i = ((sy + y) * M.w + sx + x) * 4; return M.d[i + 3] ? M.d[i] / 20 | 0 : 0; };
  const robe = p => p === 3 || p === 4 || p === 5 || p === 6;
  const span = y => { let l = -1, r = -1; for (let x = 0; x < W; x++) if (robe(part(x, y))) { if (l < 0) l = x; r = x; } return [l, r]; };
  let top = -1; for (let y = 34; y < H - 30 && top < 0; y++) { const [l, r] = span(y); let n = 0; for (let x = 0; x < W; x++) if (robe(part(x, y))) n++; if (l >= 0 && r - l >= 13 && n >= 8) top = y; } // the shoulders; the hair above holds stray cloth pixels
  if (top < 0) return c;
  let belt = -1; for (let y = top + 6; y < H - 20 && belt < 0; y++) { let n = 0; for (let x = 0; x < W; x++) if (part(x, y) === 6) n++; if (n >= 4) belt = y; }
  if (belt < 0) belt = top + 18;
  const [l, r] = span(top + 2), cx = Math.round((l + r) / 2), side = view === 2, front = view === 0;
  const px = (x, y, col, w = 1, h = 1) => { q.fillStyle = col; q.fillRect(x, y, w, h); };
  const over = (x, y, col) => { if (x >= 0 && x < W && y >= 0 && y < H && robe(part(x, y))) px(x, y, col); };
  const behind = f => { q.save(); q.globalCompositeOperation = 'destination-over'; f(); q.restore(); };
  if (m.chest) for (let y = top + 3; y < belt - 1; y++) { const [a, b] = span(y), half = side ? 4 : m.chest > 1 ? 7 : 6; for (let x = Math.max(a + 2, cx - half); x <= Math.min(b - 2, cx + half); x++) { const s = (x + (y >> 1) * 2) % 4; if (y % 2 === 0) over(x, y, s ? m.plate[2] : m.plate[3]); else over(x, y, s === 2 ? m.plate[0] : m.plate[1]); } }
  if (m.hem) { for (let x = 0; x < W; x++) for (let y = H - 2; y > belt + 8; y--) { const p = part(x, y); if (p === 3 || p === 4) { px(x, y - 1, m.hem, 1, 2); break; } } }
  if (m.belt) { for (let x = 0; x < W; x++) if (part(x, belt) === 6) px(x, belt, m.belt); if (front) { px(cx - 1, belt - 1, m.belt, 3, 4); } }
  if (m.cuff) for (let y = belt - 4; y < belt + 3; y++) { const [a, b] = span(y); if (a >= 0) { px(a, y, m.cuff, 3, 1); if (!side) px(b - 2, y, m.cuff, 3, 1); } }
  if (m.gem && front) { px(cx - 1, top + 8, '#1a1408', 4, 5); px(cx, top + 9, m.gem, 2, 3); px(cx, top + 9, '#ffffff'); }
  if (m.frost) for (const [dx, dy] of [[-6, 9], [4, 15], [-3, 27], [7, 31], [-8, 36], [2, 40]]) over(cx + dx, top + dy, m.frost);
  if (m.tails && !side) for (const d of [-3, 2]) { for (let k = 0; k < 20; k++) px(cx + d + (k > 10 ? Math.sign(d) : 0), belt + 3 + k, k % 6 === 5 ? m.belt || m.tails : m.tails, 2, 1); }
  if (m.plate) { const P = m.plate, big = m.big ? 1 : 0, ends = side ? [[cx, 1]] : [[l + 1, -1], [r - 1, 1]];
    for (const [ex, d] of ends) { const w = 9 + big * 2, x0 = Math.round(ex - w / 2 + d), y0 = top - 2 - big;
      px(x0 + 1, y0, '#140e0a', w - 2, 1); px(x0, y0 + 1, '#140e0a', w, 6 + big);
      px(x0 + 1, y0 + 1, P[3], w - 2, 1); px(x0 + 1, y0 + 2, P[2], w - 2, 2); px(x0 + 1, y0 + 4, P[1], w - 2, 1); px(x0 + 1, y0 + 5, P[2], w - 2, 1); px(x0 + 1, y0 + 6, P[0], w - 2, 1 + big);
      if (m.spikes || m.big) for (const k of m.spikes ? [1, 4, 7] : [2, 7]) { const hx = x0 + (d < 0 ? k : w - 1 - k), n = m.spikes ? 4 : 3; for (let j = 1; j <= n; j++) px(hx + (j > 2 ? d : 0), y0 - j, P[j === n ? 3 : 2], j < 2 ? 2 : 1, 1); } } }
  if (m.fur) { const F = m.fur, half = side ? 6 : 9; for (let x = -half; x <= half; x++) { if (!side && front && Math.abs(x) < 3) continue; const y = top - 1 + (Math.abs(x) > half - 3 ? 1 : 0); px(cx + x, y, F[x & 1], 1, 3 + (x & 1)); } }
  if (m.ribbon) behind(() => { const [a, b] = m.ribbon; for (const d of side ? [-1] : [-1, 1]) for (let k = 0; k <= 40; k++) { const t = k / 40, x = Math.round(cx + d * (5 + Math.sin(t * 2.6) * 15)), y = Math.round(top - 1 + t * t * 40 - Math.sin(t * 3.14) * 12); px(x, y, t % .2 < .1 ? b : a, 2, 2); } });
  if (m.wisps) behind(() => { for (const [dx, dy, n] of [[-15, 14, 6], [14, 6, 8], [-13, 40, 7], [15, 34, 5], [-9, 2, 4]]) for (let j = 0; j < n; j++) px(cx + dx + (j % 3) - 1, top + dy - j, j < 2 ? m.wisps : '#7a1018', j < n - 2 ? 2 : 1, 1); });
  return c;
}
