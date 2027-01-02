// Chapter 1 rules: realms and their sub-steps, what each breakthrough costs, items, the village quest chain, the save.
// The design doc (Nghịch Mệnh: thiết kế hướng mới) holds the reasons; the numbers are drafts to tune in play.
'use strict';
const RLM = ['Phàm Nhân', 'Ngưng Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần', 'Anh Biến', 'Vấn Đỉnh'];
const SUBS = [1, 10, 4, 4, 4, 4, 4, 4], SUBN = ['Sơ Kỳ', 'Trung Kỳ', 'Hậu Kỳ', 'Viên Mãn'];
const rname = (r, s) => r === 0 ? 'Phàm Nhân' : r === 1 ? `Ngưng Khí tầng ${s + 1}` : `${RLM[r]} ${SUBN[s]}`;
// cultivation needed to fill the bar at (r, s)
// DIFF: how much slower than the first draft (Ahn reached Trúc Cơ in 20 minutes); a mortal's first bar stays quick
const DIFF = 40; // about a day of play and seclusion from Ngưng Khí to Trúc Cơ
const needTv = (r, s) => Math.round([60, 120, 2400, 9000, 30000, 90000, 250000, 700000][r] * (1 + s * (r === 1 ? .45 : .6)) * (r ? DIFF : 1));
// a beast's level (cấp) counts like the hero's: cấp n = Ngưng Khí tầng n, cấp 11–14 = Trúc Cơ; lvPow turns it into the strength unit the numbers were tuned in
const lvPow = L => L <= 10 ? 1 + (L - 1) / 2 : L - 5;
const heroLvOf = (r, s) => r === 0 ? 1 : r === 1 ? s + 1 : 11 + (r - 2) * 4 + s;
console.assert(lvPow(1) === 1 && lvPow(10) === 5.5 && lvPow(11) === 6 && heroLvOf(1, 9) === 10 && heroLvOf(2, 3) === 14, 'levels');
const nextOf = (r, s) => s + 1 < SUBS[r] ? [r, s + 1] : r + 1 < RLM.length ? [r + 1, 0] : null;
const STONES = { 2: [1200, 1500, 1700], 3: [2000, 3000, 4000, 5000], 4: [6000, 9000, 12000, 15000], 5: [20000, 30000, 40000, 50000], 6: [60000, 90000, 120000, 150000], 7: [200000, 300000, 400000, 500000] };
// what breaking out of (r, s) asks: spirit stones, items, and the bolts of a tribulation when it opens a new realm
function cost(r, s) {
  if (r === 0) return { stone: 0, items: { dankhi: 1 }, kiep: 0 }; // the first step out of mortality draws no bolt (Ahn 26/12)
  if (r === 1) return { stone: 20 + s * 35, items: s === 4 ? { tukhi: 1 } : s === 9 ? { trucco: 1 } : {}, kiep: s === 9 ? 3 : 0 };
  // from Trúc Cơ on the price is that of the realm stepped INTO (Ahn's sheet of chapter II, 31/12): R, t; the realm's last step asks its treasure too
  const last = s === 3, [R, t] = nextOf(r, s) || [r, s], small = { 2: { yeudan1: 2 }, 3: { yeudan3: 2 }, 4: { yeudan4: 2 }, 5: { tanphien: 3 }, 6: { tienvat: 3 }, 7: { tienvat: 5 } }[R];
  const big = t === 3 && { 3: { anhnguyen: 1 }, 4: { hoathanlenh: 1 }, 5: { anhbienngoc: 1 }, 6: { loitienan: 1 } }[R];
  return { ...(R >= 3 ? { stone: 0, stone2: STONES[R][t] / 10 } : { stone: STONES[2][s] }), items: { ...small, ...big, ...(r === 4 && s === 3 && { hoathan3: 1 }) }, kiep: last ? { 2: 6, 3: 9, 4: 12, 5: 15, 6: 18 }[r] || 0 : 0 }; // three more bolts each realm: Trúc Cơ 3, Kết Đan 6, Nguyên Anh 9 …
}
// skills open as the hero climbs Ngưng Khí
const skillsOpen = (r, s) => r === 0 ? 0 : r === 1 ? [1, 1, 2, 2, 3, 3, 4, 4, 5, 5][s] : 7;
// meditation per second: a full bar takes a minute and a half at the start, longer later
// Ngưng Khí → Trúc Cơ in an hour to an hour and a half, mostly by quests and hunting (Ahn, 25/12): MIN1 is the minutes of hunting at the
// ground that fits each tầng. Kills fill 70% of the bar in that time (KPM kills a minute, measured with the auto-hunt), the tầng's quest
// the other 30%. Meditation gives very little (Ahn 26/12): ten times as long as hunting, about seven at a place of seclusion (×1.5).
const MIN1 = [5, 5, 6, 6, 7, 8, 8, 9, 10, 10], KPM = 7; // simulated: 60 → 74 put the auto run at ~65 min of Ngưng Khí, so a player clicking by hand lands in 1h–1h30
const medRate = (r, s) => r === 1 ? needTv(r, s) / (MIN1[s] * 60 * 10) : needTv(r, s) / ((90 + r * 30 + s * 6) * (r ? DIFF : 1));
// a kill at a ground of your own level; a lower ground less, a higher one up to half again more
// KILL_TV: tu vi per kill over the pacing above. 2 = farming takes half the time (hunting was too slow); kings and bosses follow, x10 on top
const KILL_TV = 2;
const killTv = (r, s, L) => Math.max(1, Math.round((r === 1 ? needTv(r, s) * .7 / (MIN1[s] * KPM) : medRate(r, s) * 10) * Math.min(1.5, Math.max(.3, lvPow(L) / lvPow(heroLvOf(r, s)))) * KILL_TV));
console.assert(MIN1.reduce((a, b) => a + b) === 74 && killTv(1, 0, 1) === Math.round(needTv(1, 0) * .7 / (5 * KPM) * KILL_TV), 'pacing');

