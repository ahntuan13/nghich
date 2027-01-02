// What falls, by Ahn's sheet "phân bổ" (31/12): the colour of every weapon and robe, how often each colour falls from whom, and what a party adds.
// Every number to tune is in this file. The same numbers are written in the sheet's own columns "Phẩm chất" and "Tỷ lệ rơi mẫu".
'use strict';
const QUAL = [['thường', 'trắng', '#f4f4f0'], ['tốt', 'xanh lá', '#6ade7a'], ['siêu tốt', 'xanh dương', '#6ab0ff'], ['hiếm', 'tím', '#c48aff'], ['siêu hiếm', 'vàng', '#ffd040'], ['cực phẩm', 'đỏ', '#ff4a4a']];
// the colour of a piece is the number of its gifts and nothing else (Ahn 31/12): 1 trắng, 2 xanh lá, 3 xanh dương, 4 tím, 5 vàng, 6 and more đỏ (Ahn 1/1/2027). Khí huyết, sát thương and tốc đánh are plain numbers every piece has, not gifts.
// The gifts themselves are in gear.js and outfits.js, as many as the sheet's "Số tính năng"; so from Nguyên Anh on there is only tím and vàng, as he asked
const byN = n => Math.max(0, Math.min(5, n - 1)), robeN = st => (st[1] ? 1 : 0) + Object.keys(st[3] || {}).length, wepN = g => Object.keys(g).filter(k => k !== 'mul' && k !== 'spd').length;
const GEAR_Q = GEAR14.map(G => byN(wepN(GEAR_WEP[G.wep].g)));
const GEAR_CHAP = GEAR14.map(({ at }) => at[0] <= 2 ? 1 : at[0] <= 4 ? 2 : at[0] === 5 ? 3 : 4), GEAR_LV = GEAR14.map(({ at }) => heroLvOf(...at));
const ROBE_Q = OUT_ST.map(st => byN(robeN(st))); for (const i of [0, 1]) { const { out, at } = GEAR14[i]; OUTFITS[out][2] = 'drop'; DROP_NEED[out] = at; } /* the first two robes fall from beasts as well now; whoever had them keeps them (S.gv in index.html) */
// the three sect weapons won from the Phó chưởng môn: two gifts of their own besides +30% on the element one overcomes and their skill from the Chưởng môn's book, so four: purple, like the best of chapter I (Ahn 31/12: they were gold with almost nothing)
const SECT_W = { tulong: { g: { pen: .08, boss: .1 } }, phuto: { g: { slow: 1.2, mp: .003 } }, amthi: { g: { leech: .004, beast: .1 } } }, sectN = k => 2 + wepN(SECT_W[k].g);
const wepQ = k => GEAR_WEP[k] ? byN(wepN(GEAR_WEP[k].g)) : SECT_W[k] ? byN(sectN(k)) : 0; // a sect's shop weapons have strength but no gift
console.assert(Object.values(SECTS).every(s => SECT_W[s.wep]) && ['tulong', 'phuto', 'amthi'].every(k => wepQ(k) === 3), 'sect weapons');
const qText = (q, n) => `Phẩm chất ${QUAL[q][0]}, màu ${QUAL[q][1]}${n ? ` (${n} tính năng)` : ''}`;
const qName = (q, n) => `<span style="color:${QUAL[q][2]}">${n}</span>`;

const byLv = (lo, hi, lv) => lo + (hi - lo) * Math.max(0, Math.min(1, (lv - 1) / 21)); // "theo cấp map": the low end at level 1, the high end at 22
const PURSE = [.18, .25], HERB = [.16, .20], MOB_Q = [.04, .02, .008]; /* cut twice on 31/12 (Ahn: rớt dễ quá), the better the colour the more */ // a common beast: bạc with linh thạch; a herb; a white, green, blue piece
const KING_CH = [.15, .21], KING_GOLD = [.006, .012], ELITE_Q = [[.02, .045], [.035, .06]], KIEP_CH = .12; /* purple and up cut by about 40% on 2/1/2027 (Ahn: vẫn còn nhanh lắm) */ // a king: trung phẩm, and a purple piece, gold seldom (Ahn 31/12: vàng chỉ Vương, Tinh Anh, tỉ lệ thấp); an elite: gold, then purple; an elite's tribulation treasures
const GOLD_SURE = 25; // the twenty-fifth elite in a row without gold leaves it for certain, so a long dry run ends
// a party on a shared ground: all its tu vi, and all its rolls for treasure, against one player's; the sheet's own ranges, by members 1..5
const PT_XP = [0, 1, 1.3, 1.4, 1.6, 1.75], PT_DROP = [0, 1, 1.35, 1.55, 1.75, 2.1];

