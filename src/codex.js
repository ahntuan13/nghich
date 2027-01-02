// Bách khoa: maps, bosses, beasts, weapons, treasures, armour and items, after the layout of an in-game wiki.
// The data: the five lands of the first chapters, a tribulation boss for each realm up to Vấn Đỉnh, the beasts, books and items.
'use strict';
const CX_REALM = ['Ngưng Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần', 'Anh Biến', 'Vấn Đỉnh']; // only the realms the game has
const CX_BOSS = [['Huyết Lang Vương', 'hoa', 'Hay lao thẳng. Né ngang ngay khi vệt đỏ vừa hiện.'], ['Hỏa Linh Thú Vương', 'hoa', 'Phun lửa thành vòng rồi lao tới. Lướt xuyên vòng lửa, đừng lùi.'], ['Độc Nhãn Giao Mẫu', 'moc', 'Đạn độc xoay tròn. Đi vòng theo chiều xoáy, đừng đứng yên.'], ['Huyết Cừu Ma Ảnh', 'kim', 'Phi kiếm vây quanh rồi mới đâm vào. Đợi kiếm rung thì lướt ra.'], ['Lôi Kỳ Lân', 'thuy', 'Sét đánh vào vòng tròn báo trước. Luôn di chuyển.'], ['Cốt Long', 'tho', 'Quét tia lửa hồn. Lướt xuyên qua tia chứ đừng chạy trước nó.']]; // one at each tribulation up to Vấn Đỉnh
const CX_ELN = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ' }, CX_ELC = { kim: '#e8d070', moc: '#6ac04a', thuy: '#5ab0f0', hoa: '#f0603a', tho: '#c09a5a' };
// name, realm index, element, monsters, herb, ore, secret place, a line of our own
const CX_REG = [
  ['Lương Quốc', 0, 'moc', ['Sói xám', 'Heo rừng'], 'Linh Chi', 'Thiết Tinh', 'Hang bia cổ', 'Nước phàm nhân nhỏ, nơi cậu bé trong thôn lớn lên. Núi Hằng Hà chắn phía bắc, rừng và sông bao quanh làng.'],
  ['Hỏa Quốc', 1, 'hoa', ['Hỏa Linh', 'Hỏa Tước'], 'Hỏa Linh Hoa', 'Xích Đồng', 'Động Hỏa Thú', 'Đất nóng dưới chân núi lửa. Linh thú hệ hỏa nhiều, đá đỏ rực về đêm.'],
  ['Vạn Yêu Hải', 2, 'moc', ['Nhện sương', 'Hoa ăn hồn'], 'Độc Long Thảo', 'Mộc Tinh', 'Vẫn Thần Cốc', 'Vùng biển yêu ma, tu sĩ liều mạng săn yêu thú lấy đan. Sương độc phủ các đảo.'],
  ['Sở Quốc', 3, 'tho', ['Thạch nhân', 'Bọ cạp đất'], 'Sa Nhân Sâm', 'Hậu Thổ Tinh', 'Mật thất dưới quảng trường', 'Nước tu chân lớn, thành đá vàng giữa sa mạc. Dưới quảng trường cổ còn mật thất.'],
  ['Băng Nguyên', 4, 'thuy', ['Băng hồ', 'Huyền quy'], 'Tuyết Liên', 'Huyền Băng Ngọc', 'Vũ Chi Tiên Giới', 'Băng nguyên quanh năm tuyết phủ. Băng hồ và huyền quy ẩn dưới lớp tuyết.'],
];
// weapons drawn in art2.js: key, name, grade, kind, reach, speed, line, how to get, glow
const CX_WEP = [ // the weapons Ahn keeps (by element) are added in weapons3.js; the rest are being redone one by one
];
const CX_BEAST = [['baho', 'Bạch hổ', 3, 'Bãi gấu tây', 'Da bạch hổ'], ['nhenbach', 'Nhện bạch', 3, 'Hang nhện', 'Tơ bạch chu'], ['nganmao', 'Ngân Mao Hống', 3, 'Bãi sói gió', 'Ngân mao, nanh sói'], ['songduc', 'Song Dực Ma Báo', 6, 'Bãi sói gió (đầu đàn)', 'Ma báo dực'], ['uminh', 'U Minh Cự Mãng', 4, 'Hốc rắn', 'Vảy, xà đảm'], ['grey', 'Sói gió', 1, 'Lương Quốc', 'Nanh sói, da sói'], ['frost', 'Hàn sương lang', 2, 'Lương Quốc, Băng Nguyên', 'Băng phách'], ['blood', 'Huyết lang', 3, 'Lương Quốc (bên kia núi)', 'Nanh sói vương'], ['boar', 'Thiết bối trư', 1, 'Lương Quốc', 'Thịt lợn rừng, gai lưng'], ['bear', 'Hắc nguyệt hùng', 2, 'Lương Quốc', 'Da gấu, mật gấu'], ['snake', 'Thanh lân xà', 2, 'Lương Quốc, Vạn Yêu Hải', 'Vảy thủy mãng, túi độc'], ['mosquito', 'Văn thú', 2, 'Lương Quốc, ven sông', 'Cánh văn thú'], ['bat', 'Huyết bức', 1, 'Hang bia cổ', 'Cánh dơi'], ['spider', 'Quỷ diện chu', 3, 'Hang bia cổ, Vạn Yêu Hải', 'Tơ nhện, túi độc'], ['scorpion', 'Xích vĩ hạt', 3, 'Hang bia cổ, Sở Quốc', 'Đuôi độc'], ['bull', 'Man Ngưu Yêu', 5, 'Lương Quốc (bên kia núi), Thiên Ngưu Châu', 'Sừng ngưu, yêu đan bậc 2'], ['ho', 'Sơn hổ', 3, 'Bãi gấu tây', 'Da hổ']];