// linh thạch from one beast (Ahn 31/12: rơi nhiều quá, đột phá dễ quá): three in ten carry some, a king always does and holds a hoard besides.
// Filling a bar at a ground of your own level leaves you somewhat short of its breakthrough, so stones are hunted for, not piled up
const stoneDrop = (P, king, sure) => (sure || Math.random() < .3 ? Math.round(P * (1 + Math.random() * .6)) : 0) + (king ? Math.round(P * 6) : 0);

const ITEM = {
  // against the tribulation (Ahn, 25/12): up to two treasures and one pill are set before Độ Kiếp; treasures stay, Dẫn Lôi Trâm and the pills are used up
  // Ngũ Hành Châu (Ahn 26/12): Mộc, Thủy, Thổ add 20% for good; any orb teaches Ngũ Hành Quy Nhất (key 2); all five: Vạn Tượng Đồng Quy
  chau_moc: ['Mộc Linh Châu', 'img:chau_moc', 'Khí huyết tối đa +20%, cộng thẳng vào nhân vật khi có châu. Rơi ngẫu nhiên khi hạ boss săn (khoảng 30%) hoặc thắng Chưởng môn trên võ đài (10%), viên nào là may rủi trong những viên còn thiếu. Thua đấu pháp sẽ mất một viên cho người thắng.'],
  chau_thuy: ['Thủy Nguyên Châu', 'img:chau_thuy', 'Linh lực tối đa +20%, cộng thẳng vào nhân vật khi có châu. Rơi ngẫu nhiên khi hạ boss săn (khoảng 30%) hoặc thắng Chưởng môn trên võ đài (10%), viên nào là may rủi trong những viên còn thiếu. Thua đấu pháp sẽ mất một viên cho người thắng.'],
  chau_hoa: ['Hỏa Diễm Châu', 'img:chau_hoa', 'Khi dùng Ngũ Hành Quy Nhất (phím 2): 20% đòn nổ thành chí mạng gấp đôi. Rơi ngẫu nhiên khi hạ boss săn (khoảng 30%) hoặc thắng Chưởng môn trên võ đài (10%), viên nào là may rủi trong những viên còn thiếu. Thua đấu pháp sẽ mất một viên cho người thắng.'],
  chau_kim: ['Kim Cang Châu', 'img:chau_kim', 'Khi dùng Ngũ Hành Quy Nhất (phím 2): làm chậm mục tiêu; đối thủ cao hơn mình thì chồng 2 lớp, cao hơn 4 cấp trở lên 3 lớp. Rơi ngẫu nhiên khi hạ boss săn (khoảng 30%) hoặc thắng Chưởng môn trên võ đài (10%), viên nào là may rủi trong những viên còn thiếu. Thua đấu pháp sẽ mất một viên cho người thắng.'],
  chau_tho: ['Thổ Hồn Châu', 'img:chau_tho', 'Phòng vệ +20% (đòn nhận vào chia 1,2), cộng thẳng vào nhân vật khi có châu. Rơi ngẫu nhiên khi hạ boss săn (khoảng 30%) hoặc thắng Chưởng môn trên võ đài (10%), viên nào là may rủi trong những viên còn thiếu. Thua đấu pháp sẽ mất một viên cho người thắng.'],
  tiloi1: ['Tị Lôi Châu (Hạ phẩm)', 'img:tiloi', 'Pháp bảo chống kiếp: giảm 20% sát thương lôi suốt lúc độ kiếp. Dùng mãi không mất. Bảo vật phải săn: boss bãi cấp 2–11 rơi (10%), Tinh Anh và boss theo giờ 12%.'],
  tiloi2: ['Tị Lôi Châu (Trung phẩm)', 'img:tiloi', 'Pháp bảo chống kiếp: giảm 32% sát thương lôi suốt lúc độ kiếp. Dùng mãi không mất. Boss săn cấp 10–14 rơi (12%).'],
  tiloi3: ['Tị Lôi Châu (Thượng phẩm)', 'img:tiloi', 'Pháp bảo chống kiếp: giảm 45% sát thương lôi suốt lúc độ kiếp. Dùng mãi không mất. Boss săn cấp 16 trở lên rơi (12%).'],
  huyenvu1: ['Huyền Vũ Thuẫn (Hạ phẩm)', 'img:huyenvu', 'Pháp bảo chống kiếp: tạo khiên bằng 60% khí huyết tối đa, vỡ khiên mới trừ vào máu thật. Dùng mãi không mất. Bảo vật phải săn: boss bãi cấp 2–11 rơi (10%).'],
  huyenvu2: ['Huyền Vũ Thuẫn (Trung phẩm)', 'img:huyenvu', 'Pháp bảo chống kiếp: khiên bằng 90% khí huyết tối đa. Dùng mãi không mất. Boss săn cấp 10–14 rơi (10%).'],
  huyenvu3: ['Huyền Vũ Thuẫn (Thượng phẩm)', 'img:huyenvu', 'Pháp bảo chống kiếp: khiên bằng 120% khí huyết tối đa. Dùng mãi không mất. Boss săn cấp 15–18 rơi (8%).'],
  danloi: ['Dẫn Lôi Trâm', 'img:danloi', 'Vật tiêu hao, lắp vào ô pháp bảo: hút trọn một đạo sét (tự để dành cho đạo cuối cùng) rồi vỡ.'],
  bothien: ['Bổ Thiên Đan', 'img:bothien', 'Lắp vào ô đan dược trước khi độ kiếp: tự uống khi máu dưới 40%, hồi ngay 35% khí huyết, mỗi viên cách nhau 4 giây.'],
  thutv: ['Thư Tử Vân', 'scroll', 'Phong thư cũ buộc dây đỏ, rơi bên thác. Ngoài đề: "Gửi người có duyên". Mang về cho Trưởng thôn.'],
  linhchi: ['Linh Chi', 'herb', 'Nấm linh ở bìa rừng phía tây nam.'],
  nanhsoi: ['Nanh sói', 'fang', 'Rơi từ sói gió.'],
  thanhdiep: ['Thanh Diệp thảo', 'm:leaf:#4ab05a', 'Lá thuốc mọc ven rừng quanh thôn, yêu thú cũng hay rơi. Sắc Hồi Xuân Đan (máu) và Tiểu Hồi Linh Đan (linh lực).'],
  huyetsam: ['Huyết sâm', 'm:root:#c8484a', 'Rễ sâm đỏ, hiếm, mọc ở bìa rừng; gấu, rắn, nhện, hổ đôi khi rơi. Sắc Đại Hoàn Đan (máu) và Trung Hồi Linh Đan (linh lực).'],
  hoanphat: ['Hoán Phát Lộ', 'm:vial:#c8468a', 'Bình nước thơm đổi kiểu tóc và màu tóc. Bấm vào bình trong túi để chọn, đổi xong mất bình. Thương nhân Thành Lương Quốc bán, 100 bạc.'],
  hoixuan: ['Hồi Xuân Đan', 'm:vial:#d84040', 'Bình nhỏ: hồi 80 máu, cho Ngưng Khí tầng đầu. Bấm T, hoặc tự uống khi máu dưới 40%. Mua bằng bạc ở Thầy thuốc, Cống Hiến Đường.'],
  hoihuyet2: ['Hồi Huyết Đan', 'm:vial:#c02a48', 'Bình nhỏ: hồi 200 máu, cho Ngưng Khí tầng cao. Mua bằng bạc ở Thầy thuốc, Cống Hiến Đường.'],
  hoihuyet3: ['Huyết Linh Đan', 'm:vial:#a01830', 'Bình lớn: hồi 700 máu, cho Kết Đan.'],
  hoihuyet4: ['Cửu Chuyển Huyết Đan', 'm:vial:#ff3a5a', 'Bình cực phẩm: hồi 1200 máu, cho Nguyên Anh, Hóa Thần.'],
  hoilinh1: ['Tiểu Hồi Linh Đan', 'm:vial:#4ab0f0', 'Bình nhỏ: hồi 40 linh lực. Bấm R.'],
  hoilinh2: ['Trung Hồi Linh Đan', 'm:vial:#2a80e0', 'Bình vừa: hồi 120 linh lực.'],
  hoilinh3: ['Đại Hồi Linh Đan', 'm:vial:#3a50e0', 'Bình lớn: hồi 360 linh lực, cho người đã Kết Đan trở lên.'],
  hoilinh4: ['Cực Phẩm Hồi Linh Đan', 'm:vial:#9a6aff', 'Bình cực phẩm: hồi 1000 linh lực.'],
  robe_hac: ['Hắc Bào', 'm:robe:#242c34', 'Áo đen, kháng Thủy. Rơi từ boss bãi quái cấp 6–9; mặc từ Ngưng Khí tầng 5.'], robe_bach: ['Bạch Bào', 'm:robe:#eef0f4', 'Áo trắng, kháng Kim. Rơi từ boss cấp 11; mặc từ Trúc Cơ.'],
  robe_xich: ['Xích Bào', 'm:robe:#be3434', 'Áo đỏ, kháng Hỏa. Rơi từ boss săn cấp 12–14; mặc từ Trúc Cơ tầng 3.'], robe_tu: ['Tử Bào', 'm:robe:#663a94', 'Áo tím, kháng Thổ. Rơi từ boss săn cấp 15–18; mặc từ Kết Đan.'],
  robe_tulan: ['Tử Lan Y', 'm:robe:#aaa6d4', 'Y phục rơi từ boss. Nhặt được là có trong Hành Trang.'],
  robe_lukim: ['Lục Kim Bào', 'm:robe:#1e3a2a', 'Y phục rơi từ boss.'],
  robe_kimgiap: ['Kim Giáp Hắc Bạch Bào', 'm:robe:#e8e8f0', 'Y phục rơi từ boss.'],
  robe_xichlong: ['Xích Long Hắc Bào', 'm:robe:#a01818', 'Y phục rơi từ các boss săn cao cấp.'],
  tuyetnam: ['Tuyết Nấm', 'm:mush:#e8eef8', 'Nấm trắng mọc ở các bãi cao (từ cấp 8). Dùng sắc Đại Hồi Linh Đan và Huyết Linh Đan.'],
  daihoan: ['Đại Hoàn Đan', 'm:vial:#e86030', 'Bình vừa: hồi 400 máu, cho Trúc Cơ.'],
  phu_thon: ['Hồi Thôn Phù', 'talisman', 'Bóp nát là về thôn dưới núi, ở đâu cũng được. Bấm P để dùng.'],
  phu_thanh: ['Hồi Thành Phù', 'talisman', 'Bóp nát là về Thành Lương Quốc. Bấm P để dùng.'],
  phu_phai: ['Hồi Môn Phù', 'talisman', 'Bóp nát là về sơn môn của phái mình. Bấm P để dùng.'],
  dankhi: ['Dẫn Khí Đan', 'pill_g', 'Phàm nhân uống vào thì dẫn được khí nhập thể, lên Ngưng Khí.'],
  tukhi: ['Tụ Khí Đan', 'pill_b', 'Cần để qua Ngưng Khí tầng 5. Đổi ở Cống Hiến Đường, hoặc nhờ Đan sư luyện từ 5 Linh Chi.'],
  hnlenh: ['Hằng Hà lệnh', 'jade', 'Lệnh bài nội môn. Thiền ở hậu sơn nhanh thêm 30%. Phái ban khi đệ tử Hằng Hà lên nội môn.'],
  trucco: ['Trúc Cơ Đan', 'pill_r', 'Cần để lên Trúc Cơ. Đan sư luyện từ Thạch Hùng Quả, Xà Linh Thảo, Chu Ty Hoa (mỗi vị một cây) và 400 linh thạch.'],
  yeudan1: ['Yêu đan cấp 1', 'core', 'Rơi từ yêu thú và boss các bãi cấp 1–10. Cần cho các tầng Trúc Cơ.'],
  yeudan3: ['Yêu đan cấp 2', 'core', 'Cần cho bốn bước Kết Đan (mỗi bước 2 viên). Rơi ở Động Hỏa Thú tầng 2: quái thường 3%, Quái Vương và Tinh Anh chắc rơi. Động Hỏa Thú và các boss săn thỉnh thoảng cũng có; hoặc nhờ Đan sư luyện 5 Yêu đan cấp 1 và 50 linh thạch.'], yeudan4: ['Yêu đan cấp 3', 'core', 'Cần cho bốn bước Nguyên Anh (mỗi bước 2 viên). Rơi ở Toái Tinh Đảo: quái thường 3%, Quái Vương và Tinh Anh chắc rơi. Tương Liễu (boss săn, Hốc rắn) rơi một nửa số lần.'],
  xalinh: ['Xà Linh Thảo', 'herb', 'Một vị của Trúc Cơ Đan. Rơi 40% mỗi lần từ Độc Nhãn Xà Vương (Mộc, Hốc rắn) hoặc Hắc A Cẩu (Kim, Mộ Địa Âm Phiến).'], chuty: ['Chu Ty Hoa', 'herb', 'Một vị của Trúc Cơ Đan. Rơi 40% mỗi lần từ Bạch Chu Mẫu (Mộc, Hang nhện) hoặc Hổ Vương (Thổ, Bãi gấu tây).'],
  hungqua: ['Thạch Hùng Quả', 'herb', 'Một vị của Trúc Cơ Đan. Rơi 40% mỗi lần từ Thạch Giáp Hùng Vương (Thổ, Bãi gấu tây) hoặc Hàn Sương Lang Vương (Thủy, Bờ sông đông).'],
  anhnguyen: ['Anh Nguyên Quả', 'herb', 'Cần để lên Kết Đan Viên Mãn. Hạ Chưởng môn Hỏa Quốc (bản đồ thế giới, từ Kết Đan) chắc chắn được.'],
  hoathan3: ['Hóa Thần Lệnh', 'talisman', 'Cần để từ Nguyên Anh Viên Mãn phá cảnh Hóa Thần. Nộp Lõi Hồn Sở Miếu và Lõi Băng Hoàng cho Người Bí Ẩn.'], loihon: ['Lõi Hồn Sở Miếu', 'core', 'Chấp niệm Sở Vương để lại. Hạ boss U Minh Sở Miếu chắc chắn được.'], loibang: ['Lõi Băng Hoàng', 'iceshard', 'Hàn ý kết thành lõi. Hạ boss Hàn Uyên Băng Cốc chắc chắn được.'],
  hoathanlenh: ['Cuồng Tà Lệnh', 'talisman', 'Cần để lên Nguyên Anh Viên Mãn. Hạ Chưởng môn Cuồng Tà Môn, ở sâu trong Vẫn Thần Cốc, chắc chắn được.'], anhbienngoc: ['Anh Biến Ngọc', 'jade', 'Cần để từ Hóa Thần Hậu Kỳ lên Viên Mãn. Người Bí Ẩn đội nón đen trao sau ba việc, khi bạn đã tới Hóa Thần Hậu Kỳ.'],
  loitienan: ['Thiên Lôi Ấn', 'crystal', 'Điện chủ Thiên Lôi Điện.'], tanphien: ['Tàn phiến môn phái', 'scroll', 'Thắng chiến môn phái.'], tienvat: ['Vật phẩm tiên môn', 'crystal', 'Chiến tiên môn.'],
};
// the village chain: from a mortal to Ngưng Khí tầng 1 and the choice of a sect
// goal kinds: collect {item: n}, kill {kind, n}, reach (a named spot), full (bar full), realm [r, s], sect
const QUESTS = [
  { id: 'linhchi', from: 'Mẹ', to: 'Mẹ', title: 'Linh Chi cho mẹ', text: 'Hái 3 Linh Chi ở bìa rừng phía tây nam (đứng cạnh, bấm F).', goal: { collect: { linhchi: 3 } }, take: true, pay: { stone: 20, tv: 30 }, end: 'Mẹ: "Con ngoan. Thôn mình nghèo, nhưng con thì nên đi xa hơn."', where: 'herb' },
  { id: 'soi', from: 'Thợ săn', to: 'Thợ săn', title: 'Sói ven sông', text: 'Diệt 3 Sói gió lảng vảng ven suối phía tây thôn, quanh cây cầu dưới (Space để đánh).', goal: { kill: 'grey', n: 3 }, pay: { stone: 30, tv: 40, items: { nanhsoi: 1 } }, end: 'Thợ săn: "Tay chân được đấy. Cầm thêm cái nanh này mà làm vốn."', where: 'grey' },
  { id: 'bia', from: 'Lão tiều phu', to: 'Trưởng thôn', title: 'Phong thư bên thác', text: 'Lão tiều phu thấy một phong thư rơi bên vũng nước dưới thác. Nhặt Thư Tử Vân (bấm F), mang về cho Trưởng thôn.', goal: { collect: { thutv: 1 } }, take: true, pay: { tv: 20, open: 'meditate' }, end: 'Trưởng thôn: "Thư Tử Vân, của một vị tiên nhân đi ngang thôn ta năm nào. Trong chép Dẫn Khí Quyết, lối thở dẫn linh khí vào người. Từ giờ cháu bấm Q mà ngồi thiền."', where: 'letter' },
  { id: 'thien', from: null, to: null, title: 'Dẫn khí nhập thể', text: 'Tới am thờ trong thôn, ngồi thiền (Q) tới khi đầy thanh tu vi. Bế quan chỉ ngồi được ở am thờ, tĩnh thất trong thành hoặc chỗ bế quan của phái.', goal: { full: 1 }, pay: {} },
  { id: 'dan', from: 'Thư sinh', to: 'Thư sinh', title: 'Dẫn Khí Đan', text: 'Mang 3 Linh Chi và 1 Nanh sói cho Thư sinh luyện đan.', goal: { collect: { linhchi: 3, nanhsoi: 1 } }, take: true, pay: { items: { dankhi: 1 } }, end: 'Thư sinh: "Đan thành rồi. Giờ bấm B mà phá cảnh."', where: 'herb' },
  { id: 'pha', from: null, to: null, title: 'Phá cảnh', text: 'Bấm B mở bảng Tu luyện, đột phá lên Ngưng Khí tầng 1.', goal: { realm: [1, 0] }, pay: { stone: 30 } },
  { id: 'tong', from: 'Trưởng thôn', to: 'Trưởng thôn', title: 'Ba tông thu đồ', text: 'Gặp Trưởng thôn ở sân đá, chọn một trong ba tông.', goal: { sect: 1 }, pay: { tv: 60 } },
  // chapter 1, part 2: the first days on the sect's mountain
  { id: 'len', from: null, to: null, title: 'Mang thư lên sơn môn', text: 'Bấm M hai lần mở bản đồ thế giới, tới môn phái ghi trong thư tiến cử, gặp Đệ tử tiếp dẫn ở cổng để nhập môn.', goal: { join: 1 }, pay: { tv: 40 } },
  { id: 'nuoc', sect: 'hangnhac', from: 'Quản sự tạp vụ', to: 'Quản sự tạp vụ', title: 'Mười vạc nước', text: 'Múc nước ở suối trong rừng trúc phía tây Khu Tạp Dịch, đổ vào vạc trước Tạp Vụ Phòng. Đổ đầy 3 vạc.', goal: { ev: 'vat', n: 3 }, pay: { cong: 10, stone: 20 }, where: 'vat', end: 'Quản sự: "Ngày nào cũng có mười vạc phải đầy. Làm thêm thì thêm điểm cống hiến."' },
  { id: 'cui', sect: 'hangnhac', from: 'Quản sự tạp vụ', to: 'Quản sự tạp vụ', title: 'Củi cho bếp', text: 'Đốn củi trong rừng phía đông, mang về kho củi cạnh Tạp Vụ Phòng. Mỗi lần đốn được 3 bó, nộp 3 bó là xong.', goal: { ev: 'cui', n: 3 }, pay: { cong: 10, stone: 20 }, where: 'tree', end: 'Quản sự: "Được. Lên Nhiệm Vụ Đường mà xem còn việc gì."' },
  { id: 'yeu', sect: 'hangnhac', from: 'Chấp sự nhiệm vụ', to: 'Chấp sự nhiệm vụ', title: 'Yêu thú rừng củi', text: 'Diệt 3 yêu thú trong rừng củi phía đông, tạp dịch đi đốn củi bị chúng cắn.', goal: { ev: 'yeu', n: 3 }, pay: { bac: 20, tv: 80 }, where: 'yeu', end: 'Chấp sự: "Có chút bản lĩnh. Bạc này đem lên Cống Hiến Đường ở chủ viện mà đổi đồ."' },
  { id: 'doi', sect: 'hangnhac', from: 'Chấp sự cống hiến', to: 'Chấp sự cống hiến', title: 'Cống Hiến Đường', text: 'Lên sân diễn võ, đổi một món ở Cống Hiến Đường (bên phải sân).', goal: { ev: 'buy', n: 1 }, pay: { tv: 60 }, end: 'Chấp sự: "Trúc Cơ Đan thì không bán. Phải tự săn ba vị linh thảo rồi nhờ Đan sư luyện."' },
  { id: 'hauson', sect: 'hangnhac', from: 'Trưởng lão truyền công', to: null, title: 'Hậu sơn', text: 'Lên Động Phủ sau Đại Điện, qua cầu treo phía đông lên hậu sơn, ngồi thiền (Q) ở đó một lúc.', goal: { ev: 'hauson', n: 1 }, pay: { tv: 100 }, where: 'hauson', end: 'Linh khí hậu sơn dày gấp rưỡi chỗ khác. Đây là chỗ tu của bạn từ giờ.' },
  // the first days on Huyệt Phù's and Âm Phiến's mountains (Ahn 26/12: tương tự Hằng Hà): feed the beasts, ink for talismans, wolves at the gate, the exchange, a sit in the sect's cave
  { id: 'hd_moi', sect: 'huyendao', from: 'Đệ tử gác cốc', to: 'Đệ tử gác cốc', title: 'Mồi cho Thú Cốc', text: 'Thú trong Thú Cốc đói. Săn Sói gió ở Bãi sói gió (Sơn đạo ở sân Sơn Môn của phái), mang 3 Nanh sói về làm mồi.', goal: { collect: { nanhsoi: 3 } }, take: true, pay: { bac: 10, stone: 20 }, where: 'grey', end: 'Đệ tử gác cốc: "Kim thiềm ăn no thì bớt cắn người. Đa tạ."' },
  { id: 'hd_muc', sect: 'huyendao', from: 'Đan sư Huyệt Phù', to: 'Đan sư Huyệt Phù', title: 'Da sói vẽ bùa', text: 'Huyết mực vẽ bùa phải ngâm với da sói. Mang 3 Da sói cho Đan sư.', goal: { collect: { dasoi: 3 } }, take: true, pay: { bac: 10, stone: 20 }, where: 'grey', end: 'Đan sư: "Mực này đủ vẽ trăm lá bùa. Ngươi được việc."' },
  { id: 'hd_soi', sect: 'huyendao', from: 'Đệ tử gác cốc', to: 'Đệ tử gác cốc', title: 'Sói quấy Thú Cốc', text: 'Sói gió đánh hơi thú trong cốc, đêm nào cũng mò tới. Diệt 5 Sói gió ở Bãi sói gió (Sơn đạo ở sân Sơn Môn).', goal: { kill: 'grey', n: 5 }, pay: { bac: 20, tv: 80 }, where: 'grey', end: 'Đệ tử gác cốc: "Bạc này đem lên Chấp sự cống hiến mà đổi đồ."' },
  { id: 'hd_doi', sect: 'huyendao', from: 'Chấp sự cống hiến', to: 'Chấp sự cống hiến', title: 'Cống Hiến Đường', text: 'Đổi một món ở chỗ Chấp sự cống hiến bằng bạc.', goal: { ev: 'buy', n: 1 }, pay: { tv: 60 }, end: 'Chấp sự: "Trúc Cơ Đan thì không bán. Phải tự săn ba vị linh thảo rồi nhờ Đan sư luyện."' },
  { id: 'hd_coc', sect: 'huyendao', from: 'Phúc Lãng Khách', to: null, title: 'Huyền Cốc', text: 'Lên Hậu Sơn, vào Huyền Cốc, ngồi thiền (Q) ở đó một lúc.', goal: { ev: 'hauson', n: 1 }, pay: { tv: 100 }, where: 'cave', end: 'Linh khí Huyền Cốc dày gấp rưỡi chỗ khác. Đây là chỗ tu của bạn từ giờ.' },
  { id: 'ta_mo', sect: 'thiam', from: 'Đệ tử gác mộ', to: 'Đệ tử gác mộ', title: 'Trấn mộ', text: 'Răng sói treo đầu mộ thì oan hồn bớt quấy. Săn Sói gió ở Bãi sói gió (Sơn đạo ở sân Sơn Môn của phái), mang 3 Nanh sói về.', goal: { collect: { nanhsoi: 3 } }, take: true, pay: { bac: 10, stone: 20 }, where: 'grey', end: 'Đệ tử gác mộ: "Đêm nay mộ địa yên rồi."' },
  { id: 'ta_da', sect: 'thiam', from: 'Trưởng lão Âm Phiến', to: 'Trưởng lão Âm Phiến', title: 'Da bọc thi khôi', text: 'Thi khôi mới luyện cần da bọc ngoài. Mang 3 Da sói cho Trưởng lão.', goal: { collect: { dasoi: 3 } }, take: true, pay: { bac: 10, stone: 20 }, where: 'grey', end: 'Trưởng lão: "Không sợ mùi tử khí, khá lắm."' },
  { id: 'ta_soi', sect: 'thiam', from: 'Đệ tử gác mộ', to: 'Đệ tử gác mộ', title: 'Sói đào mộ', text: 'Sói gió đêm nào cũng đào mộ. Diệt 5 Sói gió ở Bãi sói gió (Sơn đạo ở sân Sơn Môn).', goal: { kill: 'grey', n: 5 }, pay: { bac: 20, tv: 80 }, where: 'grey', end: 'Đệ tử gác mộ: "Bạc này đem lên Chấp sự cống hiến mà đổi đồ."' },
  { id: 'ta_doi', sect: 'thiam', from: 'Chấp sự cống hiến', to: 'Chấp sự cống hiến', title: 'Cống Hiến Đường', text: 'Đổi một món ở chỗ Chấp sự cống hiến bằng bạc.', goal: { ev: 'buy', n: 1 }, pay: { tv: 60 }, end: 'Chấp sự: "Trúc Cơ Đan thì không bán. Phải tự săn ba vị linh thảo rồi nhờ Đan sư luyện."' },
  { id: 'ta_coc', sect: 'thiam', from: 'Trưởng lão Âm Phiến', to: null, title: 'Âm Cốc', text: 'Vào Âm Cốc phía đông Ngoại Môn, ngồi thiền (Q) ở đó một lúc. Âm khí ban đêm dày nhất.', goal: { ev: 'hauson', n: 1 }, pay: { tv: 100 }, where: 'cave', end: 'Âm Cốc là chỗ tu của bạn từ giờ.' },
  // Ngưng Khí, every sect: each tầng a hunt on the ground that fits (30% of the bar, 55 bạc, linh thạch), then its breakthrough
  ...[['grey', 'Sói gió', 'Bãi sói gió', 10], ['grey', 'Sói gió', 'Bãi sói gió', 14], ['boar', 'Heo rừng', 'Bãi heo rừng', 12], ['frost', 'Hàn sương lang', 'Bờ sông đông', 12], ['frost', 'Hàn sương lang', 'Bờ sông đông', 14],
    ['bear', 'Gấu', 'Bãi gấu tây', 12], ['bear', 'Gấu', 'Bãi gấu tây', 14], ['snake', 'Thủy mãng', 'Hốc rắn', 12], ['nhenbach', 'Bạch nhện', 'Hang nhện', 12], ['blood', 'Huyết lang', 'Hẻm núi đông', 14]].flatMap(([k, bn, gn, n], s) => [
    { id: 'nk' + s, from: null, to: null, title: `Ngưng Khí tầng ${s + 1}: săn ${bn}`, text: `Diệt ${n} ${bn} ở ${gn} (đi Sơn đạo ở sân Sơn Môn của phái). Xong được 30% tu vi tầng này, 55 bạc và linh thạch.`, goal: { kill: k, n }, pay: { tv: Math.round(needTv(1, s) * .3), bac: 55, stone: 30 + s * 12 }, where: k },
    ...(s < 9 ? [{ id: 'pk' + s, from: null, to: null, title: `Đột phá Ngưng Khí tầng ${s + 2}`, text: `Săn tiếp cho đầy tu vi (ngồi thiền thì rất chậm), linh thạch có từ săn quái, đủ linh thạch${s === 3 ? ' và 1 Tụ Khí Đan (Đan sư hoặc Cống Hiến Đường)' : ''} thì bấm B đột phá.`, goal: { realm: [1, s + 1] }, pay: {} }] : [])]),
  { id: 'truc', from: null, to: null, title: 'Trúc Cơ', text: 'Đầy tu vi tầng 10, săn ba vị linh thảo, mỗi vị có hai boss khác hệ rơi 40% mỗi lần (xem Bách khoa) rồi nhờ Đan sư luyện Trúc Cơ Đan (thêm 400 linh thạch), lắp pháp bảo chống kiếp rồi bấm B độ kiếp lên Trúc Cơ.', goal: { realm: [2, 0] }, pay: { stone: 200 } },
  // after Trúc Cơ (Ahn 26/12: hướng dẫn xuyên suốt): the sect's weapon, the herb for Kết Đan, the manual
  { id: 'baokhi', from: null, to: null, title: 'Đoạt Bảo Khí', text: 'Bạn đã là chân truyền. Gặp Đệ tử tiếp dẫn ở cổng phái, lên võ đài thắng Phó chưởng môn để đoạt vũ khí phái. Né vòng đỏ dưới chân.', goal: { win: 'pho', n: 1 }, pay: { tv: 200 } },
  // chapter II opens here, in the place of an older quest (its id stays: saves count by place)
  { id: 'ketkim', from: null, to: null, title: 'Rời khỏi giới hạn', text: 'Tu tới Trúc Cơ Viên Mãn, rồi tới Tàng Kinh Các của phái gặp Trưởng lão Tàng Kinh, đọc hai quyển sách ghi đường lên Kết Đan và Nguyên Anh.', goal: { ev: 'sach', n: 2 }, need: [2, 3], pay: { stone: 300 } },
  { id: 'ketdan', from: null, to: null, title: 'Kết Đan', text: 'Xuống Động Hỏa Thú tầng 2 (cửa trong Động Hỏa Thú, cuối Hẻm núi đông), săn 2 Yêu đan cấp 2 và 200 linh thạch trung phẩm. Đầy tu vi Trúc Cơ Viên Mãn thì bấm B độ kiếp lên Kết Đan (6 đạo lôi).', goal: { realm: [3, 0] }, pay: { stone2: 50 }, ground: 'hoadong2' },
  { id: 'baovat', from: null, to: null, title: 'Đoạt Bảo Vật', text: 'Bạn đã là trưởng lão. Lên võ đài thắng Chưởng môn để đoạt bí tịch, chiêu của vũ khí phái. Phái khác cũng đánh được: đồ phái khác mạnh 80%, thắng lần đầu ngộ thêm hệ.', goal: { win: 'cm', n: 1 }, pay: { tv: 400 } },
  // against the other two sects (Ahn 31/12: nhiệm vụ chiến phái khác không nhận được). Kept at the end: a save holds its place in this list by number
  { id: 'chienpho', from: null, to: null, title: 'Chiến phái khác: Phó chưởng môn', text: 'Tới hai phái còn lại (bấm M ở trận truyền tống), gặp Đệ tử tiếp dẫn, lên võ đài thắng Phó chưởng môn của họ để đoạt vũ khí phái và ngộ thêm hệ.', goal: { win: 'pho', other: 1, n: 2 }, pay: { stone: 300, bac: 200 } },
  { id: 'chiencm', from: null, to: null, title: 'Chiến phái khác: Chưởng môn', text: 'Trở lại hai phái còn lại, thắng Chưởng môn của họ trên võ đài để đoạt bí tịch chiêu của vũ khí phái ấy.', goal: { win: 'cm', other: 1, n: 2 }, pay: { stone2: 30, bac: 400 } },
  // chapter II, Đại Chiến Nhị Phái (Ahn's sheet, 31/12); always added at the end, a save holds its place in this list by number
  { id: 'c2_hoa', from: null, to: null, title: 'Thử thách Hỏa Quốc', text: 'Bấm M hai lần, qua Hỏa Quốc phía tây. Chưởng môn đứng trước Hỏa Điện, bấm vào để thách đấu. Thắng được Anh Nguyên Quả.', goal: { kill: 'c2_hoa', n: 1 }, pay: { stone2: 60, tv: 400 }, end: 'Chưởng môn Hỏa Quốc: "Quả này ngươi xứng. Cuồng Tà Môn thì không dễ nói chuyện như ta đâu."' },
  { id: 'c2_kd', from: null, to: null, title: 'Kết Đan Viên Mãn', text: 'Tu tới Kết Đan Viên Mãn. Mỗi bước cần 2 Yêu đan cấp 2 và linh thạch trung phẩm, săn ở Động Hỏa Thú tầng 2; bước cuối thêm Anh Nguyên Quả.', goal: { realm: [3, 3] }, pay: { stone2: 80 }, ground: 'hoadong2' },
  { id: 'c2_lt', from: null, to: null, title: 'Vào Yêu Hải: Toái Tinh Đảo', text: 'Cổng Yêu Hải đã mở cho bạn. Bấm M hai lần, qua Toái Tinh Đảo, diệt 8 Đăng ngư nhân trên các đảo.', goal: { kill: 'lt_ngu', n: 8 }, pay: { stone2: 80, tv: 600, items: { yeudan4: 1 } } },
  { id: 'c2_na', from: null, to: null, title: 'Nguyên Anh', text: 'Đầy tu vi Kết Đan Viên Mãn, đủ 2 Yêu đan cấp 3 và 600 linh thạch trung phẩm (săn ở Toái Tinh Đảo) thì bấm B độ kiếp lên Nguyên Anh (9 đạo lôi).', goal: { realm: [4, 0] }, pay: { stone2: 100 }, ground: 'loantinh' },
  { id: 'c2_ct', from: null, to: null, title: 'Vẫn Thần Cốc', text: 'Bấm M hai lần, qua Vẫn Thần Cốc, diệt 8 Cổ thi quanh bộ hài cốt.', goal: { kill: 'ct_thi', n: 8 }, pay: { stone2: 120, tv: 1000 } },
  { id: 'c2_ta', from: null, to: null, title: 'Đại Chiến Nhị Phái', text: 'Cổng Cuồng Tà Môn ở góc đông bắc Vẫn Thần Cốc. Lên đấu trường giữa đảo, hạ Chưởng môn Cuồng Tà để kết thúc cuộc chiến hai phái. Thắng được Cuồng Tà Lệnh.', goal: { kill: 'c2_ta', n: 1 }, pay: { stone2: 200, tv: 2000 }, end: 'Chưởng môn Cuồng Tà: "Mấy trăm năm, rốt cuộc lại thua một kẻ từ Lương Quốc tới."' },
  { id: 'c2_tn', from: null, to: null, title: 'Chợ Thành Lương', text: 'Về Thành Lương Quốc gặp Thương nhân ở phía nam quảng trường, bán một món đồ dư lấy bạc hoặc linh thạch.', goal: { ev: 'ban', n: 1 }, pay: { bac: 1000 } },
  { id: 'c2_nv', from: null, to: null, title: 'Nguyên Anh Viên Mãn', text: 'Tu tới Nguyên Anh Viên Mãn. Mỗi bước cần 2 Yêu đan cấp 3 (Toái Tinh Đảo) và linh thạch trung phẩm (nhiều nhất ở Vẫn Thần Cốc); bước cuối thêm Cuồng Tà Lệnh.', goal: { realm: [4, 3] }, pay: { stone2: 300 }, ground: 'loantinh' },
];
// the five chapters, by realm: I Phàm Nhân → Trúc Cơ, II Kết Đan and Nguyên Anh, III Hóa Thần, IV Anh Biến, V Vấn Đỉnh
const CHAPTERS = [['I', 'Lương Quốc'], ['II', 'Đại Chiến Nhị Phái'], ['III', 'Sở Quốc'], ['IV', 'Xích Tước'], ['V', 'Thiên Diễn']];
const chapOf = r => CHAPTERS[r <= 2 ? 0 : r <= 4 ? 1 : r - 3];
const chapName = r => { const c = chapOf(r); return `Chương ${c[0]}: ${c[1]}`; };
const SECTS = {
  hangnhac: { n: 'Hằng Hà phái', look: 'Kiếm tu, chính phái', wep: 'tulong', text: 'Từng thống nhất Lương Quốc năm trăm năm trước, nay sa sút nhưng còn nhiều tiên pháp. Đệ tử chia bậc theo màu áo: xám, vàng, đen, trắng, đỏ, tím. Tạp dịch gánh nước, đốn củi; năm viện Kim Mộc Thủy Hỏa Thổ; hậu sơn để nội môn tu.', col: '#8a5ad0' },
  huyendao: { n: 'Huyệt Phù Phái', look: 'Phù lục, chính phái', wep: 'phuto', text: 'Phái trẻ, năm trăm năm trước còn vô danh, giờ lấn át Hằng Hà nhờ thuật phù lục: bùa vẽ bằng huyết mực, tung ra là nổ, đốt lên là gọi được linh thú. Đệ tử ai cũng mang theo một xấp bùa.', col: '#3aa86a' },
  thiam: { n: 'Âm Phiến Phái', look: 'Hồn phiến, tà phái', wep: 'amthi', text: 'Phái tà dùng hồn phiến: lá cờ nhốt oan hồn, phất lên là âm khí ùa ra. Luyện thi khôi từ xác chết, tu bằng âm khí ban đêm. Người ngoài sợ, nhưng sức mạnh tăng nhanh nhất.', col: '#8a8ac0' },
};

