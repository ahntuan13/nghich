# Hắc A Cẩu: the pack's wolf as a black hell-hound: horns, a bell collar, a tail of fire, eyes that burn
import numpy as np
from scipy import ndimage as nd
from base import frames
from recolor import recolor, hexc, lum
from parts import region, TAIL, HEAD
from shade import mask_of, tone, paint, tube, over, strip_rim, outline_all, poly
PX, PY, WW, WH = 14, 8, 190, 92
COAT = ['#030203', '#0c0809', '#140e10', '#1e1517', '#2a1d1f', '#3e2a2a', '#5e3c34']
WARM = ['#2a1210', '#6a2416', '#b04a24', '#f08a40']
def pad(a): o = np.zeros((WH, WW, 4), np.uint8); o[PY:PY + 80, PX:PX + 160] = a; return o
def horns(img):
    for pts, base in (([(117, 9), (113, 1), (108, -4), (104, -5), (109, 1), (113, 9)], .38), ([(125, 7), (124, -1), (121, -7), (117, -9), (121, -2), (121, 7)], .55)):
        m = mask_of(WW, WH, lambda d: d.polygon([(x + PX, y + PY) for x, y in pts], fill=255))
        paint(img, m, tone(m, None, bulge=2, base=base, k=.6), ['#030203', '#1a1012', '#2e1c1c', '#4a2c26', '#6a3e30', '#8e5640', '#b47a5a'])
    return img
def collar(img):
    """a dark red band round the neck with five gold bells hanging from it"""
    band = mask_of(WW, WH, lambda d: d.line([(PX + 100, PY + 24), (PX + 106, PY + 34), (PX + 113, PY + 40), (PX + 122, PY + 38)], fill=255, width=4))
    paint(img, band, tone(band, None, bulge=1.5, base=.5), ['#030203', '#2a0608', '#4a0c0e', '#6e1414', '#901e1a', '#b02a20', '#d04030'])
    for bx, by in ((100, 29), (104, 36), (110, 41), (117, 42), (123, 40)):
        m = mask_of(WW, WH, lambda d: d.ellipse([PX + bx - 3, PY + by - 1, PX + bx + 3, PY + by + 5], fill=255))
        paint(img, m, tone(m, None, bulge=2, base=.62, k=.7), ['#030203', '#5a3a08', '#8a5c10', '#b8841c', '#e0aa30', '#f6d060', '#fff0b0'])
        img[PY + by + 3, PX + bx - 1:PX + bx + 2, :3] = hexc('#2a1804')  # the bell's mouth
    return img
def flame_tail(fr):
    """the tail drawn as fire: a bright core, an orange body, a red lick, flickering frame to frame"""
    img = np.zeros((WH, WW, 4), np.uint8); fl = [0, 2, -1, 1, -2, 2][fr]
    base = [(PX + 46, PY + 20), (PX + 34, PY + 16), (PX + 24, PY + 18), (PX + 16 + fl, PY + 26), (PX + 14 + fl, PY + 36), (PX + 20, PY + 44)]
    for col, r0, r1, dx in (('#a8180c', 7.5, 3.5, 0), ('#f04a14', 5.8, 2.6, 1), ('#ff9a2a', 4, 1.6, 1), ('#ffe27a', 2.2, .8, 2)):
        m, u = tube(WW, WH, [(x + dx, y) for x, y in base], r0, r1); img[m, :3] = hexc(col); img[m, 3] = 255
    rng = np.random.default_rng(fr)
    for k in range(6):  # tongues licking off the top
        x = PX + 20 + k * 5 + rng.integers(-1, 2); y = PY + 16 + rng.integers(-1, 3) + (k > 3) * 4; h = 5 + rng.integers(0, 5)
        m = mask_of(WW, WH, lambda d: d.polygon([(x - 2, y + 2), (x + rng.integers(-2, 3), y - h), (x + 2, y + 2)], fill=255)); img[m, :3] = hexc('#f04a14' if k % 2 else '#ff9a2a'); img[m, 3] = 255
    return img
def eyes(a):
    r = a[..., :3].astype(int); e = (r[..., 0] > 140) & (r[..., 1] < 60) & (a[..., 3] > 0); e[24:] = False  # the eye, not the mouth below it
    big = nd.binary_dilation(e, np.ones((3, 3), bool)) & (a[..., 3] > 0); a[big, :3] = hexc('#ff2a10'); a[e, :3] = hexc('#fff070'); return a
def build():
    out = []
    for i, f in enumerate(frames()):
        a = strip_rim(f); a[region(TAIL), 3] = 0
        a = eyes(recolor(a, COAT, WARM))
        img = flame_tail(i); over(img, pad(a)); horns(img); collar(img)
        out.append(outline_all(img, rim='#ff5a2a'))
    return out
