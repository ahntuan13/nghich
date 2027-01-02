// Sổ nhiệm vụ and Lệnh Tông Môn: ten small tasks a day from Trúc Cơ on (KE-HOACH-NHIEM-VU.md, đợt 1).
// A whole day pays 15% of the current step's tu vi bar and of its breakthrough stones; four whole days in a week add 10%.
// The tasks, names and drawings are this game's own; the numbers are Claude's, not yet confirmed by Ahn.
'use strict';

const NV_DAY = 10, NV_PART = .01, NV_MARK = .025, NV_WEEK = .1, NV_WEEK_DAYS = 4, NV_SWAPS = 3;
const NV_KIND = {
  san: { n: 'Trừ yêu', need: 8 }, linh: { n: 'Hái linh thảo', need: 5 }, tuan: { n: 'Tuần sơn', need: 3 }, thu: { n: 'Đưa ngọc giản', need: 1 },
  ho: { n: 'Hộ pháp', need: 30 }, luan: { n: 'Luận đạo', need: 1 }, tran: { n: 'Phá cấm chế', need: 4 },
};
const NV_SEND = [['thon', 'Trưởng thôn'], ['thon', 'Thư sinh'], ['thon', 'Lão tiều phu'], ['thanh', 'Thương nhân'], ['soquoc', 'Đệ tử Vân Đan Tông'], ['tuyetvuc', 'Vệ binh Hàn Môn']];

const NV = { api: null, go: false, dest: null, wait: 0, set: null, tab: 'ngay', sig: '' };

// ---------- the day, the week ----------
const nvYesterday = () => new Date(c3Now() - 864e5).toISOString().slice(0, 10);
function nvState() {
  const S = NV.api.S, D = c3Day(), W = c3Week(), N = S.nv || (S.nv = {});
  if (N.day !== D) Object.assign(N, { day: D, n: 0, swap: 0, task: null });
  if (N.week !== W) Object.assign(N, { week: W, full: 0, claimed: 0 });
  return N;
}
const nvOpenTo = () => NV.api.S.r >= 2;
const nvStreak = N => N.last === c3Day() || N.last === nvYesterday() ? N.streak | 0 : 0;

// ---------- choosing a task ----------
// the best beast grounds the hero can reach: shared grounds and instances do not count
function nvGrounds() {
  const A = NV.api, F = A.FIELD, L = A.heroLv();
  const ok = Object.keys(F).filter(id => { const x = F[id]; return x.lv && !x.co && !x.dg && !x.arena && (A.GEN.includes(id) || x.land || id === 'hoadong2') && A.fieldOpen(x) && x.lv <= L; });
  const top = Math.max(...ok.map(id => F[id].lv));
  return ok.filter(id => F[id].lv === top);
}
function nvMake(prev) {
  const A = NV.api, gs = nvGrounds(), pick = a => a[Math.random() * a.length | 0];
  const kinds = Object.keys(NV_KIND).filter(k => k !== prev && (gs.length || k === 'thu'));
  const k = pick(kinds.includes('san') ? kinds.concat('san') : kinds); // hunting is the heart of the day: twice as often
  const t = { k, got: 0, id: Math.floor(Math.random() * 1e9) };
  if (k === 'thu') [t.at, t.who] = pick(NV_SEND.filter(([p]) => !(A.FIELD[p] && A.FIELD[p].land) || A.fieldOpen(A.FIELD[p])));
  else t.g = pick(gs);
  return t;
}
function nvText(t) {
  const F = NV.api.FIELD, need = NV_KIND[t.k].need, at = t.g ? `ở ${F[t.g].n}` : '', c = ` (${Math.min(Math.floor(t.got), need)}/${need})`;
  if (t.k === 'thu') return `Đưa ngọc giản cho ${t.who} ở ${t.at === 'thon' ? 'thôn' : F[t.at].n}.`;
  return { san: `Diệt ${need} yêu thú ${at}${c}`, linh: `Hái ${need} khóm Sương Diệp Thảo ${at}${c}`, tuan: `Đi qua ${need} cờ tuần ${at}${c}`,
    ho: `Giữ trận cho đồng môn nhập định ${need} giây ${at}${c}`, luan: `Đấu thắng một tán tu ${at}`, tran: `Xem trận ở trận nhãn rồi kích bốn trụ đúng thứ tự ${at}${c}` }[t.k];
}

