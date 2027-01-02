// Chapter III on the real clock (KE-HOACH-CHUONG-3.md, đợt 2): the night chain of each land, the Người Bí Ẩn's double for those who
// play by day, and the daily and weekly tasks. Five steps a chain: three tokens with the compass, the hunting squad, the five pillars,
// the chief with his elemental shield, then the instance. The night is 21:00–03:00, Vietnam time, by the server's clock when signed in.
// The script of v2 is not in the repo: the places, words and numbers here are Claude's, listed in GHI-CHU-CAP-NHAT.md.
'use strict';

const c3Hour = () => new Date(c3Now()).getUTCHours();
const c3Night = () => { const h = c3Hour(); return h >= 21 || h < 3; };
const c3Peak = () => { const h = c3Hour(); return h >= 22 || h < 1; };
const c3Week = () => Math.floor((c3Now() / 864e5 + 3) / 7); // weeks begin on Monday
let c3SkewOn = 0;
function c3Clock() { // the server's clock, so that turning a phone's clock does not make it night
  if (c3SkewOn || !Cloud.user) return; c3SkewOn = 1;
  Cloud.rt().then(({ d, db }) => d.onValue(d.ref(db, '.info/serverTimeOffset'), s => { window.c3Skew = s.val() || 0; })).catch(() => { c3SkewOn = 0; });
}

const C3_LAND = {
  soquoc: { dg: 'umieu', n: 'Sở Quốc', core: 'loihon', quest: 'c3_um', shard: 'manhgiap', daily: 'manhlenh', ticket: 'vesomieu', boss: ['sq_t', 'Dạ Hành Đầu Lĩnh'], mobs: ['sq_giao', 'sq_phong', 'sq_hon'],
    spots: [[520, 1180], [1900, 1130], [300, 560], [1700, 480], [1260, 300]], ring: [340, 620] },
  tuyetvuc: { dg: 'bangcoc', n: 'Băng Nguyên', core: 'loibang', quest: 'c3_bc', shard: 'manhngoc', daily: 'tinhthe', ticket: 'vebangcoc', boss: ['tv_t', 'Hàn Dạ Đầu Lĩnh'], mobs: ['tv_hung', 'tv_lang', 'tv_hon'],
    spots: [[640, 520], [1850, 760], [560, 1050], [1850, 1010], [1200, 300]], ring: [1180, 700] },
};
const C3_PILLARS = [['moc', '木', '#3a9a48'], ['hoa', '火', '#d83a1c'], ['tho', '土', '#9a6a34'], ['kim', '金', '#c89a20'], ['thuy', '水', '#2a78d8']]; // in the order each gives birth to the next
const C3_KHAC = { moc: 'kim', hoa: 'thuy', tho: 'moc', kim: 'hoa', thuy: 'tho' }; // what overcomes each

const c3Chain = (S, land) => { S.c3ng = S.c3ng || {}; return S.c3ng[land] || (S.c3ng[land] = { b: 0, late: 0 }); };
const c3Open = S => S.r > 4 || (S.r === 4 && S.s >= 3); // the chain is taken up at Nguyên Anh Viên Mãn
const c3Double = S => (S.c3pt && S.c3pt.till > c3Now()) ? Math.ceil((S.c3pt.till - c3Now()) / 60000) : 0;
const c3Awake = S => c3Night() || c3Double(S) > 0; // the Người Bí Ẩn has the night's business to give
// already further than the chain leads: nothing of theirs is shut
const c3Past = (S, land) => { const L = C3_LAND[land]; return S.r >= 5 || S.items[L.core] > 0 || !!(S.c3day || {})[L.dg] || S.q > QUESTS.findIndex(q => q.id === L.quest); };
C3.nightRefuse = (id, S) => { const land = Object.keys(C3_LAND).find(k => C3_LAND[k].dg === id); if (!land || c3Past(S, land) || c3Chain(S, land).b >= 4) return null;
  return `Cửa còn đóng. Làm xong chuỗi đêm ${C3_LAND[land].n} trước: ở ${C3_LAND[land].n} từ 21:00 tới 03:00, hoặc gọi phân thân của Người Bí Ẩn bằng 2 Dấu Đêm.`; };