// the piece of colour q for a beast of level L in chapter ch: the highest one its hunters can soon wear, or null; two a level apart share (u: 0..1)
const gearPick = (ch, L, q, u = 0) => { const P = GEAR_Q.map((g, i) => i).filter(i => (GEAR_Q[i] === q || (q === 4 && GEAR_Q[i] === 5)) /* red falls where gold does */ && GEAR_CHAP[i] === ch && GEAR_LV[i] <= L), top = Math.max(...P.map(i => GEAR_LV[i])), N = P.filter(i => GEAR_LV[i] >= top - 1); return N.length ? N[u * N.length | 0] : null; };
// rank 0 common, 1 king, 2 elite. A place in GEAR14, or -1. dry: elites since the last gold
function gearRoll(ch, rank, L, r, dry = 0) {
  if (!rank) { for (let q = 0; q < 3; q++) { if (r < MOB_Q[q]) { const i = gearPick(ch, L + 1, q); return i === null ? -1 : i; } r -= MOB_Q[q]; } return -1; }
  const best = q => { for (; q >= 0; q--) { const i = gearPick(ch, L + 2, q, r * 1e4 % 1); if (i !== null) return i; } return -1; }; // a low map's king has no purple of its own: the best its map can give
  if (rank === 1) { const g = byLv(...KING_GOLD, L), top = gearPick(ch, L + 2, 4, r * 1e4 % 1); if (r < g) return top === null ? -1 : top; r -= g; return r < byLv(...KING_CH, L) ? best(3) : -1; } // a map with no gold of its own gives nothing on that roll
  const gold = byLv(...ELITE_Q[0], L), top = best(4); if (r < gold || (dry >= GOLD_SURE - 1 && GEAR_Q[top] >= 4)) return top; // no sure gold where the map has none to give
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
  return q < 3 ? `quái thường ${c} từ cấp ${Math.max(1, GEAR_LV[i] - 1)} (${pc([MOB_Q[q]])})` : q === 3 ? `Quái Vương ${c} từ cấp ${GEAR_LV[i] - 2} (${pc(KING_CH)}), Tinh Anh và boss SĂN (${pc(ELITE_Q[1])})` : `Tinh Anh, boss SĂN và boss theo giờ ${c} từ cấp ${GEAR_LV[i] - 2} (${pc(ELITE_Q[0])}, con thứ ${GOLD_SURE} chắc ra), Quái Vương (${pc(KING_GOLD)})`; };

{ const n = [0, 0, 0, 0, 0], N = 20000; for (let k = 0; k < N; k++) { const i = gearRoll(1, 0, 13, (k + .5) / N); if (i >= 0) n[GEAR_Q[i]]++; }
  console.assert(MOB_Q.every((p, q) => Math.abs(n[q] / N - p) < .001) && !n[3] && !n[4], 'common drops', n);
  for (const ch of [1, 2]) console.assert(new Set(GEAR_Q.filter((q, i) => GEAR_CHAP[i] === ch)).size >= 3, 'colours in chapter', ch);
  console.assert(GEAR14.every((G, i) => ROBE_Q[G.out] === GEAR_Q[i] && (G.at[0] < 4 || GEAR_Q[i] >= 3)) && GEAR_Q.join() === '0,1,1,2,2,2,3,3,3,4,4,4,5,5,3' && OUT_ST.every((st, i) => i < 13 || i > 20 || ROBE_Q[i] >= 1), 'colour by gifts', GEAR_Q.join(), ROBE_Q.join());
  console.assert(gearRoll(1, 0, 1, 0) === 0 && gearRoll(1, 0, 1, .2) === -1 && gearRoll(2, 0, 18, 0) === -1 && gearRoll(1, 1, 14, .03) === 14 && gearRoll(1, 1, 14, 0) === -1 && gearRoll(2, 1, 19, 0) === 9 && gearRoll(1, 2, 13, 0) === 14 && gearRoll(2, 1, 16, .03) === 6 && gearRoll(2, 2, 20, .99, GOLD_SURE - 1) === 9 && gearRoll(2, 2, 17, .99, 40) === -1 && gearRoll(2, 1, 16, .5) === -1 && gearRoll(1, 1, 2, .03) === 0, 'gear roll');
  console.assert(Math.abs(herbRow([['yeudan1', .2], ['linhchi', .3], ['thanhdiep', .24]], 1).reduce((a, h) => a + h[1], 0) - .36) < .002, 'herbs'); }

// ---------- the recall (Ahn 31/12): once for every character, the sheet's weapons, robes and bí tịch picked up so far go back. Everything else stays: the sects' own weapons (bought, given, won in the arena)
// and the skill won there, Ngũ Hành Châu, treasures, money, herbs. Nothing is destroyed: it lies in S.thuhoi, to be given back by hand if need be ----------
const RECALL_AT = Date.UTC(2026, 11, 31, 12); // gear that fell on a shared ground before this is no longer read from the server's book (coItem)
function recall(S) { // how many went back
  if (S.thuhoi) return 0; const R = new Set(GEAR14.map(G => G.out)), out = { weps: (S.weps || []).filter(k => GEAR_WEP[k]), robes: (S.robes || []).filter(i => R.has(i)), weapon: S.weapon, robe: S.look.robe, bt: S.bt || {}, bton: S.bton || [], btold: S.btold || [] };
  S.weps = (S.weps || []).filter(k => !GEAR_WEP[k]); S.robes = (S.robes || []).filter(i => !R.has(i)); S.bt = {}; S.bton = (S.bton || []).map(k => /^bt\d/.test(k) ? null : k); S.btold = []; S.thuhoi = out;
  return out.weps.length + out.robes.length + Object.keys(out.bt).length;
}
{ const s = { weps: ['g_sat', 'tulong', 'thapluc'], weapon: 'g_sat', look: { robe: 0 }, robes: [13, GEAR14[1].out], items: { chau_moc: 1 }, bt: { bt1: 2 }, bton: ['bt1'], bitich: { tulong: 1 } };
  console.assert(recall(s) === 3 && s.robes.join() === '13' && s.weps.join() === 'tulong,thapluc' && s.bitich.tulong && s.items.chau_moc && !s.bton.some(Boolean) && s.thuhoi.bt.bt1 === 2 && s.thuhoi.weps[0] === 'g_sat' && recall(s) === 0, 'recall'); }
