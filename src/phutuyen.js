// Phụ tuyến: side stories walked step by step beside the main quest (KE-HOACH-NHIEM-VU.md, đợt 4). The engine, with the stories of
// Kết Đan and Nguyên Anh; those of Hóa Thần and Anh Biến are in phutuyen2.js.
// The stories, people and words are this game's own: the mood of xianxia novels (a cautious cultivator and a scheming one;
// living as a mortal to grasp what power cannot teach), no plot or line taken from any book. Names and numbers are Claude's, not yet confirmed by Ahn.
// A save holds its place in a story by step number: add new steps only at the end of a story.
'use strict';

const PP_STEP = [.04, .03], PP_END = [.12, .08]; // share of the tu vi bar and of the breakthrough stones of the story's realm (Trung Kỳ), once each
const PP_DUEL = .5; // a duel of the story has this share of an ordinary boss's health: a fight, not a wall
const PP_WALK = 48; // how fast one who is escorted walks
const PP_RING = 110, PP_NEAR = 72; // PP_NEAR no smaller than where the guidance stops (nvFollow, 70)

const PP_NPC = {
  kho: { n: 'Khô Mộc lão nhân', who: 'laoto' }, te: { n: 'Tề Vân', who: 'phuclang' }, tan: { n: 'Tàn hồn Cổ Đan Sư', who: 'dttim' },
  mo: { n: 'Thủ Mộ lão nhân', who: 'monk' }, ba: { n: 'Bà cụ Trần', who: 'balao' }, linh: { n: 'Lão lính què', who: 'hunter' },
};
// those who can be fought, drawn as the arena masters are
const ppFoe = (k, look, n) => { BEAST[k] = { w: 36, h: 64, sh: 10, label: 70, name: n, eyes: [] }; B4[k] = f => duelSprite(look, f); };
ppFoe('pp_te', 'phuclang', 'Tề Vân'); ppFoe('pp_sat', 'cm_ta', 'Sát Niệm');

const PP_KHO = [770, 1030], PP_HOAQUOC = [780, 1180], PP_MO = [860, 1300], PP_BA = [1270, 730];
const PP_CUI = [[-70, -10], [10, -75], [90, -30], [-70, -130], [-150, -70]]; // round her house, clear of the treetops to the south

