# The five human-shaped hunt bosses, drawn again at the size they appear on screen (no more 2x blow-up of a 36x64 figure).
# Shapes are painted at four times the size, shrunk to pixels, posterised and given a dark outline. Side view, facing right.
# Each strip is 3 idle frames then 3 move frames, the layout xbeasts.js expects. Run from the repo root:  python tools/beastgen/humans_hd.py
import math, os
import numpy as np
from PIL import Image, ImageDraw

S = 4
INK = '#0a0608'
# name: (frame width, frame height) = logical size x the boss scale in items.js (kept in XB_HD, xbeasts.js)
SIZE = {'oanhon': (60, 134), 'khoiloi': (100, 130), 'hinhthien': (106, 143), 'daxoa': (76, 138), 'tamdien': (101, 143)}


class Pen:
    def __init__(s, w, h):
        s.im = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)

    def poly(s, pts, c, o=None, ow=1.2):
        q = [(x * S, y * S) for x, y in pts]; s.d.polygon(q, fill=c)
        if o: s.d.line(q + [q[0]], fill=o, width=int(ow * S), joint='curve')

    def ell(s, cx, cy, rx, ry, c, o=None, ow=1.2):
        s.d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=c, outline=o, width=int(ow * S) if o else 0)

    def line(s, pts, c, w=1.0):
        q = [(x * S, y * S) for x, y in pts]; s.d.line(q, fill=c, width=max(1, int(w * S)), joint='curve')
        for x, y in (q[0], q[-1]): s.d.ellipse([x - w * S / 2, y - w * S / 2, x + w * S / 2, y + w * S / 2], fill=c)

    def limb(s, pts, w0, w1, c):   # a tapering limb through the points
        n = len(pts) - 1
        for i in range(n):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]
            for k in range(25):
                t = k / 24; r = (w0 + (w1 - w0) * (i + t) / n) / 2; s.ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c)


def finish(p, w, h):
    a = np.array(p.im.resize((w, h), Image.BOX)).astype(int)
    solid = a[..., 3] >= 110
    a[..., 3] = np.where(solid, 255, 0)
    a[..., :3] = np.clip(np.round(a[..., :3] / 10) * 10, 0, 255)
    o = a.copy()
    for y in range(h):
        for x in range(w):
            if solid[y, x]: continue
            for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
                xx, yy = x + dx, y + dy
                if 0 <= xx < w and 0 <= yy < h and solid[yy, xx]:
                    o[y, x, :3] = (a[yy, xx, :3] * .2 + 7).astype(int); o[y, x, 3] = 255; break
    return o.astype(np.uint8)


