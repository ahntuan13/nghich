# heavy beasts on the wolf's legs: Hắc nguyệt hùng (a moon bear) and Thiết bối trư (a boar). Deeper trunk, short thick legs, own heads.
import numpy as np
from scipy import ndimage as nd
from base import frames
from recolor import recolor, hexc, lum
from parts import region, TAIL, HEAD
from shade import tone, paint, tube, over, strip_rim, outline_all, fur_tex, poly, mask_of
from warp import body_warp, thicken
PX = 12
def biggest(a):
    lab, n = nd.label(a[..., 3] > 0)
    if n > 1: sz = nd.sum(np.ones(lab.shape), lab, range(1, n + 1)); a[(lab > 0) & (lab != 1 + int(np.argmax(sz))), 3] = 0
    return a
def trunk(f, back=None, P=None):
    a = strip_rim(f); a[region(TAIL) | region(HEAD), 3] = 0; a = biggest(a)
    if back is None: return a
    yy, xx = np.indices((80, 160)); bc = np.interp(xx, *back)
    a[(yy < bc) & (xx > 38) & (xx < 106), 3] = 0
    gap = (yy >= bc) & (yy < 32) & (xx > 40) & (xx < 106) & (a[..., 3] == 0)
    a[gap, 3] = 255; m = a[..., 3] > 0
    if P is not None: a = recolor(a, P['body']); paint(a, gap, tone(m, P['tex'], bulge=8, base=.5, tk=.25), P['main']); return a
    return a
def pad(a, PY, WW, WH):
    o = np.zeros((WH, WW, 4), np.uint8); o[PY:PY + 80, PX:PX + 160] = a; return o
def bear_head(P, w, h, dx, dy):
    S = lambda pts: [(x + dx, y + dy) for x, y in pts]; img = np.zeros((h, w, 4), np.uint8); yy, xx = np.indices((h, w)); X, Y = xx - dx, yy - dy
    head = poly(w, h, S([(94, 50), (94, 12), (103, 8), (111, 12), (118, 13), (126, 15), (132, 19), (138, 23), (143, 26), (144, 30), (141, 34), (134, 36), (126, 38), (118, 41), (110, 47), (103, 51)]))
    e1 = poly(w, h, S([(109, 16), (109, 9), (113, 6), (118, 8), (118, 14)])); e2 = poly(w, h, S([(117, 14), (118, 8), (122, 5), (127, 8), (126, 14)]))
    paint(img, e1, tone(e1, None, bulge=2, base=.36), P['main'])
    idx = tone(head, P['tex'], bulge=10, base=.5, tk=.18); paint(img, head, idx, P['main'])
    paint(img, e2, tone(e2, None, bulge=2, base=.48), P['main'])
    img[(e2) & (((X - 122) ** 2 + (Y - 10) ** 2) < 5), :3] = hexc(P['main'][3])
    snout = head & ((X - 137) ** 2 / 7.5 ** 2 + (Y - 30) ** 2 / 5.5 ** 2 <= 1)
    paint(img, snout, np.maximum(idx, 2), P['snout'])
    img[25 + dy:29 + dy, 141 + dx:145 + dx, :3] = hexc('#0a0608'); img[25 + dy, 142 + dx:144 + dx, :3] = hexc('#5a5058')
    img[33 + dy, 130 + dx:141 + dx, :3] = hexc('#1a0e0e')
    img[20 + dy:23 + dy, 125 + dx:128 + dx, :3] = hexc('#0a0608'); img[21 + dy, 126 + dx, :3] = hexc(P['eye'])
    # the crescent on the chest
    v = mask_of(w, h, lambda d: d.polygon(S([(98, 34), (103, 38), (108, 42), (113, 38), (116, 33), (114, 40), (108, 46), (102, 42)]), fill=255))
    paint(img, v & head, np.maximum(idx, 4), P['moon'])
    return img
