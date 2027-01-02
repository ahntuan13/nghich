# Thiết kế NGHỊCH: những điều đã chốt

File này gom các quyết định thiết kế Ahn đã chốt, để người cùng làm (và Claude của họ) biết **vì sao** game như bây giờ, không chỉ biết code làm gì. Chi tiết kỹ thuật từng đợt sửa nằm ở `GHI-CHU-CAP-NHAT.md`. Cập nhật tới 2/1/2027.

Ghi "Claude chọn" nghĩa là Claude đã chọn và Ahn chưa xác nhận. Điều đó có thể đổi, nên hỏi Ahn trước khi dựa vào.

## Nguyên tắc chung

- Game chơi trong nhóm bạn, không thương mại. Repo công khai, nên **chỉ dùng hình, nhạc CC0 hoặc tự vẽ bằng mã**. Gói mua trên itch.io, Pinterest, ArtStation chỉ được học kiểu, không đưa file vào repo.
- Sửa trong `src/`, rồi build ra `index.html` ở gốc, không sửa tay. Khi hai PR xung đột ở `index.html` thì build lại từ `src/`.
- Nhiệm vụ mới **luôn thêm vào cuối `QUESTS`** (`src/rules.js`), vì bản lưu nhớ nhiệm vụ theo số thứ tự. Chèn vào giữa sẽ làm hỏng bản lưu.
- **Đừng cho game tự tải lại trang** lúc đang chơi, kể cả khi có bản mới hay card đồ họa lỗi. Hiện chỉ có nút "Có bản mới" và nút đỏ "bấm để vẽ lại".
- Ưu tiên mượt hơn chi tiết. Đừng thêm lại lớp làm mờ, lớp phủ cả màn hình (mix-blend-mode), bóng đổ lớn sau bảng hay WebGL mỗi khung hình (xem mục "Chống lag" và "Màn đen" trong ghi chú).
- Người chơi hay dùng card Intel (UHD, Iris Xe). Lỗi trên máy người chơi ghi vào Firebase RTDB ở `loi/{uid}`.
- Thử nhanh: mở `?acct=test`, dùng `window.dbg` trong console.

## Hình ảnh

- Cả game theo kiểu **tranh mực, thủy mặc màu đậm**, nét như Tale of Immortal (chỉ tham khảo). Bỏ hẳn pixel. Đừng làm nhạt màu.
- Nền giấy vàng nâu, bảng giấy kem viền mực rách, chiêu là ánh sáng (không viền đen), vòng trận phát sáng.
- Hiệu ứng chiêu (Ahn 2/1/2027): hình đặc, rõ, có lực như ba con rồng của Bạch Kim Tam Long Phá. Không dùng nét cọ khô hay vệt mực xám dưới chiêu (Ahn chê). Hình sáng lấy từ gói CC0 (`src/img/fxk/`), tô màu theo chiêu. Mỗi chiêu, dấu đòn boss, chiêu trưởng lão có hình riêng. Hình mới phải gửi ảnh cho Ahn xem trước khi gộp.
- Vũ khí **bay lơ lửng bên người**, không cầm tay. Kiếm phải thanh, nhỏ, ngắn. Hình vũ khí không được cắt góc.
- Bí tịch là cuộn sách tre. Bùa chỉ 1 lá.
- Quái phải có mắt đỏ, chia nhóm Yêu thú/Linh thú, Hung thú/Dị thú, Ma vật/Khôi lỗi/Oán linh, Lão quái (`src/yao.js`). Nam ra nam, nữ ra nữ.
- Cử động phải **mềm, có đà** (Ahn 2/1/2027, sau khi xem ảnh mẫu pixel thì chọn làm xương cho tranh mực thay vì đổi sang pixel): bước chậm dần rồi mới dừng, đuôi, đầu, tà áo lắc trễ rồi lắng lại, thu mình trước đòn, duỗi ra khi đánh. Đừng cho người hay quái đổi dáng đột ngột.
- Góc nhìn chéo khoảng 45° kiểu Võ Lâm cho toàn bộ game, camera cố định quanh nhân vật (`src/iso.js`, PR 45, có thể chưa gộp). `?goc=thang` để xem góc cũ.
- Ahn 1/1/2027: nhà, tường không làm mờ khi nhân vật đứng sau, nhân vật tự đi vòng. Bỏ ruộng bậc thang. Trên tường thành là tháp canh vừa bề dày tường (không phải nhà), cổng thành có bệ riêng với lầu cổng.
- Các phái có nhà nhiều tầng. Huyệt Phù: tường trắng, mái ngói tím, cây xanh, núi xanh ngọc. Âm Phiến giữ nguyên.

