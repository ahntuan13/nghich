# cut the first fourteen robes and weapons of Ahn's sheet (xlsx images) into src/img/xp/gear.png
# row 0: the weapons upright, 64x96 cells, butt at the bottom; row 1: the robe pictures, 34x34
import os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
D = os.path.dirname(os.path.abspath(__file__))
def cut(n, tol):
    im = Image.open(f'{D}/image{n}.png').convert('RGB'); a = np.asarray(im).astype(int)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(edge, 0)
    d = np.sqrt(((a - bg) ** 2).sum(2))
    lab, _ = ndimage.label(d <= tol); border = set(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    op = ~np.isin(lab, list(border))
    l2, k = ndimage.label(op, np.ones((3, 3))); size = ndimage.sum(op, l2, range(1, k + 1))
    h, w = op.shape
    for i in range(k):  # the little sparkle in the corner of every picture, and specks
        ys, xs = np.nonzero(l2 == i + 1)
        if size[i] < 8 or (size[i] < 60 and xs.min() > w * .78 and ys.min() > h * .78): op[l2 == i + 1] = False
    out = Image.fromarray(np.dstack([a, op * 255]).astype(np.uint8), 'RGBA')
    return out.crop(out.getbbox())
# the file has no picture for Cực Cảnh Huyết Kích, Vạn Thú Linh Tiên and Hư Không Phá Giới Đao: drawn here from their names
def drawn(W, H, paint):
    k = 6; im = Image.new('RGBA', (W * k, H * k)); d = ImageDraw.Draw(im)
    P = lambda pts, c: d.polygon([(x * k, y * k) for x, y in pts], fill=c)
    L = lambda pts, c, w: d.line([(x * k, y * k) for x, y in pts], fill=c, width=int(w * k), joint='curve')
    O = lambda x, y, r, c: d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=c)
    paint(P, L, O)
    a = np.array(im.resize((W, H), Image.BOX)); op = a[..., 3] > 110
    edge = ndimage.binary_dilation(op) & ~op
    a[..., 3] = np.where(op | edge, 255, 0); a[edge, :3] = (22, 10, 14)
    return Image.fromarray(a, 'RGBA')
def kich(P, L, O):  # a halberd: blood-red head, a crescent blade on one side, a hook on the other, a tassel
    L([(20, 18), (20, 93)], '#3a1418', 3.4); L([(19.3, 18), (19.3, 93)], '#7a3a30', 1)
    P([(20, 1), (25, 14), (22, 24), (18, 24), (15, 14)], '#c8202a'); P([(20, 1), (20, 24), (18, 24), (15, 14)], '#ff6a50')
    P([(22, 17), (31, 9), (38, 17), (37, 30), (29, 38), (32, 27), (30, 21), (22, 26)], '#a81420'); L([(31, 10), (37, 17), (36, 29), (30, 36)], '#ff8a70', 1.3)
    P([(18, 20), (9, 17), (4, 22), (10, 23), (8, 30), (18, 27)], '#8a1018'); O(20, 26, 3.6, '#d8a830'); O(20, 26, 1.8, '#ff3a30')
    for x in (17, 20, 23): L([(20, 31), (x - 2, 45)], '#e0302a', 1.4)
    O(20, 93, 2.6, '#d8a830'); L([(17, 62), (23, 65)], '#d8a830', 1.4); L([(17, 68), (23, 71)], '#d8a830', 1.4)
def roi(P, L, O):  # a spirit whip: the grip below, the lash coiled above, a beast-fang tip
    L([(24, 55), (24, 42)], '#5a3416', 5); L([(22.6, 55), (22.6, 42)], '#a86a30', 1.4); O(24, 55, 3, '#d8a830'); O(24, 42, 3.4, '#d8a830')
    pts = [(24 + 16 * np.cos(t) * (1 - t / 22), 23 + 15 * np.sin(t) * (1 - t / 22)) for t in np.linspace(1.57, 11.5, 90)]
    L([(24, 42), (24, 38)] + pts, '#1e5a2a', 3.2); L(pts, '#58c060', 1.2)
    for n in range(8, 90, 13): O(*pts[n], 1.7, '#c8f0a0')
    x, y = pts[-1]; P([(x - 1, y - 3), (x + 9, y - 6), (x + 2, y + 2)], '#f4ecd0'); O(24, 49, 1.6, '#60ffb0')
