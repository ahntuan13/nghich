// What falls, by Ahn's sheet "phân bổ" (31/12): the colour of every weapon and robe, how often each colour falls from whom, and what a party adds.
// Every number to tune is in this file. The same numbers are written in the sheet's own columns "Phẩm chất" and "Tỷ lệ rơi mẫu".
'use strict';
const QUAL = [['thường', 'trắng', '#f4f4f0'], ['tốt', 'xanh lá', '#6ade7a'], ['siêu tốt', 'xanh dương', '#6ab0ff'], ['hiếm', 'tím', '#c48aff'], ['siêu hiếm', 'vàng', '#ffd040']];
// the colour of each step of GEAR14: chapters I and II run through all five; from Nguyên Anh on there is only tím and vàng (Ahn 31/12), vàng for the step of its realms with the most gifts (the sheet's "Số tính năng")
const GEAR_Q = [0, 1, 2, 3, 0, 1, 2, 3, 3, 4, 3, 3, 4, 3, 4];
const GEAR_CHAP = GEAR14.map(({ at }) => at[0] <= 2 ? 1 : at[0] <= 4 ? 2 : at[0] === 5 ? 3 : 4), GEAR_LV = GEAR14.map(({ at }) => heroLvOf(...at));
const ROBE_Q = { 13: 1, 17: 1, 14: 2, 18: 2, 15: 3, 19: 3, 16: 3, 20: 3 }; GEAR14.forEach((G, i) => { ROBE_Q[G.out] = GEAR_Q[i]; }); for (const i of [0, 1]) { const { out, at } = GEAR14[i]; OUTFITS[out][2] = 'drop'; DROP_NEED[out] = at; } /* the first two robes fall from beasts as well now; whoever had them keeps them (S.gv in index.html) */ // the bosses' older robes by the realm they ask for
const wepQ = k => GEAR_WEP[k] ? GEAR_Q[GEAR_WEP[k].i] : /luc$|cuong$/.test(k) ? 1 : /lam$|dong$/.test(k) ? 2 : /tim$|thiet$/.test(k) ? 3 : Object.values(SECTS).some(s => s.wep === k) ? 4 : 0; // a sect's three shop weapons were drawn green, blue, purple; its treasure is gold
const qName = (q, n) => `<span style="color:${QUAL[q][2]}">${n}</span>`;

const byLv = (lo, hi, lv) => lo + (hi - lo) * Math.max(0, Math.min(1, (lv - 1) / 21)); // "theo cấp map": the low end at level 1, the high end at 22
const PURSE = [.18, .25], HERB = [.16, .20], MOB_Q = [.08, .055, .045]; /* half of what it was: a ground gave all its common gear in 15 to 45 kills */ // a common beast: bạc with linh thạch; a herb; a white, green, blue piece
const KING_CH = [.25, .35], ELITE_Q = [[.03, .07], [.06, .10]], KIEP_CH = .12; // a king: trung phẩm, and a purple piece; an elite: gold, then purple; an elite's tribulation treasures
const GOLD_SURE = 15; // the fifteenth elite in a row without gold leaves it for certain, so a long dry run ends
// a party on a shared ground: all its tu vi, and all its rolls for treasure, against one player's; the sheet's own ranges, by members 1..5
const PT_XP = [0, 1, 1.3, 1.4, 1.6, 1.75], PT_DROP = [0, 1, 1.35, 1.55, 1.75, 2.1];

// the piece of colour q for a beast of level L in chapter ch: the highest one its hunters can soon wear, or null; two a level apart share (u: 0..1)
const gearPick = (ch, L, q, u = 0) => { const P = GEAR_Q.map((g, i) => i).filter(i => GEAR_Q[i] === q && GEAR_CHAP[i] === ch && GEAR_LV[i] <= L), top = Math.max(...P.map(i => GEAR_LV[i])), N = P.filter(i => GEAR_LV[i] >= top - 1); return N.length ? N[u * N.length | 0] : null; };
// rank 0 common, 1 king, 2 elite. A place in GEAR14, or -1. dry: elites since the last gold
function gearRoll(ch, rank, L, r, dry = 0) {
  if (!rank) { for (let q = 0; q < 3; q++) { if (r < MOB_Q[q]) { const i = gearPick(ch, L + 1, q); return i === null ? -1 : i; } r -= MOB_Q[q]; } return -1; }
  const best = q => { for (; q >= 0; q--) { const i = gearPick(ch, L + 2, q, r * 1e4 % 1); if (i !== null) return i; } return -1; }; // a low map's king has no purple of its own: the best its map can give
  if (rank === 1) return r < byLv(...KING_CH, L) ? best(3) : -1;
  const gold = byLv(...ELITE_Q[0], L), top = best(4); if (r < gold || (dry >= GOLD_SURE - 1 && GEAR_Q[top] === 4)) return top; // no sure gold where the map has none to give
  return r < gold + byLv(...ELITE_Q[1], L) ? best(3) : -1;
}
// herbs instead of odds and ends: whatever herbs a beast had, all together, now fall as often as its map's level says; one with none gets its level's
const HERBS = ['linhchi', 'thanhdiep', 'huyetsam', 'tuyetnam'];
function herbRow(row, lv) {
  let H = row.filter(([it]) => HERBS.includes(it)); if (!H.length) H = lv < 8 ? [['linhchi', 2], ['thanhdiep', 1]] : [['thanhdiep', 1], ['huyetsam', 1]];
  const sum = H.reduce((a, h) => a + h[1], 0), ch = byLv(...HERB, lv); return [...row.filter(([it]) => !HERBS.includes(it)), ...H.map(([it, c]) => [it, Math.round(c / sum * ch * 1000) / 1000])];
}
// everything for the tribulation: every king may leave one, every elite and hunt boss oftener
function kiepRow(row, elite, lv) {
  const T = [['danloi', elite ? KIEP_CH : .1], elite ? [lv < 11 ? 'tiloi1' : lv < 16 ? 'tiloi2' : 'tiloi3', KIEP_CH] : ['bothien', .1]], out = row.map(r => r.slice());
  for (const [it, ch] of T) { const h = out.find(o => o[0] === it); if (h) h[1] = Math.max(h[1], ch); else out.push([it, ch]); } return out;
}
// where a piece falls, for the codex
const gearFrom = i => { const q = GEAR_Q[i], c = `chương ${['', 'I', 'II', 'III', 'IV'][GEAR_CHAP[i]]}`, pc = a => a.map(x => String(Math.round(x * 1000) / 10).replace('.', ',')).join('–') + '%';
  return q < 3 ? `quái thường ${c} từ cấp ${Math.max(1, GEAR_LV[i] - 1)} (${pc([MOB_Q[q]])})` : q === 3 ? `Quái Vương ${c} từ cấp ${GEAR_LV[i] - 2} (${pc(KING_CH)}), Tinh Anh và boss SĂN (${pc(ELITE_Q[1])})` : `Tinh Anh, boss SĂN và boss theo giờ ${c} từ cấp ${GEAR_LV[i] - 2} (${pc(ELITE_Q[0])}, con thứ ${GOLD_SURE} chắc ra)`; };

