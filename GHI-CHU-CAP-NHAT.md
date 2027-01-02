# Ghi chú cập nhật NGHỊCH


## Linh thảo và người cơ duyên có hình riêng, 2/1/2027
Ahn: vài linh thảo không có tạo hình; thương nhân lạ, tu sĩ trọng thương, đồng môn nhập định không thấy tạo hình.
- Linh thảo ngoài bãi: trước bốn loại (linh chi, Thanh Diệp thảo, Huyết sâm, Tuyết nấm) dùng chung hình linh chi. Nay mỗi loại một hình (`THING.herbthanh`, `herbsam`, `herbnam` trong `things.js`), chọn theo `h.k` qua `herbPic()`, vẽ to 28×22. Linh thảo nhiệm vụ (`nvHerb`) dùng hình Thanh Diệp.
- Người: `nvMan` giờ vẽ hình người thật của game (`window.C3FIG`, gán mỗi khung trong `render`, gọi `drawP`). Tu sĩ trọng thương `v5` ngồi gục, thương nhân lạ `v3` đứng cạnh vò hàng, đồng môn nhập định theo phái (`disciple`, `hd1`, `ta1`), người luận đạo `scholar`.
## Một chiêu một hình, 2/1/2027 (PR 71)
Ahn: một chiêu ra hai hình lạc nhau (trói dây rồi còn hoa sen). Nguyên nhân: chiêu ngũ hành (phím chiêu `sk`) vẽ hình của nó (`SKF`), rồi với vũ khí phái còn gọi `giftHit` trên từng con, vẽ thêm hình quà (dây leo, băng, cột lửa, gai đất); cộng thêm vòng trận phép và quả nổ. Đã sửa:
- `castSkill` gọi `giftHit(..., quiet)`: quà vẫn có tác dụng nhưng không vẽ (`fxQuiet` trong `sheet`).
- Bỏ vòng trận phép dưới chiêu ngũ hành, bí tịch thường và bí tịch `dt-`. Giữ quả nổ màu (chỉ là ánh sáng).
- Trúng đòn của bí tịch `tr-`, `dt-`: trước là `impacts-crit-hit` (hình của Cực Cảnh Diệt Hồn) và `melee-x-slash` (Liên Hoàn Tam Trảm), nay là tia trúng đòn chung `impacts-hit-spark` như đánh thường.
- Chiêu ngũ hành Mộc, Thủy, Thổ mượn hình của bt9, bt4, bt3: vẽ mới `ng-moc`, `ng-thuy`, `ng-tho` theo kiểu ánh sáng như các trận lớn (`lit()`). Quà vũ khí phái khi đánh thường: `gift-mark` (vết mực loang theo màu hệ, giọt bắn ra) thay cho hình bí tịch. Tam Long Phá trúng đòn `xf-tamlong-no`; Ngũ Hành Quy Nhất bỏ `smallExplosion`; quái cắn người: tia trúng đòn thay móng hổ (hình của Vạn Thú Triệu Lai).
- Quái chết: mực văng ra thành giọt rồi đọng thành vết (inkproto).
- Thử tự động `tools/chieu_mot_hinh.js`: ra từng chiêu một (5 chiêu ngũ hành, 42 bí tịch), ghi mọi hình vẽ ra. Kết quả: mỗi chiêu đúng một hình riêng, chỉ tia trúng đòn là chung.
- Dấu đòn boss và chiêu trưởng lão tỷ thí trước trùng bt1, bt2, bt7, bt28: nay có hình riêng (mục dưới).

## Hình hiệu ứng CC0, vẽ lại các chiêu Ahn khoanh, 2/1/2027 (PR 71)
Ahn chê nét cọ khô (vòng xám dưới chiêu, vệt mực dưới chém) và các hình mới của ngũ hành, quà phái, quái chết; khen ba con rồng (hình đặc, viền vàng, có lực). Đã bỏ hẳn `dry()`, `enso`, `trail`.
- Nguồn hình mới (CC0, ghi ở `src/img/fxk/NGUON.txt`): Kenney Particle Pack (39 hình trắng: vệt chém, vệt sáng, xoáy, tia sét, khói, lửa, vòng) và một bộ nổ lửa 16 khung (`no_lua.png`, gói "70 Animated 2D Game Effects"). Mỗi hình cắt sát mép, thu về cạnh 256, khoảng 800 KB cả thư mục. `build_game.sh` chép sang `img/fxk/`.
- `strokes.js`: `tx(tên, x, y, rộng, cao, góc, màu, độ đậm, cộng sáng)` vẽ một hình, tô màu bằng `source-in` rồi giữ lại (tối đa 120 bản tô). `boom(x, y, r, u)` chạy bộ nổ lửa. Cách vẽ cho rõ trên nền giấy: lớp màu đậm (c[2]) làm viền, lớp màu chính, lõi trắng cộng sáng.
- Vẽ lại: `dt-kiem` (kiếm vàng viền đậm, vòng khí ở mũi), `dt-flame` (dãy lưỡi lửa cao dần về đầu), `melee-x-slash` (ba nhát trăng khuyết), `melee-blade-beam-slash` (kiếm khí dày hơn, vệt gió xanh), `ng-moc` (măng tre đâm lên giữa xoáy lá), `ng-thuy` (xoáy nước và cột nước phun, giọt rơi), `ng-tho` (vòng chấn động, đá văng, bụi), `gift-mark` (chớp nổ theo màu hệ), `impacts-death-poof` (hồn bay lên thành khói tím).
- Rồng va quái: `xf-tamlong-no` thành vụ nổ lửa vàng (bộ nổ lửa, vòng sáng, đá văng). Ba con rồng giữ nguyên.
- Hình riêng, hết trùng với bí tịch: dấu đòn boss `boss-cotlua` (hệ Hỏa), `boss-loi`, `boss-gai`; chiêu trưởng lão tỷ thí `duel-hangnhac`, `duel-huyendao`, `duel-thiam` (`DUEL_FX`).
- Ảnh cho Ahn duyệt: `/mnt/project-files/chieu-rieng/hieu-ung-moi-*.jpg`, `trong-game-kiem-rong.jpg`.
- Lần 2 theo ảnh mẫu của Ahn (chỉ học kiểu, tự vẽ bằng mã): `dt-kiem` thành thanh kiếm vàng chạm trổ bay tới (`sword()`), đất nứt sáng chỗ cắm; `dt-flame` ba vệt lửa chạy đua, đầu sóng to; `melee-blade-beam-slash` trăng khuyết đỏ thẫm to; `melee-x-slash` nhiều vệt tím mảnh cắt nhau; `ng-thuy` lồng băng và lưỡi nước xoáy; `ng-tho` núi đá trồi lên, khe nứt sáng; `ng-moc` bụi tre (`culm()`).

## Trả về bản trước PR 69, 2/1/2027 (PR 70)
Ahn thấy hình PR 69 (chiêu ngũ hành, quà vũ khí phái, dấu boss vẽ mới, trúng đòn bằng bản nhỏ của chiêu, khựng khi trúng) xấu hơn bản trước. Đã trả nguyên về như sau PR 68. Bài học: đừng bỏ vòng trận và quả nổ chung khi chưa có gì đẹp hơn thay vào; hình mới phải cho Ahn xem ảnh trước khi gộp.

## Mỗi chiêu một hình riêng, 2/1/2027 (PR 68)
Ahn: tách nốt các chiêu còn chung hình. Sau PR 67 còn 15 chiêu dùng chung hình với chiêu khác (chỉ khác màu). Nay không còn hình nào hai chiêu dùng chung (chạy thử: nhóm `WSK` theo cột 7, không nhóm nào quá 1). Chiêu đầu mỗi nhóm giữ hình cũ, các chiêu sau có hình mới trong `strokes.js`:
- Vòng quanh mục tiêu (`tr-`): Xích Viêm Bạo Phù `tr-phu` (8 lá bùa cháy lần lượt rồi nổ), Vạn Quỷ Dạ Hành `tr-quy` (đoàn quỷ đi ngang), Chấp Niệm Kiếm `tr-niem` (hai vòng chém đỏ, kiếm treo giữa), Hậu Thổ Bất Động `tr-khien` (bia đá mọc vòng rồi đổ vào), Huyền Thiết Đoạn Nhạc `tr-doan` (lưỡi kiếm lớn rơi, đất nứt ngang), Tử Lôi Liên Phù `tr-loiphu` (ba lá bùa, sét đánh lần lượt), Thái Bạch Kiếm Trận `tr-kiemtran` (bốn phi kiếm bay vòng rồi đâm vào), Hóa Thần Quyết `tr-thanhon` (mắt thần trên cao, ba lượt cột sáng rộng dần), Phần Thiên Hỏa Hải `tr-haihoa` (biển lửa phủ kín), Chấn Nhạc Nhất Kích `tr-chan` (ba nhịp sóng đất, đá bật lên), Huyền Thủy Băng Ấn `tr-bangan` (ấn băng hình bông tuyết, gai băng rồi vỡ).
- Từ tay ra (`dt-`): Đạp Thiên Nhất Kiếm `dt-thien` (kiếm to kèm bóng mờ), Canh Kim Phù Kiếm `dt-phu` (bùa cháy, phi kiếm vàng kéo vệt chữ).
- Huyết Sát Đoạt Mệnh `melee-blood-slash` (vết chém đỏ, giọt máu bay lên). Bạch Kim Tam Long Phá (quạt, hình chính là ba con rồng) nay nổ `impacts-magic-hit` khi trúng.
- Hàm mới `charm` (lá bùa giấy). Các khóa mới đăng ký độ dài trong vòng `for` cuối `strokes.js`. Chỉ vẽ bằng mã, không thêm ảnh hay canvas.

## Cử động mềm cho quái và mọi người, game chạy khi ẩn tab, chiêu không trùng hình, 2/1/2027 (PR 67)
Ahn: tranh thủy mặc mà người và quái cử động cứng. Quái đã có khớp từ 1/1 (`tranhkhop.js`), chỗ cứng nằm ở nhịp:
- `tranhdong.js` `pose`: trước đây `walk` chỉ 0 hoặc 1 và pha bước là `w.t * (đi ? 10 : 2,6)`, nên lúc quái dừng hay chạy thì chân nhảy sang chỗ khác. Nay `walk` tăng giảm dần (khoảng 0,15 giây), pha bước cộng dồn theo thời gian nên chạy liền. Thêm `jig`: một lò xo lỏng theo sau thân, để đuôi và đầu lắc trễ rồi lắng lại.
- `tranhkhop.js`: đuôi lệch pha sau thân và vung tiếp sau cú vồ (`jig`); đầu gật theo. Cả con co giãn quanh chân (thu thấp và bè ra trước đòn, duỗi dài khi đánh, nhún mỗi bước), quái bốn chân chồm lên xuống theo nhịp phi, quái đi hai chân lắc nhẹ. Rồng rắn và thân uốn (`bend`) chạy theo pha bước thay vì `s.t * f` (đổi `f` giữa chừng làm giật).
- Nhân vật chính (`heroSoft` trong `index.html`, chỉ khi vẽ nét mực): hai lò xo cho độ nghiêng và độ co giãn: nghiêng người theo bước và ngả lại khi dừng, thở khi đứng, ngả ra sau và thu thấp trước nhát chém rồi duỗi tới. Truyền qua tham số `o` có sẵn của `tallQ` (trước chỉ dùng cho xác ngã); `tallQ` nay lấy `TALL_FOOT` khi hình không có `foot`.
- Không thêm canvas, không thêm lượt vẽ: chỉ thêm một phép biến đổi mỗi con mỗi khung.
- Lần 2 (Ahn chọn thủy mặc gắn xương): `heroSoft` thành `figSoft(o, pose, pt, view)`, lò xo giữ trong `o._soft`. Dùng cho nhân vật chính, NPC và người chơi khác (`drawP` nhận thêm `o`), lão quái dạng người đấu võ (`duelFig`).
- Chưa làm: tà áo, tóc lắc theo lò xo (vẽ sẵn trong từng khung hình, muốn lắc thật phải vẽ lại). Chưa thử điện thoại.
- **Ẩn tab game vẫn chạy** (Ahn: mở tab mới thì game không được dừng): trình duyệt ngừng `requestAnimationFrame` khi tab ẩn. `index.html` sau `tick`: lúc ẩn tab, một Worker đếm 100 ms gọi `step` (mỗi lần tối đa 1 giây, chia bước 0,05), không vẽ; hiện lại thì tắt Worker. Thử: giả ẩn tab 3 giây, `hero.t` chạy 2,9 giây. `cloud.js` vẫn rời phòng bãi chung khi ẩn tab như cũ.
- **Chiêu trùng hình**: 8 bí tịch cùng dùng kiếm quang `dt-kiem` (chỉ khác màu). Vẽ thêm trong `strokes.js`: `dt-rift` (Hư Không Đoạn Nhai: khe rách không gian), `dt-flame` (Cửu U Hắc Diễm: sóng lửa), `dt-twin` (Hỗn Độn Khai Thiên: hai dải sáng tối quấn nhau), `dt-star` (Tinh Vân Xuyên Phá: giáo sao), `dt-arrow` (Xích Đồng Phá Quân: mũi tên lửa, vì vũ khí là cung). Kim Lân, Đạp Thiên (dài cả bản đồ), Canh Kim (ba kiếm) giữ kiếm quang. Mọi mã `dt-*` đi đường của `dt-kiem` trong `wskShow`.
- Vẫn dùng chung hình (đã khác màu theo hệ): tr-sao, tr-hon, nature-earth-spike mỗi cái 3 chiêu; tr-quyen, tr-loi, tr-duong, melee-x-slash, melee-blade-beam-slash, ice-frost-nova, fire-fire-pillar mỗi cái 2.
- Sửa lỗi có sẵn: `joinSect` gọi `giveSectWep` (không còn tồn tại) khi vào phái từ Trúc Cơ trở lên, làm đứt giữa chừng. Vũ khí phái nay đoạt ở võ đài phái nên bỏ dòng đó.