def boar_head(P, w, h, dx, dy):
    S = lambda pts: [(x + dx, y + dy) for x, y in pts]; img = np.zeros((h, w, 4), np.uint8); yy, xx = np.indices((h, w)); X, Y = xx - dx, yy - dy
    head = poly(w, h, S([(98, 48), (98, 14), (106, 11), (114, 14), (122, 18), (131, 22), (139, 25), (144, 27), (145, 33), (143, 37), (135, 38), (127, 39), (119, 42), (110, 47), (104, 50)]))
    ear = poly(w, h, S([(108, 15), (110, 9), (114, 3), (117, 9), (118, 16)]), curve=False)
    idx = tone(head, P['tex'], bulge=8, base=.5, tk=.2); paint(img, head, idx, P['main'])
    paint(img, ear, tone(ear, None, bulge=2, base=.5), P['main']); img[ear & (Y > 7) & (Y < 13) & (X > 112) & (X < 116), :3] = hexc(P['snout'][3])
    disk = poly(w, h, S([(143, 27), (147, 28), (148, 33), (147, 37), (143, 37)]))
    paint(img, disk, tone(disk, None, bulge=2, base=.55), P['snout'])
    img[30 + dy:32 + dy, 146 + dx, :3] = hexc('#1a0e10'); img[34 + dy:36 + dy, 146 + dx, :3] = hexc('#1a0e10')
    img[37 + dy, 128 + dx:143 + dx, :3] = hexc('#140a0a')
    tusk = mask_of(w, h, lambda d: d.polygon(S([(131, 38), (136, 39), (140, 34), (142, 27), (139, 28), (137, 32), (134, 35)]), fill=255))
    paint(img, tusk, tone(tusk, None, bulge=1.5, base=.7), ['#060406', '#8a7c66', '#b8aa90', '#d8ceb8', '#efe8d8', '#fbf8ef', '#ffffff'])
    img[21 + dy:24 + dy, 124 + dx:127 + dx, :3] = hexc('#0a0608'); img[22 + dy, 125 + dx, :3] = hexc(P['eye'])
    return img
def boar_tail(fr, P, w, h, dx, dy):
    sw = [0, 1, 0, -1, 0, 1][fr]; m, u = tube(w, h, [(dx + 46, dy + 24), (dx + 41, dy + 27), (dx + 38 + sw, dy + 33), (dx + 37 + sw, dy + 38)], 1.6, 1.2)
    img = np.zeros((h, w, 4), np.uint8); paint(img, m, tone(m, None, bulge=1, base=.4), P['main'])
    tuft = mask_of(w, h, lambda d: d.polygon([(dx + 35 + sw, dy + 37), (dx + 40 + sw, dy + 37), (dx + 38 + sw, dy + 43), (dx + 36 + sw, dy + 42)], fill=255))
    img[tuft, :3] = hexc(P['main'][1]); img[tuft, 3] = 255; return img
def build(P):
    F = frames(); P = dict(P, tex=fur_tex(F[0])); WW, WH, PY = P['ww'], P['wh'], P['py']; out = []
    for i, f in enumerate(F):
        img = np.zeros((WH, WW, 4), np.uint8)
        if P.get('tail'): over(img, P['tail'](i, P, WW, WH, PX, PY))
        t = trunk(f, P.get('back'), P); over(img, pad(t if P.get('back') else recolor(t, P['body']), PY, WW, WH))
        over(img, P['head'](P, WW, WH, PX, PY))
        img = body_warp(img, WW, WH, sx=P['sx'], ts=P['ts'], ls=P['ls'], ly=PY + 50, cx=PX + 80, ground=PY + 79)
        legs = np.zeros((WH, WW), bool); legs[PY + 52:, :] = True; img = thicken(img, legs, P['thick'])
        if P.get('hoof'):
            op = img[..., 3] > 0; col_bot = np.where(op[::-1].any(0), WH - 1 - op[::-1].argmax(0), 0); yy = np.indices(op.shape)[0]
            hf = op & (yy >= col_bot[None, :] - 3) & (yy > PY + 70); img[hf, :3] = (img[hf, :3] * .35).astype(np.uint8)
        out.append(outline_all(img, rim=P.get('rim', '#f2dcdf')))
    return out
BEAR = dict(body=['#060406', '#0c0a0e', '#16131a', '#221e26', '#332e38', '#4c4652', '#6e6676'], main=['#060406', '#100d12', '#1c1820', '#2a252e', '#3c3642', '#57505e', '#7a7284'],
            snout=['#060406', '#3a2a1e', '#5a4230', '#7a5c44', '#9a7a5c', '#b89a7a', '#d6bc9c'], moon=['#060406', '#8a8680', '#aeaaa2', '#cecac2', '#e6e2da', '#f4f2ec', '#ffffff'],
            eye='#ffb020', head=bear_head, back=([38, 44, 60, 78, 90, 98, 106], [26, 20, 15, 11, 10, 11, 13]), sx=1.04, ts=1.34, ls=.66, thick=3, ww=186, wh=100, py=16)
BOAR = dict(body=['#060406', '#161210', '#241e1a', '#383028', '#524638', '#72664f', '#9a8e76'], main=['#060406', '#1c1612', '#2c241e', '#40362c', '#5a4c3c', '#7a6a54', '#a09078'],
            snout=['#060406', '#5a3c3c', '#7a5250', '#9a6c66', '#b8887e', '#d4a69a', '#ecc6b8'], eye='#ff4020', head=boar_head, tail=boar_tail,
            sx=.96, ts=1.22, ls=.62, thick=1, hoof=1, ww=186, wh=96, py=12)