const robeIcon = col => { const s = Spr(20, 20), C = hexv(col), R = [mixv(C, [0, 0, 0], .5), mixv(C, [0, 0, 0], .25), C, mixv(C, [255, 255, 255], .3)]; s.poly([[6, 2], [14, 2], [19, 7], [16, 9], [15, 18], [5, 18], [4, 9], [1, 7]], (nx, ny) => lit(R, nx, ny, .1)); s.line(8, 2, 10, 8, R[0]); s.line(12, 2, 10, 8, R[3]); s.rect(5, 10, 10, 1, hexv('#d8b040')); return s.done(); };
const bossIcon = el => { const s = Spr(20, 20), B = ramp('#6a6058', '#a8a090', '#e0d8c8'); s.ell(10, 9, 7, 7, (nx, ny) => lit(B, nx, ny)); s.rect(6, 8, 3, 3, hexv(CX_ELC[el])); s.rect(11, 8, 3, 3, hexv(CX_ELC[el])); s.rect(7, 14, 6, 3, B[1]); for (let x = 7; x < 13; x += 2) s.px(x, 15, hexv('#202020')); s.poly([[3, 4], [1, -1], [6, 3]], B[2]); s.poly([[17, 4], [19, -1], [14, 3]], B[2]); return asThing(s.done(), 'bossmask', { c: CX_ELC[el], p: 0 }); };
// a map thumbnail: ground in the region's element, a hint of its land
const zoneThumb = (el, seed) => { const s = Spr(40, 26), base = { moc: ramp('#2a4a1a', '#3a6a24', '#5a8a34', '#7aa848'), hoa: ramp('#3a1410', '#6a2414', '#a8401a', '#e07a2a'), thuy: ramp('#a8b8c8', '#c8d4e0', '#e4ecf4', '#ffffff'), tho: ramp('#6a4a24', '#8a6a34', '#b08a48', '#d0aa64'), kim: ramp('#3a3a44', '#5a5a68', '#8a8a98', '#c0c0cc') }[el];
  s.rect(0, 0, 40, 26, (x, y) => base[clamp(Math.floor(1.6 + noise(x / 7 + seed, y / 7) * 1.4 + hash(x, y) * .5), 0, 3)]);
  if (el === 'moc') for (let k = 0; k < 6; k++) s.ell(4 + hash(k, seed) * 32, 4 + hash(seed, k) * 18, 3, 2.6, (nx, ny) => lit(ramp('#10260e', '#1e4416', '#2e6a22'), nx, ny));
  if (el === 'hoa') for (let k = 0; k < 5; k++) s.line(hash(k, seed) * 40, hash(seed, k) * 26, hash(k + 1, seed) * 40, hash(seed, k + 1) * 26, hexv('#ffb040'));
  if (el === 'thuy') for (let k = 0; k < 5; k++) s.poly([[k * 9, 26], [k * 9 + 4, 10 + hash(k, seed) * 6], [k * 9 + 8, 26]], (nx) => nx < 0 ? hexv('#ffffff') : hexv('#a8bccc'));
  if (el === 'tho') s.rect(12, 8, 16, 10, (x, y) => (x + y) % 4 ? hexv('#c8a060') : hexv('#8a6a3a'));
  if (el === 'kim') for (let k = 0; k < 4; k++) s.line(8 + k * 8, 22, 9 + k * 8, 5, hexv('#e0e4f0'));
  return asThing(s.done(), 'zone', { el, s: 7 + seed * 13, p: 0 }); };