## Boss chung đứng ở 0,1% máu, và bảng nhiệm vụ gọn lại, 2/1/2027 (đã lên main)

- Bãi săn chung: luật máy chủ chỉ cho mỗi nhịp 0,45 giây trừ tối đa 1% máu Boss Tinh Anh, 6% máu Boss Vương. Game trừ ngay toàn bộ sát thương đang chờ nên người đánh mạnh thấy boss còn 0,1% rất lâu, tưởng đánh hụt. Nay thanh máu chỉ trừ nhịp đang gửi lên, sát thương chờ tối đa 100% máu, và có một câu báo khi đòn vượt mức. Luật và con số giữ nguyên (muốn hạ nhanh hơn thì Ahn phải sửa cả `firebase/coop.rules.json` lẫn `HUNT.cap`).
- Bảng nhiệm vụ: thành danh sách, mỗi lúc mở một việc, việc khác một dòng kèm tiến độ; bấm chữ "Nhiệm vụ" để đóng cả bảng. Bấm dòng đóng thì mở, bấm tiêu đề việc đang mở thì đóng, bấm phần mô tả vẫn tự đi. Nhớ trong `localStorage` (`nghich.qbox`).

## Vũ khí cầm tay và cỡ quái, 2/1/2027 (đã lên main)

Bạn của Ahn báo: cầm trượng mà trên nhân vật không thấy, quái nhỏ và trong suốt nên không rõ hình.

- Độ trong: `tools/tranh/ro.py` làm đặc thân hình, thêm một nét viền tối mảnh; đã chạy **một lần** cho `src/img/quai` và `src/img/tranh/vk` (chạy lại sẽ gắt thêm). Cắt hình mới thì chạy `ro.py` cho đúng các hình mới.
- Vũ khí: `HELD_S` trong `src/index.html` to hơn (trái với lần thu nhỏ 28/12 và 31/12, vì hình vẽ mảnh nên thu nhỏ là mất hút), lơ lửng xa thân hơn, có quầng sáng theo màu vũ khí (`tranhdo.js`). Bảng nhân vật cũng vẽ vũ khí đang cầm.
- Cỡ quái (`src/tranh.js`, sau bảng `TALL`): nhân vật cao khoảng 115; quái đi hai chân cao ít nhất 115, rồng ít nhất 122, dơi 80, còn lại to thêm một phần mười; trên 165 giữ nguyên. Quái vẽ mới thuộc dạng người hay rồng thì thêm vào `MAN` / `DRAGON`.
- Trùm: `bossSc(code, sc)` để trùm to hơn quái thường cùng hình ít nhất 1,2 lần, tối đa 170 (con nào vốn to hơn thì giữ). Ô bấm chọn quái rộng theo hình (`tranhGrow`).
- 9 hình nhỏ quá so với cỡ mới (daotinh, thachnhan, thomoc, nh_kim, nh_tho, nh_moc, thuyquy, c2_hoa, c2_ta) đã cắt lại từ tranh gốc.
- Quái vẽ bằng mã (chương IV, sự kiện) không đổi: loại dạng người vốn đã cao cỡ 120.

## Nút chiêu xếp lại thành vòng cung, 2/1/2027 (đã lên main)
- Theo hình người giao việc gửi: chiêu 1 tới 4 ôm quanh nút Space, chiêu 5 nằm ngoài bên trái. Chiêu 54 px, Space 80 px (bản đầu 62 và 106, bản trước 46 cả). Vị trí ở `.sk.hit`, `.sk.k0` tới `.k4` trong `index.html`.
- Cửa sổ thấp (`#frame.short`, cao dưới 725 px sau khi tính thu phóng): menu mở xếp 4 nút một hàng để không đè lên chiêu.
- Đo ở 1366×760, 1280×720, 1280×600, 812×375: chiêu không chạm menu, bình thuốc, mép màn. Chưa thử điện thoại thật.

## Tranh vẽ mới đợt hai và bốn sửa giao diện, 2/1/2027 (đã lên main)
- Nguồn: thư mục `hinh anh (update)` của người giao việc. Cắt bằng `tools/tranh/do.py` (vũ khí, y phục nữ, chân dung, hiệu ứng, bản đồ thế giới, xoáy nền, sân tạo nhân vật) và `tools/tranh/quai.py` (48 quái). Ra `src/img/tranh/**`, `src/img/quai/*.webp`; bảng tra ở `src/tranhdo.js`. `tools/build_game.sh` chép thêm `img/tranh`.
- 48 quái mới đã cắt khớp (`src/tranhxuong.js`, khối "the second lot"). Đã dựng thử các tư thế, chưa xem từng con trong trận.
- Xóa `src/img/xp/crbg.png` (thay bằng sân vẽ mới). Màn tạo nhân vật: chữ cột trái nằm trên nền tối cho dễ đọc.
- Chưa dùng: `ava.png`, `ava_map.png`, `faces.png` (bảng ghép), `cover1`, `cover2` (game không gọi), vài chân dung chưa có nhân vật nào trùng (`bang`, `c2_ta`, `g7` tới `g10`, `luc`, `ta2`, `t5`, `dtdo3`, `dtvang2`). Y phục nam chưa có tranh.
- **Mất đầu nhân vật (lỗi có sẵn):** hình vẽ nét cao hơn ô 104×106 tới khoảng 27 đơn vị. `tallFig` nới lề `p` 14 → 28; `MUC.fig(c, k)` trong `hd.js` cho bảng lớn (bảng nhân vật, màn tạo), `MUC.pic` thu vừa ô cho chỗ nhỏ. Đo 48 tư thế của một bộ đồ: không chạm mép.
- Bảng nhân vật: ô trang bị 56 → 44 px, cột hình co theo bề ngang.
- Đồ săn: hai nút nhỏ, xếp dọc ở mép phải, chữ được phần còn lại. Thử bằng dòng dựng giả (bãi săn chung cần đăng nhập Google).
- Nút chiêu: 62 và 106 px → 46 px như nút Thiền, hai hàng ở góc phải dưới (2 3 4 trên, 5 1 Space dưới).
- Bản đồ khu vực: bấm để tự đi tới (`amC` trong `index.html`), vạch đường và cờ đích. Bấm trúng chấm người thì đi tới nói chuyện; tới nơi có việc để làm (người, cổng) thì bản đồ tự đóng.
- Chưa thử trên điện thoại thật, chưa thử chơi nhóm.

## Phụ tuyến Kết Đan và Nguyên Anh (một phần đợt 4 của KE-HOACH-NHIEM-VU.md), 2/1/2027 (đã lên main)
- File mới: `src/phutuyen.js`, nạp sau `coduyen.js`. Hai mạch: **Đan phương cổ** (mở từ Kết Đan, 12 bước) và **Hóa Phàm** (mở từ Nguyên Anh, 12 bước). Cốt, người và lời thoại là viết mới, chỉ mượn không khí truyện tu tiên. **Mọi con số và lời thoại do Claude viết, Ahn chưa xác nhận.**
- Lưu ở `S.nv.pp` = `{cur, arcs: {dan: {i, got, flag}, pham: {...}}}`. `i` là số bước, nên **chỉ thêm bước mới vào cuối mạch**, không chèn giữa. `QUESTS` không đổi.
- Các loại bước: `talk` (hội thoại, có thể có lựa chọn), `kill`, `gather`, `guard`, `seal`, `duel`, `sit`. Bước `gather` và `seal` dùng lại `nvBuild` / `nvTick` / `nvDrop` tách ra từ `nhiemvu.js`.
- Thưởng: mỗi bước phải ra tay được 4% thanh tu vi và 3% linh thạch của Trung Kỳ cảnh giới mở mạch, cộng bạc; xong mạch được thêm 12% và 8% (`PP_STEP`, `PP_END`). Chọn cứu Khô Mộc thì linh thạch cuối còn một nửa, đổi lại bạc gấp đôi và 5 Đại Hoàn Đan.
- Trùm đấu tay đôi trong truyện có một nửa máu trùm thường (`PP_DUEL`). Ngã giữa chừng thì quay lại đấu tiếp, các bước đã xong vẫn giữ.
- Thẻ **Phụ tuyến** trong sổ (`J`) xem cả hai mạch và đổi mạch đang theo; bảng theo dõi thứ ba ở góc trái. Màn hình thấp (cao tối đa 640 px) thì mô tả trong ba bảng tự thu gọn.
- **Sửa lỗi tìm đường có sẵn** (`src/path.js`, `src/index.html`): tự đi từ Sơn đạo xuống Động Hỏa Thú có thể kẹt ở góc đá trong Hẻm núi đông rồi đứng mãi. Nay ô xuất phát ưu tiên ô đi thẳng tới được, và nhân vật đứng đúng điểm ngoặt rồi mới rẽ. Thử 200 đường ngẫu nhiên giống nhau trên 5 bản đồ: bản cũ hỏng 3, bản mới không hỏng.
- Đã thử bằng script trên máy: chạy trọn cả hai mạch, 7 loại việc ngày sau khi tách code, màn hình 1280×720 và 812×375. Chưa chơi tay, chưa thử chơi nhóm, chưa thử trên điện thoại thật. Độ khó hai trận đấu chưa đo với đồ thật của người chơi.

## Phụ tuyến Hóa Thần và Anh Biến, 2/1/2027 (đã lên main)
- File mới: `src/phutuyen2.js` (nạp sau `phutuyen.js`): **Nhân quả** (`nq`, Hóa Thần, 14 bước) và **Mộng trung đạo** (`mong`, Anh Biến, 16 bước). Cốt, người và lời thoại Claude tự viết, Ahn chưa xác nhận.
- Thêm vào máy chạy (`src/phutuyen.js`): `need` (mạch phải xong trước), `on` / `by` (đổi người gặp, trùm, lời nói theo lựa chọn cũ), `key` (lưu lựa chọn riêng từng chỗ), bước `escort` (hộ tống, người đi chỉ bước khi mình ở cạnh, quái chặn ở 30% và 65%), `loot` (quái rơi đồ nhiệm vụ), `clues` (vật nhặt lên có lời), `dream` (phủ màu `#ppDream`), `mark` (vẽ con suối ở đích).
- Lưu thêm `ke`, `mac` (mạch `nq`) và `di` (mạch `mong`) trong `S.nv.pp.arcs`.
- **Sửa khi thử:** bước hộ tống không bắt đầu được vì câu chào đè nút "Lên đường"; bước ngồi cho bấm `F` ở chỗ bị tính là ngoài vòng nên đứng dậy ngay (giờ vòng ngồi là vòng tròn).
- Đã thử bằng script trên máy: chạy trọn cả hai mạch một nhánh lựa chọn; các nhánh còn lại chỉ kiểm dữ liệu (đủ người, đủ lời, đủ trùm); nạp lại giữa đoạn hộ tống giữ đúng tiến độ. Trùm đấu bằng vũ khí thử `g_lien`: Mạc Cửu khoảng 23 giây, Mộng Chủ khoảng 1 phút. Người giao việc chơi thử thấy ổn trước khi đẩy. Chưa thử chơi nhóm, chưa thử điện thoại thật, chưa cân độ khó với đồ thật.