// ---------- pay ----------
function nvPay(part) {
  const S = NV.api.S, c = cost(S.r, S.s), need = needTv(S.r, S.s);
  return { tv: Math.max(0, Math.min(Math.round(need * part), Math.round(need - S.tv))), /* a full bar takes no more, and the words say so */ st: Math.round((c.stone | 0) * part), st2: Math.round((c.stone2 | 0) * part) };
}
const nvPayText = (p, bac) => [p.tv && `${p.tv} tu vi`, p.st && `${p.st} linh thạch`, p.st2 && `${p.st2} linh thạch trung phẩm`, bac && `${bac} bạc`].filter(Boolean).join(', ');
function nvGive(p, bac) { const A = NV.api, S = A.S; A.addTv(p.tv); S.stone += p.st; S.stone2 = (S.stone2 | 0) + p.st2; S.bac = (S.bac || 0) + bac; A.renderBag(); }
// what the n-th task of the day pays (the fifth and the tenth pay more)
const nvTaskPay = n => { const mark = n === 5 || n === NV_DAY; return { p: nvPay(NV_PART + (mark ? NV_MARK : 0)), bac: 5 * NV.api.heroLv() * (mark ? 5 : 1), mark }; };

function nvDone() {
  const A = NV.api, S = A.S, N = nvState(), t = N.task; if (!t || N.n >= NV_DAY) return;
  N.n++; N.task = null; NV.go = false; nvClear();
  const { p, bac } = nvTaskPay(N.n); nvGive(p, bac);
  A.toast(`Việc ${N.n}/${NV_DAY} xong: +${nvPayText(p, bac)}.`);
  if (N.n >= NV_DAY) {
    N.streak = N.last === nvYesterday() ? (N.streak | 0) + 1 : 1; N.last = N.day; N.full = (N.full | 0) + 1;
    A.banner('Xong Lệnh Tông Môn hôm nay', '#ffd860');
    if (N.streak % 7 === 0) { const b = 100 * A.heroLv(); S.bac += b; A.toast(`Chuỗi ${N.streak} ngày liên tiếp: thưởng thêm ${b} bạc.`); }
  } else N.task = nvMake(t.k);
  A.save();
}
function nvSwap() {
  const N = nvState(); if (!N.task || (N.swap | 0) >= NV_SWAPS) return;
  N.swap = (N.swap | 0) + 1; NV.go = false; nvClear(); N.task = nvMake(N.task.k); NV.api.save();
}
function nvClaimWeek() {
  const N = nvState(); if (N.claimed || (N.full | 0) < NV_WEEK_DAYS) return;
  N.claimed = 1; const p = nvPay(NV_WEEK); nvGive(p, 0); NV.api.toast(`Thưởng tuần: +${nvPayText(p, 0)}.`); NV.api.save();
}

