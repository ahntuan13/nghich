# Tương Liễu (after the Sơn Hải Kinh serpent of nine heads with human faces): a coiled jade serpent, nine necks fanned up from
# the coil, each ending in a pale woman's face framed by long black hair. Our own drawing; the necks sway out of step.
import numpy as np
from recolor import hexc
from shade import tone, paint, tube, mask_of, outline_all
W, H = 170, 132
SC = ['#020403', '#06120e', '#0c2219', '#163426', '#224a34', '#326446', '#4e8a5e']
BEL = ['#1a1406', '#5a4a1a', '#8a7230', '#b49a4a', '#d8c070', '#ece0a0', '#fff8d0']
SKIN = ['#100c10', '#5a5a6a', '#8a8c9c', '#aeb0be', '#cccedc', '#e2e4ee', '#f4f4fa']
HAIR = ['#020203', '#08080c', '#121218', '#1c1c24', '#2a2a34', '#3c3c48', '#54546a']
def coil(img, fr):
    """two loops of body piled on the ground and the thick trunk rising out of them, belly scales on the near side"""
    yy, xx = np.indices((H, W))
    def ring(cx, cy, rx, ry, r, a0=0, a1=2 * np.pi):
        t = np.linspace(a0, a1, 80); m, u = tube(W, H, [(cx + rx * np.cos(s), cy + ry * np.sin(s)) for s in t], r, r)
        paint(img, m, tone(m, None, bulge=6, base=.5), SC)
        band = m & (yy > cy + ry * .3) & (np.abs(np.sin(xx * .7)) < .4); img[band, :3] = (img[band, :3] * .55 + np.array(hexc(BEL[3])) * .45).astype(np.uint8)
    m, u = tube(W, H, [(6, 124 + (fr % 3 == 1)), (20, 123), (40, 120)], 2.5, 6); paint(img, m, tone(m, None, bulge=4, base=.48), SC)   # the tail
    ring(84, 114, 42, 9, 8); ring(86, 104, 32, 7, 8)
    m, u = tube(W, H, [(84, 106), (85, 92), (88, 80), (88, 72)], 13, 10); paint(img, m, tone(m, None, bulge=8, base=.5), SC)
    belly = m & (np.abs(xx - 90) < 5); img[belly, :3] = (img[belly, :3] * .5 + np.array(hexc(BEL[4])) * .5).astype(np.uint8)
    for y in range(76, 106, 4): row = belly[y]; img[y, row, :3] = hexc(BEL[2])
    return img
def head(img, x, y, k, fr, big=False):
    r = 1.25 if big else 1
    hair = mask_of(W, H, lambda d: d.ellipse([x - 6 * r, y - 7 * r, x + 6 * r, y + 6 * r], fill=255))
    sway = [0, 1, 0, -1, 0, 1][(fr + k) % 6]
    hang = mask_of(W, H, lambda d: d.polygon([(x - 6 * r, y), (x + 6 * r, y), (x + 5 * r + sway, y + 11 * r), (x + 1, y + 8 * r), (x - 2, y + 12 * r), (x - 6 * r + sway, y + 10 * r)], fill=255))
    paint(img, hair | hang, tone(hair | hang, None, bulge=3, base=.45), HAIR)
    face = mask_of(W, H, lambda d: d.ellipse([x - 3.6 * r, y - 3.6 * r, x + 3.6 * r, y + 5 * r], fill=255))
    paint(img, face, tone(face, None, bulge=2.5, base=.62), SKIN)
    xi, yi = int(round(x)), int(round(y))
    img[yi, xi - 2:xi - 0, :3] = hexc('#14141c'); img[yi, xi + 1:xi + 3, :3] = hexc('#14141c')     # dark, narrow eyes
    if k % 3 == 0: img[yi, xi - 2, :3] = hexc('#e83a2a'); img[yi, xi + 2, :3] = hexc('#e83a2a')     # some glare red
    if k % 2: img[yi + 3, xi - 1:xi + 2, :3] = hexc('#7a1a22')                                     # a thin red mouth
    else: img[yi + 3:yi + 5, xi - 1:xi + 2, :3] = hexc('#3a0a10'); img[yi + 3, xi - 1, :3] = hexc('#f0f0f0'); img[yi + 3, xi + 1, :3] = hexc('#f0f0f0')  # open, two fangs
    img[yi - 4 * (r > 1) - 3, xi - 3:xi + 4, :3] = img[yi - 4 * (r > 1) - 3, xi - 3:xi + 4, :3]
    if big: img[yi - 3, xi, :3] = hexc('#e0302a'); img[yi - 4, xi, :3] = hexc('#e0302a')           # the eldest: a red mark on the brow
    return img
def build():
    out = []
    for fr in range(6):
        img = np.zeros((H, W, 4), np.uint8); coil(img, fr)
        base = (88, 76); order = [0, 8, 1, 7, 2, 6, 3, 5, 4]                 # outer necks first, the middle one in front
        for k in order:
            a = np.pi * (.97 - k * .1175); L = 36 + 12 * (1 - abs(k - 4) / 4) + (k % 2) * 6
            sw = np.sin(fr / 6 * 2 * np.pi * (1 if fr < 3 else 2) + k * .9) * 2.5
            hx, hy = base[0] + np.cos(a) * L * 1.15 + sw, base[1] - np.sin(a) * L * .9 - 10
            mx, my = (base[0] + hx) / 2 + np.cos(a) * 10 + sw * .5, (base[1] + hy) / 2 + 8
            pts = [(base[0] + (k - 4) * 1.6, base[1])] + [((1 - t) ** 2 * (base[0] + (k - 4) * 1.6) + 2 * (1 - t) * t * mx + t * t * hx, (1 - t) ** 2 * base[1] + 2 * (1 - t) * t * my + t * t * hy) for t in np.linspace(.05, 1, 20)]
            m, u = tube(W, H, pts, 4.6, 2.8); paint(img, m, tone(m, None, bulge=3, base=.5), SC)
            sp = m & (np.abs(np.sin(u * 40)) < .25); img[sp, :3] = (img[sp, :3] * .7).astype(np.uint8)   # scale bands
            head(img, hx, hy - 2, k, fr, big=(k == 4))
        out.append(outline_all(img, rim='#8ab09a'))
    return out
if __name__ == '__main__':
    from PIL import Image
    fr = build(); Image.fromarray(np.concatenate(fr[:3], 1)).resize((W * 9, H * 3), Image.NEAREST).save('/tmp/lieu.png')