// k: talk, kill, loot, gather, escort, guard, seal, duel, sit. g: a field; at: a town ('thon', 'thanh', 'hoaquoc')
// on: [story, choice] picks which of by / npc / foe is used; key: where this step's own choice is kept (else 'flag'); need: stories to finish first
const PP_ARCS = [
  { id: 'dan', r: 3, n: 'Đan phương cổ', intro: 'Nửa tờ đan phương, một người bạn đường không nên tin, một động phủ đã khóa nghìn năm.', steps: [
    { k: 'talk', at: 'thanh', npc: 'kho', spot: PP_KHO, goal: 'Gặp Khô Mộc lão nhân ở Thành Triệu Quốc', btn: 'Vãn bối đi ngay', lines: [
      ['n', 'Tiểu hữu dừng bước. Đan điền đã kết thành đan, cái thành này mấy chục năm mới thấy một người.'],
      ['ta', 'Tiền bối gọi vãn bối có việc gì?'],
      ['n', 'Ta giữ nửa tờ đan phương cổ. Kinh mạch ta khô rồi, không tự đi hái thuốc được nữa.'],
      ['n', 'Động Hỏa Thú tầng 2 có Xích Diễm Chi mọc cạnh dung nham. Hái giúp ta năm cây, ta chép cho ngươi nửa tờ phương.']] },
    { k: 'gather', g: 'hoadong2', n: 5, thing: 'Xích Diễm Chi', goal: 'Hái Xích Diễm Chi ở Động Hỏa Thú tầng 2' },
    { k: 'talk', at: 'thanh', npc: 'kho', spot: PP_KHO, goal: 'Đem Xích Diễm Chi về cho Khô Mộc lão nhân', btn: 'Vãn bối nhớ rồi', lines: [
      ['n', 'Còn nguyên cả rễ. Tay ngươi cẩn thận hơn ta tưởng.'],
      ['n', 'Nửa tờ còn lại nằm trong tay một kẻ tên Tề Vân, đang ở Hỏa Quốc.'],
      ['ta', 'Người đó có đáng tin không?'],
      ['n', 'Trên đường tu tiên, còn biết hỏi câu ấy là còn sống được lâu. Đừng đưa lưng cho hắn.']] },
    { k: 'talk', at: 'hoaquoc', npc: 'te', spot: PP_HOAQUOC, goal: 'Tìm Tề Vân ở Hỏa Quốc', btn: 'Được, một lối thôi', lines: [
      ['n', 'Đạo hữu tới vì nửa tờ phương? Ha ha, lão Khô Mộc vẫn chưa chịu chết à.'],
      ['n', 'Phương ta có, nhưng một nửa thì không luyện được gì. Chi bằng hai ta cùng làm.'],
      ['n', 'Dưới Động Hỏa Thú có một động phủ cổ tu, trong đó có lò đan. Yêu thú chặn đường, đạo hữu dọn giúp ta một lối.']] },
    { k: 'kill', g: 'hoadong2', n: 12, goal: 'Dọn đường: diệt yêu thú ở Động Hỏa Thú tầng 2' },
    { k: 'talk', g: 'hoadong2', npc: 'te', spot: 'first', goal: 'Gặp Tề Vân ở Động Hỏa Thú tầng 2', btn: 'Cứ ngồi đi', lines: [
      ['n', 'Đạo hữu ra tay gọn thật. Phía trước còn cấm chế, ta phải nhập định dò mạch trận.'],
      ['n', 'Lúc ta nhập định thì chẳng khác khúc gỗ. Trông chừng giúp ta.'],
      ['ta', 'Đạo hữu dám giao lưng cho ta?'],
      ['n', 'Ngươi cần nửa tờ phương của ta hơn cần cái mạng của ta.']] },
    { k: 'guard', g: 'hoadong2', npc: 'te', spot: 'first', secs: 45, goal: 'Hộ pháp cho Tề Vân nhập định' },
    { k: 'seal', g: 'hoadong2', spot: 'mid', goal: 'Phá cấm chế động phủ: xem trận rồi kích bốn trụ' },
    { k: 'talk', g: 'hoadong2', npc: 'te', spot: 'mid', goal: 'Nói chuyện với Tề Vân trước cửa động', btn: 'Ra tay đi', engage: 1, lines: [
      ['n', 'Cấm chế tan rồi. Lò đan, ngọc giản, đều ở trong kia.'],
      ['n', 'Đa tạ đạo hữu. Tiếc là động phủ này chỉ đủ cho một người.'],
      ['ta', 'Ta đoán ngươi sẽ nói câu đó.'],
      ['n', 'Đoán được thì sao? Đoán được cũng phải chết.']] },
    { k: 'duel', g: 'hoadong2', spot: 'mid', foe: 'pp_te', tier: 0, goal: 'Đánh bại Tề Vân' },
    { k: 'talk', g: 'hoadong2', npc: 'tan', spot: 'mid', goal: 'Gặp tàn hồn trong động phủ', lines: [
      ['n', 'Bao nhiêu năm rồi mới có người phá được cấm chế của ta.'],
      ['n', 'Đan phương này ta soạn cả đời, muốn nghịch lại cái số khô mạch của chính mình. Cuối cùng vẫn thua trời.'],
      ['n', 'Giờ cả hai nửa ở trong tay ngươi. Khô mạch như lão già ngoài kia, một lò đan cứu được. Giữ cho riêng mình thì đường ngươi đi xa hơn.']],
      choose: [['Luyện đan cứu Khô Mộc', 'cuu'], ['Giữ đan cho mình', 'giu']], after: {
        cuu: [['n', 'Ngu. Ta thích. Lửa ở lò còn âm ỉ, cầm đan đi đi.']], giu: [['n', 'Phải. Ta cũng từng chọn như thế. Đi đi.']] } },
    { k: 'talk', at: 'thanh', npc: 'kho', spot: PP_KHO, goal: 'Về Thành Triệu Quốc gặp Khô Mộc lão nhân', btn: 'Cáo từ', by: {
      cuu: [['n', 'Ngươi... đem đan về cho ta? Lão phu sống ba trăm năm, lần đầu thấy kẻ được của mà còn quay lại.'], ['n', 'Chút vốn liếng này cầm lấy. Nhớ, tu tiên là nghịch trời, chớ nghịch lòng mình.']],
      giu: [['n', 'Về rồi à. Tay không, ta hiểu.'], ['n', 'Không trách ngươi. Đường này ai cũng phải lo cho mạng mình trước. Của ngươi đây, coi như tiền công hái thuốc.']] } },
  ] },
  { id: 'pham', r: 4, n: 'Hóa Phàm', intro: 'Muốn thấy đạo thì trước hết làm người phàm. Một mái nhà cuối thôn, một bà cụ đợi con.', steps: [
    { k: 'talk', g: 'cothan', npc: 'mo', spot: PP_MO, goal: 'Gặp Thủ Mộ lão nhân ở Cổ Thần Chi Địa', btn: 'Vãn bối xin đi', lines: [
      ['n', 'Dừng lại. Sát khí trên người ngươi đủ đánh thức cả đống hài cốt dưới chân.'],
      ['ta', 'Vãn bối muốn hỏi đường lên Hóa Thần.'],
      ['n', 'Hóa Thần không ở trong đan, cũng không ở trong công pháp. Nó ở chỗ ngươi thấy được gì khi buông hết ra.'],
      ['n', 'Về làm người phàm đi. Cuối thôn ở Triệu Quốc có bà cụ họ Trần sống một mình. Giúp bà ấy, đừng dùng phép.']] },
    { k: 'talk', at: 'thon', npc: 'ba', spot: PP_BA, goal: 'Tìm bà cụ Trần ở cuối thôn', btn: 'Để cháu đi nhặt', lines: [
      ['n', 'Cháu tìm ai? Nhà già này có gì mà tìm.'],
      ['ta', 'Cháu đi ngang, xin ở nhờ ít hôm. Việc nặng cháu làm.'],
      ['n', 'Ừ thì ở. Trời trở lạnh rồi mà bếp hết củi. Quanh đây nhặt giúp bà năm bó.']] },
    { k: 'gather', at: 'thon', npc: 'ba', idle: 'Cứ từ từ mà nhặt, trời còn sáng.', spot: PP_BA, n: 5, thing: 'Bó củi', goal: 'Nhặt củi quanh nhà bà cụ' },
    { k: 'talk', at: 'thon', npc: 'ba', spot: PP_BA, goal: 'Đem củi về cho bà cụ', btn: 'Cháu sẽ hỏi', lines: [
      ['n', 'Khéo tay, củi bó chặt thế này. Thằng Thạch nhà bà ngày xưa cũng bó thế.'],
      ['n', 'Nó đi lính mười hai năm rồi. Năm nào bà cũng viết thư, mà chẳng biết gửi đâu.'],
      ['n', 'Cháu có lên Thành Triệu thì hỏi giúp bà. Trên ấy có ông lính què, ngày trước đi cùng đợt với nó.']] },
    { k: 'talk', at: 'thanh', npc: 'linh', spot: [1180, 1040], goal: 'Hỏi lão lính què ở Thành Triệu Quốc', btn: 'Để ta nghĩ', lines: [
      ['n', 'Thạch à... Trần Thạch, người cuối thôn?'],
      ['n', 'Nó nằm lại ải Bắc, năm thứ ba. Chính tay ta chôn. Thư của bà cụ, ta không đủ gan mang về.'],
      ['n', 'Ngươi định nói sao với bà ấy?']] },
    { k: 'talk', at: 'thon', npc: 'ba', spot: PP_BA, goal: 'Về thôn gặp bà cụ', btn: 'Vâng, cháu ngồi đây', lines: [
      ['n', 'Về rồi đấy à. Trên thành... có tin gì không cháu?']],
      choose: [['Nói thật', 'that'], ['Bảo anh ấy còn sống', 'doi']], after: {
        that: [['n', '... Bà biết mà. Mười hai năm không một lá thư, bà biết mà. Chỉ là chưa ai dám nói với bà.'], ['n', 'Cảm ơn cháu. Đêm nay ngồi với bà một lúc.']],
        doi: [['n', 'Còn sống! Trời thương... Bà biết thằng bé nhà bà số lớn.'], ['n', 'Đêm nay bà vui. Ngồi với bà một lúc, bà kể chuyện nó hồi bé cho nghe.']] } },
    { k: 'sit', at: 'thon', npc: 'ba', spot: PP_BA, secs: 45, act: 'Ngồi bên bà cụ', goal: 'Ngồi bên bà cụ qua đêm' },
    { k: 'talk', at: 'thon', npc: 'ba', spot: PP_BA, goal: 'Trời sắp sáng, nghe bà cụ nói', btn: 'Bà ngủ đi, cháu ở đây', lines: [
      ['n', 'Sắp sáng rồi nhỉ. Bà buồn ngủ quá.'],
      ['n', 'Cháu không phải người thường, bà biết. Vậy mà chịu đi nhặt củi cho một bà già.']] },
    { k: 'sit', at: 'thon', spot: [600, 740], secs: 60, act: 'Ngồi xuống mà ngẫm', goal: 'Bà cụ đi rồi. Ra bãi trống đầu thôn ngồi mà ngộ' },
    { k: 'talk', g: 'cothan', npc: 'mo', spot: PP_MO, goal: 'Trở lại gặp Thủ Mộ lão nhân', btn: 'Để nó tới', engage: 1, lines: [
      ['n', 'Sát khí vơi rồi. Ngươi thấy được gì?'],
      ['ta', 'Một người sinh ra, đợi chờ, rồi đi. Chừng ấy thôi mà hết cả đời.'],
      ['n', 'Khá lắm. Nhưng cái ngươi đè xuống vẫn còn đó. Tâm ma sẽ tới đòi.']] },
    { k: 'duel', g: 'cothan', spot: [900, 1240], foe: 'pp_sat', tier: 0, goal: 'Thắng Sát Niệm của chính mình' },
    { k: 'talk', g: 'cothan', npc: 'mo', spot: PP_MO, goal: 'Nghe Thủ Mộ lão nhân dặn', btn: 'Bái biệt', lines: [
      ['n', 'Thắng nó rồi, nhưng đừng tưởng nó chết. Nó là ngươi.'],
      ['n', 'Sinh tử ý cảnh, ngươi mới chạm được cái rìa. Từ rìa vào tới giữa còn cả một đời nữa.'],
      ['ta', 'Vãn bối hiểu.'],
      ['n', 'Chưa hiểu đâu. Cứ đi đi.']] },
  ] },
];