// ---------- the things a task puts on a ground (drawn and reached the way chapter III's are) ----------
Object.assign(C3_DRAW, {
  nvHerb: (o, g, x, y, t) => { if (window.herbPic) { c3Glow(g, x, y - 12, 26, 'rgba(120,230,220,.45)'); return g.drawImage(window.herbPic({ k: 'thanhdiep', t: 0 }), x - 14, y - 22, 28, 22); } c3Glow(g, x, y - 12, 24, 'rgba(120,230,220,.5)'); for (const [dx, a] of [[-7, -.7], [7, .7], [0, 0]]) { g.beginPath(); g.ellipse(x + dx, y - 8, 4, 10, a, 0, 7); g.fillStyle = '#3f8a6a'; g.fill(); c3Ink(g, 1.5); }
    g.beginPath(); g.arc(x, y - 22 + Math.sin(t * 3 + x) * 1.5, 4.5, 0, 7); g.fillStyle = '#d8fff8'; g.fill(); c3Ink(g, 1.5); },
  nvFlag: (o, g, x, y, t) => { if (!o.done) c3Glow(g, x, y - 34, 28, 'rgba(255,200,110,.45)'); c3Box(g, x - 2, y - 50, 4, 50, '#5a4030'); const w = Math.sin(t * 4 + x) * 3;
    g.beginPath(); g.moveTo(x + 2, y - 49); g.quadraticCurveTo(x + 15, y - 45 + w, x + 28, y - 42); g.lineTo(x + 2, y - 31); g.closePath(); g.fillStyle = o.done ? '#4a9a58' : '#b5322a'; g.fill(); c3Ink(g, 1.5); },
  // a fellow disciple sitting in meditation, inside the ring the hero must keep to
  nvSit: (o, g, x, y, t) => { g.save(); g.setLineDash([9, 8]); g.lineDashOffset = -t * 14; g.lineWidth = 2; g.strokeStyle = o.on() ? 'rgba(140,230,255,.9)' : 'rgba(240,210,130,.65)'; g.beginPath(); g.ellipse(x, y, NV_RING, NV_RING * .6, 0, 0, 7); g.stroke(); g.restore();
    c3Glow(g, x, y - 20, 36, 'rgba(140,220,255,.45)'); nvMan(g, x, y, '#5a6a90', '#3a4a6a', { huyendao: 'hd1', thiam: 'ta1' }[NV.api.S.sect] || 'disciple'); },
  nvStand: (o, g, x, y, t) => { c3Glow(g, x, y - 24, 30, 'rgba(255,170,120,.4)'); if (window.C3FIG) return window.C3FIG('scholar', 'stand', x, y + 2, NV.api.hero.x < x ? -1 : 1, 'front', (t * 3 | 0) % 4); const b = Math.sin(t * 2 + x); g.beginPath(); g.moveTo(x - 13, y); g.lineTo(x - 7, y - 34 + b); g.lineTo(x + 7, y - 34 + b); g.lineTo(x + 13, y); g.closePath(); g.fillStyle = '#7a4a3a'; g.fill(); c3Ink(g);
    g.beginPath(); g.arc(x, y - 41 + b, 7, 0, 7); g.fillStyle = '#e8c8a0'; g.fill(); c3Ink(g); g.beginPath(); g.ellipse(x, y - 46 + b, 13, 4, 0, 0, 7); g.fillStyle = '#c8a860'; g.fill(); c3Ink(g); },
  nvEye: (o, g, x, y, t) => { c3Glow(g, x, y - 4, 34, 'rgba(200,170,255,.5)'); g.beginPath(); g.ellipse(x, y - 4, 24, 13, 0, 0, 7); g.fillStyle = '#4a3a6a'; g.fill(); c3Ink(g); g.beginPath(); g.ellipse(x, y - 4, 9 + Math.sin(t * 3) * 2, 5, 0, 0, 7); g.fillStyle = '#e8d8ff'; g.fill(); c3Ink(g, 1.5); },
  nvPost: (o, g, x, y) => { const on = o.on(); c3Glow(g, x, y - 30, 34, o.col + (on ? 'bb' : '55')); c3Box(g, x - 10, y - 42, 20, 42, on ? o.col : '#6a625c'); c3Box(g, x - 14, y - 48, 28, 7, '#3a322c'); g.fillStyle = on ? '#fffaf0' : o.col; g.font = '700 17px "Noto Serif",serif'; g.textAlign = 'center'; g.fillText(o.mark, x, y - 17); },
});
// a person seated (or pose): the game's own figure of look who when the scene has drawn one this frame, else the old plain shape (Ahn 2/1/2027: không thấy tạo hình)
function nvMan(g, x, y, robe, legs, who, pose = 'sit', f = 1) {
  if (who && window.C3FIG) return window.C3FIG(who, pose, x, y + 2, f);
  g.beginPath(); g.ellipse(x, y - 5, 17, 7, 0, 0, 7); g.fillStyle = legs; g.fill(); c3Ink(g);
  g.beginPath(); g.moveTo(x - 11, y - 6); g.quadraticCurveTo(x - 8, y - 31, x, y - 31); g.quadraticCurveTo(x + 8, y - 31, x + 11, y - 6); g.closePath(); g.fillStyle = robe; g.fill(); c3Ink(g);
  g.beginPath(); g.arc(x, y - 37, 7, 0, 7); g.fillStyle = '#e8c8a0'; g.fill(); c3Ink(g); g.beginPath(); g.arc(x, y - 44, 4, 0, 7); g.fillStyle = '#241c18'; g.fill();
}
const NV_RING = 110, NV_POSTS = [['◇', '#c89a20'], ['○', '#2a78d8'], ['△', '#d83a1c'], ['□', '#3a9a48']];

