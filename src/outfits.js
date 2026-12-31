// Outfits: one more opens with each step up the realms. Each keeps to black, white and jade green, with gold or silver
// only in the higher ones, so a robe tells how far its wearer has come. [name, look, realm that opens it [r, s], line]
const INK5 = R5('#06080a', '#0e1216', '#181e24', '#242c34', '#36404a'), INKL = R5('#0a0a0e', '#14141a', '#1e1e26', '#2a2a34');
const WHITE3 = R5('#9a9ca4', '#d6d8de', '#f6f6f8'), WHITE5 = R5('#8a8e96', '#b4b8c0', '#d6dae0', '#eef0f4', '#ffffff');
const JADE3 = R5('#1e6a4a', '#34946a', '#5cc08c'), JADE4 = R5('#0c3a28', '#16583c', '#24805a', '#44b07e');
const GOLD3 = R5('#5a4210', '#8a6a1c', '#c09a34'), GOLD4 = R5('#5a4210', '#8a6a1c', '#c09a34', '#f0cc60');
Object.assign(LOOK, {
  // the starter: undyed hemp, no colour, no trim of another colour, nothing worn on it
  // the starter, after Ahn's 'Từ Phàm Nhân' picture: a pale grey-blue Taoist robe, a black sash, black bracers, trousers and boots
  y1: { robe: R5('#4e5868', '#6e7888', '#909aaa', '#b4bcc8', '#d8dee6'), inner: R5('#a8aeb8', '#d0d4dc', '#f2f4f6'), trim: R5('#16181c', '#22252a', '#30343a', '#40454c'), sash: R5('#101114', '#1c1e22', '#2c2f34'), lower: R5('#16181c', '#22252a', '#30343a', '#40454c'), collar: '#2a2d33', tassel: '#2a2d33' },
  // Ahn's outfit sheets (26/12, trang_phuc.7z), each kept to its colours and marks: emb = cloud embroidery at the hem, armor = plates on the shoulders, cap = the crown or pin
  o5: { robe: INK5, inner: R5('#1a1a20', '#26262e', '#34343e'), trim: R5('#040406', '#0a0a0e', '#14141a', '#202028'), sash: R5('#5a0c0c', '#901818', '#c42a2a'), lower: INKL, collar: '#26262e', tassel: '#c42a2a' },
  o9: { robe: R5('#0e2a1e', '#16402c', '#205a3e', '#2c7452', '#3c9068'), inner: R5('#8a988a', '#c0ccc0', '#eef4ee'), trim: R5('#06140e', '#0c2018', '#143022', '#1e4230'), sash: R5('#06140e', '#0c2018', '#143022'), lower: R5('#06140e', '#0c2018', '#143022', '#1e4230'), collar: '#eef4ee', tassel: '#2c7452', emb: '#62b884' },
  o12: { robe: R5('#1e2a12', '#2e3e1c', '#405428', '#566c36', '#708a48'), inner: R5('#a8a48a', '#d4d0b8', '#f6f2e2'), trim: R5('#080a06', '#10140c', '#1a2012', '#262e1a'), sash: R5('#2a1a3a', '#3e2858', '#563a78'), lower: R5('#080a06', '#10140c', '#1a2012', '#262e1a'), collar: '#f6f2e2', tassel: '#563a78', emb: '#c8a848' },
  o1: { robe: WHITE5, inner: WHITE3, trim: R5('#8a8e96', '#b4b8c0', '#d6dae0', '#f0f2f4'), sash: R5('#7a7e88', '#a8acb6', '#d0d4dc'), lower: R5('#9a9ea8', '#c4c8d0', '#e2e6ec', '#f6f8fa'), collar: '#d0d4dc', tassel: '#a8acb6', emb: '#9aa0ac', cap: 'ngan' },
  o0: { robe: R5('#2a1a3e', '#3e2858', '#563a78', '#7050a0', '#9070c0'), inner: WHITE3, trim: R5('#5a5a78', '#8a8aa8', '#c0c0d8', '#eeeef8'), sash: R5('#1a1028', '#2a1a3e', '#3e2858'), lower: R5('#1a1028', '#2a1a3e', '#3e2858', '#563a78'), collar: '#eeeef8', tassel: '#c83a3a', emb: '#d0c8f0' },
  o4: { robe: WHITE5, inner: R5('#8aa0c0', '#b4c6e0', '#e2ecf8'), trim: R5('#6a7890', '#94a2b8', '#c4cedc', '#eef2f8'), sash: R5('#3a4a6a', '#5a6a8e', '#8a9ab8'), lower: R5('#9aa6b8', '#c0cad8', '#e0e6ee', '#f6f8fa'), collar: '#8a9ab8', tassel: '#5a6a8e', emb: '#8a9ab8', cap: 'kim' },
  o14: { robe: R5('#0a3a3a', '#14564e', '#1e7266', '#2c9080', '#46b09c'), inner: R5('#b8a888', '#e0d4b8', '#faf2e0'), trim: R5('#6a3a10', '#a05a1a', '#d08a2a', '#f0b850'), sash: R5('#8a3a10', '#c05a1a', '#e8802a'), lower: R5('#0a3a3a', '#14564e', '#1e7266', '#2c9080'), collar: '#f0b850', tassel: '#e8802a', emb: '#f0c860' },
  o15: { robe: R5('#06060a', '#0e0e14', '#18181f', '#24242e', '#34343f'), inner: R5('#5a5a64', '#8a8a94', '#b8b8c2'), trim: R5('#4a4a56', '#7a7a88', '#a8a8b6', '#d4d4de'), sash: R5('#5a5a66', '#8a8a96', '#b8b8c4'), lower: INKL, collar: '#7a1a1a', tassel: '#7a1a1a', emb: '#8a8a9c', armor: R5('#3a3a46', '#6a6a78', '#9a9aaa', '#d0d0dc') },
  o11: { robe: R5('#9ab0d0', '#bccbe4', '#d8e2f2', '#eef2fa', '#ffffff'), inner: WHITE3, trim: R5('#6a88b8', '#8aa6d0', '#b0c6e6', '#d8e6f6'), sash: R5('#4a6aa0', '#6a8ac0', '#9ab4e0'), lower: R5('#9ab0d0', '#bccbe4', '#d8e2f2', '#eef2fa'), collar: '#ffffff', tassel: '#6ab0e8', emb: '#ffffff', cap: 'ngoc' },
  o10: { robe: WHITE5, inner: R5('#8a7040', '#d8c088', '#fff0c8'), trim: GOLD4, sash: GOLD3, lower: R5('#9a9ea8', '#c4c8d0', '#e2e6ec', '#f6f8fa'), collar: '#f0cc60', tassel: '#c09a34', emb: '#e0b840', armor: R5('#6a4a0c', '#a07818', '#d8a830', '#fff0a0'), cap: 'kim' },
  o3: { robe: WHITE5, inner: R5('#1a1a22', '#2a2a34', '#3a3a46'), trim: R5('#14141a', '#24242c', '#3a3a46', '#5a5a68'), sash: R5('#3a3a46', '#6a6a78', '#9a9aaa'), lower: R5('#14141a', '#24242c', '#3a3a46', '#5a5a68'), collar: '#9a9aaa', tassel: '#5ad0a0', emb: '#b8bcc8', armor: R5('#4a4e5a', '#7a808e', '#b0b6c2', '#eef2f8'), cap: 'ngan' },
  o2: { robe: R5('#0a1410', '#14261c', '#1e3a2a', '#2a503a', '#3a6a4c'), inner: R5('#142a1e', '#1e3a2a', '#2a503a'), trim: GOLD4, sash: GOLD3, lower: INKL, collar: '#c09a34', tassel: '#8a1a1a', emb: '#c09a34', cap: 'kim' },
  o6: { robe: R5('#8a86b8', '#aaa6d4', '#c8c4ea', '#e2e0f6', '#f8f6ff'), inner: WHITE3, trim: R5('#5a5690', '#7a76b0', '#a09cd0', '#c8c4ea'), sash: GOLD3, lower: R5('#8a86b8', '#aaa6d4', '#c8c4ea', '#e2e0f6'), collar: '#ffffff', tassel: '#c83a5a', emb: '#ffffff' },
  o7: { robe: INK5, inner: R5('#6a0c0c', '#a01818', '#d03030'), trim: R5('#7a1010', '#b02020', '#d8a030', '#f6d060'), sash: R5('#6a0c0c', '#a01818', '#d03030'), lower: INKL, collar: '#d8a030', tassel: '#d03030', emb: '#d8a030', armor: R5('#5a0c0c', '#901818', '#c8902a', '#f6d060') },
  o8: { robe: WHITE5, inner: INKL, trim: R5('#050507', '#0c0c10', '#16161c', '#262630'), sash: R5('#6a0c0c', '#a01818', '#d03030'), lower: INKL, collar: '#16161c', tassel: '#d03030', emb: '#d8a830', armor: R5('#6a4a0c', '#a07818', '#d8a830', '#fff0a0') },
});
// [name, look, how it opens: a realm [r, s] or 'drop' (a boss drops it), line]. Ahn: the robe changes as you rise; the spare sheets drop from the bosses, chapter by chapter
const OUTFITS = [
  ['Hắc Y Lãng Khách', 'hero', [0, 0], 'Áo đen viền lục của kẻ lãng du.'],
  ['Thanh Lam Đạo Y', 'y1', [0, 0], 'Đạo y xanh lam nhạt, đai đen, ống tay bó, áo của phàm nhân mới tập tu.'],
  ['Hắc Võ Phục', 'o5', [1, 0], 'Áo võ đen gọn, đai đỏ: vừa dẫn khí nhập thể đã muốn ra tay.'],
  ['Trúc Thanh Bào', 'o9', [1, 4], 'Bào lục thẫm thêu trúc, lót trắng.'],
  ['Lục Vân Bào', 'o12', [1, 9], 'Lục rêu thêu vân vàng, đai tím.'],
  ['Bạch Ngân Bào', 'o1', [2, 0], 'Trắng toát thêu vân bạc, quan bạc trên búi tóc: người đã Trúc Cơ.'],
  ['Tử Vân Bào', 'o0', [2, 2], 'Tím thẫm viền bạc, thêu vân trắng.'],
  ['Huyền Bạch Thiên Y', 'o4', [3, 0], 'Trắng lót xanh trời, đai lam, mão vàng: người đã kết kim đan.'],
  ['Bích Thủy Y', 'o14', [3, 2], 'Xanh ngọc bích, đai cam, viền vàng.'],
  ['Hắc Ngân Bào', 'o15', [4, 0], 'Đen tuyền viền bạc, giáp vai bạc: bậc Nguyên Anh.'],
  ['Băng Tuyết Tiên Y', 'o11', [5, 0], 'Trắng ánh lam như tuyết, trâm ngọc: bậc Hóa Thần.'],
  ['Kim Bạch Chiến Bào', 'o10', [6, 0], 'Trắng viền vàng, giáp vai vàng, mão vàng: bậc Anh Biến.'],
  ['Ngân Giáp Bạch Bào', 'o3', [7, 0], 'Trắng lót đen, giáp vai bạc: bậc Vấn Đỉnh.'],
  ['Tử Lan Y', 'o6', 'drop', 'Lam tím nhạt, đai vàng. Rơi từ boss chương đầu.'],
  ['Lục Kim Bào', 'o2', 'drop', 'Lục đen viền vàng, mão vàng. Rơi từ boss chương giữa.'],
  ['Kim Giáp Hắc Bạch Bào', 'o8', 'drop', 'Trắng viền đen, giáp vàng, đai đỏ. Rơi từ boss chương sau.'],
  ['Xích Long Hắc Bào', 'o7', 'drop', 'Đen thêu rồng đỏ vàng, giáp vai đỏ. Rơi từ các boss săn cao cấp.'],
];
const ROBE_DROP = { robe_tulan: 13, robe_lukim: 14, robe_kimgiap: 15, robe_xichlong: 16 }; // drop item → outfit index
// what each outfit gives (Ahn 26/12): [khí huyết %, element it resists, share of that element's blows taken off]; index as OUTFITS
const OUT_ST = [[0], [0], [.04], [.06, 'moc', .1], [.08, 'tho', .1], [.1, 'kim', .15], [.12, 'thuy', .15], [.15, 'kim', .2], [.17, 'thuy', .2], [.2, 'tho', .25], [.23, 'thuy', .25], [.26, 'kim', .3], [.3, 'kim', .3],
  // the bosses' robes: a gift or two more for each step of realm, since a robe's colour is the number of its gifts (loot.js)
  [.08, 'hoa', .15, { mpr: .1 }], [.12, 'moc', .2, { def: .05, mpr: .15 }], [.15, 'kim', .2, { def: .08, reflect: .08, mpr: .15 }], [.18, 'hoa', .25, { def: .1, reflect: .1, mpr: .2 }],
  [.08, 'thuy', .15, { dodge: .04 }], [.12, 'kim', .2, { dodge: .06, def: .05 }], [.15, 'hoa', .2, { dodge: .08, def: .06, mp: .05 }], [.18, 'tho', .25, { dodge: .08, def: .1, mp: .08 }]];