{ const n = [0, 0, 0, 0, 0], N = 20000; for (let k = 0; k < N; k++) { const i = gearRoll(2, 0, 18, (k + .5) / N); if (i >= 0) n[GEAR_Q[i]]++; }
  console.assert(MOB_Q.every((p, q) => Math.abs(n[q] / N - p) < .001) && !n[3] && !n[4], 'common drops', n);
  for (const ch of [1, 2]) console.assert(new Set(GEAR_Q.filter((q, i) => GEAR_CHAP[i] === ch)).size === 5, 'every colour in chapter', ch);
  console.assert(gearRoll(1, 0, 1, 0) === 0 && gearRoll(1, 0, 1, .2) === -1 && gearRoll(1, 1, 14, 0) === 3 && gearRoll(1, 2, 13, 0) === 14 && gearRoll(2, 1, 16, 0) === 6 && gearRoll(2, 2, 20, .99, GOLD_SURE - 1) === 9 && gearRoll(2, 2, 17, .99, 40) === -1 && gearRoll(2, 1, 16, .5) === -1 && gearRoll(1, 1, 2, 0) === 0, 'gear roll');
  console.assert(Math.abs(herbRow([['yeudan1', .2], ['linhchi', .3], ['thanhdiep', .24]], 1).reduce((a, h) => a + h[1], 0) - .36) < .002, 'herbs'); }

// ---------- the recall (Ahn 31/12): once for every character, what was picked up under the old odds goes back: the sheet's robes, Ngũ Hành Châu, bí tịch, Tị Lôi Châu, Dẫn Lôi Trâm.
// Kept: weapons, what was won in the sects' arena (S.bitich, S.vd), money, herbs, pills. Nothing is destroyed: it lies in S.thuhoi, to be given back by hand if need be ----------
const RECALL_AT = Date.UTC(2026, 11, 31, 12); // robes that fell on a shared ground before this are no longer read from the server's book (coItem)
const RECALL_IT = /^(chau_|tiloi|danloi$)/;
function recall(S) {
  if (S.thuhoi) return 0; const R = new Set(GEAR14.map(G => G.out)), out = { robes: (S.robes || []).filter(i => R.has(i)), items: {}, bt: S.bt || {}, bton: S.bton || [], btold: S.btold || [], set: S.kiepSet || [] };
  for (const k in S.items) if (RECALL_IT.test(k) && S.items[k] > 0) { out.items[k] = S.items[k]; delete S.items[k]; }
  S.robes = (S.robes || []).filter(i => !R.has(i)); S.kiepSet = out.set.filter(k => S.items[k] > 0); S.bt = {}; S.bton = []; S.btold = []; S.thuhoi = out;
  return out.robes.length + Object.keys(out.items).length + Object.keys(out.bt).length;
}
{ const s = { weps: ['g_sat'], robes: [13, GEAR14[1].out], items: { chau_moc: 1, tiloi2: 1, linhchi: 3, bothien: 1 }, bt: { bt1: 2 }, bton: ['bt1'], kiepSet: ['tiloi2', 'huyenvu1'], bitich: { tulong: 1 } }; s.items.huyenvu1 = 1;
  console.assert(recall(s) === 4 && s.robes.join() === '13' && s.weps.length === 1 && s.bitich.tulong && Object.keys(s.items).join() === 'linhchi,bothien,huyenvu1' && !s.bton.length && s.kiepSet.join() === 'huyenvu1' && s.thuhoi.bt.bt1 === 2 && recall(s) === 0, 'recall'); }
