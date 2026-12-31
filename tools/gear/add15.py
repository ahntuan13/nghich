# the fifteenth weapon and robe of gear.png (Trấn Nhạc Đồng Chùy, Trấn Nhạc Thổ Linh Bào), drawn here: run after cut.py; running it again only redraws them
import os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/img/xp/gear.png')
def drawn(W, H, paint, k=8):
    im = Image.new('RGBA', (W * k, H * k)); d = ImageDraw.Draw(im)
    paint(lambda pts, c: d.polygon([(x * k, y * k) for x, y in pts], fill=c),
          lambda pts, c, w: d.line([(x * k, y * k) for x, y in pts], fill=c, width=int(w * k), joint='curve'),
          lambda x, y, r, c: d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=c))
    a = np.array(im.resize((W, H), Image.BOX)); op = a[..., 3] > 110; edge = ndimage.binary_dilation(op) & ~op
    a[..., 3] = np.where(op | edge, 255, 0); a[edge, :3] = (26, 16, 10); return Image.fromarray(a, 'RGBA')
def chuy(P, L, O):  # a war hammer: an eight-sided bronze drum with a mountain cast on its face, studs, an amber heart
    L([(24, 30), (24, 76)], '#4a2a14', 4.6); L([(22.6, 30), (22.6, 76)], '#a06a34', 1.4)
    for y in (44, 50, 56, 62, 68): L([(21.6, y), (26.4, y + 2)], '#d8a838', 1.2)
    P([(8, 6), (40, 6), (45, 12), (45, 26), (40, 32), (8, 32), (3, 26), (3, 12)], '#7a5220')
    P([(8, 6), (40, 6), (45, 12), (3, 12)], '#e8b850'); P([(3, 12), (12, 12), (12, 27), (3, 26)], '#c08a30'); P([(36, 12), (45, 12), (45, 26), (36, 27)], '#54340f')
    P([(13, 12), (35, 12), (35, 28), (13, 28)], '#9a6c28'); P([(14, 27), (20, 17), (24, 22), (28, 15), (34, 27)], '#e0b458'); P([(28, 15), (34, 27), (27, 27)], '#b48434')
    for x, y in ((7, 9.5), (41, 9.5), (7, 28.5), (41, 28.5)): O(x, y, 1.5, '#fff0b0')
    O(24, 6, 3.6, '#e8b850'); O(24, 6, 2, '#ffb040'); L([(17, 34), (31, 34)], '#e8b850', 3); O(24, 77, 3.4, '#e8b850'); O(24, 77, 1.6, '#ff9030')
def bao(P, L, O):  # the robe laid out: ochre silk, dark trim, bronze shoulders, an amber clasp
    P([(11, 4), (23, 4), (32, 12), (29, 21), (25, 18), (27, 32), (7, 32), (9, 18), (5, 21), (2, 12)], '#9a6a2c'); P([(11, 4), (17, 4), (14, 32), (7, 32), (9, 18), (5, 21), (2, 12)], '#c08c40')
    P([(13, 4), (21, 4), (17, 13)], '#f0e0b0'); L([(13, 4), (17, 13), (21, 4)], '#4a2c12', 1.6); L([(17, 13), (17, 32)], '#4a2c12', 1.4); L([(8, 31), (26, 31)], '#4a2c12', 1.8)
    P([(3, 9), (10, 3), (13, 8), (6, 14)], '#e8b850'); P([(31, 9), (24, 3), (21, 8), (28, 14)], '#b07c2c'); L([(9, 19), (25, 19)], '#5a3416', 2.6); O(17, 19, 2.3, '#ffb040')
s = Image.open(F).convert('RGBA'); o = Image.new('RGBA', (15 * 64, 130)); o.paste(s.crop((0, 0, 14 * 64, 130)))
for box in ((896, 0, 960, 96), (476, 96, 510, 130)): o.paste((0, 0, 0, 0), box)
o.alpha_composite(drawn(48, 80, chuy), (904, 16)); o.alpha_composite(drawn(34, 34, bao), (476, 96)); o.save(F, optimize=True)
