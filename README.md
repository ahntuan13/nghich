# NGHỊCH

Game tu tiên 2D pixel chơi trên trình duyệt, viết dựa theo bộ truyện *Tiên Nghịch* của Nhĩ Căn.

Đây là game do người hâm mộ làm, không bán, không thu tiền. Tên nhân vật, môn phái và cốt truyện thuộc về tác giả truyện gốc.

**Chơi ngay:** mở trang GitHub Pages của repo này.

Chơi trong nhóm bạn, không mang ra ngoài, không dùng vào việc thương mại.

Bản lưu nằm trong trình duyệt của mỗi người; đăng nhập Google thì bản lưu có thêm một bản trên mây.

Hình, nhạc và phông chữ dùng trong game, cùng giấy phép của chúng, xem file LICENSE.txt.

## Mã nguồn

Người cùng làm: đọc `THIET-KE.md` (các quyết định thiết kế đã chốt) và `GHI-CHU-CAP-NHAT.md` (chi tiết từng đợt sửa) trước.


- `index.html` ở gốc: bản gộp một file để chơi (trang GitHub Pages mở file này). Không sửa trực tiếp.
- `src/`: mã nguồn chia theo phần, mỗi file một việc. Sửa ở đây rồi gộp lại.
  - `index.html`: khung trang, giao diện và vòng chơi chính. `pxfx.js`: bộ hiệu ứng điểm ảnh.
  - `chars.js`, `tall.js`, `outfits.js`: người (dáng chibi của NPC, nhân vật cao của người chơi), trang phục theo bậc.
  - `beasts*.js`, `xbeasts.js`: quái và boss. `items.js`, `rules.js`: vật phẩm, boss, luật chơi, cấp và cảnh giới.
  - `items2.js`: hình vật phẩm, vũ khí, trang phục. `lands.js`: cây, đá, vách núi, mái ngói, núi xa.
  - `village2.js`, `city2.js`, `sect.js`, `sect2.js`, `world.js`, `worldmap.js`: thôn, Thành Triệu Quốc, môn phái, bản đồ thế giới.
  - `polish.js`: lớp làm đẹp chung: bóng đổ, cỏ hoa, ánh sáng viền, linh khí, mây.
  - `farm.js`, `linhthu.js`: hình vật nuôi và cây Linh Lực vẽ sẵn. `cloud.js`: lưu lên mây (Firebase). `coop.js`: bãi săn chung, tổ đội, giao dịch.
  - `img/`, `audio/`, `fonts/`: hình, nhạc nền, phông chữ.
  - Mở `src/index.html` qua một máy chủ web (ví dụ `python3 -m http.server` trong thư mục `src`) là chơi được bản chia file, có thêm công cụ thử.
- `tools/`: công cụ vẽ hình bằng Python và gộp file (`build.py`). Đường dẫn trong các công cụ là của máy dựng gốc, cần sửa lại khi chạy chỗ khác.
