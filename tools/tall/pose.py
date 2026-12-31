# Builds the people of the game from the CC0 "Xianxia Pixel Pack" by willYEE, every one of them from one and the same set of figures, so
# whoever turns or walks away stays the same person: img/xp/tall.png + tall_map.png, a row for each body without its head (see BODIES),
# and img/xp/heads.png, the heads cut from the pack's portraits. Weapons are taken out of the hands (the game draws its own),
# every pixel gets the part id the game recolours by (see src/tall.js) and the figure is enlarged to the sheet's scale.
#   python3 -I tools/tall/pose.py <pack folder> <out folder>
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
P, OUT = sys.argv[1].rstrip('/') + '/characters/', sys.argv[2].rstrip('/') + '/'
W, H, FX, FY, Z = 104, 106, 46, 102, 1.3
A, B = 'xf_hero_fanscholar_', 'xf_hero_heroine_'
RNG = {1: (8, 74), 2: (13, 238), 3: (117, 205), 4: (14, 109), 6: (8, 74), 7: (5, 74), 8: (8, 205)}
# file, cell width, frame, body column, foot row, boxes to clear, (weapon hand)
def F(f, cw, k, cx, fy, box=(), hand=None): return f, cw, k, cx, fy, box, hand
wa, ia = 'smooth/' + A + 'walk', 'smooth/' + A + 'idle'
wb, ib = 'smooth/' + B + 'walk', 'smooth/' + B + 'idle'
c = lambda s, n: 'smooth/' + s + n
MAN = [F(ia, 48, k, 24, 79, (), (31, 39)) for k in (24, 29, 34, 39)] + [F(wa, 60, k, 30, 79, (), (24, 43)) for k in range(12)] + [
    F(c(A, 'combo2'), 148, 3, 49, 82, [(0, 0, 44, 21)], (33, 23)), F(c(A, 'combo1'), 148, 7, 49, 82, [(79, 15, 148, 60)], (77, 34)),
    F(c(A, 'combo1'), 148, 6, 49, 82, [(79, 20, 148, 60)], (77, 32)), F(wa, 60, 5, 30, 79, (), (24, 43)),
    F(A + 'cast', 159, 0, 81, 73, (), (85, 21)), F(c(A, 'attack'), 85, 7, 28, 87, [(64, 10, 85, 48), (53, 10, 85, 30)], (62, 33)),
    F(c(A, 'combo1'), 148, 6, 49, 82, [(79, 20, 148, 60)], (77, 32)), F(c(A, 'combo2'), 148, 7, 49, 82, [(84, 15, 148, 50)], (82, 34))]
HW = [39, 37, 32, 32, 29, 26, 24, 25, 28, 31, 31, 36]
WOMAN = [F(ib, 58, k, 28, 78, (), (21, 45)) for k in (0, 3, 6, 9)] + [F(wb, 76, k, 36, 77, (), (HW[k], 43)) for k in range(12)] + [
    F(c(B, 'combo2'), 132, 1, 56, 94, [(0, 20, 39, 52)], (40, 50)), F(c(B, 'combo3'), 132, 4, 56, 94, [(90, 38, 132, 62)], (88, 50)),
    F(c(B, 'combo1'), 132, 2, 56, 94, [(83, 58, 132, 92), (0, 44, 61, 53)], (82, 66)), F(wb, 76, 8, 36, 77, (), (28, 43)),
    F(c(B, 'combo3'), 132, 2, 56, 94, [(0, 30, 49, 52), (40, 0, 90, 22)], (51, 41)), F(c(B, 'combo2'), 132, 4, 56, 94, [(88, 36, 132, 76), (80, 0, 132, 36)], (86, 46)),
    F(c(B, 'combo3'), 132, 3, 56, 94, [(82, 10, 132, 50), (50, 0, 132, 20)], (80, 43)), F(c(B, 'combo3'), 132, 4, 56, 94, [(90, 38, 132, 62)], (88, 50))]

