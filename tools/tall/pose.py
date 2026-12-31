# Builds the sheet of the tall figure (img/xp/tall.png, tall_map.png): front and back are posed from front.png (one standing and one
# sitting cell for each, front_map.png beside it), the side view comes from the CC0 "Xianxia Pixel Pack" by willYEE:
# the fan scholar for the man, the swordswoman for the woman. Weapons are taken out of the hands (the game draws its own),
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
    F(c(A, 'combo1'), 148, 5, 49, 82, [(60, 56, 80, 76)], (61, 54)), F(wa, 60, 5, 30, 79, (), (24, 43)),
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

K, NECK = 1.22, 17  # the head, a little larger than the pack draws it: the front view is drawn with a large head
def sway(q, x0, y0, wind, n, ph):  # long hair down the back, blown behind by the stride
    for i in range(n):
        t = i / n; w = 7.5 * (1 - t ** 2.2) + .8; x = x0 - wind * t ** 1.4 - 2.2 * np.sin(t * 4.2 + ph) * t; a, b = int(round(x - w / 2)), int(round(x + w / 2))
        for X in range(a, b + 1):
            if 0 <= X < W and 0 <= y0 + i < H: q(X, y0 + i, 9 if X in (a, b) else 58 if (X - a) % 4 == 2 and i % 9 < 7 else 26)

