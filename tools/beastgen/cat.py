# big cats (Bạch hổ, Hổ vương, Song dực báo) on the wolf's body and legs: a round cat head, a smooth back, a long tail, stripes
import numpy as np
from base import frames
from recolor import recolor, hexc, lum
from parts import region, TAIL, HEAD, MANE
from shade import mask_of, tone, paint, tube, over, strip_rim, outline_all, fur_tex
W, H = 170, 84  # a little wider than the wolf's frame: the tail swings out behind
OX = 6          # where the wolf's frame sits in ours
def body_cut(f):
    a = strip_rim(f); yy, xx = np.indices((80, 160)); top = (yy < np.vectorize(MANE)(xx)) & (xx > 40)
    a[region(TAIL) | region(HEAD) | top, 3] = 0; return a
def head(fr, P, eye, stripes=True, mouth_open=0):
    """the head, neck and chest, drawn into a W×H RGBA"""
    img = np.zeros((H, W, 4), np.uint8); X = OX
    neck = mask_of(W, H, lambda d: d.polygon([(X + 92, 16), (X + 110, 9), (X + 124, 12), (X + 128, 30), (X + 120, 46), (X + 104, 50), (X + 94, 46)], fill=255))
    skull = mask_of(W, H, lambda d: d.ellipse([X + 108, 6, X + 134, 32], fill=255))
    earL = mask_of(W, H, lambda d: d.polygon([(X + 109, 12), (X + 111, 2), (X + 118, 6)], fill=255))
    earR = mask_of(W, H, lambda d: d.polygon([(X + 120, 7), (X + 126, 0), (X + 130, 9)], fill=255))
    muz = mask_of(W, H, lambda d: d.ellipse([X + 126, 16, X + 143, 31], fill=255))
    jaw = mask_of(W, H, lambda d: d.ellipse([X + 119, 25 + mouth_open, X + 139, 35 + mouth_open], fill=255))
    ruff = mask_of(W, H, lambda d: d.polygon([(X + 106, 18), (X + 104, 26), (X + 100, 30), (X + 105, 32), (X + 103, 38), (X + 110, 37), (X + 112, 43), (X + 118, 38), (X + 124, 40), (X + 121, 30)], fill=255))
    chest = mask_of(W, H, lambda d: d.ellipse([X + 104, 30, X + 124, 50], fill=255))
    allm = neck | skull | earL | earR | muz | jaw | ruff
    idx = tone(allm, P['tex'], bulge=8, base=.56)
    paint(img, allm, idx, P['main'])
    cream = (muz & (np.indices((H, W))[0] > 21 + 0)) | jaw | ruff | (chest & neck)
    paint(img, cream, np.maximum(idx, 3), P['cream'])
    yy, xx = np.indices((H, W))
    if stripes:  # forehead bars and cheek streaks
        s = skull & ~muz & ~cream
        fb = s & (yy < 16) & (((xx - X) + yy * .3) % 6 < 1.2) & (xx > X + 112)
        ck = (skull | ruff) & ~muz & (yy > 19) & (yy < 30) & (((yy * 1.4 - (xx - X) * .5) % 7) < 1.3) & (xx < X + 122)
        img[fb | ck, :3] = hexc(P['stripe'])
    inner = (earL | earR) & ~((nd_er(earL)) | nd_er(earR)) if False else None
    # ear insides
    for cx, cy in ((X + 113, 7), (X + 125, 5)): img[cy:cy + 2, cx:cx + 2, :3] = hexc(P['cream'][3])
    # nose, mouth, fang, eye
    img[19:22, X + 141:X + 144, :3] = hexc('#3a1a1e'); img[19, X + 141:X + 143, :3] = hexc('#a06068')
    img[28 + mouth_open, X + 128:X + 141, :3] = hexc('#1a0a0a')
    img[29 + mouth_open:32 + mouth_open, X + 136, :3] = hexc('#f6f0e6')
    ex, ey = X + 124, 15
    img[ey:ey + 3, ex:ex + 5, :3] = hexc('#140a06'); img[ey + 1, ex + 1:ex + 4, :3] = hexc(eye); img[ey + 1, ex + 2, :3] = hexc('#000000')
    return img