function buildCodex(root, { beastSprite, toast, equip, outfit }) {
  const E = [], add = (cat, name, sub, icon, sections, rows, how, extra) => E.push({ cat, name, sub, icon, sections, rows, how, extra });
  CX_REG.forEach(([n, r, el, mn, herb, ore, cave, line], i) => add('map', n, `Hệ ${CX_ELN[el]}`, () => zoneThumb(el, i), line, [['Hệ linh khí', CX_ELN[el]], ['Mở ở cảnh giới', CX_REALM[r]], ['Quái', mn.join(', ')], ['Dược liệu', herb], ['Khoáng', ore], ['Bí cảnh', cave], ['Boss kiếp', CX_BOSS[r][0]]], i === 0 ? 'Nơi bắt đầu.' : `Đi tới khi đạt ${CX_REALM[r]}.`));
  CX_BOSS.forEach(([n, el, how], i) => add('boss', n, `Boss kiếp · ${CX_REALM[i]}`, () => bossIcon(el), how, [['Cảnh giới', CX_REALM[i]], ['Hệ', CX_ELN[el]], ['Khắc chế bằng', CX_ELN[{ kim: 'hoa', moc: 'kim', tho: 'moc', thuy: 'tho', hoa: 'thuy' }[el]]]], `Hiện ra sau các đạo thiên lôi khi độ kiếp lên ${CX_REALM[i + 1]}.`));
  CX_BEAST.forEach(([k, n, lv, where, drop]) => add('beast', n, `${yaoGroup(k)} · cấp ${lv}`, () => beastSprite(k), `Gặp ở ${where}.`, [['Nhóm', yaoGroup(k)], ['Cấp', 'Cấp ' + lv], ['Nơi gặp', where], ['Rơi đồ', typeof DROPS !== 'undefined' && DROPS[k] ? DROPS[k].map(([it, ch]) => `${ITEM[it] ? ITEM[it][0] : it} ${Math.round(ch * 100)}%`).join(', ') : drop]], 'Đánh bại để nhặt đồ rơi.'));
  CX_WEP.forEach(([k, n, g, kind, reach, sp, line, how, gl]) => add('weapon', n, `Vũ khí · ${g}`, () => weapon(k), line, [['Loại', kind], ['Phẩm cấp', g], ['Tầm đánh', reach + ' px'], ['Tốc độ', sp]], how, { key: k, glow: gl }));
  // Giáp: the robes a cultivator wears, one more opening at each step of realm, and Hằng Hà's robes by rank in the sect
  if (outfit) { OUTFITS.forEach(([n, , at, line], i) => { const w = Array.isArray(at) ? 'Mở khi lên ' + rname(...at) : at === 'drop' ? 'Rơi từ boss' + (DROP_NEED[i] ? ', mặc từ ' + rname(...DROP_NEED[i]) : '') : 'Áo môn phái'; add('armor', n, 'Trang phục · ' + w, () => outfit(i), line, [['Có từ', w], ['Đổi ở', 'Túi đồ (I) · Y phục']], w + '.'); });
    [['Hắc Bào', 'Boss bãi quái cấp 6–9 rơi (8%). Khí huyết +8%, kháng Thủy 15%. Mặc từ Ngưng Khí tầng 5.', 1], ['Bạch Bào', 'Boss cấp 11 rơi (6%). Khí huyết +12%, kháng Kim 20%. Mặc từ Trúc Cơ.', 2], ['Xích Bào', 'Boss săn cấp 12–14 rơi (6%). Khí huyết +15%, kháng Hỏa 20%. Mặc từ Trúc Cơ tầng 3.', 3], ['Tử Bào', 'Boss săn cấp 15–18 rơi (5%). Khí huyết +18%, kháng Thổ 25%. Mặc từ Kết Đan.', 4]]
      .forEach(([n, need, k]) => add('armor', n, 'Trang phục · boss rơi', () => outfit(null, k), need, [['Cách có', need]], 'Nhặt được là có trong Hành Trang.')); }
  for (const k in WSK) { const [n, line, he, , , , , , , q, at] = WSK[k]; add('book', n, 'Bí tịch · ' + QUAL[q][0], () => itemIcon(k), line, [['Phẩm chất', `${QUAL[q][0]} (${QUAL[q][1]})`], ['Hệ', { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', ma: 'Ma', tinh: 'Ngũ Hành' }[he]], ['Sát thương', wskText(k).split(', tốn')[0]], ['Linh lực', wskMp(k) + ' điểm'], ['Dùng từ', rname(...at)]], wskFrom(k)); }
  for (const k in ITEM) if (!k.startsWith('tp_') && !WSK[k]) add('item', ITEM[k][0], 'Vật phẩm', () => itemIcon(k), ITEM[k][2], [['Loại', 'Vật phẩm']], ITEM[k][2]);
  if (typeof CODEX_EXTRA === 'function') CODEX_EXTRA(add);
  const CATS = [['all', '✦', 'Tất cả'], ['map', '⌖', 'Bản đồ'], ['boss', '☠', 'Boss'], ['beast', '♞', 'Quái'], ['weapon', '⚔', 'Vũ khí'], ['armor', '衣', 'Giáp'], ['book', '卷', 'Bí tịch'], ['item', '◆', 'Vật phẩm']];
  root.innerHTML = '<nav class="cx-cats"></nav><div class="cx-mid"><input class="cx-q" type="search" placeholder="Tìm theo tên hoặc công dụng" aria-label="Tìm trong Bách khoa"><div class="cx-grid"></div></div><article class="cx-det" aria-live="polite"></article>';
  const nav = root.querySelector('.cx-cats'), grid = root.querySelector('.cx-grid'), det = root.querySelector('.cx-det'), q = root.querySelector('.cx-q');
  let cat = 'map', sel = E.find(e => e.cat === 'map');
  const cv = (e, px) => { const c = document.createElement('canvas'); putPic(c, e.icon()); c.style.cssText = `width:${px}px;height:${px}px;max-width:100%;object-fit:contain;image-rendering:${MUC.on ? 'auto' : 'pixelated'}`; return c; };
  const show = e => {
    sel = e; det.innerHTML = '';
    const head = document.createElement('div'); head.className = 'cx-head'; const fr = document.createElement('div'); fr.className = 'cx-ic big'; fr.append(cv(e, 92)); if (e.extra) fr.style.setProperty('--g', e.extra.glow);
    head.append(fr); head.insertAdjacentHTML('beforeend', `<div><small>${e.sub}</small><h3>${e.name}</h3></div>`); det.append(head);
    det.insertAdjacentHTML('beforeend', `<h4>Tổng quan</h4><p>${e.sections}</p><h4>Chỉ số &amp; thuộc tính</h4><dl>${e.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><h4>Cách sở hữu</h4><p>${e.how}</p>`);
    grid.querySelectorAll('.cx-card').forEach(c => c.setAttribute('aria-pressed', c.dataset.n === e.name));
  };
  const list = () => {
    nav.innerHTML = ''; for (const [k, ic, n] of CATS) { const b = document.createElement('button'); b.className = 'cx-cat'; b.setAttribute('aria-pressed', k === cat); b.innerHTML = `<i>${ic}</i><span>${n}<small>${k === 'all' ? E.length : E.filter(e => e.cat === k).length}</small></span>`; b.onclick = () => { cat = k; list(); }; nav.append(b); }
    const t = q.value.trim().toLowerCase(), L = E.filter(e => (cat === 'all' || e.cat === cat) && (!t || (e.name + ' ' + e.sections + ' ' + e.rows.map(r => r[1]).join(' ')).toLowerCase().includes(t)));
    grid.innerHTML = ''; for (const e of L) { const b = document.createElement('button'); b.className = 'cx-card'; b.dataset.n = e.name; const fr = document.createElement('div'); fr.className = 'cx-ic'; fr.append(cv(e, 64)); b.append(fr); b.insertAdjacentHTML('beforeend', `<b>${e.name}</b><small>${e.sub}</small>`); b.onclick = () => show(e); grid.append(b); }
    if (!L.includes(sel) && L.length) sel = L[0]; if (sel) show(sel);
  };
  q.oninput = list; list();
}
