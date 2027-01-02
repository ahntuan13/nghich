// Cơ duyên: now and then, while hunting, something turns up (KE-HOACH-NHIEM-VU.md, đợt 2).
// Each kind comes at most once a day. The words and drawings are this game's own; the numbers are Claude's, not yet confirmed by Ahn.
'use strict';

const CD_GAP = 6 * 60e3, CD_CHANCE = .05, CD_LIFE = 180; // between two of them (ms), the chance on a kill after that, how long one waits (s)
const CD_SIT = 120, CD_EXTRA = 2, CD_RING = 60;          // a linh nhãn: two minutes, meditation plus twice again = three times
const CD_KIND = { mat: 'Linh nhãn', thuong: 'Tu sĩ trọng thương', buon: 'Thương nhân lạ', tuong: 'Thiên tượng dị biến' };
const CD_BUNDLE = [['daihoan', 3], ['hoilinh2', 3]], CD_PRICE = 225; // half the shop's price
const CD = { set: null };

Object.assign(C3_DRAW, {
  cdEye: (o, g, x, y, t) => { c3Glow(g, x, y - 6, 56, 'rgba(110,240,220,.55)'); g.save(); g.setLineDash([9, 8]); g.lineDashOffset = -t * 14; g.lineWidth = 2; g.strokeStyle = 'rgba(160,255,235,.85)'; g.beginPath(); g.ellipse(x, y, CD_RING, CD_RING * .6, 0, 0, 7); g.stroke(); g.restore();
    g.beginPath(); g.ellipse(x, y - 4, 22, 11, 0, 0, 7); g.fillStyle = '#1f5a56'; g.fill(); c3Ink(g); g.beginPath(); g.ellipse(x, y - 4, 9 + Math.sin(t * 3) * 2, 5, 0, 0, 7); g.fillStyle = '#d8fff4'; g.fill(); c3Ink(g, 1.5); },
  cdHurt: (o, g, x, y, t) => { c3Glow(g, x, y - 16, 30, 'rgba(255,130,120,.4)'); g.save(); g.translate(x, y); g.rotate(-.22); nvMan(g, 0, 0, '#8a8272', '#5a544a', 'v5'); g.restore();
    g.beginPath(); g.ellipse(x + 13, y - 2, 9, 4, 0, 0, 7); g.fillStyle = 'rgba(150,30,30,.75)'; g.fill(); },
  cdBuon: (o, g, x, y, t) => { c3Glow(g, x, y - 24, 30, 'rgba(255,220,130,.45)'); nvMan(g, x, y, '#4a6a52', '#2e463a', 'v3', 'stand'); g.beginPath(); g.ellipse(x + 19, y - 13, 11, 13, .2, 0, 7); g.fillStyle = '#a8844a'; g.fill(); c3Ink(g); c3Box(g, x + 14, y - 29, 10, 5, '#6a4a2a'); },
});

function cdState() { const N = nvState(), D = c3Day(); if (!N.cd || N.cd.day !== D) N.cd = { day: D, used: [], last: N.cd ? N.cd.last : 0 }; return N.cd; }
const cdNote = () => `Cơ duyên: đang đi săn thỉnh thoảng sẽ gặp. Hôm nay đã gặp ${cdState().used.length}/${Object.keys(CD_KIND).length}.`;

