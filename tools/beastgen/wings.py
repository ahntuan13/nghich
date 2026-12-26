# bat wings for the winged panther: a far wing behind the body, a near one in front, flapping with the stride
import numpy as np
from recolor import hexc
from shade import mask_of, tone, paint, smooth
LOCAL = [(0, 0), (-16, -18), (-34, -27), (-31, -18), (-37, -12), (-31, -7), (-31, 1), (-21, -2), (-12, 5)]
BONES = [((0, 0), (-16, -18)), ((-16, -18), (-34, -27)), ((-16, -18), (-37, -12)), ((-16, -18), (-31, 1))]
ANG = [8, 14, 8, -22, 6, 34]  # degrees, per frame: idle sways, the stride beats
def rot(pts, a, R, k=1.5):
    pts = [(x * k, y * k) for x, y in pts]; c, s = np.cos(np.radians(a)), np.sin(np.radians(a))
    return [(R[0] + x * c + y * s, R[1] - x * s + y * c) for x, y in pts]
def wing(img, fr, R, ramp, bone, far=False):
    a = ANG[fr] + (7 if far else 0); P = rot(LOCAL, a, R); h, w = img.shape[:2]
    m = mask_of(w, h, lambda d: d.polygon(P, fill=255))
    paint(img, m, tone(m, None, bulge=3, base=.38 if far else .5, k=.4), ramp)
    from PIL import Image, ImageDraw
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im)
    for p, q in BONES: d.line(rot([p, q], a, R), fill=255, width=2 if p == (0, 0) else 1)
    bm = np.array(im) > 0; img[bm, :3] = hexc(bone); img[bm, 3] = 255
    return img
