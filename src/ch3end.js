// Chapter III, its last parts (KE-HOACH-CHUONG-3.md, đợt 5): the new things and where they come from, putting shards together,
// the heart demon after the Hóa Thần tribulation, and the three tasks that lead to the Anh Biến Ngọc.
// What the plan does not settle (numbers, names of tasks, how the demon fights) is Claude's choice, listed in GHI-CHU-CAP-NHAT.md.
'use strict';

// ---------- things ----------
Object.assign(ITEM, {
  manhgiap: ['Mảnh Giáp Sở Cổ', 'crystal', '10 mảnh ghép thành Sở Cổ Chiến Giáp ở Thợ rèn Sở Cổ (Sở Quốc, Băng Nguyên). Rơi từ Tinh Anh Sở Quốc và U Minh Sở Miếu (25%).'],
  manhngoc: ['Mảnh Ngọc Tuyết', 'crystal', '10 mảnh ghép thành Băng Phách Hàn Thương ở Thợ rèn Sở Cổ. Rơi từ Tinh Anh Băng Nguyên và Hàn Uyên Băng Cốc (25%).'],
  tantrang: ['Tàn Trang Hóa Thần Quyết', 'scroll', '3 trang ghép thành bí tịch Hóa Thần Quyết (đỏ). Rơi từ Hàn Uyên Băng Hoàng (3%; 30 lần liền không ra thì chắc ra).'],
  ankytro: ['Ấn Ký Tro Tàn', 'talisman', 'Có được khi hạ Sở Vương lần đầu. Mang theo thì Hàn Ý trong Băng Cốc tăng chậm đi một phần ba.'],
  ankyhan: ['Ấn Ký Hàn Uyên', 'talisman', 'Có được khi hạ Băng Hoàng lần đầu. Mang theo thì đòn của tâm ma yếu đi một phần tư.'],
  tnso: ['Tàn Niệm Sở Cung', 'core', 'Chấp niệm còn sót lại của Sở Cung Lão Quỷ. Mang cho Người Bí Ẩn.'],
  tnbang: ['Tàn Niệm Băng Phách', 'core', 'Chấp niệm còn sót lại của Băng Phách Lão Tổ. Mang cho Người Bí Ẩn.'],
  manhlenh: ['Mảnh Lệnh Bài Tàn', 'jade', 'Quái Sở Quốc rơi (45%). Nộp cho nhiệm vụ ngày, hoặc 6 mảnh cùng 6 Tinh Thể Hàn Sương ghép Bùa Kháng Tâm Ma.'],
  tinhthe: ['Tinh Thể Hàn Sương', 'crystal', 'Quái Băng Nguyên rơi (50%). Nộp cho nhiệm vụ ngày, hoặc ghép Bùa Kháng Tâm Ma.'],
  botro: ['Bột Tro Linh', 'herb', 'Quái Sở Quốc rơi (30%). 10 phần luyện một Đan Tĩnh Tâm.'],
  buakhang: ['Bùa Kháng Tâm Ma', 'talisman', 'Tự dùng khi tâm ma hiện: đòn của nó yếu đi một phần tư.'],
  dantinh: ['Đan Tĩnh Tâm', 'pill_b', 'Tự uống khi tâm ma hiện: đòn của nó yếu đi một phần năm.'],
  daudem: ['Dấu Đêm', 'jade', 'Nhiệm vụ ngày cho. Ngoài giờ đêm, 2 Dấu Đêm gọi được phân thân của Người Bí Ẩn trong 30 phút, mỗi ngày một lần.'],
  vesomieu: ['Vé U Minh Sở Miếu', 'scroll', 'Nhiệm vụ tuần cho. Vào miếu thêm một lần khi hôm nay đã hạ Sở Vương.'],
  vebangcoc: ['Vé Hàn Uyên Băng Cốc', 'scroll', 'Nhiệm vụ tuần cho. Vào cốc thêm một lần khi hôm nay đã hạ Băng Hoàng.'],
});
for (const [k] of C3_BEASTS.soquoc.mob) DROPS[k].push(['manhlenh', .45], ['botro', .3]);
for (const [k] of C3_BEASTS.tuyetvuc.mob) DROPS[k].push(['tinhthe', .5]);