def clean(im, woman, box, stick, hand):
    cut = np.zeros(im.shape[:2], bool)
    for x0, y0, x1, y1 in box: im[y0:y1, x0:x1] = 0; cut[y0:y1, x0:x1] = True
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; mx, mn = im[..., :3].max(2), im[..., :3].min(2); on = im[..., 3] > 127
    y, x = np.mgrid[:im.shape[0], :im.shape[1]]; top = np.where(on.any(1))[0][0]; J = np.ones((3, 3))
    if stick:
        if woman: gun = on & (mx - mn < 40) & (mx > 62) & (y > top + 28)                       # the grey blade and hilt
        else: gun = on & (r > b + 12) & (mx < 135) & (r > 42) & (r - b < 70) & (y > top + 17) & (y < top + 52)  # the folded fan, brown
        lab, n = nd.label(gun, J); size = nd.sum(gun, lab, range(1, n + 1)); gun = np.isin(lab, [i + 1 for i, s in enumerate(size) if s > (3 if woman else 9)])
        dark = on & (mx < 62) & (mx - mn < 26)
        if woman: gun |= dark & (x < hand[0] - 1) & (x > hand[0] - 9) & (abs(y - hand[1]) < 6)       # the pommel behind the hand
        blade = gun; gun = gun | (nd.binary_dilation(gun, J) & dark)                            # and its outline
        skin = (r > 130) & (r > b + 30); thin = on & ~gun & ~nd.binary_opening(on & ~gun, J) & nd.binary_dilation(blade, J, 4) & ~skin & (mx < 70); gun |= thin
        body = on & ~gun; solid = nd.binary_closing(np.pad(nd.binary_opening(body, J), 9), J, 3)[9:-9, 9:-9]
        ix = nd.distance_transform_edt(~body, return_distances=False, return_indices=True); hole = gun & solid
        im[hole] = im[ix[0][hole], ix[1][hole]]; im[gun & ~solid] = 0
    on = im[..., 3] > 127; lab, n = nd.label(on, J); size = nd.sum(on, lab, range(1, n + 1)); im[lab != 1 + int(np.argmax(size))] = 0
    rim = (im[..., 3] > 127) & nd.binary_dilation(cut) & ~((r > 130) & (r > b + 25)); im[rim, :3] = 12  # an outline where the weapon was cut away
    return im

def parts(im, woman, cx):
    r, g, b = (im[..., i] for i in range(3)); mx, mn = im[..., :3].max(2), im[..., :3].min(2); sat = (mx - mn) / np.maximum(1, mx)
    on = im[..., 3] > 127; y, x = np.mgrid[:im.shape[0], :im.shape[1]]; top = np.where(on.any(1))[0][0]; foot = np.where(on.any(1))[0][-1]
    skin = on & (r > b + 22) & (r > 95) & (g > b * .8) & (r - g < 95) & (g > 55); p = np.zeros(on.shape, int); p[on] = 4
    if woman:
        red = on & (r > 50) & (sat > .55) & ~skin; pink = red & (b > r * .55) & (r > 120)
        p[on & (mx <= 75) & (y > top + 37)] = 7; p[red] = 3; p[pink] = 6; p[on & (y > foot - 9) & (mx <= 90)] = 8
        belt = on & (mx <= 60) & ~red & (y > top + 30) & (y < top + 38); p[belt] = 6
        hair = on & ~red & ~skin & (y < top + 40) & (mx < 85) & nd.binary_dilation(y < top + 22, iterations=1); p[hair] = 1
        tail = on & ~red & ~skin & (mx < 75) & (y < top + 27); p[tail] = 1; p[red & (y < top + 14)] = 6                  # her ribbon
    else:
        light = on & (mx > 84) & (b >= r) & (sat < .4); purple = on & (b > r * 1.25) & (b > 34) & (sat > .32) & (mx < 130)
        p[on & (mx <= 60) & (y > top + 40) & ~purple] = 7; p[light] = 3
        tail = purple & (b - g > 28); p[purple] = 7; p[on & (x < cx - 8) & (y > top + 45) & (mx > 58) & ~skin] = 3; tail &= x > cx - 5; p[(purple & (y > top + 30) & (y < top + 39)) | (tail & (y >= top + 39) & (y < top + 58))] = 6; p[purple & (y <= top + 30)] = 4
        p[on & (y > foot - 5) & ~skin] = 8; p[on & ~skin & ((y < top + 6) | ((y < top + 17) & (mx < 84) & (b < r + 22)))] = 1
    p[skin] = 2
    edge = on & ~nd.binary_erosion(np.pad(on, 1), np.ones((3, 3)))[1:-1, 1:-1] & (mx < 90) & (p != 1) & (p != 8) & (p != 2); p[edge] = 4
    lum = (r * .3 + g * .59 + b * .11); out = np.zeros(on.shape)
    for k in RNG:
        m = p == k
        if m.any():
            lo, hi = SPAN[woman].get(k, (0, 255)); out[m] = np.clip((lum[m] - lo) / (hi - lo), 0, 1) * (RNG[k][1] - RNG[k][0]) + RNG[k][0]
    out[edge] = 14
    return p, out
SPAN = {False: {1: (5, 60), 2: (60, 200), 3: (62, 200), 4: (14, 80), 6: (24, 62), 7: (18, 55), 8: (0, 120)}, True: {1: (5, 60), 2: (60, 200), 3: (18, 84), 4: (14, 60), 6: (8, 60), 7: (6, 46), 8: (0, 120)}}