// the instance's boss is down: the chain's fifth step
C3.nightDungeon = id => {
  const A = C3.api, S = A.S, land = Object.keys(C3_LAND).find(k => C3_LAND[k].dg === id), C = land && c3Chain(S, land);
  if (C && C.b === 4) { C.b = 5; A.toast(`Xong chuỗi đêm ${C3_LAND[land].n}.`); }
  A.save();
};

// ---------- the things of the night ----------
Object.assign(C3_DRAW, {
  mound: (o, g, x, y, t) => { if (o.gone()) return; c3Glow(g, x, y - 8, 30, 'rgba(190,160,255,.45)'); g.beginPath(); g.ellipse(x, y - 4, 17, 8, 0, Math.PI, 0); g.lineTo(x + 17, y); g.lineTo(x - 17, y); g.closePath(); g.fillStyle = '#5a4a68'; g.fill(); c3Ink(g); c3Box(g, x - 2, y - 20 + Math.sin(t * 3 + x) * 2, 4, 10, '#e8d8ff'); },
  pillar: (o, g, x, y, t) => { const on = o.on(); if (on) c3Glow(g, x, y - 34, 34, o.col + 'aa'); c3Box(g, x - 11, y - 46, 22, 46, on ? o.col : '#6a625c'); c3Box(g, x - 15, y - 52, 30, 7, '#3a322c'); g.fillStyle = on ? '#fff8e0' : o.col; g.font = '700 16px "Noto Serif",serif'; g.textAlign = 'center'; g.fillText(o.mark, x, y - 20); },
  nest: (o, g, x, y) => { if (o.gone()) return; g.beginPath(); g.ellipse(x, y - 5, 24, 11, 0, 0, 7); g.fillStyle = '#6a7a88'; g.fill(); c3Ink(g); for (const [dx, dy, r] of [[-9, -9, 6], [4, -12, 7], [12, -6, 5]]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * .8, 0, 0, 7); g.fillStyle = '#e8f4fc'; g.fill(); c3Ink(g); } },
});
// open ground at or near (x, y)
const c3Free = (M, x, y) => { for (let r = 0; r <= 120; r += 12) for (let a = 0; a < 6.28; a += r ? .6 : 7) { const X = Math.round(x + Math.cos(a) * r), Y = Math.round(y + Math.sin(a) * r); if (!M.block[(Y >> 2) * (M.w >> 2) + (X >> 2)]) return [X, Y]; } return [x, y]; };
// beasts raised for a task: they stay down once killed
function c3Raise(M, list, x, y, n, late) {
  const F = C3_FIELDS[M.field], out = [];
  for (let i = 0; i < n; i++) { const k = list[i % list.length], a = i / n * 6.283 + .5, [X, Y] = c3Free(M, x + Math.cos(a) * 95, y + Math.sin(a) * 62), o = C3.api.MON(k, X, Y, BEAST[k].name);
    o.lv = F.lv; o.max = Math.round(NH_HP(F.lv) * (late ? 1.15 : 1)); o.rage = late ? 1.15 : 1; o.aggro = 1; M.mon.push(o); out.push(o); }
  return out;
}
const c3Drop = (M, things, mons, labels = []) => { M.c3 = M.c3.filter(o => !things.includes(o)); M.mon = M.mon.filter(o => !mons.includes(o)); for (const e of labels) { const i = M.T.names.indexOf(e); if (i >= 0) M.T.names.splice(i, 1); } };