## Cảnh giới, tu vi, linh thạch

- Cảnh giới: Phàm Nhân, Ngưng Khí (10 tầng), rồi Trúc Cơ, Kết Đan, Nguyên Anh, Hóa Thần, Anh Biến, Vấn Đỉnh (mỗi cảnh 4 bước Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Viên Mãn).
- Cấp quái tính như cấp người: cấp 11–14 là Trúc Cơ, 15–18 Kết Đan, 19–22 Nguyên Anh, 23–26 Hóa Thần.
- Ahn thấy linh thạch rơi nhiều, đột phá quá dễ, nên luật hiện tại là: **săn đầy thanh tu vi ở bãi đúng cấp chỉ được khoảng nửa số linh thạch cần**, phần còn lại lấy từ boss và nhiệm vụ. Ngồi thiền rất chậm.
- Chương I dùng linh thạch hạ phẩm, từ Kết Đan (chương II) dùng trung phẩm.
- Bước cuối mỗi cảnh giới cần một bảo vật: Anh Nguyên Quả (Chưởng môn Hỏa Quốc), Hóa Thần Lệnh (Chưởng môn Cuồng Tà, sẽ đổi tên thành Cuồng Tà Lệnh ở chương III).

## Trang bị, màu, tỉ lệ rơi

- Chỉ có 2 ô: vũ khí và áo. Không có phụ kiện, cường hóa, danh vọng.
- Vũ khí giữ mọi thứ về đánh (sát thương, hút máu, lên boss); áo giữ mọi thứ về sống (khí huyết, giảm sát thương, né, phản đòn, linh lực).
- **Màu theo số tính năng**, không theo tên: 1 trắng, 2 xanh lá, 3 xanh dương, 4 tím, 5 vàng. Từ chương III thêm **6 trở lên là đỏ (cực phẩm)**. Khí huyết, sát thương, tốc đánh không tính là tính năng. Từ Nguyên Anh trở lên chỉ có tím trở lên.
- Trang bị chia đều theo chương, theo file Excel của Ahn (chương I 5 món, chương II 6 món, chương III 7 món). Đồ chương sau làm sẵn nhưng ẩn (`GEAR_OPEN` trong `src/gear.js`).
- Tỉ lệ rơi ở `src/loot.js`. Ahn muốn: Tinh Anh rơi mạnh, Quái Vương vừa, quái thường ít. Đồ vàng chỉ từ Vương và Tinh Anh, tỉ lệ thấp. 25 Tinh Anh liền không ra vàng thì con thứ 25 chắc ra (Claude chọn). Ngày 2/1/2027 Ahn thấy đồ tím trở lên vẫn rơi nhanh: mọi tỉ lệ tím, vàng (trang bị và bí tịch, cả bãi săn chung) hạ khoảng 40% (Claude chọn mức), Vương rơi tím còn 15–21%.
- **Thương nhân mua mọi thứ trong túi** (Ahn 2/1/2027, Claude đặt giá), trả linh thạch hạ phẩm hoặc gấp ba số đó bằng bạc. Vũ khí, y phục trả bằng giá Sư huynh thu đồ (một phần mười giá thợ rèn). Không mua vũ khí đang cầm, áo đang mặc, và vài vật của cốt truyện (Thư Tử Vân, Tàn Niệm, Ấn Ký) để chuỗi nhiệm vụ không bị kẹt.
- Trong game **Tinh Anh mạnh và hiếm hơn Quái Vương**.
- Vũ khí không kèm chiêu. Chiêu học từ **bí tịch**: nhặt vào túi, bấm để học, học xong sách mất. Gán chiêu vào 5 ô phím 1–5 ở bảng Chiêu Thức (phím L). Chiêu tốn linh lực tính bằng điểm, không có hồi chiêu. Choáng và trói giảm nửa lên boss.
- Vũ khí phái (đoạt từ Phó chưởng môn) là tím, 4 tính năng.