// places to stand things on: by the dens of the beasts here, where the ground is sure to be open and reachable
function nvSpots(M, n, gap) {
  const homes = M.mon.filter(o => !o.boss && !o.duel && !o.nv).map(o => [o.hx, o.hy]), pool = homes.length ? homes : [[NV.api.hero.x, NV.api.hero.y]], out = [];
  for (let i = 0; i < 300 && out.length < n; i++) { const [hx, hy] = pool[Math.random() * pool.length | 0], [x, y] = c3Free(M, hx + Math.random() * 120 - 60, hy + Math.random() * 90 - 45);
    if (i > 200 || out.every(([a, b]) => Math.hypot(a - x, b - y) >= gap)) out.push([x, y]); }
  return out;
}
// beasts called up by a task: kin of the ones living here; they pay nothing and do not come back
function nvRaise(M, x, y, n) {
  const A = NV.api, kin = M.mon.filter(o => !o.boss && !o.duel && !o.nv), out = [];
  for (let i = 0; i < n && kin.length; i++) { const s = kin[Math.random() * kin.length | 0], a = i / n * 6.283 + .4, [X, Y] = c3Free(M, x + Math.cos(a) * 170, y + Math.sin(a) * 105), o = A.MON(s.k, X, Y, s.n);
    Object.assign(o, { lv: s.lv, max: s.max, he: s.he, aggro: 1, nv: 1 }); M.mon.push(o); out.push(o); }
  return out;
}
function nvClear() { const T = NV.set; NV.set = null; if (T) nvDrop(T); }
// take away all a task put on its map
function nvDrop(T) {
  const M = T.M;
  M.c3 = (M.c3 || []).filter(o => !T.things.includes(o)); M.mon = M.mon.filter(o => !T.mons.includes(o));
  for (const e of T.labels) { const i = (M.T.names || []).indexOf(e); if (i >= 0) M.T.names.splice(i, 1); }
}
function nvAdd(T, x, y, kind, more, label) {
  const o = c3Thing(x, y, kind, more); (T.M.c3 || (T.M.c3 = [])).push(o); T.things.push(o);
  if (label) { const e = [x, y, label, 60]; (T.M.T.names || (T.M.T.names = [])).push(e); T.labels.push(e); o.label = e; }
  return o;
}
function nvRemove(T, o) {
  T.M.c3 = T.M.c3.filter(k => k !== o); T.things = T.things.filter(k => k !== o);
  const i = o.label ? (T.M.T.names || []).indexOf(o.label) : -1; if (i >= 0) T.M.T.names.splice(i, 1);
}
// set a task up on the ground the hero stands on; the side stories (phutuyen.js) build theirs the same way,
// with their own names for the things (label, actText), their own places (spots, spot) and what follows (done)
function nvBuild(M, t, done) {
  const A = NV.api, T = { M, id: t.id, things: [], mons: [], labels: [] }, need = t.need || NV_KIND[t.k].need;
  if (t.k === 'linh') for (const [x, y] of (t.spots || nvSpots(M, need - t.got, 90)).slice(0, need - t.got)) { const o = nvAdd(T, x, y, t.kind || 'nvHerb', { act: () => t.actText || 'F  Hái Sương Diệp Thảo', go: () => { nvRemove(T, o); if (++t.got >= need) done(); else { A.toast(`${t.got}/${need}.`); A.save(); } } }, t.label || 'Linh thảo'); }
  if (t.k === 'tuan') for (const [x, y] of nvSpots(M, need - t.got, 260)) nvAdd(T, x, y, 'nvFlag', { done: 0 }, 'Cờ tuần');
  if (t.k === 'ho') { t.got = 0; T.wave = 0; const [[x, y]] = nvSpots(M, 1, 0);
    const o = T.ally = nvAdd(T, x, y, 'nvSit', { live: 0, on: () => o.live && Math.hypot(A.hero.x - x, (A.hero.y - y) / .6) < NV_RING, act: () => o.live ? null : 'F  Hộ pháp', go: () => { o.live = 1; A.toast('Đồng môn nhập định. Đứng trong vòng sáng, đừng để yêu thú tới gần.'); } }, 'Đồng môn'); }
  if (t.k === 'luan') { const [[x, y]] = nvSpots(M, 1, 0);
    const o = T.rival = nvAdd(T, x, y, 'nvStand', { act: () => 'F  Luận đạo', go: () => { nvRemove(T, o); T.rival = null;
      const lv = A.FIELD[M.field].lv, sk = ['hangnhac', 'huyendao', 'thiam'][Math.random() * 3 | 0], w = A.BOSS_MON(['nv_luan', 'duel_' + sk + '_pho', 'Tán tu', lv, M.field, x, y, 1, [], 2]);
      Object.assign(w, { max: bossHp(lvPow(lv), 0), nv: 1, /* a boss's health for the level: four common beasts was twice an arena master */ nvFoe: 1, aggro: 1, provoked: 1, picked: 1 }); w.boss.once = 1; w.boss.back = 1e9; M.mon.push(w); T.mons.push(w); T.foe = w; A.banner('Luận đạo', '#ffd860'); } }, 'Tán tu'); }
  if (t.k === 'tran') { t.got = 0; const off = [[-110, 0], [0, -75], [110, 0], [0, 75]], open = (X, Y) => !M.block[(Y >> 2) * (M.w >> 2) + (X >> 2)];
    let [x, y] = t.spot || [0, 0]; for (let i = 0; !t.spot && i < 60; i++) { [[x, y]] = nvSpots(M, 1, 0); if (off.every(([dx, dy]) => open(x + dx, y + dy))) break; }
    T.order = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [T.order[i], T.order[j]] = [T.order[j], T.order[i]]; }
    T.eye = nvAdd(T, x, y, 'nvEye', { act: () => T.show ? null : 'F  Xem trận', go: () => { T.show = { t: 0 }; t.got = 0; A.toast('Nhìn thứ tự các trụ sáng.'); } }, 'Trận nhãn');
    T.posts = NV_POSTS.map(([mark, col], i) => { const [X, Y] = c3Free(M, x + off[i][0], y + off[i][1]); const o = nvAdd(T, X, Y, 'nvPost', { mark, col, lit: false, on: () => o.lit,
      act: () => T.show || !T.seen || o.lit ? null : 'F  Kích trụ ' + mark, go: () => {
        if (T.order[t.got] === i) { o.lit = true; if (++t.got >= need) { A.banner('Cấm chế tan', '#ffd860'); done(); } }
        else { t.got = 0; for (const p of T.posts) p.lit = false; A.hit(Math.round(A.hpMax() * .08)); A.toast('Sai thứ tự, cấm chế phản lại. Xem trận lại nếu quên.'); } } }); return o; }); }
  return T;
}
function nvSet(M, t) { NV.set = nvBuild(M, t, nvDone); }
// what moves on its own
function nvRun(dt, t) { nvTick(NV.set, dt, t, nvDone); }
function nvTick(T, dt, t, done) {
  const A = NV.api, h = A.hero, need = t.need || NV_KIND[t.k].need;
  for (const o of T.mons) if (o.dead) o.dead = 1e9;
  if (t.k === 'tuan') for (const o of T.things) if (!o.done && Math.hypot(o.x - h.x, o.y - h.y) < 46) { o.done = 1; if (++t.got >= need) return done(); A.toast(`Đã tuần (${t.got}/${need}).`); A.save(); }
  if (t.k === 'ho' && T.ally.live) { const o = T.ally;
    if (o.on()) { t.got += dt; if (T.wave === 0 || (T.wave === 1 && t.got > need * .5)) { T.wave++; T.mons.push(...nvRaise(T.M, o.x, o.y, 3)); A.banner('Yêu thú kéo tới!', '#ff9a7a'); } if (t.got >= need) done(); } }
  if (t.k === 'tran' && T.show) { T.show.t += dt; const i = Math.floor(T.show.t / .7), off = T.show.t % .7 > .55; T.posts.forEach((p, k) => p.lit = !off && T.order[i] === k);
    if (i >= 4) { T.show = null; T.seen = true; for (const p of T.posts) p.lit = false; } }
}