def tail(fr, P, ringed=True):
    sw = [0, 1, 0, -1, 0, 1][fr]
    pts = [(OX + 46, 22), (OX + 36, 26), (OX + 26, 34), (OX + 20, 46), (OX + 20 + sw, 58), (OX + 26 + sw * 2, 66), (OX + 33 + sw * 2, 66)]
    m, u = tube(W, H, pts, 4.2, 2.6)
    img = np.zeros((H, W, 4), np.uint8); idx = tone(m, P['tex'], bulge=3, base=.5); paint(img, m, idx, P['main'])
    if ringed: img[m & ((u * 9) % 1 < .32) & (u > .12), :3] = hexc(P['stripe']); img[m & (u > .9), :3] = hexc(P['stripe'])
    return img
def stripes_on(a, P, belly=True):
    """vertical tiger bars over the trunk and upper legs, a pale belly"""
    op = a[..., 3] > 0; yy, xx = np.indices(op.shape); dark = lum(a[..., :3].astype(float)) < 30
    col_top = np.where(op.any(0), op.argmax(0), 0)
    rel = yy - col_top[None, :]
    wob = 2.2 * np.sin(yy * .35 + xx * .11) + 1.3 * np.sin(xx * .7)
    band = ((xx + yy * .38 + wob) % 11) < (2.4 - np.clip(rel - 14, 0, 30) * .09)
    trunk = op & ~dark & (yy < 56) & (xx > OX + 40)
    a[trunk & band & (rel < 24), :3] = hexc(P['stripe'])
    if belly:
        bel = op & ~dark & (rel > 22) & (yy < 52) & (yy > 36)
        a[bel, :3] = (a[bel, :3] * .35 + hexc(P['cream'][4]) * .65).astype(np.uint8)
    return a
def build(P):
    out = []; F = frames(); tex = fur_tex(F[0]); P = dict(P, tex=tex)
    for i, f in enumerate(F):
        b = recolor(body_cut(f), P['body']); img = np.zeros((H, W, 4), np.uint8); over(img, b, OX, 0)
        img = stripes_on(img, P, P.get('belly', True)) if P.get('stripes', True) else img
        t = tail(i, P, P.get('stripes', True)); hd = head(i, P, P['eye'], P.get('stripes', True))
        if P.get('wings'): img = P['wings'](img, i, 'back')
        over(t, img); img = t  # body over the tail root
        over(img, hd)
        if P.get('wings'): img = P['wings'](img, i, 'front')
        out.append(outline_all(img, rim=P.get('rim', '#f2dcdf')))
    return out
TIGER = dict(body=['#060406', '#2a1004', '#4c1c06', '#8e3c0e', '#c86a1a', '#ea9a40', '#fcd08a'], main=['#060406', '#3a1606', '#6e2c0a', '#a84c12', '#d6761e', '#f0a24c', '#fcd290'],
             cream=['#060406', '#6a5a48', '#9a8a74', '#c4b8a2', '#e4dccb', '#f6f2e8', '#ffffff'], stripe='#160a06', eye='#ffc030')
BAIHU = dict(body=['#060406', '#262a34', '#3e4452', '#6a7282', '#9aa2b0', '#ccd2da', '#f4f6f8'], main=['#060406', '#363c4a', '#5a6272', '#8890a0', '#b6bcc8', '#dce0e6', '#f8fafc'],
             cream=['#060406', '#7a808c', '#a4aab4', '#c8ccd4', '#e4e7ec', '#f4f6f8', '#ffffff'], stripe='#0e0e14', eye='#7ad8ff')
