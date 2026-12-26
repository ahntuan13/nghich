# the wolf family by repainting alone: Sói gió, Hàn sương lang, Huyết lang, Ngân Mao Hống; Tam đầu khuyển with two more heads and fire
import numpy as np
from base import frames
from recolor import recolor, hexc, lum
from parts import region, HEAD, MANE
from shade import mask_of, over, strip_rim, outline_all
GREY = (['#08090c', '#2e3440', '#454e5e', '#6a7586', '#9aa6b6', '#c4ccd8', '#eef2f6'], ['#6a6e7a', '#a8b0bc', '#d8dee6', '#f4f6fa'])
FROST = (['#0c1622', '#4a6680', '#7a9ab4', '#a8c6dc', '#d0e6f4', '#eaf6fc', '#ffffff'], ['#7a9ab4', '#b8d4e8', '#e4f2fa', '#ffffff'])
BLOOD = (['#060102', '#26070b', '#3a0b10', '#5a1218', '#84221f', '#b0453a', '#e08868'], ['#4a1818', '#8a3c34', '#c87a64', '#f0c0a8'])
VIOLET = (['#060406', '#140a20', '#20122e', '#301c44', '#46285e', '#62387e', '#8a58a8'], ['#46285e', '#7a5a9a', '#b8a0d0', '#eadcf6'])
SILVER = ['#0c0e14', '#5a6070', '#8a92a2', '#b4bcc8', '#d8dee6', '#eef2f6', '#ffffff']
EMBER = (['#060406', '#140806', '#22100c', '#341812', '#4a2016', '#7a2e18', '#c8501e'], ['#4a2016', '#9a4020', '#e08040', '#ffd090'])
def eyes(a, col):
    r = a[..., :3].astype(int); e = (r[..., 0] > 140) & (r[..., 1] < 60) & (a[..., 3] > 0); a[e, :3] = hexc(col); return a
def plain(ramp, eye=None):
    out = []
    for f in frames():
        a = recolor(f, *ramp)
        if eye: eyes(a, eye)
        out.append(a)
    return out
def nganmao():
    out = []; yy, xx = np.indices((80, 160)); rag = 3 * np.sin(xx * .9) + 2 * np.sin(xx * 2.3 + 1) + ((xx * 7 + yy * 3) % 5 > 2)
    mane = (yy < np.vectorize(MANE)(xx) + 6 + rag) & (xx > 64 + rag) & (xx < 118) | ((xx < 24 + rag) & (yy > 40))
    for f in frames():
        a = recolor(f, *VIOLET); a = recolor(a, SILVER, None, mane & (a[..., 3] > 0)); eyes(a, '#ff60e0'); out.append(a)
    return out
def flames(img, fr, dx, dy):
    rng = np.random.default_rng(7 + fr)
    for k, x in enumerate(range(62, 112, 7)):
        y = MANE(x) + 3; hgt = 7 + rng.integers(0, 6) + (k % 3); w = 3 + (k % 2)
        sway = [0, 1, -1, 1, 0, -1][fr] + (k % 2)
        for col, s in (('#e03010', 1.0), ('#ff8a20', .7), ('#ffd84a', .4)):
            m = mask_of(img.shape[1], img.shape[0], lambda d: d.polygon([(dx + x - w * s, dy + y), (dx + x + sway * s, dy + y - hgt * s), (dx + x + w * s, dy + y), (dx + x, dy + y + 2)], fill=255))
            img[m, :3] = hexc(col); img[m, 3] = 255
    return img
def tamkhuyen():
    PAD = 12; out = []; F = frames(); hd = region(HEAD); yy, xx = np.indices((80, 160)); skull = hd & (xx > 106) & (yy < 40)
    for i, f in enumerate(F):
        a = recolor(strip_rim(f), *EMBER); eyes(a, '#ffb020')
        img = np.zeros((80 + PAD, 160 + 4, 4), np.uint8)
        back = a.copy(); back[~skull, 3] = 0; back[..., :3] = (back[..., :3] * .72).astype(np.uint8)
        over(img, back, -15, PAD - 11)                     # the far head, higher and behind
        over(img, a, 0, PAD)
        flames(img, i, 0, PAD)
        front = a.copy(); front[~skull, 3] = 0
        over(img, front, -5, PAD + 8)                     # the near head, lower, in front of the chest
        out.append(img)
    return out
