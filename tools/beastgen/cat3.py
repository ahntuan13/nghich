# big cats: the wolf's trunk and legs with a smooth back, a drawn cat head and tail, stripes; then stretched heavier
import numpy as np
from scipy import ndimage as nd
from base import frames
from recolor import recolor, hexc, lum
from parts import region, TAIL, HEAD
from shade import tone, paint, tube, over, strip_rim, outline_all, fur_tex
from warp import body_warp, thicken
from cathead import cat_head
PX, PY = 12, 6           # the wolf's frame inside our padded working frame
WW, WH = 184, 88         # working frame
def back_curve(x): return np.interp(x, [40, 46, 60, 80, 96, 104], [24, 21, 19, 18, 16, 13])
def trunk(f):
    """the wolf without head, tail and mane, the back filled up to a smooth line"""
    a = strip_rim(f); a[region(TAIL) | region(HEAD), 3] = 0
    from heavy import biggest; a = biggest(a)
    yy, xx = np.indices((80, 160)); bc = back_curve(xx)
    a[(yy < bc) & (xx > 38), 3] = 0
    gap = (yy >= bc) & (yy < 30) & (xx > 42) & (xx < 104) & (a[..., 3] == 0)
    op = a[..., 3] > 0; _, (iy, ix) = nd.distance_transform_edt(~op, return_indices=True)
    a[gap] = a[iy[gap], ix[gap]]; return a
def pad(a):
    o = np.zeros((WH, WW, 4), np.uint8); o[PY:PY + a.shape[0], PX:PX + a.shape[1]] = a; return o
def tail(fr, P):
    sw = [0, 1, 2, 1, 0, -1][fr]; X, Y = PX, PY
    pts = [(X + 46, Y + 21), (X + 38, Y + 24), (X + 31, Y + 31), (X + 27, Y + 41), (X + 25 + sw * .5, Y + 51), (X + 23 + sw, Y + 58), (X + 18 + sw, Y + 62), (X + 12 + sw, Y + 61), (X + 9 + sw, Y + 57)]
    m, u = tube(WW, WH, pts, 5, 3.4); img = np.zeros((WH, WW, 4), np.uint8)
    paint(img, m, tone(m, P['tex'], bulge=3.5, base=.5), P['main'])
    if P.get('stripes', True): img[m & ((u * 8) % 1 < .3) & (u > .15), :3] = hexc(P['stripe']); img[m & (u > .9), :3] = hexc(P['stripe'])
    return img
def stripes(img, P, x0, x1):
    op = img[..., 3] > 0; yy, xx = np.indices(op.shape); dark = lum(img[..., :3].astype(float)) < 26
    top = np.where(op.any(0), op.argmax(0), 0); rel = yy - top[None, :]
    wob = 2.4 * np.sin(yy * .3 + xx * .13) + 1.4 * np.sin(xx * .9 + 1)
    band = ((xx + yy * .42 + wob) % 13) < (2.8 - np.clip(rel - 8, 0, 40) * .08)
    zone = op & ~dark & (xx > x0) & (xx < x1) & (rel < 28) & (rel > 0)
    img[zone & band, :3] = hexc(P['stripe']); return img
def build(P, sx=1.06, ts=1.12, ls=.88):
    F = frames(); P = dict(P, tex=fur_tex(F[0])); out = []
    for i, f in enumerate(F):
        img = tail(i, P)
        if P.get('wings'): img = P['wings'](img, i, True)
        body = pad(recolor(trunk(f), P['body']))
        if P.get('stripes', True): stripes(body, P, PX + 44, PX + 104)
        over(img, body)
        hd = cat_head(P, WW, WH, PX, PY); over(img, hd)
        if P.get('wings'): img = P['wings'](img, i, False)
        img = body_warp(img, WW, WH, sx=sx, ts=ts, ls=ls, ly=PY + 50, cx=PX + 80, ground=PY + 79)
        legs = np.zeros((WH, WW), bool); legs[PY + 54:, :] = True; img = thicken(img, legs, 1)
        out.append(outline_all(img, rim=P.get('rim', '#f2dcdf')))
    return out