def epx(a):  # Scale2x on whole pixels, so edges stay hard
    q = np.pad(a, 1, mode='edge'); C, U, D, L, R = q[1:-1, 1:-1], q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]
    o = np.repeat(np.repeat(a, 2, 0), 2, 1); go = (U != D) & (L != R)
    o[::2, ::2] = np.where(go & (L == U), L, C); o[::2, 1::2] = np.where(go & (U == R), R, C); o[1::2, ::2] = np.where(go & (L == D), L, C); o[1::2, 1::2] = np.where(go & (D == R), R, C); return o

# ---- the other bodies: what to take out of the hands, and which cloth is which
Q = {k: v for k, v in json.load(open(P + '../pack.json'))['smooth_animations'].items()}
J3 = np.ones((3, 3))
def biggest(on): lab, n = nd.label(on, J3); return lab == 1 + int(np.argmax(nd.sum(on, lab, range(1, n + 1)))) if n else on
def disarm(im, who, idle=999, body_x=0):  # idle: the beggar's staff stands beyond this column
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; mx, mn = im[..., :3].max(2), im[..., :3].min(2); on = im[..., 3] > 127; y, x = np.mgrid[:on.shape[0], :on.shape[1]]
    skin = (r > 120) & (r > b + 30); top = np.where(on.any(1))[0][0]
    if who == 'beggar': gun = on & (g > r + 2) & (g > b + 14) | on & (x > idle) & (r < 120)
    else: gun = on & (mx - mn < .3 * mx) & (mx > 80) & (b >= r - 6) | (who == 'saber') & on & (r > 90) & (r > b * 2) & (g < r * .42)
    if who == 'swordsman': gun |= on & (r > 60) & (r > b * 1.7) & (g < r * .5) & (abs(x - body_x) > 11) & (y > top + 24) & (y < top + 48)  # the sash's ends, flying level both ways like a blade
    lab, n = nd.label(gun, J3); size = nd.sum(gun, lab, range(1, n + 1)); gun = np.isin(lab, [k + 1 for k, v in enumerate(size) if v > 7]); core = gun.copy()
    near = nd.binary_dilation(core, J3, 4) & skin & on; hand = (float(x[near].mean()), float(y[near].mean())) if near.any() else None
    gun |= nd.binary_dilation(gun, J3) & on & (mx < 74) & ~skin
    body = on & ~gun; solid = nd.binary_closing(np.pad(nd.binary_opening(body, J3), 9), J3, 4)[9:-9, 9:-9]
    ix = nd.distance_transform_edt(~nd.binary_opening(body, J3), return_distances=False, return_indices=True); hole = gun & solid
    im[hole] = im[ix[0][hole], ix[1][hole]]; im[gun & ~solid] = 0
    on = im[..., 3] > 127; thin = on & ~nd.binary_opening(on, J3) & nd.binary_dilation(core, J3, 3) & ~skin; im[thin] = 0
    im[~biggest(im[..., 3] > 127)] = 0; return im, hand
def cloth(im, who):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; mx, mn = im[..., :3].max(2), im[..., :3].min(2); on = im[..., 3] > 127; y, x = np.mgrid[:on.shape[0], :on.shape[1]]
    top = np.where(on.any(1))[0][0]; foot = np.where(on.any(1))[0][-1]; p = np.where(on, 4, 0); sat = (mx - mn) / np.maximum(1, mx); u = (y - top) / (foot - top)
    skin = on & (r > b + 30) & (r > 118) & (g > b * .85) & (r - g < 100) & (g > 60)
    if who == 'swordsman': p[on & (u < .6)] = 3; p[on & (u >= .6)] = 7; sash = on & (r > 70) & (r > b * 1.7) & (g < r * .5); p[sash & (u > .36) & (u < .62)] = 6; p[on & (u > .86) & (b < 60)] = 8
    if who == 'saber': p[on & (u < .62)] = 3; p[on & (u >= .57)] = 7; p[on & (u > .4) & (u < .57) & (mx < 58)] = 6; p[on & (r > 90) & (r > b * 2) & (g < r * .5)] = 6; p[on & (u > .87)] = 8
    if who == 'beggar': p[on & (u < .66)] = 3; p[on & (u >= .6) & (sat < .2)] = 7; p[on & (u > .42) & (u < .56) & (sat > .5) & ~skin] = 6
    p[skin] = 2; edge = on & ~nd.binary_erosion(np.pad(on, 1), J3)[1:-1, 1:-1] & (mx < 60) & (p != 8) & (p != 2); p[edge] = 4; l = r * .3 + g * .59 + b * .11; return p, l, edge