// ---------- the five steps, set up on the land the hero stands on ----------
function c3NightSet(M, land) {
  const A = C3.api, S = A.S, C = c3Chain(S, land), L = C3_LAND[land], N = { land, b: C.b, late: C.late, things: [], mons: [], labels: [] };
  const add = (x, y, kind, more, label) => { const [X, Y] = c3Free(M, x, y), o = c3Thing(X, Y, kind, more); M.c3.push(o); N.things.push(o); if (label) { const e = [X, Y, label, 60]; M.T.names.push(e); N.labels.push(e); } return o; };
  const ring = i => [L.ring[0] + Math.cos(i * 1.2566 - 1.57) * 150, L.ring[1] + Math.sin(i * 1.2566 - 1.57) * 95];
  if (C.b === 0) { // three of the five mounds hold a token, two hold a spirit
    const fake = new Set(); while (fake.size < 2) fake.add(Math.random() * 5 | 0); N.got = new Set(); N.open = new Set();
    L.spots.forEach(([x, y], i) => { const o = add(x, y, 'mound', { gone: () => N.open.has(i), act: () => N.open.has(i) ? null : 'F  Đào gò đất', go: () => { N.open.add(i);
      if (fake.has(i)) { N.mons.push(...c3Raise(M, [L.mobs[2]], o.x, o.y, 2, C.late)); A.toast('Vật giả! Oán linh trong gò xông ra.'); }
      else { N.got.add(i); A.toast(`Được một Tín Vật (${N.got.size}/3).`); if (N.got.size >= 3) c3Next(M, N, 'Đủ ba Tín Vật. Có kẻ đã đánh hơi thấy.'); } } });
      o.real = !fake.has(i); o.i = i; });
  } else if (C.b === 2 || C.b === 3) { // the pillars: lit in turn, then they break the chief's shield
    N.lit = C.b === 3 ? 5 : 0;
    C3_PILLARS.forEach(([el, mark, col], i) => { const [x, y] = ring(i); add(x, y, 'pillar', { el, mark, col, on: () => N.b === 2 ? N.lit > i : N.shield !== el,
      act: () => N.b === 2 ? N.lit > i ? null : `F  Thắp trụ ${CX_ELN[el]}` : N.shield ? `F  Dẫn khí trụ ${CX_ELN[el]}` : null,
      go: () => { if (N.b === 2) { if (N.lit === i) { N.lit++; A.toast(`Trụ ${CX_ELN[el]} sáng (${N.lit}/5).`); if (N.lit >= 5) c3Next(M, N, 'Ngũ hành tương sinh, trận mở. Đầu lĩnh bọn truy sát tới.'); }
          else { N.lit = 0; N.mons.push(...c3Raise(M, L.mobs, L.ring[0], L.ring[1], 2, C.late)); A.toast('Sai thứ tự, các trụ tắt. Mộc sinh Hỏa, Hỏa sinh Thổ, Thổ sinh Kim, Kim sinh Thủy.'); } }
        else if (el === C3_KHAC[N.shield]) { N.shield = null; A.banner('Khiên vỡ!', '#ffd860'); }
        else { N.mons.push(...c3Raise(M, L.mobs, L.ring[0], L.ring[1], 2, C.late)); A.toast(`Trụ ${CX_ELN[el]} không khắc được khiên.`); } } }, `Trụ ${CX_ELN[el]}`); });
    if (C.b === 3) { const [k, name] = L.boss, lv = C3_FIELDS[land].lv, [x, y] = c3Free(M, ...L.ring), o = A.BOSS_MON(['dem_' + land, k, name, lv, land, x, y, 1.1, [], 2]);
      o.max = Math.round(NH_HP(lv) * (C.late ? 13.8 : 12)); /* below the land's elite: one step of five */ o.rage = C.late ? 1.15 : 1; Object.assign(o.boss, { title: 'Đầu Lĩnh', once: 1, back: 1e9 }); M.mon.push(o); N.mons.push(o); N.chief = o; N.cut = 0; N.next = 6;
      A.toast(`${name} xuất hiện giữa năm trụ. Bấm vào nó để đánh.`); }
  }
  return N;
}
// a step is done: its pay, and the next one is set up
function c3Next(M, N, line) {
  const A = C3.api, S = A.S, C = c3Chain(S, N.land), L = C3_LAND[N.land]; C.b = N.b + 1;
  S.stone2 = (S.stone2 | 0) + 100; A.banner(`Chuỗi đêm ${L.n}: ${C.b}/5`, '#c8a0ff'); A.toast(line + ' +100 linh thạch trung phẩm.');
  if (C.b === 4) { const n = 3 + (c3Peak() && Math.random() < .6 ? 1 : 0); /* +20% at the peak */ A.gain(L.shard, n); A.gain('buakhang', 1); A.toast(`Cửa ${C3_FIELDS[L.dg].n} đã mở cho bạn. Bước cuối: hạ chủ của nó.`); }
  A.save();
}
const C3_SAY = ['Tìm 3 Tín Vật trong năm gò đất', 'Diệt toán truy sát', 'Thắp năm trụ theo thứ tự tương sinh', 'Hạ Đầu Lĩnh; có khiên thì dùng trụ khắc nó', 'Hạ chủ phụ bản'];
const C3_WAY = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
const c3Toward = (a, b) => `${C3_WAY[(Math.round(Math.atan2(b.y - a.y, b.x - a.x) / .785) + 8) % 8]} ${Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 30)} trượng`;