## Truy Sát Lệnh và Cơ duyên (đợt 2 của KE-HOACH-NHIEM-VU.md), 2/1/2027 (đã lên main)
- File mới: `src/truysat.js` và `src/coduyen.js`, nạp ngay sau `nhiemvu.js`. Cả hai mở từ Trúc Cơ. **Mọi con số bên dưới do Claude chọn, Ahn chưa xác nhận.**
- Truy sát (thẻ mới trong sổ `J`): mỗi ngày 3 mục tiêu (2 tà tu, 1 yêu vương), mỗi tuần 1 đại mục tiêu mang 2 tính chất. Chúng đứng ở bãi cao nhất người vào được, không tự đánh; bấm chuột hoặc `F` để khiêu chiến. Tính chất: Phân thân (còn nửa máu gọi 2 bóng), Hút máu (mỗi đòn áp sát hồi 0,4% máu), Độn thổ (7 giây trồi lên sát người).
- Máu mục tiêu lấy `bossHp` sẵn có của game theo cấp bãi (ngày x1, tuần x2,5), sát thương x1,1 và x1,5. Thưởng ngày mỗi mục tiêu 1% thanh tu vi, 1% linh thạch đột phá, 10 × cấp bạc; tuần 5%, 5%, 60 × cấp.
- Cơ duyên: đang săn trên bãi riêng, cách lần trước 6 phút thì mỗi con hạ được có 5% gặp. Mỗi loại tối đa một lần một ngày, chờ 3 phút rồi mất, rời bãi cũng mất. Linh nhãn (ngồi 2 phút, tu vi gấp ba thiền thường, quái không tìm tới), tu sĩ trọng thương (cho 1 đan hồi máu, nhận 1% linh thạch và 20 × cấp bạc), thương nhân lạ (3 Đại Hoàn Đan + 3 Trung Hồi Linh Đan giá 225 bạc), thiên tượng dị biến (boss, 2% tu vi, 2% linh thạch, 20 × cấp bạc).
- Sửa của đợt 1: tán tu ở việc Luận đạo có máu bằng 4 quái thường, gấp đôi phó chưởng môn võ đài; nay lấy `bossHp` theo cấp. Bản lưu có bãi không còn trong game thì đổi việc khác thay vì lỗi.
- Móc vào `index.html`: `NV.api` thêm `pick`, `fx`, `float`; `beastAct` coi chỗ ngồi linh nhãn là đất an toàn và gọi `w.onBite`.
- Đã thử trên máy bằng script (nhân vật Trúc Cơ Sơ Kỳ, kiếm thường, không kỹ năng, máu được bơm đầy liên tục): hạ đủ 4 mục tiêu (ngày 80 đến 100 giây, tuần 200 giây), phân thân, hút máu, độn thổ, thưởng; cả bốn cơ duyên, hết giờ, rời bãi, giãn cách và giới hạn ngày; dẫn đường từ thôn tới mục tiêu. Chưa thử: chơi tay xem khó hay dễ khi không bơm máu, cảnh giới cao, điện thoại, qua ngày và qua tuần thật, tổ đội.

## Sổ nhiệm vụ và việc ngày (đợt 1 của KE-HOACH-NHIEM-VU.md), 2/1/2027 (đã lên main)
- File mới: `src/nhiemvu.js`, nạp ngay sau `ch4.js`. Phím `J` hoặc nút Nhiệm vụ trong Menu mở sổ (Chính tuyến, Hằng ngày, Tuần). Dòng việc ngày nằm dưới bảng nhiệm vụ chính, bấm vào để được dẫn đường.
- Mở từ Trúc Cơ. Mỗi ngày 10 việc, làm lần lượt: trừ yêu, hái linh thảo, tuần sơn, đưa ngọc giản, hộ pháp, luận đạo, phá cấm chế. Đổi việc 3 lần mỗi ngày. Bãi lấy theo cấp người (bãi riêng cao nhất vào được, không tính bãi hợp sức và phụ bản).
- Thưởng: mỗi việc 1% thanh tu vi và 1% linh thạch đột phá của bậc đang đứng, việc thứ 5 và 10 thêm 2,5%, cả ngày đúng 15%. Đủ 10 việc trong 4 ngày của tuần: thêm 10%. Bạc 5 × cấp mỗi việc (mốc gấp 5); chuỗi 7 ngày liền thêm 100 × cấp. **Số do Claude chọn, Ahn chưa xác nhận.**
- Ngày và tuần theo giờ máy chủ như chương III. Lưu ở `S.nv`, không đụng `QUESTS`. Quái do việc gọi ra không cho thưởng gì và không hiện lại.
- Móc vào `index.html`: `NV.api`, `kill` (đếm và quái gọi ra), `placeAct` (giao ngọc giản), vòng lặp, phím `J`. Vật của việc nằm trong `M.c3` nên vẽ và bấm `F` theo đường sẵn của chương III.
- Đã thử trên máy bằng script: bảy loại việc, tổng thưởng cả ngày và cả tuần, đổi việc, chuỗi ngày, dẫn đường từ thôn ra bãi và về thành, đặt vật trên 13 bãi (đứng được, đi tới được). Chưa thử: chơi tay cảm giác dài ngắn, điện thoại, qua ngày thật lúc 0 giờ, tổ đội.
- Chưa làm: quầy đổi bằng bạc, đợt 2 tới 5.

## Chương IV: Xích Tước, 2/1/2027 (đã lên main)
- Vấn Đỉnh khóa tới chương V: `breakTo()` trong `index.html` không cho đột phá qua cảnh giới `GEAR_OPEN` (nâng số đó là mở). Trước khi khóa, gom Vật phẩm tiên môn từ việc đấu lại tông là lên được Vấn Đỉnh dù chưa có nội dung.
- File mới: `src/ch4.js`, nạp ngay sau `ch3night.js`. Bốn map (`chutuocquoc`, `chutuocson`, `chutuocmo`, `loidien`), ba võ đài tông (`vd_c4_*`), hai phụ bản, thợ rèn ghép mảnh, tám nhiệm vụ nối cuối `QUESTS` (`c4_ct` tới `c4_vm`).
- `GEAR_OPEN = 6`: mở đồ Anh Biến. Đồ mới: áo `OUTFITS[31]`, `[32]`; vũ khí `g_chutuoc`, `g_loithuong`.
- Sửa chỗ dùng chung: `index.html` (đấu võ đài của tông), `ch3.js` (phụ bản chương sau tự chạy `D.run`), `tranh.js`, `tranhdong.js`, `tranhxuong.js` (`TRANH_SAME`: ba quái mới mặc tranh bull, bat, frost), `yao.js` (15 quái vẽ nét mực), `worldmap.js`, `wskill.js`, `gear.js`, `items2.js`.
- Đã thử trên máy bằng script: tám nhiệm vụ, sáu trận tông, độ kiếp lên Anh Biến, Viên Mãn, hai phụ bản, ghép đồ, save cũ từ bản đang chạy. Chưa thử: chơi tay cho biết khó hay dễ, điện thoại, nhiều người chơi, giờ máy chủ Google.
- Bộ nhớ hình, vòng thôn, thành, Hằng Hà: cao nhất khoảng 190 MB (bản đang chạy đo cùng cách: 198 MB). Bốn map chương IV đo từ lúc mới mở trang: 133 tới 161 MB.

**Chưa có kịch bản chương IV. Mọi tên và số dưới đây Claude tự chọn, Ahn chưa xác nhận:**
- Ba tông: Xích Diễm Tông (hệ hỏa), Thiên Kiếm Tông (kim), Bách Linh Cốc (mộc). Dùng lại ba võ đài cũ, nhuộm màu người. Phó cấp 26, Tông chủ cấp 28. Thắng lần đầu mỗi người được 2 Vật phẩm tiên môn; đấu lại được 1, mỗi ngày chỉ một lần tính chung cả ba tông.
- Xích Tước Quốc cấp 27, 28 (từ Hóa Thần Viên Mãn), Núi Xích Tước cấp 29, 30 (từ Anh Biến Trung Kỳ). Hệ số linh thạch trung phẩm 10 và 12: săn đầy tu vi được khoảng 40% số cần, cộng thưởng nhiệm vụ gần một nửa. Giá đột phá giữ nguyên.
- Xích Tước Mộ (cấp 28, Anh Biến Sơ Kỳ): lửa phun ở hành lang; thanh Hỏa Độc, đứng ở Tịnh Thủy Đàn để giải; cửa thứ hai mở khi ba đèn sáng cùng lúc; Mộ Chủ 2,8 triệu máu, gọi dơi ở 55%, Niết Bàn ở 20% (dập hai ngọn lửa trong 18 giây, không thì hồi lên 55%).
- Thiên Lôi Điện (cấp 30, Anh Biến Hậu Kỳ): thanh Lôi Tích, đứng cạnh Trụ tiếp địa để xả; Điện Chủ 4,5 triệu máu, dựng Lôi thuẫn ở 66% và 33%, phá bằng cách dụ sét của hắn đánh trúng chính hắn. Lần nào hạ cũng được Thiên Lôi Ấn nếu chưa có.
- Mỗi phụ bản mỗi ngày hạ trùm một lần, quá 30 phút bị đẩy ra. Chưa có tổ đội, chưa có nhạc riêng.
- Đồ: Niết Bàn Hỏa Y (10 Lông Xích Tước), Thiên Lôi Chiến Giáp (Điện Chủ, 12%, đỏ), Xích Tước Vũ Phiến (Mộ Chủ, 12%), Thiên Lôi Trượng (10 Mảnh Lôi Tinh).
- Ba món đang ẩn nay mở: Hư Không Phá Giới Đao và Hư Không Đạo Bào rơi từ boss ngoài bãi (đao còn bán ở Binh Khí Các như vũ khí theo bậc khác); Kim Bạch Chiến Bào tự mở khi lên Anh Biến và đã vào phái.

## Chương III phần cuối, 1/1/2027
- File mới: `src/ch3end.js` (đồ mới, thợ rèn ghép mảnh, tâm ma, ba nhiệm vụ ẩn) và `src/ch3night.js` (giờ thật, chuỗi đêm, phân thân, nhiệm vụ ngày và tuần, vé). Nạp ngay sau `ch3.js`, trước `items2.js`.
- Nhiệm vụ mới nối cuối `QUESTS`: `c3_an1`, `c3_an2`, `c3_an3`, `c3_vm`. Bản lưu cũ không đổi vị trí nhiệm vụ.
- Bản lưu đã qua nhiệm vụ "Lõi Hồn Sở Miếu" / "Lõi Băng Hoàng" (hoặc đang giữ lõi, đã hạ boss hôm nay, đã Hóa Thần) không bị khóa cửa phụ bản. Người chưa tới đó phải làm chuỗi đêm của vùng trước.
- Giờ: đã đăng nhập Google thì lấy giờ máy chủ (`window.c3Skew`), chưa thì giờ máy đổi sang giờ Việt Nam.
- Màu đỏ: thêm bậc thứ sáu. Món đang có từ 6 tính năng chuyển từ vàng sang đỏ: Tinh Thần Trượng, Hư Không Phá Giới Đao, Bạch Kim Tam Long Phá, Hư Không Đạo Bào, Tinh Thần Pháp Bào.
- Đang độ kiếp thì phím F không làm gì (lúc đấu tâm ma nhân vật đi lại được, bấm nhầm F ở cổng sẽ mất kiếp).
- Sửa lỗi có sẵn: người không có món chống kiếp nào thì bấm "Độ kiếp" không chạy (`kiepSlotsRead` tạo ra `[undefined]`).

**Claude tự chọn, Ahn chưa xác nhận:**
- Chuỗi đêm: chỗ đặt năm gò đất và năm trụ; Đầu Lĩnh máu 12 lần quái thường (13,8 khi quá giờ), khiên ở 66% và 33%; mỗi bước thưởng 100 trung phẩm; xong bước 4 được 3 mảnh và 1 Bùa Kháng Tâm Ma (cao điểm 22:00–01:00: 60% được thêm 1 mảnh, bước 5 đồ hiếm rơi nhiều hơn 20%).
- Việc ngày: nộp 6 nguyên liệu, được 1 Dấu Đêm, 1 Tàn phiến, 150 trung phẩm. Việc tuần Sở Quốc: hạ 2 Tinh Anh; Băng Nguyên: phá 3 ổ. Người giao: Đệ tử Vân Đan Tông, Vệ binh Hàn Môn.
- Tâm ma: máu bằng boss hạng trung; chém 7% khí huyết mỗi 1,2 giây, ba vòng kiếm 22% (né được) mỗi 3,3 giây, lao tới 14% mỗi 5,5 giây. Ấn Ký Hàn Uyên giảm 25%, Bùa 25%, Đan Tĩnh Tâm 20% (nhân với nhau; bùa và đan mất khi tâm ma hiện, kể cả thua).
- Ba việc ẩn: gom hai Tàn Niệm của hai Tinh Anh (đang làm thì săn 25 quái thường là chắc gọi ra), trấn ba bia, đánh bại bản ngã.
- Thợ rèn Sở Cổ (đứng ở cả hai vùng): Bùa Kháng Tâm Ma = 6 Mảnh Lệnh Bài Tàn + 6 Tinh Thể Hàn Sương; Đan Tĩnh Tâm = 10 Bột Tro Linh.
- Chỉ số: Sở Vương Cổ Kiếm, Băng Phách Hàn Thương (`gear.js`), Sở Cổ Chiến Giáp, Băng Hoàng Tuyết Bào, Chấp Niệm Kiếm, Hóa Thần Quyết (`wskill.js`).

**Còn lệch với điều Ahn chốt:** `THIET-KE.md` ghi Người Bí Ẩn chỉ hiện 21:00–03:00, nhưng ông vẫn đứng cả ngày (như đợt 1), vì ban ngày còn phải trả nhiệm vụ cho ông và gọi phân thân qua ông. Chờ Ahn chốt.

**Chưa làm:** Đá Phá Trận và Hỏa Thạch Tinh Khiết (kế hoạch chưa nói dùng làm gì), nhạc riêng hai vùng, tổ đội trong phụ bản.

**Đã thử:** trong trình duyệt trên bản `src/` và bản build, bằng cách gọi thẳng hàm và đổi giờ giả, chưa chơi tay trọn đường. Console còn 3 lỗi có từ trước (`skills`, `skill rows and prices`, `items2: weapons keep their height`). Chưa thử trên điện thoại, chưa thử đăng nhập Google (giờ máy chủ).

