# a big cat's head and neck, side on, facing right, drawn on the wolf's 160×80 frame (eye where the wolf's eye is)
import numpy as np
from recolor import hexc, lum
from shade import poly, tone, paint, mask_of
HEADP = [(98, 46), (100, 15), (108, 9), (115, 5), (123, 4), (131, 6), (137, 10), (141, 15), (143, 20), (143, 24), (141, 28), (137, 31), (131, 34), (124, 35), (118, 38), (113, 44), (106, 49)]
def cat_head(P, w=160, h=80, dx=0, dy=0, jaw=0):
    S = lambda pts: [(x + dx, y + dy) for x, y in pts]
    img = np.zeros((h, w, 4), np.uint8)
    head = poly(w, h, S(HEADP))
    earB = poly(w, h, S([(110, 9), (111, 3), (115, 0), (119, 2), (120, 7)]))
    earF = poly(w, h, S([(119, 7), (121, 2), (125, 0), (129, 2), (130, 8)]))
    # the far ear, a shade darker, then the head, then the near ear
    paint(img, earB, tone(earB, None, bulge=2, base=.38), P['main'])
    idx = tone(head, P['tex'], bulge=9, base=.55, tk=.12); paint(img, head, idx, P['main'])
    paint(img, earF, tone(earF, None, bulge=2, base=.5), P['main'])
    yy, xx = np.indices((h, w)); X, Y = xx - dx, yy - dy
    cream = head & (((X - 136) ** 2 / 8 ** 2 + (Y - 27) ** 2 / 6 ** 2 <= 1) |      # muzzle
                    ((X - 119) ** 2 / 7 ** 2 + (Y - 30) ** 2 / 5.5 ** 2 <= 1) |      # cheek ruff
                    ((X - 126) ** 2 / 5 ** 2 + (Y - 35) ** 2 / 4 ** 2 <= 1) |        # chin
                    ((X - 112) ** 2 / 4 ** 2 + (Y - 40) ** 2 / 3.5 ** 2 <= 1) |        # throat
                    ((X - 130) ** 2 / 3 ** 2 + (Y - 13) ** 2 / 1.6 ** 2 <= 1))       # the pale spot over the eye
    paint(img, cream, np.maximum(idx, 3), P['cream'])
    st = hexc(P['stripe'])
    if P.get('stripes', True):
        for pts in ([] if P.get('king') else [[(120, 8), (121, 13), (122, 8)], [(125, 7), (126, 11), (127, 7)]]) + [[(116, 10), (118, 15), (117, 9)],     # forehead
                    [(112, 26), (121, 25), (113, 28)], [(111, 31), (120, 30), (112, 33)], [(104, 20), (110, 24), (105, 24)],  # cheeks, neck
                    [(100, 24), (106, 30), (101, 30)], [(132, 14), (137, 16), (133, 16)]]:
            m = mask_of(w, h, lambda d: d.polygon(S(pts), fill=255)) & head; img[m, :3] = st
    if P.get('king'):
        for y0 in (8, 10, 12): img[y0 + dy, 122 + dx:127 + dx, :3] = st
        img[8 + dy:13 + dy, 124 + dx, :3] = st
    # ear backs: dark rim, the near one with the tiger's pale spot
    for m in (earB, earF): img[m & (yy - dy < 4 + (xx - dx > 120)), :3] = hexc(P['main'][1])
    img[3 + dy:5 + dy, 123 + dx:126 + dx, :3] = hexc(P['cream'][5])
    # nose, mouth, fang, eye
    img[18 + dy:22 + dy, 141 + dx:144 + dx, :3] = hexc(P.get('nose', '#4a2026')); img[18 + dy, 141 + dx:143 + dx, :3] = hexc('#b07078')
    img[22 + dy:28 + dy, 142 + dx, :3] = hexc(P['main'][1])
    img[29 + dy + jaw, 128 + dx:142 + dx, :3] = hexc('#1a0a0a')
    img[30 + dy + jaw:33 + dy + jaw, 137 + dx:139 + dx, :3] = hexc('#f6f0e6')
    ex, ey = 125 + dx, 16 + dy
    img[ey - 1, ex:ex + 6, :3] = hexc('#120806'); img[ey:ey + 3, ex - 1:ex + 6, :3] = hexc('#120806')
    img[ey, ex + 1:ex + 5, :3] = hexc(P['eye']); img[ey + 1, ex:ex + 5, :3] = hexc(P['eye']); img[ey:ey + 2, ex + 3, :3] = hexc('#000000'); img[ey, ex + 1, :3] = hexc('#fff4c0')
    return img