## Chương

- 5 chương theo cảnh giới: I Lương Quốc (tới Trúc Cơ), II Đại Chiến Nhị Phái (Kết Đan, Nguyên Anh), III Sở Quốc (Hóa Thần), IV Xích Tước (Anh Biến), V Thiên Diễn (Vấn Đỉnh).
- Bãi Ngũ Hành (Trúc Cơ) chỉ còn 5 map, mỗi map hai bầy cấp 13 và 14 (Ahn 1/1/2027: 10 map trùng, gộp lại). Thú Cốc đã bỏ, thú của nó ở Rừng củi Hằng Hà.
- Chương II ở `src/ch2.js`: Động Hỏa Thú tầng 2, Hỏa Quốc, Toái Tinh Đảo, Vẫn Thần Cốc, Cuồng Tà Môn. Hai Chưởng môn từng quá trâu, đã giảm.

### Chương III (đã làm, còn nhạc hai vùng, tổ đội phụ bản, và Người Bí Ẩn vẫn đứng cả ngày; bản kế hoạch: `KE-HOACH-CHUONG-3.md`, chỗ Claude tự chọn: `GHI-CHU-CAP-NHAT.md`)

Theo kịch bản `Kich_Ban_Game_Chuong_3_v2` của Ahn, Ahn chốt ngày 1/1/2027:

- Hai vùng Sở Quốc (cấp 22–24) và Băng Nguyên (cấp 24–26), hai phụ bản U Minh Sở Miếu và Hàn Uyên Băng Cốc.
- Chuỗi đêm 5 bước ở mỗi vùng. Người Bí Ẩn Đội Nón Đen chỉ hiện 21:00–03:00 giờ Việt Nam (lấy giờ từ máy chủ). Ban ngày làm nhiệm vụ ngày được Dấu Đêm; 2 Dấu Đêm gọi phân thân 30 phút, tối đa 1 lần mỗi ngày. "5/5 chuỗi đêm" là 5 bước của một chuỗi, mỗi vùng làm một lần.
- Xong hai chuỗi được **Hóa Thần Lệnh** (vật mới), cần để đột phá lên Hóa Thần. Vật cũ của Chưởng môn Cuồng Tà đổi tên thành Cuồng Tà Lệnh, công dụng giữ nguyên.
- Chương III kéo tới Hóa Thần Viên Mãn. Độ kiếp lên Hóa Thần có thêm **tâm ma**: đánh bản sao của chính mình.
- 7 món đồ: 3 món Excel rơi ngoài bãi, 4 món mới từ phụ bản và ghép mảnh.
- 3 Tàn Trang Hóa Thần Quyết ghép thành một bí tịch đỏ.
- Chuỗi ẩn Người Bí Ẩn 3 việc, cuối chuỗi được Anh Biến Ngọc.
- Làm 5 đợt: nền và hai vùng; nhiệm vụ ngày và giờ thật; phụ bản Sở Miếu; phụ bản Băng Cốc; đồ, tâm ma, kết chương. Tổ đội trong phụ bản làm sau.

### Chương IV (đã lên main, **Claude tự đề xuất, Ahn chưa xác nhận**; bản kế hoạch: `KE-HOACH-CHUONG-4.md`, tên và số cụ thể: `GHI-CHU-CAP-NHAT.md`)

- Xích Tước, Anh Biến: hai vùng, hai phụ bản, võ đài ba tông cho Vật phẩm tiên môn, Điện Chủ Thiên Lôi Điện giữ Thiên Lôi Ấn.
- Có kịch bản của Ahn thì làm theo kịch bản, sửa lại các chỗ trên.