## Sinh Tử Đài, võ đài đấu giữa người chơi, 1/1/2027
- Cách vào như cũ: đứng cạnh người chơi khác, bấm F, người kia Nhận. Nay cả hai được đưa lên đài riêng (`vd_pvp`, `makePvp`), 5 giây sau bắt đầu, xong thì về đúng chỗ cũ (`pvpBack`, `pvpLeave`). Luật Firebase không đổi; phòng `pres/vd_pvp_{mã trận}` nên người ngoài không thấy.
- Đối thủ không lên đài trong 12 giây sau khi bắt đầu (`PVP_WAIT`, ví dụ máy còn bản cũ) thì hòa, không ai mất gì.
- Hình: `ARENA.pvpOps` (nền, vẽ một lần theo ô) và `ARENA.pvpLive` (lửa, than, đèn bay, vẽ mỗi khung). Cảnh đêm vẽ sẵn nên không phủ giờ, thời tiết, màu giấy. Máy quay ở giữa hai người.
- Đòn lớn theo hệ: `FXP.ult` trong `strokes.js`, gọi bằng `ultFx`, chỉ trên đài này, chỉ là hình, không thêm sát thương. Học kiểu từ trang blusky-studio (gói 3D bán tiền), tự vẽ lại bằng nét 2D, không dùng file nào của họ.
- Thử: `firebase/two-players.mjs` có thêm một trận đấu. Dòng kiểm tra lỗi cuối trong file này đang trượt vì hai `console.assert` có từ trước (`skill rows and prices`, `items2: weapons keep their height`), không phải do võ đài.

## Bản đang chạy
- 28/12/2026 18:52, `main` = `ee79b48`. Bản ngay trước đó: `c0a1a69` (28/12 14:44).
- Trang chơi: https://ahntuan13.github.io/nghich/ (người chơi tự tải lại khi `version.txt` đổi).

## Đã thay đổi trong đợt 28/12 (sau `c0a1a69`)
1. **NPC Thôn, Thành** dùng hình người riêng; nhân vật chính có vòng vàng dưới chân.
   (Từ 31/12 thay bằng `folk()` trong `src/faces.js`, xem dưới.)
2. **Vũ khí cầm tay còn 70%** (`HELD_K` trong `src/index.html`).
3. **Tự đánh từng con** (`focus`, `foe`); đòn tự động không lan. **Boss chỉ đánh khi bấm chọn** (`pick`, `picked`), ở bãi săn không tự gây sự.
4. **Linh lực:** tuyệt kỹ 8% (`skCost`), Ngũ Hành 15% (`orbCost`), hồi 3%/giây, ngồi thiền 8%/giây.
5. **14 bộ đồ, 14 vũ khí** từ Ngưng Khí tới Anh Biến: toàn bộ tên, bậc, giá, chỉ số, màu nằm trong `src/gear.js`;
   hình cắt bằng `tools/gear/cut.py` ra `src/img/xp/gear.png`.

## Làm đẹp hình ảnh, 31/12 (`src/polish.js`)
- Mặt đất (`PL.ground`): bóng đổ dưới cây, nhà; mảng cỏ sáng tối, cỏ cao, hoa và lá rụng theo mùa. Vẽ một lần lúc dựng bản đồ, không đụng màu nước vì sóng dò theo màu đó.
- Người, quái (`PL.figure`): ánh sáng viền từ trái trên. Quái Vương tô đỏ giữ nét (`PL.king`). Linh khí theo hệ và cảnh giới (`PL.qi`).
- Chiêu (`PL.burst`, `PL.lightOf`): vòng chấn động, ánh sáng hắt xuống đất, vòng phép theo màu hệ.
- Trời (`PL.sky`): bóng mây ban ngày (tắt ở đồ họa nhẹ), bốn góc tối; đêm xanh hơn.

## Dáng người, quái, chân dung, hiệu ứng chiêu từ Xianxia Pixel Pack (CC0), 31/12
- Nhân vật chính: dáng nghiêng mới (đứng 4 khung, đi 12, chém 4, tung chiêu 4, ngồi 2). Sinh bằng `tools/tall/pose.py` ra `src/img/xp/tall.png`, `tall_map.png`; bảng tay và cổ dán vào `src/tall.js`.
- Quái: 33 con vẽ đủ cỡ, có thế rình, vồ, ngã (`tools/beastgen/full.py`, bảng `XB_FULL` trong `src/xbeasts.js`). Vẽ trên lớp người mịn (`tallQ` nhận `o`).
- Chân dung hội thoại: 30 người, mỗi người 3 nét mặt (`src/faces.js`, `src/img/xp/faces.png`). Gán theo tên NPC trước (`FACE_NAME`), rồi theo dáng (`FACE_WHO`); câu vui hay giận đổi nét mặt (`faceMood`).
- Hiệu ứng chiêu tô theo hệ (`tools/xpack/make.py` ra `src/img/fx/xf-*.png`): Kim mưa kiếm, Mộc hoa sen, Thủy băng, Hỏa phượng hoàng, Thổ gai đá (`SKF`); Ngũ Hành Châu có thái cực, đột phá có cột sáng, thiên kiếp có sét mới, quái cào có vết vuốt.
- Chạy lại tool cần bộ pack đã giải nén: `XPACK=<thư mục pack> python3 tools/beastgen/full.py src/img/xp`, `python3 -I tools/tall/pose.py <pack> src/img/xp`, `python3 -I tools/xpack/make.py <pack> src`.

## Một bộ dáng cho mọi hướng, NPC và cảnh từ Xianxia Pixel Pack (CC0), 31/12
- Người: `tools/tall/pose.py` ra `tall.png`, `tall_map.png`, `heads.png`. Đứng, đi ngang, đánh, ngồi đều từ một bộ thân và đầu. Sau lưng và đi thẳng về phía người chơi do `tools/tall/back.py` vẽ riêng (gói không có): chạy `python3 -I tools/tall/back.py src/img/xp` SAU `pose.py`, dán hàng in ra vào `TALL_HAND` (từ hàng 5) và `TALL_HEAD` (từ hàng 5) trong `src/tall.js`. Đầu mới trong `HEADS` phải thêm kiểu gáy vào `KIND`.
- NPC: `folk(n)` (`src/faces.js`) lấy đầu của chân dung hội thoại (`FACE_NAME`, `FACE_WHO`) đặt lên thân. NPC mới chỉ cần có tên trong hai bảng đó.
- Áo mặc trên người: `tallGear` (`src/gear.js`) vẽ giáp, choàng, lụa, hào quang theo `marks`.
- Cảnh: `python3 -I tools/xpack/scene.py <pack> > src/scenepics.js`, dùng bằng `SC(tên, mùa, cao, lật)` trong `src/scenes2.js`. Gia súc: `tools/farm.py` ra `src/farm.js`.

## Hình vật phẩm, vũ khí, trang phục và bản đồ, 31/12 (tự vẽ bằng mã, không dùng ảnh ngoài)
- `src/items2.js`: hình 40px riêng cho từng vật phẩm, vũ khí, trang phục; hình cầm tay vẽ cùng bảng `WEP`. Chỉ số không đổi.
- `src/lands.js`: cây, bụi, đá, mái ngói, vũng bùn, núi xa. Bãi có `wall` được khép bằng vách đá (`LAND.cliffs`) thay cho hàng đá xếp ô; mảnh chắn quá nhỏ thì mở ra (`LAND.specks`).
- Hai file nạp sau cùng và ghi đè hàm cũ (`itemIcon`, `weapon`, `tree`, `roof`, `pcEnv`...); mỗi file tự kiểm bằng `console.assert` lúc nạp.

## Sao sáng, linh thạch, lời thoại Huyệt Phù, 31/12
- Ngũ Hành Quy Nhất để lại ngôi sao không tắt: hiệu ứng lặp giờ có hạn (`life` ở `createFx`, xử lý chỗ `live` trong `src/index.html`).
- Linh thạch rơi còn khoảng 30% (`stoneDrop` trong `src/rules.js`); đấu lại Phó/Chưởng môn trả 1/10 (`DUEL_AGAIN`); boss màu tím, vàng trả ít hơn (`CB_PAY`).
- Đột phá Trúc Cơ: 300/600/1000/1500 lên 1200/1500/1700/2000 linh thạch (`STONES`). Các cảnh giới khác giữ giá. Tu vi khi hạ quái không đổi.
- Từ Nguyên Anh trở lên chưa cân lại: bãi quái chương II chưa có nên gom linh thạch sẽ rất lâu.
- Huyệt Phù Phái luyện phù (lời Phúc Lãng Khách, bản đồ thế giới), không còn ghi là tông ngự thú.

## Thấy nhau online, 31/12 (`src/cloud.js`, `src/index.html`)
- Máy chủ vẫn là Firebase Realtime Database, mục `pres/{map}/{uid}`; không đổi luật, không phải dán gì thêm. Phải đăng nhập Google mới thấy nhau.
- Mỗi người gửi thêm: `w` vũ khí, `at` chỗ đánh và số kiếm bay, `c` chiêu vừa dùng và tối đa 5 mục tiêu (gửi ngay, không đợi nhịp 0,33 giây). Máy bên kia vẽ lại bằng `seenStrike`, `seenCast`; chỉ là hình, sát thương tính ở máy người đánh.
- Hình của chiêu nằm riêng ở `skShow`, `orbStreak`, `wskShow`, `wskLand`, dùng chung cho mình và người khác. Thêm chiêu mới thì gọi `tell(tên, mục tiêu)`.
- Rớt mạng rồi có lại: tự vào lại map (`.info/connected` trong `room`).
- Quái chung ở mọi map (31/12, `src/coop.js`, mục "every other map"): máu và cái chết của từng con ở `mob/{map}/{số thứ tự}`, chỗ đứng của con đang đuổi ai ở `mobp/...`. Số thứ tự là vị trí trong `W.mon` lúc dựng map; map dựng từ hạt giống cố định nên mọi máy giống nhau (đã thử). Boss màu, Tinh Anh chương II hiện ngẫu nhiên, võ đài và bãi săn chung không nằm trong đây.
- Người kết liễu nhận đồ và chạy `kill()`; tổ đội cùng map chia đều tu vi (`mobTv`, `mobShare`). Quái chung không tự hồi máu khi bị bỏ lại.
- **Phải dán luật mới** (`mob`, `mobp`): bản đầy đủ ở `/mnt/project-files/firebase/luat-day-du.txt`. Chưa dán thì quái lại riêng từng máy như cũ, game vẫn chạy.
- Dữ liệu đo trên máy giả lập: hai người đánh liên tục, mỗi máy nhận khoảng 0,65 KB/giây. Năm người cùng map ước chừng 30 MB mỗi giờ cho cả nhóm, gói miễn phí 10 GB/tháng đủ khoảng 300 giờ chơi kiểu đó.
- Thử hai người trên máy giả lập: `node firebase/two-players.mjs` (cách chạy ghi ở đầu file).

## Bãi săn chung, tổ đội, giao dịch, 31/12 (`src/coop.js`, `firebase/`)
- **Phải dán luật vào Firebase trước khi đưa bản này lên**: Console, Realtime Database, Rules, chép các mục trong `firebase/coop.rules.json` vào trong `"rules"` đang có, giữ nguyên mục cũ. Thiếu luật thì ba bãi săn chung, tổ đội và giao dịch không chạy, phần còn lại của game vẫn chạy.
- Ba bãi (Trúc Cơ, Kết Đan, Nguyên Anh): 5 boss vương, 1 tinh anh (khóa máy chủ vẫn là `t0..t4` và `v`), máu chung cho mọi người. Số liệu ở `CO_ROWS`, tỉ lệ rơi ở `coItem`.
- Tổ đội tối đa 5 người (phím O), chia đều tu vi cho người cùng bãi. Đồ chỉ thuộc về người kết liễu.
- Vũ khí và y phục Trúc Cơ tới Nguyên Anh (`HUNTED`) chỉ còn rơi ở đây. Vũ khí giữ tính năng tấn công, y phục giữ tính năng sống sót (`src/gear.js`). Người đã có thì giữ.
- Giao dịch: chỉ đồ rơi ở bãi săn chung, vì chỉ loại này có sổ trên máy chủ. Linh thạch, đan dược nằm trong bản lưu của từng người nên máy chủ không xác minh được.
- Luật sinh bằng `python3 firebase/gen.py`; thử gian lận bằng `node firebase/test.mjs` (cần máy giả lập Realtime Database ở cổng 9000).
- Sửa lỗi cũ: áo môn phái và áo boss rơi bị mất sau khi tải lại trang, do `outfits.js` không thấy bản lưu `S`.