const PP = { set: null, engage: false, talking: false, sig: '' };

Object.assign(C3_DRAW, {
  ppRing: (o, g, x, y, t) => { g.save(); g.setLineDash([9, 8]); g.lineDashOffset = -t * 14; g.lineWidth = 2; g.strokeStyle = o.on() ? 'rgba(150,235,255,.9)' : 'rgba(240,210,130,.7)'; g.beginPath(); g.ellipse(x, y, PP_RING, PP_RING * .6, 0, 0, 7); g.stroke(); g.restore(); c3Glow(g, x, y - 8, 40, 'rgba(190,225,255,.35)'); },
  ppClue: (o, g, x, y, t) => { c3Glow(g, x, y - 10, 26 + Math.sin(t * 3) * 3, 'rgba(200,230,255,.55)'); c3Box(g, x - 11, y - 10, 22, 12, '#e8d8ac'); c3Box(g, x - 14, y - 12, 5, 16, '#8a5a34'); c3Box(g, x + 9, y - 12, 5, 16, '#8a5a34'); g.fillStyle = '#6a4a30'; g.fillRect(x - 6, y - 7, 12, 1.5); g.fillRect(x - 6, y - 3, 9, 1.5); },
  ppSpring: (o, g, x, y, t) => { g.save(); const pool = (rx, ry, c) => { g.beginPath(); g.ellipse(x, y + 6, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); }; pool(62, 34, '#6a7480'); pool(55, 29, '#4f86a0'); pool(38, 19, '#79b4c8'); g.strokeStyle = 'rgba(230,250,255,.7)'; g.lineWidth = 1.5; for (let i = 0; i < 2; i++) { const k = (t * .45 + i / 2) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(x, y + 6, 8 + 40 * k, 4 + 20 * k, 0, 0, 7); g.stroke(); } g.restore(); for (let i = 0; i < 3; i++) c3Glow(g, x - 30 + i * 30, y - 8 - (t * 14 + i * 13) % 34, 14, 'rgba(220,245,255,.35)'); },
  ppWood: (o, g, x, y) => { c3Glow(g, x, y - 10, 22, 'rgba(255,215,140,.45)'); for (const [dx, dy] of [[-4, -4], [4, -6], [0, -12]]) { c3Box(g, x - 13 + dx, y + dy - 3, 24, 6, '#7a5434'); g.beginPath(); g.arc(x + 11 + dx, y + dy, 3, 0, 7); g.fillStyle = '#c8a070'; g.fill(); c3Ink(g, 1); } },
});