def ghost(p, i, mv):
    t = i / 3 * 2 * math.pi; f = math.sin(t) * 2.2; lean = 3 if mv else 0; y = f - (2 if mv else 0)
    P = lambda pts: [(x - 4 + lean * max(0, (110 - yy) / 110), yy + y) for x, yy in pts]
    sw = math.sin(t) * 3
    # hair down her back
    p.poly(P([(22, 12), (36, 9), (40, 22), (30, 40), (22, 62), (15 - sw, 84), (13 - sw, 66), (8 - sw, 74), (12, 44), (14, 24)]), '#15121f')
    # robe, in torn tongues at the hem
    p.poly(P([(24, 36), (36, 36), (41, 56), (40, 76), (47, 104), (42 + sw, 100), (41 + sw, 118), (35, 103), (30 - sw, 122), (26, 104), (18 - sw * 2, 114), (19, 96), (10 - sw * 2, 104), (20, 74), (22, 52)]), '#aab6d0')
    p.poly(P([(24, 38), (29, 40), (27, 62), (30, 88), (30 - sw, 116), (26, 102), (18 - sw * 2, 112), (20, 90), (21, 58)]), '#76829f')
    p.poly(P([(32, 40), (37, 44), (38, 66), (42, 96), (36, 90), (33, 66)]), '#dbe4f4')
    p.poly(P([(24, 58), (40, 57), (40, 63), (24, 64)]), '#8a1a22'); p.line(P([(36, 62), (37 + sw, 86)]), '#b22a2c', 2)
    p.line(P([(31, 36), (34, 56)]), '#56617c', 1.4)
    # face, half hidden
    p.ell(29, 24 + y, 8.5, 11, '#d6dcea'); p.ell(31, 22 + y, 6, 8, '#eef2fa')
    p.poly(P([(23, 14), (33, 8), (44, 17), (39, 16), (35, 22), (33, 38), (30, 50), (27, 34), (25, 24)]), '#1d1929')
    p.poly(P([(41, 17), (45, 30), (43, 46), (41, 30), (39, 20)]), '#15121f')
    p.line(P([(29, 14), (27, 30), (25, 50)]), '#3a3552', 1); p.line(P([(35, 12), (31, 26), (30, 40)]), '#3a3552', 1)
    p.ell(35 + lean * .8, 23 + y, 2.4, 2, '#1a0c10'); p.ell(35.6 + lean * .8, 23 + y, 1.3, 1.3, '#ff3424')
    p.line(P([(36, 30), (40, 31)]), '#7a1418', 1.6); p.line(P([(39, 31), (39, 36)]), '#a01a20', 1)
    # wide sleeve and the clawed hand reaching out
    reach = 3 if mv else math.sin(t) * 1.5
    p.poly(P([(29, 39), (38, 41), (48 + reach, 50), (52 + reach, 53), (45 + reach, 72), (41, 58), (31, 52)]), '#c4cee4', '#56617c', 1)
    p.limb(P([(46 + reach, 52), (54 + reach, 52)]), 4, 3, '#cfd6e6')
    for k, (ex, ey) in enumerate(((58, 50), (59, 54), (56, 58))): p.line(P([(53 + reach, 52), (ex + reach - 1, ey + k * .3)]), '#cfd6e6', 1.3)
    for k in range(5):     # ghost lights under the hem
        q = (i + k * 1.3) % 3; p.ell(9 + k * 8 + (i % 2), 126 - q * 3 - (k % 2) * 4, 1.3, 1.6, '#9ad0ff')