## Chương II: Đại Chiến Nhị Phái, 31/12 (`src/ch2.js`, `tools/ch2/`)
- Năm map: Động Hỏa Thú tầng 2 (cấp 15), Hỏa Quốc, Toái Tinh Đảo (18), Vẫn Thần Cốc (20), Cuồng Tà Môn. Hình dạng map ở `C2_MAPS`, 15 quái ở `C2_BEASTS`, linh thạch và yêu đan ở `C2_PAY`. Hình tự vẽ bằng `tools/ch2/beasts.py`, `marks.py`; không dùng ảnh trong file RAR.
- Mỗi bãi có Quái Vương (3 phút hiện lại) và Tinh Anh: 0,6% mỗi lần hạ quái thường, ở lại 5 phút (`C2_ELITE`). Hai Chưởng môn 15 phút hiện lại, chắc chắn rơi Anh Nguyên Quả, Hóa Thần Lệnh (`C2_CHIEF`).
- Giá đột phá từ Trúc Cơ Viên Mãn tính theo bậc sắp lên, đúng bảng GDD (`cost` trong `src/rules.js`). Kết Kim Thảo đã bỏ khỏi game.
- Vũ khí và y phục chia theo chương: chương I 5 cặp (thêm Trấn Nhạc Đồng Chùy, Trấn Nhạc Thổ Linh Bào), chương II 6 cặp. Tỉ lệ rơi: xem mục Phẩm chất và tỉ lệ rơi. Đồ từ bậc Hóa Thần vẫn mua ở tiệm vì chưa có map chương III.
- Bãi săn chung giữ nguyên bảng rơi và luật Firebase; Tinh phẩm, Vương phẩm và đồ giao dịch được chỉ có ở đó.
- Thương nhân ở Thành Lương Quốc và Hỏa Quốc thu đồ săn, giá ở `C2_SELL`.
- Nhiệm vụ chương II nằm cuối `QUESTS`; bản lưu nhớ vị trí theo số thứ tự nên không chèn giữa.

## Bí tịch, dọn vật phẩm, sửa lag, 31/12 (`src/wskill.js`)
- **Bí tịch** (Ahn đổi 31/12: vũ khí không kèm chiêu). 40 chiêu trong `WSK`, mã `bt1`..`bt32` theo số dòng trong sheet "Skill (32 Chiêu Thức)", `bt33` là Bạch Kim Tam Long Phá, `bt34`..`bt40` là 7 chiêu game tự đặt trước đó. Nhặt thì sách vào `S.items` (`dropBook`); bấm trong Vật Phẩm để học, sách mất (`readBook`, Ahn 31/12). Học cuốn trùng thì lên tầng (tối đa 3); đủ tầng (tính cả sách chưa đọc) thì nhặt ra bạc. Bản lưu: `S.bt` = { mã: tầng }, `S.bton` = 5 ô chiêu ở phím 1 tới 5 (`sk` tuyệt kỹ, `orb` Ngũ Hành Quy Nhất, hoặc mã bí tịch), ô trống là `null`; bản lưu cũ đổi một lần (`S.k5`) (đọc qua `btSet`, gán qua `btPut`). Bảng Chiêu Thức (phím L, `htSkill`) để người chơi tự gán; bảng gán theo chiêu đã học, không theo sách; không hồi chiêu, chỉ tốn linh lực (Ahn 31/12; phím 2 cũng vậy). Choáng, trói đi qua `stunFor`: dính xong thì miễn thêm 1,5 giây, boss 3 giây.
- Bản lưu cũ: chiêu của mọi vũ khí đang có được đổi thành bí tịch, giữ tầng (`wskOfOld`), dùng được bất kể cảnh giới (`S.btold`).
- Linh lực tính bằng ĐIỂM cố định (Ahn 31/12: mọi chiêu tính điểm, tự cân theo cảnh giới). Bí tịch: `wskMp` = `wskPct` % của bể linh lực gốc lúc vừa tới cảnh giới của chiêu (`mpAt`). Phím 1: 8%, phím 2: 15% của bể gốc theo cảnh giới và tầng hiện tại (áo, Thủy châu tăng bể nhưng không tăng giá). Phần linh lực chiêu hồi lại không quá nửa số điểm tốn.
- Tự đánh (`autoRot`): đánh thường, giữa hai đòn thường là chiêu kế tiếp theo phím 1, 2, 3, 4, 5 đủ linh lực (quái thường cần gấp 4 lần giá).
- Hạng: theo số tính năng (`wskFeat`, cũng là dòng chữ người chơi đọc), không gõ tay. Thêm dấu mới vào chiêu thì phải thêm chữ vào `WSK_SAY`. Từ Nguyên Anh trở lên chiêu nào cũng có ít nhất 4. Tỉ lệ rơi: `BT_MOB`, `BT_KING`, `BT_ELITE`. Chiêu bậc Hóa Thần trở lên đã làm sẵn, chờ `GEAR_OPEN`.
- Hình: `window.btIcon(hệ, hạng)` vẽ cuộn sách tre, sheet `xf-tamlong` vẽ rồng; chưa có thì dùng hình thay thế.
- 100% ATK = một loạt phi kiếm (`WSK_ATK`). Tự đánh chỉ trúng mục tiêu đang đánh. Ba vũ khí phái ban vẫn có chiêu riêng theo bí tịch của Chưởng môn.
- `GEAR_OPEN` trong `src/gear.js`: chương cao nhất đã mở. Đồ của chương sau không bán, không rơi; xây chương III xong thì tăng số này.
- Bỏ Kết Kim Thảo và các vật phẩm không còn dùng. Còn trong túi thì đổi thành linh thạch lúc vào game (`C2_GONE`, `c2Clean` trong `src/ch2.js`). Hình cũ còn nằm trong `src/items2.js`.
- Hai Chưởng môn còn 1/3 máu (`C2_HP.chief`), hạ mất khoảng 55 giây với đồ thường. Boss đi xa chỗ đứng quá 240 bước từng bỏ trận và không mất máu nữa; nay là 600.
- Vua chương II rơi yêu đan cấp 2 chắc chắn (trước đó luật chương I cắt còn 30%). Tuyệt kỹ (phím 1) và linh châu (phím 2) bấm tay giờ đánh được đối thủ trên võ đài.
- Đấu người chơi: mỗi giây mất tối đa 35% máu. Nhập file lưu: bỏ dấu `<` `>`.
- Gợn suối trong thôn tách thành `streamRipple`, tốn nửa công so với trước.

## Nhiệm vụ chiến phái khác, 31/12
- Thêm `chienpho`, `chiencm` ở cuối `QUESTS` (`src/rules.js`). Luôn thêm nhiệm vụ mới vào cuối: bản lưu nhớ vị trí theo số thứ tự.
- Mục tiêu `win: 'pho' | 'cm'` đếm theo `S.vd` (đã thắng ai), nên trận thắng từ trước cũng tính; `other: 1` là không tính phái mình.
- Người chơi đứng cạnh không còn che nút F của NPC, cửa (`nearAct`, `placeAct`). Tự làm nhiệm vụ đi được tới phái cần đấu.
- Vũ khí phái đánh kẻ bị khắc hệ: đòn đầu mỗi 4 giây từng bị mất vì lỗi, đã sửa trong `hurt`.

## Phẩm chất và tỉ lệ rơi, 31/12 (`src/loot.js`, theo sheet "phân bổ" của Ahn)
- Mọi số nằm trong `src/loot.js`. **Màu = số tính năng** (Ahn 31/12): 1 trắng, 2 xanh lá, 3 xanh dương, 4 tím, từ 5 là vàng. `byN` tự tính từ `gear.js`, `outfits.js`; máu, sát thương, tốc đánh không tính. Số tính năng trong game khớp cột "Số tính năng" của file Excel. Hệ quả: chương I không có tím và vàng ngoài cặp Trấn Nhạc (tím), chương II không có trắng và xanh lá, chương III trở đi gần như toàn vàng. Tinh phẩm, Vương phẩm làm tính năng mạnh thêm 12% mỗi bậc chứ không thêm tính năng.
- Quái thường: trắng 4%, xanh lá 2%, xanh dương 0,8% (Ahn chê dễ rớt hai lần trong 31/12); bạc và linh thạch 18–25% (mỗi lần nhiều hơn, trung bình như cũ); thảo dược 16–20%. Quái Vương: tím 25–35%, vàng 1–2% (`KING_GOLD`; bí tịch `BT_KING_GOLD`; Ahn 31/12: vàng chỉ từ Vương và Tinh Anh, tỉ lệ thấp), trung phẩm 25–35%. Tinh Anh, boss SĂN, boss theo giờ: vàng 3–7%, tím 6–10%, Tị Lôi Châu và Dẫn Lôi Trâm 12%; con thứ 15 liền không ra vàng thì chắc ra (`S.dry`).
- Đồ trùng đổi ra bạc.
- Bãi săn chung: đồ đọc từ thời điểm quái chết, nên tỉ lệ mới chỉ áp dụng từ `CO_NEW` (0 giờ 1/1/2027 giờ Việt Nam); đồ rơi trước đó giữ nguyên. Không đổi luật Firebase.
- Tổ đội: `PT_XP`, `PT_DROP`. Một mình 2.00x trong file chính là `KILL_TV = 2` đã có sẵn; hệ số tổ đội nhân lên trên mức đó.
- **Thu hồi một lần** (Ahn 31/12): lần đầu vào game sau bản này, mỗi nhân vật bị thu vũ khí, y phục và bí tịch có trong file Excel (`recall` trong `src/loot.js`), kể cả món mua ở tiệm. Giữ đồ của phái, đồ và chiêu đoạt ở võ đài, Ngũ Hành Châu, bảo vật, tiền, dược liệu. Đồ bị thu nằm trong `S.thuhoi`, trả lại được. Đồ bãi săn chung rơi trước `RECALL_AT` thì `coItem` không đọc nữa, sổ Firebase giữ nguyên.
- Hai áo đầu (Thanh Mộc, Xích Hỏa) nay cũng phải săn; bản lưu cũ đã có thì giữ (`S.gv = 2`).

## Chưa làm (theo file `Tong_Hop_20_..._v9.xlsx`)
- [ ] Đồ và vũ khí 15–20. Game mới tới Vấn Đỉnh: bậc Đại Thừa, Đạp Thiên cần thêm cảnh giới.
- [ ] Bộ Ngũ Hành: phiên, phù, Ngũ Hành Châu (10 món) và trượng mẫu gốc.
- [ ] 5 kỹ năng linh châu.
- [ ] Bạo kích, đòn đánh lan, hỗ trợ linh sủng, tỉ lệ luyện đan, trừ độc, đẩy lùi.

File thiếu hình Huyết Kích, Linh Tiên, Phá Giới Đao (đang vẽ tạm theo tên); hình áo Thanh Liên, Huyết Sát, Vạn Thú không khớp tên.

## Việc khác còn lại
- [ ] Đệ tử ba phái còn giống nhân vật chính.
- [ ] Hai gói hình binh đoàn (thư mục `NGHICH` trên máy) chưa đưa vào.
- [ ] Lưu đám mây có thể bị ghi đè giữa các máy.

## Cần theo dõi
- Vũ khí mới mạnh tới x5.5: xem quái, boss có chết quá nhanh không.
- Chưa thử: điện thoại, đấu người chơi, mua vũ khí ở tiệm.