// ---------- where one stands in a story ----------
function ppState() { const N = nvState(); return N.pp || (N.pp = { cur: null, arcs: {} }); }
const ppSt = arc => { const P = ppState(); return P.arcs[arc.id] || (P.arcs[arc.id] = { i: 0, got: 0 }); };
const ppArc = id => PP_ARCS.find(a => a.id === id);
const ppDone = id => ppSt(ppArc(id)).i >= ppArc(id).steps.length;
const ppReady = a => NV.api.S.r >= a.r && (a.need || []).every(ppDone);
const ppOpen = () => PP_ARCS.filter(a => ppReady(a) && ppSt(a).i < a.steps.length);
// one of several by an earlier choice: on is [story, where the choice is kept]
const ppBy = (map, arc, p) => { const [id, key] = p.on || [arc.id, 'flag']; return map[(ppState().arcs[id] || {})[key]] || Object.values(map)[0]; };
const ppOne = (v, arc, p) => v && typeof v === 'object' ? ppBy(v, arc, p) : v;
function ppCur() { const open = ppOpen(); return open.find(a => a.id === ppState().cur) || open[0] || null; }
const ppStep = arc => arc.steps[ppSt(arc).i];
function ppGoal(arc) {
  const st = ppSt(arc), p = arc.steps[st.i]; if (!p) return '';
  return p.goal + (p.n ? ` (${Math.min(st.got | 0, p.n)}/${p.n})` : p.secs ? ` (${Math.min(Math.floor(st.got || 0), p.secs)}/${p.secs} giây)` : p.k === 'escort' ? ` (${Math.floor(st.got || 0)}%)` : '');
}
// is this the map the step happens on
const ppHere = p => { const M = NV.api.W; return p.at === 'thon' ? !M.field && !M.sect && !M.cave : M.field === (p.at || p.g); };

