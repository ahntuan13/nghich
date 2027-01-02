// Playing together: the shared hunting grounds (elites and a king with one health for everybody), parties, and trades.
// There is no server of our own: the Realtime Database rules (firebase/coop.rules.json, made by firebase/gen.py) are the referee.
// They bound how hard and how fast anyone can strike, let only the one who struck last claim the drop, once, and move traded
// things only when both sides have agreed. What a drop is comes from the moment the beast fell, stamped by the server.
// Tu vi still lives in each player's own save, as everywhere else in the game.
'use strict';
// [id, name, cấp, opens at realm, the five kings' [art, name, scale], the one elite's, their health, places in GEAR14 that dropped before CO_NEW, [other drop, how many], look, [purple, gold] piece since]
// health: about 25 seconds and 5 minutes for one player of that realm with its weapon
const CO_ROWS = [
  ['co_truc', 'Vạn Thú Nguyên', 13, 2, ['haclang', 'Hắc Phong Vương', 1.3], ['baohao', 'Bào Hào Tinh Anh', 1.8], 32000, 390000, [2, 3], ['yeudan1', 3], { ...NH_LOOK.moc }, [14, 14]],
  ['co_ket', 'Huyết Nguyệt Nguyên', 17, 3, ['tamkhuyen', 'Tam Khuyển Vương', 1.3], ['hinhthien', 'Hình Thiên Tinh Anh', 2.2], 55000, 650000, [4, 5, 6], ['yeudan3', 1], { ...NH_LOOK.moc, tint: [150, 80, 50, .32], patch: 'red', trees: ['pine', 'maple'], plants: ['twigs', 'pebbles'], rocks: 30, dry: 1 }, [7, 9]],
  ['co_anh', 'Thương Long Uyên', 21, 4, ['daxoa', 'Dạ Xoa Vương', 1.5], ['thuonggiao', 'Thương Long Tinh Anh', 1.4], 90000, 1100000, [7, 8, 9], ['yeudan4', 1], { ...NH_LOOK.thuy }, [8, 9]],
];
// one Tinh Anh ('v' on the server, the big one) and five Vương ('t0'..'t4') a ground, as Ahn's sheet has it (31/12). The server's keys and rules are as they were
const CO_NEW = Date.UTC(2026, 11, 31, 17); // what fell before this moment (midnight in Việt Nam) is read by the old odds, or everyone's gear would change under them
const HUNT = { elites: 5, cap: m => m === 'v' ? 10 : 60, back: m => m === 'v' ? 600e3 : 120e3, every: 450 }; // cap (of 1000) a blow and the return are the rules' own numbers
const CO = {}, CO_FIELDS = {};
for (const [id, n, lv, r, elite, king, hpE, hpK, pool, mat, look, two] of CO_ROWS) { CO[id] = { elite, king, hpE, hpK, pool, mat, lv, two }; CO_FIELDS[id] = { ...look, n, lv, req: [r, 0], co: 1, mon: [] }; }
const HUNTED = new Set([14, ...CO_ROWS.flatMap(r => r[8])]); /* 14: chapter I's own last set */ // these weapons and robes are won here, no longer bought or opened by realm
for (const i of HUNTED) { const { out, at } = GEAR14[i]; OUTFITS[out][2] = 'drop'; DROP_NEED[out] = at; } // where each falls is written in ch2.js
{ let i = OUT_ST.length; while (i--) if (OUTFITS[i][2] === 'drop' && !DROP_NEED[i]) console.warn('no realm for robe', i); }