// ---------- what the chiefs leave besides their own rows ----------
const c3Own = (S, k) => (S.weps || []).includes(k);
function c3GiveWep(k) {
  const A = C3.api, S = A.S, n = (CX_WEP.find(r => r[0] === k) || [k, k])[1];
  if (c3Own(S, k)) { const b = Math.round(GEAR_WEP[k].price * .05); S.bac = (S.bac || 0) + b; return A.toast(`Rơi ${n}, đã có rồi: đổi thành ${b} bạc.`); }
  S.weps = [...(S.weps || []), k]; A.banner('Vũ khí mới: ' + n, '#ffd040'); A.toast(`Được ${n}, dùng từ ${rname(...GEAR_WEP[k].at)}. Mở Túi đồ (I) để thay.`); A.renderBag(); A.save();
}
function c3GiveRobe(i) {
  const A = C3.api, S = A.S, n = OUTFITS[i][0];
  if ((S.robes || []).includes(i)) { S.bac = (S.bac || 0) + 2000; return A.toast(`Rơi ${n}, đã có rồi: đổi thành 2000 bạc.`); }
  S.robes = [...(S.robes || []), i]; A.banner('Y phục mới: ' + n, '#ffd040'); A.toast(`Được ${n}, mặc từ ${rname(...DROP_NEED[i])}. Mở Túi đồ (I) để thay.`); A.renderBag(); A.save();
}
C3.loot = w => {
  const A = C3.api, S = A.S, key = w.boss && w.boss.key; if (!key || !S) return;
  // the instance as the fifth step of a night chain, at the peak hour: rare things fall a fifth more often
  const land = key === 'um_b' ? 'soquoc' : key === 'hb_b' ? 'tuyetvuc' : null, luck = land && c3Peak() && (S.c3ng || {})[land] && S.c3ng[land].b === 4 ? 1.2 : 1;
  const roll = (it, p) => { if (Math.random() < p * luck) A.gain(it, 1); };
  if (key === 'um_g' || key === 'um_j' || key === 'e_sq') { roll('manhgiap', .25); C3.elite(); } // the Sở side's elites count for its weekly task
  if (key === 'hb_g' || key === 'hb_j' || key === 'e_tv') roll('manhngoc', .25);
  const q = A.Q(); // the first of the hidden tasks: each of the two elites still holds a remnant
  if (q && q.id === 'c3_an1' && A.qActive()) { const it = key === 'e_sq' ? 'tnso' : key === 'e_tv' ? 'tnbang' : null; if (it && !(S.items[it] > 0)) A.gain(it, 1); }
  if (key === 'um_b') { if (!(S.items.ankytro > 0)) A.gain('ankytro', 1); if (Math.random() < .12 * luck) c3GiveWep('g_sovuong'); roll('bt41', .05); }
  if (key === 'hb_b') {
    if (!(S.items.ankyhan > 0)) A.gain('ankyhan', 1); if (Math.random() < .12 * luck) c3GiveRobe(30);
    S.c3tt = (S.c3tt | 0) + 1; if (Math.random() < .03 * luck || S.c3tt >= 30) { S.c3tt = 0; A.gain('tantrang', 1); }
  }
};