SPREAD = {}
def level(p, l, edge, who):
    out = np.zeros(p.shape)
    for k in (2, 3, 4, 6, 7, 8):
        m = (p == k) & ~edge
        if m.any(): lo, hi = SPREAD.setdefault((who, k), tuple(np.percentile(l[m], (4, 96)))); out[m] = np.clip((l[m] - lo) / max(8, hi - lo), 0, 1) * (RNG[k][1] - RNG[k][0]) + RNG[k][0]
    out[edge] = 14; return out

NECK = 17  # rows from the crown to the collar in the pack
def sway(q, x0, y0, wind, n, ph):  # long hair down the back, blown behind by the stride; its own layer, for those who wear it long
    for i in range(n):
        t = i / n; w = 7.5 * (1 - t ** 2.2) + .8; x = x0 - wind * t ** 1.4 - 2.2 * np.sin(t * 4.2 + ph) * t; a, b = int(round(x - w / 2)), int(round(x + w / 2))
        for X in range(a, b + 1):
            if 0 <= X < W and 0 <= y0 + i < H: q(X, y0 + i, 9 if X in (a, b) else 58 if (X - a) % 4 == 2 and i % 9 < 7 else 26)
def old(spec, woman):  # the fan scholar and the swordswoman, cut by hand
    f, cw, k, cx, fy, box, hand = spec; im = np.array(Image.open(P + f + '.png').convert('RGBA')).astype(int)[:, k * cw:(k + 1) * cw].copy()
    im = clean(im, woman, box, f in (ib, wb) if woman else f in (ia, A + 'cast'), hand); p, l = parts(im, woman, cx); return im, p, l, cx, hand
def new(who, f, k, dx=0):
    q = Q['xf_hero_' + f]; cw = q['cell'][0]; im = np.array(Image.open(P + 'smooth/xf_hero_' + f + '.png').convert('RGBA')).astype(int)[:, k * cw:(k + 1) * cw].copy()
    im, hand = disarm(im, who, 43 if f == 'staffbeggar_idle' else 999, q['body_x']); p, l, e = cloth(im, who)
    if who == 'swordsman' and hand: y, x = np.mgrid[:p.shape[0], :p.shape[1]]; p[(np.hypot(x - hand[0], y - hand[1]) < 5) & (p > 2) & (p != 6) & ~((im[..., 0] > im[..., 2] * 1.7) & (im[..., 1] < im[..., 0] * .5)) & (l > 20) & (im[..., 0] > im[..., 2] + 6)] = 2
    return im, p, level(p, l, e, who), q['body_x'] + dx, hand or (q['body_x'] + 14, q['foot_y'] - 38)
def crown(im, p, cx, who):  # the head: everything over the collar, and the hair hanging from it
    on = im[..., 3] > 127; y, x = np.mgrid[:on.shape[0], :on.shape[1]]; mx = im[..., :3].max(2); near = on & (abs(x - cx) < 14); rows = near.sum(1)
    top = np.where(rows > 0)[0][0]; band = on & (y < top + NECK - 3) & (y > top + 4); face = band & (p == 2)
    lab, n = nd.label(face, J3); k = 1 + int(np.argmin([abs(np.median(x[lab == i + 1]) - cx) + 200 / (lab == i + 1).sum() for i in range(n)])); hx = int(np.median(x[lab == k]))
    dark = on & (mx < 85) & (y < top + 40) & (x < hx - 2) & (p == 1); head = on & (y < top + NECK - 1) & (abs(x - hx) < 12) | dark | on & (p == 1) & (y < top + NECK + 4)
    head |= on & (y < top + NECK - 5) & (x < hx) & (x > hx - 24) & (p != 2) & ~nd.binary_dilation(on & (p == 2) & (x < hx - 11), J3, 2); return head, hx, top
