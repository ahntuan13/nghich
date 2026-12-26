// Ambient folk: villagers, traders, travellers, disciples at drill, sword riders, hunters at grips with beasts.
// They are scenery: nothing here gives a quest. Traders say a line when the hero stands by them (F).
// act: stand | sit | med | walk (loops its points) | train (strikes in place) | fight (with a beast beside) | fly (circles)
Object.assign(LOOK, {
  chief: { g: 'nam', hair: 'white', knot: 1, pin: '#d8b860', beard: 2, robe: R5('#3a1e14', '#5a3020', '#7a4630', '#9a6044', '#ba805e'), inner: R5('#a8a492', '#d0ccb8', '#f0ecd8'), trim: R5('#4a3a1a', '#7a6030', '#a88848', '#d0b070'), sash: R5('#4a3a1a', '#7a6030', '#a88848') }, // the village head who sends the young to the sects
  v1: { g: 'nam', hair: 'black', band: '#4a4a3a', robe: R5('#2e2a22', '#4a4234', '#665c48', '#847860', '#a49880'), inner: R5('#6a6a5a', '#9a9a88', '#c8c8b4'), trim: R5('#1a1a14', '#2a2a20', '#3a3a2c', '#4e4e3c'), sash: R5('#3a2a1a', '#5a4028', '#7a5838'), lower: R5('#1a1814', '#2a2620', '#3a342c', '#4a443a') },
  v2: { g: 'nu', hair: 'black', bun: 1, long: 1, pin: '#c8a060', robe: R5('#3a4a5a', '#52667a', '#6e8498', '#90a6b8', '#b8cad8'), inner: R5('#9a9ca4', '#d6d8de', '#f6f6f8'), trim: R5('#1a2430', '#263442', '#364858', '#4a6070'), sash: R5('#1a2430', '#263442', '#364858'), lower: R5('#1a2430', '#263442', '#364858', '#4a6070'), skirt: 1 },
  v3: { g: 'nam', hair: 'grey', knot: 1, pin: '#8a7a6a', beard: 1, robe: R5('#4a3a2a', '#6a543c', '#8a7050', '#a88c68', '#c8ac88'), inner: R5('#8a8270', '#b8b09a', '#e0d8c2'), trim: R5('#2a1e14', '#3e2c1e', '#54402c', '#6c543c'), sash: R5('#2a1e14', '#3e2c1e', '#54402c'), lower: R5('#2a2218', '#3a3024', '#4c4030', '#60523e') },
  v4: { g: 'nu', hair: 'brown', long: 1, band: '#6a8a4a', robe: R5('#4a5a32', '#62764a', '#7c9262', '#9aae7e', '#bccca0'), inner: R5('#9a9ca4', '#d6d8de', '#f6f6f8'), trim: R5('#2a341a', '#3a4826', '#4c5e34', '#627646'), sash: R5('#5a3a1a', '#7a5228', '#9a6c3a'), lower: R5('#2a2a1e', '#3a3a2a', '#4c4c38', '#60604a'), skirt: 1 },
  v5: { g: 'nam', hair: 'black', knot: 1, pin: '#8a8a8a', robe: R5('#1a1e24', '#262c34', '#343c46', '#465060', '#5c6878'), inner: R5('#6a6a5a', '#9a9a88', '#c8c8b4'), trim: R5('#4a2a1a', '#6a3c26', '#8a5234', '#a86a44'), sash: R5('#4a2a1a', '#6a3c26', '#8a5234'), lower: R5('#14161a', '#1e2228', '#2a2e36', '#383e48'), strap: 1 },
  // the sect master in white and gold, and a stranger in black under a leaf hat whom nobody in the village knows
  chuongmon: { g: 'nam', hair: 'white', knot: 1, long: 2, cap: 'kim', tie: '#f4f4f6', wep: 'bichlinh', robe: R5('#9a9ea6', '#c4c8d0', '#e2e6ec', '#f4f6f8', '#ffffff'), inner: R5('#b8b4a8', '#e8e4d8', '#fffdf6'), trim: R5('#7a5a14', '#b08a24', '#e0b840', '#fff0a0'), sash: R5('#7a5a14', '#b08a24', '#e0b840'), lower: R5('#9a9ea6', '#c4c8d0', '#e2e6ec', '#f4f6f8'), collar: '#e0b840', tassel: '#6ad8a8' },
  // Huyệt Phù Phái: the master Phúc Lãng Khách in dark robes worked in silver, a jade crown and a jade sword; disciples in the sect's purple and gold
  phuclang: { g: 'nam', hair: 'black', knot: 1, long: 2, cap: 'ngoc', tie: '#c0c6d2', wep: 'bichlinh', robe: R5('#10121a', '#1a1e2c', '#262c3e', '#363e56', '#4e5872'), inner: R5('#9aa0ae', '#d4d8e2', '#f6f8fc'), trim: R5('#5a6070', '#8a90a0', '#c0c6d2', '#eef2f8'), sash: R5('#4a5060', '#8a90a0', '#c0c6d2'), lower: R5('#10121a', '#1a1e2c', '#262c3e', '#363e56'), collar: '#c0c6d2', tassel: '#5cc08c' },
  hd1: { g: 'nam', hair: 'black', knot: 1, long: 1, cap: 'khan', robe: R5('#120818', '#22102e', '#341a46', '#48265e', '#64387e'), inner: R5('#8a8494', '#c4bece', '#eeeaf4'), trim: R5('#5a4010', '#8a6a1e', '#c89a3a', '#f0c860'), sash: R5('#5a4010', '#8a6a1e', '#c89a3a'), lower: R5('#120818', '#22102e', '#341a46', '#48265e'), collar: '#c89a3a', tassel: '#c89a3a' },
  hd2: { g: 'nu', hair: 'black', bun: 1, long: 2, pin: '#c89a3a', robe: R5('#2a2036', '#42345a', '#5c4c78', '#7a6896', '#9e8cb8'), inner: R5('#8a8494', '#c4bece', '#eeeaf4'), trim: R5('#120818', '#22102e', '#48265e', '#7e4c9a'), sash: R5('#5a4010', '#8a6a1e', '#c89a3a'), lower: R5('#2a2036', '#42345a', '#5c4c78', '#7a6896'), collar: '#c89a3a', tassel: '#c89a3a' },
  ta1: { g: 'nam', hair: 'black', knot: 1, long: 1, cap: 'khan', robe: R5('#0a1210', '#121e1c', '#1c2c2a', '#283c3a', '#3a5250'), inner: R5('#8a8494', '#c4bece', '#eeeaf4'), trim: R5('#0c4e4c', '#147270', '#4ec4bc', '#9ae8e0'), sash: R5('#0c4e4c', '#147270', '#4ec4bc'), lower: R5('#0a1210', '#121e1c', '#1c2c2a', '#283c3a'), collar: '#4ec4bc', tassel: '#4ec4bc' },
  ta2: { g: 'nu', hair: 'black', bun: 1, long: 2, pin: '#4ec4bc', robe: R5('#1a2422', '#26363a', '#34484a', '#46605e', '#5e7a78'), inner: R5('#8a8494', '#c4bece', '#eeeaf4'), trim: R5('#0a1210', '#121e1c', '#283c3a', '#4ec4bc'), sash: R5('#0c4e4c', '#147270', '#4ec4bc'), lower: R5('#1a2422', '#26363a', '#34484a', '#46605e'), collar: '#4ec4bc', tassel: '#4ec4bc' },
  tsc: { g: 'nam', hair: 'black', knot: 1, long: 2, cap: 'ngan', tie: '#2a2a30', wep: 'dietthan', robe: R5('#030305', '#08080c', '#121218', '#1e1e28', '#30303e'), inner: R5('#1a1a20', '#2a2a32', '#3a3a44'), trim: R5('#3a3a44', '#5a5a66', '#8a8a96', '#b8b8c4'), sash: R5('#1a1210', '#2a1e1a', '#3a2a24'), lower: R5('#030305', '#08080c', '#121218', '#1e1e28'), collar: '#8a1c22', tassel: '#8a1c22' },
  smith: { g: 'nam', hair: 'black', band: '#8a3a1a', beard: 1, robe: R5('#2a1a12', '#3e281c', '#563a28', '#704c36', '#8c6248'), inner: R5('#5a3a2a', '#7a5040', '#9a6a58'), trim: R5('#1a1010', '#2a1a16', '#3a2620', '#4e342c'), sash: R5('#1a1010', '#2a1a16', '#3a2620'), lower: R5('#1a1412', '#28201c', '#382c26', '#4a3a32') },
});
HAIR.grey = HAIR.grey || HAIR.white;
// what each village look is (Ahn: thôn thì mặc áo thôn, cầm cuốc): commoners (pham) wear no jade or gold; workers a knee-length
// tunic over trousers (short); the farmers a nón lá and a hoe, the smith his apron and hammer, the woodcutter a bundle and an axe
for (const [k, o] of Object.entries({ v1: { short: 1, hat: 'non', tool: 'hoe' }, v2: { basket: 1 }, v3: { tool: 'cane' }, v4: { short: 1, hat: 'non', tool: 'hoe' }, v5: { short: 1 },
  smith: { short: 1, apron: 1, tool: 'hammer' }, mother: { basket: 1 }, father: { short: 1, tool: 'axe' }, hunter: { short: 1, bow: 1 }, chief: { tool: 'cane' } })) Object.assign(LOOK[k], { pham: 1, trim: LOOK[k].robe.map(c => mixv(c, [24, 18, 12], .45)) }, o); // plain hems, no gold