// ---------- putting shards together ----------
const C3_FORGE = [
  ['Sở Cổ Chiến Giáp', { manhgiap: 10 }, 'robe', 29], ['Băng Phách Hàn Thương', { manhngoc: 10 }, 'wep', 'g_bangphach'], ['Bí tịch Hóa Thần Quyết', { tantrang: 3 }, 'item', 'bt42'],
  ['Bùa Kháng Tâm Ma', { manhlenh: 6, tinhthe: 6 }, 'item', 'buakhang'], ['Đan Tĩnh Tâm', { botro: 10 }, 'item', 'dantinh'],
];
// the game's own window (#cult) holds the panels of this chapter: a title, a line, rows with a button, and Đóng
function c3Panel(title, line, rows) {
  const m = document.getElementById('cult'); m.innerHTML = '';
  const add = (tag, text, box = m) => { const e = document.createElement(tag); if (text) e.textContent = text; box.append(e); return e; };
  add('h3', title); add('p', line).style.cssText = 'margin:0 0 8px;font-size:13px';
  for (const [name, need, label, ok, go] of rows) { const row = add('div'); row.style.cssText = 'display:flex;gap:10px;align-items:center;justify-content:space-between;margin:5px 0;font-size:13px';
    const t = add('span', '', row); add('b', name, t); add('br', '', t); add('small', need, t);
    const b = add('button', label, row); b.disabled = !ok; b.style.flex = 'none'; b.onclick = go; }
  const foot = add('div'); foot.className = 'row2'; add('button', 'Đóng', foot).onclick = () => m.hidden = true; m.hidden = false;
}
function c3Forge() {
  const A = C3.api, S = A.S, have = k => S.items[k] || 0;
  c3Panel('Thợ rèn Sở Cổ', 'Ghép mảnh, luyện bùa và đan. Nguyên liệu mất khi ghép.', C3_FORGE.map(([name, need, kind, id]) => {
    const owned = (kind === 'robe' && (S.robes || []).includes(id)) || (kind === 'wep' && c3Own(S, id));
    const ok = !owned && Object.entries(need).every(([k, n]) => have(k) >= n);
    return [name, Object.entries(need).map(([k, n]) => `${ITEM[k][0]} ${have(k)}/${n}`).join(', '), owned ? 'Đã có' : 'Ghép', ok, () => {
      for (const [k, n] of Object.entries(need)) { S.items[k] -= n; if (!S.items[k]) delete S.items[k]; }
      if (kind === 'robe') c3GiveRobe(id); else if (kind === 'wep') c3GiveWep(id); else { A.gain(id, 1); A.toast(`Ghép xong ${ITEM[id][0]}.`); }
      A.renderBag(); A.save(); c3Forge(); }];
  }));
}
C3_FIELDS.soquoc.npc.push({ who: 't3', x: 990, y: 1010, n: 'Thợ rèn Sở Cổ', shop: 'ghep', line: '' });
C3_FIELDS.tuyetvuc.npc.push({ who: 't3', x: 1130, y: 1280, n: 'Thợ rèn Sở Cổ', shop: 'ghep', line: '' });

