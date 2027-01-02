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
      { plate: ['#5a4008', '#a07810', '#e0b428', '#fff088'], chest: 2, hem: '#e8c040', belt: '#fff088', ribbon: ['#a07810', '#f0c830'], gem: '#40e090' }, [.18, 'kim', .2], { def: .1, mp: .06 }],
    ['U Minh Quỷ Bào', 'g6', [3, 1], 'Bào đỏ đen của Âm Phiến Phái, gai xương trên vai.',
      { robe: R('#1c0608', '#330a0e', '#4e1016', '#6e181e', '#92242a'), inner: R('#1a1014', '#2a1a20', '#40262e'), trim: R('#0a0406', '#14080a', '#200c10', '#301218'), sash: R('#14080a', '#2a0c10', '#4a1418'), lower: R('#14060a', '#240a0e', '#360e14', '#4a141a'), collar: '#a8303a', tassel: '#e04a4a' },
      { plate: ['#2a2024', '#5a4a4e', '#8a7a7c', '#d8ccc4'], spikes: 1, cape: ['#0e0608', '#1e0c10', '#6a1018'], hem: '#8a1820', belt: '#c8b8b0', tails: '#6a1018', wisps: '#e0303a' }, [.2], { def: .1, kill: .04, mpr: .2 }],
    ['Thiên Cương Chiến Giáp', 'g7', [3, 3], 'Chiến giáp đồng nâu cổ lông thú, ngọc lục trước ngực.',
      { robe: R('#2a1a0e', '#442c18', '#604022', '#7e562e', '#9c6e3c'), inner: R('#14402c', '#1e6044', '#2c845c'), trim: R('#1a1008', '#2c1c0e', '#402a14', '#563a1c'), sash: R('#14402c', '#1e6044', '#2c845c'), lower: R('#0e2a1e', '#163e2c', '#1e523a', '#28684a'), collar: '#d8c8a8', tassel: '#2c845c' },
      { plate: ['#3a240c', '#6e4818', '#a87428', '#e0ac50'], big: 1, chest: 2, hem: '#a87428', belt: '#e0ac50', fur: ['#8a7a64', '#d8ccb4'], gem: '#3ae0a0' }, [.22, 'tho', .15], { def: .16, reflect: .15, mpr: .15 }],
    ['Tử Tiêu Lôi Bào', 'g8', [4, 0], 'Bào tím của lôi tu, điện quang quấn quanh người.',
      { robe: R('#1e0e3a', '#301a5a', '#46287e', '#603aa4', '#8258cc'), inner: R('#8a80b0', '#bcb4e0', '#eeeaff'), trim: R('#100820', '#1c1036', '#2a1a50', '#3a266a'), sash: R('#5a4a8a', '#8a7ac0', '#c4b8f0'), lower: R('#180a30', '#28144a', '#3a2068', '#4e2e88'), collar: '#e0d4ff', tassel: '#b080ff' },
      { plate: ['#2c2448', '#5a4c8c', '#9484c8', '#e4dcff'], spikes: 1, hem: '#b488ff', belt: '#e0d4ff', tails: '#7a48c8', bolts: ['#d8b8ff', '#ffffff'] }, [.25], { def: .1, mpr: .3, reflect: .1, run: .2 }],
    ['Thanh Liên Kiếm Y', 'g9', [4, 1], 'Kiếm y trắng ngọc viền sen xanh.',
      { robe: R('#3a7a6a', '#70ac98', '#a8d8c4', '#d4f2e4', '#f8fff8'), inner: R('#2a8a68', '#48b490', '#80dcb8'), trim: R('#0c4a38', '#146a4e', '#209068', '#38b888'), sash: R('#0c5a40', '#188a60', '#34bc88'), lower: R('#2a6a58', '#4a9280', '#78bca8', '#a8e0cc'), collar: '#f0d878', tassel: '#f0c850' },
      { petals: ['#1a7a58', '#40c090', '#c0ffe0'], hem: '#e8c858', belt: '#f0d878', ribbon: ['#1a8a64', '#60e0a8'], gem: '#60ffc0' }, [.27, 'moc', .2], { dodge: .15, def: .12, mpr: .2 }],
    ['Huyết Sát Ma Bào', 'g10', [4, 2], 'Ma bào đỏ đen của Huyết Luyện Tông.',
      { robe: R('#0e0406', '#1e070a', '#320a0e', '#4a0e12', '#681418'), inner: R('#5a0a0e', '#8a1418', '#c02428'), trim: R('#4a060a', '#780c10', '#a81a1c', '#d83428'), sash: R('#5a0608', '#960e10', '#d02018'), lower: R('#0a0204', '#160506', '#24080a', '#360c10'), collar: '#d83428', tassel: '#ff4a30' },
      { plate: ['#1a0406', '#480c10', '#881a1c', '#e05040'], big: 1, spikes: 1, chest: 1, hem: '#c01c20', belt: '#e03828', tails: '#90101a', wisps: '#ff3030', gem: '#ff5040', cape: ['#1a0406', '#3a0a0e', '#a01a1c'] }, [.29, 'hoa', .2], { def: .15, kill: .05, reflect: .1, mpr: .2 }],
    ['Cực Cảnh Huyết Y', 'g11', [5, 0], 'Huyết y đỏ thắm, lụa máu bay quanh thân.',
      { robe: R('#3a0408', '#68080e', '#981016', '#c81c20', '#f04038'), inner: R('#2a0a0c', '#481014', '#6a1a1e'), trim: R('#1a0204', '#2e0608', '#480a0e', '#661014'), sash: R('#14080a', '#2a1014', '#44181c'), lower: R('#2a0306', '#4a060a', '#700a10', '#980e14'), collar: '#f0c860', tassel: '#ffd870' },
      { hem: '#f0b848', belt: '#f0c860', tails: '#d01a20', ribbon: ['#90060c', '#f03030'], wisps: '#ff6050', gem: '#ffd060', cuff: '#2a1014' }, [.33, 'hoa', .22], { def: .18, reflect: .15, kill: .04, mpr: .2 }],
    ['Vạn Thú Linh Y', 'g12', [5, 1], 'Áo da linh thú cổ lông dày của Linh Thú Sơn.',
      { robe: R('#16240e', '#263a16', '#3a5422', '#527030', '#6e8e42'), inner: R('#6a4a22', '#9a7036', '#c89a50'), trim: R('#2a1a0a', '#442c12', '#60401c', '#805a2a'), sash: R('#4a2c10', '#744818', '#a46a26'), lower: R('#2a1c0e', '#402c16', '#5a3e20', '#76542c'), collar: '#f0e0b8', tassel: '#e09040' },
      { plate: ['#2e2010', '#6a5030', '#a88a58', '#f0e0b8'], spikes: 1, chest: 1, fur: ['#7a5a36', '#c8a46c'], hem: '#c89a50', belt: '#f0e0b8', tails: '#8a5a20', gem: '#a0ff50' }, [.32, 'moc', .22], { def: .15, kill: .04, mpr: .2, run: .15 }],
    ['Tinh Thần Pháp Bào', 'g13', [5, 3], 'Pháp bào xanh đêm thêu sao, vòng tinh quang sau đầu.',
      { robe: R('#0a0c30', '#141a50', '#202a74', '#30409a', '#4a5cc0'), inner: R('#a88a40', '#d8b858', '#fff0a0'), trim: R('#4a3808', '#7a5c14', '#b08a24', '#e8c448'), sash: R('#6a5010', '#a88018', '#e0b430'), lower: R('#080a24', '#10143c', '#1a2058', '#262e76'), collar: '#fff0a0', tassel: '#ffe060' },
      { halo: ['#e8c448', '#fff8c0'], frost: '#fff4a0', hem: '#e8c448', belt: '#fff0a0', ribbon: ['#202a74', '#e8c448'], gem: '#80e0ff' }, [.33, 'thuy', .25], { mp: .3, def: .18, dodge: .12, mpr: .3, reflect: .1 }],
    ['Hư Không Đạo Bào', 'g14', [6, 0], 'Đạo bào hư không, hai vành nguyệt xanh sau lưng.',
      { robe: R('#061018', '#0e2034', '#183452', '#244c74', '#346a98'), inner: R('#2a6a8a', '#48a0c0', '#88e0f0'), trim: R('#04202c', '#083848', '#105868', '#1c8090'), sash: R('#0a4a60', '#147890', '#2cb0c8'), lower: R('#040a12', '#081422', '#102238', '#183250'), collar: '#a0f4ff', tassel: '#40e0f0' },
      { moon: ['#1c8090', '#80f0ff'], cape: ['#081826', '#12304a', '#2cb0c8'], plate: ['#0c2838', '#1c5068', '#3c8ca8', '#b0f0ff'], frost: '#c8f8ff', hem: '#48d0e8', belt: '#a0f4ff', tails: '#1c7088', gem: '#c0ffff' }, [.34, 'kim', .25], { dodge: .18, def: .22, reflect: .15, mpr: .2, run: .15 }],
    ['Trấn Nhạc Thổ Linh Bào', 'g15', [2, 3], 'Bào vàng đất, giáp vai đồng, khóa hổ phách.',
      { robe: R('#4a3012', '#6e4a1e', '#96682c', '#bc8a40', '#dcb060'), inner: R('#b8a070', '#dcc898', '#f8ecc8'), trim: R('#2a180a', '#402812', '#5a3a1c', '#785028'), sash: R('#3a2210', '#5a381a', '#805228'), lower: R('#3c2810', '#5a3e1a', '#7c5826', '#a07636'), collar: '#f8ecc8', tassel: '#ffb040' },
      { plate: ['#4a3010', '#8a5e20', '#c89438', '#f8d880'], chest: 1, hem: '#e0a848', belt: '#f8d880', gem: '#ffa030' }, [.15, 'tho', .2], { def: .08, reflect: .08, mpr: .12 }],
  ];
  // where each goes in OUTFITS: the seven of the first batch over the old realm robes; of the second, three over the next
  // realm robes and four after the sect uniforms (new places, so nobody's saved choice moves)
  const SLOT = [2, 3, 4, 5, 6, 7, 8, 9, 24, 25, 10, 26, 27, 11, 28];
  ROBES_N.forEach(([n, key, at, line, look, mark, st, gift], i) => {
    LOOK[key] = { ...look, cut: key === 'g7' || key === 'g12' ? 'vo' : '', gear: { ...mark, icon: i } };
    OUTFITS[SLOT[i]] = [n, key, at, line];
    OUT_ST[SLOT[i]] = [st[0], st[1], st[2], gift];
  });
  OUT_ST[12] = [.36, 'thuy', .3, { def: .18, atk: .2, mpr: .2 }]; // Vấn Đỉnh keeps its old robe till the third batch: not weaker than Anh Biến's
  console.assert(OUTFITS.length === 29 && OUT_ST.length === 29 && OUTFITS.every(Boolean), 'gear robes');
  // chapter III's two new robes (KE-HOACH-CHUONG-3.md, đợt 5): not steps of the sheet (GEAR14), so no beast's roll drops them;
  // one is put together from shards, one comes from the Băng Hoàng (ch3end.js). Places 29 and 30
  [['Sở Cổ Chiến Giáp', 'g16', 'Giáp đồng của cấm vệ Sở cung, ghép lại từ mảnh vỡ.',
    { robe: R('#1a0a08', '#2e1410', '#4a2018', '#6a2e20', '#8c4430'), inner: R('#1a1410', '#2c2018', '#44301e'), trim: R('#140c04', '#2a1a08', '#4a3010', '#6a4a18'), sash: R('#4a0a0c', '#7a1418', '#a82420'), lower: R('#140806', '#241008', '#361a10', '#4a2418'), collar: '#e8c060', tassel: '#c83a2a' },
    { plate: ['#2a1a08', '#6a4a14', '#a87c28', '#e8c060'], big: 1, chest: 2, hem: '#a87c28', belt: '#e8c060', tails: '#6a1018', gem: '#ff6040' }, [.32, 'kim', .22, { def: .18, reflect: .12, mpr: .18 }]],
  ['Băng Hoàng Tuyết Bào', 'g17', 'Bào trắng của Hàn Uyên Băng Hoàng, đứng yên cũng có tuyết rơi quanh thân.',
    { robe: R('#3a6a90', '#6a9cc0', '#a0cce4', '#d4ecf8', '#ffffff'), inner: R('#1a3a68', '#2a5a90', '#4a84c0'), trim: R('#102a48', '#1c4468', '#2c6490', '#4890c0'), sash: R('#1c4a78', '#2c6ca0', '#58a0d0'), lower: R('#5a88a8', '#88b0cc', '#b8d8ec', '#e4f4fc'), collar: '#a0e0ff', tassel: '#60d0ff' },
    { plate: ['#1a3a5a', '#4a7ca8', '#9cc8e8', '#f0fcff'], spikes: 1, cape: ['#0e2440', '#1c3c60', '#a0e0ff'], frost: '#ffffff', hem: '#a0e0ff', belt: '#f0fcff', gem: '#60d0ff' }, [.36, 'thuy', .3, { def: .18, dodge: .12, mpr: .25, run: .15 }]],
  ].forEach(([n, key, line, look, mark, st], i) => { LOOK[key] = { ...look, cut: '', gear: mark }; OUTFITS[29 + i] = [n, key, 'drop', line]; OUT_ST[29 + i] = st; DROP_NEED[29 + i] = [5, 0]; });
  // chapter IV's two new robes (ch4.js gives them): places 31 and 32
  [['Niết Bàn Hỏa Y', 'g18', 'Áo đỏ thêu phượng, tàn lửa bay quanh thân, ghép từ lông Xích Tước.',
    { robe: R('#3a0604', '#6a100a', '#a82010', '#e04418', '#ff8a30'), inner: R('#5a2a08', '#8a4a10', '#c07820'), trim: R('#4a2a04', '#8a5808', '#d09a20', '#ffe070'), sash: R('#2a0404', '#540a08', '#8a1810'), lower: R('#2a0604', '#480c08', '#6a160e', '#902818'), collar: '#ffd860', tassel: '#ff7a20' },
    { plate: ['#3a1004', '#8a3008', '#d06818', '#ffc050'], big: 1, cape: ['#4a0804', '#8a1808', '#ff8a20'], frost: '#ffb040', hem: '#ffd060', belt: '#ffe080', gem: '#ff5020' }, [.38, 'hoa', .3, { def: .2, mpr: .25, reflect: .14, kill: .04 }]],
  ['Thiên Lôi Chiến Giáp', 'g19', 'Chiến giáp của Thiên Lôi Điện Chủ, sấm chạy dọc từng phiến.',
    { robe: R('#140c2c', '#221650', '#382478', '#5438a8', '#7a58d8'), inner: R('#0c0818', '#181030', '#281c4c'), trim: R('#2a2048', '#4a3a80', '#8a78c8', '#d8ccff'), sash: R('#3a2a6a', '#5a44a0', '#8a70d8'), lower: R('#0c0820', '#181038', '#281a54', '#3a2874'), collar: '#d8ccff', tassel: '#a080ff' },
    { plate: ['#241850', '#4a34a0', '#8a6ae0', '#e4d8ff'], spikes: 1, big: 1, chest: 2, cape: ['#0c0820', '#201448', '#a080ff'], frost: '#c8b0ff', hem: '#b49aff', belt: '#f0e8ff', gem: '#ffffff' }, [.42, 'kim', .3, { def: .22, dodge: .14, reflect: .15, mpr: .3, run: .18 }]],
  ].forEach(([n, key, line, look, mark, st], i) => { LOOK[key] = { ...look, cut: '', gear: mark }; OUTFITS[31 + i] = [n, key, 'drop', line]; OUT_ST[31 + i] = st; DROP_NEED[31 + i] = [6, i]; });

  const IMG = tallImg('gear');
  const piece = (x, y, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); if (IMG.complete && IMG.naturalWidth) q.drawImage(IMG, x, y, w, h, 0, 0, w, h); return c; };
  const cache = {}, mem = (k, f) => IMG.complete && IMG.naturalWidth ? cache[k] || (cache[k] = f()) : f();
  window.gearRobeIcon = key => LOOK[key] && LOOK[key].gear && LOOK[key].gear.icon !== undefined && mem('r' + key, () => piece(LOOK[key].gear.icon * 34, 96, 34, 34));

  // [key, name, grade, kind, line, [r, s], price in bạc, hold, grip from the butt, height, gifts]
  const WEPS7 = [
    ['g_moc', 'Thanh Mộc Kiếm', 'Phàm phẩm', 'Kiếm', 'Kiếm gỗ linh ánh lục.', [1, 0], 200, 'kiem', 9, 64, { mul: 1.35, el: ['moc', .08] }, '#a8ffc8'],
    ['g_hoa', 'Xích Hỏa Đoản Đao', 'Phàm phẩm', 'Đoản đao', 'Đoản đao đỏ rực, chém ra lửa.', [1, 6], 600, 'kiem', 8, 50, { mul: 1.55, spd: 1.1, el: ['hoa', .1], burn: 1.5 }, '#ff8a40'],
    ['g_huyen', 'Huyền Thiết Trọng Kiếm', 'Linh phẩm', 'Trọng kiếm', 'Trọng kiếm bản rộng, lòng đồng nâu khắc vân hổ phách, nặng mà phá giáp.', [2, 0], 1500, 'kiem', 11, 74, { mul: 2.1, spd: .9, pen: .08, stun: .2 }, '#b4c4d8'],
    ['g_bang', 'Băng Tinh Hàn Phiến', 'Linh phẩm', 'Quạt', 'Quạt băng, quạt đâu chậm đấy.', [2, 2], 2600, 'quat', 7, 40, { mul: 2.2, spd: 1.15, el: ['thuy', .12], slow: 2, pen: .05 }, '#c0f0ff'],
    ['g_lan', 'Kim Lân Thương', 'Địa phẩm', 'Trường thương', 'Trường thương vàng, mũi vảy kim lân.', [3, 0], 4500, 'thuong', 34, 92, { mul: 2.6, spd: 1.05, pen: .12, beast: .15, el: ['kim', .08] }, '#ffe080'],
    ['g_uminh', 'U Minh Quỷ Phiên', 'Địa phẩm', 'Quỷ phiên', 'Phiên đầu lâu lửa ma, hút hồn trả linh lực.', [3, 1], 7000, 'thuong', 30, 88, { mul: 3.05, spd: .95, pen: .1, mp: .004, slow: 1.2 }, '#6affb0'],
    ['g_cuong', 'Thiên Cương Cự Phủ', 'Địa phẩm', 'Cự phủ', 'Cự phủ hai lưỡi, bổ một nhát chấn cả đất.', [3, 3], 11000, 'riu', 18, 74, { mul: 3.55, spd: .85, pen: .15, stun: .5, full: .1, el: ['tho', .1] }, '#f0c060'],
    ['g_loi', 'Tử Tiêu Lôi Luân', 'Thiên phẩm', 'Lôi luân', 'Vòng thép sáu lưỡi sét quấn lôi điện, đánh trúng dễ tê liệt.', [4, 0], 16000, 'kiem', 25, 50, { mul: 3.6, spd: 1.2, stun: .5, pen: .08, el: ['kim', .12], boss: .08 }, '#c090ff'],
    ['g_lien', 'Thanh Liên Tán', 'Thiên phẩm', 'Linh tán', 'Tán lụa ngọc viền cánh sen, xoay một vòng chém liên hồi.', [4, 1], 23000, 'kiem', 13, 70, { mul: 4.35, spd: 1.25, mp: .003, el: ['moc', .12], pen: .06, slow: 1.2 }, '#60f0c0'],
    ['g_sat', 'Huyết Sát Ma Đao', 'Thiên phẩm', 'Ma đao', 'Ma đao đỏ sẫm, uống máu trả chủ.', [4, 2], 32000, 'kiem', 12, 76, { mul: 4.6, spd: 1.1, pen: .15, leech: .007, burn: 1.5, beast: .1, boss: .08 }, '#ff3838'],
    ['g_kich', 'Cực Cảnh Huyết Kích', 'Thiên phẩm', 'Trường kích', 'Huyết kích một ngạnh trăng, khắc tinh của boss.', [5, 0], 44000, 'thuong', 36, 96, { mul: 5, pen: .2, leech: .006, boss: .25, burn: 2, full: .1 }, '#ff5040'],
    ['g_roi', 'Vạn Thú Linh Tiên', 'Tiên phẩm', 'Linh tiên', 'Roi linh cuộn như mãng, trói chân con mồi.', [5, 1], 58000, 'quat', 8, 58, { mul: 5.1, spd: 1.2, slow: 2.5, beast: .25, pen: .1, stun: .4, leech: .004 }, '#80f080'],
    ['g_truong', 'Tinh Thần Trượng', 'Tiên phẩm', 'Pháp trượng', 'Trượng đầu tinh tú, linh lực cuộn về theo từng đòn.', [5, 3], 75000, 'thuong', 32, 90, { mul: 6, spd: 1.05, mp: .005, slow: 1.5, el: ['thuy', .15], boss: .15, stun: .4, pen: .1 }, '#90d8ff'],
    ['g_dao', 'Hư Không Phá Giới Đao', 'Tiên phẩm', 'Đại đao', 'Đại đao xẻ hư không, phá giáp cực mạnh.', [6, 0], 100000, 'kiem', 14, 84, { mul: 6.6, spd: 1.1, pen: .25, boss: .45, slow: 1.5, stun: .5, mp: .004, beast: .2 }, '#80f0ff'],
    ['g_nhac', 'Trấn Nhạc Đồng Chùy', 'Linh phẩm', 'Chiến chùy', 'Chùy đồng đúc hình núi, nện xuống là đất rung.', [2, 3], 3500, 'riu', 16, 80, { mul: 2.4, spd: .92, pen: .1, stun: .3, el: ['tho', .1], full: .08 }, '#ffc060'],
  ];
  const W = Object.fromEntries(WEPS7.map((w, i) => [w[0], { i, at: w[5], price: w[6], kind: w[7], grip: w[8], h: w[9], g: w[10], col: w[11] }]));
  window.GEAR_WEP = W;
  // chapter III's two new weapons; only: neither sold nor dropped by the roll (ch3end.js gives them)
  const ONLY3 = [
    ['g_sovuong', 'Sở Vương Cổ Kiếm', 'Tiên phẩm', 'Kiếm', 'Cổ kiếm của Sở Vương, chấp niệm còn rung trong lưỡi.', [5, 1], 60000, 'kiem', 12, 82, { mul: 5.6, pen: .15, leech: .006, boss: .2, el: ['kim', .12], slow: 1.2 }, '#ffd060', 'Sở Vương Chấp Niệm trong U Minh Sở Miếu (12%).'],
    ['g_bangphach', 'Băng Phách Hàn Thương', 'Địa phẩm', 'Trường thương', 'Thương băng ghép từ mười mảnh ngọc tuyết.', [5, 0], 42000, 'thuong', 34, 92, { mul: 5.2, pen: .1, slow: 2, el: ['thuy', .14], stun: .4 }, '#a0e8ff', 'Ghép 10 Mảnh Ngọc Tuyết ở Thợ rèn Sở Cổ.'],
    ['g_chutuoc', 'Xích Tước Vũ Phiến', 'Tiên phẩm', 'Quạt', 'Quạt kết bằng lông đuôi Xích Tước, quạt một cái lửa lan.', [6, 0], 70000, 'quat', 7, 40, { mul: 6, spd: 1.15, el: ['hoa', .18], pen: .18, slow: 1.5, boss: .25, mp: .003 }, '#ffa040', 'Xích Tước Mộ Chủ trong Xích Tước Mộ (12%).'],
    ['g_loithuong', 'Thiên Lôi Trượng', 'Tiên phẩm', 'Trường trượng', 'Trượng ghép từ mười mảnh tinh thạch sấm.', [6, 0], 60000, 'thuong', 34, 92, { mul: 6.2, el: ['kim', .16], pen: .12, stun: .5, boss: .2, beast: .15 }, '#c8a0ff', 'Ghép 10 Mảnh Lôi Tinh ở Thợ rèn Xích Tước.'],
  ];
  ONLY3.forEach(([k, , , , , at, price, kind, grip, h, g, col], j) => { W[k] = { i: 15 + j, at, price, kind, grip, h, g, col, only: 1 }; });
  window.GEAR_OPEN = 6; // the last realm whose gear is in the game; the rest waits, ready, for its chapter: raise this when chapter V opens (Ahn 31/12)
  window.gearSoon = k => !!W[k] && W[k].at[0] > GEAR_OPEN;
  window.GEAR14 = WEPS7.map((w, i) => ({ wep: w[0], out: SLOT[i], at: ROBES_N[i][2] })); // step by step: the weapon, the robe's place in OUTFITS, the realm of both
  console.assert(WEPS7.every((w, i) => w[5].join() === ROBES_N[i][2].join()) && ROBES_N.every(r => !r[7].atk && !r[7].leech && !r[7].boss), 'gear steps');
  const pct = x => Math.round(x * 100) + '%';
  window.gearText = (k, g = W[k] && W[k].g) => { if (!g) return '';
    return (g.spd ? `Tốc đánh ${g.spd > 1 ? '+' : ''}${pct(g.spd - 1)}. ` : '') + [g.el ? `+${pct(g.el[1])} sát thương hệ ${({ kim: 'Kim', moc: 'Mộc', hoa: 'Hỏa', thuy: 'Thủy', tho: 'Thổ' })[g.el[0]]}` : '', g.burn ? 'thiêu đốt' : '', g.pen ? `phá giáp +${pct(g.pen)}` : '', g.leech ? 'hút máu' : '', g.boss ? `+${pct(g.boss)} lên boss` : '', g.slow ? 'làm chậm' : '', g.beast ? `+${pct(g.beast)} lên yêu thú` : '', g.mp ? 'đánh trúng hồi linh lực' : '', g.stun ? 'làm choáng' : '', g.full ? `+${pct(g.full)} khi đầy máu` : ''].filter(Boolean).join(' · '); };
  for (const [k, n, grade, kind, line, , , , , , g, col, from] of ONLY3) CX_WEP.push([k, n, grade, kind, 200, `x${g.mul} sát thương`, line, from, col]);
  for (const [k, n, grade, kind, line, at, price, , , , g, col] of WEPS7) CX_WEP.push([k, n, grade, kind, 200, `x${g.mul} sát thương`, line, gearSoon(k) ? 'Mở ở chương III.' : `Binh Khí Các của phái, ${price} bạc.`, col]);

  // the weapon upright at k times its drawn size
  const art = (k, z) => mem('a' + k + z, () => { const w = W[k], src = piece(w.i * 64 + 8, 96 - w.h, 48, w.h), c = document.createElement('canvas'); c.width = Math.round(48 * z); c.height = Math.round(w.h * z); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, c.width, c.height); return c; });
  const icon = k => mem('i' + k, () => { const b = art(k, 1), c = document.createElement('canvas'); c.width = c.height = 34; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.translate(17, 17);
    const fan = W[k].kind === 'quat', z = fan ? 32 / Math.max(48, b.height) : 42 / b.height; if (!fan) q.rotate(Math.PI / 4); q.drawImage(b, -b.width * z / 2, -b.height * z / 2, b.width * z, b.height * z); return c; });
  const w4 = weapon, s4 = window.weaponSmall, h4 = window.heldWeapon;
  weapon = (k, vert = false) => !W[k] ? w4(k, vert) : vert ? art(k, 1) : icon(k);
  window.weaponSmall = k => !W[k] ? s4(k) : art(k, .55);
  window.heldWeapon = k => { const w = W[k]; if (!w) return h4(k); const c = w.col; return { img: art(k, 1), grip: w.grip, kind: w.kind, grade: w.i < 2 ? 1 : w.i < 4 || w.i === 14 ? 2 : w.i < 10 ? 3 : 4, col: [c, c, c] }; };
}
// the older robes, drawn on the body as their lines in OUTFITS describe them (Ahn 31/12: áo mặc trên người)
{
  const GOLD = ['#5a4008', '#a07810', '#e0b428', '#fff088'], SILV = ['#23262c', '#5c636e', '#9aa4b0', '#eef2f6'], RED = ['#2a0406', '#6a0c10', '#b42420', '#f07850'];
  const MARK = { y1: { cuff: '#22252a' }, o5: { cuff: '#901818', belt: '#e05040' }, o9: { hem: '#c8d8c0', frost: '#8ac09a' }, o12: { hem: '#d8b048', frost: '#d8b048' }, o1: { hem: '#b8c4d4', belt: '#ffffff', frost: '#a8b8cc' }, o0: { hem: '#c8c8dc', frost: '#e8e4f8' },
    o4: { hem: '#5a90d0', belt: '#ffe080', gem: '#60a0ff' }, o14: { hem: '#e0b040', belt: '#ffe080' }, o15: { plate: SILV, hem: '#9aa4b0', belt: '#eef2f6' }, o11: { hem: '#70b8e8', frost: '#8ad0ff', ribbon: ['#5a9acc', '#c8ecff'], gem: '#60ffd0' }, o10: { plate: GOLD, chest: 1, hem: '#e0b428', belt: '#fff088' },
    o3: { plate: SILV, big: 1, chest: 1, hem: '#5a5a68', belt: '#eef2f6', cape: ['#16161c', '#2a2a34', '#9aa4b0'] }, o6: { hem: '#e0b428', belt: '#ffe080' }, o2: { hem: '#e0b428', belt: '#ffe080', frost: '#c89a30' }, o8: { plate: GOLD, chest: 2, belt: '#fff088' }, o7: { plate: RED, spikes: 1, hem: '#c83020', frost: '#e8a030', tails: '#b42420' },
    rb3: { hem: '#e0b428', belt: '#ffe080' }, rb4: { hem: '#e0b428', belt: '#ffe080' }, uf_hangnhac: { hem: '#d8e4f0' }, uf_huyendao: { hem: '#e0b428', belt: '#ffe080' }, uf_thiam: { hem: '#50b890', belt: '#a0f0d0' } };
  for (const k in MARK) if (LOOK[k]) LOOK[k].gear = MARK[k];
  for (const k of ['hero', 'y1', 'o5', 'o8']) LOOK[k].cut = 'vo';
}
// the marks of a robe on the tall figure, placed from the part map and the neck of the frame, so every pose and every body carries them;
// the figure stands three quarters, its near shoulder on the left. Behind it hang the cape, silks, halo and moons
function tallGear(c, m, sx, sy, back, flat) { // flat: seen straight from the back or the front, so both sides are alike
  const M = tallPixels('tall_map'), W = TALL.FW, H = TALL.FH, q = c.getContext('2d'), col = sx / W, [nx, ny] = TALL_HEAD[sy / H][col], ph = col < 4 ? col * 1.57 : col * 1.047, wind = flat ? 0 : col < 4 ? 3 : col < 16 ? 11 : 15; // from behind everything hangs straight down
  const part = (x, y) => { const i = ((sy + y) * M.w + sx + x) * 4; return x >= 0 && x < W && y >= 0 && y < H && M.d[i + 3] ? M.d[i] / 20 | 0 : 0; };
  const robe = p => p === 3 || p === 4 || p === 6;
  const px = (x, y, k, w = 1, h = 1) => { q.fillStyle = k; q.fillRect(Math.round(x), Math.round(y), w, h); };
  const over = (x, y, k) => { x = Math.round(x); y = Math.round(y); if (robe(part(x, y))) px(x, y, k); };
  const behind = f => { q.save(); q.globalCompositeOperation = 'destination-over'; f(); q.restore(); };
  const top = ny + 1, cx = flat ? nx : nx - 2, sd = flat ? -3 : 0, INK = '#120c0c'; let belt = 0; for (let y = top + 10; y < H - 18 && !belt; y++) { let n = 0; for (let x = cx - 14; x < cx + 14; x++) if (part(x, y) === 6) n++; if (n >= 5) belt = y; } belt = belt || top + 24;
  let sh = cx; while (sh > cx - 13 && robe(part(sh - 1, top + 5))) sh--; // the near shoulder's edge
  // a strip of cloth streaming from (x, y): long, wide, dark and light side
  const silk = (x, y, len, w, a, b, d = 0) => { for (let k = len; k >= 0; k--) { const t = k / len, X = x - wind * 1.5 * t ** 1.3 - 2.5 * Math.sin(t * 5 + ph + d) * t, ww = Math.max(1, Math.round(w * (1 - t * .55))); px(X, y + k, b, 1, 1); px(X + 1, y + k, a, ww, 1); px(X + 1 + ww, y + k, INK); px(X - 1, y + k, INK); } };
  if (m.chest && !back) for (let y = top + 4; y < belt - 1; y++) for (let x0 = cx - (flat ? 8 : 5), x1 = cx + 8, x = x0; x <= x1; x++) { const s = (x + (y >> 1) * 2) % 4, e = x === x0 || x === x1 || y === belt - 2; over(x, y, e ? m.plate[0] : y % 2 ? m.plate[s === 2 ? 0 : 1] : m.plate[s ? 2 : 3]); }
  if (m.hem && sy / H % 5 !== BODY.tunic) for (let x = 0; x < W; x++) for (let y = H - 2; y > belt + 8; y--) { const p = part(x, y); if (p === 3) { px(x, y - 1, m.hem, 1, 2); if (x % 5 < 2) over(x, y - 4 - (x % 5), m.hem); break; } }
  if (m.belt) { for (let x = cx - 14; x < cx + 16; x++) if (part(x, belt) === 6) px(x, belt, m.belt); if (!back && part(cx + 4, belt) === 6) { px(cx + 2 + sd, belt - 1, INK, 5, 5); px(cx + 3 + sd, belt, m.belt, 3, 3); px(cx + 4 + sd, belt + 1, m.gem || INK); } }
  if (m.cuff) { const [a, b] = tallPalm(sy / H, Math.min(col, 23)); for (let y = b - 7; y < b - 2; y++) for (let x = a - 6; x < a + 6; x++) over(x, y, m.cuff); }
  if (m.frost) for (const [dx, dy] of [[-6, 9], [4, 15], [-3, 27], [7, 33], [-7, 38], [2, 44], [-2, 54], [6, 50]]) { over(cx + dx, top + dy, m.frost); over(cx + dx - 1, top + dy + 1, m.frost); over(cx + dx + 1, top + dy + 1, m.frost); over(cx + dx, top + dy + 2, m.frost); }
  if (m.gem && !back && robe(part(cx + 2, top + 11))) { px(cx + 1 + sd, top + 9, INK, 4, 5); px(cx + 2 + sd, top + 10, m.gem, 2, 3); px(cx + 2 + sd, top + 10, '#ffffff'); }
  // shoulder plates: three rounded lames over the near arm, the rim of the far one
  const lames = (x0, w, n) => { const P = m.plate; for (let k = n - 1; k >= 0; k--) { const y = top + 1 + k * 3, xx = x0 - k, ww = w - (k ? 1 : 2); for (let j = 0; j < 4; j++) { const cut = j === 0 ? 1 : 0; px(xx + cut, y + j, INK, ww - cut * 2, 1); } px(xx + 1, y, P[3], ww - 2); px(xx + 1, y + 1, P[2], ww - 2); px(xx + 1, y + 2, P[1], ww - 2); px(xx + ww - 3, y + 1, P[1], 2); px(xx + 2, y + 1, P[3], 2); } };
  if (m.plate) { const w = m.big ? 14 : 12; if (flat) lames(cx * 2 - sh - w + 3, w, m.big ? 4 : 3); else lames(cx + 5, m.big ? 9 : 7, m.big ? 2 : 1); lames(sh - 2, w, m.big ? 4 : 3);
    if (m.spikes) for (const [k, n] of [[1, 5], [5, 7], [9, 5]]) for (let j = 0; j < n; j++) { px(sh - 1 + k - (j >> 1), top - j, m.plate[j > n - 3 ? 3 : 2], j < 2 ? 3 : j < n - 2 ? 2 : 1); px(sh + 1 + k - (j >> 1) - (j > n - 3 ? 1 : 0), top - j, m.plate[0]); } }
  if (m.petals) for (const [dx, h, d] of [[1, 6, -1], [5, 9, 0], [9, 6, 1]]) for (let j = 0; j < h; j++) { const w = j < 2 ? 4 : j < h - 2 ? 3 : 1, X = sh + dx + (d * j >> 1) - (w >> 1); px(X - 1, top + 5 - j, m.petals[0]); px(X, top + 5 - j, m.petals[j > h - 3 ? 2 : 1], w); px(X + w, top + 5 - j, m.petals[0]); }
  if (m.fur) for (let x = -10; x <= 9; x++) { const y = top - 2 + (x * x >> 5), h = 5 + ((x * 7 & 3) >> 1); if (!back && x > 3 && x < 6) continue; px(cx + x, y, m.fur[(x & 3) === 1 ? 0 : 1], 1, h); px(cx + x, y + h, m.fur[0]); }
  if (m.tails) (back ? f => f() : behind)(() => { silk(cx - 3, belt + 1, 30, 3, m.tails, m.belt || m.tails); silk(cx - 7, belt + 1, 24, 3, m.tails, m.tails, 1.2); });
  if (m.ribbon) { const [a, b] = m.ribbon; behind(() => { silk(sh + 4, top + 1, 46, 3, b, a); silk(sh, top + 3, 38, 3, b, a, 1.4); }); for (let k = 0; k <= 15; k++) { const x = sh + 1 + k, y = top + 2 + Math.round(Math.sin(k / 15 * 3.14) * 5) + (back ? 0 : k >> 2); over(x, y, b); over(x, y + 1, b); over(x, y + 2, a); } }
  if (m.cape && flat) (back ? f => f() : behind)(() => { const [a, b, e] = m.cape; for (let k = 0; k <= 60; k++) { const y = top + 2 + k, t = k / 60, h = 9 + 7 * t ** .6 + Math.sin(ph) * t, m0 = cx + Math.sin(ph) * 1.5 * t; if (y > 95) break; const l = Math.round(m0 - h), r = Math.round(m0 + h); for (let x = l; x <= r; x++) px(x, y, x === l || x === r || k === 60 || !k ? INK : x < l + 3 || x > r - 3 || k > 57 ? e : (x - l + (k >> 4)) % 6 < 2 ? a : b); } });
  else if (m.cape) behind(() => { const [a, b, e] = m.cape, len = 60; for (let k = 0; k <= len; k++) { const t = k / len, y = top + 1 + k; if (y > 95) break; const L0 = sh - 1 - wind * .9 * t ** 1.4 - 4 * t - 1.6 * Math.sin(t * 5 + ph) * t, R0 = cx + 8 - 3 * t; for (let x = Math.round(L0); x <= R0; x++) { const u = x - Math.round(L0); px(x, y, u === 0 || k === len ? INK : u < 3 || k > len - 3 ? e : (u + (k >> 4)) % 6 < 2 ? a : b); } } });
  if (m.wisps) behind(() => { for (const [dx, dy, n] of [[-18, 20, 9], [15, 10, 10], [-15, 46, 9], [17, 40, 7], [-11, 2, 6]]) for (let j = 0; j < n; j++) { const x = cx + dx + Math.sin(j * .8 + ph) * 2; px(x, top + dy - j, j < 3 ? m.wisps : '#8a1820', j < 3 ? 3 : j < n - 2 ? 2 : 1); } });
  if (m.bolts) behind(() => { for (const [x0, y0, d] of [[-17, 2, -1], [16, 8, 1], [-16, 34, -1], [15, 38, 1]]) { let x = cx + x0, y = top + y0; for (let j = 0; j < 12; j++) { px(x, y, m.bolts[1]); px(x + 1, y, m.bolts[0]); y++; x += (j + col) % 5 < 3 ? d : -d * 2; } } });
  if (m.halo) behind(() => { const hx = nx + 1, hy = ny - 12; for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) { const r = Math.hypot(x, y), a = (Math.atan2(y, x) / 6.283 * 12 + 12) % 1; if (r > 14.5 && r < 16.5) px(hx + x, hy + y, r < 15.5 ? m.halo[1] : m.halo[0]); else if (r >= 16.5 && r < 19.5 && a < .16) px(hx + x, hy + y, m.halo[1]); } });
  if (m.moon) behind(() => { for (const d of [-1, 1]) for (let y = -22; y <= 22; y++) for (let x = 0; x <= 24; x++) { const o = Math.hypot(x, y), n = Math.hypot(x + 7, y); if (o < 22 && n > 21.5) px(cx + d * (x + 1), top + 8 + y, o > 20.6 ? m.moon[0] : m.moon[1]); } });
  return c;
}
