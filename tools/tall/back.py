# The people seen from behind, and walking towards us (Ahn 31/12: sau lưng không quay hẳn). The pack only has figures turned three quarters, so
# these are drawn here: rows 5-9 of img/xp/tall.png + tall_map.png (the back of each body of pose.py, same columns), rows 10-14 (standing
# and walking seen from the front) and rows 1 + 3 of heads.png.
#   python3 -I tools/tall/back.py src/img/xp     (after pose.py; may be run again on its own output)
# It prints the rows to add to TALL_HAND and TALL_HEAD in src/tall.js.
import sys, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = sys.argv[1].rstrip('/') + '/'; W, H, FX, FY, HC, CX = 104, 106, 46, 102, 64, 47.5
RNG = {1: (8, 74), 2: (13, 238), 3: (117, 205), 4: (14, 109), 5: (60, 200), 6: (8, 74), 7: (5, 74), 8: (8, 205)}
CROSS = nd.generate_binary_structure(2, 1); Y, X = np.mgrid[:H, :W] + .5; S4 = 4
def spline(p, n=8):  # a closed soft outline through the points
    p = np.array(p, float); q = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for t in np.arange(n) / n: q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return q
def fill(p, soft=True, size=(W, H)):
    im = Image.new('L', (size[0] * S4, size[1] * S4)); ImageDraw.Draw(im).polygon([(x * S4, y * S4) for x, y in (spline(p) if soft else p)], fill=255); return np.array(im.resize(size, Image.BOX)) > 127
SKIN = np.array([(96, 56, 44), (150, 96, 70), (196, 138, 104), (226, 172, 134), (240, 196, 160)]); SHOE = np.array([(14, 12, 16), (30, 26, 32), (52, 46, 54), (84, 76, 84)])
class Cell:
    def __init__(s): s.p, s.l, s.rgb, s.hair = np.zeros((H, W), int), np.zeros((H, W)), np.zeros((H, W, 3)), np.zeros((H, W), int)
    def put(s, m, part, t, line=True, ramp=None):  # t: light 0..1 over the part's range
        m = m & (Y < H - 1); t = np.clip(np.broadcast_to(t, m.shape), 0, 1); lo, hi = RNG[part]; s.p[m] = part; s.l[m] = (lo + t * (hi - lo))[m]
        r = ramp if ramp is not None else np.array([(20, 20, 20), (235, 235, 235)]); s.rgb[m] = r[np.clip(np.round(t * (len(r) - 1)), 0, len(r) - 1).astype(int)][m]
        if line: e = m & ~nd.binary_erosion(m, CROSS); s.p[e] = 4; s.l[e] = 14; s.rgb[e] = 14
    def dark(s, m, k): m = m & (s.p > 0) & (s.l != 14); lo = np.vectorize(lambda p: RNG.get(p, (0, 0))[0])(s.p); s.l[m] = (lo + (s.l - lo) * k)[m]; s.rgb[m] *= .5 + k / 2
    def out(s):
        a = np.zeros((H, W, 4), 'uint8'); m = a.copy(); on = s.p > 0; a[on, :3] = s.rgb[on]; a[on, 3] = 255; m[..., 0] = s.p * 20; m[..., 1] = s.l; m[..., 2] = s.hair; m[on | (s.hair > 0), 3] = 255; return a, m