// the save: one object in localStorage; a new key, so nothing of the old ink-wash game carries over
const SAVE_KEY = 'nghichmenh.c1';
// SAVE_V 2 (25/12/2026): skills, treasures and all but the element weapons were removed, so every character starts again (Ahn's call)
// SAVE_V 3 (27/12/2026): Ahn asked for every player to start over after the chapter I rework
const SAVE_V = 3;
const newSave = (name, gender, look) => ({ v: SAVE_V, name, gender, look, r: 0, s: 0, tv: 0, stone: 10, items: {}, q: 0, qc: 0, qtake: false, sect: null, open: {}, kills: {}, tut: 0, seen: Date.now(), hp: 100, phong: 0, fly: 0 });
// three characters per account on this device; the login screen picks the account, the select screen the slot
const SLOTS = 3, slotKey = (acct, i) => `${SAVE_KEY}.${acct}.${i}`;
let saveSlot = SAVE_KEY;
const useSlot = k => { saveSlot = k; };
const loadSave = (k = saveSlot) => { try { const o = JSON.parse(localStorage.getItem(k)); return o && o.v === SAVE_V ? o : null; } catch (e) { return null; } };
const writeSave = S => { try { S.seen = Date.now(); localStorage.setItem(saveSlot, JSON.stringify(S)); } catch (e) { } };
const wipeSave = (k = saveSlot) => { try { localStorage.removeItem(k); } catch (e) { } };
// the old single save becomes the first character of whoever logs in first
const adoptOldSave = acct => { try { const o = localStorage.getItem(SAVE_KEY); if (o && !localStorage.getItem(slotKey(acct, 0))) { localStorage.setItem(slotKey(acct, 0), o); localStorage.removeItem(SAVE_KEY); } } catch (e) { } };
// offline: half the meditation rate, at most 12 hours, never past a full bar
function offline(S) { if (!S.open.meditate) return 0; const h = Math.min(12 * 3600, (Date.now() - (S.seen || Date.now())) / 1000); const add = Math.min(needTv(S.r, S.s) - S.tv, medRate(S.r, S.s) * .5 * h); return Math.max(0, Math.floor(add)); }

