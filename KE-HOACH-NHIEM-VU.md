# Kế hoạch hệ thống nhiệm vụ (đợt 1 và 2 đã lên main; đợt 4 đã làm Kết Đan tới Anh Biến; đợt 3, 5 chờ duyệt)

Soạn ngày 2/1/2027. Toàn bộ phần đề xuất là **Claude tự đề xuất, Ahn chưa xác nhận**.

## 1. Đã đủ để lên Anh Biến Viên Mãn chưa?

**Chưa.** Lên được, nhưng từ Trúc Cơ trở đi gần như chỉ là cày quái.

| Cảnh giới | Nhiệm vụ | Tu vi nhiệm vụ cho | Quái phải giết cho đầy tu vi |
|---|---|---|---|
| Phàm Nhân + Ngưng Khí | 32 | khoảng 31% | khoảng 370 |
| Trúc Cơ | 2 | 0,03% | khoảng 1.270 |
| Kết Đan | 5 | 0,05% | khoảng 1.510 |
| Nguyên Anh | 9 | 0,03% | khoảng 1.750 |
| Hóa Thần | 5 | 0% | khoảng 1.990 |
| Anh Biến (tới Viên Mãn) | 4 | 0% | khoảng 1.660 |

Số lấy từ công thức trong game, tính quái thường đúng cấp, không tính Tinh Anh, boss và ngồi thiền (ngồi thiền hết thì khoảng 58 giờ).

- 77 mục nhiệm vụ, mỗi người thực làm khoảng 67 (ba nhánh môn phái chỉ đi một).
- Chỉ có một nhiệm vụ chính tại một thời điểm, không có nhiệm vụ phụ chạy song song.
- Việc lặp lại chỉ có từ chương III: bảng ngày/tuần ở Sở Quốc và Băng Nguyên, phụ bản mỗi ngày, đấu lại tông. Từ Ngưng Khí tới Nguyên Anh không có lý do gì để mai quay lại.

## 2. Học gì từ ba game

| Game | Cơ chế | Lấy cái gì |
|---|---|---|
| Thiên Long Bát Bộ | Sư môn: việc ngày theo môn phái | Chuỗi việc ngày, thưởng tăng dần |
| Thiên Long Bát Bộ | Tàng bảo đồ: hạ hung đồ, được bản đồ, đào ra sự kiện ngẫu nhiên (bẫy, hầm mộ, cướp) | Cổ đồ cấm chế |
| Thiên Long Bát Bộ | Trân Long: phó bản quét đợt rồi gặp boss | Thử luyện theo đợt (để sau) |
| Võ Lâm | Dã Tẩu, Sát Thủ, Tín Sứ | Chuỗi việc vặt có chuỗi ngày liên tiếp, săn đầu người, đưa tin |
| Kiếm Thế | Bao Vạn Đồng, Truy Nã | Chuỗi 10 việc ngẫu nhiên, bảng truy nã theo bậc |

