# big cats from the wolf by reshaping: heavier trunk, thicker shorter legs, a short-faced round head, a long tail, stripes
import numpy as np
from scipy import ndimage as nd
from base import frames
from recolor import recolor, hexc, lum
from parts import region, TAIL, HEAD, MANE
from shade import mask_of, tone, paint, tube, over, strip_rim, outline_all, fur_tex
from warp import remap, body_warp, thicken
W, H, OX = 176, 84, 8
def cat_head(f):
    """the wolf's head with the muzzle pushed in, the mane and ears trimmed to a round skull"""
    a = strip_rim(f).copy(); hm = region(HEAD); a[~hm, 3] = 0
    yy, xx = np.indices((80, 160)).astype(float)
    fx = np.where(xx > 127, 127 + (xx - 127) * 1.9, xx); fy = yy.copy()
    b = remap(a, fx, fy)
    skull = (xx - 121) ** 2 / 15.5 ** 2 + (yy - 20) ** 2 / 15 ** 2 <= 1
    keep = skull | (yy > 20)
    b[~keep, 3] = 0
    return b
def ears(P):
    img = np.zeros((80, 160, 4), np.uint8)
    for poly in ([(109, 11), (111, 2), (119, 7)], [(121, 7), (127, 1), (131, 10)]):
        m = mask_of(160, 80, lambda d: d.polygon(poly, fill=255)); paint(img, m, tone(m, None, bulge=2, base=.55), P['main'])
    img[6:9, 112:115, :3] = hexc(P['cream'][3]); img[5:8, 125:128, :3] = hexc(P['cream'][3])
    return img
def face(img, P, X):
    """pale muzzle and cheeks, nose, mouth line, fang, eye — on the W×H canvas"""
    yy, xx = np.indices(img.shape[:2]); op = img[..., 3] > 0; dark = lum(img[..., :3].astype(float)) < 26
    muz = op & ~dark & (((xx - (X + 134)) ** 2 / 9 ** 2 + (yy - 26) ** 2 / 7 ** 2) <= 1) & (yy > 21)
    cheek = op & ~dark & (((xx - (X + 116)) ** 2 / 9 ** 2 + (yy - 30) ** 2 / 7 ** 2) <= 1)
    for m in (muz, cheek): img[m, :3] = (img[m, :3] * .3 + hexc(P['cream'][5]) * .7).astype(np.uint8)
    return img
def stripes(img, P, X, x0, x1, belly=True):
    op = img[..., 3] > 0; yy, xx = np.indices(op.shape); dark = lum(img[..., :3].astype(float)) < 26
    top = np.where(op.any(0), op.argmax(0), 0); rel = yy - top[None, :]
    wob = 2.4 * np.sin(yy * .3 + xx * .13) + 1.4 * np.sin(xx * .9 + 1)
    band = ((xx + yy * .42 + wob) % 12) < (3.2 - np.clip(rel - 10, 0, 40) * .1)
    zone = op & ~dark & (xx > X + x0) & (xx < X + x1) & (rel < 26)
    img[zone & band, :3] = hexc(P['stripe'])
    if belly:
        bel = op & ~dark & (rel > 23) & (rel < 34) & (xx > X + 52) & (xx < X + 112) & (yy < 58)
        img[bel, :3] = (img[bel, :3] * .4 + hexc(P['cream'][4]) * .6).astype(np.uint8)
    return img
def tail(fr, P, ringed=True):
    sw = [0, 1, 2, 1, 0, -1][fr]
    pts = [(OX + 40, 20), (OX + 28, 22), (OX + 18, 30), (OX + 13, 42), (OX + 14 + sw, 54), (OX + 20 + sw, 62), (OX + 28 + sw, 64)]
    m, u = tube(W, H, pts, 4.6, 3.2)
    img = np.zeros((H, W, 4), np.uint8); paint(img, m, tone(m, P['tex'], bulge=3.5, base=.52), P['main'])
    if ringed: img[m & ((u * 8) % 1 < .3) & (u > .15), :3] = hexc(P['stripe']); img[m & (u > .9), :3] = hexc(P['stripe'])
    return img
def build(P):
    F = frames(); P = dict(P, tex=fur_tex(F[0])); out = []
    for i, f in enumerate(F):
        a = strip_rim(f); yy, xx = np.indices((80, 160)); top = (yy < np.vectorize(MANE)(xx)) & (xx > 40)
        bod = a.copy(); bod[region(TAIL) | region(HEAD) | top, 3] = 0
        bod = recolor(bod, P['body'])
        bw = body_warp(bod, W, H, sx=1.08, ts=1.14, ls=.84, ly=50, cx=80, ox=OX)
        legs = np.zeros((H, W), bool); legs[56:, :] = True
        bw = thicken(bw, legs, 1)
        hd = recolor(cat_head(f), P['main7']); over(hd, ears(P))
        hw = body_warp(hd, W, H, sx=1., ts=1.14, ls=.84, ly=50, cx=80, ox=OX + 6)
        img = tail(i, P, P.get('stripes', True)); over(img, bw); over(img, hw)
        if P.get('stripes', True): stripes(img, P, OX, 30, 132)
        face(img, P, OX + 6)
        ex, ey = OX + 6 + 124, 17  # the eye: amber slit
        out.append(outline_all(img, rim=P.get('rim', '#f2dcdf')))
    return out
TIGER = dict(body=['#060406', '#2a1004', '#4c1c06', '#8e3c0e', '#c86a1a', '#ea9a40', '#fcd08a'], main7=['#060406', '#2a1004', '#4c1c06', '#8e3c0e', '#c86a1a', '#ea9a40', '#fcd08a'],
             main=['#060406', '#3a1606', '#6e2c0a', '#a84c12', '#d6761e', '#f0a24c', '#fcd290'],
             cream=['#060406', '#6a5a48', '#9a8a74', '#c4b8a2', '#e4dccb', '#f6f2e8', '#ffffff'], stripe='#160a06')