const DROP_NEED = { 13: [1, 4], 14: [2, 0], 15: [2, 2], 16: [3, 0], 17: [1, 4], 18: [2, 0], 19: [2, 2], 20: [3, 0] }; // a dropped robe can be worn only from this realm (Ahn: không đủ bậc không mặc được)
const outfitWear = (i, r, s) => { const q = DROP_NEED[i]; return outfitOpen(i, r, s) && (!q || r > q[0] || (r === q[0] && s >= q[1])); };

const outfitOpen = (i, r, s) => { const q = OUTFITS[i][2]; if (typeof q === 'string' && q.startsWith('sect:')) return !!(typeof S !== 'undefined' && S && S.sect === q.slice(5)); if (q !== 'drop' && i > 1 && typeof S !== 'undefined' && S && !S.sect) return false; /* realm robes only once in a sect */ if (q === 'drop') return !!(typeof S !== 'undefined' && S && S.robes && S.robes.includes(i)); return r > q[0] || (r === q[0] && s >= q[1]); };
console.assert(OUTFITS.every(o => LOOK[o[1]]) && outfitOpen(0, 0, 0) && !outfitOpen(2, 0, 9) && outfitOpen(3, 1, 9) && Object.values(ROBE_DROP).every(i => OUTFITS[i][2] === 'drop'), 'outfits');
// Hằng Hà robes by rank, as in the novel: grey, black, white, red, purple. A disciple wears the robe of the rank, and only that
const HN_ROBES = [
  { robe: R5('#4a4c50', '#64666c', '#7e8086', '#9a9ca2', '#b8bac0'), trim: R5('#2a2c30', '#3a3c42', '#4a4c52', '#5a5c62'), lower: R5('#2a2c30', '#3a3c42', '#4a4c52', '#5a5c62'), collar: '#9a9ca2', tassel: '#64666c' },
  { robe: INK5, trim: R5('#3a3c42', '#5a5e66', '#8a8e96', '#b4b8c0'), lower: INKL, collar: '#b4b8c0', tassel: '#8a8e96' },
  { robe: WHITE5, trim: R5('#4a4c52', '#6a6e76', '#8a8e96', '#aab0b8'), lower: R5('#9aa0a8', '#b8bec6', '#d6dae0', '#eef0f4'), collar: '#6a6e76', tassel: '#2a7a58' },
  { robe: R5('#4a0a0e', '#6e1418', '#962024', '#be3434', '#e05a52'), trim: GOLD4, lower: R5('#2a0608', '#3e0c0e', '#541416', '#6a1c1e'), collar: '#e0b840', tassel: '#f0cc60' },
  { robe: R5('#24103a', '#361a54', '#4c2672', '#663a94', '#8a5cb8'), trim: GOLD4, lower: R5('#140820', '#1e0e2e', '#2a1640', '#381e54'), collar: '#f0cc60', tassel: '#e0b840' },
];
const HN_ROBE = i => ({ ...HN_ROBES[Math.min(i, 4)], inner: WHITE3, sash: GOLD3 });
console.assert(HN_ROBES.length === 5 && HN_ROBE(9).robe, 'hn robes');
// the black, white, red and purple robes are no longer worn by rank (Ahn 26/12): bosses drop them, each resisting an element
Object.assign(LOOK, { rb1: HN_ROBE(1), rb2: HN_ROBE(2), rb3: HN_ROBE(3), rb4: HN_ROBE(4) });
OUTFITS.push(['Hắc Bào', 'rb1', 'drop', 'Áo đen trơn.'], ['Bạch Bào', 'rb2', 'drop', 'Áo trắng trơn.'], ['Xích Bào', 'rb3', 'drop', 'Áo đỏ viền vàng.'], ['Tử Bào', 'rb4', 'drop', 'Áo tím viền vàng.']);
Object.assign(ROBE_DROP, { robe_hac: 17, robe_bach: 18, robe_xich: 19, robe_tu: 20 });
// each sect's uniform, put on when one joins (Ahn 26/12: lên phái mới thay đồ, mỗi phái một màu áo): the colours of its disciples
{ const uf = (k, src) => { let v; Object.defineProperty(LOOK, k, { configurable: true, enumerable: true, get: () => v || (v = (L => ({ robe: L.robe, inner: L.inner, trim: L.trim, sash: L.sash, lower: L.lower || L.robe, collar: L.collar, tassel: L.tassel }))(src())) }); }; // the disciples' looks load later (ambient.js)
  uf('uf_hangnhac', () => HN_ROBE(0)); uf('uf_huyendao', () => LOOK.hd1); uf('uf_thiam', () => LOOK.ta1);
  OUTFITS.push(['Đạo bào Hằng Hà', 'uf_hangnhac', 'sect:hangnhac', 'Áo đệ tử Hằng Hà Phái.'], ['Đạo bào Huyệt Phù', 'uf_huyendao', 'sect:huyendao', 'Áo đệ tử Huyệt Phù Phái: tím viền vàng.'], ['Đạo bào Âm Phiến', 'uf_thiam', 'sect:thiam', 'Áo đệ tử Âm Phiến Phái: lục thẫm viền ngọc.']);
  OUT_ST.push([.03], [.03], [.03]); }
const SECT_UF = { hangnhac: 21, huyendao: 22, thiam: 23 };

console.assert(OUT_ST.length === OUTFITS.length, 'outfit stats');