// ---------- pay ----------
function ppPay(arc, part, bac) {
  const S = NV.api.S, c = cost(arc.r, 1), room = Math.max(0, needTv(S.r, S.s) - S.tv);
  return { p: { tv: Math.round(Math.min(needTv(arc.r, 1) * part[0], room)), st: Math.round((c.stone | 0) * part[1]), st2: Math.round((c.stone2 | 0) * part[1]) }, bac };
}
function ppAdvance(arc) {
  const A = NV.api, st = ppSt(arc), p = arc.steps[st.i]; if (!p) return;
  st.i++; st.got = 0; NV.stop(); ppClear();
  const end = st.i >= arc.steps.length, got = [];
  if (p.k !== 'talk') { const { p: pay, bac } = ppPay(arc, PP_STEP, 10 * A.heroLv()); nvGive(pay, bac); got.push(nvPayText(pay, bac)); }
  if (end) {
    const kind = st.flag === 'cuu'; // giving the pill away: more silver and medicine, fewer stones
    const { p: pay, bac } = ppPay(arc, [PP_END[0], kind ? PP_END[1] / 2 : PP_END[1]], (kind ? 120 : 60) * A.heroLv()); nvGive(pay, bac); got.push(nvPayText(pay, bac));
    if (kind) { A.S.items.daihoan = (A.S.items.daihoan | 0) + 5; got.push('5 Đại Hoàn Đan'); A.renderBag(); }
    A.banner(`Hoàn thành: ${arc.n}`, '#ffd860');
  }
  A.toast(got.length ? `Phụ tuyến: +${got.join('; +')}.` : `Phụ tuyến: ${ppGoal(arc)}.`); A.save();
}