function c3NightStep(dt) {
  const A = C3.api, M = A.W, S = A.S, land = M.field, L = C3_LAND[land];
  if (C3.self || A.kiep) return;
  if (!L || M.dg) return c3Note();
  c3Nests(M, land);
  const C = c3Chain(S, land), on = c3Open(S) && C.b < 4 && c3Awake(S);
  // the window closed with a chain half done: its hunters grow, once
  if (C.b > 0 && C.b < 4 && !c3Awake(S) && !C.late) { C.late = 1; A.save(); if (M.night) A.toast('Quá giờ Sửu: bọn truy sát đã mạnh thêm 15%. Hẹn đêm sau.'); }
  let N = M.night;
  if (N && (!on || N.b !== C.b || N.late !== C.late)) { c3Drop(M, N.things, N.mons, N.labels); N = M.night = null; }
  if (!on) return c3Note(c3Open(S) && C.b >= 4 && C.b < 5 ? `Chuỗi đêm ${L.n} 5/5: hạ chủ ${C3_FIELDS[L.dg].n}` : '');
  if (!N) N = M.night = c3NightSet(M, land);
  for (const o of N.mons) if (o.dead && !o.boss) o.dead = 1e9;
  let more = '';
  if (N.b === 0) { const near = N.things.filter(o => o.real && !N.got.has(o.i)).sort((a, b) => Math.hypot(a.x - A.hero.x, a.y - A.hero.y) - Math.hypot(b.x - A.hero.x, b.y - A.hero.y))[0];
    more = ` (${N.got.size}/3)` + (near ? `. La bàn: ${c3Toward(A.hero, near)}` : ''); }
  if (N.b === 1) { // the squad finds the hero a moment after they arrive
    if (!N.mons.length) { if ((N.wait = (N.wait ?? 3) - dt) <= 0) { N.mons = c3Raise(M, L.mobs, A.hero.x, A.hero.y, 6, C.late); A.banner('Toán truy sát!', '#ff9a7a'); } }
    else { const left = N.mons.filter(o => !o.dead).length; more = ` (còn ${left})`; if (!left) return c3Next(M, N, 'Toán truy sát đã bị dẹp.'); } }
  if (N.b === 2) more = ` (${N.lit}/5)`;
  if (N.b === 3) { const B = N.chief; if (B.dead) return c3Next(M, N, 'Đầu Lĩnh đã gục.');
    if (N.shield) { B.hp = N.held; more = `. Khiên ${CX_ELN[N.shield]}: dẫn khí trụ khắc nó`; }
    else if ((N.cut === 0 && B.hp <= .66) || (N.cut === 1 && B.hp <= .33)) { N.cut++; N.shield = C3_PILLARS[Math.random() * 5 | 0][0]; N.held = B.hp; A.banner(`Khiên ${CX_ELN[N.shield]}`, '#c8a0ff'); A.toast(`Đầu Lĩnh dựng khiên hệ ${CX_ELN[N.shield]}. Dẫn khí từ trụ khắc nó.`); }
    if (C.late && B.aggro && (N.next -= dt) <= 0) { N.next = 6; N.slam = { x: A.hero.x, y: A.hero.y, t: 1.1 }; A.sheet('telegraphs-aoe-circle-warn', N.slam.x, N.slam.y, { s: 1.2 }); }
    if (N.slam && (N.slam.t -= dt) <= 0) { A.sheet('nature-earth-spike', N.slam.x, N.slam.y, { s: 1.2 }); if (Math.hypot(A.hero.x - N.slam.x, (A.hero.y - N.slam.y) / .6) < 56) A.hit(Math.round(A.hpMax() * .2)); N.slam = null; }
  }
  c3Note(`Chuỗi đêm ${N.b + 1}/5: ${C3_SAY[N.b]}${more}${c3Double(S) && !c3Night() ? ` · phân thân còn ${c3Double(S)} phút` : ''}`);
}