// ---------- what a drop is: read from its seed, so everyone sees the same thing and nobody can choose ----------
const CO_Q = ['', 'Tinh phẩm', 'Vương phẩm'], CO_UP = .12; // each grade of make strengthens every gift by this much; it adds none, so the colour still tells how many there are
const CO_MEMO = new Map();
// shortcut: the seed is the moment of death, so a patched client could wait for a lucky one; the rolls need a Cloud Function (paid plan) if that ever matters
function coRead(it) {
  if (!it || !Object.hasOwn(CO, it.g) || !/^(v|t[0-4])$/.test(it.m) || !Number.isFinite(it.s)) return null;
  const key = it.g + it.m + it.s; if (CO_MEMO.has(key)) return CO_MEMO.get(key);
  const P = CO[it.g], king = it.m === 'v', roll = n => { let h = Math.imul((it.s % 4294967296) ^ (n * 0x9e3779b9), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const now = it.s >= CO_NEW, luck = roll(1), gold = byLv(...(king ? ELITE_Q[0] : KING_GOLD), P.lv), pur = byLv(...(king ? ELITE_Q[1] : KING_CH), P.lv), mats = P.mat[1] * (now && king ? 3 : 1);
  let o; if (now ? luck >= gold + pur : !king && luck >= .2) o = { mat: P.mat[0], n: mats, name: ITEM[P.mat[0]][0] + (mats > 1 ? ' ×' + mats : '') };
  else {
    const i = now ? P.two[luck < gold ? 1 : 0] : P.pool[roll(2) * P.pool.length | 0], q = king ? (roll(3) < .4 ? 2 : 1) : roll(3) < .3 ? 1 : 0, wep = roll(4) < .5, G = GEAR14[i], up = v => Array.isArray(v) ? [v[0], up(v[1])] : Math.round(v * (1 + q * CO_UP) * 1e4) / 1e4;
    const plus = g => Object.fromEntries(Object.entries(g || {}).map(([a, v]) => [a, a === 'mul' || a === 'spd' ? v : up(v)])), tag = CO_Q[q] && ` · ${CO_Q[q]}`;
    if (wep) { const g = plus(GEAR_WEP[G.wep].g); g.mul = Math.round(g.mul * (1 + q * .06) * 100) / 100; o = { wep: G.wep, q, g, name: CX_WEP.find(r => r[0] === G.wep)[1] + tag }; }
    else { const [hp, el, sh, g] = OUT_ST[G.out]; o = { robe: G.out, q, st: [Math.round((hp + q * .02) * 100) / 100, el, sh, plus(g)], name: OUTFITS[G.out][0] + tag }; }
    o.at = G.at; o.c = GEAR_Q[i]; o.bac = Math.round(GEAR_WEP[G.wep].price * .05 * (1 + q));
  }
  CO_MEMO.set(key, o); return o;
}
const coItem = it => { const o = coRead(it); return o && !o.mat && it.s < RECALL_AT ? null : o; }; // weapons and robes from before the recall (loot.js) are gone
// what each of n members finds besides the server's one drop: { gear: place in GEAR14 or -1, items, st2, book: a bí tịch or null }
function coExtra(w, n, rnd, bt = {}) {
  const P = Object.values(CO).find(c => c.lv === w.lv), el = w.m === 'v', each = PT_DROP[n] / n, more = (PT_DROP[n] - 1) / n, r = rnd(), gold = byLv(...(el ? ELITE_Q[0] : KING_GOLD), w.lv) * more, pur = byLv(...(el ? ELITE_Q[1] : KING_CH), w.lv) * more;
  return { book: rnd() < each ? wskRoll(el ? 2 : 1, P.lv, bt, rnd) : null, gear: r < gold ? P.two[1] : r < gold + pur ? P.two[0] : -1, items: kiepRow([], el ? 1 : 0, w.lv).filter(([, ch]) => rnd() < ch * each).map(([it]) => [it, 1]), st2: rnd() < byLv(...KING_CH, w.lv) * each ? Math.round(lvPow(w.lv) / 2) * (el ? 4 : 1) : 0 };
}
{ let gear = 0, king = 0; for (let s = 1798e9; s < 1798e9 + 4000; s++) { const a = coRead({ g: 'co_ket', m: 't1', s }), b = coRead({ g: 'co_ket', m: 'v', s }); if (!a.mat) gear++; if (b.q === 2) king++; if (b.mat) console.assert(0, 'the big one always dropped gear'); } CO_MEMO.clear();
  let g4 = 0, g3 = 0, k3 = 0; for (let s = CO_NEW; s < CO_NEW + 4000; s++) { const a = coRead({ g: 'co_ket', m: 'v', s }), b = coRead({ g: 'co_ket', m: 't1', s }); if (a.c === 4) g4++; if (a.c === 3) g3++; if (b.c === 3) k3++; } CO_MEMO.clear(); console.assert(g4 > 160 && g4 < 320 && g3 > 290 && g3 < 450 && k3 > 1150 && k3 < 1500, 'shared odds', g4, g3, k3);
 
  console.assert(gear > 650 && gear < 950 && king > 1450 && king < 1750 && !coItem({ g: 'toString', m: 'v', s: 1 }), 'drop odds', gear, king); }

const Coop = (() => {
  let X = null, me = null, d = null, db = null, skew = 0, offU = [], starting = false; // X: what index.html hands over (init)
  const now = () => Date.now() + skew, S = () => X.S(), ref = p => d.ref(db, p), up = o => d.update(d.ref(db), o), short = n => String(n || 'Đạo hữu').slice(0, 16);
  const el = (tag, text, box, f) => { const e = document.createElement(tag); if (text) e.textContent = text; if (f) e.onclick = f; if (box) box.append(e); return e; }; // names come from other players: text, never markup
  const fail = what => e => { console.warn('coop', what, e); if (/denied/i.test(e.message || e.code)) X.toast('Máy chủ không cho phép: ' + what + '.'); };

  const quiet = e => console.warn('coop', e); // the rules are not up yet, or the line dropped: the rest of the game goes on

  // ---------- signing in: letters, and what I own ----------
  let mine = {}, haveMine = false;
  async function start() {
    const u = Cloud.user && Cloud.user.uid; if (u === me || starting) return; starting = true;
    try {
      stop(); if (!u) return; ({ d, db } = await Cloud.rt()); me = u;
      offU = [d.onValue(ref('.info/serverTimeOffset'), s => { skew = s.val() || 0; }),
        d.onValue(ref('mail/' + me), s => { const v = s.val(); if (v) { d.remove(ref('mail/' + me)); letter(v); } }, quiet),
        d.onValue(d.query(ref('gear'), d.orderByChild('o'), d.equalTo(me)), s => { mine = s.val() || {}; haveMine = true; settleAll(); worn(); X.renderBag(); if (trade) drawTrade(); }, quiet)];
    } catch (e) { me = null; retry = X.T() + 20; console.warn('coop', e); } finally { starting = false; }
  }
  let retry = 0;
  function stop() { room(null); mOff = false; ground(null); leave(); if (trade) cancel(); offU.forEach(f => f()); offU = []; mine = {}; haveMine = false; me = null; }

  // ---------- the shared ground ----------
  let g = null, st = {}, pos = {}, offG = [], first = true;
  function ground(id) {
    offG.forEach(f => f()); offG = []; g = id; st = {}; pos = {}; first = true; if (!g) return;
    offG = [d.onValue(ref('hunt/' + g), s => { const was = st, t = now(); st = s.val() || {};
        for (const m in st) { const v = st[m], w0 = was[m]; if (!v.dead || (w0 && w0.dead === v.dead)) continue;
          if (v.k === me && t < v.dead + HUNT.back(m)) claim(g, m, v.dead);
          if (!first && !(w0 && w0.dead && Math.abs(v.dead - w0.dead) < 9e3)) fell(m, v); } // our own last blow may show our clock's time first and the server's a moment later: one death, and only the server's time can be claimed
        first = false; }, e => { fail('vào bãi săn chung')(e); X.toast('Bãi săn chung chưa mở trên máy chủ.'); }),
      d.onValue(ref('mv/' + g), s => { pos = s.val() || {}; }, () => {})];
  }
  function spawn(W) { // the elite in the middle, the kings round it, each on the nearest open spot
    const P = CO[g], free = (x, y) => { for (let r = 0; r < 500; r += 8) for (let a = 0; a < 6.28; a += .4) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * .7; if (X.walkable(px | 0, py | 0)) return [px | 0, py | 0]; } return [x, y]; };
    const put = (m, [art, n, sc], hp, x, y, title, bite) => { const w = X.MON(art, ...free(x, y), n); w.lv = CO_FIELDS[g].lv; w.max = hp; w.m = m; w.co = 1; w.pend = 0; w.sent = 0; w.boss = { key: m, sc: window.bossSc ? bossSc(art, sc) : sc, drops: [], tier: 1, title, bite }; W.mon.push(w); };
    put('v', P.king, P.hpK, W.w * .5, W.h * .42, 'Boss Tinh Anh', 2.6);
    for (let i = 0; i < HUNT.elites; i++) { const a = i / HUNT.elites * 6.283 + .5; put('t' + i, P.elite, P.hpE, W.w * .5 + Math.cos(a) * W.w * .3, W.h * .45 + Math.sin(a) * W.h * .28, 'Boss Vương', 1.4); }
  }
  const gone = (v, m) => v && v.dead && now() < v.dead + HUNT.back(m) + 1500;
  function step(dt, id) { // every frame, after the beasts have moved
    if ((Cloud.user && Cloud.user.uid || null) !== me && X.T() > retry) start(); if (!me) return;
    if (id !== g) ground(id); keepParty(); if (trade && trade.panel.hidden) cancel();
    { const k = g || mOff || X.W().arena ? null : X.mapKey(); if (k !== mk) room(k); if (mk) mobs(dt); }
    if (!g) return; const W = X.W(), hero = X.hero; if (!W.mon.some(w => w.co)) spawn(W);
    for (const w of W.mon) { if (!w.co) continue; const v = st[w.m];
      if (gone(v, w.m)) { if (!w.dead) { w.dead = 1e9; w.deadT = X.T(); w.aggro = w.picked = 0; w.pend = 0; } continue; }
      if (w.dead) { w.dead = 0; w.aggro = w.provoked = w.picked = 0; w.pend = 0; w.x = w.hx; w.y = w.hy; }
      // only the blow on its way up comes off the bar: taking off all that is queued left it at 0.1% while the server,
      // which takes no more than cap a time, still had most of it (2/1/2027)
      w.hp = Math.max(.001, ((v && !v.dead ? v.hp : 1000) - Math.min(w.pend, HUNT.cap(w.m))) / 1000);
      if (w.pend > 0 && !w.busy && Date.now() - w.sent > HUNT.every) strike(w);
      // whoever it chases tells the others where it is; everyone else eases it there, and it still bites whoever has struck it
      const p = pos[w.m]; if (p && p.u !== me && now() - p.t < 2500) { const e = 1 - Math.exp(-10 * dt); w.x += (p.x - w.x) * e; w.y += (p.y - w.y) * e; }
      else if (w.aggro && Date.now() - (w.told || 0) > 400) { w.told = Date.now(); d.set(ref(`mv/${g}/${w.m}`), { u: me, x: Math.round(w.x), y: Math.round(w.y), t: d.serverTimestamp() }).catch(() => {}); } }
  }
  const hit = (w, dmg) => {
    const d = dmg / w.max * 1000, cap = w.co ? HUNT.cap(w.m) : 1000;
    w.pend = Math.min(1000, (w.pend || 0) + d);
    if (d > cap && !w.toldCap) { w.toldCap = 1; X.toast(`Boss chung dày giáp: mỗi nhịp chỉ mất tối đa ${cap / 10}% máu, cứ đánh tiếp.`); }
  };
  function strike(w) { // the blows of the last half second go up as one
    const dmg = Math.min(w.pend, HUNT.cap(w.m)), m = w.m, at = g; w.busy = 1;
    d.runTransaction(ref(`hunt/${at}/${m}`), v => { if (gone(v, m)) return; const up = !v || v.dead, hp = Math.max(0, (up ? 1000 : v.hp) - dmg);
      return { hp, h: { ...(up ? {} : v.h), [me]: d.serverTimestamp() }, ...(hp ? {} : { dead: d.serverTimestamp(), k: me, kn: short(S().name), ...(party ? { p: party.id } : {}) }) }; }, { applyLocally: false })
      .then(r => { w.pend = r.committed ? Math.max(0, w.pend - dmg) : 0; })
      .catch(e => { w.pend = 0; fail('đánh quái chung')(e); }).finally(() => { w.busy = 0; w.sent = Date.now(); }); // counted from the answer, so the server never sees two closer than its own gap
  }
  function claim(at, m, s) { // the last to strike takes the drop; the rules give it once
    const id = d.push(ref('gear')).key; up({ [`gear/${id}`]: { o: me, g: at, m, s }, [`loot/${at}/${m}`]: { id, s } })
      .then(() => { const o = coItem({ g: at, m, s }); X.showBanner('Nhặt được ' + o.name); X.toast(`Bạn kết liễu, nhận ${o.name}. Xem ở Túi đồ (I), mục Đồ săn.`); }).catch(() => {}); // refused: claimed already, or not the server's time yet
  }
  function fell(m, v) { // someone brought it down: the killer's party, those on this ground, share the tu vi evenly
    const w = X.W().mon.find(o => o.co && o.m === m), ours = v.k === me || (party && v.p === party.id); if (!w) return;
    X.sheet('impacts-death-poof', w.x, w.y - 8);
    const n = party && v.p === party.id ? Math.max(1, Object.entries(party.m).filter(([u, o]) => u === me || o.w === g).length) : 1;
    if (ours) X.reward(w, m === 'v' ? 40 : 4, n, v.k === me);
    if (v.k !== me) X.toast(`${short(v.kn)} hạ ${w.n}` + (ours ? `, tổ đội ${n} người chia tu vi.` : '.'));
  }

  // ---------- every other map: its beasts and kings are everyone's too (Ahn 31/12: mọi bãi đều chung quái) ----------
  // mob/{map}/{i} = { hp of 1000, h: {uid: last blow}, dead, k, kn, p }, as on the shared grounds; i is the beast's place in the map's list, the same on every machine
  // (maps are drawn from a fixed seed). mobp/{map}/{i} = { u, x, y, t }: whoever a beast chases says where it is. The colour bosses, the lured elites and the arena stay
  // each player's own. Signed out, or the rules not up yet (mOff): every machine keeps its own beasts, as before
  let mk = null, ms = {}, mp = {}, offM = [], mOff = false, mW = null, firstM = true;
  const own = w => mW.dg || w.co || w.pvp || w.duel || (w.boss && (w.boss.cb != null || w.boss.lure));
  const back = w => (w.boss ? w.boss.back || (w.boss.tier === 3 ? 900 : BOSS_RESPAWN) : 25) * 1000; // as kill() in index.html keeps them down
  const down = (w, v) => v && v.dead && now() < v.dead + back(w) + 1500;
  const off = e => { console.warn('coop mobs', e); mOff = true; room(null); };
  function room(k) {
    offM.forEach(f => f()); offM = []; mk = k; ms = {}; mp = {}; firstM = true; if (!k) return; mW = X.W(); mW.mon.forEach((w, i) => { if (!own(w)) w.sid = i; });
    offM = [d.onValue(ref('mob/' + k), s => { const was = ms; ms = s.val() || {}; if (!firstM) for (const i in ms) { const v = ms[i], w = mW.mon[i]; if (w && w.sid == +i && v.dead && v.k !== me && !(was[i] && was[i].dead === v.dead)) fellMob(w, v); } firstM = false; }, off),
      d.onValue(ref('mobp/' + k), s => { mp = s.val() || {}; }, () => {})];
  }
  const share = w => !w.co && w.sid != null && mk && X.W() === mW && !mOff; // true: hurt() hands the blow here instead of taking it off locally
  function mobs(dt) { // every frame, after the beasts have moved
    if (X.W() !== mW) return; const t = now();
    for (const w of mW.mon) { if (w.sid == null || own(w)) continue; const v = ms[w.sid];
      if (down(w, v)) { if (!w.dead) { w.dead = 1e9; w.deadT = X.T(); w.aggro = w.picked = 0; } w.pend = 0; w.held = 1; continue; }
      if (w.held) { w.held = 0; if (w.dead && !w.rotOff) { w.dead = 0; w.aggro = w.picked = w.provoked = 0; w.x = w.hx; w.y = w.hy; } } // back with everyone else's
      if (w.dead) continue;
      w.hp = Math.max(.001, ((v && !v.dead ? v.hp : 1000) - (w.pend || 0)) / 1000);
      if (w.pend > 0 && !w.busy && Date.now() - (w.sent || 0) > HUNT.every) blow(w);
      const p = mp[w.sid]; if (p && p.u !== me && t - p.t < 2500) { const e = 1 - Math.exp(-10 * dt); w.x += (p.x - w.x) * e; w.y += (p.y - w.y) * e; }
      else if (w.aggro && Date.now() - (w.told || 0) > 500) { w.told = Date.now(); d.set(ref(`mobp/${mk}/${w.sid}`), { u: me, x: Math.round(w.x), y: Math.round(w.y), t: d.serverTimestamp() }).catch(() => {}); } }
  }
  function blow(w) { // the blows of the last half second go up as one; the one whose blow brings it down gets the kill and the drop
    const dmg = Math.min(w.pend, 1000), at = mk; w.busy = 1;
    d.runTransaction(ref(`mob/${at}/${w.sid}`), v => { if (down(w, v)) return; const up = !v || v.dead, hp = Math.max(0, (up ? 1000 : v.hp) - dmg); // not rounded: a king's thousandth is a whole blow
      return { hp, h: { ...(up ? {} : v.h), [me]: d.serverTimestamp() }, ...(hp ? {} : { dead: d.serverTimestamp(), k: me, kn: short(S().name), ...(party ? { p: party.id } : {}) }) }; }, { applyLocally: false })
      .then(r => { w.pend = r.committed ? Math.max(0, w.pend - dmg) : 0; const v = r.snapshot.val(); if (r.committed && v && v.hp === 0 && v.k === me && mk === at) X.kill(w); })
      .catch(e => { w.pend = 0; console.warn('coop mobs', e); }) /* a refused blow is lost, as on the shared grounds; no rules at all shows as the read refused (off) */.finally(() => { w.busy = 0; w.sent = Date.now(); });
  }
  const mates = () => party ? Math.max(1, Object.entries(party.m).filter(([u, o]) => u === me || o.w === X.mapKey()).length) : 1; // the party on this map shares the tu vi
  function fellMob(w, v) { // someone else's blow: it falls here too; the party shares its tu vi, the drops are the killer's
    X.sheet('impacts-death-poof', w.x, w.y - 8); w.dead = 1e9; w.deadT = X.T(); w.aggro = w.picked = 0; w.held = 1;
    if (party && v.p === party.id) X.mobShare(w, mates()); if (w.boss) X.toast(`${short(v.kn)} hạ ${w.n}.`);
  }

  // ---------- parties: up to five, for as long as they play ----------
  let party = null, offP = null, sentP = '', sentT = 0;
  const self = () => ({ n: short(S().name), r: S().r, s: S().s | 0, h: Math.max(0, Math.round(X.hero.hp / X.hpMax() * 100)), w: X.mapKey() });
  async function join(id) {
    const m = ref(`pt/${id}/m/${me}`); await d.set(m, self()); d.onDisconnect(m).remove(); party = { id, m: { [me]: self() } };
    offP = d.onValue(ref('pt/' + id), s => { const v = s.val(); if (!party || party.id !== id) return; const was = party.m; party.m = v && v.m || {};
      for (const u in party.m) if (!was[u] && u !== me) X.toast(short(party.m[u].n) + ' vào tổ đội.'); for (const u in was) if (!party.m[u] && u !== me) X.toast(short(was[u].n) + ' rời tổ đội.'); hudP(); }, () => { party = null; hudP(); });
  }
  function leave() { if (!party) return; const m = ref(`pt/${party.id}/m/${me}`); if (offP) offP(); offP = null; party = null; d.onDisconnect(m).cancel(); d.remove(m).catch(() => {}); hudP(); }
  function keepParty() { if (!party || !S() || Date.now() - sentT < 1000) return; const o = self(), j = JSON.stringify(o); if (j === sentP && party.m[me]) return; sentP = j; sentT = Date.now(); d.set(ref(`pt/${party.id}/m/${me}`), o).catch(() => {}); } // written again if a dropped line removed it
  function hudP() { const box = document.getElementById('ptHud'); box.textContent = ''; box.hidden = !party; if (!party) return;
    el('b', 'Tổ đội', box); for (const [u, o] of Object.entries(party.m)) { const r = el('div', '', box), bar = el('i', '', r); bar.style.width = Math.max(0, Math.min(100, +o.h || 0)) + '%'; el('span', short(o.n) + (o.w === X.mapKey() || u === me ? '' : ' · nơi khác'), r); } }
  const send = (uid, k, id) => d.set(ref('mail/' + uid), { k, id, f: me, n: short(S().name), t: d.serverTimestamp() });
  async function invite(uid, name) {
    if (party && Object.keys(party.m).length >= 5) return X.toast('Tổ đội đã đủ năm người.');
    try { if (!party) await join(d.push(ref('pt')).key); await d.set(ref(`pt/${party.id}/i/${uid}`), true); await send(uid, 'p', party.id); X.toast(`Đã mời ${name} vào tổ đội.`); } catch (e) { fail('gửi lời mời (người ấy có thể đang có lời mời khác)')(e); }
  }
  function letter(v) {
    if (!S() || typeof v.id !== 'string' || now() - v.t > 60e3) return; const n = short(v.n);
    if (v.k === 'p' && !party) ask('Tổ đội', `${n} mời bạn vào tổ đội. Cả đội ở cùng bãi săn chung thì chia đều tu vi; vật phẩm thuộc về người kết liễu quái.`, yes => { if (yes) join(v.id).then(hudP).catch(fail('vào tổ đội')); });
    else if (v.k === 't') { const no = () => d.set(ref(`trade/${v.id}/st`), 'no').catch(() => {}); if (trade || asking) return no(); ask('Giao dịch', `${n} muốn giao dịch với bạn.`, yes => { if (!yes) return no(); d.set(ref(`trade/${v.id}/st`), 'open').then(() => watch(v.id)).catch(fail('mở giao dịch')); }); }
  }
  let asking = null;
  function ask(title, text, done) {
    if (asking) return; const m = document.getElementById('coAsk'); m.textContent = ''; m.hidden = false; el('h3', title, m); el('p', text, m); const row = el('div', '', m); row.className = 'row2';
    const end = yes => { if (!asking) return; clearTimeout(asking); asking = null; m.hidden = true; done(yes); }; el('button', 'Nhận', row, () => end(true)); el('button', 'Từ chối', row, () => end(false)); asking = setTimeout(() => end(false), 25000);
  }

  // ---------- trades ----------
  // Things from the shared hunt move in the server's book (gear/, lk), as before. Everything else the save holds (Ahn 1/1/2027: giao
  // dịch tất cả mọi món đồ) moves on trust, since the save is the player's own anyway: what one side puts in leaves its save at once and
  // waits in S.esc[trade]; the trade's ab/bb say what each gives. Cancelled: it comes back. Agreed: each side takes the other's list once
  // (S.tdone). A tab closed half way settles it at the next sign-in (recover).
  let trade = null; // { id, v, panel, off, theirs: { id: item } }
  const esc = id => { const s = S(); s.esc = s.esc || {}; return s.esc[id] || (s.esc[id] = {}); };
  const giveName = key => { const [t, ...r] = key.split('_'), k = r.join('_'); return key === 'bac' ? 'bạc' : key === 'lt' ? 'linh thạch hạ phẩm' : key === 'lt2' ? 'linh thạch trung phẩm' : t === 'i' ? (ITEM[k] || [k])[0] : t === 'w' ? X.wepName(k) : t === 'r' ? (OUTFITS[+k] || [k])[0] : key; };
  function haves() { // [key, count] of everything the save could give: not the weapon in hand, not the robe on
    const s = S(), L = [['bac', s.bac | 0], ['lt', s.stone | 0], ['lt2', s.stone2 | 0]].filter(([, n]) => n > 0);
    for (const [k, n] of Object.entries(s.items || {})) if (n > 0 && ITEM[k]) L.push(['i_' + k, n]);
    for (const k of s.weps || []) if (k !== s.weapon) L.push(['w_' + k, 1]);
    for (const r of s.robes || []) if (r !== s.look.robe) L.push(['r_' + r, 1]);
    return L; }
  function move(key, n) { // n > 0 into the save, n < 0 out of it; false if it isn't there to take
    const s = S(), [t, ...r] = key.split('_'), k = r.join('_'), f = { bac: 'bac', lt: 'stone', lt2: 'stone2' }[key];
    if (f) { if ((s[f] | 0) + n < 0) return false; s[f] = (s[f] | 0) + n; return true; }
    if (t === 'i') { if (!ITEM[k]) return false; if (n < 0) { if ((s.items[k] | 0) < -n) return false; s.items[k] += n; } else X.gain(k, n, 1); return true; }
    if (t === 'w') { const L = s.weps || []; if (n < 0) { if (!L.includes(k) || k === s.weapon) return false; s.weps = L.filter(q => q !== k); } else if (L.includes(k)) { const b = Math.round(((GEAR_WEP[k] || {}).price || 0) * .05); s.bac = (s.bac | 0) + b; X.toast(`${giveName(key)} đã có rồi: đổi thành ${b} bạc.`); } else s.weps = [...L, k]; return true; }
    if (t === 'r') { const L = s.robes || [], i = +k; if (n < 0) { if (!L.includes(i) || i === s.look.robe) return false; s.robes = L.filter(q => q !== i); } else if (!L.includes(i)) s.robes = [...L, i]; return true; }
    return false; }
  function refund(id) { const s = S(), E = s.esc && s.esc[id]; if (!E) return; for (const [k, n] of Object.entries(E)) move(k, n); delete s.esc[id]; X.save(); X.renderBag(); }
  function claim(id, v) { const s = S(); s.tdone = s.tdone || []; if (s.tdone.includes(id)) return; const his = (v.a === me ? v.bb : v.ab) || {}; for (const [k, n] of Object.entries(his)) if (n > 0) move(k, n | 0);
    s.tdone = [...s.tdone, id].slice(-40); if (s.esc) delete s.esc[id]; X.save(); X.renderBag(); }
  const fixing = new Set();
  function recover(id, tries = 0) { if (fixing.has(id) && !tries) return; fixing.add(id); const end = () => fixing.delete(id);
    d.get(ref('trade/' + id)).then(q => { const v = q.val(); if (done(v)) { claim(id, v); settle(id, v); return end(); } if (!v || v.st === 'no') { refund(id); return end(); }
      d.set(ref(`trade/${id}/st`), 'no').then(() => { refund(id); end(); }, () => tries < 2 ? recover(id, tries + 1) : end()); }).catch(end); }
  function give(key, n) { const t = trade, v = t && t.v; if (!v || v.st !== 'open' || v.oa || v.ob || !(n > 0) || !move(key, -n)) return; const E = esc(t.id); E[key] = (E[key] | 0) + n; X.save(); X.renderBag();
    d.set(ref(`trade/${t.id}/${v.a === me ? 'ab' : 'bb'}/${key}`), E[key]).catch(e => { move(key, n); E[key] -= n; if (!E[key]) delete E[key]; X.save(); X.renderBag(); fail('đưa món này vào')(e); }); }
  const done = v => !!(v && v.st === 'open' && v.oa && v.ob);
  async function propose(uid, name) {
    if (trade) return X.toast('Đang có giao dịch khác.'); const id = d.push(ref('trade')).key;
    try { await d.set(ref('trade/' + id), { a: me, b: uid, an: short(S().name), bn: name, st: 'ask' }); await send(uid, 't', id); watch(id); X.toast(`Đã mời ${name} giao dịch.`); } catch (e) { fail('gửi lời giao dịch (người ấy có thể đang có lời mời khác)')(e); }
  }
  function watch(id) {
    esc(id); X.save(); const panel = document.getElementById('coTrade'), t = trade = { id, v: null, panel, theirs: {}, off: null }; panel.textContent = ''; panel.hidden = false; el('h3', 'Giao dịch', panel); el('p', 'Đang chờ người kia…', panel); el('button', 'Hủy', panel, cancel);
    const c = d.onDisconnect(ref(`trade/${id}/st`)); c.set('no'); t.calm = () => c.cancel();
    t.off = d.onValue(ref('trade/' + id), s => { if (trade !== t) return; const v = t.v = s.val(); if (!v) return;
      if (v.st === 'no') { refund(id); X.toast('Giao dịch đã hủy, đồ đã đưa vào trở về túi.'); return close(); }
      if (done(v)) { claim(id, v); settle(id, v); X.toast('Giao dịch xong. Đồ mới đã vào Túi đồ (I).'); return close(); }
      for (const k of Object.keys((v.a === me ? v.bo : v.ao) || {})) if (!t.theirs[k]) d.get(ref('gear/' + k)).then(q => { t.theirs[k] = q.val(); if (trade === t) drawTrade(); });
      drawTrade(); }, () => close());
  }
  function close() { const t = trade; if (!t) return; trade = null; if (t.off) t.off(); t.calm(); t.panel.hidden = true; X.renderBag(); }
  function cancel() { const t = trade; if (!t) return; close(); recover(t.id); }
  // an agreed trade: either side moves everything across; the second to try is simply refused
  const settle = (id, v) => Promise.all([[v.ao, v.b], [v.bo, v.a]].flatMap(([L, to]) => Object.keys(L || {}).map(k => up({ [`gear/${k}/o`]: to, [`gear/${k}/lk`]: null }).catch(() => {}))));
  const asked = new Set();
  function settleAll() { for (const id of Object.keys(S().esc || {})) if (!(trade && trade.id === id)) recover(id); for (const [, it] of Object.entries(mine)) if (it.lk && !asked.has(it.lk) && !(trade && trade.id === it.lk)) { asked.add(it.lk); d.get(ref('trade/' + it.lk)).then(s => { const v = s.val(); if (done(v)) settle(it.lk, v); else if (v && v.st === 'open') d.set(ref(`trade/${it.lk}/st`), 'no'); }).catch(() => asked.delete(it.lk)); } } // left hanging by a closed tab
  function drawTrade() {
    const t = trade, v = t && t.v, p = t.panel; if (!v || v.st !== 'open') return; const A = v.a === me, my = (A ? v.ao : v.bo) || {}, his = (A ? v.bo : v.ao) || {}, iOk = A ? v.oa : v.ob, hOk = A ? v.ob : v.oa, name = short(A ? v.bn : v.an);
    const myB = (A ? v.ab : v.bb) || {}, hisB = (A ? v.bb : v.ab) || {}, s = S();
    p.textContent = ''; el('h3', 'Giao dịch với ' + name, p); el('p', 'Đưa được mọi thứ trong túi, trừ vũ khí đang cầm và y phục đang mặc. Đã đưa vào thì không rút lẻ ra được, muốn đổi ý thì Hủy (đồ trở về túi). Khi một bên đã đồng ý thì không thêm đồ nữa.', p);
    const bagRows = (u, B, warn) => { for (const [k, n] of Object.entries(B)) { const [tt, ...r] = k.split('_'), kk = r.join('_'), had = warn && ((tt === 'w' && (s.weps || []).includes(kk)) || (tt === 'r' && (s.robes || []).includes(+kk))); el('li', `${giveName(k)}${n > 1 ? ' × ' + n : ''}${had ? ' · bạn đã có món này' : ''}`, u); } };
    const list = (title, L, from, B, warn) => { el('h4', title, p); const u = el('ul', '', p); if (!Object.keys(L).length && !Object.keys(B).length) el('li', 'Chưa có gì.', u); for (const k in L) row(u, from[k], () => []); bagRows(u, B, warn); };
    list('Bạn đưa' + (iOk ? ' · đã đồng ý' : ''), my, mine, myB); list(name + ' đưa' + (hOk ? ' · đã đồng ý' : ''), his, t.theirs, hisB, 1);
    if (!iOk && !hOk) { const rest = Object.entries(mine).filter(([k]) => !my[k]); if (rest.length) { el('h4', 'Đồ săn của bạn', p); const u = el('ul', '', p);
      for (const [k, it] of rest) row(u, it, li => el('button', 'Đưa vào', li, e => { e.target.disabled = true; up({ [`gear/${k}/lk`]: t.id, [`trade/${t.id}/${A ? 'ao' : 'bo'}/${k}`]: true }).catch(fail('đưa món này vào')); })); }
      el('h4', 'Túi đồ của bạn', p); const u = el('ul', '', p), H = haves(); if (!H.length) el('li', 'Túi trống.', u);
      for (const [k, n] of H) { const li = el('li', '', u); el('span', `${giveName(k)}${n > 1 ? ' · có ' + n : ''}`, li).style.flex = 1;
        if (n > 1) { const q = el('input', '', li); q.type = 'number'; q.min = 1; q.max = n; q.value = 1; q.style.width = '5em'; el('button', 'Đưa', li, () => give(k, Math.min(n, Math.max(1, Math.floor(+q.value) || 0)))); el('button', 'Đưa hết', li, () => give(k, n)); }
        else el('button', 'Đưa vào', li, () => give(k, 1)); } }
    const r = el('div', '', p); r.className = 'row2'; const ready = Object.keys(his).every(k => coItem(t.theirs[k])), some = Object.keys(my).length + Object.keys(his).length + Object.keys(myB).length + Object.keys(hisB).length > 0;
    const y = el('button', iOk ? 'Đang chờ ' + name : 'Đồng ý', r, () => { y.disabled = true; d.set(ref(`trade/${t.id}/${A ? 'oa' : 'ob'}`), true).catch(fail('đồng ý')); }); y.disabled = !!iOk || !ready || !some; el('button', 'Hủy', r, cancel);
  }
  const pic = o => o.mat ? X.itemIcon(o.mat) : o.wep ? weapon(o.wep) : gearRobeIcon(OUTFITS[o.robe][1]);
  const text = o => o.mat ? ITEM[o.mat][2] : (o.wep ? `Sát thương x${o.g.mul}` + (gearText(o.wep, o.g) ? ' · ' + gearText(o.wep, o.g) : '') : `Khí huyết +${Math.round(o.st[0] * 100)}%` + (o.st[1] ? `, kháng ${X.NH[o.st[1]][0]} ${Math.round(o.st[2] * 100)}%` : '') + X.giftText(o.st[3])) + `. Dùng từ ${rname(...o.at)}.`;
  function row(u, it, more) { const o = coItem(it); if (!o) return; const li = el('li', '', u), c = el('canvas', '', li), im = pic(o); c.style.width = im.width + 'px'; c.style.height = im.height + 'px'; putPic(c, im); const s = el('span', '', li); s.style.flex = 1; { const b = el('b', o.name, s); if (o.c != null) b.style.color = QUAL[o.c][2]; } el('br', '', s); el('small', text(o), s); more(li); }

  // ---------- the bag: wearing, using, selling ----------
  const canWear = o => S().r > o.at[0] || (S().r === o.at[0] && (S().s | 0) >= o.at[1]);
  const isOn = k => !!(S().gw && S().gw.id === k && coWep()) || !!(S().gr && S().gr.id === k && coRobe());
  function wear(k) { const it = mine[k], o = coItem(it); if (!o || !canWear(o)) return; const rec = { id: k, g: it.g, m: it.m, s: it.s }; if (o.wep) { X.equip(o.wep); S().weapon = o.wep; S().gw = rec; if (it.s < CO_NEW) for (const [b, t] of Object.entries(wskOfOld([o.wep]))) if (!S().bt[b]) { S().bt = { ...S().bt, [b]: t }; S().btold = [...(S().btold || []), b]; } /* it fell when weapons still taught a skill */ } else { S().look.robe = o.robe; S().gr = rec; X.newLook(); } X.toast('Đã dùng ' + o.name + '.'); X.save(); X.renderBag(); }
  function spend(k) { // out of the server's book for good, into the save: material to the bag, gear for bạc
    const o = coItem(mine[k]); if (!o || isOn(k)) return; d.remove(ref('gear/' + k)).then(() => { if (o.mat) X.gain(o.mat, o.n); else { S().bac = (S().bac || 0) + o.bac; X.toast(`Bán ${o.name}, được ${o.bac} bạc.`); } X.save(); X.renderBag(); }).catch(fail('dùng món này lúc đang giao dịch')); }
  function bag(box) { box.textContent = ''; if (!me) return el('p', 'Đăng nhập Google để săn và giữ đồ ở bãi săn chung.', box); const L = Object.entries(mine).filter(([, it]) => coItem(it)).sort((a, b) => b[1].s - a[1].s), u = el('ul', '', box); if (!L.length) el('li', 'Chưa có gì. Vào Sơn đạo, chọn bãi săn chung; ai kết liễu tinh anh hoặc boss vương thì nhận đồ.', u);
    for (const [k, it] of L) { const o = coItem(it); row(u, it, li => { if (!o.mat) { const b = el('button', isOn(k) ? 'Đang dùng' : canWear(o) ? 'Dùng' : 'Chưa đủ cấp', li, () => wear(k)); b.disabled = isOn(k) || !canWear(o); } const b = el('button', o.mat ? 'Lấy vào túi' : `Bán ${o.bac} bạc`, li, () => { b.disabled = true; spend(k); setTimeout(() => { b.disabled = isOn(k); }, 3000); }); b.disabled = isOn(k); }); } }
  // the piece in hand and the robe on: only while the save's choice still names it
  const coWep = () => { const w = S() && S().gw, o = w && coItem(w); return o && o.wep && o.wep === X.hero.weapon ? o.g : null; }, coRobe = () => { const w = S() && S().gr, o = w && coItem(w); return o && o.robe != null && o.robe === S().look.robe ? o.st : null; };
  function worn() { // traded away, sold on another machine, or never the server's: off it comes
    const s = S(); if (!s || !haveMine) return; const lost = w => w && !(mine[w.id] && mine[w.id].s === w.s && mine[w.id].g === w.g && mine[w.id].m === w.m);
    if (lost(s.gw)) { const on = coWep(); s.gw = null; if (on && !(s.weps || []).includes(s.weapon)) { s.weapon = (s.weps || []).filter(X.wepOk).pop() || null; X.equip(s.weapon); X.toast('Vũ khí săn không còn là của bạn, đã đổi về vũ khí cũ.'); } }
    if (lost(s.gr)) { const on = coRobe(); s.gr = null; if (on && !outfitOpen(s.look.robe, s.r, s.s)) { s.look.robe = SECT_UF[s.sect] || 0; X.newLook(); } }
    X.save(); }

  // ---------- the panel: my party, and who is on this map ----------
  // the party and the trades are two panels (Ahn 1/1/2027: tách giao dịch riêng ra với tổ đội): O and J
  function open(tr) {
    const m = document.getElementById('cult'); m.textContent = ''; m.hidden = false; el('h3', tr ? 'Giao dịch' : 'Tổ đội', m); const R = () => { const r = el('div', '', m); r.className = 'row2'; return r; };
    if (!me) el('p', tr ? 'Phải đăng nhập Google mới giao dịch được.' : 'Phải đăng nhập Google mới lập tổ đội được.', m);
    else if (tr) { el('p', 'Chọn người cùng map để giao dịch. Đưa được mọi thứ trong túi: vật phẩm, vũ khí, y phục, bạc, linh thạch, đồ săn.', m); el('h4', 'Người cùng map', m); const u = el('ul', '', m), L = [...Cloud.others]; if (!L.length) el('li', 'Chưa thấy ai. Hai người phải đứng cùng một map.', u);
      for (const [uid, o] of L) { const n = short(o.d.n), li = el('li', '', u); el('span', `${n} · ${rname(+o.d.r || 0, +o.d.s || 0)}`, li).style.flex = 1; el('button', 'Giao dịch', li, () => { m.hidden = true; propose(uid, n); }); } }
    else {
      if (party) { el('h4', `Tổ đội (${Object.keys(party.m).length}/5)`, m); const u = el('ul', '', m); for (const o of Object.values(party.m)) el('li', `${short(o.n)} · ${rname(+o.r || 0, +o.s || 0)}`, u); el('button', 'Rời tổ đội', R(), () => { leave(); open(); }); }
      el('h4', 'Người cùng map', m); const u = el('ul', '', m), L = [...Cloud.others]; if (!L.length) el('li', 'Chưa thấy ai. Hai người phải đứng cùng một map.', u);
      for (const [uid, o] of L) { const n = short(o.d.n), li = el('li', '', u); el('span', `${n} · ${rname(+o.d.r || 0, +o.d.s || 0)}`, li).style.flex = 1; if (!(party && party.m[uid])) el('button', 'Mời tổ đội', li, () => { m.hidden = true; invite(uid, n); }); }
    }
    el('button', 'Đóng', R(), () => { m.hidden = true; });
  }
  return { init(x) { X = x; }, step, hit, share, mates: w => share(w) ? mates() : 1, open, tradeOpen: () => open(1), bag, wep: coWep, robe: coRobe, worn, get me() { return me; }, get mine() { return mine; }, get party() { return party; }, get trade() { return trade; }, get st() { return st; } };
})();
