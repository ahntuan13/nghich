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
  ['Mục tiêu', 'Làm theo bảng <b>Nhiệm vụ</b> ở góc trái. Bấm vào bảng, hoặc bấm <kbd>G</kbd>, nhân vật tự đi tới chỗ làm. Mũi tên vàng dưới chân cũng chỉ đường.'],
  ['Đi lại', '<kbd>W A S D</kbd> hoặc phím mũi tên để đi, bấm chuột vào đất để tới đó. <kbd>F</kbd> nói chuyện, hái, nhặt, đọc bia. <kbd>V</kbd> ngự kiếm bay qua núi, sông.'],
  ['Đánh', '<kbd>Space</kbd> đánh thường, đứng gần là tự đánh. Vũ khí đi theo hệ của nhân vật, mua ở thợ rèn của phái. Boss có thanh máu riêng ở trên.'],
  ['Tu luyện', '<kbd>Q</kbd> ngồi thiền để tăng tu vi; tắt game vẫn tu được một nửa, tối đa 12 giờ. Hậu sơn tu nhanh gấp rưỡi, <b>Bế Quan Đài</b> gấp đôi. <kbd>B</kbd> mở bảng Tu luyện: đủ tu vi, linh thạch và vật phẩm thì đột phá.'],
  ['Thiên kiếp', 'Phá một đại cảnh giới thì trời giáng kiếp. Đứng yên mà hứng sét: mỗi đạo chịu được làm thân thể mạnh thêm. Đạo cuối là Lôi Long, đánh mạnh nhất. Thua thì mất nửa tu vi và linh thạch đã bỏ ra.'],
  ['Linh thạch', 'Có bốn phẩm: hạ, trung, thượng, cực. Đủ 100 viên tự gộp thành một viên phẩm trên. Diệt yêu thú và làm nhiệm vụ để có thêm.'],
  ['Đi xa', '<kbd>M</kbd> mở bản đồ thế giới. Muốn qua vùng khác phải đứng trên <b>trận truyền tống</b> (vòng đá có chữ) rồi chọn nơi đến.'],
  ['An toàn', 'Thôn, sân sơn môn là vùng an toàn: yêu thú không theo vào. Ngất thì tỉnh lại ở nhà hoặc sơn môn, mất 10% linh thạch.'],
  ['Tra cứu', '<kbd>K</kbd> mở Bách khoa: vũ khí, quái, vật phẩm và nơi kiếm. <kbd>H</kbd> mở lại bảng này.'],
  ['Y phục', 'Mỗi lần lên cảnh giới mở thêm một bộ y phục, đổi trong Túi đồ (<kbd>I</kbd>).'],
  ['Người trong thôn, trong phái', 'Người có tên xanh trên đầu là chủ quầy: đứng cạnh bấm <kbd>F</kbd> để nói chuyện.'],
  ['Lưu game', 'Game tự lưu mỗi vài giây trên máy này. Mỗi tài khoản có 3 nhân vật, đổi ở màn chọn nhân vật.'],
];
