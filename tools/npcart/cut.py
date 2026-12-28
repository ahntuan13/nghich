# Cuts Ahn's two NPC sheets (thon.png: village folk, thanh.png: townsfolk; 5 people x 9 poses on flat grey) into
# src/img/xp/npc.png: one row per person, 80x112 frames with the feet at (40,108). Columns: front 0-2, back 3-5, side 6-8.
# The first side pose of the sheets looks left, so it is mirrored here: every side frame faces right.
#   python tools/npcart/cut.py        (from the repo root)
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

XS = [0, 160, 305, 452, 600, 745, 893, 1043, 1187, 1344]
YS = [0, 163, 310, 454, 601, 756]
# body height of each person in the finished frame (the hero stands about 100)
TALL = [94, 97, 91, 90, 96, 98, 101, 93, 97, 97]
FW, FH, FOOT = 80, 112, (40, 108)

def figure(a, bg):
    d = np.sqrt(((a - bg) ** 2).sum(-1)); lum = a @ [.3, .59, .11]; sat = a.max(-1) - a.min(-1)
    back = (d <= 20) | ((lum > bg @ [.3, .59, .11]) & (sat < 22))           # the grey ground and the white sparkle on it
    lab, _ = ndimage.label(back)
    edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    op = ~np.isin(lab, list(edge))
    holes, n = ndimage.label(op & (d <= 9))                                    # ground seen through an arm or a hoe: a real patch, not a pale fold
    if n: op &= ~np.isin(holes, 1 + np.nonzero(ndimage.sum(np.ones_like(d), holes, range(1, n + 1)) > 14)[0])
    op &= ~(~ndimage.binary_erosion(op) & (lum > 165) & (sat < 30) & (d < 40))   # the pale fringe of the cut
    lab, n = ndimage.label(op, structure=np.ones((3, 3)))
    size = ndimage.sum(op, lab, range(1, n + 1))
    main = 1 + int(np.argmax(size))
    keep = [main]
    for i, sl in enumerate(ndimage.find_objects(lab), 1):                      # loose bits of a tool, not a neighbour's sliver
        if i != main and size[i - 1] > 25 and sl[1].start > 2 and sl[1].stop < a.shape[1] - 2 and sl[0].start > 2 and sl[0].stop < a.shape[0] - 2:
            keep.append(i)
    return np.isin(lab, keep)

out = Image.new('RGBA', (FW * 9, FH * 10))
for s, name in enumerate(['thon', 'thanh']):
    im = np.array(Image.open(f'tools/npcart/{name}.png').convert('RGB')).astype(float)
    bg = np.median(im[:8].reshape(-1, 3), axis=0)
    for r in range(5):
        cells = []
        for c in range(9):
            a = im[YS[r]:YS[r + 1], XS[c]:XS[c + 1]]
            op = figure(a, bg)
            ys, xs = np.nonzero(op)
            rgba = np.dstack([a, op * 255]).astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            if c == 6: rgba = rgba[:, ::-1]
            m = rgba[..., 3] > 0; h = m.shape[0]
            torso = np.nonzero(m[int(h * .42):int(h * .75)])[1]                # centre on the body, not on the spear
            cells.append((rgba, float(np.median(torso))))
        k = TALL[s * 5 + r] / cells[1][0].shape[0]
        for c, (rgba, mid) in enumerate(cells):
            h, w = rgba.shape[:2]
            kk = min(k, (FOOT[1] - 1) / h)
            nw, nh = max(1, round(w * kk)), max(1, round(h * kk))
            small = Image.fromarray(np.ascontiguousarray(rgba)).convert('RGBa').resize((nw, nh), Image.LANCZOS).convert('RGBA')
            al = np.array(small)[..., 3] >= 115
            rgb = small.convert('RGB').filter(ImageFilter.UnsharpMask(radius=.8, percent=90, threshold=1))
            rgb = rgb.quantize(48, dither=Image.Dither.NONE).convert('RGB')
            p = np.dstack([np.array(rgb), al * 255]).astype(np.uint8)
            fr = Image.new('RGBA', (FW, FH))
            fr.paste(Image.fromarray(p), (round(FOOT[0] - mid * kk), FOOT[1] - nh))
            out.alpha_composite(fr, (c * FW, (s * 5 + r) * FH))
out.save('src/img/xp/npc.png', optimize=True)
print(out.size)