// ---------- the hooks the main file calls ----------
NV.killed = w => { const A = NV.api, S = A.S; if (!S || !S.nv || !nvOpenTo()) return; const N = nvState(), t = N.task;
  if (t && t.k === 'san' && A.W.field === t.g && !w.duel && ++t.got >= NV_KIND.san.need) nvDone();
  CD.killed(w); PP.killed(w); };
NV.down = w => { if (w.nv === 'truy') return TS.down(w); if (w.nv === 'cd') return CD.down(w); if (w.nv === 'pp') return PP.down(w);
  const N = nvState(), t = N.task; if (w.nvFoe && t && t.k === 'luan' && NV.set && NV.set.foe === w) { A_say('Tán tu', 'Đạo hữu cao tay. Xin nhường một bậc.'); nvDone(); } };
const A_say = (n, line) => NV.api.say(n, line);
NV.act = () => {
  const A = NV.api, S = A.S; if (!S || !nvOpenTo()) return null; const pp = PP.act(); if (pp) return pp; const other = TS.act() || CD.act(); if (other && !C3.act(A.W, A.hero)) return other; // a thing right at one's feet comes before a mark a few steps off
  const t = S.nv && S.nv.day === c3Day() && S.nv.task; if (!t || t.k !== 'thu' || A.placeId() !== t.at) return null;
  const n = (A.W.npc || []).find(o => o.n === t.who); if (!n || Math.hypot(n.x - A.hero.x, n.y - A.hero.y) > 44) return null;
  return { x: n.x, y: n.y - 64, t: 'F  Giao ngọc giản · ' + n.n, go: () => { A.say(n.n, 'Ngọc giản đã tới tay ta. Về bẩm với tông môn.'); nvDone(); } };
};
NV.step = dt => {
  const A = NV.api, S = A.S; if (!S || !nvOpenTo()) { ppHud(null); return nvHud(null); }
  const N = nvState(); if (N.task && N.task.g && !A.FIELD[N.task.g]) N.task = null; // a ground that has left the game
  if (N.n < NV_DAY && !N.task) { N.task = nvMake(); A.save(); }
  const t = N.task, M = A.W, own = o => (NV.set && NV.set.mons.includes(o)) || TS.own(o) || CD.own(o) || PP.own(o);
  if (NV.set && (NV.set.M !== M || !t || NV.set.id !== t.id)) nvClear();
  if (M.field && M.mon.some(o => o.nv && !own(o))) M.mon = M.mon.filter(o => !o.nv || own(o)); // a map kept from before
  if (t && t.g && M.field === t.g && !NV.set) nvSet(M, t);
  if (NV.set && N.task === t) nvRun(dt, t);
  TS.step(dt); CD.step(dt); PP.step(dt);
  if (NV.go) nvFollow(dt);
  nvHud(NV.api.S.nv);
};