def puppeteer(p, i, mv):
    t = i / 3 * 2 * math.pi; y = -abs(math.sin(t)) * 2 if mv else math.sin(t) * .8; step = math.sin(t) * 4 if mv else 0
    Y = lambda pts: [(x, yy + y) for x, yy in pts]
    # legs
    for sx, c in ((-step, '#241a2c'), (step, '#3a2a44')):
        p.limb([(28, 96 + y), (28 + sx, 125)], 9, 6, c); p.ell(30 + sx, 126, 5, 2.6, '#140e18')
    # hair behind
    p.poly(Y([(18, 14), (34, 10), (30, 40), (24, 66), (14, 78), (14, 50), (13, 28)]), '#181126')
    # robe
    p.poly(Y([(21, 40), (38, 40), (42, 64), (48, 112), (36, 107), (28, 116), (18, 108), (10, 114), (17, 66)]), '#4a2a5e')
    p.poly(Y([(21, 42), (26, 44), (23, 74), (17, 108), (11, 112), (17, 66)]), '#2c1840')
    p.poly(Y([(33, 44), (39, 46), (41, 66), (46, 108), (39, 105), (36, 70)]), '#70468a')
    p.line(Y([(34, 41), (30, 62), (33, 110)]), '#c8a040', 2); p.poly(Y([(18, 64), (43, 63), (43, 71), (18, 72)]), '#7a1620', INK, 1); p.ell(33, 68 + y, 3.4, 3.4, '#d8b050', INK, .8)
    # head
    p.ell(30, 26 + y, 9, 11.5, '#e4d4d8'); p.ell(32, 25 + y, 6, 8.5, '#f6ecee')
    p.poly(Y([(19, 24), (20, 13), (31, 9), (41, 15), (41, 21), (35, 18), (25, 20), (24, 36), (19, 40)]), '#241a38')
    p.ell(25, 8 + y, 8, 6.5, '#181126'); p.ell(24, 6 + y, 4, 2.5, '#3c2e58')
    p.line(Y([(13, 3), (36, 12)]), '#d8b050', 1.6); p.ell(14, 4 + y, 2.6, 2.6, '#d8202a')
    p.line(Y([(33, 23), (38, 22)]), INK, 1.4); p.ell(36.5, 25.5 + y, 1.7, 1.4, '#c01828'); p.line(Y([(35, 32), (39, 31.5)]), '#a81c2a', 1.8)
    # the arm holding the control cross
    lift = math.sin(t + 1) * 2.5
    p.limb(Y([(30, 44), (43, 56), (50, 40 + lift)]), 11, 6, '#5c3674'); p.ell(51, 38 + y + lift, 3.4, 3.4, '#eaddE0')
    bx, by = 58, 30 + y + lift
    p.line([(bx - 17, by + 4), (bx + 17, by - 4)], '#4a2e16', 4); p.line([(bx - 16, by + 3), (bx + 16, by - 5)], '#a07c48', 1.6); p.line([(bx - 5, by - 6), (bx + 5, by + 8)], '#4a2e16', 3.4)
    # the puppet, dancing on its strings
    u = math.sin(t + 2.2); px, py = 76 + u * 2, 74 + abs(u) * 3 + y
    arm = [(px - 14, py + 2 - u * 7), (px + 15, py + 2 + u * 7)]; foot = [(px - 6 - u * 3, py + 36 - max(0, u) * 6), (px + 7 - u * 3, py + 36 - max(0, -u) * 6)]
    for (ax, ay), (tx, ty) in zip(((bx - 15, by + 4), (bx - 5, by + 1), (bx + 3, by), (bx + 15, by - 3), (bx + 8, by + 6)), (arm[0], foot[0], (px, py - 13), arm[1], foot[1])):
        p.line([(ax, ay), (tx, ty)], '#f0e8cc', .9)
    for hx, hy in arm: p.limb([(px, py + 1), (hx, hy)], 5, 3.5, '#c03428'); p.ell(hx, hy, 2.4, 2.4, '#f0dcc0', INK, .7)
    for fx, fy in foot: p.limb([(px, py + 16), (fx, fy)], 5.5, 3.5, '#3a2a50'); p.ell(fx + 1.5, fy + 1, 3.2, 2, INK)
    p.poly([(px - 6, py - 2), (px + 6, py - 2), (px + 10, py + 18), (px - 10, py + 18)], '#d23c2c', INK, 1); p.line([(px - 7, py + 9), (px + 7, py + 9)], '#f0c040', 2)
    p.ell(px, py - 11, 8, 8.5, '#f2e2c8', INK, 1); p.poly([(px - 8, py - 12), (px - 5, py - 20), (px + 4, py - 20), (px + 8, py - 13), (px, py - 15)], '#1c1220')
    p.ell(px - 8, py - 16, 3, 3, '#1c1220'); p.ell(px + 8, py - 16, 3, 3, '#1c1220')
    for ex in (-3, 4): p.ell(px + ex, py - 11, 1.7, 2, INK)
    p.ell(px - 4.5, py - 7, 1.6, 1.2, '#e05050'); p.ell(px + 5.5, py - 7, 1.6, 1.2, '#e05050'); p.line([(px - 2, py - 6), (px + 1, py - 5), (px + 4, py - 6)], '#7a1418', 1.2)