def frame(im, p, l, cx, hand, who, i, z=Z, wear=None):
    on = im[..., 3] > 127; foot = np.where(on.any(1))[0][-1] + 1; head, hx, top = crown(im, p, cx, who)
    rgb = np.zeros((H, W, 4), 'uint8'); mp = np.zeros((H, W, 4), 'uint8'); idx = np.arange(on.size).reshape(on.shape); mask = on & ~head; Y, X = np.mgrid[:on.shape[0], :on.shape[1]]; mask &= nd.binary_opening(mask, np.ones((2, 3))) | (Y > top + NECK + 7) | (X > hx - 6); mask = np.where(mask, biggest(mask), False)
    p = np.where(p == 1, 4, p)
    # the pale under-robe: where it shows as a sliver along the hem it reads as a white fringe, so it becomes a dark fold of the robe; the wide panel loses its specks
    lower = p == 7; panel = nd.binary_opening(nd.binary_closing(np.pad(lower, 5), J3)[5:-5, 5:-5] & mask, np.ones((4, 6)))
    if who == 'robe': thin = lower & ~panel; l = np.where(thin, 30, l); p = np.where(thin, 3, p); inside = panel & nd.binary_erosion(mask, J3) & (p != 2); l = np.where(inside, np.maximum(nd.median_filter(l, 5), 40), l); p = np.where(inside, 7, p)
    code = np.where(mask, p * 256 + l.astype(int), 0); big = epx(epx(code)); src = epx(epx(np.where(mask, idx, -1)))
    v = (((np.arange(H) + .5 - FY) / z + foot) * 4).astype(int); u = (((np.arange(W) + .5 - FX) / z + cx) * 4).astype(int)
    V, U = np.meshgrid(v, u, indexing='ij'); ok = (V >= 0) & (U >= 0) & (V < big.shape[0]) & (U < big.shape[1]); C = np.where(ok, big[np.where(ok, V, 0), np.where(ok, U, 0)], 0); s = np.where(ok, src[np.where(ok, V, 0), np.where(ok, U, 0)], 0)
    m = C > 0; rgb[m, :3] = im.reshape(-1, 4)[s[m]][:, :3]; rgb[m, 3] = 255; mp[m, 0] = C[m] // 256 * 20; mp[m, 1] = C[m] % 256; mp[m, 3] = 255
    nx, ny = (hx - cx) * z + FX, (top + NECK - foot) * z + FY
    def hair(X, Y, v): rgb[Y, X] = (v, int(v * .9), int(v * .95), 255); mp[Y, X] = (20, v, mp[Y, X, 0], 255) if mp[Y, X, 3] else (20, v, 1, 255)
    LOCK = np.zeros((H, W), int)
    def lock(X, Y, v): LOCK[Y, X] = v
    sway(lock, nx - 7, int(ny - 8), 2 if i < 4 else 7 if i < 16 else 11, 38 if i < 16 else 33, i * 1.57 if i < 4 else i * 1.047)
    mp[..., 2] = LOCK; m = (LOCK > 0) & (mp[..., 3] == 0); mp[m, 3] = 255                      # blue: the brightness of the long hair over (or beside) the figure
    return rgb, mp, [round((hand[0] - cx) * z / 1.5, 1), round((hand[1] - foot) * z / 1.5, 1)], [round(nx), round(ny)]

def sitting(stand, f):  # cross-legged: the upper body of the standing figure over two knees under the robe
    A0, M0 = [np.zeros_like(a) for a in stand[:2]]; A0[24 - 0:86], M0[24:86] = stand[0][:62], stand[1][:62]; cx = FX + .5; y, x = np.mgrid[:H, :W]
    def blob(m, part, light):
        e = m & ~nd.binary_erosion(m, J3); l = np.where(e, 14, light); q = np.where(e, 4, part)
        A0[m] = np.stack([l, l, l, np.full(l.shape, 255)], -1)[m]; M0[m] = np.stack([q * 20, l, M0[..., 2], np.full(l.shape, 255)], -1)[m]
    drape = (abs(x - cx) < 15) & (y > 80) & (y < 99); blob(drape, 3, np.where((x - int(cx)) % 5 == 0, 135, 168))
    for d in (-1, 1): u, v = (x - (cx + d * 11)) / 14, (y - 94 - (x - cx - d * 11) * d * .16) / 7.4; blob(u * u + v * v < 1, 3, np.clip(192 - (v + .3) * 44 - abs(x - cx - d * 14) * .9 - (((x * 2 + y) % 11 == 0) & (v > -.4)) * 26, 117, 203).astype(int))
    if f: A0[1:84], M0[1:84] = A0[:83].copy(), M0[:83].copy()
    return A0, M0, [stand[3][0], stand[3][1] + 24 + f]