LOOK.tieuphu = { ...LOOK.elder, trim: LOOK.elder.robe.map(c => mixv(c, [24, 18, 12], .45)), pham: 1, short: 1, bundle: 1, tool: 'axe' }; // Lão tiều phu (LOOK.elder itself stays the sects' elder)
// townsfolk of Thành Triệu: the same faces in town clothes, nothing from the fields
// townsfolk of Thành Triệu: the same faces, but town clothes (Ahn: trang phục thôn khác Thành): long robes of dyed silk and
// cotton in indigo, rose, teal, mustard and pale grey, a cloth cap on the men, no nón lá, no tools from the fields
{ const town = (k, robe, extra) => { const { hat, tool, basket, short, ...rest } = LOOK[k]; return { ...rest, pham: 1, robe, trim: robe.map(c => mixv(c, [16, 12, 10], .5)), inner: R5('#8a8270', '#d0c8b2', '#f4efe2'), sash: R5('#14100c', '#2a2018', '#46382a'), ...extra }; };
  LOOK.t1 = town('v1', R5('#141a2e', '#1e2844', '#2c3a60', '#40507e', '#5a6c9a'), { cap: 'khan' });
  LOOK.t2 = town('v2', R5('#3a1420', '#5a2030', '#7a3044', '#9a4a5c', '#c07080'), {});
  LOOK.t3 = town('v3', R5('#0e2a2a', '#163c3c', '#225252', '#336a6a', '#4a8686'), { tool: 'cane' });
  LOOK.t4 = town('v4', R5('#4a3410', '#6a4c18', '#8c6a24', '#ae8a36', '#d0ac52'), { bun: 1, pin: '#d8b04a', band: undefined });
  LOOK.t5 = town('v5', R5('#5a5e66', '#7a7e88', '#9ca0aa', '#c0c4cc', '#e2e4ea'), { cap: 'khan', trim: R5('#10141e', '#1a2030', '#283048', '#36405c', '#485270') }); }