## Nhiệm vụ ngày (đã lên main, **Claude tự đề xuất, Ahn chưa xác nhận**; bản kế hoạch: `KE-HOACH-NHIEM-VU.md`)

- Từ Trúc Cơ: Lệnh Tông Môn 10 việc mỗi ngày, làm đủ được 15% thanh tu vi và 15% linh thạch đột phá của bậc đang đứng; đủ 4 ngày trong tuần thêm 10%. Việc này làm game nhanh hơn: muốn chậm lại thì hạ `NV_PART`, `NV_MARK`, `NV_WEEK` trong `src/nhiemvu.js`.
- Truy Sát Lệnh (đã lên main): mỗi ngày thêm tối đa 3% thanh tu vi và 3% linh thạch, mỗi tuần thêm 5% và 5% (`TS_PART`, `TS_PART_WEEK` trong `src/truysat.js`). Cơ duyên: mỗi loại một lần một ngày, cộng lại tối đa khoảng 8% tu vi và 3% linh thạch một ngày (`src/coduyen.js`). Mục tiêu và boss cơ duyên không rơi đồ, nên tỉ lệ rơi đồ giữ nguyên.

## Phụ tuyến (đã lên main, **Claude tự viết, Ahn chưa xác nhận**)

- Kết Đan: **Đan phương cổ** (đường tu cẩn trọng, bạn đường phản trắc, động phủ cổ tu). Nguyên Anh: **Hóa Phàm** (sống như người phàm để ngộ, rồi đấu tâm ma). Mỗi mạch làm một lần.
- Hóa Thần: **Nhân quả** (em gái của Tề Vân tìm tới; kẻ giật dây là đồ đệ của Khô Mộc). Anh Biến: **Mộng trung đạo** (giấc mộng nơi không ai phải chết; chân và giả).
- Bốn mạch là một chuỗi: Nhân quả mở khi xong hai mạch đầu, Mộng trung đạo mở sau Nhân quả. Lựa chọn cũ đổi người gặp và lời nói về sau (đan cho ai, thật hay dối, giết hay tha); không đổi thưởng, trừ mạch Đan phương cổ.
- Không chép cốt truyện, tên người hay vật của truyện nào. Không thêm vật phẩm mới, không phụ kiện, không cường hóa, không danh vọng.
- Số thưởng ở `PP_STEP`, `PP_END` trong `src/phutuyen.js`, nhận một lần mỗi mạch, tính theo một bậc Trung Kỳ: Đan phương cổ 32% thanh tu vi và 23% linh thạch đột phá, Hóa Phàm 28% và 20%, Nhân quả 36% và 26%, Mộng trung đạo 40% và 29%.

## Online

- Firebase (gói miễn phí, không Cloud Functions): lưu mây, thấy nhau cùng map, thấy chiêu của nhau, chat, tỷ thí, Sinh Tử Đài.
- Bãi săn chung (Sơn đạo): mỗi bãi 1 Tinh Anh và 5 Boss Vương, máu dùng chung, đồ thuộc người kết liễu, có Tinh phẩm và Vương phẩm, giao dịch được. Giao dịch (Ahn 1/1/2027, thay luật cũ "chỉ đồ bãi chung"): được mọi thứ trong túi (vật phẩm, vũ khí, y phục, bạc, linh thạch, đồ săn), trừ vũ khí đang cầm và y phục đang mặc; bảng riêng phím U (J đã là Sổ nhiệm vụ), tách khỏi tổ đội (O).
- Luật RTDB ở `firebase/`. **Ahn phải tự dán luật vào Firebase Console** mỗi khi luật đổi, và phải dán trước khi gộp PR.
- Quái thường ở mọi bãi dùng chung khi đã dán luật mới; boss màu, Tinh Anh chương II, võ đài vẫn chạy riêng từng máy. Chưa có máy chủ phân xử.

## Nhạc

