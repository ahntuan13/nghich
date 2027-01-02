// Truy Sát Lệnh: three named marks a day and a harder one each week, from Trúc Cơ on (KE-HOACH-NHIEM-VU.md, đợt 2).
// The names, figures and traits are this game's own; the numbers are Claude's, not yet confirmed by Ahn.
'use strict';

const TS_PART = .01, TS_PART_WEEK = .05; // share of the step's tu vi bar and of its breakthrough stones: a daily mark, the weekly one
const TS_HP_WEEK = 2.5, TS_BITE = 1.1, TS_BITE_WEEK = 1.5; // a daily mark has the game's own boss health for its level, the weekly one this many times that
const TS_HEAL = .004; // Hút máu: this much of its bar a bite
const TS_TRAIT = { phan: ['Phân thân', 'còn nửa máu thì gọi thêm hai bóng'], hut: ['Hút máu', 'mỗi đòn áp sát thì hồi máu'], don: ['Độn thổ', 'chốc chốc lặn xuống rồi trồi lên sát bạn'] };
const TS_NAMES = ['Huyết Y Khách', 'Độc Tý Tẩu', 'Hắc Phong Đạo Nhân', 'Quỷ Diện Khách', 'Thực Cốt Lão Ông', 'Lãnh Nguyệt Tán Nhân'];
const TS_NAMES_WEEK = ['Cửu U Thượng Nhân', 'Huyết Hải Lão Tổ', 'Vạn Độc Chân Nhân']; // the weekly mark never shares a daily name
const TS_LOOKS = ['ts_hac', 'ts_huyet', 'ts_doc'];

// three figures of their own, drawn the way the arena masters are
Object.assign(LOOK, {
  ts_hac: { g: 'nam', hair: 'black', knot: 1, long: 2, cap: 'sat', wep: 'amthi', robe: R5('#050507', '#0d0d12', '#17171f', '#23232e', '#32323f'), inner: R5('#3a1014', '#5c1a20', '#7e262c'), trim: R5('#2a2a30', '#4a4a52', '#72727c', '#9a9aa6'), sash: R5('#3a1014', '#5c1a20', '#7e262c'), lower: R5('#030304', '#09090c', '#101016', '#1a1a22'), collar: '#9a9aa6', tassel: '#d83a3a' },
  ts_huyet: { g: 'nam', hair: 'white', knot: 1, long: 2, cap: 'sat', wep: 'phuto', robe: R5('#1c0406', '#35090c', '#541014', '#76181c', '#9a262a'), inner: R5('#0c0a0a', '#1a1616', '#2a2424'), trim: R5('#4a3a10', '#6e5818', '#977a26', '#c0a040'), sash: R5('#0c0a0a', '#1a1616', '#2a2424'), lower: R5('#120204', '#220608', '#340a0e', '#480e12'), collar: '#c0a040', tassel: '#f06a5a' },
  ts_doc: { g: 'nu', hair: 'black', bun: 1, long: 2, pin: '#8ae060', wep: 'amthi', robe: R5('#07140a', '#0e2614', '#183a20', '#24502e', '#32683c'), inner: R5('#6a6474', '#9a94a4', '#c4bece'), trim: R5('#2a4a10', '#426e18', '#639a26', '#8cc63a'), sash: R5('#2a4a10', '#426e18', '#639a26'), lower: R5('#040c06', '#08180c', '#0e2614', '#16341c'), collar: '#8cc63a', tassel: '#c8ff9a' },
});
for (const k of TS_LOOKS) { BEAST[k] = { w: 36, h: 64, sh: 10, label: 70, name: 'Tà tu', eyes: [] }; B4[k] = f => duelSprite(k, f); }

const TS = { set: null };
const tsPick = a => a[Math.random() * a.length | 0];
const tsMix = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };

// n marks on the best grounds; the weekly one carries two traits
function tsRoll(n, traits) {
  const gs = nvGrounds(), names = tsMix(traits > 1 ? TS_NAMES_WEEK : TS_NAMES), ks = tsMix(Object.keys(TS_TRAIT));
  return gs.length ? Array.from({ length: n }, (_, i) => ({ id: Math.random() * 1e9 | 0, g: tsPick(gs), king: i === 1 || (n === 1 && Math.random() < .5) ? 1 : 0, n: names[i], look: tsPick(TS_LOOKS), tr: Array.from({ length: traits }, (_, j) => ks[(i + j) % ks.length]), big: traits > 1 ? 1 : 0, done: 0 })) : [];
}
function tsState() {
  const N = nvState(), F = NV.api.FIELD, D = c3Day(), W = c3Week(), gone = m => !F[m.g];
  if (!N.ts || N.ts.day !== D || N.ts.list.some(gone)) N.ts = { day: D, list: tsRoll(3, 1) };
  if (!N.tsw || N.tsw.week !== W || (N.tsw.m && gone(N.tsw.m))) N.tsw = { week: W, m: tsRoll(1, 2)[0] };
  return N;
}
const tsAll = N => N.tsw.m ? [...N.ts.list, N.tsw.m] : N.ts.list;
const tsName = m => m.king ? `${m.big ? 'Đại yêu vương' : 'Yêu vương'} ${NV.api.FIELD[m.g].n}` : m.n;
const tsPay = week => ({ p: nvPay(week ? TS_PART_WEEK : TS_PART), bac: (week ? 60 : 10) * NV.api.heroLv() });

// ---------- on the ground ----------
// stand the marks of this ground where the beasts live; they wait to be picked, as colour bosses do
function tsSpawn(T, marks) {
  const A = NV.api, M = T.M, kin = M.mon.filter(o => !o.boss && !o.duel && !o.nv); if (!kin.length) return;
  const spots = nvSpots(M, marks.length, 260);
  marks.forEach((m, i) => {
    const base = tsPick(kin), big = m.big, [x, y] = spots[i] || spots[0];
    const w = A.BOSS_MON(['ts', m.king ? base.k : m.look, tsName(m), base.lv, M.field, x, y, m.king ? (big ? 2 : 1.6) : 1, [], 1]);
    Object.assign(w, { max: Math.round(bossHp(lvPow(base.lv), 0) * (big ? TS_HP_WEEK : 1)), he: base.he, nv: 'truy' });
    Object.assign(w.boss, { bite: big ? TS_BITE_WEEK : TS_BITE, once: 1, back: 1e9 });
    if (m.tr.includes('hut')) w.onBite = () => { w.hp = Math.min(1, w.hp + TS_HEAL); A.float(w.x, w.y - 74, 'Hút máu', '#ff7a8a'); };
    M.mon.push(w); T.live.push({ id: m.id, w, tr: m.tr, shades: [], split: 0, dive: 5 });
  });
  A.toast(`Mục tiêu truy sát ở bãi này: ${marks.map(tsName).join(', ')}. Bấm vào để khiêu chiến.`);
}
function tsShades(M, w) {
  const A = NV.api;
  return [-70, 70].map(dx => { const [x, y] = c3Free(M, w.x + dx, w.y + 20), o = A.MON(w.k, x, y, 'Bóng ' + w.n);
    Object.assign(o, { lv: w.lv, max: Math.round(w.max * .1), he: w.he, aggro: 1, nv: 'truy' }); A.fx('impacts-death-poof', x, y - 8); M.mon.push(o); return o; });
}
const tsMobs = e => [e.w, ...e.shades];
function tsClear() { const T = TS.set; if (!T) return; TS.set = null; const mine = new Set(T.live.flatMap(tsMobs)); T.M.mon = T.M.mon.filter(o => !mine.has(o)); }
TS.own = o => !!TS.set && TS.set.M === NV.api.W && TS.set.live.some(e => tsMobs(e).includes(o));