function cdClear() {
  const T = CD.set; if (!T) return; CD.set = null;
  for (const o of T.things.slice()) nvRemove(T, o);
  T.M.mon = T.M.mon.filter(o => !T.mons.includes(o));
}
// a small panel for the two who want something
function cdAsk(title, text, buttons) {
  const m = document.getElementById('cult'); m.innerHTML = '';
  const add = (tag, t, box = m) => { const e = document.createElement(tag); if (t) e.textContent = t; box.append(e); return e; };
  add('h3', title); add('p', text); const foot = add('div'); foot.className = 'row2';
  for (const [label, ok, go] of buttons) { const b = add('button', label, foot); b.disabled = !ok; b.onclick = () => { m.hidden = true; if (go) go(); }; }
  m.hidden = false;
}
function cdStart(k) {
  const A = NV.api, M = A.W, h = A.hero, D = cdState();
  const kin = M.mon.filter(o => !o.boss && !o.duel && !o.nv); if (k === 'tuong' && !kin.length) return;
  D.used.push(k); D.last = c3Now(); A.save();
  const T = CD.set = { M, k, t: 0, things: [], mons: [], labels: [] };
  const [x, y] = c3Free(M, h.x + (Math.random() < .5 ? -110 : 110), h.y + Math.random() * 60 - 30);
  const mine = () => CD.set === T; // the panel may outlive what it was about
  if (k === 'mat') { const o = T.eye = nvAdd(T, x, y, 'cdEye', { sit: 0, left: CD_SIT, got: 0, act: () => o.sit ? null : 'F  Ngồi hấp linh khí', go: () => { A.stopAuto(); o.sit = 1; h.med = 1; h.tx = h.path = null; A.toast('Ngồi yên 2 phút: tu vi vào gấp ba. Linh khí che khí tức, yêu thú không tìm tới.'); } }, 'Linh nhãn'); }
  if (k === 'thuong') { const o = nvAdd(T, x, y, 'cdHurt', { act: () => 'F  Xem tu sĩ trọng thương', go: () => {
      const S = A.S, have = ['hoixuan', 'hoihuyet2', 'daihoan', 'hoihuyet3', 'hoihuyet4'].find(p => S.items[p] > 0), p = nvPay(.01), bac = 20 * A.heroLv(); p.tv = 0;
      cdAsk('Tu sĩ trọng thương', have ? '"Đạo hữu... cho ta xin một viên đan hồi máu."' : '"Đạo hữu... có đan hồi máu không?" Bạn không còn viên nào.', [
        ['Cho một viên', !!have, () => { if (!mine() || !(S.items[have] > 0)) return; S.items[have]--; nvGive(p, bac); nvRemove(T, o); CD.set = null; A.say('Tu sĩ', 'Đa tạ cứu mạng. Chút lễ mọn xin đạo hữu nhận cho.'); A.toast(`Nhận ${nvPayText(p, bac)}.`); A.save(); }],
        ['Để sau', true]]); } }, 'Tu sĩ trọng thương'); }
  if (k === 'buon') { const o = nvAdd(T, x, y, 'cdBuon', { act: () => 'F  Xem hàng', go: () => {
      const S = A.S;
      cdAsk('Thương nhân lạ', `"Đi đường mỏi chân, bán rẻ một gói: ${CD_BUNDLE.map(([p, n]) => `${n} ${ITEM[p][0]}`).join(' và ')}, ${CD_PRICE} bạc." Bạn đang có ${S.bac || 0} bạc.`, [
        [`Mua (${CD_PRICE} bạc)`, (S.bac || 0) >= CD_PRICE, () => { if (!mine() || (S.bac || 0) < CD_PRICE) return; S.bac -= CD_PRICE; for (const [p, n] of CD_BUNDLE) S.items[p] = (S.items[p] | 0) + n; nvRemove(T, o); CD.set = null; A.renderBag(); A.toast('Đã mua gói đan của thương nhân lạ.'); A.save(); }],
        ['Để sau', true]]); } }, 'Thương nhân lạ'); }
  if (k === 'tuong') { const base = kin[Math.random() * kin.length | 0], w = T.foe = A.BOSS_MON(['cd', base.k, `${base.n} dị biến`, base.lv, M.field, x, y, 1.7, [], 1]);
    Object.assign(w, { he: base.he, nv: 'cd' }); Object.assign(w.boss, { bite: 1.2, once: 1, back: 1e9 }); /* the game's own boss health */ M.mon.push(w); T.mons.push(w); A.fx('lightning-lightning-strike', x, y - 20); }
  A.banner('Cơ duyên: ' + CD_KIND[k], '#a8ffe8');
}

// ---------- the hooks ----------
CD.killed = w => {
  const A = NV.api, M = A.W, F = M.field && A.FIELD[M.field];
  if (!F || F.co || F.dg || F.arena || w.boss || w.duel || CD.set) return;
  const D = cdState(); if (c3Now() - D.last < CD_GAP || Math.random() >= CD_CHANCE) return;
  const left = Object.keys(CD_KIND).filter(k => !D.used.includes(k)); if (left.length) cdStart(left[Math.random() * left.length | 0]);
};
CD.own = o => !!CD.set && CD.set.M === NV.api.W && CD.set.mons.includes(o);
// any blow ends a sitting, and beasts are always about a hunting ground: while one sits at the eye they lose track of the hero
CD.shelter = () => { const T = CD.set; return !!(T && T.eye && T.eye.sit && T.M === NV.api.W && NV.api.hero.med); };
CD.step = dt => {
  const T = CD.set; if (!T) return; const A = NV.api, S = A.S, h = A.hero;
  if (T.M !== A.W) return cdClear(); // walked away from it: gone
  const o = T.eye;
  if (o && o.sit) {
    if (!h.med || Math.hypot(h.x - o.x, (h.y - o.y) / .6) > CD_RING) { o.sit = 0; A.toast('Đã đứng dậy, linh khí tạm ngưng. Ngồi lại để lấy tiếp.'); }
    else { const add = Math.max(0, Math.min(medRate(S.r, S.s) * CD_EXTRA * dt, needTv(S.r, S.s) - S.tv)); S.tv += add; o.got += add; // the other third is the ordinary meditation
      if ((o.left -= dt) <= 0) { h.med = 0; A.banner('Linh nhãn đã cạn', '#a8ffe8'); A.toast(o.got ? `Hấp linh khí xong: thêm ${Math.round(o.got * 1.5)} tu vi.` : 'Thanh tu vi đang đầy nên lần này không thêm được gì.'); cdClear(); A.save(); }
      return; } // it waits while one sits
  }
  const w = T.foe; if (w && !w.dead && (w.aggro || w.picked)) return; // nor does it leave mid-fight
  if ((T.t += dt) > CD_LIFE) { cdClear(); A.toast('Cơ duyên đã qua.'); }
};
CD.down = w => {
  const T = CD.set; if (!T || T.foe !== w) return; const A = NV.api, p = nvPay(.02), bac = 20 * A.heroLv();
  nvGive(p, bac); CD.set = null; A.banner('Dị tượng tan', '#ffd860'); A.toast(`Đoạt được cơ duyên: +${nvPayText(p, bac)}.`); A.save();
};
CD.act = () => {
  const T = CD.set, A = NV.api, w = T && T.foe; if (!w || T.M !== A.W || w.dead || w.picked || Math.hypot(w.x - A.hero.x, w.y - A.hero.y) > 80) return null;
  return { x: w.x, y: w.y - 84, t: 'F  Khiêu chiến · ' + w.n, go: () => A.pick(w) };
};
