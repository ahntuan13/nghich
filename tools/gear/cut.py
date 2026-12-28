# cut the first seven robes and weapons of Ahn's sheet (xlsx images) into src/img/xp/gear.png
# row 0: the weapons upright, 64x96 cells, butt at the bottom; row 1: the robe pictures, 34x34
import os, numpy as np
from PIL import Image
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
sheet = Image.new('RGBA', (7 * 64, 96 + 34), (0, 0, 0, 0))
# image, turn (tip to the top), height in the hand
for i, (n, turn, H) in enumerate([(21, 45, 64), (22, 45, 50), (23, 45, 74), (24, 0, 40), (25, 45, 92), (26, 45, 88), (27, 45, 74)]):
    s = cut(n, 13 if n == 26 else 22); s = s.resize((s.width * 4, s.height * 4), Image.NEAREST)
    if turn: s = s.rotate(turn, Image.BICUBIC, expand=True)
    s = s.crop(s.getbbox()); w = max(1, round(s.width * H / s.height)); s = s.resize((min(w, 64), H), Image.BOX)
    a = np.array(s); a[..., 3] = np.where(a[..., 3] > 110, 255, 0); s = Image.fromarray(a, 'RGBA')
    sheet.alpha_composite(s, (i * 64 + (64 - s.width) // 2, 96 - H))
for i in range(7):
    s = cut(i + 1, 16); k = 34 / max(s.size); s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
    a = np.array(s); a[..., 3] = np.where(a[..., 3] > 100, 255, 0); s = Image.fromarray(a, 'RGBA')
    sheet.alpha_composite(s, (i * 34 + (34 - s.width) // 2, 96 + (34 - s.height) // 2))
sheet.save(f'{D}/../../src/img/xp/gear.png', optimize=True)