// ---------- leading the way ----------
NV.stop = () => { NV.go = false; NV.dest = null; };
// dest: { g: ground, find: () => what to walk up to there }; without one, the day's task
NV.goDest = dest => { NV.api.stopAuto(); NV.dest = dest; NV.go = true; NV.wait = 0; };
NV.goNow = () => { if (nvState().task) NV.goDest(null); };
function nvTarget(t) {
  const h = NV.api.hero, T = NV.set, near = list => list.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
  if (t.k === 'san') return near(NV.api.W.mon.filter(o => !o.dead && !o.boss && !o.duel && !o.nv));
  if (!T) return null;
  if (t.k === 'linh') return near(T.things.slice());
  if (t.k === 'tuan') return near(T.things.filter(o => !o.done));
  if (t.k === 'ho') return T.ally;
  if (t.k === 'luan') return T.rival || T.foe;
  return T.eye;
}
function nvFollow(dt) {
  const A = NV.api, d = NV.dest, t = d ? null : nvState().task, h = A.hero, M = A.W; if (!d && !t) return NV.stop();
  if ((NV.wait -= dt) > 0 || h.tx !== null || (h.path && h.path.length) || A.busy()) return;
  NV.wait = .4;
  const at = d ? d.at : t.k === 'thu' && t.at; // someone in a town: the daily delivery, or a step of a side story
  if (at) {
    const here = !d ? A.placeId() === at : at === 'thon' ? !M.field && !M.sect && !M.cave : M.field === at;
    const n = here && (d ? d.find() : (M.npc || []).find(o => o.n === t.who));
    if (n) { if (Math.hypot(n.x - h.x, n.y + 18 - h.y) > 30 && A.goTo(n.x, n.y + 18)) return; return NV.stop(); }
    if (here && d) return NV.stop();
    if (M.field && (A.placeId() === at || !M.T.portal)) return A.walkOut();
    if (A.atPortal()) return A.travel(at === 'thon' ? 'village' : at);
    if (M.T.portal && A.goTo(M.T.portal[0], M.T.portal[1] + 10)) return;
    return NV.stop();
  }
  const g = d ? d.g : t.g;
  if (M.field !== g) { if (!A.goGround([g])) { NV.stop(); A.toast(`Chưa dẫn được từ đây. Mở bản đồ (M) để tới ${A.FIELD[g].n}.`); } return; }
  const p = d ? d.find() : nvTarget(t); // a mark is walked up to, not into: the player chooses when to start
  const far = d && !d.close; // a thing to pick up or strike is walked right to
  if (p && Math.hypot(p.x - h.x, p.y - h.y) > (far ? 70 : 44) && A.goTo(p.x, p.y + (far ? 44 : 14))) { if (h.path && h.path.length > 1) return; }
  NV.stop();
}