def headless(p, i, mv):
    t = i / 3 * 2 * math.pi; y = -abs(math.sin(t)) * 2 if mv else math.sin(t) * 1; step = math.sin(t) * 7 if mv else 0; sw = math.sin(t) * 3
    Y = lambda pts: [(x, yy + y) for x, yy in pts]
    skin, dark, lit = '#a8704c', '#74462e', '#cc9468'
    # the axe raised behind him
    p.line(Y([(34, 92), (17 + sw, 14)]), '#4a2c14', 5); p.line(Y([(33, 90), (16 + sw, 14)]), '#8c6434', 1.8)
    ax = 17 + sw
    p.poly(Y([(ax, 16), (ax - 7, 7), (ax - 14, 4), (ax - 16, 18), (ax - 15, 30), (ax - 11, 41), (ax - 3, 32), (ax + 3, 29)]), '#8f9aa4', INK, 1.4)
    p.poly(Y([(ax - 14, 5), (ax - 16, 18), (ax - 15, 30), (ax - 11, 40), (ax - 11, 28), (ax - 11, 14)]), '#eef4f8'); p.ell(ax - 3, 21 + y, 3, 3, '#54606a'); p.line(Y([(ax + 2, 14), (ax + 7, 8)]), '#c02818', 2.5)
    # legs
    for hip, sx, c in ((42, -step, dark), (58, step, skin)):
        p.limb([(hip, 96 + y), (hip + sx * .5 - 1, 116), (hip + sx, 135)], 17, 10, c)
        p.ell(hip + sx + 3, 138, 10, 4, '#3a2418'); p.line([(hip + sx - 5, 126), (hip + sx + 5, 126)], '#8a6a30', 3)
    # torso: broad, no head, only the stump of the neck
    p.poly(Y([(28, 40), (40, 32), (64, 32), (76, 41), (72, 64), (66, 92), (38, 92), (32, 66)]), skin)
    p.poly(Y([(28, 40), (38, 36), (37, 60), (41, 92), (38, 92), (32, 66)]), dark)
    p.poly(Y([(62, 36), (73, 42), (70, 60), (65, 56)]), lit)
    p.ell(52, 33 + y, 12, 4.5, '#5a140e', INK, 1); p.ell(52, 32.5 + y, 7, 2.4, '#9a2a1e'); p.ell(52, 32.5 + y, 2.6, 1.2, '#e8d8b8')
    # eyes on the chest
    look = 1 if i % 3 == 1 else 0
    for ex in (44, 62):
        p.ell(ex, 49 + y, 7.5, 5, '#f4ecd8', INK, 1.4); p.ell(ex + 1.5 + look, 49 + y, 3.2, 3.6, '#d0200e'); p.ell(ex + 2 + look, 49 + y, 1.3, 1.8, INK); p.ell(ex + .8 + look, 47.6 + y, .9, .9, '#ffffff')
        p.line(Y([(ex - 8, 41 if ex < 52 else 44), (ex + 7, 45 if ex < 52 else 40)]), INK, 3)
    p.line(Y([(53, 55), (54, 60)]), dark, 2)
    # the mouth at the navel
    gape = 1.5 if i % 3 == 0 else 0
    p.poly(Y([(40, 66), (53, 63), (66, 66), (62, 78 + gape), (53, 81 + gape), (44, 78 + gape)]), '#3c0606', INK, 1.6)
    p.ell(53, 75 + y + gape, 7, 3.4, '#a0242a')
    for x in range(43, 65, 5):
        p.poly(Y([(x - 2, 66), (x + 2, 66), (x, 71)]), '#f6f0dc'); p.poly(Y([(x, 77 + gape), (x + 4, 77 + gape), (x + 2, 72 + gape)]), '#e8e0c8')
    # belt and war skirt
    p.poly(Y([(37, 88), (67, 88), (68, 96), (36, 96)]), '#4a3418', INK, 1); p.ell(52, 92 + y, 4.5, 4.5, '#d0a838', INK, 1)
    for x in (38, 46, 54, 62): p.poly(Y([(x, 96), (x + 7, 96), (x + 6 + step * .2, 111), (x + 1 + step * .2, 111)]), '#7a241a' if x % 16 == 6 else '#9a3420', INK, .8)
    # back arm up to the axe
    p.limb(Y([(34, 43), (20, 58), (28 + sw * .3, 62)]), 15, 9, dark); p.ell(29 + sw * .3, 62 + y, 6, 6, dark, INK, 1)
    # shield arm
    p.limb(Y([(70, 43), (84, 60), (80, 70)]), 15, 10, skin); p.line(Y([(78, 52), (86, 50)]), '#c8a040', 4)
    p.poly(Y([(74, 50), (98, 46), (102, 56), (100, 98), (88, 112), (75, 100)]), '#3e6650', INK, 2)
    p.poly(Y([(78, 54), (96, 51), (98, 58), (96, 96), (88, 105), (79, 96)]), '#55866a'); p.line(Y([(79, 56), (95, 53)]), '#88b898', 1.6)
    p.ell(88, 76 + y, 9, 10, '#a88c3c', INK, 1.4); p.ell(86, 73 + y, 4, 4.5, '#ecd484')
    for x, yy in ((79, 57), (96, 54), (80, 94), (95, 93)): p.ell(x, yy + y, 2, 2, '#e0c878')