// ---------- what the current step puts on its map ----------
function ppSpot(M, sp) {
  if (typeof sp !== 'string') return c3Free(M, sp[0], sp[1]);
  const homes = M.mon.filter(o => !o.boss && !o.duel && !o.nv), h = homes.length ? homes[sp === 'mid' ? homes.length >> 1 : 0] : { hx: NV.api.hero.x, hy: NV.api.hero.y };
  return c3Free(M, h.hx + 50, h.hy + 40);
}
// the way an escorted one walks, and where they are after a share t of it
function ppRoute(M, from, to) {
  const path = [from, ...(findPath(M.block, M.w, M.h, from[0], from[1], to[0], to[1]) || [to])];
  return { path, len: path.reduce((s, p, i) => i ? s + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0, 0) || 1 };
}
function ppAlong(R, t) {
  let left = R.len * Math.min(1, t);
  for (let i = 1; i < R.path.length; i++) {
    const [ax, ay] = R.path[i - 1], [bx, by] = R.path[i], d = Math.hypot(bx - ax, by - ay);
    if (left <= d && d > 0) return [ax + (bx - ax) * left / d, ay + (by - ay) * left / d, bx - ax, by - ay];
    left -= d;
  }
  return [...R.path[R.path.length - 1], 0, 1];
}
function ppClear() {
  const T = PP.set; if (!T) return; PP.set = null; if (T.sub) nvDrop(T.sub); nvDrop(T);
  T.M.npc = T.M.npc.filter(n => !T.npcs.includes(n));
}
function ppBuild(arc, p) {
  const A = NV.api, M = A.W, st = ppSt(arc), T = PP.set = { M, st, key: arc.id + ':' + st.i, things: [], mons: [], labels: [], npcs: [] };
  if (p.npc) { const who = PP_NPC[ppOne(p.npc, arc, p)], [x, y] = ppSpot(M, p.spot || p.from); T.npc = { n: who.n, who: who.who, x, y, q: p.k === 'gather' ? 0 : 1, line: p.idle || '...', pose: p.pose || (p.k === 'guard' || p.npc === 'ba' && p.k === 'sit' ? 'sit' : undefined) }; M.npc.push(T.npc); T.npcs.push(T.npc); }
  if (p.mark) { const [x, y] = ppSpot(M, p.to || p.spot); nvAdd(T, x, y - 30, p.mark, {}); } // what the place is known by, drawn behind whoever is there
  if (p.k === 'escort') {
    T.route = ppRoute(M, ppSpot(M, p.from), ppSpot(M, p.to)); [T.npc.x, T.npc.y] = ppAlong(T.route, (st.got || 0) / 100); T.wave = st.got >= 65 ? 2 : st.got >= 30 ? 1 : 0;
  }
  if (p.k === 'gather') {
    const wood = p.thing === 'Bó củi', around = p.spot ? PP_CUI.map(([dx, dy]) => c3Free(M, p.spot[0] + dx, p.spot[1] + dy)) : null;
    T.task = { k: 'linh', id: 1, need: p.n, spots: around, kind: wood ? 'ppWood' : p.clues ? 'ppClue' : 'nvHerb', label: p.thing, actText: `F  ${wood ? 'Nhặt' : p.clues ? 'Xem' : 'Hái'} ${p.thing.toLowerCase()}`, get got() { return st.got | 0; }, set got(v) { st.got = v; if (p.clues && v > 0) A.say(p.thing, p.clues[v - 1]); } };
    T.sub = nvBuild(M, T.task, () => ppAdvance(arc));
  }
  if (p.k === 'seal') { T.task = { k: 'tran', id: 1, got: 0, spot: ppSpot(M, p.spot) }; T.sub = nvBuild(M, T.task, () => ppAdvance(arc)); }
  if (p.k === 'guard' || p.k === 'sit') {
    const [x, y] = T.npc ? [T.npc.x, T.npc.y] : ppSpot(M, p.spot); T.at = { x, y };
    T.inside = () => Math.hypot(A.hero.x - x, (A.hero.y - y) / (p.k === 'sit' ? 1 : .6)) < PP_RING; // sitting is offered within PP_NEAR all round, so all of that counts
    nvAdd(T, x, y, 'ppRing', { on: () => T.live && T.inside() }); T.wave = 0;
  }
  if (p.k === 'duel') {
    const lv = A.FIELD[M.field].lv, [x, y] = ppSpot(M, p.spot), foe = ppOne(p.foe, arc, p), w = T.foe = A.BOSS_MON(['pp', foe, BEAST[foe].name, lv, M.field, x, y, 1.15, [], p.tier]);
    Object.assign(w, { nv: 'pp', max: Math.round(w.max * PP_DUEL) }); Object.assign(w.boss, { bite: 1.3, once: 1, back: 1e9 }); M.mon.push(w); T.mons.push(w);
    if (PP.engage) { PP.engage = false; Object.assign(w, { aggro: 1, provoked: 1 }); A.pick(w); A.banner(BEAST[foe].name + ' ra tay!', '#ff9a7a'); }
  }
}

// ---------- talking ----------
function ppTalk(arc, n) {
  const A = NV.api, S = A.S, p = ppStep(arc), key = PP.set && PP.set.key, m = document.getElementById('cult');
  let lines = p.by ? ppBy(p.by, arc, p) : p.lines, k = 0, chosen = false; PP.talking = true;
  const close = () => { m.hidden = true; PP.talking = false; };
  const show = () => {
    const [who, text] = lines[k], me = who === 'ta'; m.innerHTML = '';
    const add = (tag, t, box = m, css) => { const e = document.createElement(tag); if (t) e.textContent = t; if (css) e.style.cssText = css; box.append(e); return e; };
    add('h3', me ? S.name : n.n);
    let cvs = null; const pic = !me && window.TRANHDO && TRANHDO.face(n.who, faceOf(n), c => { if (cvs && cvs.isConnected) { const q = cvs.getContext('2d'); q.clearRect(0, 0, 432, 384); q.drawImage(c, 0, 0); } }), face = me ? playerBust(LOOK.player, faceMood(text)) : pic || FACE.of(faceOf(n), faceMood(text));
    const row = add('div', '', m, 'display:flex;gap:12px;align-items:flex-start');
    if (face) { const c = cvs = add('canvas', '', row, 'width:96px;height:85px;flex:none'); c.className = 'live'; c.width = 432; c.height = 384; c.getContext('2d').drawImage(face, 0, 0); }
    add('p', text, row, 'margin:0;font-size:14px;line-height:1.5');
    const foot = add('div'); foot.className = 'row2';
    const button = (label, go) => { add('button', label, foot).onclick = go; };
    if (k < lines.length - 1) button('Tiếp', () => { k++; show(); });
    else if (p.choose && !chosen) for (const [label, v] of p.choose) button(label, () => { chosen = true; ppSt(arc)[p.key || 'flag'] = v; lines = p.after[v]; k = 0; show(); });
    else button(p.btn || 'Được', () => { close(); if (!PP.set || PP.set.key !== key) return; PP.engage = !!p.engage; ppAdvance(arc); });
    button('Để sau', close);
    m.hidden = false;
  };
  show();
}

