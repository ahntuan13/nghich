# Adds a sheet "Đã cập nhật" to Ahn's workbook by editing the package XML, so the 75 pictures and the drawing's shapes stay as they are
# (openpyxl would drop the shapes). Inline strings: sharedStrings.xml is left untouched.
import zipfile, re, sys
from xml.sax.saxutils import escape
src, dst = sys.argv[1], sys.argv[2]
D = '25/12/2026'
rows = [
 ('Mục', 'Nội dung', 'Trạng thái', 'Ngày', 'Ghi chú'),
 ('Hiệu ứng', 'Vòng tròn phát sáng nhẹ dưới chân khi ra chiêu', 'Đã cập nhật', D, 'Màu theo hệ của nhân vật, có chấm sáng, tắt sau 0,6 giây'),
 ('Tên gọi', 'Cổng dịch chuyển / Trận dịch chuyển → Truyền tống', 'Đã cập nhật', D, 'Đổi ở mọi nơi: bảng, nhiệm vụ, bách khoa, bản đồ thế giới'),
 ('Ngũ hành', 'Đổi sang ngũ hành gốc', 'Đã cập nhật', D, 'Đánh hệ mình khắc +20% (Kim đánh Mộc), đánh hệ mình sinh ra −20% (Kim đánh Thủy). Số bay lên ghi "Tương khắc +20%". Thay cho ô vàng trong sheet chính, nơi Kim đánh Mộc −20%'),
 ('Vũ khí', 'Ngưng Khí phóng 2 / 3 / 4 (tầng 1–3 / 4–6 / 7–10) theo cột J', 'Đã cập nhật', D, 'Kiếm: phi kiếm; Phù: linh phù nhỏ; Phiên: đầu lâu nhỏ, màu theo hệ (cột G)'),
 ('Vũ khí', 'Vũ khí phái ban khi lên Trúc Cơ, tên theo hệ (cột M)', 'Đã cập nhật', D, 'Ví dụ Hằng Hà hệ Kim: Kim Long Trảm Kiếm. Đánh thường 3 đường + skill (ô Q1)'),
 ('Tuyệt kỹ', 'Skill theo hệ của vũ khí phái (cột Q)', 'Đã cập nhật', D, 'Kim: bạo kích xuyên giáp · Mộc: trói chân, hút máu · Thủy: đẩy lùi, làm chậm · Hỏa: nổ lan, thiêu đốt · Thổ: choáng, phá khiên'),
 ('Nhịp chơi', 'Ngưng Khí → Trúc Cơ khoảng 1h–1h30, chủ yếu nhiệm vụ + săn quái', 'Đã cập nhật', D, 'Giả lập tự làm nhiệm vụ từ đầu: Ngưng Khí tầng 1 ở phút 4,7, lên Trúc Cơ ở phút 78 (≈ 73 phút Ngưng Khí). Người chơi tự bấm sẽ lâu hơn một chút'),
 ('Nhịp chơi', 'Mỗi tầng Ngưng Khí: 1 nhiệm vụ săn quái + 1 nhiệm vụ đột phá', 'Đã cập nhật', D, 'Nhiệm vụ săn: 30% tu vi tầng, 55 cống hiến, linh thạch. Thiền vẫn được nhưng chậm gấp 3'),
 ('Tự làm nhiệm vụ', 'Sửa các chỗ tự làm bị đứng', 'Đã cập nhật', D, 'Đứng sát NPC mà chưa nói được; đi lại trận truyền tống khi đã tới phái; đứng mãi ở cửa bãi quái; đuổi quái bên kia sông'),
 ('Chống kiếp', '2 ô Pháp Bảo Hộ Thân + 1 ô Đan Dược Tự Động trước khi bấm Độ kiếp', 'Đã cập nhật', D, 'Hiện ở bảng Tu luyện (B) khi đột phá có thiên kiếp; lựa chọn được nhớ cho lần sau'),
 ('Chống kiếp', 'Tị Lôi Châu Hạ / Trung / Thượng phẩm', 'Đã cập nhật', D, 'Giảm 20% / 32% / 45% sát thương lôi suốt kiếp. Cống Hiến Đường 60 / 220 / 600 cống hiến'),
 ('Chống kiếp', 'Huyền Vũ Thuẫn Hạ / Trung / Thượng phẩm', 'Đã cập nhật', D, 'Giáp bằng 60% / 90% / 120% máu tối đa, vỡ giáp mới trừ máu. 80 / 260 / 700 cống hiến'),
 ('Chống kiếp', 'Dẫn Lôi Trâm (tiêu hao)', 'Đã cập nhật', D, 'Hút trọn đạo sét cuối rồi vỡ. Thầy thuốc: mua 120 linh thạch, hoặc sắc từ 2 Yêu đan cấp 1 + 2 Linh Chi'),
 ('Chống kiếp', 'Bổ Thiên Đan', 'Đã cập nhật', D, 'Tự uống khi máu dưới 40%, hồi 35%, cách nhau 4 giây. Thầy thuốc: mua 50 linh thạch, hoặc sắc từ 3 Linh Chi + 1 Huyết Sâm'),
 ('Chống kiếp', 'Thiên kiếp mạnh dần theo cảnh giới', 'Đã cập nhật', D, 'Trúc Cơ đầy máu không pháp bảo còn khoảng 20% máu; mỗi cảnh giới sau sét mạnh thêm 35%, từ Kết Đan không có pháp bảo là chết'),
 ('Hình ảnh', 'Biểu tượng 4 vật phẩm chống kiếp từ hình bạn gửi', 'Đã cập nhật', D, 'Dùng trong túi đồ, Cống Hiến Đường, thầy thuốc'),
 ('Quái', 'Vẽ lại 10 quái 4 chân lấy Hắc phong lang (sói đen) làm chuẩn', 'Đã cập nhật', D, 'Cùng chân và dáng chạy 6 khung của sói đen. Tô lại: Sói gió, Hàn sương lang, Huyết lang, Ngân Mao Hống (bờm bạc), Tam đầu khuyển (3 đầu, lửa trên lưng). Sửa dáng và vẽ đầu mới: Hổ Vương (chữ Vương trên trán), Bạch hổ, Song Dực Ma Báo (đôi cánh đập theo bước chạy), Hắc nguyệt hùng (vầng trăng trắng ở ngực), Thiết bối trư (nanh, mõm, bờm)'),
 ('Quái', 'Thêm cử động cho quái lấy từ gói hình (fx & monster)', 'Đã cập nhật', D, 'Đứng: thở phập phồng, đủ 3 khung; chạy: nhún và nghiêng theo hướng chạy. Hình trong gói là hình game đang dùng, không cần vẽ lại'),
 ('Quái', 'Hắc nguyệt hùng to hơn', 'Đã cập nhật', '26/12/2026', 'Gấu giờ to gấp rưỡi sói'),
 ('Quái', 'Thanh lân xà dữ hơn', 'Đã cập nhật', '26/12/2026', 'Vẽ lại từ rắn gói hình: vảy xanh đen, gai đỏ dọc lưng, mắt đỏ rực, đứng thì ngóc đầu há miệng'),
 ('Quái', 'Quái mới Hắc A Cẩu (theo mẫu sói)', 'Đã cập nhật', '26/12/2026', 'Sói đen có sừng, vòng cổ chuông vàng, đuôi lửa, mắt đỏ. Boss ở Mộ Địa Âm Phiến, cấp 9'),
 ('Quái', 'Kiểm tra 11 dải quái gửi kèm', 'Đã có sẵn', '26/12/2026', 'Cả 11 (Kim Thiềm Vương, Kim thiềm, Thủy quỷ, Thụ yêu, Thạch nhân, Lục lân xà, Xích hồ hỏa, Lôi điểu, Hồ hỏa, Hắc dực bức) đều đã có trong game'),
 ('Thôn', 'Cây Linh Lực thay cây đào lớn', 'Đã cập nhật', '26/12/2026', 'Cây cổ thụ có tinh thạch phát sáng trên thân, rễ toả trên trận đá có vòng rune xanh, 4 cụm tinh thể; dân thôn vẫn tới vái'),
 ('Giao diện', 'Bảng Hành Trang (thay bảng thông tin và túi đồ)', 'Đã cập nhật', '26/12/2026', 'Bấm ảnh đại diện hoặc phím I. Tab trái: Trang Bị, Thuộc Tính, Đột Phá, Tự Động. Giữa: nhân vật và 6 ô Vũ Khí, Y Phục, Pháp Bảo, Hộ Thân, Phi Hành, Đan Dược, chỉ số bên dưới. Phải: túi Trang Bị / Vật Phẩm, bấm pháp bảo để lắp'),
 ('Nhân vật', 'Vẽ lại kiểu chibi (bước 1)', 'Đang làm', '26/12/2026', 'Đầu to hơn một phần ba, mắt to có ánh sáng, tóc dài thả cho nam (búi cao), tóc bay theo bước đi; vẫn 3 hướng trước/nghiêng/sau (trái là lật của phải). Chưa đạt độ chi tiết của hình mẫu'),
 ('Nhân vật', 'Áo phàm nhân Thanh Lam Đạo Y; áo đổi theo cảnh giới', 'Đã cập nhật', '26/12/2026', 'Áo khởi đầu xanh lam nhạt, đai đen. Lên cảnh giới mở áo mới thì tự mặc, nếu đang mặc áo tốt nhất; ai tự chọn áo cũ thì giữ nguyên'),
 ('Thôn', 'Dời cây Linh Lực lên góc trên trái cạnh cổng bắc, ruộng thuốc dời xuống dưới', 'Đã cập nhật', '26/12/2026', 'Theo hình bạn khoanh'),
 ('Thôn', 'Ruộng lúa thành ruộng bậc thang, mỗi tầng một ruộng', 'Đã cập nhật', '26/12/2026', '4 tầng, có bờ đá giữa các tầng'),
 ('Thôn', 'Vẽ lại gà, chuồng gà, bò, heo, trâu, vịt', 'Đã cập nhật', '26/12/2026', 'Mỗi con 3 khung (đứng, bước, cúi ăn); trâu sừng cong; vịt ở khu gà'),
 ('Nhân vật', 'Giữ cỡ, mặt to hơn chút; nam và nữ đều có búi cao + tóc dài thả bay theo bước', 'Đã cập nhật', '26/12/2026', 'Không đổi sang 32x32 / 64x64: khung người đã là 36x64, đổi độ phân giải sẽ lệch nét với quái và nhà'),
 ('Trang phục', '16 bộ từ file zip, chia theo bậc; bộ dư thành đồ rơi từ boss', 'Đã cập nhật', '26/12/2026', '12 bộ mở theo cảnh giới (tự mặc khi lên bậc); Tử Lan Y, Lục Kim Bào, Kim Giáp Hắc Bạch Bào, Xích Long Hắc Bào rơi từ boss'),
 ('Linh lực', 'Ô Hộ Thân → Linh Lực (mana), bỏ thời gian hồi skill', 'Đã cập nhật', '26/12/2026', 'Tuyệt kỹ (phím 1) tốn 20% linh lực, không hồi chiêu. Uống bình linh lực phím R'),
 ('Linh lực', 'Bình máu và bình linh lực nhiều cấp; sắc ở dược phòng mỗi phái hoặc mua', 'Đã cập nhật', '26/12/2026', 'Hồi Linh Tán 1–4, Hồi Huyết 3–4; nguyên liệu linh chi, thảo dược, nấm (Tuyết nấm ở bãi cấp 8+)'),
 ('Boss SĂN', '7 boss cao cấp theo chương, đánh mới đánh trả, hồi sau 15 phút', 'Đã cập nhật', '26/12/2026', 'Oán Hồn Nữ (Mộ Địa, cấp 10) · Khôi Lỗi Sư (Hang nhện, 12) · Hình Thiên (Hẻm núi đông, 13) · Dạ Xoa (Khe Huyết Bức, 14) · Bào Hào (Động Hỏa Thú, 15) · Tam Diện Quỷ Tướng (Bờ sông đông, 16) · Tương Liễu (Hốc rắn, 18). Máu gấp 3 boss cao, đòn gấp 2,6. Thiết kế riêng theo tích Sơn Hải Kinh, không chép hình mẫu'),
 ('Thành Triệu', '3 ông lái đò chèo thuyền trên hào quanh thành', 'Đã cập nhật', '26/12/2026', 'Thuyền mui tre, nón lá, mái chèo khua nước có bọt, vòng sóng loang sau đuôi. Link Pinterest không mở được nên tự thiết kế'),
 ('Màn hình', 'Tạo nhân vật dùng hình Từ Phàm Nhân làm nền', 'Đã cập nhật', '26/12/2026', 'Đã xóa chữ, 6 ô, thanh kiếm và người vẽ sẵn; nhân vật bạn chọn đứng trên đài đá trong cột sáng'),
 ('Màn hình', 'Hình xoáy lửa – nước làm nền màn đăng nhập, chọn ô và tạo nhân vật', 'Đã cập nhật', '26/12/2026', 'Màn tạo nhân vật có bệ đá tròn ở dưới, nhân vật đứng trên bệ'),
 ('Tự động', 'Kiểm tra tự đánh quái và tự làm nhiệm vụ', 'Đã sửa', '26/12/2026', 'Giả lập từ đầu: lỗi đứng im 50 phút vì đòn lan đánh thức boss SĂN. Đã sửa: boss SĂN chỉ nhận đòn khi bạn bấm chọn nó, đi xa thì nó nguôi. Sau khi sửa: tới Trúc Cơ sau khoảng 76 phút'),
 ('Nhân vật', 'Nhân vật cao theo hình Phàm Nhân, khung 56x106, có 3 hướng (trước, sau, ngang), đứng thở và đi 4 khung', 'Bước 1', '26/12/2026', 'Đổi màu theo 17 bộ trang phục và màu tóc; nam và nữ. Đang hiện ở màn tạo nhân vật và bảng Hành Trang. Ngoài bản đồ vẫn là nhân vật cũ cho tới bước 2 (phóng to NPC, nhà, cầu theo)'),
 ('Avatar', 'Avatar chân dung chi tiết nam và nữ', 'Đã cập nhật', '26/12/2026', 'Tự vẽ 80x80, đổi màu tóc và áo theo nhân vật; ở góc trên, ô chọn nhân vật và khung hội thoại'),
 ('Thôn', 'Cây Linh Lực dời lên, tán xòe rộng hai bên; tinh thạch dời vào sân đá, không chắn đường', 'Đã cập nhật', '26/12/2026', ''),
 ('Nhân vật', 'Dáng nghiêng vẽ lại thật (mặt nghiêng, mũi, một mắt, tóc sau gáy), đi có sải chân và vung tay', 'Đã cập nhật', '26/12/2026', ''),
 ('Nhân vật', 'Thêm động tác: chém (4 khung), ra chiêu (4 khung), ngồi thiền (2 khung); ngự kiếm dùng dáng đứng', 'Đã cập nhật', '26/12/2026', 'Nam và nữ, đổi màu theo 17 bộ trang phục'),
 ('Nhân vật', 'Nhân vật cao đã vào bản đồ (cách A: lớp người vẽ mịn gấp rưỡi)', 'Đã cập nhật', '26/12/2026', 'Bản đồ giữ nguyên. Cây, mái nhà, vũ khí, hiệu ứng đứng trước vẫn che lên người; người nhận ánh sáng ngày đêm. NPC và người chơi khác vẫn dáng chibi'),
 ('Tự động', 'Không tự đánh boss màu; tự gỡ khi kẹt 25 giây', 'Đã sửa', '26/12/2026', 'Chạy giả lập từ đầu không còn kẹt, tới Trúc Cơ khoảng 69 phút'),
 ('Mã nguồn', 'Đưa mã nguồn chia file lên GitHub (src/) và công cụ vẽ hình (tools/)', 'Đã cập nhật', '26/12/2026', 'Trang chơi vẫn là index.html gộp một file'),
 ('Tài liệu', 'File Phan_bo_quai.xlsx: quái, boss theo bãi và cảnh giới', 'Đã gửi', '26/12/2026', 'Ghi vào ô vàng rồi gửi lại'),
 ('Ngũ Hành Châu', '5 viên châu thay cho Thiên Nghịch Châu (đã gỡ từ đợt xóa 25/12, chỉ còn một dòng ghi chú cũ, đã xóa)', 'Đã cập nhật', '26/12/2026', 'Mỗi viên rơi một lần từ một boss SĂN: Thủy – Oán Hồn Nữ, Mộc – Khôi Lỗi Sư, Thổ – Hình Thiên, Hỏa – Dạ Xoa, Kim – Tam Diện Quỷ Tướng. Phím 2–6, nút hiện khi có châu'),
 ('Ngũ Hành Châu', 'Mộc: khí huyết tối đa +20% / Thủy: linh lực tối đa +20% / Hỏa: 20% đòn chí mạng x2 / Thổ: phòng vệ +20% – mỗi cái 30 giây', 'Đã cập nhật', '26/12/2026', 'Tốn linh lực gốc: Mộc 30%, Thủy 10%, Hỏa 25%, Thổ 30%. Phần máu, linh lực thêm vào được nạp đầy ngay'),
 ('Ngũ Hành Châu', 'Kim: Canh Kim Kiếm Khí làm chậm, 1–3 nhát theo cấp đối thủ', 'Đã cập nhật', '26/12/2026', 'Đối thủ cao hơn mình 1 nhát thêm, cao hơn 4 cấp 3 nhát; mỗi nhát chậm chồng: 70%, 49%, 34% tốc độ trong 3 giây. Tốn 15% linh lực gốc'),
 ('Ngũ Hành Châu', 'Vạn Tượng Đồng Quy: đủ 5 viên thì châu xoay vòng sau lưng', 'Đã cập nhật', '26/12/2026', 'Theo vòng tương sinh, có vòng phù vàng, ngôi sao tương khắc và xoáy sáng ở giữa như hình 1'),
 ('Nhân vật', 'NPC và người chơi khác chuyển sang dáng cao', 'Đã cập nhật', '26/12/2026', 'Đổi màu theo áo từng người; có nón lá, râu, đầu trọc. Chưa có cuốc, gậy, tạp dề vẽ riêng cho dáng cao'),
 ('Kiểm tra', 'Đánh thử chém, ra chiêu trong game; đo tốc độ', 'Đã kiểm tra', '26/12/2026', 'Lớp người tốn khoảng 6 ms mỗi khung ở thôn (khoảng 25 người), 2–3 ms ở bãi quái'),
]
W = [16, 52, 14, 12, 80]
def cell(r, c, v, s): return f'<c r="{"ABCDE"[c]}{r}" s="{s}" t="inlineStr"><is><t xml:space="preserve">{escape(v)}</t></is></c>'
z = zipfile.ZipFile(src)
styles = z.read('xl/styles.xml').decode()
n = int(re.search(r'<cellXfs count="(\d+)"', styles).group(1))
left = '<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>'
styles = styles.replace(f'<cellXfs count="{n}">', f'<cellXfs count="{n + 1}">').replace('</cellXfs>', left + '</cellXfs>')
body = ''.join(f'<row r="{i + 1}"{" ht=\"30\" customHeight=\"1\"" if i == 0 else ""}>' + ''.join(cell(i + 1, c, v, 1 if i == 0 else (n if c in (1, 4) else 2)) for c, v in enumerate(r)) + '</row>' for i, r in enumerate(rows))
sheet = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
  '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>'
  '<cols>' + ''.join(f'<col min="{i + 1}" max="{i + 1}" width="{w}" customWidth="1"/>' for i, w in enumerate(W)) + f'</cols><sheetData>{body}</sheetData>'
  f'<autoFilter ref="A1:E{len(rows)}"/><pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>')
wbx = z.read('xl/workbook.xml').decode()
assert 'Đã cập nhật' not in wbx
wbx = wbx.replace('</sheets>', '<sheet name="Đã cập nhật" sheetId="9" r:id="rId99"/></sheets>')
rels = z.read('xl/_rels/workbook.xml.rels').decode().replace('</Relationships>', '<Relationship Id="rId99" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet99.xml"/></Relationships>')
ct = z.read('[Content_Types].xml').decode().replace('</Types>', '<Override PartName="/xl/worksheets/sheet99.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
app = z.read('docProps/app.xml').decode()
with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as o:
    for it in z.infolist():
        d = z.read(it.filename)
        d = {'xl/styles.xml': styles, 'xl/workbook.xml': wbx, 'xl/_rels/workbook.xml.rels': rels, '[Content_Types].xml': ct}.get(it.filename, d)
        o.writestr(it, d if isinstance(d, bytes) else d.encode())
    o.writestr('xl/worksheets/sheet99.xml', sheet.encode())
print('rows', len(rows) - 1)