- 6 bài miễn phí: Kevin MacLeod (CC BY 4.0) và BiteMe Games (CC0). Cách thay bài ở mục "Nhạc nền" trong ghi chú.
- Trần bộ nhớ hình (Ahn duyệt 1/1/2027, sau khi card Intel lỗi nhiều): khoảng 200 MB canvas. PR nào đụng tới hình phải đo bộ nhớ trên cùng một vòng đi (thôn, thành, Hằng Hà) và không vượt trần. Không thêm thư viện vẽ mới (Pixi, WebGL mỗi khung hình), không thêm lớp làm mờ.

## Góc nhìn (Ahn chốt 1/1/2027, tối)
- Quay về góc nhìn thẳng cũ, không nghiêng 45° nữa. Chỉ nâng camera cao lên như Võ Lâm: nhìn rộng hơn, người nhỏ hơn (zoom 1.02 mọi map, trừ võ đài 1.06).
- Góc nghiêng vẫn còn trong code, chỉ bật khi mở với `?goc=xien` (để thử, không phải bản chính).
- Mọi máy vẽ cọ mịn 1,5 lần (trước card thường 2, Intel 1,5), để bộ nhớ card gần trần 200 MB (Ahn chốt 1/1/2027). `?net=2` để xem bản 2 lần. Không có chỗ nào hiện hình pixel; pixel chỉ là khung để cọ tô lên, không viết lại để bỏ khung (việc rất lớn, lợi ít).
- Card Intel, hoặc máy từng bị lỗi card, tự vẽ mọi hình 2D trong RAM thay vì trên card (Ahn thử `?cpu=1` 1/1/2027: hết lỗi). `?cpu=0` để tắt hẳn, `?cpu=1` để bật trên máy khác. Game không tự bật toàn màn hình nữa (F11 hoặc `?full=1`).
- Bình máu (Ahn 1/1/2027): mỗi chặng cảnh giới một bình, hồi số máu cố định: Hồi Xuân 80 (Ngưng Khí tầng đầu), Hồi Huyết 200 (Ngưng Khí tầng cao), Đại Hoàn 400 (Trúc Cơ), Huyết Linh 700 (Kết Đan), Cửu Chuyển 1200 (Nguyên Anh, Hóa Thần). Giá 15/35/80/200/400 bạc. Số do Claude chọn theo bể máu (100 + 35 mỗi tầng, áo thêm tới 1/3).

## Tên riêng (Ahn chốt 2/1/2027)
- Game **không dựa theo truyện nào**. Không dùng tên nước, tông, vùng, nhân vật hay bảo vật lấy thẳng từ truyện có tác giả (trước đây là Tiên Nghịch). Tên mới đặt phải tự nghĩ, không lấy từ Tiên Nghịch, Phàm Nhân Tu Tiên, Tru Tiên, Đấu Phá.
- Đã đổi: Triệu Quốc → Lương Quốc (Thành Lương Quốc), Tu Ma Hải → Vạn Yêu Hải, Loạn Tinh → Toái Tinh Đảo, Cổ Thần Chi Địa → Vẫn Thần Cốc, Đấu Tà → Cuồng Tà Môn (Cuồng Tà Lệnh), Tuyết Vực → Băng Nguyên, Vân Thiên Tông → Vân Đan Tông, Chu Tước → Xích Tước (chương IV), Lôi Tiên Điện → Thiên Lôi Điện (Thiên Lôi Ấn), Thiên Vận → Thiên Diễn (chương V), Hang viên châu → Hang bia cổ.
- Giữ: thuật ngữ chung của thể loại (Trúc Cơ, Kết Đan...), tên cảnh giới **Anh Biến, Vấn Đỉnh** (Ahn chọn giữ), Sở Quốc, Hỏa Quốc, ba phái Hằng Hà, Huyệt Phù, Âm Phiến, tên thần thoại.
- Bách khoa chỉ ghi những gì game có (tới Vấn Đỉnh). Mã nội bộ (`hangnhac`, `chutuoc`, `loantinh`...) giữ nguyên để không hỏng bản lưu.