TS.step = dt => {
  const A = NV.api, M = A.W, N = tsState(), all = tsAll(N), here = M.field ? all.filter(m => m.g === M.field && !m.done) : [];
  if (TS.set && TS.set.M !== M) tsClear();
  if (!TS.set && !here.length) return;
  const T = TS.set || (TS.set = { M, live: [] }), ids = new Set(all.map(m => m.id));
  const gone = T.live.filter(e => !ids.has(e.id)); // a new day: yesterday's marks leave
  if (gone.length) { const mine = new Set(gone.flatMap(tsMobs)); M.mon = M.mon.filter(o => !mine.has(o)); T.live = T.live.filter(e => ids.has(e.id)); }
  const missing = here.filter(m => !T.live.some(e => e.id === m.id)); if (missing.length) tsSpawn(T, missing);
  for (const e of T.live) {
    const w = e.w; for (const s of e.shades) if (s.dead) s.dead = 1e9; if (w.dead) continue;
    if (e.tr.includes('phan') && !e.split && w.hp <= .5) { e.split = 1; e.shades = tsShades(M, w); A.banner('Phân thân!', '#c8a0ff'); }
    if (e.tr.includes('don') && w.aggro && !w.sk && !(w.ice > 0) && (e.dive -= dt) <= 0) { e.dive = 7; const [x, y] = c3Free(M, A.hero.x + (Math.random() < .5 ? -55 : 55), A.hero.y + Math.random() * 30 - 15);
      A.fx('impacts-death-poof', w.x, w.y - 8); w.x = x; w.y = y; w.cd = .9; A.fx('nature-earth-spike', x, y - 6); A.float(x, y - 74, 'Độn thổ!', '#d8b070'); }
  }
};
// a mark (or one of its shades) has fallen
TS.down = w => {
  const e = TS.set && TS.set.live.find(e => e.w === w); if (!e) return;
  const A = NV.api, N = tsState(), m = tsAll(N).find(m => m.id === e.id); if (!m || m.done) return;
  m.done = 1; for (const s of e.shades) { s.dead = 1e9; s.hp = 0; }
  const { p, bac } = tsPay(N.tsw.m === m); nvGive(p, bac);
  A.banner('Đã hạ ' + w.n, '#ffd860'); A.toast(`Thưởng truy sát: +${nvPayText(p, bac)}.`); A.save();
};
// standing by a mark not yet picked: one key challenges it
TS.act = () => {
  const A = NV.api, T = TS.set; if (!T || T.M !== A.W) return null;
  const e = T.live.find(e => !e.w.dead && !e.w.picked && Math.hypot(e.w.x - A.hero.x, e.w.y - A.hero.y) < 80);
  return e ? { x: e.w.x, y: e.w.y - 84, t: 'F  Khiêu chiến · ' + e.w.n, go: () => A.pick(e.w) } : null;
};

// ---------- its page in the book ----------
TS.page = (line, row, close) => {
  const N = tsState(), F = NV.api.FIELD;
  line('Ba mục tiêu mỗi ngày, một đại mục tiêu mỗi tuần. Chúng đứng chờ ở bãi: bấm vào để khiêu chiến.');
  for (const m of tsAll(N)) {
    const week = m === N.tsw.m, { p, bac } = tsPay(week);
    row(`${week ? 'Tuần · ' : ''}${tsName(m)}${m.done ? ' ✓' : ''}`, `${m.tr.map(t => `${TS_TRAIT[t][0]}: ${TS_TRAIT[t][1]}`).join('; ')}. Ở ${F[m.g].n}. Thưởng ${nvPayText(p, bac)}.`, m.done ? 'Đã hạ' : 'Đi tới', !m.done,
      () => { close(); NV.goDest({ g: m.g, find: () => { const e = TS.set && TS.set.live.find(e => e.id === m.id); return e && !e.w.dead ? e.w : null; } }); });
  }
};