// ---------- the tracker under the main quest, and the book itself ----------
function nvHud(N) {
  const box = document.getElementById('nvBox'), t = N && N.task, sig = t ? [N.n, t.k, t.g, t.who, Math.floor(t.got)].join() : '';
  if (sig === NV.sig) return; NV.sig = sig; box.hidden = !t; if (!t) return;
  box.querySelector('b').textContent = `Việc ngày ${N.n + 1}/${NV_DAY} · ${NV_KIND[t.k].n}`; box.querySelector('i').textContent = nvText(t);
}
NV.open = tab => {
  const A = NV.api, S = A.S; if (!S) return; const m = document.getElementById('cult'); NV.tab = tab || NV.tab; m.innerHTML = '';
  const add = (tag, text, box = m, css) => { const e = document.createElement(tag); if (text) e.textContent = text; if (css) e.style.cssText = css; box.append(e); return e; };
  const line = (text, css) => add('p', text, m, 'margin:6px 0;font-size:13px;' + (css || ''));
  const row = (name, more, label, ok, go) => { const r = add('div', '', m, 'display:flex;gap:10px;align-items:center;justify-content:space-between;margin:7px 0;font-size:13px'), s = add('span', '', r); add('b', name, s); add('br', '', s); add('small', more, s);
    if (label) { const b = add('button', label, r, 'flex:none'); b.disabled = !ok; b.onclick = go; } };
  const close = () => { m.hidden = true; };
  add('h3', 'Sổ nhiệm vụ');
  const nav = add('div', '', m, 'display:flex;gap:6px;margin:0 0 6px');
  for (const [k, name] of [['chinh', 'Chính tuyến'], ['ngay', 'Hằng ngày'], ['tuan', 'Tuần'], ['truy', 'Truy sát'], ['phu', 'Phụ tuyến']]) { const b = add('button', (NV.tab === k ? '● ' : '') + name, nav, 'flex:1'); b.onclick = () => NV.open(k); }
  if (NV.tab === 'chinh') row(document.getElementById('qT').textContent, document.getElementById('qD').textContent, 'Đi tới', true, () => { close(); document.getElementById('questBox').click(); });
  else if (NV.tab === 'phu') PP.page(line, row, close);
  else if (!nvOpenTo()) line('Lệnh Tông Môn và Truy Sát Lệnh mở khi đạt Trúc Cơ.');
  else if (NV.tab === 'truy') TS.page(line, row, close);
  else {
    const N = nvState();
    if (N.n < NV_DAY && !N.task) N.task = nvMake();
    if (NV.tab === 'ngay') {
      line(`Lệnh Tông Môn: ${N.n}/${NV_DAY} việc hôm nay, chuỗi ${nvStreak(N)} ngày. Đổi lúc 0 giờ (giờ Việt Nam).`);
      if (N.task) {
        const { p, bac, mark } = nvTaskPay(N.n + 1), swaps = NV_SWAPS - (N.swap | 0);
        row(`Việc ${N.n + 1}: ${NV_KIND[N.task.k].n}`, nvText(N.task), 'Đi tới', true, () => { close(); NV.goNow(); });
        line(`Thưởng việc này: ${nvPayText(p, bac)}${mark ? ' (mốc, thưởng lớn)' : ''}.`);
        row('Đổi việc khác', `Còn ${swaps} lần hôm nay.`, 'Đổi', swaps > 0, () => { nvSwap(); NV.open('ngay'); });
        if (!nextOf(S.r, S.s) || nextOf(S.r, S.s)[0] > GEAR_OPEN) { if (S.tv >= needTv(S.r, S.s)) line('Tu vi đã ở đỉnh bản này: chỉ còn nhận linh thạch và bạc.'); }
        else if (S.tv >= needTv(S.r, S.s)) line('Thanh tu vi đang đầy: đột phá trước rồi hãy làm, kẻo phí phần tu vi.', 'color:#8a2018');
      } else line('Đã xong đủ 10 việc hôm nay. Mai quay lại.');
      line(cdNote());
    } else {
      const days = Math.min(N.full | 0, NV_WEEK_DAYS), p = nvPay(NV_WEEK);
      line('Tuần mới bắt đầu sáng thứ Hai (giờ Việt Nam).');
      row(`Làm đủ ${NV_DAY} việc trong ${NV_WEEK_DAYS} ngày`, `${days}/${NV_WEEK_DAYS} ngày. Thưởng ${nvPayText(p, 0)}.`, N.claimed ? 'Đã nhận' : 'Nhận thưởng', !N.claimed && days >= NV_WEEK_DAYS, () => { nvClaimWeek(); NV.open('tuan'); });
    }
    if (S.r >= 5) line('Sở Quốc và Băng Nguyên còn bảng việc ngày, việc tuần riêng: gặp Đệ tử Vân Đan Tông hoặc Vệ binh Hàn Môn.');
  }
  const foot = add('div'); foot.className = 'row2'; add('button', 'Đóng (J)', foot).onclick = close; m.hidden = false;
};
NV.toggle = () => { const m = document.getElementById('cult'); if (!m.hidden && m.querySelector('h3') && m.querySelector('h3').textContent === 'Sổ nhiệm vụ') { m.hidden = true; return; } NV.open(); };