## Thủy mặc (31/12)
- Hết lag, hết nhòe (31/12): cảnh vẽ thẳng lên trang ở đúng độ phân giải màn hình (tối đa gấp 2, đồ họa nhẹ 1,5), không còn chuyển cả khung hình qua WebGL mỗi nhịp, bỏ hai dải mờ trên và dưới màn hình. `src/ink.js` (`MUC`) chỉ còn dùng WebGL để vẽ một lần cho đất và hình nhỏ. Tên người, tên nhà vẽ một lần rồi giữ lại (`labelCv`), bản đồ nhỏ vẽ lại mỗi 6 khung hình.
- Kiểu tranh (Ahn chốt 31/12): cảnh vẽ trên khung to gấp đôi (`src/hd.js`, `HD`). Hình nhỏ nào có `c.hdp` thì được vẽ lại bằng nét ở cỡ lớn: nhà, cây, đá (`src/paint.js`, `BR`; bảng ghép ở `kinds()` trong hd.js), người (`src/figure.js`, `FIG`), vũ khí và vật phẩm (`vecSprite`), chiêu (`src/strokes.js`, `FXP`). Hình chưa có `hdp` (quái, quầy, cờ, lư) được phóng lên và làm mượt viền (`shapes` trong ink.js). Vẽ kiểu mới cho hình cũ: gắn `hdp` cho canvas của nó. Đất Hằng Hà do `sectGround` vẽ theo `HNZ`, map khác do `soften` làm dịu. Không có WebGL thì game giữ hình cũ.
- Vẽ hiệu ứng mới: vẽ trong `onFx(() => …)` hoặc lên `fxg` để nó thành mực màu; vẽ lên `g` thì nó bị coi là đất.
- Hình nhỏ trong bảng được tô mực khi canvas được gắn vào trang; canvas nào tự vẽ lại liên tục thì thêm lớp `live` và tự gọi `MUC.pic`.
- Hình tranh vẽ nốt (31/12): quái và thú ở `src/brute.js` (`BRUTE`, thêm con mới thì thêm một dòng vào `KIND`), đồ vật ở `src/things.js` (`THING`, gắn bằng `asThing(canvas, 'tên')`), vách hang, vách đá, ruộng, bậc thang, thác, dòng nước, khói ở `src/earth.js` (`EARTH`; map đưa `rock`, `cliffs`, `paint`, `T.flow`, `T.fall`, `T.smoke`), mặt trong khung thoại ở `src/face.js` (`FACE.P`, mỗi người một dòng), phim mở đầu ở `src/film.js` (mỗi câu trong `INTRO` một cảnh). Tất cả tự vẽ bằng code. Biểu tượng nút dưới màn hình ở `src/icons.js` (`drawnIcon(tên)`). Hình đặt nằm trên đất (trận truyền tống, chỗ thiền) dùng `pad(g, T, hình, x, y)` để được vẽ nét. Bản đồ khu vực (M) hiện bản cũ trước, vẽ nét xong thì thay.
- Máy không có WebGL2: vẫn thấy hình mới, chỉ mặt đất và vài hình nhỏ chưa vẽ lại thì mềm nét hơn.
- Vũ khí bay cạnh người: `holdAt`, `floatAt`. Cỡ đầu nhân vật: `HS` trong `tools/tall/pose.py`. Cỡ khi bay: `HELD_S` trong `src/index.html` (Ahn muốn kiếm thanh, nhỏ, ngắn). Kiếm vẽ bằng `jian`, đao bằng `dao` trong `src/items2.js`.
- Bí tịch: `btIcon(hệ, màu)` trong `src/items2.js` trả về hình cuộn sách tre 40x40; hệ là kim, moc, thuy, hoa, tho, loi, ma, tinh; màu 0 tới 4 là trắng tới vàng.
- Bạch Kim Tam Long Phá: ba hiệu ứng trong `src/strokes.js`, gọi bằng `sheet()` hoặc `FXP.draw()`: `xf-tamlong-tu` (tụ lực), `xf-tamlong` (một con rồng bay sang phải, mũi ở gốc tọa độ), `xf-tamlong-no` (nổ).
- Võ đài: `src/arena.js` (`ARENA.ops`) trả danh sách nét vẽ `[x0, y0, x1, y1, hàm vẽ, hạt giống]`; `hd.js` vẽ thẳng từng ô ở cỡ lớn nên không nhòe. Màu mỗi phái ở `LOOK`. Đường dẫn chạy tới mép bản đồ (`LED` trong `makeArena`).
- Chống lag (31/12): Lớp ánh sáng chỉ tính lại những dòng có vẽ (`mark`, `lo`, `hi` trong `pxfx.js`): ai ghi thẳng vào `frame.color` hay `frame.light` phải gọi `mark`. Khung vẽ rộng tối đa 2240 điểm.
- Màn đen (31/12): PR 21 giữ nền đất, nhà, cây sẵn ở cỡ màn hình và vẽ ô đất từng dải qua WebGL; trên máy Ahn (Edge) card đồ họa bị lỗi liên tục, mọi hình thành đen. Đã trả `hd.js`, `ink.js` về như trước PR 21. Đừng giữ thêm nhiều canvas lớn hay đổi cỡ canvas WebGL mỗi khung hình; thử trên Chromium có GPU (swiftshader) và kill tiến trình gpu.
- Hình vũ khí (`src/items2.js`): `reach()` đo hình vẽ, `fit()` thu cho vừa khung, nên vũ khí mới không cần tự canh cỡ, không bị cắt góc. Bùa chỉ có một lá.

## Động tác đánh, hướng đánh, vũ khí, bản đồ, 1/1/2027 (Ahn góp ý lần 5)
- **Động tác**: `act(pose, t, plain)` trong `src/index.html`. Đánh thường (`plain`) không được cắt ngang động tác đang chạy; trước đây mỗi 0,2 giây lại bắt đầu lại nên nhìn như đứng yên. `figure.js` có tay riêng cho mặt trước và lưng (`l`, `r`).
- **Hướng**: `face()` ghi `hero.aim` (góc tới quái), `viewTo`, `aimAt` chọn mặt người và hướng vũ khí, hào quang, lưỡi sáng theo góc đó. Ra đòn kiểu mới thì dùng `hero.aim`, đừng chỉ dùng trái phải.
- **Chiêu ở trên quái**: mọi bí tịch kiểu `nova` (nổ quanh mình) đổi thành `ring` (nổ quanh mục tiêu), cả hình lẫn sát thương. Người ra chiêu được vẽ lại trên lớp sáng (`hero.over`) nên không bị che.
- **Vũ khí**: `src/arms.js` vẽ lại kiếm, đao, thương, kích, chùy, quạt, roi, bùa, phiên; đồ nghề chung lấy từ `ETCH.kit`. `xichdong` nay là Xích Đồng cung (`BOW`, mũi tên `ARROW()`), mã và chỉ số giữ nguyên.
- **Bản đồ thế giới**: `tools/worldmap/draw.html` vẽ, `node tools/worldmap/draw.js` ghi ra `src/img/worldmap.jpg`, game chỉ nạp ảnh. Chỗ các nơi theo `WORLD` trong `src/worldmap.js`; đổi chỗ thì sửa cả hai. Tranh cũ của Ahn ở `tools/worldmap/tranh-goc.jpg`, chép đè `src/img/worldmap.jpg` rồi build là về như cũ.
- Mọi ảnh mẫu (Facebook, Pinterest) là tranh của người khác: chỉ học kiểu, không chép hình.

## Quái theo nhóm, nam nữ khác nhau, hết hình pixel, 1/1/2027 (Ahn góp ý lần 4)

- `src/yao.js`: 13 họ quái mới (rết, rùa Huyền Vũ, nhện, bọ cạp, trùng bầy, cự ngạc, dị điểu, ma vật, oán linh, giáp linh, khôi lỗi, lão quái, hải quái). Nạp sau `brute.js`, gọi `BRUTE.add(họ, loài, cao, khung)`. Thêm một con: thêm một dòng vào bảng `K`.
- `YAO_GROUPS` / `yaoGroup(k)`: nhóm của từng con (Yêu thú, Hung thú viễn cổ, Ma vật, Khôi lỗi, Oán linh, Lão quái). Nhãn trên đầu quái và bách khoa đọc từ đây.
- Mã quái (`nh_*`, `vm_*`, `lt_*`...) giữ nguyên, chỉ đổi tên hiện ra và cỡ khung ở `nguhanh.js`, `ch2.js`.
- Boss mới: `b_laohuyet` (Mộ Địa Âm Phiến, cấp 17), `b_laokiem` (Vẫn Thần Cốc, cấp 23). Tinh Anh Toái Tinh Đảo và Động Hỏa Thú tầng 2 là lão quái.
- Nam nữ: `face.js` (`hero*`, `heroine*`) và `figure.js`. `FACE.round` là avatar tròn.
- `miniPaint`: bản đồ nhỏ vẽ từ hình mới, mỗi lượt tối đa vài ms. Bách khoa dùng `gearRobeIcon` cho áo.
- Ảnh avatar và ArtStation Ahn gửi có bản quyền: chỉ học kiểu, không có file nào trong repo.

## Vật phẩm, trang phục, chân dung, vòng xoáy chiêu, 1/1/2027 (Ahn góp ý lần 3)

Theo 7 ảnh mẫu và các gói itch.io Ahn gửi. Chỉ học nét: các gói đó cấm phát lại file nên không có file nào trong repo.

- `putPic(c, src)` (`ink.js`): đặt hình lên canvas của bảng thì gọi hàm này. Nó vẽ lại hình ở cỡ lớn và cho hình đầy ô. Trước đó túi đồ chép hình nhỏ rồi phóng to nên rỗ như pixel.
- `ETCH.finish(..., { wash })`: lớp màu nước (loang, đọng ở mép). Vũ khí chỉ dùng `.3`, vì cao hơn thì lưỡi mảnh ngả nâu hết.
- `items2.js`: đan trong hộp gỗ, bình nút đỏ, bùa giấy vàng, thẻ tre buộc dây, gương bát quái, ngọc trên mây, áo dài tay rộng. `drop()` trong `etch.js` là tua đỏ hạt ngọc. Vẽ đè `WEP` xong phải gọi `WEP_FRESH()` để đo lại cỡ.
- `face.js`: mặt quay ba phần tư, mắt hẹp, tóc mai. `aged()` phủ lên CẢ canvas, nên chân dung phải vẽ trên canvas riêng (xem cảnh cuối ở `film.js`).
- `strokes.js`: `swirl` là vòng xoáy trong vòng trận; `blow` là vết nổ theo hệ, hệ lấy từ màu (`elOf`).

## Hổ, mắt đỏ, vũ khí mỗi món một dáng, đại trận, 1/1/2027 (Ahn góp ý lần 2)

- **Hổ**: họ hình mới `bigcat` trong `src/brute.js` (dáng theo tranh hổ mực ở bảo tàng Met, hết bản quyền): lưng cong, đầu thấp, vằn là từng chùm lông. Quái mới `ho` "Sơn hổ" ở Bãi gấu tây (6 gấu, 5 hổ, trước là 8 gấu); không có ảnh pixel riêng, khi tắt `ink.js` thì dùng ảnh Bạch hổ. Đầu sói và gấu vẽ lại, há miệng khi đánh.
- **Mắt đỏ**: mọi quái gọi `eye()` đều có mắt đỏ. Mắt được ghi lại lúc vẽ rồi thắp lại sau lớp mực (`relit`, qua `etch.over`), nếu không lớp mực làm mờ. Phần động là `BRUTE.gaze` (chớp, kéo vệt khi vồ). Muốn quái mới có mắt đỏ chỉ cần gọi `eye()`.
- **Vũ khí**: `over` trong `src/etch.js`, mỗi món một dáng. Bốn món đổi loại để bớt kiếm, **mã giữ nguyên** nên bản lưu không đổi: `xichdong` Xích Đồng câu (lần 5 thành cung), `huyenthiet` Huyền Thiết giản, `g_loi` Tử Tiêu Lôi Luân, `g_lien` Thanh Liên Tán. Chỉ số và giá không đổi. Luân và tán xoay khi bay.
- **Chiêu**: 9 trận lớn `tr-*` và một kiếm quang `dt-kiem` trong `src/strokes.js`; `wskShow` vẽ chúng một hình to theo tầm chiêu thay vì nhiều hình nhỏ. 22 bí tịch dùng (cột 8 của `WSK`). Màu theo hệ. Nút chiêu cũng lấy màu theo hệ.
- **Sửa lỗi**: trong `castWep` một ghi chú `//` nuốt mất phần sau của dòng, nên dùng bí tịch không có động tác ra chiêu, không quay mặt về quái và người chơi khác không thấy chiêu. Đã tách dòng.

## Nét mực khắc, góc nhìn gần, bảng giấy, 1/1/2027 (theo ảnh và 3 clip của Ahn)
- `src/etch.js` (`ETCH`): mọi hình đi qua `painted()` của `hd.js` được phủ thêm nét cọ khô, viền mực đậm, lông thú. Hình giữ sẵn nên không tốn mỗi khung hình. `WEP_ART` trong file này vẽ lại 22 vũ khí; vũ khí mới thêm một dòng `[độ dài, hàm vẽ]`. Đổi độ đậm của một hình: thuộc tính `etch` trong `hdp`.
- Ảnh mẫu có dấu của tác giả 没用的阿生: chỉ học nét, không chép hình.
- `src/strokes.js`: ánh sáng không có viền đen (`INK` chỉ còn là bóng mờ). Dùng `ball()` đóng dấu thay vì tạo gradient mới cho từng cụm khói. Vòng trận là `circle()`, tia nổ là `burst()`.
- Góc nhìn: `setView(...)` trong `src/index.html`, số nhỏ hơn là gần hơn. Võ đài nay cũng đi theo nhân vật.
- Nền đất: `tile()` trong `hd.js` phủ màu giấy; hang và võ đài phủ ít hơn.
- Giao diện: cả lớp áo nằm trong `<style id="skin">` ở `src/index.html`. Màn hình thấp hơn 640 thì mọi thứ trên mặt thu nhỏ cùng nhau qua biến `--z`.

## Nhạc nền, 31/12
- Sáu bài mp3 trong `src/audio/`: `menu` (màn hình chính), `walk` (các bản đồ còn lại), `battle` (đánh nhau), `epic` (đột phá, thiên kiếp), `cave` (hang), `surf` (vùng thôn, bản đồ đầu tiên). `mood()` trong `src/index.html` chọn bài.
- Thay bài: chép đè file cùng tên, sửa độ dài vòng lặp (giây) trong `LEN` ở `src/audio.js`, ghi nguồn vào `src/license.txt` và `LICENSE.txt`. Repo công khai nên chỉ dùng nhạc CC0 hoặc CC BY.
- Nhạc Kevin MacLeod là CC BY 4.0: phải giữ dòng ghi công trong bảng hướng dẫn (phím H).

## Cách làm tiếp
- Sửa trong `src/`, không sửa tay `index.html` ở gốc.
- Làm trên nhánh riêng; chơi thử và đồng ý rồi mới đưa lên `main`.
- Build: `sh tools/build_game.sh <đường dẫn esbuild>` (cần Python 3; hình cắt lại cần Pillow, numpy, scipy).

