import json
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
d = json.load(open('/home/claude/mobs.json'))
RLM = ['Phàm Nhân', 'Ngưng Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần', 'Anh Biến', 'Vấn Đỉnh']
STAGE = ['sơ kỳ', 'trung kỳ', 'hậu kỳ', 'viên mãn']
def realm(lv):
    if lv is None: return ''
    if lv <= 10: return f'Ngưng Khí tầng {lv}'
    r = 2 + (lv - 11) // 4; return f'{RLM[r]} {STAGE[(lv - 11) % 4]}'
def req(r): return '' if not r else (f'Ngưng Khí tầng {r[1] + 1}' if r[0] == 1 else f'{RLM[r[0]]} {STAGE[r[1]]}')
PLACE = {'village': 'Thôn dưới núi', 'cave': 'Hang viên châu', 'hangnhac': 'Hằng Hà Phái (hậu sơn)'}
F = Font(name='Arial', size=10); B = Font(name='Arial', size=10, bold=True, color='FFFFFF'); HD = PatternFill('solid', fgColor='3A2A1A')
YEL = PatternFill('solid', fgColor='FFF2A8'); thin = Side(style='thin', color='C8B896'); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
wb = Workbook()
def sheet(ws, head, rows, widths, edit_from):
    ws.append(head)
    for c in ws[1]: c.font = B; c.fill = HD; c.alignment = Alignment(wrap_text=True, vertical='center')
    for r in rows: ws.append(r)
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.font = F; c.alignment = Alignment(wrap_text=True, vertical='top'); c.border = BOX
            if c.column >= edit_from: c.fill = YEL
    for i, w in enumerate(widths, 1): ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = 'C2'; ws.row_dimensions[1].height = 32
# 1. grounds
ws = wb.active; ws.title = 'Bãi quái'
bossBy = {}
for b in d['bosses']: bossBy.setdefault(b['map'], []).append(b)
rows = []
for f in sorted([f for f in d['fields'] if f['mon']], key=lambda f: f['lv']):
    kings = '; '.join(f"{b['n']} (cấp {b['lv']})" for b in bossBy.get(f['id'], []) if b['tier'] != 'SĂN')
    hunt = '; '.join(f"{b['n']} (cấp {b['lv']})" for b in bossBy.get(f['id'], []) if b['tier'] == 'SĂN')
    m = f['mon'][0]; drops = ', '.join(f"{n} {round(c * 100)}%" for n, c in d['drops'].get(m['k'], []))
    rows.append([f['id'], f['n'], f['lv'], realm(f['lv']), req(f['req']) or 'mở sẵn', PLACE.get(f['from'], {'hdt': 'Huyệt Phù Phái', 'tat': 'Âm Phiến Phái', 'dong': 'Hẻm núi đông'}.get(f['from'], f['from'] or '')),
                 m['name'], m['c'], ', '.join(c['name'] for c in f['cb']), kings, hunt, drops, '', '', '', ''])
sheet(ws, ['Mã bãi', 'Tên bãi', 'Cấp quái', 'Ứng với cảnh giới', 'Mở khi', 'Cổng vào từ', 'Quái chính', 'Số con', 'Boss màu có thể ra (3 giờ một lần)', 'Boss vua của bãi', 'Boss SĂN', 'Quái chính rơi',
           'Sửa thành: cấp', 'Sửa thành: quái', 'Sửa thành: boss', 'Ghi chú của bạn'], rows, [10, 20, 8, 20, 16, 16, 18, 7, 30, 30, 26, 30, 12, 18, 18, 30], 13)
# 2. bosses
ws = wb.create_sheet('Boss')
order = {'thường': 0, 'trung': 1, 'cao': 2, 'SĂN': 3}
rows = [[b['key'], b['n'], b['tier'], b['lv'], realm(b['lv']), PLACE.get(b['map'], b['mapName']), b['hp'], f"x{b['bite']}", ', '.join(f"{n} {round(c * 100)}%" for n, c in b['drops']), '', '', '']
        for b in sorted(d['bosses'], key=lambda b: (b['lv'], order[b['tier']]))]
sheet(ws, ['Mã', 'Tên boss', 'Loại', 'Cấp', 'Ứng với cảnh giới', 'Ở đâu', 'Máu', 'Đòn (so với quái cùng cấp)', 'Rơi đồ', 'Sửa thành: cấp / bãi', 'Sửa thành: rơi đồ', 'Ghi chú của bạn'],
      rows, [13, 22, 9, 6, 20, 24, 10, 12, 40, 20, 24, 30], 10)
# 3. levels: plain beast health by formula, the realm each level is meant for
ws = wb.create_sheet('Cấp và cảnh giới')
ws.append(['Cấp', 'Ứng với cảnh giới', 'Máu quái thường (công thức game)', 'Bãi đang ở cấp này'])
for c in ws[1]: c.font = B; c.fill = HD; c.alignment = Alignment(wrap_text=True)
at = {}
for f in d['fields']:
    if f['lv']: at.setdefault(f['lv'], []).append(f['n'])
for lv in range(1, 23):
    ws.append([lv, realm(lv), f'=ROUND(80*2.1^(A{lv + 1}-1),0)', ', '.join(at.get(lv, [])) or '(chưa có bãi)'])
    for c in ws[lv + 1]: c.font = F; c.border = BOX
    ws.cell(lv + 1, 3).number_format = '#,##0'
for i, w in enumerate([6, 22, 20, 40], 1): ws.column_dimensions[get_column_letter(i)].width = w
# 4. how to read
ws = wb.create_sheet('Cách đọc')
for line in ['Xuất từ game NGHỊCH ngày 26/12/2026 (bản đang chạy).',
             'Ô vàng là chỗ để bạn ghi cách muốn sửa. Các cột khác là số trong game hiện tại; sửa xong gửi lại, mình đổi trong game theo file.',
             'Cấp quái: Ngưng Khí tầng 1–10 là cấp 1–10; Trúc Cơ là cấp 11–14 (sơ, trung, hậu kỳ, viên mãn); Kết Đan 15–18; Nguyên Anh 19–22.',
             'Máu boss = máu boss gốc theo cấp × hệ số loại (thường 1, trung 1,3, cao 1,6, SĂN 3). Đòn boss = đòn quái cùng cấp × số ở cột Đòn.',
             'Boss SĂN chỉ đánh trả khi bị bấm chọn đánh trước; hồi sau 15 phút. Boss khác hồi sau 3 phút. Boss màu ra 3 giờ một lần ở một bãi.',
             'Chưa có trong file: quái thường ở thôn và trong hang Viên Châu (đi theo nhiệm vụ cốt truyện), quái gọi ra khi độ kiếp.']:
    ws.append([line]); ws.cell(ws.max_row, 1).font = F; ws.cell(ws.max_row, 1).alignment = Alignment(wrap_text=True)
ws.column_dimensions['A'].width = 110
wb.move_sheet('Cách đọc', offset=-3)
wb.save('/home/claude/out/Phan_bo_quai.xlsx'); print('ok')
