// The telling: the opening, one line of story for each main quest, and the guide a player can open when they forget.
// Novel characters only appear in the narration; the player's own name is put in where {n} stands.
const INTRO = [
  ['vista', 'Triệu Quốc, một nước nhỏ nằm ở rìa tu chân giới. Dưới núi, phàm nhân cày ruộng, đốn củi. Trên núi cao, tiên môn ẩn mình trong mây.'],
  ['login', 'Người ta truyền nhau: ai có linh căn, dẫn được linh khí trời đất vào người, sẽ sống lâu hơn núi sông, đạp kiếm mà bay, gọi gió hô mưa.'],
  ['login', 'Nhưng đường tu là đường nghịch. Thuận theo trời thì làm phàm nhân, sinh lão bệnh tử. Nghịch trời mới thành tiên, và mỗi lần phá cảnh, trời giáng kiếp xuống.'],
  ['scene', 'Năm ấy, ở một thôn nhỏ dưới chân núi, có một thiếu niên tên {n}. Cha đốn gỗ, mẹ hái thuốc. Không ai nghĩ đứa trẻ ấy sẽ bước lên tiên lộ.'],
  ['vista', 'Truyện cũ còn kể, cũng thời ấy, một thiếu niên khác của Triệu Quốc rời thôn lên núi. Về sau người đời gọi hắn là Vương Lâm. Đường của hắn là truyện của hắn.'],
  ['scene', 'Còn đường của {n}, bắt đầu từ sáng nay. Mẹ đang gọi ngoài sân.'],
];
// keyed by quest id: shown as a chapter card when that quest begins
const STORY_Q = {
  linhchi: 'Mẹ ho đã mấy hôm. Thuốc trong thôn hết, chỉ bìa rừng tây nam còn Linh Chi.',
  soi: 'Sói gió bên kia sông tràn sang, cắn chết gà vịt. Thợ săn cần thêm người.',
  bia: 'Lão tiều phu kể: trong hang có tấm bia cổ, chữ trên đó sáng lên vào đêm trăng.',
  thien: 'Chữ trên bia là một lối thở. Ngồi yên, dẫn luồng khí mát ấy vào người xem sao.',
  dan: 'Linh khí vào người rồi lại tan. Thư sinh nói cần một viên đan để giữ nó lại.',
  pha: 'Có đan, có linh khí. Đã tới lúc phá vỡ giới hạn của phàm nhân.',
  tong: 'Tin lan khắp thôn: sứ giả tiên môn đã tới. Ai có tu vi sẽ được thu làm đồ đệ.',
  len: 'Rời thôn, rời cha mẹ. Đường lên sơn môn xa, ngoảnh lại chỉ còn khói bếp.',
  nuoc: 'Tạp dịch chưa được học tiên pháp. Muốn được để mắt tới, trước hết phải gánh nước.',
  cui: 'Bếp tông môn nuôi cả trăm miệng ăn, củi chưa bao giờ đủ.',
  yeu: 'Rừng củi có yêu thú, mấy tạp dịch đã bị thương. Chấp sự cần người ra tay.',
  doi: 'Công sức có chỗ đổi: Cống Hiến Đường đổi điểm lấy đan dược và pháp khí.',
  hauson: 'Trưởng lão truyền công để ý tới ngươi. Hậu sơn linh khí dày, ít ai được lên.',
  truc: 'Ngưng Khí mới là bậc đầu. Muốn lên Trúc Cơ phải chịu thiên kiếp: trời không để ai nghịch dễ dàng.',
};
const GUIDE = [
  ['Mục tiêu', 'Làm theo bảng <b>Nhiệm vụ</b> ở góc trái, từ thôn tới tận Kết Đan. Bấm vào bảng, hoặc bấm <kbd>G</kbd>, nhân vật tự đi tới chỗ làm. Mũi tên vàng dưới chân cũng chỉ đường.'],
  ['Đi lại', '<kbd>W A S D</kbd> hoặc phím mũi tên để đi, bấm chuột vào đất để tới đó. <kbd>F</kbd> nói chuyện, hái, nhặt, đọc bia. <kbd>V</kbd> ngự kiếm bay qua núi, sông (lên Trúc Cơ, gặp Phó chưởng môn của phái học).'],
  ['Đánh', '<kbd>Space</kbd> đánh thường: tầng 1 chém gần bằng vũ khí; từ tầng 2 / 4 / 7 gặp Đại đệ tử của phái học phóng 2 / 3 / 4 phi kiếm, linh phù hoặc đầu lâu nhỏ theo màu hệ. Vũ khí mua chỉ tăng sát thương. <kbd>X</kbd> bật tự đánh. <kbd>1</kbd> tuyệt kỹ ngũ hành, tốn linh lực. <kbd>2</kbd> Ngũ Hành Quy Nhất khi đã có Ngũ Hành Châu. Ra chiêu thì dưới chân có vòng sáng theo màu hệ.'],
  ['Ngũ hành', 'Đánh hệ mình khắc thì mạnh hơn 20% (vũ khí phái 30%), đánh hệ khắc mình thì yếu đi chừng ấy. Quái ghi hệ trong ngoặc trước tên.'],
  ['Linh lực', 'Thanh lam dưới thanh máu. Tự hồi chậm, ngồi thiền hồi nhanh. <kbd>R</kbd> uống Hồi Linh Đan, <kbd>T</kbd> uống thuốc máu.'],
  ['Tu luyện', 'Ngưng Khí chủ yếu lên bằng săn quái và nhiệm vụ; ngồi thiền (<kbd>Q</kbd>) được rất ít, chỉ ngồi được ở chỗ bế quan. <kbd>B</kbd> mở bảng Tu luyện: đủ tu vi, linh thạch và vật phẩm thì đột phá.'],
  ['Trúc Cơ Đan', 'Săn ba vị linh thảo, mỗi vị có hai boss khác hệ, rơi 40% mỗi lần: Thạch Hùng Quả (Thạch Giáp Hùng Vương ở Bãi gấu tây, hoặc Hàn Sương Lang Vương ở Bờ sông đông), Xà Linh Thảo (Độc Nhãn Xà Vương ở Hốc rắn, hoặc Hắc A Cẩu ở Mộ Địa Âm Phiến), Chu Ty Hoa (Bạch Chu Mẫu ở Hang nhện, hoặc Hổ Vương ở Bãi gấu tây). Bị boss khắc hệ thì đánh con kia. Đem về Đan sư cùng 400 linh thạch để luyện.'],
  ['Thiên kiếp', 'Lên Trúc Cơ 3 đạo lôi, Kết Đan 6, mỗi đại cảnh giới sau thêm 3. Đứng yên mà hứng sét: mỗi đạo chịu được làm thân thể mạnh thêm. Lắp pháp bảo chống kiếp trước khi độ.'],
  ['Bậc trong phái', 'Tự lên theo cảnh giới, hiện dưới tên nhân vật: nội môn (Ngưng Khí 5), chân truyền (Trúc Cơ), trưởng lão (Kết Đan).'],
  ['Võ đài', 'Gặp Đệ tử tiếp dẫn phái nào thì đấu ở phái đó, cả phái mình. Phó chưởng môn (từ chân truyền) cho vũ khí phái; Chưởng môn (từ trưởng lão) cho bí tịch, chiêu của vũ khí ấy. Đồ phái khác mạnh 80%, thắng phái khác lần đầu ngộ thêm hệ. Đấu lại phải chờ 15 phút.'],
  ['Ngũ Hành Châu', 'Rơi từ boss săn (30%) và Chưởng môn (10%). Mộc, Thủy, Thổ cộng thẳng 20% máu, linh lực, phòng vệ. Có viên đầu tiên thì học Ngũ Hành Quy Nhất (<kbd>2</kbd>); Kim làm chậm, Hỏa chí mạng. Đủ 5 viên thì châu xoay sau lưng. Thua đấu pháp mất một viên.'],
  ['Boss săn', 'Boss ghi chữ SĂN không tự đánh mình; phải bấm vào mới đánh. Mạnh, 15 phút mới hiện lại, rơi áo có kháng hệ, Yêu đan, Ngũ Hành Châu.'],
  ['Linh thạch, bạc', 'Linh thạch để đột phá: có từ săn quái, boss, nhiệm vụ, võ đài. Chương I dùng hạ phẩm (viên nhỏ, trắng). Từ Kết Đan (chương II) dùng trung phẩm (viên vuông, xanh ngọc). Chương I chỉ Hỏa Thú, boss màu tím và vàng, nhiệm vụ Kết Đan và Chưởng môn trả trung phẩm; còn lại mang hạ phẩm tới Linh Thạch Điện của phái (ở sân Sơn Môn) luyện, 11 viên được 1. Yêu đan cũng vậy: cấp 1 cho Trúc Cơ, cấp 2 cho Kết Đan (Đan sư luyện 5 viên cấp 1 thành 1 viên cấp 2). Bạc để mua vũ khí ở thợ rèn và đổi đồ ở Chấp sự cống hiến: có từ diệt quái và làm việc trong phái.'],
  ['Bãi quái', 'Thôn chỉ có đường lên ba phái và xuống Thành. Bãi quái chương I đi từ <b>Sơn đạo</b> ở sân Sơn Môn của phái nào cũng được (Hằng Hà: bên phải trận truyền tống; Huyệt Phù, Âm Phiến: sân phía tây, dưới cổng bãi riêng của phái). Đánh xong ra cổng là về lại đúng Sơn đạo đó. Bản đồ (<kbd>M</kbd>) có ghi tên và cấp từng bãi. Trước khi vào phái, sói gió lảng vảng ven suối phía tây thôn.'],
  ['Đi xa', '<kbd>M</kbd> một lần xem bản đồ nơi đang đứng, lần nữa mở bản đồ thế giới, lần ba (hay <kbd>Esc</kbd>) để đóng. Muốn qua vùng khác phải đứng trên <b>trận truyền tống</b> (vòng đá có chữ) rồi chọn nơi đến. <kbd>P</kbd> dùng phù truyền tống.'],
  ['An toàn', 'Thôn, sân sơn môn là vùng an toàn: yêu thú không theo vào. Ngất thì tỉnh lại ở nhà hoặc sơn môn, mất 10% linh thạch.'],
  ['Y phục', 'Lên cảnh giới mở thêm một bộ; boss rơi thêm áo. Mỗi áo cộng máu và kháng một hệ; áo boss phải đủ cảnh giới mới mặc. Đổi trong Túi đồ (<kbd>I</kbd>).'],
  ['Đấu pháp', 'Từ Trúc Cơ, đứng cạnh người chơi khác bấm <kbd>F</kbd> để thách đấu, cùng đại cảnh giới. Thua mất 10% linh thạch và một viên Ngũ Hành Châu.'],
  ['Tra cứu', '<kbd>K</kbd> mở Bách khoa: vũ khí, quái, vật phẩm và nơi kiếm. <kbd>H</kbd> mở lại bảng này.'],
  ['Lưu game', 'Game tự lưu mỗi vài giây trên máy này và lên mây khi đăng nhập. Mỗi tài khoản có 3 nhân vật, đổi ở màn chọn nhân vật.'],
];