SW, SB, BG = 'swordsman_', 'saber_', 'staffbeggar_'
walk = lambda who, s, n=12: [new(who, s + 'walk', k) for k in range(n)]
four = lambda who, s: [new(who, s + 'idle', int(k * Q['xf_hero_' + s + 'idle']['frames'] / 4)) for k in range(4)]
BODIES = {  # stand x4, walk x12, strike x4 (raised, thrust, cut down, raised), cast x4
  'robe': lambda: [old(q, False) for q in MAN], 'heroine': lambda: [old(q, True) for q in WOMAN],
  'swordsman': lambda: four('swordsman', SW) + walk('swordsman', SW) + [new('swordsman', SW + a, k) for a, k in (('combo3', 2), ('attack', 5), ('combo2', 7), ('combo3', 2), ('combo2', 3), ('attack', 5), ('attack', 6), ('attack', 5))],
  'saber': lambda: four('saber', SB) + walk('saber', SB) + [new('saber', SB + a, k) for a, k in (('combo1', 2), ('combo1', 8), ('combo1', 8), ('combo1', 2), ('combo1', 1), ('combo1', 8), ('combo1', 8), ('combo1', 8))],
  'beggar': lambda: four('beggar', BG) + walk('beggar', BG) + [new('beggar', BG + a, k) for a, k in (('combo2', 0), ('combo2', 8), ('combo2', 2), ('combo2', 1), ('combo1', 1), ('combo2', 8), ('combo2', 8), ('combo2', 8))],
}
n = 26; S = np.zeros((len(BODIES) * H, n * W, 4), 'uint8'); M = S.copy(); hands, heads = [], []
def place(r, i, a, m): S[r * H:(r + 1) * H, i * W:(i + 1) * W] = a; M[r * H:(r + 1) * H, i * W:(i + 1) * W] = m
for r, (who, make) in enumerate(BODIES.items()):
    F4 = [frame(*q, who, i) for i, q in enumerate(make())]
    for i, q in enumerate(F4): place(r, i, *q[:2])
    sit = [sitting(F4[0], f) for f in (0, 1)]
    for f, q in enumerate(sit): place(r, 24 + f, *q[:2])
    hands.append([q[2] for q in F4]); heads.append([q[3] for q in F4] + [q[2] for q in sit])
S[S[..., 3] == 0] = 0
Image.fromarray(S).save(OUT + 'tall.png', optimize=True); Image.fromarray(M).save(OUT + 'tall_map.png', optimize=True)