def dao(P, L, O):  # the void-breaking great blade: broad, dark, a starry crack of light down it
    P([(16, 2), (28, 12), (30, 30), (26, 62), (14, 62), (13, 26)], '#1c2458'); P([(16, 2), (13, 26), (14, 62), (18, 62), (18, 24)], '#4050a8')
    L([(17, 4), (27, 13), (29, 30), (25.5, 61)], '#8ae8ff', 1.6)
    L([(20, 14), (23, 24), (18, 33), (23, 44), (19, 54)], '#c8f8ff', 1.5); L([(23, 24), (26, 28)], '#8ae8ff', 1); L([(18, 33), (15, 36)], '#8ae8ff', 1)
    for x, y in [(22, 10), (25, 38), (16, 47), (22, 58)]: O(x, y, .9, '#ffffff')
    P([(5, 60), (13, 66), (27, 66), (35, 60), (31, 69), (9, 69)], '#c8a040'); O(20, 65.5, 3, '#70f0ff')
    L([(20, 69), (20, 80)], '#241838', 4.4); L([(18.6, 70), (21.4, 73)], '#c8a040', 1); L([(18.6, 75), (21.4, 78)], '#c8a040', 1); O(20, 81, 3, '#c8a040')
sheet = Image.new('RGBA', (14 * 64, 96 + 34), (0, 0, 0, 0))
# image (or the drawing), turn (tip to the top), height in the hand
for i, (n, turn, H) in enumerate([(21, 45, 64), (22, 45, 50), (23, 45, 74), (24, 0, 40), (25, 45, 92), (26, 45, 88), (27, 45, 74),
                                  (28, 45, 72), (29, 45, 70), (30, 45, 76), (kich, 0, 96), (roi, 0, 58), (31, 45, 90), (dao, 0, 84)]):
    if callable(n):
        s = drawn(*{kich: (42, 96), roi: (48, 58), dao: (40, 84)}[n], n); sheet.alpha_composite(s, (i * 64 + (64 - s.width) // 2, 96 - s.height)); continue
    s = cut(n, 13 if n == 26 else 22); s = s.resize((s.width * 4, s.height * 4), Image.NEAREST)
    if turn: s = s.rotate(turn, Image.BICUBIC, expand=True)
    s = s.crop(s.getbbox()); w = max(1, round(s.width * H / s.height)); s = s.resize((min(w, 64), H), Image.BOX)
    a = np.array(s); a[..., 3] = np.where(a[..., 3] > 110, 255, 0); s = Image.fromarray(a, 'RGBA')
    sheet.alpha_composite(s, (i * 64 + (64 - s.width) // 2, 96 - H))
# robe icons; rows 9, 10 and 12 of the file carry pictures that do not fit their names, so those three take a matching one
for i, n in enumerate([1, 2, 3, 4, 5, 6, 7, 8, 15, 13, 11, 7, 9, 14]):
    s = cut(n, 16); k = 34 / max(s.size); s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
    a = np.array(s); a[..., 3] = np.where(a[..., 3] > 100, 255, 0)
    if i == 11: a[..., :3] = np.dstack([a[..., 0] * .7, np.minimum(255, a[..., 1] * 1.15), a[..., 2] * .8])  # beast green
    s = Image.fromarray(a, 'RGBA'); sheet.alpha_composite(s, (i * 34 + (34 - s.width) // 2, 96 + (34 - s.height) // 2))
sheet.save(f'{D}/../../src/img/xp/gear.png', optimize=True)