// ---------- the weekly nests of Băng Nguyên ----------
const c3Task = S => { const D = c3Day(), W = c3Week(); S.c3nv = S.c3nv || {}; if (S.c3nv.day !== D) Object.assign(S.c3nv, { day: D, done: {} }); if (S.c3nv.week !== W) Object.assign(S.c3nv, { week: W, won: {}, elite: 0, nest: 0 }); return S.c3nv; };
const C3_NESTS = [[620, 760], [1720, 560], [1450, 1250]];
function c3Nests(M, land) {
  if (land !== 'tuyetvuc') return; const A = C3.api, S = A.S, T = c3Task(S);
  if (M.nests && M.nests.week !== T.week) { c3Drop(M, M.nests.things, M.nests.mons); M.nests = null; }
  if (!M.nests) { const N = M.nests = { week: T.week, things: [], mons: [], open: new Map() };
    C3_NESTS.forEach(([x, y], i) => { const [X, Y] = c3Free(M, x, y), o = c3Thing(X, Y, 'nest', { gone: () => !!(c3Task(S).nest >> i & 1), act: () => c3Task(S).nest >> i & 1 || N.open.has(i) ? null : 'F  Phá ổ yêu thú', go: () => { const mons = c3Raise(M, ['tv_lang'], X, Y, 3); N.mons.push(...mons); N.open.set(i, mons); A.toast('Bầy sói lao ra giữ ổ.'); } }); M.c3.push(o); N.things.push(o); M.T.names.push([X, Y, 'Ổ yêu thú', 44]); }); }
  for (const o of M.nests.mons) if (o.dead) o.dead = 1e9;
  for (const [i, mons] of M.nests.open) if (mons.every(o => o.dead)) { M.nests.open.delete(i); T.nest |= 1 << i; A.toast(`Đã phá ổ (${c3Count(T.nest)}/3).`); A.save(); }
}
C3.elite = () => { const S = C3.api.S; if (S) c3Task(S).elite++; }; // an elite of chapter III fell

// ---------- the board: one task a day and one a week in each land ----------
function c3Board(land, n) {
  const A = C3.api, S = A.S, L = C3_LAND[land], T = c3Task(S), have = S.items[L.daily] || 0, day = !!T.done[land], week = !!T.won[land];
  const so = land === 'soquoc', prog = so ? Math.min(2, T.elite | 0) : c3Count(T.nest), need = so ? 2 : 3;
  c3Panel(n.n, `Việc ngày đổi lúc 0 giờ, việc tuần đổi sáng thứ Hai (giờ Việt Nam). ${n.line || ''}`, [
    [`Việc ngày: nộp 6 ${ITEM[L.daily][0]}`, `Có ${have}/6. Thưởng 1 Dấu Đêm, 1 Tàn phiến, 150 linh thạch trung phẩm.`, day ? 'Đã nhận' : 'Nộp', !day && have >= 6, () => {
      if (!(S.items[L.daily] -= 6)) delete S.items[L.daily]; T.done[land] = 1; S.stone2 = (S.stone2 | 0) + 150; A.gain('daudem', 1); A.gain('tanphien', 1); A.save(); c3Board(land, n); }],
    [so ? 'Việc tuần: hạ 2 Tinh Anh' : 'Việc tuần: phá 3 ổ yêu thú', `${so ? 'Ngoài bãi hoặc trong U Minh Sở Miếu' : 'Ba ổ tuyết trên băng nguyên'}: ${prog}/${need}. Thưởng 1 ${ITEM[L.ticket][0]}, 3 ${ITEM[L.shard][0]}.`, week ? 'Đã nhận' : 'Nhận thưởng', !week && prog >= need, () => {
      T.won[land] = 1; A.gain(L.ticket, 1); A.gain(L.shard, 3); A.save(); c3Board(land, n); }],
  ]);
}