def back(who, i, sit=None, front=False):
    c = Cell(); walk = 4 <= i < 16 and sit is None; a = (i - 4) / 12 * 2 * np.pi if walk else 0; sw = np.sin(a) if walk else 0
    br = [0, 0, 1, 1][i % 4] if not walk else 0; bob = -abs(np.cos(a)) * 1.6 if walk else 0; dy = bob + br * .6; robe, woman = who == 'robe', who == 'heroine'
    sh, wa, hip = {'robe': (12.5, 9.5, 11), 'heroine': (10.5, 7.5, 10), 'swordsman': (13.5, 10, 11), 'saber': (14, 10.5, 11.5), 'beggar': (12.5, 10, 11)}[who]
    Pt = lambda x, y: (CX + x, y + dy)
    cyl = lambda x0, w: .78 - .5 * np.abs((X - x0) / w) ** 2 - .1 * (X - x0) / w  # light on something round, from the upper left
    lift = {d: max(0, sw * d) * 7 for d in (-1, 1)}  # the heel that comes up behind
    if sit is None:  # feet and legs: the foot swinging back shows its sole and stands higher
        for d in sorted((-1, 1), key=lambda d: -lift[d]):
            up = lift[d]; x = CX + d * (5 if not robe else 5.5) - sw * .6; top = 58 if not robe else 90; bw = 5.4 if not robe else 3.6
            by = 101.5 - up
            if not robe:
                kn = 78 - up * .15; full = who in ('swordsman', 'saber', 'heroine'); end = 86 - up * .8 if full else 88 - up * .9
                if not full: c.put(fill([(x - 2.6, end - 4), (x + 2.6, end - 4), (x + 2.2, by - 2), (x - 2.2, by - 2)]), 2, cyl(x, 3.4) , ramp=SKIN)
                c.put(fill([(x - bw - .5, top), (x + bw + .5, top), (x + bw, kn), (x + bw - .6, end), (x - bw + .6, end), (x - bw, kn)]), 7, cyl(x, bw + 1) - .22 * (np.abs(Y - kn - (X - x) * .3) < 1) - .1 * (up > 0))
                if full: c.put(fill([(x - 4.6, end - 2), (x + 4.6, end - 2), (x + 3.7, by - 3), (x + 4.2, by), (x - 4.2, by), (x - 3.7, by - 3)]), 8, cyl(x, 6) * .55 + .12 * (np.abs(Y - end + .5) < 1), ramp=SHOE)
            else: c.put(fill([(x - 2.3, top), (x + 2.3, top), (x + 2.1, by - 2), (x - 2.1, by - 2)]), 2, cyl(x, 3.2), ramp=SKIN)
            if robe or who == 'beggar': c.put(fill([(x - 3.4, by - 3.4), (x + 3.4, by - 3.4), (x + 3.8, by), (x - 3.8, by)]), 8, cyl(x, 5) * .7 + (.2 if up > 3 else 0), ramp=SHOE)
    arm = lambda d: -sw * d  # the arm goes against the leg: + is swung back, towards us, - forward, half hidden by the body
    hand = {}
    def one_arm(d):
        k = arm(d); s0 = sh - 2.2; y1 = 60 + (-3 * max(0, -k)) + 1.2 * max(0, k); o = CX + d * (sh + (2.6 if robe else 2.2) + .6 * k)
        if robe:  # wide sleeves, the hand just out of the cuff
            hx, hy = CX + d * (sh + 2.2), y1 + 4 + dy; c.put(fill([(hx - 2.4, hy - 4), (hx + 2.4, hy - 4), (hx + 2, hy + 1), (hx, hy + 2.4), (hx - 2, hy + 1)]), 2, cyl(hx, 3.4), ramp=SKIN)
            m = fill([Pt(d * (s0 - 3), 28.5), Pt(d * (s0 + 1.8), 31), Pt(d * (sh + 3.2), 41), Pt(d * (sh + 6.4), y1 - 3), Pt(d * (sh + 5), y1 + 2), Pt(d * (sh - 2.6), y1 + 2.4), Pt(d * (sh - 3.8), y1 - 5), Pt(d * (s0 - 3.5), 42)])
            c.put(m, 3, cyl(CX + d * (sh + .5), 8) - .2 * (np.abs((X - CX) * d - sh - (Y - 46) * .13) < .8) * (Y > 40) - .16 * (np.abs(Y - 45 - (X - CX) * d * .3) < .8)); cuff = m & (Y > y1 - .8 + dy) & (c.l != 14); c.p[cuff] = 4; c.l[cuff] = 70 - 26 * (X[cuff] > CX + d * sh)
        else:
            hx, hy = o + d * .4, y1 + 3 + dy; bare = who == 'saber'; ragged = who == 'beggar'
            c.put(fill([(hx - 2.6, hy - 4), (hx + 2.6, hy - 4), (hx + 2.6, hy + 1), (hx, hy + 3.2), (hx - 2.6, hy + 1)]), 2, cyl(hx, 3.6), ramp=SKIN); w = 3.4 if woman else 4.1
            m = fill([Pt(d * (s0 - 3.4), 29), Pt(d * (s0 + 1.8), 30.5), (o + d * 1.8, 42 + dy), (o + d * (w - .8), y1 - 4 + dy), (o + d * (w - .8), y1 + dy), (o - d * (w - 1), y1 + dy), (o - d * (w - .2), 46 + dy), Pt(d * (s0 - 3.4), 40)])
            if bare: c.put(m, 2, cyl(o - d, 6) - .18 * (np.abs(Y - 44 - dy) < .8), ramp=SKIN); c.put(m & (Y > y1 - 9 + dy), 4, cyl(o, 5) * .8 - .2 * (np.floor(Y) % 3 == 0))
            else: c.put(m & ((Y < y1 - 7 + dy) if ragged else True), 3, cyl(o - d, 6) - .2 * (np.abs(Y - 45 - dy - (X - o) * .4) < .8)); 
            if ragged: k2 = m & (Y >= y1 - 7 + dy); c.put(k2, 2, cyl(o, 5), ramp=SKIN)
            elif not bare: c.put(m & (Y > y1 - 6 + dy), 4, cyl(o, 5) * .7)
        hand[d] = (hx, hy)
    for d in (-1, 1):
        if arm(d) < -.05: one_arm(d)
    # the coat below the belt
    ws = 1.5 * np.sin(a) if walk else 0; t2 = np.sin(2 * a) if walk else 0
    end = {'robe': 95.5, 'heroine': 78, 'swordsman': 71, 'saber': 68, 'beggar': 69}[who]; hw = {'robe': 14.5 + abs(sw) * 1.2, 'heroine': 11.5, 'swordsman': 12, 'saber': 12, 'beggar': 12}[who]
    if sit is None or not robe:
        e2 = min(end, 72) if sit is not None else end
        m = fill([Pt(-wa + .3, 52), Pt(wa - .3, 52), Pt(hip, 60), (CX + hw - .8 + ws, (60 + e2) / 2 + 6), (CX + hw + ws, e2 - 1), (CX + 4 + ws, e2 + 1.2), (CX - 4 + ws, e2 + 1.2), (CX - hw + ws, e2 - 1), (CX - hw + .8 + ws, (60 + e2) / 2 + 6), Pt(-hip, 60)])
        u = (X - CX - ws * np.clip((Y - 56) / 40, 0, 1)) / (wa + (hw - wa) * np.clip((Y - 54) / (e2 - 54), 0, 1)); fold = np.abs(((u * 2.6 + 10.5 + t2 * .12) % 1) - .5)
        c.put(m, 3, .8 - .42 * np.abs(u) ** 2 - .08 * u - .42 * (fold < .1) * (Y > 60) + .1 * ((fold > .1) & (fold < .22)))
        c.dark(m & (np.abs(X - CX - (4 if front else 0) - ws * np.clip((Y - 56) / 40, 0, 1)) < .6) & (Y > (70 if robe else 62)), .25)   # the slit up the back
        if robe: h = m & (Y > e2 - 2.6) & (c.p == 3); c.p[h] = 4; c.l[h] = 62
    # the back itself
    m = fill([Pt(-4.5, 26.6), Pt(4.5, 26.6), Pt(sh - 3, 28.6), Pt(sh - .4, 32), Pt(sh - 1.2, 41), Pt(wa, 50), Pt(wa, 55), Pt(-wa, 55), Pt(-wa, 50), Pt(-sh + 1.2, 41), Pt(-sh + .4, 32), Pt(-sh + 3, 28.6)])
    blade = 0 if front else .13 * np.exp(-((np.abs(X - CX) - 6) / 3) ** 2 - ((Y - 38 - dy) / 5) ** 2)
    c.put(m, 3, .74 - .4 * np.abs((X - CX) / (sh + 1)) ** 2.4 - .08 * (X - CX) / sh + blade - .24 * (np.abs(np.abs(X - CX) - 3 - (50 + dy - Y) * .32) < .7) * (Y > 42 + dy)); front or c.dark(m & (np.abs(X - CX) < .6) & (Y > 33 + dy), .45)
    if who == 'beggar':
        for x0, y0, x1, y1 in ((-7, 36, -2, 41), (3, 43, 8, 48)): b = (X > CX + x0) & (X < CX + x1) & (Y > y0 + dy) & (Y < y1 + dy) & m; c.put(b, 7, .7, False); c.dark(b & ~nd.binary_erosion(b, CROSS), .3)
    if front:  # the throat, the inner collar, the robe crossed left over right
        c.put(fill([Pt(-4.6, 25), Pt(4.6, 25), Pt(.8, 35)], False), 2, .7 - .04 * (Y - 26 - dy), False, SKIN); c.put(fill([Pt(-6.2, 25.4), Pt(-4, 25.4), Pt(.6, 33.4), Pt(4, 25.4), Pt(6.2, 25.4), Pt(1, 38)], False), 5, .8, False)
        c.put(fill([Pt(6.8, 26), Pt(4.6, 26), Pt(-8.2, 50.6), Pt(-5, 50.6)], False) & m, 4, .8 - .02 * (Y - 26), False); c.put(fill([Pt(-7, 26), Pt(-4.8, 26), Pt(1.4, 36.4), Pt(0, 39)], False) & m, 4, .72, False)
        c.dark(m & (np.abs((X - CX - 7.4) + (Y - 26 - dy) * .5) < .5) & (c.p == 3), .3)
    else:
      col = fill([Pt(-5.2, 25.6), Pt(5.2, 25.6), Pt(6.6, 28.8), Pt(3, 30.6), Pt(-3, 30.6), Pt(-6.6, 28.8)]); c.put(col, 4 if who != 'beggar' else 7, .75)  # the collar round the nape
    for d in (-1, 1):
        if arm(d) >= -.05: one_arm(d)
    if sit is None or True:  # the sash, its knot and the two ends
        b = fill([Pt(-wa - .6, 51.4), Pt(wa + .6, 51.4), Pt(wa + .8, 56.4), Pt(-wa - .8, 56.4)], False); c.put(b & ~((X < CX - wa - .4) | (X > CX + wa + .4)), 6, cyl(CX, wa + 1) - .25 * (np.abs(Y - 54 - dy) < .6))
        if sit is None and who in ('robe', 'heroine', 'swordsman'):
            n = {'robe': 24, 'heroine': 18, 'swordsman': 12}[who]
            for d in (-1, 1): kx = 4 if front else 0; e = CX + kx + d * (2.4 if front else 3.4) + ws * 1.4 + (t2 * .8); c.put(fill([(CX + kx + d * .4, 55 + dy), (CX + kx + d * 2.8, 55 + dy), (e + d * 1.6, 55 + n), (e - d * 1.6, 56.5 + n)], False), 6, .75 - .3 * (d > 0))
            c.put(fill([Pt(kx - 3, 52), Pt(kx + 3, 52), Pt(kx + 3.4, 54.5), Pt(kx + 2, 57.4), Pt(kx - 2, 57.4), Pt(kx - 3.4, 54.5)]), 6, cyl(CX + kx, 4))
    # long hair, for those who wear it: straight down the middle of the back, the tip swaying
    n = 40
    if front:  # in front only two locks over the shoulders
        for d in (-1, 1):
            for j in range(27):
                xx = int(CX + d * (7.6 + .8 * np.sin(j * .2)) + np.sin(a - j * .12) * j * .05); w = 2 if j < 20 else 1
                for q in range(xx - w, xx + w + 1): c.hair[int(round(22 + dy)) + j, q] = 9 if abs(q - xx) == w else 34 if q == xx and j % 9 < 6 else 20
        n = 0
    for j in range(n):
        t = j / n; w = 7.4 * (1 - t ** 3) + 1.2; x = CX + (1.6 * np.sin(a - t * 2.4) if walk else .7 * np.sin(i * 1.57 - t * 3)) * t * 1.3; y = int(round(23 + dy)) + j; A, B = int(round(x - w)), int(round(x + w)) - 1
        for q in range(A, B + 1): c.hair[y, q] = 9 if q in (A, B) or j == n - 1 else 36 if (q - A) % 4 == 2 and (j + q) % 11 < 8 else 26 if (q - A) % 4 == 1 else 17
    if sit is not None:  # cross-legged from behind: the skirt of the robe spread round, a knee out on either side
        f = sit; sh_ = lambda A: np.concatenate([np.zeros((24 + f,) + A.shape[1:], A.dtype), A[:H - 24 - f]]); c.p, c.l, c.rgb, c.hair = (sh_(v) for v in (c.p, c.l, c.rgb, c.hair)); cut = Y > 88; c.p[cut] = 0; c.hair[Y > 91] = 0
        part = 3 if robe or woman else 7
        for d in (-1, 1): k = ((X - CX - d * 13) / 13) ** 2 + ((Y - 95 - d * (X - CX - d * 13) * .12) / 6.6) ** 2 < 1; c.put(k, part, .8 - .06 * (Y - 88) - .03 * np.abs(X - CX - d * 13))
        k = ((X - CX) / 15) ** 2 + ((Y - 92) / 9.5) ** 2 < 1; k &= Y > 80; u = np.abs((((X - CX) / 15 * 2.6 + 10.5) % 1) - .5); c.put(k, 3, .78 - .3 * np.abs((X - CX) / 15) ** 2 - .35 * (u < .1) * (Y > 86)); hand = {d: (CX + d * 14, 88) for d in (-1, 1)}
        b = (np.abs(X - CX) < wa + .5) & (Y > 77 + f) & (Y < 82 + f); c.put(b, 6, cyl(CX, wa + 1))
        for x in range(int(CX - 6), int(CX + 7)):
            for y in range(76, 90): c.hair[y, x] = max(c.hair[y, x], 0)
    return c.out(), [round((hand[1][0] - FX) / 1.5, 1), round((hand[1][1] - FY) / 1.5, 1)], [47, int(round(29 + dy)) + (24 + sit if sit is not None else 0)]

