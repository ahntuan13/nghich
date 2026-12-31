// The first fourteen steps (and a fifteenth of our own, chapter I's last, so each chapter has its share) of Ahn's sheet of robes and weapons (Tong_Hop_20..., 28/12), Ngưng Khí to Anh Biến. The file's
// big flat numbers (HP 450..12500, ATK 150..4600) are turned into shares of the hero's own, so the game stays balanced.
// Pictures: tools/gear/cut.py -> img/xp/gear.png (row 0: weapons upright, 64x96; row 1 at y=96: robe icons, 34x34).
'use strict';
{
  const R = R5;
  // Which gift goes where (Ahn 31/12): all that strikes (sát thương, hút máu, lên boss) is the weapon's; all that keeps one standing
  // (khí huyết, giảm sát thương, né, phản đòn, linh lực) is the robe's. What the robes gave up in sát thương went into the weapon of the same step.
  // [name, look, opens at [r, s], line, colours and marks, [khí huyết, element resisted, share], other gifts]
  const ROBES_N = [
    ['Thanh Mộc Phàm Y', 'g1', [1, 0], 'Áo vải xanh thẫm đai nâu của đệ tử ngoại môn.',
      { robe: R('#0e2a2c', '#17403f', '#215652', '#2f6e66', '#44887c'), inner: R('#8a9488', '#b4bcae', '#d8ddd0'), trim: R('#0a1c1e', '#122c2e', '#1c3e3e', '#28524e'), sash: R('#4a3018', '#6e4a26', '#946a38'), lower: R('#0e2226', '#163236', '#1e4446', '#2a5654'), collar: '#c8cebc', tassel: '#946a38' },
      { belt: '#c89a50' }, [.05], { tv: .1 }],
    ['Xích Hỏa Đan Bào', 'g2', [1, 6], 'Đan bào phủ giáp đồng, đai đỏ của luyện đan sư Dược Cốc.',
      { robe: R('#241c14', '#3a2c1c', '#544028', '#705636', '#8c7046'), inner: R('#7a2a14', '#a8421c', '#d0662a'), trim: R('#181008', '#281c0e', '#3a2a16', '#4e3a20'), sash: R('#6a0c0c', '#a81c18', '#e03c28'), lower: R('#1c1612', '#2c241c', '#3e3228', '#524234'), collar: '#e0a040', tassel: '#e03c28' },
      { plate: ['#4a2c08', '#8a5c14', '#c89028', '#f4cc60'], chest: 1, hem: '#c89028', belt: '#e8b040', tails: '#c42a20' }, [.08, 'hoa', .12], { mp: .05 }],
    ['Huyền Thiết Bào', 'g3', [2, 0], 'Đạo bào xám lam, giáp vai huyền thiết, bao tay da.',
      { robe: R('#1c2636', '#2c3a50', '#40526c', '#586c88', '#748aa6'), inner: R('#8a94a4', '#b8c0cc', '#e2e8ee'), trim: R('#10161f', '#1a2230', '#263244', '#34425a'), sash: R('#14161a', '#22262c', '#343a42'), lower: R('#161e2c', '#222c3e', '#303c52', '#404e66'), collar: '#d0d8e4', tassel: '#748aa6' },
      { plate: ['#20242c', '#444c5a', '#727c8c', '#b4bece'], cuff: '#6a4426', belt: '#aab4c4' }, [.1], { def: .06, mpr: .18 }],
    ['Băng Tinh Hàn Y', 'g4', [2, 2], 'Áo trắng ánh ngọc như băng Hàn Tuyền.',
      { robe: R('#6a9e96', '#96c4bc', '#c0e0da', '#e2f4f0', '#ffffff'), inner: R('#7ac0b4', '#b0e0d8', '#e8fbf8'), trim: R('#2a6a62', '#3e8a80', '#5cb0a4', '#88d4c8'), sash: R('#2a7a70', '#44a498', '#72ccc0'), lower: R('#7aa8a2', '#a4ccc6', '#cce6e2', '#eefaf8'), collar: '#5cb0a4', tassel: '#44a498' },
      { hem: '#5cc8c0', belt: '#d8fffa', tails: '#8ae0d8', frost: '#ffffff' }, [.12, 'thuy', .18], { dodge: .1, slow: 1.5 }],
    ['Kim Lân Bảo Y', 'g5', [3, 0], 'Bảo y lam thẫm vảy kim lân, dải lụa vàng quấn vai.',
      { robe: R('#141240', '#201e60', '#2e2c82', '#403ea4', '#5856c4'), inner: R('#8a6a18', '#c09a2c', '#f0d060'), trim: R('#4a3408', '#7a5a10', '#b08a1c', '#e8c040'), sash: R('#7a5a10', '#b08a1c', '#e8c040'), lower: R('#0e0c30', '#18164a', '#242264', '#32307e'), collar: '#f0d060', tassel: '#40c080' },
      { plate: ['#5a4008', '#a07810', '#e0b428', '#fff088'], chest: 2, hem: '#e8c040', belt: '#fff088', ribbon: ['#a07810', '#f0c830'], gem: '#40e090' }, [.18], { def: .1 }],
    ['U Minh Quỷ Bào', 'g6', [3, 1], 'Bào đỏ đen của Thi Âm Tông, gai xương trên vai.',
      { robe: R('#1c0608', '#330a0e', '#4e1016', '#6e181e', '#92242a'), inner: R('#1a1014', '#2a1a20', '#40262e'), trim: R('#0a0406', '#14080a', '#200c10', '#301218'), sash: R('#14080a', '#2a0c10', '#4a1418'), lower: R('#14060a', '#240a0e', '#360e14', '#4a141a'), collar: '#a8303a', tassel: '#e04a4a' },
      { plate: ['#2a2024', '#5a4a4e', '#8a7a7c', '#d8ccc4'], spikes: 1, hem: '#8a1820', belt: '#c8b8b0', tails: '#6a1018', wisps: '#e0303a' }, [.2], { def: .1, kill: .04, mpr: .2 }],
    ['Thiên Cương Chiến Giáp', 'g7', [3, 3], 'Chiến giáp đồng nâu cổ lông thú, ngọc lục trước ngực.',
      { robe: R('#2a1a0e', '#442c18', '#604022', '#7e562e', '#9c6e3c'), inner: R('#14402c', '#1e6044', '#2c845c'), trim: R('#1a1008', '#2c1c0e', '#402a14', '#563a1c'), sash: R('#14402c', '#1e6044', '#2c845c'), lower: R('#0e2a1e', '#163e2c', '#1e523a', '#28684a'), collar: '#d8c8a8', tassel: '#2c845c' },
      { plate: ['#3a240c', '#6e4818', '#a87428', '#e0ac50'], big: 1, chest: 2, hem: '#a87428', belt: '#e0ac50', fur: ['#8a7a64', '#d8ccb4'], gem: '#3ae0a0' }, [.22], { def: .16, reflect: .15 }],
    ['Tử Tiêu Lôi Bào', 'g8', [4, 0], 'Bào tím của lôi tu, điện quang quấn quanh người.',
      { robe: R('#1e0e3a', '#301a5a', '#46287e', '#603aa4', '#8258cc'), inner: R('#8a80b0', '#bcb4e0', '#eeeaff'), trim: R('#100820', '#1c1036', '#2a1a50', '#3a266a'), sash: R('#5a4a8a', '#8a7ac0', '#c4b8f0'), lower: R('#180a30', '#28144a', '#3a2068', '#4e2e88'), collar: '#e0d4ff', tassel: '#b080ff' },
      { plate: ['#2c2448', '#5a4c8c', '#9484c8', '#e4dcff'], spikes: 1, hem: '#b488ff', belt: '#e0d4ff', tails: '#7a48c8', bolts: ['#d8b8ff', '#ffffff'] }, [.25], { def: .1, mpr: .3, reflect: .1, run: .2 }],
    ['Thanh Liên Kiếm Y', 'g9', [4, 1], 'Kiếm y trắng ngọc viền sen xanh.',
      { robe: R('#3a7a6a', '#70ac98', '#a8d8c4', '#d4f2e4', '#f8fff8'), inner: R('#2a8a68', '#48b490', '#80dcb8'), trim: R('#0c4a38', '#146a4e', '#209068', '#38b888'), sash: R('#0c5a40', '#188a60', '#34bc88'), lower: R('#2a6a58', '#4a9280', '#78bca8', '#a8e0cc'), collar: '#f0d878', tassel: '#f0c850' },
      { petals: ['#1a7a58', '#40c090', '#c0ffe0'], hem: '#e8c858', belt: '#f0d878', ribbon: ['#1a8a64', '#60e0a8'], gem: '#60ffc0' }, [.27], { dodge: .15, def: .12, mpr: .2 }],
    ['Huyết Sát Ma Bào', 'g10', [4, 2], 'Ma bào đỏ đen của Huyết Luyện Tông.',
      { robe: R('#0e0406', '#1e070a', '#320a0e', '#4a0e12', '#681418'), inner: R('#5a0a0e', '#8a1418', '#c02428'), trim: R('#4a060a', '#780c10', '#a81a1c', '#d83428'), sash: R('#5a0608', '#960e10', '#d02018'), lower: R('#0a0204', '#160506', '#24080a', '#360c10'), collar: '#d83428', tassel: '#ff4a30' },
      { plate: ['#1a0406', '#480c10', '#881a1c', '#e05040'], big: 1, spikes: 1, chest: 1, hem: '#c01c20', belt: '#e03828', tails: '#90101a', wisps: '#ff3030', gem: '#ff5040' }, [.29], { def: .15, kill: .05 }],
    ['Cực Cảnh Huyết Y', 'g11', [5, 0], 'Huyết y đỏ thắm, lụa máu bay quanh thân.',
      { robe: R('#3a0408', '#68080e', '#981016', '#c81c20', '#f04038'), inner: R('#2a0a0c', '#481014', '#6a1a1e'), trim: R('#1a0204', '#2e0608', '#480a0e', '#661014'), sash: R('#14080a', '#2a1014', '#44181c'), lower: R('#2a0306', '#4a060a', '#700a10', '#980e14'), collar: '#f0c860', tassel: '#ffd870' },
      { hem: '#f0b848', belt: '#f0c860', tails: '#d01a20', ribbon: ['#90060c', '#f03030'], wisps: '#ff6050', gem: '#ffd060', cuff: '#2a1014' }, [.33], { def: .18, reflect: .15 }],
    ['Vạn Thú Linh Y', 'g12', [5, 1], 'Áo da linh thú cổ lông dày của Linh Thú Sơn.',
      { robe: R('#16240e', '#263a16', '#3a5422', '#527030', '#6e8e42'), inner: R('#6a4a22', '#9a7036', '#c89a50'), trim: R('#2a1a0a', '#442c12', '#60401c', '#805a2a'), sash: R('#4a2c10', '#744818', '#a46a26'), lower: R('#2a1c0e', '#402c16', '#5a3e20', '#76542c'), collar: '#f0e0b8', tassel: '#e09040' },
      { plate: ['#2e2010', '#6a5030', '#a88a58', '#f0e0b8'], spikes: 1, chest: 1, fur: ['#7a5a36', '#c8a46c'], hem: '#c89a50', belt: '#f0e0b8', tails: '#8a5a20', gem: '#a0ff50' }, [.32], { def: .15, kill: .04, mpr: .2 }],
    ['Tinh Thần Pháp Bào', 'g13', [5, 3], 'Pháp bào xanh đêm thêu sao, vòng tinh quang sau đầu.',
      { robe: R('#0a0c30', '#141a50', '#202a74', '#30409a', '#4a5cc0'), inner: R('#a88a40', '#d8b858', '#fff0a0'), trim: R('#4a3808', '#7a5c14', '#b08a24', '#e8c448'), sash: R('#6a5010', '#a88018', '#e0b430'), lower: R('#080a24', '#10143c', '#1a2058', '#262e76'), collar: '#fff0a0', tassel: '#ffe060' },
      { halo: ['#e8c448', '#fff8c0'], frost: '#fff4a0', hem: '#e8c448', belt: '#fff0a0', ribbon: ['#202a74', '#e8c448'], gem: '#80e0ff' }, [.33], { mp: .3, def: .18, dodge: .12, mpr: .3 }],
    ['Hư Không Đạo Bào', 'g14', [6, 0], 'Đạo bào hư không, hai vành nguyệt xanh sau lưng.',
      { robe: R('#061018', '#0e2034', '#183452', '#244c74', '#346a98'), inner: R('#2a6a8a', '#48a0c0', '#88e0f0'), trim: R('#04202c', '#083848', '#105868', '#1c8090'), sash: R('#0a4a60', '#147890', '#2cb0c8'), lower: R('#040a12', '#081422', '#102238', '#183250'), collar: '#a0f4ff', tassel: '#40e0f0' },
      { moon: ['#1c8090', '#80f0ff'], plate: ['#0c2838', '#1c5068', '#3c8ca8', '#b0f0ff'], frost: '#c8f8ff', hem: '#48d0e8', belt: '#a0f4ff', tails: '#1c7088', gem: '#c0ffff' }, [.34], { dodge: .18, def: .22, reflect: .15 }],
    ['Trấn Nhạc Thổ Linh Bào', 'g15', [2, 3], 'Bào vàng đất, giáp vai đồng, khóa hổ phách.',
      { robe: R('#4a3012', '#6e4a1e', '#96682c', '#bc8a40', '#dcb060'), inner: R('#b8a070', '#dcc898', '#f8ecc8'), trim: R('#2a180a', '#402812', '#5a3a1c', '#785028'), sash: R('#3a2210', '#5a381a', '#805228'), lower: R('#3c2810', '#5a3e1a', '#7c5826', '#a07636'), collar: '#f8ecc8', tassel: '#ffb040' },
      { plate: ['#4a3010', '#8a5e20', '#c89438', '#f8d880'], chest: 1, hem: '#e0a848', belt: '#f8d880', gem: '#ffa030' }, [.15, 'tho', .2], { def: .08, reflect: .08 }],
  ];
  // where each goes in OUTFITS: the seven of the first batch over the old realm robes; of the second, three over the next
  // realm robes and four after the sect uniforms (new places, so nobody's saved choice moves)
  const SLOT = [2, 3, 4, 5, 6, 7, 8, 9, 24, 25, 10, 26, 27, 11, 28];
  ROBES_N.forEach(([n, key, at, line, look, mark, st, gift], i) => {
    LOOK[key] = { ...look, gear: { ...mark, icon: i } };
    OUTFITS[SLOT[i]] = [n, key, at, line];
    OUT_ST[SLOT[i]] = [st[0], st[1], st[2], gift];
  });
  OUT_ST[12] = [.36, 'thuy', .3, { def: .18, atk: .2 }]; // Vấn Đỉnh keeps its old robe till the third batch: not weaker than Anh Biến's
  console.assert(OUTFITS.length === 29 && OUT_ST.length === 29 && OUTFITS.every(Boolean), 'gear robes');

  const IMG = tallImg('gear');
  const piece = (x, y, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); if (IMG.complete && IMG.naturalWidth) q.drawImage(IMG, x, y, w, h, 0, 0, w, h); return c; };
  const cache = {}, mem = (k, f) => IMG.complete && IMG.naturalWidth ? cache[k] || (cache[k] = f()) : f();
  window.gearRobeIcon = key => LOOK[key] && LOOK[key].gear && mem('r' + key, () => piece(LOOK[key].gear.icon * 34, 96, 34, 34));

  // [key, name, grade, kind, line, [r, s], price in bạc, hold, grip from the butt, height, gifts]
  const WEPS7 = [
    ['g_moc', 'Thanh Mộc Kiếm', 'Phàm phẩm', 'Kiếm', 'Kiếm gỗ linh ánh lục.', [1, 0], 200, 'kiem', 9, 64, { mul: 1.35, el: ['moc', .08] }, '#a8ffc8'],
    ['g_hoa', 'Xích Hỏa Đoản Đao', 'Phàm phẩm', 'Đoản đao', 'Đoản đao đỏ rực, chém ra lửa.', [1, 6], 600, 'kiem', 8, 50, { mul: 1.55, spd: 1.1, el: ['hoa', .1], burn: 1.5 }, '#ff8a40'],
    ['g_huyen', 'Huyền Thiết Trọng Kiếm', 'Linh phẩm', 'Trọng kiếm', 'Trọng kiếm đen khắc phù văn, nặng mà phá giáp.', [2, 0], 1500, 'kiem', 11, 74, { mul: 2.1, spd: .9, pen: .08 }, '#b4c4d8'],
    ['g_bang', 'Băng Tinh Hàn Phiến', 'Linh phẩm', 'Quạt', 'Quạt băng, quạt đâu chậm đấy.', [2, 2], 2600, 'quat', 7, 40, { mul: 2.2, spd: 1.15, el: ['thuy', .12], slow: 2 }, '#c0f0ff'],
    ['g_lan', 'Kim Lân Thương', 'Địa phẩm', 'Trường thương', 'Trường thương vàng, mũi vảy kim lân.', [3, 0], 4500, 'thuong', 34, 92, { mul: 2.6, spd: 1.05, pen: .12, beast: .15 }, '#ffe080'],
    ['g_uminh', 'U Minh Quỷ Phiên', 'Địa phẩm', 'Quỷ phiên', 'Phiên đầu lâu lửa ma, hút hồn trả linh lực.', [3, 1], 7000, 'thuong', 30, 88, { mul: 3.05, spd: .95, pen: .1, mp: .004 }, '#6affb0'],
    ['g_cuong', 'Thiên Cương Cự Phủ', 'Địa phẩm', 'Cự phủ', 'Cự phủ hai lưỡi, bổ một nhát chấn cả đất.', [3, 3], 11000, 'riu', 18, 74, { mul: 3.55, spd: .85, pen: .15, stun: .5, full: .1 }, '#f0c060'],
    ['g_loi', 'Tử Tiêu Lôi Kiếm', 'Thiên phẩm', 'Lôi kiếm', 'Kiếm tím quấn lôi điện, đánh trúng dễ tê liệt.', [4, 0], 16000, 'kiem', 14, 72, { mul: 3.6, spd: 1.2, stun: .5, pen: .08 }, '#c090ff'],
    ['g_lien', 'Thanh Liên Kiếm', 'Thiên phẩm', 'Liên kiếm', 'Kiếm ngọc xanh đài sen, chém liên hồi.', [4, 1], 23000, 'kiem', 13, 70, { mul: 4.35, spd: 1.25, mp: .003 }, '#60f0c0'],
    ['g_sat', 'Huyết Sát Ma Đao', 'Thiên phẩm', 'Ma đao', 'Ma đao đỏ sẫm, uống máu trả chủ.', [4, 2], 32000, 'kiem', 12, 76, { mul: 4.6, spd: 1.1, pen: .15, leech: .007 }, '#ff3838'],
    ['g_kich', 'Cực Cảnh Huyết Kích', 'Thiên phẩm', 'Trường kích', 'Huyết kích một ngạnh trăng, khắc tinh của boss.', [5, 0], 44000, 'thuong', 36, 96, { mul: 5, pen: .2, leech: .006, boss: .25 }, '#ff5040'],
    ['g_roi', 'Vạn Thú Linh Tiên', 'Tiên phẩm', 'Linh tiên', 'Roi linh cuộn như mãng, trói chân con mồi.', [5, 1], 58000, 'quat', 8, 58, { mul: 5.1, spd: 1.2, slow: 2.5 }, '#80f080'],
    ['g_truong', 'Tinh Thần Trượng', 'Tiên phẩm', 'Pháp trượng', 'Trượng đầu tinh tú, linh lực cuộn về theo từng đòn.', [5, 3], 75000, 'thuong', 32, 90, { mul: 6, spd: 1.05, mp: .005, slow: 1.5 }, '#90d8ff'],
    ['g_dao', 'Hư Không Phá Giới Đao', 'Tiên phẩm', 'Đại đao', 'Đại đao xẻ hư không, phá giáp cực mạnh.', [6, 0], 100000, 'kiem', 14, 84, { mul: 6.6, spd: 1.1, pen: .25, boss: .45 }, '#80f0ff'],
    ['g_nhac', 'Trấn Nhạc Đồng Chùy', 'Linh phẩm', 'Chiến chùy', 'Chùy đồng đúc hình núi, nện xuống là đất rung.', [2, 3], 3500, 'riu', 16, 80, { mul: 2.4, spd: .92, pen: .1, stun: .3 }, '#ffc060'],
  ];
  const W = Object.fromEntries(WEPS7.map((w, i) => [w[0], { i, at: w[5], price: w[6], kind: w[7], grip: w[8], h: w[9], g: w[10], col: w[11] }]));
  window.GEAR_WEP = W;
  window.GEAR14 = WEPS7.map((w, i) => ({ wep: w[0], out: SLOT[i], at: ROBES_N[i][2] })); // step by step: the weapon, the robe's place in OUTFITS, the realm of both
  console.assert(WEPS7.every((w, i) => w[5].join() === ROBES_N[i][2].join()) && ROBES_N.every(r => !r[7].atk && !r[7].leech && !r[7].boss), 'gear steps');
  const pct = x => Math.round(x * 100) + '%';
  window.gearText = (k, g = W[k] && W[k].g) => { if (!g) return '';
    return [g.spd ? `tốc đánh ${g.spd > 1 ? '+' : ''}${pct(g.spd - 1)}` : '', g.el ? `+${pct(g.el[1])} sát thương hệ ${({ moc: 'Mộc', hoa: 'Hỏa', thuy: 'Thủy' })[g.el[0]]}` : '', g.burn ? 'thiêu đốt' : '', g.pen ? `phá giáp +${pct(g.pen)}` : '', g.leech ? 'hút máu' : '', g.boss ? `+${pct(g.boss)} lên boss` : '', g.slow ? 'làm chậm' : '', g.beast ? `+${pct(g.beast)} lên yêu thú` : '', g.mp ? 'đánh trúng hồi linh lực' : '', g.stun ? 'làm choáng' : '', g.full ? `+${pct(g.full)} khi đầy máu` : ''].filter(Boolean).join(' · '); };
  for (const [k, n, grade, kind, line, at, price, , , , g, col] of WEPS7) CX_WEP.push([k, n, grade, kind, 200, `x${g.mul} sát thương`, line, `Binh Khí Các của phái, ${price} bạc.`, col]);

  // the weapon upright at k times its drawn size
  const art = (k, z) => mem('a' + k + z, () => { const w = W[k], src = piece(w.i * 64 + 8, 96 - w.h, 48, w.h), c = document.createElement('canvas'); c.width = Math.round(48 * z); c.height = Math.round(w.h * z); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, c.width, c.height); return c; });
  const icon = k => mem('i' + k, () => { const b = art(k, 1), c = document.createElement('canvas'); c.width = c.height = 34; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.translate(17, 17);
    const fan = W[k].kind === 'quat', z = fan ? 32 / Math.max(48, b.height) : 42 / b.height; if (!fan) q.rotate(Math.PI / 4); q.drawImage(b, -b.width * z / 2, -b.height * z / 2, b.width * z, b.height * z); return c; });
  const w4 = weapon, s4 = window.weaponSmall, h4 = window.heldWeapon;
  weapon = (k, vert = false) => !W[k] ? w4(k, vert) : vert ? art(k, 1) : icon(k);
  window.weaponSmall = k => !W[k] ? s4(k) : art(k, .55);
  window.heldWeapon = k => { const w = W[k]; if (!w) return h4(k); const c = w.col; return { img: art(k, 1), grip: w.grip, kind: w.kind, grade: w.i < 2 ? 1 : w.i < 4 || w.i === 14 ? 2 : w.i < 10 ? 3 : 4, col: [c, c, c] }; };
}
// the marks of a robe on the tall figure, placed from the part map of the frame (so every pose and both sexes carry them)
function tallGear(c, m, sx, sy, view) {
  const M = tallPixels('tall_map'), W = TALL.FW, H = TALL.FH, q = c.getContext('2d');
  const part = (x, y) => { const i = ((sy + y) * M.w + sx + x) * 4; return M.d[i + 3] ? M.d[i] / 20 | 0 : 0; };
  const robe = p => p === 3 || p === 4 || p === 5 || p === 6;
  const span = y => { let l = -1, r = -1; for (let x = 0; x < W; x++) if (robe(part(x, y))) { if (l < 0) l = x; r = x; } return [l, r]; };
  let top = -1; for (let y = 34; y < H - 30 && top < 0; y++) { const [l, r] = span(y); let n = 0; for (let x = 0; x < W; x++) if (robe(part(x, y))) n++; if (l >= 0 && r - l >= 13 && n >= 8) top = y; } // the shoulders; the hair above holds stray cloth pixels
  if (top < 0) return c;
  let belt = -1; for (let y = top + 6; y < H - 20 && belt < 0; y++) { let n = 0; for (let x = 0; x < W; x++) if (part(x, y) === 6) n++; if (n >= 4) belt = y; }
  if (belt < 0) belt = top + 18;
  const [l, r] = span(top + 2), cx = Math.round((l + r) / 2), side = view === 2, front = view === 0;
  const px = (x, y, col, w = 1, h = 1) => { q.fillStyle = col; q.fillRect(x, y, w, h); };
  const over = (x, y, col) => { if (x >= 0 && x < W && y >= 0 && y < H && robe(part(x, y))) px(x, y, col); };
  const behind = f => { q.save(); q.globalCompositeOperation = 'destination-over'; f(); q.restore(); };
  if (m.chest) for (let y = top + 3; y < belt - 1; y++) { const [a, b] = span(y), half = side ? 4 : m.chest > 1 ? 7 : 6; for (let x = Math.max(a + 2, cx - half); x <= Math.min(b - 2, cx + half); x++) { const s = (x + (y >> 1) * 2) % 4; if (y % 2 === 0) over(x, y, s ? m.plate[2] : m.plate[3]); else over(x, y, s === 2 ? m.plate[0] : m.plate[1]); } }
  if (m.hem) { for (let x = 0; x < W; x++) for (let y = H - 2; y > belt + 8; y--) { const p = part(x, y); if (p === 3 || p === 4) { px(x, y - 1, m.hem, 1, 2); break; } } }
  if (m.belt) { for (let x = 0; x < W; x++) if (part(x, belt) === 6) px(x, belt, m.belt); if (front) { px(cx - 1, belt - 1, m.belt, 3, 4); } }
  if (m.cuff) for (let y = belt - 4; y < belt + 3; y++) { const [a, b] = span(y); if (a >= 0) { px(a, y, m.cuff, 3, 1); if (!side) px(b - 2, y, m.cuff, 3, 1); } }
  if (m.gem && front) { px(cx - 1, top + 8, '#1a1408', 4, 5); px(cx, top + 9, m.gem, 2, 3); px(cx, top + 9, '#ffffff'); }
  if (m.frost) for (const [dx, dy] of [[-6, 9], [4, 15], [-3, 27], [7, 31], [-8, 36], [2, 40]]) over(cx + dx, top + dy, m.frost);
  if (m.tails && !side) for (const d of [-3, 2]) { for (let k = 0; k < 20; k++) px(cx + d + (k > 10 ? Math.sign(d) : 0), belt + 3 + k, k % 6 === 5 ? m.belt || m.tails : m.tails, 2, 1); }
  if (m.plate) { const P = m.plate, big = m.big ? 1 : 0, ends = side ? [[cx, 1]] : [[l + 1, -1], [r - 1, 1]];
    for (const [ex, d] of ends) { const w = 9 + big * 2, x0 = Math.round(ex - w / 2 + d), y0 = top - 2 - big;
      px(x0 + 1, y0, '#140e0a', w - 2, 1); px(x0, y0 + 1, '#140e0a', w, 6 + big);
      px(x0 + 1, y0 + 1, P[3], w - 2, 1); px(x0 + 1, y0 + 2, P[2], w - 2, 2); px(x0 + 1, y0 + 4, P[1], w - 2, 1); px(x0 + 1, y0 + 5, P[2], w - 2, 1); px(x0 + 1, y0 + 6, P[0], w - 2, 1 + big);
      if (m.spikes || m.big) for (const k of m.spikes ? [1, 4, 7] : [2, 7]) { const hx = x0 + (d < 0 ? k : w - 1 - k), n = m.spikes ? 4 : 3; for (let j = 1; j <= n; j++) px(hx + (j > 2 ? d : 0), y0 - j, P[j === n ? 3 : 2], j < 2 ? 2 : 1, 1); } } }
  if (m.fur) { const F = m.fur, half = side ? 6 : 9; for (let x = -half; x <= half; x++) { if (!side && front && Math.abs(x) < 3) continue; const y = top - 1 + (Math.abs(x) > half - 3 ? 1 : 0); px(cx + x, y, F[x & 1], 1, 3 + (x & 1)); } }
  if (m.ribbon) behind(() => { const [a, b] = m.ribbon; for (const d of side ? [-1] : [-1, 1]) for (let k = 0; k <= 40; k++) { const t = k / 40, x = Math.round(cx + d * (5 + Math.sin(t * 2.6) * 15)), y = Math.round(top - 1 + t * t * 40 - Math.sin(t * 3.14) * 12); px(x, y, t % .2 < .1 ? b : a, 2, 2); } });
  if (m.wisps) behind(() => { for (const [dx, dy, n] of [[-15, 14, 6], [14, 6, 8], [-13, 40, 7], [15, 34, 5], [-9, 2, 4]]) for (let j = 0; j < n; j++) px(cx + dx + (j % 3) - 1, top + dy - j, j < 2 ? m.wisps : '#7a1018', j < n - 2 ? 2 : 1, 1); });
  if (m.petals) for (const [ex, d] of side ? [[cx, 1]] : [[l + 1, -1], [r - 1, 1]]) { const P = m.petals; for (const [dx, h] of [[-4, 4], [0, 6], [4, 4]]) for (let j = 0; j < h; j++) { const w = j < 2 ? 3 : j < h - 1 ? 2 : 1; px(ex + dx + (dx ? Math.sign(dx) * (j >> 1) : 0) - (w >> 1) + d, top + 3 - j, j === h - 1 ? P[2] : j < 2 ? P[0] : P[1], w, 1); } }
  if (m.bolts) behind(() => { for (const [x0, y0, d] of [[-16, 2, -1], [15, 10, 1], [-14, 30, -1], [14, 36, 1]]) { let x = cx + x0, y = top + y0; for (let j = 0; j < 9; j++) { px(x, y, j % 4 ? m.bolts[0] : m.bolts[1], 2, 1); y++; x += (j % 4 < 2 ? d : -d); } } });
  if (m.halo) behind(() => { const [a, b] = m.halo, hy = top - 16; for (let k = 0; k < 48; k++) { const t = k / 48 * 6.283; px(Math.round(cx + Math.cos(t) * (side ? 8 : 15)), Math.round(hy + Math.sin(t) * 15), k % 6 ? a : b, k % 6 ? 1 : 2, k % 6 ? 1 : 2); } for (let k = 0; k < 8; k++) { const t = k / 8 * 6.283; px(Math.round(cx + Math.cos(t) * (side ? 10 : 18)), Math.round(hy + Math.sin(t) * 18), b, 2, 2); } });
  if (m.moon) behind(() => { const [a, b] = m.moon; for (const d of side ? [-1] : [-1, 1]) for (let k = 0; k <= 30; k++) { const t = k / 30, an = -1.5 + t * 2.6, x = cx + d * (6 + Math.cos(an) * 14), y = top - 4 + Math.sin(an) * 15, w = 1 + Math.round(Math.sin(t * 3.14) * 3); px(Math.round(d > 0 ? x : x - w), Math.round(y), t > .25 && t < .75 ? b : a, w, 2); } });
  return c;
}