# ---- heads: [outline of the head in the portrait], where its neck stands, and what the hat is not hair
HC, HAX, HAY, HS = 64, 30, 50, 24  # HS: rows from the skull's top to the chin, one size of head for everybody (a bun or a hat's peak not counted)
PORT = {
 'abbot': ([(48,0),(108,0),(108,60),(98,60),(96,74),(78,74),(66,58),(48,54)], (80,64)), 'alchemist': ([(24,0),(64,0),(78,16),(78,50),(70,62),(58,64),(40,48),(33,40),(33,18),(24,18)], (58,62)),
 'beggar': ([(34,0),(96,0),(96,40),(90,70),(76,70),(62,64),(50,58),(34,44)], (70,66)), 'blacksmith': ([(42,0),(102,0),(104,50),(98,64),(84,66),(70,64),(58,52),(42,50)], (78,64)),
 'boatman': ([(22,52),(22,40),(70,0),(84,0),(131,36),(118,45),(102,46),(100,62),(90,72),(76,70),(60,60),(54,48)], (78,68)), 'bookboy': ([(4,0),(68,0),(70,52),(62,64),(44,66),(28,62),(18,48),(8,24)], (44,66)),
 'child': ([(8,0),(98,0),(98,38),(90,60),(72,72),(50,72),(34,66),(28,60),(10,52)], (58,72)), 'constable': ([(38,50),(38,44),(42,0),(96,0),(96,34),(90,58),(78,66),(62,60),(48,58),(42,50),(40,62)], (68,64)),
 'demonlord': ([(36,0),(100,0),(98,60),(86,74),(72,74),(56,60),(46,58),(36,46)], (68,70)), 'doctor': ([(14,0),(94,0),(94,60),(88,78),(72,78),(58,66),(46,68),(40,60),(14,50)], (66,70)),
 'drunkard': ([(32,0),(110,0),(104,54),(90,68),(74,66),(56,54),(32,44)], (76,66)), 'elder': ([(34,0),(100,0),(98,60),(92,108),(76,112),(58,90),(52,66),(38,52)], (66,68)),
 'fairy': ([(28,0),(96,0),(94,60),(84,72),(72,70),(62,62),(54,66),(46,84),(40,80),(42,40),(28,34)], (70,70)), 'fortune': ([(52,0),(112,0),(112,56),(106,84),(92,84),(84,62),(62,58),(54,36)], (82,66)),
 'general': ([(30,0),(88,0),(90,56),(84,86),(64,86),(50,70),(38,60),(30,40)], (66,68)), 'granny': ([(10,0),(90,0),(90,50),(78,64),(62,66),(48,58),(10,56)], (64,64)),
 'herbalist': ([(20,0),(98,0),(98,50),(88,68),(76,66),(56,56),(20,40)], (74,66)), 'hermit': ([(28,0),(108,0),(110,70),(102,82),(96,72),(82,74),(66,62),(56,82),(36,86),(36,60),(28,60)], (78,70)),
 'hunter': ([(46,0),(106,0),(106,50),(100,72),(84,74),(66,60),(46,54)], (82,68)), 'immortalboy': ([(8,0),(84,0),(84,50),(74,66),(54,72),(38,66),(22,58),(8,56)], (54,70)),
 'innkeeper': ([(26,0),(94,0),(94,56),(84,70),(60,70),(44,60),(26,46)], (64,68)), 'maid': ([(18,0),(92,0),(90,50),(76,66),(60,68),(46,60),(34,56),(18,48)], (58,66)),
 'nun': ([(30,0),(98,0),(98,50),(88,68),(74,66),(56,56),(30,42)], (72,66)), 'peddler': ([(50,0),(118,0),(118,50),(108,68),(86,70),(66,62),(50,40)], (84,68)),
 'princess': ([(14,0),(82,0),(82,50),(66,74),(52,76),(40,62),(26,76),(14,76)], (50,72)), 'scholar': ([(28,0),(86,0),(86,50),(76,66),(62,66),(46,60),(34,40)], (60,64)),
 'storyteller': ([(34,0),(90,0),(92,60),(82,84),(70,80),(56,64),(36,44)], (68,68)), 'swordsman': ([(20,46),(20,36),(84,0),(92,0),(136,40),(134,50),(106,44),(104,60),(92,72),(78,70),(64,58),(44,58),(44,46)], (80,66)),
 'taoist': ([(34,0),(88,0),(88,50),(76,66),(62,66),(50,60),(36,40)], (58,66)), 'teahouse': ([(16,0),(102,0),(102,56),(90,74),(62,74),(48,62),(22,60),(16,40)], (64,72)),
}
HAT = {'blacksmith', 'boatman', 'constable', 'fortune', 'general', 'hunter', 'innkeeper', 'nun', 'storyteller', 'swordsman'}
def headcell(big, ax, ay, z, hat, name=''):  # one head, front and from behind, and the hair in each
    big = big.astype(float); pm = big.copy(); pm[..., :3] *= big[..., 3:] / 255; o = Image.new('RGBA', (HC, HC)); w, h = max(1, round(big.shape[1] * z)), max(1, round(big.shape[0] * z))
    ch = [np.array(Image.fromarray(pm[..., i].astype('float32')).resize((w, h), Image.LANCZOS if z < .9 else Image.NEAREST)) for i in range(4)]; a = np.maximum(ch[3], 1); sm = np.stack([np.clip(c / a * 255, 0, 255) for c in ch[:3]] + [np.where(ch[3] > 118, 255, 0)], -1)
    from PIL import ImageFilter
    im = Image.fromarray(sm.astype('uint8')); q = im.convert('RGB').filter(ImageFilter.UnsharpMask(1, 90, 1)) if z < .9 else im.convert('RGB'); c = np.dstack([np.array(q.quantize(28, dither=Image.Dither.NONE).convert('RGB')), sm[..., 3].astype('uint8')])
    F = np.zeros((HC, HC, 4), 'uint8'); x0, y0 = HAX - round(ax * z), HAY - round(ay * z); F0 = Image.new('RGBA', (HC, HC)); F0.alpha_composite(Image.fromarray(c), (max(0, x0), max(0, y0)), (max(0, -x0), max(0, -y0))); F = np.array(F0)
    on = biggest(F[..., 3] > 0); F[~on] = 0; e = on & ~nd.binary_erosion(np.pad(on, 1), nd.generate_binary_structure(2, 1))[1:-1, 1:-1]; f = F.astype(int); F[e, :3] = (f[e, :3] * .42).astype('uint8')
    r, g, b = (f[..., i] for i in range(3)); mx, mn = f[..., :3].max(2), f[..., :3].min(2); y, x = np.mgrid[:HC, :HC]; rows = np.where(on.any(1))[0]; t0 = rows[0]
    skin = on & (r > b + 18) & (r > 104) | on & (r > 200) & (g > 170) & (r >= b); hair = on & ~skin & ((mx < 92) & (mx - mn < 40)); 
    if hat: hair &= y > t0 + 13
    lab, n = nd.label(hair, J3); sz = nd.sum(hair, lab, range(1, n + 1)); hair = np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > 22])
    # from behind: the face, the beard and all below the hat are hair, in strands
    tone = f[on & ~skin & (y > t0 + (13 if hat else 3)) & (x < HAX)][:, :3]; tone = tone[tone.max(1) > 24] if len(tone) else np.array([[40, 34, 44]]); T = np.percentile(tone, (25, 45, 62, 78), axis=0) if len(tone) else np.array([[20, 16, 22], [40, 34, 44], [58, 50, 62], [76, 68, 80]])
    B = F.copy(); bald = not hat and not len(tone[tone.max(1) < 235]) or name == 'abbot'; brim = int(np.argmax(on.sum(1))) + 1 if name in ('boatman', 'swordsman') else t0 + (15 if hat else 0); wide = on.sum(1) > 13; s0 = np.where(wide)[0][0]
    face = on & (skin & (y > t0 + (7 if hat else 0)) | (y > max(brim, s0 + 3)) & (x > HAX - 15)) | on & hair & (y > max(brim, s0 + 3));
    if name in ('boatman', 'swordsman'): face &= (y > brim) & (abs(x - HAX) < 11); B[(y > brim) & ~face] = 0; s0 = brim - 6
    xs = np.where((face & (y > s0 + 6) & (y < s0 + 14)).any(0))[0]; mid = (xs[0] + xs[-1]) / 2; rx = (xs[-1] - xs[0]) / 2 + .5; cy = s0 + 10
    v = (y - cy) / (HAY - 4 - cy); shape = (abs(x - mid) / rx) ** 2.4 + np.maximum(0, v) ** 2.4 < 1; gone = (y > cy) & ~shape & (face | (y > cy + 6)); B[gone] = 0; face = face & ~gone | shape & (y > cy) & (y < HAY)
    nape = (abs(x - mid) < 4) & (y > HAY - 8) & (y < HAY + 2) & ~face; B[nape] = (188, 132, 100, 255); B[nape & (abs(x - mid) >= 3)] = (112, 70, 54, 255)
    if len(tone) and np.median(tone.max(1)) < 95: T = np.array([[20, 17, 25], [33, 29, 41], [50, 44, 60], [78, 70, 92]])  # black hair is black behind too
    if bald: T = np.array([[150, 100, 74], [190, 134, 100], [216, 160, 122], [232, 180, 142]])
    # combed up to the crown: strands run from the nape to the knot, a soft sheen across the back of the skull
    th = np.arctan2(x - mid, y - s0 + 5); sheen = np.exp(-(((y - s0 - 6) + abs(x - mid) * .25) / 2.6) ** 2); k = 1.25 + sheen * 1.3 - (abs(x - mid) / rx) ** 3 * 1.1 - np.maximum(0, v) * .5 + (0 if bald else (np.sin(th * 31 + np.sin(y * .5) * .8) + np.sin(th * 17 + 1)) * .3); k = np.clip(k, 0, 3).round().astype(int)
    B[face, :3] = T[k[face]].astype('uint8'); B[face, 3] = 255; on2 = B[..., 3] > 0; e = on2 & ~nd.binary_erosion(np.pad(on2, 1), nd.generate_binary_structure(2, 1))[1:-1, 1:-1]; B[e & face, :3] = (T[0] * .6).astype('uint8')
    return F, B, hair, (hair & on2) | face