def frame(spec, woman, i):
    f, cw, k, cx, fy, box, hand = spec; im = np.array(Image.open(P + f + '.png').convert('RGBA')).astype(int)[:, k * cw:(k + 1) * cw].copy()
    stick = f in (ib, wb) if woman else f in (ia, A + 'cast')
    im = clean(im, woman, box, stick, hand); p, l = parts(im, woman, cx); on = im[..., 3] > 127; foot = np.where(on.any(1))[0][-1] + 1
    y, x = np.mgrid[:on.shape[0], :on.shape[1]]; near = abs(x - cx) < 14; top = np.where((on & near & (p == 1)).any(1))[0][0]; face = on & (p == 2) & near & (y < top + NECK - 2)
    hx = int(np.median(x[face])); head = on & ((p == 1) | ((p == 2) & (abs(x - hx) < 9) & (y < top + NECK + 2)))
    lock = on & (((p == 1) & (x < hx + 10) & (y < top + (40 if woman else NECK))) | ((p == 6) & (y < top + 14))); lab, _ = nd.label(lock, np.ones((3, 3)))
    crown = lab == np.bincount(lab[(lab > 0) & (abs(x - hx) < 9)]).argmax(); head &= crown | (p == 2) ; head |= crown; p[on & (p == 1) & ~head] = 4; l[on & (p == 4) & ~head & (l < 14)] = 14
    rgb = np.zeros((H, W, 4), 'uint8'); mp = np.zeros((H, W, 4), 'uint8'); idx = np.arange(on.size).reshape(on.shape)
    def lay(mask, z, px, py, X0, Y0):
        code = np.where(mask, p * 256 + l.astype(int), 0); big = epx(epx(code)); src = epx(epx(np.where(mask, idx, -1)))
        for Y in range(H):
            for X in range(W):
                v, u = int(((Y + .5 - Y0) / z + py) * 4), int(((X + .5 - X0) / z + px) * 4)
                if v < 0 or u < 0 or v >= big.shape[0] or u >= big.shape[1] or big[v, u] == 0: continue
                q = big[v, u]; rgb[Y, X] = (*im.reshape(-1, 4)[src[v, u]][:3], 255); mp[Y, X] = (q // 256 * 20, q % 256, 0, 255)
    nx, ny = (hx - cx) * Z + FX, (top + NECK - foot) * Z + FY
    def hair(X, Y, v): rgb[Y, X] = (v, int(v * .9), int(v * .95), 255); mp[Y, X] = (20, v, 0, 255)
    walk = 4 <= i < 16
    lay(on & ~head, Z, cx, foot, FX, FY)
    if not woman: sway(hair, nx - 6.5 * K, int(ny - 9), 2 if i < 4 else 7 if walk else 11, 38 if i < 16 else 33, i * 1.57 if i < 4 else i * 1.047)
    lay(head, Z * K, hx, top + NECK, nx, ny)
    return rgb, mp, [round((hand[0] - cx) * Z / 1.5, 1), round((hand[1] - foot) * Z / 1.5, 1)], [round(nx), round(ny)]

# ---- front and back
HERE = __file__.rsplit('/', 1)[0] + '/'; FS, FM = (np.array(Image.open(HERE + n).convert('RGBA')) for n in ('front.png', 'front_map.png')); DX = FX - 33
def cell(row, col):
    o = [np.zeros((H, W, 4), 'uint8') for _ in range(2)]
    for t, S0 in zip(o, (FS, FM)): t[:, DX:DX + 56] = S0[row * 106:row * 106 + 106, col * 56:col * 56 + 56]
    return o
def pose(pair, back, s=0., bob=0, hem=0., hair=0.):  # s: the stride (+ the left foot lifted, - the right), hem and hair: how far they swing
    A0, M0 = pair; p = M0[..., 0] // 20; y, x = np.mgrid[:H, :W]; x = x - DX; on = A0[..., 3] > 0
    arm = [on & (y > 46) & (y < 74) & (x < 22 - (y > 58) * 1) & (p != 1), on & (y > 46) & (y < 74) & (x > 43) & ((x > 45) | (y < 60)) & (p != 1)]
    leg = [on & (y > 77) & (x < 34) & (((p != 3) & (p != 4)) | (y > 90)), on & (y > 77) & (x > 34) & (((p != 3) & (p != 4)) | (y > 90))]
    lock = on & (p == 1) & (y > 33); rest = on & ~(arm[0] | arm[1] | leg[0] | leg[1])  # the hair's first drawing stays under its swing, so nothing shows through
    out = [np.zeros_like(A0), np.zeros_like(M0)]
    def put(mask, f):  # f: a drawn pixel to the pixel it shows
        sy, sx = f(y, x); sx = sx + DX; ok = (sy >= 0) & (sy < H) & (sx >= 0) & (sx < W); sy, sx = np.where(ok, sy, 0), np.where(ok, sx, 0); m = ok & mask[sy, sx]
        for o, a in zip(out, (A0, M0)): o[m] = a[sy, sx][m]
    R = lambda v: np.floor(v + .5).astype(int)
    for k in (0, 1):  # the lifted leg bends: the boot rises whole, the shin above it shortens
        up = int(round(7 * max(0, s if k == 0 else -s))) - (1 if (s if k == 0 else -s) < -.5 else 0); t0 = 78 + bob; b0 = 93 - up
        put(leg[k], lambda Y, X: (np.where(Y >= b0, Y + up, R(78 + (Y - t0) * 15 / max(1, b0 - t0))), X))
    put(rest, lambda Y, X: (Y - bob, X - R(np.clip((Y - 66) / 24, 0, 1) * hem)))
    put(lock, lambda Y, X: (Y - bob, X - R(np.clip((Y - 34) / (26 if back else 8), 0, 1) * hair)))
    for k in (0, 1):  # the arm swings with the other leg: a little longer coming forward, shorter going back
        d = (s if k else -s) * 3; put(arm[k], lambda Y, X: (R(47 + (Y - bob - 47) * 26 / (26 + d)), X + (R(np.clip((Y - 54) / 14, 0, 1) * abs(s) * (1 if k == 0 else -1)) if abs(s) > .4 else 0)))
    return out
def sitting(pair, back, f, stand):  # cross-legged: two knees under the robe, the hands resting in the lap
    A0, M0 = [a.copy() for a in pair]; A0[84:] = 0; M0[84:] = 0
    if back:
        A0[:] = 0; M0[:] = 0; A0[24:87], M0[24:87] = stand[0][:63], stand[1][:63]
    cx = FX + .5; y, x = np.mgrid[:H, :W]
    def blob(m, part, light):
        e = m & ~nd.binary_erosion(m, np.ones((3, 3))); l = np.where(e, 14, light); q = np.where(e, 4, part)
        A0[m] = np.stack([l, l, l, np.full(l.shape, 255)], -1)[m]; M0[m] = np.stack([q * 20, l, l * 0, np.full(l.shape, 255)], -1)[m]
    def knee(d): u, v = (x - (cx + d * 12)) / 14, (y - 94 - (x - cx - d * 12) * d * .16) / 7.6; return u * u + v * v < 1, np.clip(196 - (v + .3) * 40 - abs(x - cx - d * 15) * .8, 117, 205).astype(int)
    drape = (abs(x - cx) < 17 - (y - 84) * .1) & (y > 82) & (y < 99); A0[drape] = (142, 142, 142, 255); M0[drape] = (60, 142, 0, 255)
    for d in (-1, 1): blob(*(lambda m, l: (m, 3, l))(*knee(d)))
    if not back:
        blob((abs(x - cx) < 11) & (abs(y - 99.5 + abs(x - cx) * .12) < 3), 7, np.full(x.shape, 40))                     # the crossed shins
        front = (abs(x - cx) < 5 - (y - 86) * .12) & (y > 84) & (y < 100); blob(front, 3, np.where((x - int(cx)) % 4 == 0, 150, 196))  # the front panel over them
        for d in (-1, 1):
            m = ((x - cx - d * 4) / 4.6) ** 2 + ((y - 87) / 3) ** 2 < 1; e = m & ~nd.binary_erosion(m); A0[m] = (240, 205, 168, 255); A0[e] = (120, 84, 66, 255); M0[m] = (40, 210, 0, 255); M0[e] = (40, 100, 0, 255)
    if f: A0[1:84], M0[1:84] = A0[:83].copy(), M0[:83].copy()
    return A0, M0

n = 26; S = np.zeros((6 * H, n * W, 4), 'uint8'); M = S.copy(); hands, heads = [], []
def place(r, i, a, m): S[r * H:(r + 1) * H, i * W:(i + 1) * W] = a; M[r * H:(r + 1) * H, i * W:(i + 1) * W] = m
for g, (L, woman) in enumerate([(MAN, False), (WOMAN, True)]):
    for back in (0, 1):
        st, r = cell(g * 2 + back, 0), g * 3 + back
        for i in range(4): place(r, i, *pose(st, back, 0, (0, 0, 1, 1)[i], (0, .6, 1, .6)[i], (0, 1, 1.4, .6)[i] * (1 if back else .6)))
        for i in range(12): t = i / 12 * 2 * np.pi; place(r, 4 + i, *pose(st, back, np.sin(t), -int(abs(np.sin(t)) > .7), 2.2 * np.sin(t - .5), 1.8 * np.sin(t - .9)))
        for i in range(2): place(r, 24 + i, *sitting(cell(g * 2 + back, 1), back, i, st))
    hs, ks = [], []
    for i, s in enumerate(L): a, m, h, k = frame(s, woman, i); place(g * 3 + 2, i, a, m); hs.append(h); ks.append(k)
    hands.append(hs); heads.append(ks)
Image.fromarray(S).save(OUT + 'tall.png', optimize=True); Image.fromarray(M).save(OUT + 'tall_map.png', optimize=True)
print(json.dumps(hands)); print(json.dumps(heads))