## Rà lag, tự F5, lỗi mới, 1/1/2027
- Tự F5: không có đường nào tải lại trang lúc đang chơi. Chỉ có nút xóa nhân vật (hỏi lại), nút "Có bản mới" và màn hình đầu (chưa vào game) tự lấy bản mới.
- Khựng 2 đến 4 giây mỗi lần vào bãi: `miniPaint` làm mờ từng vật một. Nay vẽ hết rồi làm mờ một lần; bản đồ M (`amPaint`) cũng vậy. `scan()` trong `polish.js` nhớ sẵn góc, nền vẽ nhanh hơn, hình giữ nguyên.
- Bộ nhớ tăng mãi khi đi nhiều bãi (máy thử 119 MB lên hơn 700 MB hình): `fieldW(id)` chỉ giữ 6 bãi mới nhất; bãi bị bỏ vẫn nhớ quái (boss đã chết vẫn chết) và cây thuốc (`FIELD_KEPT`), quay lại thì dựng lại nền.
- Một lỗi vẽ trong một khung hình không làm game đứng: `guard` bọc `step`, `render`, dựng lại bút vẽ, ghi lỗi một lần mỗi loại vào `loi/{uid}`.
- Bảng chiêu: hình chiêu nhớ sẵn (`btPics`), chỉ vẽ một lần khi mở. `renderBag` không chạy khi túi đồ đóng. Đồng hồ chỉ ghi khi đổi.
- `findPath` (`src/path.js`): đích nằm trong hốc kín (cây thuốc giữa đá) thì đi tới chỗ gần nhất thay vì báo "Không có đường bộ". Lỗi này làm Tự động đứng im ngay nhiệm vụ đầu (Linh Chi cho mẹ). Hái thuốc trong 40 điểm thay vì 30.
- Cách thử: Playwright mở `?acct=test`, đi qua mọi bãi, quét cây thuốc, NPC, cổng, bãi quái xem đi tới được không (`dbg.goTo`), hạ mọi boss, võ đài, bốn mùa, độ kiếp, tự làm nhiệm vụ từ đầu. `dbg.enterCave` là mã cũ, thôn không còn cửa hang.

## Tải nhanh hơn, bớt bộ nhớ, 1/1/2027 (đợt 2)
- Nhạc không còn nhét trong `index.html` (file 22,6 MB còn 11,2 MB). `build_game.sh` chép `src/audio/*.mp3` ra `audio/` ở gốc repo, game tải từng bài khi cần. Mở `index.html` một mình (không có thư mục `audio/`) thì không có nhạc.
- Âm thanh chạy 32 kHz (`AudioContext({sampleRate: 32000})`): nhạc không có gì trên 16 kHz (thấp hơn 60 dB), bài đã giải mã tốn ít hơn khoảng một phần ba bộ nhớ.
- Màn hình đầu trên máy thử 15 giây còn 7 giây: `ricePt` (ruộng bậc thang thôn) bỏ qua điểm ngoài khung từng thửa, `curveDist` so bình phương và chỉ khai căn một lần, hình nhỏ trong bảng đang đóng chờ tới khi mở mới tô mực (`IntersectionObserver` trong `inkPage`). Hình thôn giữ nguyên từng điểm.
- Lỗi vẽ làm đứng hình: thử đổi cỡ cửa sổ, làm mất card WebGL, chơi lộn xộn gần 3 phút, không ra lỗi nào. Lỗi thật trên máy người chơi nằm ở Firebase, mục `loi` (chỉ đọc được trong Firebase console).

## Mất hình, đứng hình do card đồ họa, 1/1/2027
- File Firebase Ahn gửi: 10 lỗi, cả 10 là `card` ("card đồ họa lỗi, hình bị mất"), máy Ahn Intel UHD, Chrome, đều ở Hằng Nhạc; sau lần đầu, F5 xong lỗi lại trong 1 đến 2 phút (lúc đó Chrome đã chặn WebGL).
- Làm lại được trên máy thử: Chromium có GPU rồi giết tiến trình gpu (`pkill -9 -f '[t]ype=gpu-process'`). Nền đen, biểu tượng trắng, game vẫn chạy. Mọi hình đã vẽ sẵn đều bị xóa, kể cả canvas `willReadFrequently` (đã thử, không giữ được), nên chỉ tải lại mới có hình.
- Sửa: `brush` trong `ink.js` không đổi cỡ khung WebGL cho từng hình nữa (trước hàng trăm lần mỗi lần vào map), khung chỉ lớn lên theo bậc 256, mỗi hình vẽ ở góc dưới trái rồi cắt ra. Hình ra giống hệt từng điểm. Đây là nghi phạm chính, chưa chứng minh được trên card Intel thật.
- Sau PR 42 card máy Ahn vẫn lỗi (ảnh Hỏa Quốc 1/1 13:47). Nay khi card lỗi: hiện nút đỏ trên cùng "bấm để vẽ lại" (lưu rồi tải lại, chỉ khi người chơi bấm) và tự chuyển Đồ họa nhẹ (30 hình/giây, khung nhỏ hơn) cho card đỡ nặng, đổi lại trong Hướng dẫn (H).

## Góc nhìn chéo kiểu Võ Lâm (1/1/2027)
- Ahn hỏi lấy góc nhìn của Võ Lâm bỏ vào Nghịch. Chỉ lấy góc nhìn, không lấy hình nào của VLTK.
- `src/iso.js` (`ISO`): bản đồ vẫn là mặt phẳng cũ (nhiệm vụ, cửa, bản lưu, vị trí online giữ nguyên). Chỉ lúc vẽ mới xoay: `x' = x - y + h`, `y' = (x + y) / 2`. `render()` dời mọi người, quái, chiêu sang góc chéo, gọi `renderView()`, rồi trả về chỗ cũ. Bấm chuột đổi ngược bằng `ISO.back`; phím bấm đi theo màn hình (`ISO.step`), hai phím cùng lúc chạy dọc đường chéo.
- Nhà (`hut`, `hall`, `tower`, `pavilion`) được vẽ lại hai mặt tường và mái chéo (`KIND` trong iso.js); hàng rào, quầy hàng nghiêng theo hướng của chúng; ruộng, vườn nằm trên đất. Nhà cắt thành dải đứng 20 px để người đứng ở góc nhà che đúng. Nhà che nhân vật thì mờ đi.
- Đang chéo: thôn và các bãi quái thường. Còn thẳng như cũ: các phái, thành, hang, võ đài, đất đá chương II (`ISO.of`). Thêm `?goc=thang` vào link để xem góc cũ.
- Chưa làm: cửa sổ sáng ban đêm còn là ô vuông, cầu trong thôn nằm phẳng, bản đồ khu vực (M) vẽ theo góc chéo.

### Cập nhật: góc chéo cho cả game (1/1/2027, lần 2)
- Mọi map đều chéo (thôn, bãi quái, phái, thành, hang, võ đài, chương II), chỉ trừ đá tỷ thí pvp. `ISO.of(W)` quyết định.
- Camera xa hơn (zoom 1.02 ở map chéo) cho người nhỏ như Võ Lâm. Không xoay, không phóng to.
- Lò rèn vẽ lại thành lán chéo (`KIND.smithy` trong iso.js). Nút Thiền/Tự động/Menu (`#acts`) tự xuống dưới bản đồ nhỏ trong `hud()`.
- Cây rộng chồng lên nhà: `ISO.key` xếp cả cây trước hoặc sau cả nhà theo chỗ gốc cây đứng, để các dải 20 px của nhà không cắt đôi tán cây.
- Rừng cây ngoài mép map (`V.woods`) vẽ thẳng vào ô nền lúc dựng ô (`ISO.wood`, gọi từ `tile()` trong hd.js), không vẽ lại mỗi khung hình. Vẽ từng cây tốn khoảng 20 ms mỗi khung trên máy thử.
- Đèn cửa sổ ban đêm: nhà vẽ thêm một lần với ô cửa màu khóa (`o.pane` trong `storey` ở paint.js), chỉ giữ những điểm đó thành ô cửa vàng ấm (`panes`, `litStrip`), cộng quầng sáng ở lớp đèn (`ISO.panes`). Ô vuông cũ (`T.windows`) tắt trong góc chéo.
- Cầu trong thôn: lan can và cột đứng lên trên mặt cầu phẳng (`ISO.rails`), người đi trên cầu đứng giữa hai lan can.
- Ahn 1/1: bỏ thuyền hào thành; võ đài lớn hơn màn hình là được.
- File lỗi 1/1 chiều: 24 lần `card`, 3 người chơi, đều card Intel (UHD, Iris Xe), ở mọi map; Ahn thấy bấm I (mở túi, hai bảng to) là lỗi. Viền mực rách của bảng trước là bộ lọc SVG (`#rough`, feTurbulence + feDisplacementMap) card tính lại trên cả bảng; nay vẽ một lần ra hình nhỏ (`--rough`, script ngay đầu `<body>`) và đặt làm `border-image`. Không còn `filter:url(#rough)` nào. Chưa chứng minh trên card Intel thật.

## Bỏ chi tiết thừa, gộp map, 1/1/2027
- Ahn duyệt danh sách: bỏ lớp nắng `#haze` phủ cả màn hình (mix-blend-mode, hd.js nay neo vào `#over`); bỏ bóng đổ lớn sau `.modal`, `.paper`, `#bagInfo` (bóng nhỏ của nút giữ); bản đồ nhỏ và bản đồ M thôi dùng `ctx.filter` làm mờ, chỉ thu nhỏ; xóa code hang cũ trong thôn (`makeCave`, `enterCave`, `leaveCave`, `buildCave`, bia đá). `inCave` còn đó nhưng luôn false.
- 10 map Ngũ Hành còn 5 (`nh_moc`, `nh_thuy`, `nh_hoa`, `nh_kim`, `nh_tho`): mỗi map hai bầy, bầy Hậu Kỳ cấp 13 ở giữa, bầy Viên Mãn cấp 14 sâu bên trong, mỗi bầy một Quái Vương luôn có mặt. Dòng `NH_ROWS` giữ nguyên, mã boss (`b_vm_*`) giữ nguyên. Một bầy trong `mon` nay có thể mang cấp và máu riêng: `[loài, số, tên, cấp, máu]`.
- Thú Cốc bỏ: Kim thiềm (cấp 5), Kim Thiềm Vương, Thương Giao sang Rừng củi Hằng Hà. Kim Thiềm Vương và Huyết Kiếm Linh Vương luôn có mặt, Thương Giao hiện giờ chẵn lẻ như cũ. Cổng Thú Cốc ở Huyệt Phù bỏ, lời NPC sửa theo.
- Bản lưu chỉ nhớ thôn hay Hằng Hà Phái, không nhớ bãi quái, nên không cần chuyển bản lưu.

## Hoán Phát Lộ (đổi tóc), 1/1/2027
- Ahn muốn vật phẩm đổi kiểu tóc, màu tóc, bán ở Thương nhân Thành Lương Quốc, 100 bạc. Mã `hoanphat` (`src/rules.js`), bán trong `openTrade` khi NPC có `toc: 1` (chỉ Thương nhân Thành Lương, `src/city2.js`). Ai cũng mua được, kể cả Phàm Nhân; bán đồ săn vẫn cần Trúc Cơ Viên Mãn.
- Bấm bình trong túi mở `openHair`: chọn kiểu tóc và màu có sẵn lúc tạo nhân vật (`HSTY`, `HCOL`), xem trước, bấm "Đổi tóc" mới mất 1 bình. Giới tính giữ nguyên. Người khác thấy tóc mới qua `S.look` như cũ.

### Tường thành đứng lên trong góc chéo (1/1/2027)
- Ahn: chỗ lầu cổng ở Thành là tường thành có lối tuần cho lính trên đỉnh, không phải nhà dưới đất. Góc cũ chỉ vẽ tường lên nền (mặt trên và mặt tường).
- `city2.js` ghi `T.rampart` (khung tường, cổng, vòm, cửa hông). `iso.js` `rampart()` dựng tường thành từng khúc ≤100 px (cao `WALL_H` = 44), có gờ và răng cưa, vòm cổng, cửa hông; lầu cổng và lầu góc có chân nằm trên tường được nhấc lên (`m.up`, `m.key`).
- Lính tuần đi trên đỉnh tường: NPC có `z` (cao bao nhiêu) và `zk` (xếp trước chân tường bao nhiêu) trong `C2_NPC`; chỉ nhấc khi đang ở góc chéo.
- Sửa lần 2 (Ahn: nhìn không đúng hướng, lắp sai): chỉ dải mặt trên (dày `top` = 34) mới dựng đứng, bốn phía dày như nhau, cao 52. Dải "mặt tường" vẽ phẳng bên cạnh (góc cũ dùng để giả chiều cao) được vẽ lại thành đất: chân đá ngoài tường nam, nền bên trong tường bắc (`flatWall`). Lầu trên tường đông và tây lật lại để chạy dọc theo tường.
- Sửa lần 3 (Ahn gửi ảnh mẫu tường dài có tháp canh): nhà phái đặt trên tường (`pav` trong city2.js) không vẽ nữa, chỗ của chúng thành tháp canh vuông 52 px (cao hơn tường 12, răng cưa bốn phía, chòi mái nhỏ) hoặc bệ cổng 128 x 64 px có lầu cổng hai tầng (`gatehouse`). `piece()` nhận `H` (cao), `ct` (chừa chỗ trên đầu), `crown` (vẽ đỉnh).
- Cầu qua hào và cầu kênh: `T.bridgesAt` mang thêm nửa bề rộng; `ISO.rails` dựng lan can đá khi rộng hơn 20. Sạp hàng (`stall`) vẽ đứng thẳng, không xiên theo trục nữa.
- Bỏ làm mờ nhà khi nhân vật đứng sau. Bỏ ruộng bậc thang (`V2_RICE = []`, cảnh mở đầu cũng bỏ).