// ---------- talking to the people of the chapter ----------
const C3_BOARDS = { 'Đệ tử Vân Đan Tông': 'soquoc', 'Vệ binh Hàn Môn': 'tuyetvuc' };
function c3Stranger(n) { // the Người Bí Ẩn: the last hidden task, the night chain, or his double
  const A = C3.api, S = A.S, M = A.W, land = M.field, q = A.Q();
  if (q && q.id === 'c3_an3' && A.qActive() && (S.qc | 0) < 1) {
    if (land !== 'tuyetvuc') return { t: 'F  Nói chuyện · ' + n.n, go: () => A.say(n.n, 'Đối diện bản ngã thì qua Băng Nguyên, ở đó tâm tĩnh hơn.') };
    return C3.self ? null : { t: 'F  Đối diện bản ngã', go: C3.faceSelf };
  }
  const C = land && C3_LAND[land] && c3Chain(S, land);
  if (C && c3Open(S) && C.b < 4) {
    if (c3Awake(S)) return { t: 'F  Hỏi chuyện đêm · ' + n.n, go: () => A.say(n.n, `Đêm nay: ${C3_SAY[C.b].toLowerCase()}. Đi đi, trước giờ Sửu.`) };
    const used = S.c3pt && S.c3pt.day === c3Day(), marks = S.items.daudem || 0;
    return { t: 'F  Gọi phân thân · 2 Dấu Đêm', go: () => { if (used) return A.say(n.n, 'Hôm nay ta đã hiện một lần. Chờ đêm, hoặc mai.');
      if (marks < 2) return A.say(n.n, `Chuyện này của ban đêm, từ 21 giờ. Muốn làm ban ngày thì mang 2 Dấu Đêm (đang có ${marks}); Đệ tử Vân Đan Tông và Vệ binh Hàn Môn có việc ngày.`);
      if (!(S.items.daudem -= 2)) delete S.items.daudem; S.c3pt = { day: c3Day(), till: c3Now() + 30 * 60000 }; A.renderBag(); A.save(); A.banner('Phân thân', '#c8a0ff'); A.toast('Người Bí Ẩn để lại phân thân: 30 phút làm chuyện đêm.'); } };
  }
  return { t: 'F  Nói chuyện · ' + n.n, go: () => A.say(n.n, n.line) };
}
C3.npc = n => {
  if (n.shop === 'ghep') return { t: 'F  Ghép mảnh · ' + n.n, go: c3Forge };
  if (C3_BOARDS[n.n]) return { t: 'F  Nhận việc ngày · ' + n.n, go: () => c3Board(C3_BOARDS[n.n], n) };
  if (n.n === 'Người Bí Ẩn') return c3Stranger(n);
};
// elites hide for long; while the first hidden task asks for their remnant, hunting calls them out sooner
C3.lure = () => {
  const A = C3.api, S = A.S, q = A.Q(), it = { soquoc: 'tnso', tuyetvuc: 'tnbang' }[A.W.field];
  if (!it || !q || q.id !== 'c3_an1' || !A.qActive() || S.items[it] > 0) return;
  if ((S.c3goi = (S.c3goi | 0) + 1) >= 25) { S.c3goi = 0; return 0; } // c2Lure: 0 is certain
};
// the title comes with the Hóa Thần Lệnh; a save already past that task gets it too
function c3Title() {
  const A = C3.api, S = A.S; if (S.dahanh || !(S.q > QUESTS.findIndex(q => q.id === 'c3_bc'))) return;
  S.dahanh = 1; A.banner('Danh hiệu: Dạ Hành Giả', '#c8a0ff'); A.toast('Dạ Hành Giả: sát thương +5% từ 21:00 tới 03:00.'); A.save();
}
C3.frame = dt => { c3Clock(); c3Title(); C3.endStep(dt); c3NightStep(dt); };