NAMES = sorted(PORT) + ['heroine']; HD = np.zeros((4 * HC, len(NAMES) * HC, 4), 'uint8')
for i, k in enumerate(NAMES):
    if k in PORT:
        im = np.array(Image.open(P + f'xf_npc_{k}_neutral.png').convert('RGBA')); po = Image.new('L', (im.shape[1], im.shape[0])); from PIL import ImageDraw; ImageDraw.Draw(po).polygon(PORT[k][0], fill=255); im[np.array(po) == 0] = 0
        if k == 'demonlord': f = im.astype(float); m = f[..., :3].min(2) > 120; f[m, 1] *= .9; f[m, 2] *= .8; im = f.astype('uint8')  # warm the dead-white skin
        w = (im[..., 3] > 127).sum(1); top = np.where(w > w.max() * (.5 if k not in HAT else .62))[0][0]; chin = np.where(w > 4)[0]; chin = min(chin[-1], PORT[k][1][1] + 6)  # the chin, not the beard's end
        q = headcell(im, *PORT[k][1], (HS + (1.5 if k in ('child', 'bookboy', 'immortalboy') else -3 if k in ('boatman', 'swordsman', 'elder') else 2 if k in HAT else 0)) / (chin - top), k in HAT, k)
    else:
        spec = old(WOMAN[0], True); im, p, cx = spec[0], spec[1], spec[3]; head, hx, top = crown(im, p, cx, k); im = np.where((head | (p == 1))[..., None], im, 0).astype('uint8'); q = headcell(np.repeat(np.repeat(im, 1, 0), 1, 1), hx, top + NECK, Z * 1.12, False, k)
    for r, a in enumerate(q): HD[r * HC:(r + 1) * HC, i * HC:(i + 1) * HC] = a if a.ndim == 3 else np.where(a[..., None], 255, 0)
Image.fromarray(HD).save(OUT + 'heads.png', optimize=True)
print(json.dumps(hands)); print(json.dumps(heads)); print(' '.join(NAMES))