// ---------- the hooks ----------
PP.own = o => !!PP.set && PP.set.M === NV.api.W && (PP.set.mons.includes(o) || !!(PP.set.sub && PP.set.sub.mons.includes(o)));
PP.step = dt => {
  const A = NV.api, S = A.S, arc = ppCur(), p = arc && ppStep(arc);
  if (PP.set && (PP.set.M !== A.W || !p || PP.set.st !== ppSt(arc) || PP.set.key !== arc.id + ':' + ppSt(arc).i)) ppClear(); // st: another character's save
  if (PP.talking && document.getElementById('cult').hidden) PP.talking = false;
  ppHud(arc);
  document.getElementById('ppDream').hidden = !(p && p.dream && ppHere(p));
  if (!p) return;
  const st = ppSt(arc); if (!st.told) { st.told = 1; A.toast(`Phụ tuyến mới: ${arc.n}. Bấm bảng ở góc trái hoặc mở sổ (J).`); A.save(); }
  if (!PP.set && ppHere(p)) ppBuild(arc, p);
  const T = PP.set; if (!T) return;
  for (const w of T.mons) if (w.dead) w.dead = 1e9;
  if (p.k === 'seal') nvTick(T.sub, dt, T.task, () => ppAdvance(arc));
  if (p.k === 'guard' && T.live && T.inside()) {
    st.got = (st.got || 0) + dt;
    if (T.wave === 0 || (T.wave === 1 && st.got > p.secs * .5)) { T.wave++; const kin = nvRaise(T.M, T.at.x, T.at.y, 3); for (const o of kin) o.nv = 'pp'; T.mons.push(...kin); A.banner('Yêu thú kéo tới!', '#ff9a7a'); }
    if (st.got >= p.secs) ppAdvance(arc);
  }
  if (p.k === 'escort' && T.live) {
    const n = T.npc, near = Math.hypot(A.hero.x - n.x, A.hero.y - n.y) < 130; // they only walk with someone at their side
    n.mv = near ? 1 : 0;
    if (near) {
      st.got = Math.min(100, (st.got || 0) + 100 * PP_WALK * dt / T.route.len);
      const [x, y, dx, dy] = ppAlong(T.route, st.got / 100), [sx, sy] = ISO.dir(T.M, dx, dy); n.x = x; n.y = y;
      if (Math.abs(sx) > .2 * Math.hypot(sx, sy)) n.f = sx > 0 ? 1 : -1; n.view = Math.abs(sx) >= Math.abs(sy) * .8 ? 'side' : sy < 0 ? 'back' : 'front';
    }
    if (T.wave < 2 && st.got >= [30, 65][T.wave]) { T.wave++; const kin = nvRaise(T.M, n.x, n.y, 3); for (const o of kin) o.nv = 'pp'; T.mons.push(...kin); A.banner('Yêu thú chặn đường!', '#ff9a7a'); A.save(); }
    if (st.got >= 100) ppAdvance(arc);
  }
  if (p.k === 'sit' && T.live) {
    if (!A.hero.med || !T.inside()) { T.live = 0; A.toast('Đã đứng dậy. Ngồi lại để tiếp.'); A.save(); }
    else { st.got = (st.got || 0) + dt; if (st.got >= p.secs) { A.hero.med = 0; ppAdvance(arc); } }
  }
};
PP.killed = w => {
  const A = NV.api, arc = ppCur(), p = arc && ppStep(arc); if (!p || (p.k !== 'kill' && p.k !== 'loot') || A.W.field !== p.g || w.duel || w.boss) return;
  if (p.k === 'loot') { if ((p.mob && w.k !== p.mob) || Math.random() >= p.chance) return; A.float(w.x, w.y - 64, '+1 ' + p.thing, '#ffd860'); }
  const st = ppSt(arc); if (++st.got >= p.n) ppAdvance(arc);
};
PP.down = w => { const T = PP.set; if (!T || T.foe !== w) return false; const arc = ppCur(); if (arc) ppAdvance(arc); return true; };
PP.act = () => {
  const A = NV.api, T = PP.set, h = A.hero; if (!T || T.M !== A.W) return null;
  const arc = ppCur(), p = arc && ppStep(arc); if (!p) return null;
  const at = (o, t, go) => ({ x: o.x, y: o.y - 84, t, go });
  if (PP.talking) return null;
  if (T.sub) { const c = C3.act(A.W, h); if (c) return c; } // the village does not look for task things by itself
  if (T.foe && !T.foe.dead && !T.foe.picked && Math.hypot(T.foe.x - h.x, T.foe.y - h.y) < 80) return at(T.foe, 'F  Khiêu chiến · ' + T.foe.n, () => A.pick(T.foe));
  const o = T.npc || T.at; if (!o || Math.hypot(o.x - h.x, o.y - h.y) > PP_NEAR) return null;
  if (p.k === 'talk') return at(o, 'F  Nói chuyện · ' + o.n, () => ppTalk(arc, o));
  if (p.k === 'escort' && !T.live) return at(o, 'F  Lên đường · ' + o.n, () => { T.live = 1; A.toast('Đi sát bên. Người được hộ tống chỉ bước khi có ngươi ở cạnh.'); });
  if (p.k === 'guard' && !T.live) return at(o, 'F  Hộ pháp · ' + o.n, () => { T.live = 1; A.toast('Đứng trong vòng sáng, đừng để yêu thú tới gần.'); });
  if (p.k === 'sit' && !T.live) return at(o, 'F  ' + p.act, () => { A.stopAuto(); h.med = 1; h.tx = h.path = null; T.live = 1; });
  if (p.idle) return at(o, 'F  Nói chuyện · ' + o.n, () => A.say(o.n, p.idle));
  return null;
};
// no blow lands on one who is sitting to understand, or reading what someone says
PP.shelter = () => { const T = PP.set; return !!(T && T.M === NV.api.W && (PP.talking || (T.live && NV.api.hero.med))); };