// ---------- the heart demon: a copy of the hero that fights ----------
// cut: what is left of its blows after the things that guard the mind
function c3Ghost(cut, title, name) {
  const A = C3.api, M = A.W, h = A.hero, free = (x, y) => A.walkable(x | 0, y | 0);
  const [x, y] = [[100, 0], [-100, 0], [0, 70], [0, -70]].map(([dx, dy]) => [h.x + dx, h.y + dy]).find(p => free(...p)) || [h.x, h.y];
  const w = A.MON('grey', Math.round(x), Math.round(y), `${name} của ${A.S.name}`);
  LOOK.tamma = { ...LOOK.player }; // the hero as they are dressed now
  w.look = 'tamma'; w.tint = '#6a0830'; w.he = undefined; w.lv = A.heroLv(); w.max = bossHp(lvPow(w.lv), 1);
  w.boss = { key: 'tamma', title, sc: 1, drops: [], tier: 1, col: '#c01848' }; w.trial = 1; w.aggro = 1; w.picked = 1;
  M.mon.push(w); A.sheet('arcane-teleport-in', w.x, w.y);
  return { W: M, mon: w, cut, next: 2.2, dash: 4.5, pose: 0, marks: [], rush: null };
}
function c3GhostGone(G) { const w = G.mon; w.dead = 1e9; const i = G.W.mon.indexOf(w); if (i >= 0) G.W.mon.splice(i, 1); }
function c3GhostStep(G, dt) {
  const A = C3.api, h = A.hero, w = G.mon; if (w.dead) return;
  w.picked = 1; w.aggro = 1; w.run = 0;
  const dx = h.x - w.x, dy = h.y - w.y, d = Math.hypot(dx, dy) || 1, held = w.ice > 0, hurt = share => A.hit(Math.max(1, Math.round(A.hpMax() * share * G.cut)));
  const move = (vx, vy) => { const X = w.x + vx * dt, Y = w.y + vy * dt; if (A.walkable(X | 0, Y | 0)) { w.x = X; w.y = Y; } }, pose = () => { w.sk = { ph: 'cast' }; G.pose = .45; };
  if (G.pose > 0 && (G.pose -= dt) <= 0) w.sk = null;
  if (held) G.rush = null;
  else {
    w.f = dx >= 0 ? 1 : -1;
    if (G.rush) { // lao tới: it gathers itself, then crosses the ground along the line it chose
      if ((G.rush.t -= dt) <= 0) G.rush = G.rush.wind ? { t: .3, vx: dx / d * 420, vy: dy / d * 420 } : null;
      else if (!G.rush.wind) { move(G.rush.vx, G.rush.vy); w.run = 1; if (!G.rush.hit && d < 30) { G.rush.hit = 1; hurt(.14); } }
    } else if (d > 34) { move(dx / d * 70, dy / d * 70); w.run = 1; }
    if (d < 40 && w.cd <= 0) { w.cd = 1.2; pose(); hurt(.07); A.sheet('melee-x-slash', h.x, h.y - 24, { s: .6 }); }
    // kiếm vây: swords fall where the hero stands and around
    if ((G.next -= dt) <= 0) { G.next = 3.3; pose(); const a0 = Math.random() * 6.283;
      for (const [ox, oy] of [[0, 0], [Math.cos(a0) * 80, Math.sin(a0) * 50], [-Math.cos(a0) * 80, -Math.sin(a0) * 50]]) { const m = { x: h.x + ox, y: h.y + oy, r: 44, t: 1.15 }; G.marks.push(m); A.sheet('telegraphs-aoe-circle-warn', m.x, m.y, { s: 1 }); } }
    if ((G.dash -= dt) <= 0 && d > 60) { G.dash = 5.5; G.rush = { wind: 1, t: .55 }; A.float(w.x, w.y - 80, 'Lao tới!', '#ff9a7a'); }
  }
  let struck = 0; for (const m of G.marks) if ((m.t -= dt) <= 0) { A.sheet('melee-blade-beam-slash', m.x, m.y, { s: m.r / 46, tint: '#ff4a6a' }); if (!struck && Math.hypot(h.x - m.x, (h.y - m.y) / .6) < m.r) { struck = 1; hurt(.22); } }
  G.marks = G.marks.filter(m => m.t > 0);
}
// what guards the mind, and uses up what is used once
function c3Guard() {
  const S = C3.api.S, used = []; let cut = 1;
  if (S.items.ankyhan > 0) { cut *= .75; used.push(ITEM.ankyhan[0]); }
  for (const [k, f] of [['buakhang', .75], ['dantinh', .8]]) if (S.items[k] > 0) { if (!--S.items[k]) delete S.items[k]; cut *= f; used.push(ITEM[k][0]); }
  return [cut, used];
}
const c3Said = used => used.length ? ` ${used.join(', ')} làm đòn của nó yếu đi.` : '';
let c3Line = null; // the words at the top while a demon or a night task runs
function c3Note(text) {
  if (!text) { if (c3Line) c3Line.hidden = true; return; }
  if (!c3Line) { c3Line = document.createElement('div'); c3Line.style.cssText = 'position:absolute;left:50%;top:150px;transform:translateX(-50%);padding:5px 12px;background:rgba(20,14,8,.84);border:1px solid #c8a060;color:#fff3d6;font:600 12px "Be Vietnam Pro",system-ui;text-align:center;white-space:nowrap;pointer-events:none;z-index:4'; document.getElementById('frame').append(c3Line); }
  c3Line.hidden = false; if (c3Line.textContent !== text) c3Line.textContent = text;
}

const C3_TRIAL = 30; // seconds the Hóa Thần tribulation's demon lasts
// the thunder is over (index.html, kiepStep): the demon comes; the tribulation is still running, so dying fails it as a bolt would
C3.trialStart = () => {
  const A = C3.api, K = A.kiep, [cut, used] = c3Guard();
  K.trial = { t: 0, ghost: c3Ghost(cut, 'Độ kiếp', 'Tâm Ma') }; K.shield = 0; K.marks = [];
  A.banner('Tâm ma', '#ff6a8a'); A.toast(`Thiên lôi dứt, tâm ma hiện hình, y như bạn. Trụ ${C3_TRIAL} giây hoặc hạ nó; né vòng đỏ.${c3Said(used)}`);
};
C3.trialStep = dt => {
  const A = C3.api, K = A.kiep, Tr = K.trial, G = Tr.ghost; Tr.t += dt;
  if (G.W !== A.W) { c3GhostGone(G); c3Note(); return A.kiepFail(); } // one cannot walk away from one's own heart
  if (G.mon.dead || Tr.t >= C3_TRIAL) { c3GhostGone(G); c3Note(); A.banner('Đạo tâm vững', '#ffd860'); return A.kiepDone(); }
  c3GhostStep(G, dt); c3Note(`Tâm ma: còn ${Math.ceil(C3_TRIAL - Tr.t)} giây`);
};
C3.trialEnd = K => { if (K.trial) { c3GhostGone(K.trial.ghost); c3Note(); } }; // the tribulation failed
C3.ghostDown = w => { if (C3.self && C3.self.mon === w) { const A = C3.api, q = A.Q(); if (q && q.id === 'c3_an3' && A.qActive()) { A.qEvent('banga'); A.banner('Thắng được chính mình', '#ffd860'); A.toast('Quay lại gặp Người Bí Ẩn.'); } } };