T, M = (Image.open(D + k + '.png').convert('RGBA') for k in ('tall', 'tall_map')); T, M = np.array(T)[:5 * H], np.array(M)[:5 * H]; TB, MB = (np.zeros((10 * H,) + T.shape[1:], 'uint8') for _ in 'ab'); hands, necks = [], []
for r, who in enumerate(('robe', 'heroine', 'swordsman', 'saber', 'beggar')):
    hs, ns = [], []
    for i in range(26):
        if 16 <= i < 24: hs.append(hs[0]); ns.append(ns[0]); continue  # blows and spells are drawn from the side
        (a, m), h, n = back(who, i, i - 24 if i > 23 else None); TB[r * H:(r + 1) * H, i * W:(i + 1) * W] = a; MB[r * H:(r + 1) * H, i * W:(i + 1) * W] = m; ns.append(n); hs.append(h)
    hands.append(hs[:24]); necks.append(ns)
for r, who in enumerate(('robe', 'heroine', 'swordsman', 'saber', 'beggar'), 5):
    hs, ns = [hands[r - 5][0]] * 24, [necks[r - 5][0]] * 26
    for i in range(16): (a, m), hs[i], ns[i] = back(who, i, front=True); TB[r * H:(r + 1) * H, i * W:(i + 1) * W] = a; MB[r * H:(r + 1) * H, i * W:(i + 1) * W] = m
    hands.append(hs); necks.append(ns)