def yaksha(p, i, mv):
    t = i / 3 * 2 * math.pi; y = -abs(math.sin(t)) * 2.5 if mv else math.sin(t) * 1; step = math.sin(t) * 8 if mv else 0; fl = math.sin(t) * 2.5
    Y = lambda pts: [(x, yy + y) for x, yy in pts]
    skin, dark, lit = '#b0362a', '#6c1a14', '#e0624a'
    # flame hair
    p.poly(Y([(22, 30), (10 - fl, 24), (18, 20), (6 + fl, 8), (22, 13), (20 - fl, 3), (31, 9), (38 + fl, 3), (40, 10), (50, 4 - fl), (47, 18), (40, 24), (30, 38), (20, 56), (16 - fl, 46), (8 + fl, 52), (16, 38)]), '#c42c0c')
    p.poly(Y([(22, 24), (14, 14), (25, 16), (24 - fl, 6), (33, 13), (38, 5), (39, 15), (45, 11), (42, 20), (28, 30), (22, 40), (19, 32)]), '#f4661a')
    p.poly(Y([(27, 17), (27, 10), (33, 16), (37, 11), (38, 18), (31, 21)]), '#ffb040')
    # legs
    for hip, sx, c in ((28, -step, dark), (39, step, skin)):
        p.limb([(hip, 86 + y), (hip + sx * .4 + 5, 108), (hip + sx - 1, 130)], 13, 7, c)
        p.ell(hip + sx + 3, 133, 8, 3.6, '#3a0e0a'); p.line([(hip + sx - 5, 122), (hip + sx + 4, 122)], '#e0b040', 3)
        for k in (6, 9): p.line([(hip + sx + k, 132), (hip + sx + k + 3, 135)], '#f0e6cc', 1.4)
    # torso, hunched
    p.poly(Y([(22, 42), (34, 36), (50, 42), (48, 62), (43, 86), (23, 86), (20, 62)]), skin)
    p.poly(Y([(22, 42), (28, 42), (26, 64), (28, 86), (23, 86), (20, 62)]), dark)
    p.ell(42, 52 + y, 7, 6, lit); p.line(Y([(34, 52), (38, 60), (49, 56)]), dark, 1.6)
    for yy in (66, 73): p.line(Y([(35, yy), (44, yy - 1)]), dark, 1.4)
    p.line(Y([(24, 44), (46, 68)]), '#2a1a10', 3.4); p.ell(36, 57 + y, 3, 3, '#e8e0c8', INK, .8)
    p.poly(Y([(20, 82), (46, 82), (46, 90), (20, 90)]), '#5a3a14', INK, 1); p.ell(34, 86 + y, 4, 4, '#d8d0b8', INK, 1)
    p.poly(Y([(24, 90), (45, 90), (44 + step * .3, 112), (38, 104), (33 + step * .3, 115), (28, 102), (22 + step * .2, 108)]), '#c0902c', INK, 1)
    for x, yy in ((29, 94), (38, 97), (33, 103)): p.line(Y([(x, yy), (x + 4, yy + 5)]), '#2a1608', 2)
    # head
    p.ell(39, 29 + y, 11.5, 12, skin); p.ell(42, 26 + y, 7, 7, lit)
    p.poly(Y([(42, 34), (55, 33), (53, 42), (43, 43), (37, 37)]), skin, INK, 1)
    p.poly(Y([(34, 20), (30, 6), (36, 9), (40, 19)]), '#efe4c4', INK, 1); p.poly(Y([(45, 20), (50, 6), (53, 10), (51, 23)]), '#efe4c4', INK, 1)
    p.line(Y([(40, 22), (49, 27), (55, 24)]), INK, 3)
    p.ell(48.5, 29 + y, 3.2, 2.6, '#ffe428'); p.ell(49.3, 29 + y, 1, 2.2, INK)
    p.line(Y([(43, 37), (53, 36)]), '#2a0404', 3); p.poly(Y([(45, 38), (48, 38), (46.5, 31.5)]), '#fbf6e4', INK, .6); p.poly(Y([(50, 37), (53, 37), (52, 31)]), '#fbf6e4', INK, .6)
    p.poly(Y([(30, 28), (25, 20), (33, 26), (33, 33)]), dark, INK, .8); p.ell(31, 35 + y, 2.4, 3, '#e0b040', INK, .7)
    # the trident
    jab = 0 if mv and i % 3 == 1 else -2
    a, b = (44 + jab, 126 + y), (64 + jab, 24 + y)
    p.line([a, b], '#2a1a10', 4.4); p.line([(a[0] - 1, a[1]), (b[0] - 1, b[1])], '#8c6434', 1.6)
    p.line(Y([(55 + jab, 25), (73 + jab, 29)]), '#8a929c', 3.6)
    for (x0, y0, x1, y1) in ((55, 25, 54, 9), (64, 27, 67, 3), (73, 29, 74, 13)):
        p.line(Y([(x0 + jab, y0), (x1 + jab, y1 + 5)]), '#aab2bc', 3); p.poly(Y([(x1 + jab - 3, y1 + 7), (x1 + jab, y1 - 2), (x1 + jab + 3, y1 + 7)]), '#e8eef4', INK, .8)
    p.line(Y([(62 + jab, 34), (68 + jab, 46 + fl)]), '#c01c14', 3.4)
    # arm and fist on the shaft
    p.limb(Y([(33, 46), (41, 66), (53 + jab, 71)]), 12, 8, skin); p.line(Y([(40, 58), (48, 55)]), '#e0b040', 3.4)
    p.ell(54 + jab, 71 + y, 5.4, 5.4, lit, INK, 1.2)


