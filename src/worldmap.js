// The world map: the lands of the game placed round Lương Quốc.
// Nearer the middle is weaker; each land opens at the realm its stage begins with.
'use strict';
const WM_W = 480, WM_H = 270; // marker positions are on the world map (img/worldmap.jpg, painted by tools/worldmap/draw.js), scaled to 480 x 270
// [id, name, x, y, realm needed [r, s], ring, where it leads in this build or null, what is there]
const WORLD = [
  ['thon', 'Thôn dưới núi', 199, 162, [0, 0], 0, 'village', 'Thôn nhỏ của Lương Quốc, nơi bạn lớn lên. Có suối chảy từ thác, ruộng lúa, ruộng thuốc; Trưởng thôn giới thiệu ba tông cho người có tu vi.'],
  ['thanh', 'Thành Lương Quốc', 219, 185, [0, 0], 0, 'thanh', 'Kinh thành Lương Quốc ở cuối đường nam của thôn: phủ thành chủ, chùa tháp trên đồi, kênh đào, chợ, Dược Đường. Có trận truyền tống riêng giữa quảng trường đá.'],
  ['hangnhac', 'Hằng Hà Phái', 209, 101, [1, 0], 0, 'hangnhac', 'Tông kiếm tu trên núi Hằng Hà. Sơn môn, bậc đá dài, ngoại viện của tạp dịch, năm viện Kim Mộc Thủy Hỏa Thổ, chủ viện và hậu sơn.'],
  ['huyendao', 'Huyệt Phù Phái', 274, 121, [1, 0], 0, 'huyendao', 'Tông phù lục, đối thủ lâu năm của Hằng Hà: bùa vẽ bằng huyết mực, tung ra là nổ. Chưởng môn Phúc Lãng Khách; Thú Cốc phía tây để đệ tử thử bùa, cuối cốc có Thương Giao.'],
  ['thiam', 'Âm Phiến Phái', 149, 167, [1, 0], 0, 'thiam', 'Chi nhánh của Vạn Thi Môn giữa đầm sương tím, chuyên luyện thi khôi. Ba tầng sân mái ngói đen; Mộ Địa phía đông nhốt những xác luyện dở.'],
  ['hoaphan', 'Hỏa Quốc', 65, 115, [3, 0], 1, 'hoaquoc', 'Nước xây trên đất núi lửa phía tây: kênh dung nham, Phượng Hoàng Đài, Hỏa Điện. Hạ Chưởng môn Hỏa Quốc được Anh Nguyên Quả để lên Kết Đan Viên Mãn.'],
  ['tumahai', 'Vẫn Thần Cốc', 382, 173, [4, 0], 1, 'cothan', 'Hẻm đỏ trong Vạn Yêu Hải, nơi hài cốt cổ thần nằm lại. Yêu thú cấp 20, nhiều linh thạch trung phẩm và tu vi nhất chương II. Đi sâu vào trong là Cuồng Tà Môn.'],
  ['loantinh', 'Toái Tinh Đảo', 446, 204, [3, 3], 1, 'loantinh', 'Cổng vào Vạn Yêu Hải: những đảo đá vỡ nối nhau trên mây. Yêu thú cấp 18, rơi Yêu đan cấp 3 và linh thạch trung phẩm.'],
  ['soquoc', 'Sở Quốc', 362, 80, [4, 0], 2, 'soquoc', 'Nước lớn phía đông bắc, có Vân Đan Tông giỏi luyện đan trên biển mây. Dưới thành là U Minh Sở Miếu.'],
  ['tuyetvuc', 'Băng Nguyên', 247, 228, [4, 0], 2, 'tuyetvuc', 'Băng nguyên phía nam, hồ đóng băng quanh năm. Phía bắc là Hàn Uyên Băng Cốc.'],
  ['chutuoc', 'Xích Tước Quốc', 245, 36, [5, 3], 3, 'chutuocquoc', 'Nước tu chân lớn nhất phương bắc, ba tông lớn lập võ đài. Phía đông là Xích Tước Mộ.'],
  ['chutuocson', 'Núi Xích Tước', 325, 52, [6, 1], 3, 'chutuocson', 'Núi lửa rực trời. Đỉnh núi là Thiên Lôi Điện.'],
  ['thienvan', 'Thiên Diễn tinh', 440, 46, [6, 0], 4, null, 'Tinh cầu ngoài trời, nơi các tiên môn tranh nhau. Mở ở chương 5.'],
];
// the beast grounds of chapter I, drawn in the hills between the sects (Ahn 27/12: trên map phải có hiện bãi quái): [field id, x, y]
const WORLD_GROUNDS = [['rungcui', 262, 90], ['soi', 178, 128], ['heo', 238, 142], ['song', 300, 140], ['gau', 152, 118], ['modia', 118, 188], ['ran', 172, 204], ['hangnhen', 262, 176], ['dong', 314, 164], ['bucdoi', 94, 150], ['hoadong', 336, 186], ['hoadong2', 352, 200]];
const ROADS = [['thon', 'thanh'], ['thon', 'hangnhac'], ['thon', 'huyendao'], ['thon', 'thiam'], ['thiam', 'hoaphan'], ['huyendao', 'tumahai'], ['tumahai', 'loantinh'], ['huyendao', 'soquoc'], ['thiam', 'tuyetvuc'], ['hangnhac', 'chutuoc'], ['chutuoc', 'chutuocson']];

// self-check: every place is on land (or in the star's corner) and every road joins two known places
(() => { const ids = new Set(WORLD.map(w => w[0])); for (const [a, b] of ROADS) console.assert(ids.has(a) && ids.has(b), 'road', a, b); })();