// self-check of the tables
(() => { let r = 0, s = 0, n = 0; while (true) { const c = cost(r, s); console.assert(c && c.stone >= 0, 'cost', r, s); for (const k in c.items) console.assert(ITEM[k], 'item', k); const nx = nextOf(r, s); if (!nx) break; [r, s] = nx; n++; } console.assert(n === 1 + 10 + 4 * 6 - 1, 'steps', n); })();
// Trúc Cơ: a bar filled on beasts of your own level, one king to nineteen of them, must not pay for its own breakthrough
for (let s = 0; s < 3; s++) { const L = heroLvOf(2, s), P = lvPow(L); let got = 0, n = 2000; for (let i = 0; i < n; i++) got += stoneDrop(P, i % 20 === 0, i % 20 === 0) / n; const kills = needTv(2, s) / (killTv(2, s, L) * 1.45); /* a king is worth ten */ console.assert(got * kills < cost(2, s).stone && got * kills > cost(2, s).stone * .5, 'stones', s, got * kills); }
// chapter II's prices are the sheet's: 200 .. 500 trung phẩm into Kết Đan, 600 .. 1500 into Nguyên Anh, a treasure at each Viên Mãn
console.assert([[2, 3], [3, 0], [3, 1], [3, 2], [3, 3], [4, 0], [4, 1], [4, 2]].map(q => cost(...q).stone2).join() === '200,300,400,500,600,900,1200,1500' && cost(3, 2).items.anhnguyen === 1 && cost(3, 2).items.yeudan3 === 2 && cost(4, 2).items.hoathanlenh === 1 && !cost(2, 3).items.ketkim && cost(3, 3).kiep === 9, 'chapter II prices');