def threeface(p, i, mv):
    t = i / 3 * 2 * math.pi; y = -abs(math.sin(t)) * 2.5 if mv else math.sin(t) * .9; step = math.sin(t) * 7 if mv else 0; fl = math.sin(t) * 3
    Y = lambda pts: [(x, yy + y) for x, yy in pts]
    steel, dark, lit, gold = '#3c3a56', '#22203a', '#62608a', '#d8aa38'
    # cape
    p.poly(Y([(30, 46), (44, 48), (38, 90), (34 - fl, 126), (26, 116), (18 - fl * 2, 128), (14, 112), (6 - fl * 2, 116), (18, 76)]), '#7a1620')
    p.poly(Y([(30, 50), (34, 52), (24, 90), (14, 110), (18, 82)]), '#4c0c16')
    # legs
    for hip, sx, c in ((39, -step, dark), (50, step, steel)):
        p.limb([(hip, 98 + y), (hip + sx * .5 + 1, 118), (hip + sx, 135)], 13, 10, c)
        p.ell(hip + sx + 3, 138, 9, 4, '#141020'); p.ell(hip + sx * .5 + 2, 117, 5, 4, gold, INK, .8)
    # armour
    p.poly(Y([(31, 46), (42, 40), (58, 45), (60, 66), (54, 92), (35, 92), (30, 68)]), steel)
    p.poly(Y([(31, 46), (37, 46), (36, 70), (39, 92), (35, 92), (30, 68)]), dark)
    for yy in (58, 66, 74, 82): p.line(Y([(37, yy), (47, yy + 3), (58, yy - 1)]), lit, 2)
    p.ell(49, 57 + y, 7, 7, gold, INK, 1.2); p.ell(49, 57 + y, 3, 3, '#c01c20'); p.ell(48, 55.6 + y, 1, 1, '#ffd0c0')
    p.poly(Y([(33, 90), (56, 90), (57, 98), (32, 98)]), gold, INK, 1)
    for x in (32, 41, 50): p.poly(Y([(x, 98), (x + 8, 98), (x + 8 + step * .2, 118), (x + 1 + step * .2, 118)]), '#4a4868', INK, 1); p.line(Y([(x + 1 + step * .2, 116), (x + 8 + step * .2, 116)]), gold, 2)
    # hair, then the white face forward and the red face at the back of the head
    p.poly(Y([(34, 18), (30, 34), (22 - fl, 58), (32, 48), (38, 36)]), '#100c1a')
    p.ell(46, 27 + y, 10, 12, '#dcdce6'); p.ell(49, 26 + y, 7, 9, '#f8f8fc')
    p.poly(Y([(38, 17), (29, 21), (26, 29), (31, 38), (40, 37), (42, 26)]), '#c4402c', INK, 1.4)
    p.line(Y([(28, 24), (36, 28)]), INK, 2.4); p.ell(31.5, 28.5 + y, 2, 1.7, '#ffe040'); p.line(Y([(29, 34), (37, 33)]), '#3a0604', 2.2); p.poly(Y([(30, 34), (33, 34), (31.5, 30.5)]), '#f8f0dc')
    p.line(Y([(47, 22), (55, 25)]), INK, 2.4); p.ell(52, 26.5 + y, 2.2, 1.6, INK); p.ell(52.4, 26.3 + y, .8, .8, '#ff4030'); p.line(Y([(47, 34), (51, 36), (55, 33)]), '#6a0810', 1.8)
    # the helm: crest, two wings
    p.poly(Y([(34, 19), (37, 11), (47, 8), (56, 13), (58, 21), (46, 18)]), steel, INK, 1.4)
    p.poly(Y([(34, 19), (46, 16), (58, 19), (58, 23), (46, 20), (34, 23)]), gold, INK, 1)
    p.poly(Y([(43, 10), (46, 3), (50, 10)]), gold, INK, 1); p.poly(Y([(45, 4), (40 - fl, 2), (33 - fl, 9), (42, 8)]), '#d02020')
    p.poly(Y([(56, 17), (66, 7), (63, 20)]), gold, INK, 1); p.poly(Y([(36, 17), (24, 7), (29, 21)]), gold, INK, 1); p.ell(47, 18.5 + y, 2.4, 2.4, '#c01c20', INK, .7)
    # shoulder plates
    for cx, c in ((33, dark), (58, lit)):
        p.ell(cx, 48 + y, 10, 8, c, INK, 1.4); p.line(Y([(cx - 8, 51), (cx + 8, 51)]), gold, 2); p.poly(Y([(cx - 3, 42), (cx, 33), (cx + 3, 42)]), gold, INK, .8)
    # sabre held forward
    lift = math.sin(t) * 2; cut = 5 if mv and i % 3 == 1 else 0
    p.line(Y([(56, 79), (64, 73 + lift)]), '#2a1408', 4.4); p.line(Y([(60, 66 + lift), (69, 78 + lift)]), gold, 4)
    p.poly(Y([(64, 71 + lift), (83, 49 + lift + cut), (98, 36 + lift + cut * 2), (95, 49 + lift + cut * 2), (84, 62 + lift + cut), (69, 76 + lift)]), '#b8c2ce', INK, 1.4)
    p.line(Y([(66, 71 + lift), (83, 51 + lift + cut), (96, 39 + lift + cut * 2)]), '#f8fcff', 2.2)
    # front arm
    p.limb(Y([(54, 52), (50, 72), (60, 76 + lift * .5)]), 12, 8, steel); p.line(Y([(47, 66), (57, 68)]), gold, 3); p.ell(61, 76 + y + lift * .5, 5, 5, '#e4e4ee', INK, 1.2)
    # the soul bell on its cord
    bx = 41 + math.sin(t + 1) * 2.5
    p.line(Y([(40, 93), (bx, 105)]), '#c01c20', 2); p.poly(Y([(bx - 4, 105), (bx + 4, 105), (bx + 6, 115), (bx - 6, 115)]), '#f0c850', INK, 1); p.ell(bx, 117 + y, 1.8, 1.8, '#8a6a20')


BUILD = {'oanhon': ghost, 'khoiloi': puppeteer, 'hinhthien': headless, 'daxoa': yaksha, 'tamdien': threeface}

if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'img', 'xp')
    for k, fn in BUILD.items():
        w, h = SIZE[k]; strip = Image.new('RGBA', (w * 6, h), (0, 0, 0, 0))
        for f in range(6):
            p = Pen(w, h); fn(p, f % 3, f >= 3); strip.paste(Image.fromarray(finish(p, w, h)), (f * w, 0))
        strip.save(os.path.join(out, k + '.png'), optimize=True); print(k, strip.size)