// ---------- leading the way, the tracker, the page in the book ----------
PP.go = () => {
  const arc = ppCur(); if (!arc) return; const p = ppStep(arc), A = NV.api;
  const near = list => list.sort((a, b) => Math.hypot(a.x - A.hero.x, a.y - A.hero.y) - Math.hypot(b.x - A.hero.x, b.y - A.hero.y))[0];
  const find = () => { const T = PP.set; if (p.k === 'kill' || p.k === 'loot') return near(A.W.mon.filter(o => !o.dead && !o.boss && !o.duel && !o.nv && (!p.mob || o.k === p.mob)));
    if (!T) return null; if (p.k === 'gather') return near(T.sub.things.slice()); if (p.k === 'seal') return T.sub.eye; return T.foe || T.npc || T.at; };
  NV.goDest(p.at ? { at: p.at, find } : { g: p.g, find, close: p.k === 'gather' || p.k === 'seal' });
};
function ppHud(arc) {
  const box = document.getElementById('ppBox'), sig = arc ? arc.id + ppGoal(arc) : '';
  if (!arc) document.getElementById('ppDream').hidden = true; // the tint goes with the story (a closed menu, another character)
  if (sig === PP.sig) return; PP.sig = sig; box.hidden = !arc; if (!arc) return;
  box.querySelector('b').textContent = `Phụ tuyến · ${arc.n}`; box.querySelector('i').textContent = ppGoal(arc);
}
PP.page = (line, row, close) => {
  const S = NV.api.S, cur = ppCur();
  for (const arc of PP_ARCS) {
    if (S.r < arc.r) { line(`Mạch “${arc.n}” mở khi đạt ${RLM[arc.r]}.`); continue; }
    if (!(arc.need || []).every(ppDone)) { line(`Mạch “${arc.n}” mở sau khi đi hết: ${arc.need.filter(id => !ppDone(id)).map(id => '“' + ppArc(id).n + '”').join(', ')}.`, 'margin-top:12px'); continue; }
    const st = ppSt(arc), done = st.i >= arc.steps.length;
    line(arc.intro, 'opacity:.75;margin-top:12px');
    row(done ? `${arc.n} ✓` : `${arc.n} · bước ${st.i + 1}/${arc.steps.length}${arc === cur ? ' (đang theo)' : ''}`, done ? 'Đã đi hết mạch này.' : ppGoal(arc), done ? null : 'Đi tới', true,
      () => { ppState().cur = arc.id; ppClear(); close(); PP.go(); });
  }
  line('Mỗi việc phải ra tay cho thêm tu vi và linh thạch, đi hết một mạch có thưởng lớn. Mỗi mạch chỉ làm một lần.');
};