// ---------- the three hidden tasks (after Hóa Thần Hậu Kỳ, so always at the end of QUESTS: a save holds its place in this list by number) ----------
const C3_AN = (id, title, text, goal, more) => ({ id: 'c3_' + id, from: 'Người Bí Ẩn', to: 'Người Bí Ẩn', title, text, goal, pay: { stone2: 300 }, ...more });
QUESTS.push(
  C3_AN('an1', 'Người đội nón đen', 'Người Bí Ẩn (Sở Quốc hoặc Băng Nguyên) có việc nhờ. Hạ Sở Cung Lão Quỷ và Băng Phách Lão Tổ, mỗi con giữ một Tàn Niệm.', { collect: { tnso: 1, tnbang: 1 } },
    { take: true, end: 'Người Bí Ẩn: "Chấp niệm của người khác thì ngươi đã gom được. Còn ba tấm bia."' }),
  C3_AN('an2', 'Trấn ba bia', 'Ở Sở Quốc, đứng cạnh từng bia cổ bấm F: oán linh trong bia ra, hạ hết thì bia yên. Trấn đủ ba bia.', { ev: 'tran', n: 3 },
    { end: 'Người Bí Ẩn: "Bia đã yên. Việc cuối cùng không ai làm thay ngươi được."' }),
  C3_AN('an3', 'Đối diện bản ngã', 'Gặp Người Bí Ẩn ở Băng Nguyên, bấm F, đánh bại chính mình.', { ev: 'banga', n: 1 },
    { pay: { items: { anhbienngoc: 1 } }, end: 'Người Bí Ẩn tháo nón: "Năm xưa ta không thắng nổi trận này. Ngọc này là của ngươi."' }),
  C3_Q('vm', 'Hóa Thần Viên Mãn', 'Đầy tu vi Hóa Thần Hậu Kỳ, đủ 3 Tàn phiến, linh thạch trung phẩm và Anh Biến Ngọc thì bấm B đột phá.', { realm: [5, 3] }, { ground: 'tuyetvuc' }));
console.assert(QUESTS.findIndex(q => q.id === 'c3_an1') === QUESTS.findIndex(q => q.id === 'c3_hk') + 1, 'chapter III tasks come after its last');

// the stele's spirits, and the fight against oneself outside a tribulation
C3.tran = (i, M, x, y) => {
  const A = C3.api; if (M.c3tran && M.c3tran.i === i) return;
  const before = M.mon.length; c3Summon(M, 'sq_hon', x, y + 30, 3);
  M.c3tran = { i, mons: M.mon.slice(before) }; A.banner('Oán linh trong bia', '#c8a0ff');
};
C3.faceSelf = () => {
  const A = C3.api; if (C3.self) return;
  const [cut, used] = c3Guard(); C3.self = c3Ghost(cut, 'Thử thách', 'Bản ngã'); A.renderBag(); A.save();
  A.banner('Bản ngã', '#ff6a8a'); A.toast('Đánh bại nó. Gục thì gọi lại được.' + c3Said(used));
};
C3.endStep = dt => {
  const A = C3.api, M = A.W, S = A.S;
  const G = C3.self; if (G) { if (G.W !== M || A.hero.hp <= 0 || G.mon.dead) { c3GhostGone(G); C3.self = null; } else c3GhostStep(G, dt); }
  const B = M.c3tran; if (B) { for (const o of B.mons) if (o.dead) o.dead = 1e9;
    if (B.mons.every(o => o.dead)) { M.c3tran = null; S.c3tran = (S.c3tran | 0) | 1 << B.i; A.toast(`Bia đã yên (${c3Count(S.c3tran)}/3).`); A.save(); } }
};