Image.fromarray(np.concatenate([T, TB])).save(D + 'tall.png', optimize=True); Image.fromarray(np.concatenate([M, MB])).save(D + 'tall_map.png', optimize=True)

# ---- the back of every head: one skull, the hair combed as its owner wears it, the owner's own hat
NAMES = 'abbot alchemist beggar blacksmith boatman bookboy child constable demonlord doctor drunkard elder fairy fortune general granny herbalist hermit hunter immortalboy innkeeper maid nun peddler princess scholar storyteller swordsman taoist teahouse heroine'.split()
KIND = dict(abbot='bald', alchemist='knot', beggar='mess', blacksmith='scarf', boatman='straw', bookboy='two', child='two', constable='cap', demonlord='loose', doctor='knot', drunkard='mess', elder='knot', fairy='high', fortune='square', general='helm', granny='low', herbalist='low',
            hermit='blind', hunter='wolf', immortalboy='two', innkeeper='scarf', maid='two', nun='cap', peddler='band', princess='gold', scholar='knot', storyteller='cap', swordsman='straw', taoist='knot', teahouse='low', heroine='tail')
BLACK = [(17, 14, 21), (30, 26, 37), (47, 41, 56), (74, 66, 86)]; GREY_ = [(62, 60, 66), (104, 102, 108), (146, 144, 150), (190, 188, 194)]; WHITE = [(104, 110, 124), (158, 164, 178), (204, 208, 218), (240, 242, 248)]
WOOD = [(52, 32, 18), (104, 68, 36), (160, 112, 62), (206, 160, 98)]; GOLD = [(96, 62, 18), (168, 120, 36), (222, 178, 66), (255, 232, 150)]; RED = [(86, 16, 22), (148, 30, 34), (198, 54, 50), (236, 110, 90)]
y, x = np.mgrid[:HC, :HC] + .5; C0 = 30.5
def head(name, front):
    k = KIND[name]; o = np.zeros((HC, HC, 4), 'uint8'); hm = np.zeros((HC, HC), bool); small = name in ('child', 'bookboy', 'immortalboy'); top = 29; rx = 10.8 if not small else 11.8
    def put(m, R, t, hair=False, line=True):
        R = np.array(R); o[m, :3] = R[np.clip(np.round(np.broadcast_to(t, m.shape) * (len(R) - 1)), 0, len(R) - 1).astype(int)][m]; o[m, 3] = 255; hm[m] = hair
        if line: e = m & ~nd.binary_erosion(m, CROSS); o[e, :3] = (R[0] * .55).astype('uint8')
    F = lambda p, soft=True: fill(p, soft, (HC, HC)); ell = lambda a, b, r, q: ((x - a) / r) ** 2 + ((y - b) / q) ** 2 < 1; sphere = lambda a, b, r, q: .82 - .55 * (((x - a) / r) ** 2 + ((y - b) / q) ** 2) - .14 * (x - a) / r
    skin = SKIN if name not in ('blacksmith', 'boatman', 'peddler', 'beggar') else SKIN * .86; R = WHITE if name in ('elder', 'granny', 'hermit') else GREY_ if name in ('beggar', 'doctor', 'herbalist') else BLACK
    put(F([(C0 - 4, 42), (C0 + 4, 42), (C0 + 4.4, 54), (C0 - 4.4, 54)], False), skin, .62 - .07 * np.abs(x - C0) - .25 * (y < 52))
    for d in (-1, 1): put(ell(C0 + d * (rx - .3), 40, 2.1, 3.1), skin, .7 - .2 * (d > 0))
    skull = F([(C0, top), (C0 + rx * .72, top + 2.6), (C0 + rx, top + 10), (C0 + rx * .86, top + 17), (C0 + rx * .42, top + 21.6), (C0, top + 22.4), (C0 - rx * .42, top + 21.6), (C0 - rx * .86, top + 17), (C0 - rx, top + 10), (C0 - rx * .72, top + 2.6)])
    if k == 'bald': put(skull, skin, sphere(C0 - 1, 36, 14, 15) + .06); return o, hm
    th = np.arctan2(x - C0, y - top + 3); combed = .62 - .4 * np.abs((x - C0) / rx) ** 2.5 + .34 * np.exp(-((y - top - 6.5 - np.abs(x - C0) * .22) / 1.9) ** 2) - .012 * (y - top) + .13 * np.sin(th * 30) + .06 * np.sin(th * 17 + 1)
    down = .56 - .4 * np.abs((x - C0) / rx) ** 2.5 + .34 * np.exp(-((y - top - 7 - np.abs(x - C0) * .2) / 1.9) ** 2) + .14 * np.sin((x - C0) * 1.9 + np.sin(y * .3))
    put(skull, R, down if k in ('loose', 'blind', 'tail', 'low') else combed, True)
    nk = lambda a, b, r, q: put(ell(a, b, r, q), R, sphere(a - .6, b - .6, r, q) - .2 * (np.abs(y - b - (x - a) * .3) < .6), True)
    f = front.astype(int); on = f[..., 3] > 0; yy = np.where(on.any(1))[0][0]
    if k in ('scarf', 'cap', 'square', 'helm', 'wolf', 'straw'):  # the hat's own colours, read off the front
        sk = (f[..., 0] > f[..., 2] + 40) & (f[..., 0] > 140) if name in ('blacksmith', 'nun') else on & False; q = f[on & ~sk & (np.arange(HC)[:, None] < yy + 11) & (np.arange(HC)[:, None] > yy + 1)][:, :3]; q = q[np.argsort(q.sum(1))]; HT = [q[int(len(q) * v)] for v in (.12, .4, .7, .93)]; HT[0] = HT[0] * .8
    if k == 'knot': nk(C0, top - 2.4, 5.2, 5); put(F([(C0 - 3.4, top + .6), (C0 + 3.4, top + .6), (C0 + 3.4, top + 3), (C0 - 3.4, top + 3)], False), GOLD if name == 'elder' else [(20, 40, 38), (40, 78, 72), (72, 122, 110), (140, 186, 170)] if name == 'scholar' else WOOD, .6); put((np.abs(y - top + 2.6 + (x - C0) * .3) < .6) & (np.abs(x - C0) < 7) & (np.abs(x - C0) > 3), WOOD, .8, line=False)
    if k == 'mess':
        nk(C0 + .6, top - 1.6, 4.2, 3.4)
        for a, b, n in ((-10, 5, -1), (-6, 1, -1), (9, 4, 1), (5, 0, 1), (-11, 13, -1), (11, 14, 1)):
            for j in range(4): X_, Y_ = int(C0 + a + n * j * .8), int(top + b - j * .7); o[Y_, X_] = (*np.array(R)[1], 255); hm[Y_, X_] = True
    if k == 'two':
        for d in (-1, 1): nk(C0 + d * 9.4, top + .8, 4.6, 4.4); put(ell(C0 + d * 7.4, top + 4, 2.4, 1.5), RED if name != 'bookboy' else [(30, 50, 80), (50, 84, 130), (90, 130, 180), (150, 190, 230)], .65)
        o[(np.abs(x - C0) < .6) & skull & (y > top + 1.5) & (y < top + 19), :3] = np.array(R[0])  # the parting
    if k in ('high', 'gold'):
        nk(C0 - 4, top - 1.6, 4, 3.6); nk(C0 + 4, top - 1.6, 4, 3.6); nk(C0, top - 4.4, 4, 4); G = GOLD if k == 'gold' else [(120, 130, 150), (170, 180, 200), (214, 222, 236), (250, 252, 255)]
        put(F([(C0 - 7, top + 2), (C0 + 7, top + 2), (C0 + 5, top + 4.4), (C0 - 5, top + 4.4)], False), G, .7)
        for d in (-1, 1): put((np.abs(y - top - 1 + d * (x - C0) * .35) < .8) & (d * (x - C0) > 6) & (d * (x - C0) < 11.5), G, .8, line=False); put((np.abs(x - C0 - d * 10.5) < .6) & (y > top) & (y < top + (9 if k == 'gold' else 5)), G, .6 + .4 * (np.floor(y) % 2), line=False)
    if k == 'low':
        nk(C0, top + 15.5, 6, 5); put((np.abs(y - top - 15 + (x - C0) * .3) < .7) & (np.abs(x - C0) < 9), WOOD if name != 'teahouse' else GOLD, .8, line=False)
        if name == 'teahouse': put(ell(C0 + 6, top + 10, 2.8, 2.6), RED, sphere(C0 + 6, top + 10, 3, 3))
    if k == 'tail': put(ell(C0, top + 5, 4.4, 2.6), RED, .65); put(F([(C0 - 3, top + 6), (C0 + 3, top + 6), (C0 + 5, top + 16), (C0 + 3.4, top + 27), (C0, top + 32), (C0 - 3.4, top + 27), (C0 - 5, top + 16)]), R, .56 - .3 * np.abs((x - C0) / 5) ** 2 + .2 * np.sin((x - C0) * 2.1), True); [put(F([(C0 + d * 2, top + 5), (C0 + d * 4, top + 5), (C0 + d * 8, top + 17), (C0 + d * 6, top + 18)], False), RED, .5 + .15 * d) for d in (-1, 1)]
    if k == 'blind': b = skull & (np.abs(y - top - 11) < 2); put(b, [(28, 40, 58), (44, 62, 88), (70, 94, 128), (110, 138, 170)], .55); put(ell(C0, top + 11, 2.4, 2.2), [(28, 40, 58), (44, 62, 88), (70, 94, 128), (110, 138, 170)], .7); [put(F([(C0 + d, top + 12), (C0 + d * 2.6, top + 12), (C0 + d * 5, top + 21), (C0 + d * 3, top + 21.6)], False), [(28, 40, 58), (44, 62, 88), (70, 94, 128), (110, 138, 170)], .5) for d in (-1, 1)]
    if k == 'band': b = skull & (np.abs(y - top - 8 + np.abs(x - C0) * .1) < 1.8); put(b, WOOD, .55 - .02 * np.abs(x - C0))
    dome = skull | F([(C0 - rx - .8, top + 11), (C0 - rx * .8, top + 1), (C0, top - 2), (C0 + rx * .8, top + 1), (C0 + rx + .8, top + 11)])
    if k in ('scarf', 'cap', 'helm', 'wolf'):
        b = dome & (y < top + (12.5 if k != 'wolf' else 14) + (np.abs(x - C0) * -.12)); put(b, HT, sphere(C0 - 2, top + 5, 15, 14) + .05 - .3 * (np.abs(x - C0) < .6) * (k == 'cap')); 
        if k in ('cap', 'helm'): r = b & (y > top + 9.2 - np.abs(x - C0) * .12); put(r, HT if k == 'cap' else GOLD, .42 if k == 'cap' else .5)
    if k == 'scarf': put(ell(C0, top + 11.6, 3, 2.4), HT, .7); [put(F([(C0 + d * .6, top + 12), (C0 + d * 3, top + 12), (C0 + d * 6, top + 20), (C0 + d * 3, top + 21)], False), HT, .55 - .12 * d) for d in (-1, 1)]
    if k == 'square': put(F([(C0 - 9.5, top - 4), (C0 + 9.5, top - 4), (C0 + 11.6, top + 10), (C0 - 11.6, top + 10)], False), HT, .62 - .35 * np.abs((x - C0) / 12) ** 2 - .3 * (np.abs(np.abs(x - C0) - 4) < .6)); [put(F([(C0 + d * 1.5, top + 9), (C0 + d * 4.5, top + 9), (C0 + d * 5.5, top + 23), (C0 + d * 2.5, top + 23)], False), HT, .5 - .1 * d) for d in (-1, 1)]
    if k == 'helm': put(F([(C0 - rx, top + 11), (C0 + rx, top + 11), (C0 + rx + 2, top + 21), (C0 - rx - 2, top + 21)], False), HT, .55 - .3 * np.abs((x - C0) / 13) ** 2 - .25 * (np.floor(y) % 3 == 0)); put(F([(C0 - 1, top - 1), (C0 - 2.6, top - 8), (C0 + 1, top - 10), (C0 + 3, top - 5), (C0 + 2.6, top + 6), (C0, top + 9), (C0 - 2.4, top + 4)]), RED, .7 - .1 * (x - C0) / 3 - .2 * (np.floor(x) % 2))
    if k == 'wolf':
        for d in (-1, 1): put(F([(C0 + d * 3.5, top + 1), (C0 + d * 7.5, top - 6), (C0 + d * 10.5, top + 4)], False), HT, .6)
        put(F([(C0 - 7, top + 12), (C0 + 7, top + 12), (C0 + 4.6, top + 20), (C0, top + 24), (C0 - 4.6, top + 20)]), HT, .6 + .2 * np.sin(x * 1.7 + y * .6) - .3 * np.abs((x - C0) / 8))
    if k == 'straw':  # a cone of plaited straw, seen a little from above
        ST = [(92, 62, 26), (150, 108, 48), (198, 152, 78), (232, 194, 118)]; ang = np.arctan2(y - top + 6, (x - C0) * .45); put(F([(C0, top - 5), (C0 + 8, top + .6), (C0 + 19.5, top + 9), (C0 + 13, top + 12.4), (C0, top + 13.6), (C0 - 13, top + 12.4), (C0 - 19.5, top + 9), (C0 - 8, top + .6)]), ST, .74 - .25 * (x - C0) / 19 - .02 * (y - top) + .14 * np.sin(ang * 34) - .2 * (np.floor(np.hypot((x - C0) * .5, y - top + 6)) % 5 == 0))
    return o, hm
A = np.array(Image.open(D + 'heads.png').convert('RGBA'))
for i, n in enumerate(NAMES):
    o, hm = head(n, A[:HC, i * HC:(i + 1) * HC]); s = slice(i * HC, (i + 1) * HC); A[HC:2 * HC, s] = o; A[3 * HC:, s] = np.where((hm & (o[..., 3] > 0))[..., None], 255, 0)
Image.fromarray(A).save(D + 'heads.png', optimize=True)
print(json.dumps(hands, separators=(',', ':'))); print(json.dumps(necks, separators=(',', ':')))