Nguồn tìm trên mạng chỉ rõ cho Thiên Long ([sư môn](https://news.17173.com/z/tlbbgl/content/08152025/144521585.shtml), [đào kho báu](https://news.17173.com/z/tlbbgl/content/08152025/145436043.shtml), bản mobile "Quy Lai"). Phần Võ Lâm và Kiếm Thế là hiểu biết chung của Claude, chưa kiểm được bằng nguồn.

## 3. Đề xuất, theo thứ tự nên làm

### Đợt 1: Sổ nhiệm vụ + Lệnh Tông Môn (vừa; làm trước)
- Sổ nhiệm vụ một phím: Chính tuyến / Hằng ngày / Tuần, có dẫn đường và theo dõi trên màn hình.
- Lệnh Tông Môn: mỗi ngày 10 việc ngẫu nhiên theo cảnh giới, thưởng ở việc thứ 5 và 10, tính chuỗi ngày liên tiếp.
- Loại việc: trừ yêu, hái linh thảo, đưa ngọc giản, tuần sơn, hộ pháp (giữ cho đồng môn nhập định 60 giây), luận đạo (đấu một tu sĩ), phá một cấm chế nhỏ.
- Đây là thứ vá lỗ lớn nhất: có tu vi và lý do vào mỗi ngày từ Trúc Cơ tới Anh Biến.

### Đợt 2: Truy Sát Lệnh + Cơ duyên (vừa)
- Bảng truy sát: mỗi ngày 3 mục tiêu có tên (tà tu, yêu vương) kèm một tính chất lạ (phân thân, hút máu, độn thổ); mỗi tuần một mục tiêu khó.
- Cơ duyên: đang săn thì thỉnh thoảng gặp linh nhãn (ngồi được tu vi gấp ba trong 2 phút), tu sĩ trọng thương, thương nhân lạ, thiên tượng sinh boss. Rẻ mà vui nhất.

### Đợt 3: Cổ đồ cấm chế (vừa)
- Tinh Anh rơi mảnh đồ, đủ 4 mảnh thì ra một điểm trên bản đồ.
- Tới nơi phá cấm chế (đạp trận kỳ đúng thứ tự, chất liệu truyện tu tiên), ra ngẫu nhiên: động phủ cổ tu, tà tu mai phục, tàn hồn truyền công.

### Đợt 4: Cốt truyện phụ mỗi cảnh giới (lớn, nhiều chữ)
- **Đã lên main (2/1/2027):** Kết Đan (Đan phương cổ) và Nguyên Anh (Hóa Phàm), xem `src/phutuyen.js`. Còn Trúc Cơ.
- **Đã lên main (2/1/2027):** Hóa Thần (Nhân quả) và Anh Biến (Mộng trung đạo), xem `src/phutuyen2.js`.
- Mỗi cảnh 5–8 nhiệm vụ phụ, ưu tiên Trúc Cơ (đang có 2).
- Chủ đề kiểu truyện tu tiên, viết cốt mới: Hóa Phàm (sống đời người thường trong thôn để ngộ), ý cảnh, cấm chế, chiến trường ngoại vực.

### Đợt 5: Chất Phàm Nhân (lớn, cần vẽ)
- Cấm địa hái thuốc mỗi tuần: vào có giờ, hái càng lâu càng lời, gục thì mất túi thuốc đang mang.
- Động phủ trồng linh dược theo giờ thật; Linh Lộ Hồ (bầu sương, đồ riêng của game này) mỗi ngày đọng một giọt làm chín một luống; luyện đan.

## 4. Cân bằng (phải chốt trước khi xây)

Ahn đã cố ý làm chậm (linh thạch săn được chỉ khoảng nửa số cần), nên thưởng mới sẽ làm game nhanh hơn. Đề xuất: **làm đủ việc ngày được khoảng 15% thanh tu vi và 15% linh thạch của bậc đang đứng**, việc tuần thêm khoảng 10%. Chỉ làm việc ngày thì khoảng một tuần được một bậc; vẫn phải đi săn nếu muốn nhanh.

Thưởng phụ dùng **bạc** đã có sẵn (mở một quầy đổi bí tịch, mảnh ghép). Không thêm điểm danh vọng, phụ kiện hay cường hóa vì THIET-KE.md cấm.

## 5. Lưu ý kỹ thuật
- Không chèn vào `QUESTS` (bản lưu nhớ theo số thứ tự). Hệ thống mới lưu khóa riêng trong bản lưu.
- Ngày/tuần dùng giờ máy chủ như chương III.
- Hình mới chỉ vẽ bằng code hoặc CC0; đo lại bộ nhớ khi thêm hình.
- Không chép cốt, nhân vật hay vật phẩm của truyện và game khác; chỉ mượn cơ chế và không khí.

## 6. Cần Ahn hoặc bạn quyết
1. Mức thưởng ngày: 10%, 15% hay 25% một bậc?
2. Có mở quầy đổi bằng bạc không?
3. Đợt 5 (động phủ) có muốn làm không? Đây là hệ thống lớn nhất và lệch khỏi lối chơi hiện tại nhất.
