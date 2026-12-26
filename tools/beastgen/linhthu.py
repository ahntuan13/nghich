# Cây Linh Lực: a great spirit tree for the village, on a flagstone circle with a ring of glowing runes (Ahn's picture as the model)
# Two images at the game's pixel size: the plaza (ground, drawn under everything) and the tree (stands, fades when you walk behind it).
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from recolor import hexc
from shade import mask_of, tone, paint, outline_all
rng = np.random.default_rng(3)
def ell(w, h, cx, cy, rx, ry): yy, xx = np.indices((h, w)); return ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
STONE = ['#2a2c2e', '#55595c', '#6e7276', '#868a8d', '#9ea2a4', '#b6b9ba', '#cfd1d0']
MOSS = ['#1e3418', '#3a5a26', '#4e7430', '#66903a']
def plaza(RX=84, RY=54):
    W, H = RX * 2 + 40, RY * 2 + 30; cx, cy = W / 2, H / 2; img = np.zeros((H, W, 4), np.uint8); yy, xx = np.indices((H, W))
    e = ell(W, H, cx, cy, RX, RY)
    # flagstones: cells of a jittered grid, each its own grey, with dark joints
    disk = e <= 1
    pts = np.array([(x + rng.uniform(-3, 3), y + rng.uniform(-2, 2)) for y in range(0, H, 9) for x in range((y // 9) % 2 * 5, W, 10)])
    from scipy.spatial import cKDTree
    d, i = cKDTree(pts * [1, 1.45]).query(np.dstack([xx, yy * 1.45]).reshape(-1, 2), k=2); d = d.reshape(H, W, 2); i = i[..., 0] if False else i.reshape(H, W, 2)[..., 0]
    joint = (d[..., 1] - d[..., 0]) < 1.1
    shade = (rng.integers(2, 6, len(pts)))[i]; R = np.array([hexc(c) for c in STONE])
    img[disk, :3] = R[shade[disk]]; img[disk, 3] = 255; img[disk & joint, :3] = hexc(STONE[0])
    img[disk & ~joint & (xx + yy * 2) % 7 == 0, :3] = (img[disk & ~joint & (xx + yy * 2) % 7 == 0, :3] * .9).astype(np.uint8)
    # moss creeping in at the rim
    moss = disk & (e > .78) & (nd.gaussian_filter(rng.random((H, W)), 2) > .52); img[moss, :3] = np.array([hexc(c) for c in MOSS])[rng.integers(1, 4, moss.sum())]
    # the rune ring: pale stone band, a teal glow line each side, runes between
    for r0, r1, col in ((.62, .80, None),):
        band = (e > r0) & (e < r1); img[band, :3] = hexc('#a7b0b0'); img[band & joint, :3] = hexc('#6a7474')
    for rr, w_ in ((.62, .016), (.80, .018), (.40, .012)):
        line = np.abs(np.sqrt(e) - np.sqrt(rr)) < w_ * .75; img[line, :3] = hexc('#3ee8f0')
    ang = np.arctan2((yy - cy) / RY, (xx - cx) / RX); rad = np.sqrt(e)
    for k in range(28):  # rune marks round the band
        a0 = k / 28 * 2 * np.pi; m = (np.abs(((ang - a0 + np.pi) % (2 * np.pi)) - np.pi) < .05) & (rad > .82) & (rad < .875)
        m |= (np.abs(((ang - a0 - .06 + np.pi) % (2 * np.pi)) - np.pi) < .025) & (rad > .80) & (rad < .9) & (k % 3 == 0)
        img[m, :3] = hexc('#7ff6ff' if k % 2 else '#2ab8c8')
    # spokes from the middle, faint
    for k in range(12):
        a0 = k / 12 * 2 * np.pi; m = (np.abs(((ang - a0 + np.pi) % (2 * np.pi)) - np.pi) < .018) & (rad > .42) & (rad < .62); img[m, :3] = hexc('#2a9aa8')
    # four small rune circles on the rim, as in the picture
    for a0 in (np.pi / 2 * k + np.pi / 4 for k in range(4)):
        px, py = cx + np.cos(a0) * RX * .9, cy + np.sin(a0) * RY * .9; e2 = ell(W, H, px, py, 11, 7.5)
        img[e2 <= 1, :3] = hexc('#8f9a9a'); img[np.abs(np.sqrt(e2) - .85) < .12, :3] = hexc('#3ee8f0')
        for t in range(3):
            b = a0 + t * 2.094; m = (np.abs(((np.arctan2((yy - py) / 7.5, (xx - px) / 11) - b + np.pi) % (2 * np.pi)) - np.pi) < .22) & (e2 < .45); img[m, :3] = hexc('#3ee8f0')
    # roots spreading over the stones from the trunk
    rt = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(rt)
    for k in range(7):
        a0 = (k + .3) / 7 * 2 * np.pi + rng.uniform(-.2, .2); L = rng.uniform(.55, .95)
        pts_ = [(cx + np.cos(a0 + np.sin(t * 3) * .12) * RX * L * t, cy - 4 + np.sin(a0 + np.sin(t * 3) * .12) * RY * L * t) for t in np.linspace(.05, 1, 12)]
        for j in range(len(pts_) - 1): dr.line([pts_[j], pts_[j + 1]], fill=255, width=max(2, int(9 * (1 - j / 11) ** 1.5)))
    rm = np.array(rt) > 0; paint(img, rm, tone(rm, None, bulge=2, base=.5), ['#1a0e06', '#3a2212', '#55331c', '#6e4526', '#8a5a34', '#a87444', '#c48e58'])
    img[rm & ~nd.binary_erosion(rm), :3] = hexc('#1a0e06')
    # crystal clusters standing just off the circle's four corners
    for sx, sy in ((cx - RX * .74, cy - RY * .5), (cx + RX * .74, cy - RY * .5), (cx - RX * .74, cy + RY * .58), (cx + RX * .74, cy + RY * .58)):   # on the flagstones, off the paths (Ahn 26/12)
        crystals(img, int(sx), int(sy))
    return img
def crystals(img, x, y):
    for dx, h, w in ((-5, 9, 3), (0, 14, 4), (5, 10, 3), (-2, 6, 2), (3, 7, 2)):
        m = mask_of(img.shape[1], img.shape[0], lambda d: d.polygon([(x + dx - w, y), (x + dx - w, y - h + w), (x + dx, y - h), (x + dx + w, y - h + w), (x + dx + w, y)], fill=255))
        paint(img, m, tone(m, None, bulge=1.5, base=.6, k=.8), ['#0a3a44', '#1a6a7a', '#2a94a8', '#46bcd0', '#7adcec', '#b4f2fa', '#ffffff'])
    soil = ell(img.shape[1], img.shape[0], x, y, 9, 3) <= 1; img[soil & (img[..., 3] == 0), :3] = hexc('#5a3e26'); img[soil, 3] = 255
LEAF = ['#0c2a10', '#1a4a1a', '#24661f', '#2e8226', '#3e9e30', '#5aba40', '#8ad65e']
BARK = ['#140a04', '#2e1a0c', '#4a2c16', '#643c20', '#80502c', '#9c683a', '#b8824e']
def tree():
    W, H = 264, 214; img = np.zeros((H, W, 4), np.uint8); cx = W // 2
    # trunk: broad flaring foot, splitting into three limbs
    tr = Image.new('L', (W, H), 0); d = ImageDraw.Draw(tr)
    d.polygon([(cx - 36, H - 3), (cx - 22, H - 12), (cx - 16, H - 40), (cx - 15, H - 66), (cx - 22, H - 100), (cx - 6, H - 88), (cx + 6, H - 104), (cx + 12, H - 86), (cx + 24, H - 100), (cx + 16, H - 64), (cx + 17, H - 38), (cx + 22, H - 12), (cx + 38, H - 3)], fill=255)
    for p, q, wd in (((cx - 8, H - 84), (cx - 40, H - 128), 8), ((cx + 4, H - 92), (cx + 6, H - 140), 8), ((cx + 12, H - 86), (cx + 44, H - 124), 7), ((cx - 30, H - 116), (cx - 58, H - 126), 4), ((cx + 36, H - 116), (cx + 62, H - 120), 4)):
        d.line([p, q], fill=255, width=wd)
    tm = np.array(tr) > 0; yy, xx = np.indices((H, W))
    idx = tone(tm, None, bulge=6, base=.48, k=.7); paint(img, tm, idx, BARK)
    bark = tm & (((xx * 3 + yy // 3) % 7) == 0); img[bark, :3] = hexc(BARK[1])  # furrows
    # the glowing crystal set in the trunk, with light running up and down the bark from it
    cr = mask_of(W, H, lambda q: q.polygon([(cx, H - 58), (cx + 5, H - 50), (cx, H - 40), (cx - 5, H - 50)], fill=255))
    paint(img, cr, tone(cr, None, bulge=2, base=.7, k=.8), ['#0a3a44', '#1a7a8a', '#2aa4b8', '#56d0e2', '#9aeef8', '#d8fcff', '#ffffff'])
    for sx in (-1, 1):
        for t in range(16): img[H - 60 - t, cx + sx * (2 + int(np.sin(t / 3) * 2)), :3] = hexc('#5ae6f2'); img[H - 38 + t // 2, cx + sx * (3 + t // 4), :3] = hexc('#3ac8d8')
    # the crown: overlapping leaf clusters, lit from the upper left
    cl = [(cx, 54, 40), (cx - 46, 70, 34), (cx + 46, 70, 34), (cx - 22, 34, 30), (cx + 24, 32, 30), (cx - 70, 96, 26), (cx + 70, 94, 26), (cx, 90, 34), (cx - 34, 108, 26), (cx + 36, 106, 26), (cx - 56, 46, 22), (cx + 56, 46, 22), (cx, 20, 24)]
    cl = [(cx + (x - cx) * 1.38, y, r) for x, y, r in cl] + [(cx - 104, 104, 24), (cx + 104, 102, 24), (cx - 92, 74, 22), (cx + 92, 72, 22)]   # the crown spread wider to both sides (Ahn 26/12)
    crown = np.zeros((H, W), bool)
    for x, y, r in sorted(cl, key=lambda c: c[1]):
        n = nd.gaussian_filter(rng.random((H, W)), 1.4) - .5
        blob = (ell(W, H, x, y, r, r * .86) + n * .9) <= 1
        bi = tone(blob, None, bulge=r * .5, base=.62, k=.8, light=(-.5, -1, .5))
        clump = (nd.gaussian_filter(rng.random((H, W)), .8) > .58) & blob
        bi = np.clip(bi + clump, 1, 6)
        edge = blob & ~nd.binary_erosion(blob, iterations=2) & crown  # a darker seam where a cluster lies over another
        paint(img, blob, bi, LEAF); img[edge, :3] = hexc(LEAF[1]); crown |= blob
    # motes of light in the leaves
    for _ in range(18):
        y, x = rng.integers(10, 130), rng.integers(10, W - 10)
        if crown[y, x]: img[y, x, :3] = hexc('#d8fff0'); img[y, x + 1, :3] = hexc('#8affd8')
    return outline_all(img, ink='#08140a', rim=None)
if __name__ == '__main__':
    p = plaza(); t = tree(); Image.fromarray(p).save('/tmp/linh_plaza.png'); Image.fromarray(t).save('/tmp/linh_tree.png')
    bg = Image.new('RGBA', (p.shape[1], p.shape[0] + 150), (96, 140, 70, 255)); bg.alpha_composite(Image.fromarray(p), (0, 150))
    tt = Image.fromarray(t); bg.alpha_composite(tt, (p.shape[1] // 2 - tt.width // 2, 150 + p.shape[0] // 2 - tt.height + 6))
    bg.resize((bg.width * 3, bg.height * 3), Image.NEAREST).save('/tmp/linh.png'); print(p.shape, t.shape)
