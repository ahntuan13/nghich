# Bào Hào (after the Sơn Hải Kinh beast: a goat's body, a man's face, eyes under its forelegs, a tiger's teeth), drawn on the
# wolf like the bear: a hulking ash-grey goat with a shaggy fringe, black ram's horns curled round a pale, grinning human face,
# and two amber eyes glaring from its flanks. Our own design; no part copied from any picture.
import numpy as np
from heavy import build as hbuild, PX
from recolor import hexc
from shade import tone, paint, tube, poly, mask_of
ASH = ['#0a0808', '#2a2622', '#4a443c', '#6a6258', '#8e867a', '#b2aa9c', '#d4ccbe']
DARK = ['#060406', '#16120f', '#26201b', '#383028', '#4c4236', '#625646', '#7a6c58']
SKIN = ['#140e0e', '#5a4c4a', '#8a7a76', '#b0a29c', '#cec2ba', '#e4dad2', '#f4eee8']
HORN = ['#030203', '#0e0c0c', '#1c1a1a', '#2c2a28', '#403c38', '#5c5650', '#7e766c']
def head(P, w, h, dx, dy):
    S = lambda pts: [(x + dx, y + dy) for x, y in pts]; img = np.zeros((h, w, 4), np.uint8); yy, xx = np.indices((h, w)); X, Y = xx - dx, yy - dy
    # a mane of long dark hair from the crown down over the neck
    mane = poly(w, h, S([(96, 44), (94, 22), (100, 8), (112, 4), (124, 6), (134, 12), (140, 22), (140, 34), (134, 42), (122, 48), (106, 50)]))
    paint(img, mane, tone(mane, P['tex'], bulge=9, base=.62, tk=.3), ASH)
    # ram's horns: a thick ridged spiral from the crown, back and round under the ear (lighter ridges so the curl reads)
    t = np.linspace(0, 1.7 * np.pi, 52); cx, cy = 112, 22
    pts = [(cx + dx + (13 - 5 * s / np.pi) * np.cos(np.pi * .55 + s), cy + dy - (13 - 5 * s / np.pi) * np.sin(np.pi * .55 + s)) for s in t]
    m, u = tube(w, h, pts, 5, 1.6); hi = tone(m, None, bulge=3, base=.36, k=.6); hi = np.where((np.floor(u * 26) % 2 == 0) & m, np.minimum(hi + 2, 6), hi)
    paint(img, m, hi, HORN)
    # the face: a small pale oval turned three-quarters toward us, under the horns
    face = poly(w, h, S([(123, 14), (130, 12), (136, 15), (139, 21), (139, 29), (136, 35), (130, 38), (124, 36), (121, 30), (120, 21)]))
    fi = tone(face, None, bulge=5, base=.6, k=.55); paint(img, face, fi, SKIN)
    for ex, ey in ((126, 21), (134, 21)):   # sunken sockets with a bright pinprick
        img[ey + dy, ex - 1 + dx:ex + 2 + dx, :3] = hexc('#4a3a36'); img[ey + dy, ex + dx, :3] = hexc('#ffe060')
    img[19 + dy, 124 + dx:128 + dx, :3] = hexc('#2a201e'); img[19 + dy, 132 + dx:137 + dx, :3] = hexc('#2a201e')   # brows drawn down
    img[22 + dy:27 + dy, 131 + dx, :3] = hexc(SKIN[2]); img[27 + dy, 130 + dx:133 + dx, :3] = hexc(SKIN[1])        # the nose
    mouth = poly(w, h, S([(125, 30), (136, 30), (134, 34), (127, 34)]), curve=False)
    img[mouth, :3] = hexc('#3a0a0c')
    for fx in (126, 134): img[30 + dy:33 + dy, fx + dx, :3] = hexc('#f4f0e4')   # the tiger's fangs
    img[30 + dy, 128 + dx:133 + dx, :3] = hexc('#e8e0d0')
    # a beard of grey hair under the chin
    beard = poly(w, h, S([(124, 36), (131, 38), (136, 35), (134, 46), (128, 52), (124, 46)]))
    paint(img, beard, tone(beard, P['tex'], bulge=3, base=.55, tk=.3), ASH)
    return img
def flank_eyes(a, i):
    """the eyes under its forelegs, low on the flank, slit pupils, they blink out of step"""
    h, w = a.shape[:2]; yy, xx = np.indices((h, w))
    for ex, ey in ((106, 64),):
        if i in (2,): continue
        e = ((xx - ex) ** 2 / 5.5 ** 2 + (yy - ey) ** 2 / 3.2 ** 2) <= 1; e &= a[..., 3] > 0
        a[e, :3] = hexc('#e8a020'); a[e & (((xx - ex) ** 2 / 3.2 ** 2 + (yy - ey) ** 2 / 2 ** 2) <= 1), :3] = hexc('#ffd860')
        a[e & (np.abs(xx - ex) < 1), :3] = hexc('#1a0806'); a[e & (yy < ey - 2), :3] = hexc('#2a201a')
    return a
def build():
    P = dict(body=ASH, main=ASH, head=head, hoof=1, back=([38, 44, 60, 78, 90, 98, 106], [24, 18, 13, 10, 9, 10, 12]),
             sx=1.04, ts=1.36, ls=.7, thick=3, ww=190, wh=104, py=18, rim='#e8e0d0')
    out = hbuild(P)
    return [flank_eyes(f, i) for i, f in enumerate(out)]
if __name__ == '__main__':
    from base import grid
    import numpy as np
    fr = build(); from PIL import Image
    Image.fromarray(np.concatenate(fr[:3], 1)).resize((fr[0].shape[1] * 9, fr[0].shape[0] * 3), Image.NEAREST).save('/tmp/baohao.png')