const AMB = {
  village: [], // filled in by village2.js, once the layout has decided where the smithy, the stalls and the plots stand
  hangnhac: [
    // drill at the dummies, and ranks before the cauldron: each one a little different in look, place and timing
    ...[800, 840, 880, 1250, 1290, 1330].map((x, i) => ({ who: ['dtden', 'disciple2', 'dtvang1', 'dtdo', 'dtden3', 'disciple4'][i], act: 'train', x, y: 1142, ph: hash(i, 5) })),
    ...[0, 1, 2].flatMap(r => [-220, -180, -140, 140, 180, 220].map((d, i) => { const k = r * 6 + i, base = ['dtvang', 'disciple', 'dtden'][r], v = (hash(k, 11) * 5) | 0;
      return { who: v ? base + v : base, act: hash(k, 13) > .2 ? 'train' : 'stand', x: 1100 + d + Math.round((hash(k, 17) - .5) * 10), y: 1196 + r * 36 + Math.round((hash(k, 19) - .5) * 8), ph: hash(k, 23) }; })),
    // counters: pills by Đan Phòng, blades by Binh Khí Các, tea on the landing where the way forks
    { who: 'chapsu', act: 'stand', x: 480, y: 862, prop: 'dan', px: 480, py: 852, n: 'Quầy đan dược', line: 'Đan bán bằng điểm cống hiến, không bán bằng linh thạch. Làm việc rồi hẵng quay lại.' },
    { who: 'tapdich2', act: 'stand', x: 1470, y: 1436, prop: 'binh', px: 1470, py: 1426, n: 'Quầy binh khí', line: 'Kiếm gỗ, kiếm sắt cho đệ tử mới. Pháp khí thật thì lên Cống Hiến Đường.' },
    { who: 'dtden1', act: 'stand', x: 950, y: 2120, prop: 'tra', px: 950, py: 2110, n: 'Quán trà', line: 'Trà hậu sơn, uống một chén tỉnh cả người. Đệ tử ngoại môn được uống không mất tiền.' },
    // chores and errands: water from the spring to the vats, runners on the stairs
    { who: 'tapdich', act: 'walk', pts: [[165, 1856], [300, 1823], [540, 1842], [300, 1823]], sp: 26 },
    { who: 'disciple3', act: 'walk', pts: [[1100, 2440], [1100, 2100], [1100, 1600], [1100, 2100]], sp: 36 },
    { who: 'dtvang2', act: 'walk', pts: [[1100, 1440], [1100, 1050], [1100, 700], [1100, 1050]], sp: 32 },
    { who: 'dtdo3', act: 'walk', pts: [[640, 1000], [640, 900], [640, 860], [640, 900]], sp: 30 },
    // resting in the pavilion on the landing, sitting at the well
    { who: 'tapdich', act: 'sit', x: 1250, y: 2118 }, { who: 'disciple1', act: 'sit', x: 1284, y: 2118 },
    { who: 'tapdich2', act: 'sit', x: 726, y: 1772 },
    // the back mountain: three on meditation stones, two in seclusion before the cave dwellings
    { who: 'dttim', act: 'med', x: 1830, y: 340 }, { who: 'dtvang4', act: 'med', x: 2040, y: 330 }, { who: 'disciple2', act: 'med', x: 1960, y: 650 },
    { who: 'elder', act: 'med', x: 1820, y: 170, seclude: 1 }, { who: 'dttim', act: 'med', x: 2090, y: 180, seclude: 1 },
    // the firewood forest in the east: disciples clearing beasts from the woodcutters' way
    { who: 'dtdo', act: 'fight', x: 1900, y: 1100, beast: 'boar', bx: 1940, by: 1102 },
    { who: 'dtden2', act: 'fight', x: 2060, y: 1420, beast: 'snake', bx: 2020, by: 1422 },
    // sword riders circling the mountain
    { who: 'disciple', act: 'fly', cx0: 1100, cy0: 1250, rx: 620, ry: 380, sp: .16, a0: 0 },
    { who: 'dtvang', act: 'fly', cx0: 1100, cy0: 900, rx: 480, ry: 300, sp: -.2, a0: 2 },
    { who: 'dtdo', act: 'fly', cx0: 1400, cy0: 600, rx: 520, ry: 260, sp: .13, a0: 4 },
  ],
};
// a trader's counter under an awning; what lies on it says what is sold
function marketStall(kind) {
  const s = Spr(46, 40), AW = kind === 'binh' || kind === 'dan' ? ['#1e5a40', '#e8e4d8'] : kind === 'tra' ? ['#2a2a30', '#e8e4d8'] : ['#7a4a2a', '#e8dcc0'];
  for (const x of [3, 42]) s.rect(x, 8, 2, 32, (xx) => xx === x ? WOOD[1] : WOOD[2]);
  s.poly([[0, 10], [23, 2], [46, 10], [44, 14], [2, 14]], (nx, ny, x) => { const c = hexv(AW[(x >> 2) % 2]); return ny > .7 ? mixv(c, [20, 14, 10], .35) : c; });
  for (let x = 2; x < 44; x += 4) s.px(x, 14, hexv(AW[0]));
  s.rect(4, 26, 38, 4, (x, y) => y === 26 ? WOOD[4] : WOOD[3]); s.rect(5, 30, 36, 10, (x, y) => x % 9 === 0 ? WOOD[1] : WOOD[2]);
  const G = {
    dan: () => { for (let i = 0; i < 6; i++) { const x = 8 + i * 6, c = ['#3a8a5a', '#c8a040', '#8a3a2a'][i % 3]; s.ell(x, 23, 2.2, 2.6, hexv(c)); s.rect(x - .6, 19, 1.4, 2, hexv('#e8dcc0')); } },
    binh: () => { for (let i = 0; i < 5; i++) { const x = 9 + i * 7; s.line(x, 25, x + 3, 15, hexv('#c8d0d8')); s.line(x + 1, 25, x + 4, 15, hexv('#8a9098')); s.rect(x - 1, 23, 4, 1, hexv('#c09a34')); } },
    vai: () => { for (let i = 0; i < 5; i++) { const x = 6 + i * 7, c = ['#e8e4d8', '#2a5a44', '#3a3a44', '#a8c0b4', '#6a5a40'][i]; s.rect(x, 20, 6, 6, (xx, y) => y === 20 ? mixv(hexv(c), [255, 255, 255], .3) : hexv(c)); } },
    rau: () => { for (let i = 0; i < 4; i++) { const x = 9 + i * 9; s.ell(x, 24, 4, 2.4, WOOD[3]); for (let k = 0; k < 4; k++) s.ell(x - 2 + k * 1.3, 21.6, 1.6, 1.6, hexv(['#5aa040', '#e0a030', '#c84a2a', '#7ac050'][(i + k) % 4])); } },
    tra: () => { s.ell(14, 23, 4, 3, hexv('#3a3a44')); s.rect(17, 21, 3, 1, hexv('#3a3a44')); for (let i = 0; i < 4; i++) { s.ell(24 + i * 5, 24, 1.6, 1.2, hexv('#e8e4d8')); } },
  }; G[kind] && G[kind]();
  return s.done();
}
// the smith's forge: a stone hearth with live coals, an anvil, tongs leaning
function forge() {
  const s = Spr(40, 26);
  s.rect(2, 8, 18, 16, (x, y) => (x + (y >> 2)) % 5 === 0 ? STONE[1] : STONE[2]); s.rect(4, 8, 14, 4, (x) => hexv(x % 3 ? '#ff7a2a' : '#ffd060')); s.rect(5, 6, 12, 2, hexv('#e04a1a'));
  s.rect(26, 14, 10, 4, STONE[3]); s.rect(28, 18, 6, 6, STONE[1]); s.rect(24, 14, 3, 2, STONE[3]); s.line(37, 24, 39, 10, hexv('#3a3a44'));
  return s.done();
}
const AMB_PROPS = {}; const ambProp = k => AMB_PROPS[k] || (AMB_PROPS[k] = k === 'forge' ? forge() : marketStall(k));