### Hằng Hà trong góc chéo: vách tầng sân đứng lên (1/1/2027)
- Góc thẳng vẽ vách đá dưới mỗi tầng sân thành một dải trên nền; xoay chéo thì dải đó thành vệt xiên bẹp. `buildSect` nay trả `terr` (mép trước [x0, x1, y, cao], mép phải [y0, y1, x, cao, 1]) và `stairs`. Ở góc chéo `ISO.terr` dựng vách đá đứng thẳng dưới mép (vẽ đường, không giữ hình), bậc đá có lan can qua `ISO.rails`. Dải cũ bỏ đi trong bản nền chéo (`flatTerr`, chỉ dùng cho đồ họa nhẹ; HD dùng `sectGround`).

### Quái vẽ thủy mặc: thu nhỏ và cử động (1/1/2027)
- `src/tranh.js`: 64 con đã vẽ thay hình vẽ bằng mã, cao còn 55% so với bản đầu (bảng `TALL`, người cao khoảng 75). Ảnh trong `src/img/quai/` nén theo cỡ mới (~2,6 MB).
- `src/tranhdong.js`: tranh chỉ có một tấm nên được vẽ thành lưới 6x6 mảnh, góc mảnh dịch đi: bước chân, vỗ cánh, uốn thân, thủ thế, chồm đánh kèm vệt mực. Không giữ thêm canvas. Kiểu cử động của từng con ở bảng `KIND`; thêm con mới nhớ thêm vào đó.
- `tallQ` (tall.js) nhận `o.rig` để vẽ theo cách đó. Bãi sói hơn chục con: render tốn thêm khoảng 1,7 ms mỗi khung trên máy thử.
- Chưa build `index.html`. Chân không bước thật như hình vẽ tách khớp; muốn thật hơn thì cần vẽ thêm dáng cho từng con.

### Bớt bộ nhớ hình của góc chéo (1/1/2027)
- Máy thử đi thôn, thành, Hằng Hà: canvas giữ 522 MB trên main, còn 395 MB. Script: `/tmp/mem.js` (đếm mọi canvas còn sống sau `gc()`).
- Không giữ cả bức nền chéo (12 đến 44 MB một map) nữa: `V.ground(q, x, y, w, h)` vẽ đúng mảnh của từng ô nền; ai còn đọc `V.cv` (đồ họa nhẹ, bản đồ lớn, bản đồ nhỏ) thì được làm tạm, ở HD 4 giây sau bỏ.
- Nhà cắt thành dải xong thì bỏ hình gốc phóng to (`HD.drop`); dải cửa sổ sáng đêm chỉ giữ khung có ô cửa (`litStrip`).
- 1/1 tối Ahn báo card vẫn lỗi sau PR 46, 48. Chưa có dữ liệu mới, nên báo lỗi gửi lên `loi` nay kèm thêm trong `m`: tổng điểm ảnh canvas đang giữ (MB, số canvas, canvas lớn nhất), số phút từ lúc mở trang, bảng đang mở, Đồ họa nhẹ hay không, cỡ màn hình, heap. Ghép vào `m` vì luật RTDB từ chối trường mới, nên không cần dán luật. Đo trên máy thử, đi một vòng các map: trước góc chéo 236–321 MB canvas, sau góc chéo 392–564 MB.

### Trần bộ nhớ hình, bước 1 (1/1/2027)
- Ahn duyệt bản đánh giá đồ họa (Claude Doc "Đánh giá đồ họa NGHỊCH"), chọn làm bước 1.
- `hd.js`: hình vẽ lại (`H.of`) ghi lần vẽ cuối (`m.n`). Đổi map thì bỏ hình không vẽ trong 2 giây qua (`H.forget`); trong một map, cứ 300 khung bỏ hình không thấy 15 giây. Ô nền giữ tối đa 40 (trước 72). `MUC.forget` bỏ hình cọ mực tương ứng.
- Card Intel (đọc tên card lúc tải trang): hình và khung cảnh vẽ gấp 1,5 thay vì 2 (`HD.K`). Thử: `?net=1.5` hoặc `?net=2`.
- `iso.js` `I.leave`: map đã rời trả lại dải nhà, quay lại thì cắt lại.
- Bãi giữ 3 thay vì 6. Đổi mùa thì bỏ thôn và phái của mùa cũ.
- Bỏ bản thử Pixi (`?pixi=1`). Kết nối WebGL đọc tên card đã được đóng từ trước.
- Số đo (máy thử, /tmp/mem.js: thôn, thành, Hằng Hà ba chỗ, rồi về thôn, thành): main 522 MB lúc cao nhất. Bản này: card thường 329 MB, card Intel 244 MB.

### Hằng Hà góc chéo, lần 2 (1/1/2027)
- Ahn khoanh: núi vẽ xiên xấu thì bỏ, cho mây che. Góc chéo không vẽ núi và dải sườn dưới tầng sân nữa (`sectGround(W, 1)`); chỗ trống giữa các tầng sân (Z = 0) là biển mây (`ISO.clouds`, vẽ vào ô nền, không tốn gì mỗi khung).
- Vách đá là chuỗi điểm theo mép sân (`terr`: `{side, p: [[x, y, cao]]}`), góc bo tròn thành một vách cong liền, không còn dải sọc 2 px.
- Cây, cờ đứng trên chỗ nay là mặt vách: sát mép thì dời lên sân, xa hơn thì bỏ (chỉ vật nhỏ hơn 70 px).
- Cổng Sơn Môn (`paifangArt`) dựng lại trong góc chéo: `KIND.gate` trong iso.js, cột, xà, biển, ba mái theo đúng bố cục cổng phẳng.

## Rà sau khi gộp chương III và góc thẳng (1/1/2027 tối)
- Lúc gộp PR 57 (chương III) rồi PR 56 (góc thẳng), `index.html` dựng sẵn ở gốc bị lấy bản của PR 56: bản chạy trên mạng thiếu chương III và 48 hình quái. Build lại từ `src/` là đủ. Sau mỗi lần gộp hai PR cùng lúc, luôn build lại.
- Hình quái (`src/img/quai/*.webp`) thôi nhét vào `index.html` dạng base64, mà chép ra `img/quai/` cạnh trang như nhạc trong `audio/` (`tools/build_game.sh`). `index.html` từ 17,6 còn 11 MB, mỗi bản mới người chơi khỏi tải lại 6,6 MB hình. `tranh.js` vốn đã tự đọc `img/quai/<mã>.webp` khi không có `TRANH_IMG`. Đã thử qua http và mở file trực tiếp: hình vẫn hiện.
- Bộ nhớ card vòng thử (`/tmp/mem.js`): góc thẳng camera 1.02, đỉnh 322 MB ở Hằng Hà (card thường), 230 MB (Intel, vẽ 1,5x). Vẫn trên trần 200 MB như bản nghiêng.
- Sau đó (Ahn chốt): `hd.js` cho mọi máy K = 1,5, bỏ dò card Intel lúc mở game (bớt một khung WebGL). Vòng thử: đỉnh 228 MB (trước 322). Chia bộ nhớ lúc đỉnh trước khi đổi: hình cọ khoảng 205 MB, khung pixel (nền map, khung nhà cây) khoảng 75 MB.
- Lỗi do PR 60: `earth.js` có `K = 2` riêng nên khi `hd.js` vẽ 1,5 thì đá bờ sông, vách, lối lát trôi khỏi chỗ trong mỗi ô 256 px (Ahn khoanh bờ sông thôn). Nay `hd.js` gọi `EARTH.useK(K)`. Ai thêm chỗ vẽ lên ô HD thì lấy K từ `HD.K`, đừng viết cứng 2.
- File lỗi Firebase 1/1 tối: card Intel reset ngay phút đầu ở thôn, cả bản vẽ 1,5 (canvas ~200 MB kể cả hình chờ dọn). `tall.js` `tallPixels` từng để lại mấy khung 2704x1590 (17 MB mỗi cái) lúc mở game: nay đọc bằng CPU rồi thả ngay. Thêm `?cpu=1` (nhớ lại cho lần sau, `?cpu=0` để tắt): mọi canvas 2D nằm ở RAM, card reset không xóa được; báo lỗi ghi thêm chữ `cpu`. Chưa đo tốc độ trên máy thật.
- Game thôi tự bật toàn màn hình lúc vào chơi (lỗi card hay hiện ngay sau đó, Ahn đề nghị thử). Trang vẫn lấp đầy cửa sổ; muốn toàn màn hình thì F11 hoặc `?full=1`.
- Ahn thử `?cpu=1` trên card Intel: ổn. Nay tự bật khi tên card có Intel (dò một lần đầu trang, trước mọi canvas) hoặc khi trang từng bị `contextlost` (lưu `nghich_cpu=1`). `nghich_cpu=0` (mở `?cpu=0`) thì không bao giờ tự bật.
- Bình máu: `HPPOT` trong index.html giữ [mã, số máu]; `drinkPot` chọn bình nhỏ nhất đủ lấp chỗ thiếu, không có thì bình lớn nhất. Bình mới `hoihuyet2` (Hồi Huyết Đan) ở MED, SHOP, rules.js, items2.js.
- Giao dịch mọi món (coop.js): đồ săn vẫn qua sổ `gear/` như cũ; đồ trong bản lưu đi theo lòng tin: đưa vào là rời túi ngay, nằm chờ ở `S.esc[mã giao dịch]`, danh sách ở `trade/$t/ab|bb` (số chỉ tăng, khóa khi một bên đồng ý). Hủy thì trả lại; xong thì mỗi bên nhận danh sách bên kia một lần (`S.tdone`). Tab đóng giữa chừng thì lần đăng nhập sau `recover` tự gỡ. Luật mới ở `firebase/gen.py` (`bag`), thử bằng `firebase/test.mjs` và `firebase/trade.mjs`. Người chơi sửa bản lưu thì vẫn gian được, như mọi thứ khác trong bản lưu.
- Bệ trận truyền tống ba phái (things.js `dais`) vẽ số cố định cho K=2; từ khi vẽ 1,5 thì tràn khung và bị cắt vuông. Nay co theo W/352.
- Lúc gộp với main (2/1/2027): phím J đã thuộc Sổ nhiệm vụ trên main, nên bảng Giao dịch dời sang phím U.

## Quái cử động theo khớp (1/1/2027 khuya)
- Cả 64 tranh quái được cắt rời chân, tay, vũ khí, đầu, cánh, đuôi; mỗi phần xoay quanh khớp của nó. Thân rồng rắn và vạt áo uốn theo vài điểm kéo.
- `src/tranhkhop.js` là máy chạy, `src/tranhxuong.js` là đường cắt (tọa độ phần trăm trên tranh, mỗi phần một dòng, cách đọc ghi đầu file). Con nào cắt xấu chỉ sửa dòng của con đó. Tranh mới chưa có đường cắt vẫn cử động kiểu cũ (`tranhdong.js`).
- Con có khớp thì tắt phần lắc, nhảy của game (`rig.calm`). Con biết bay treo tên cao hơn (`TRANH_BAY`).
- Mảnh cắt giữ thêm canvas: đủ 64 con khoảng 26 MB, một map 1 đến 3 MB. Lần đầu vẽ mỗi loại mất 12 đến 33 ms (máy thử); bản đổi màu (trúng đòn, đóng băng) đổ màu vào mảnh đã cắt.
- Chưa thử điện thoại. Mép cắt làm mềm bằng `ctx.filter`; trình duyệt không có thì mép sắc hơn, không lỗi.
- Số đo bộ nhớ theo lộ trình dao động mạnh vì chờ dọn rác: cao nhất 210 MB có khớp, 254 MB tắt khớp.

## Hạ rơi đồ tím, thương nhân mua mọi thứ, 2/1/2027
- Tỉ lệ ở `src/loot.js` (`KING_CH`, `KING_GOLD`, `ELITE_Q`, `GOLD_SURE` 15 thành 25) và `src/wskill.js` (`BT_KING`, `BT_KING_GOLD`, `BT_ELITE`). Bãi săn chung dùng chung các số này; assert `shared odds` trong `src/coop.js` đã sửa khoảng cho khớp.
- Thương nhân (`openTrade` trong `src/index.html`): giá vật phẩm ở `itemPrice` (`C2_SELL` cũ, rồi `SELL_MORE`, `SELL_ROBE`, bí tịch theo màu `SELL_BT`, tâm pháp theo phẩm `SELL_TP`, đồ tiệm một phần mười giá mua, còn lại 3). Vũ khí `wepPrice`, y phục `robePrice` theo giá vũ khí cùng món. `NO_SELL` giữ vật của cốt truyện.
- Đã thử: Playwright `?acct=test`, tạo nhân vật, nhét đồ vào túi, `dbg.openTrade`, bán bằng linh thạch và bạc, vũ khí mất khỏi túi đúng. Console chỉ còn 3 lỗi có từ trước.
