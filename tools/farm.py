# The village's beasts (Ahn 31/12: vẽ lại thú vật), our own drawing: each is a few rounded limbs lit from the upper left, brought down to pixels
# with a dark outline, in five frames: stand, three of the walk, head down. Facing right, 1.5 times the scene's pixels like the people.
#   python3 -I tools/farm.py > /tmp/new ; writes the FARM entries of src/farm.js (coop and byre are kept from the old file)
import sys, json, math
import numpy as np
from PIL import Image
S = 6; SYM = [c for c in map(chr, range(35, 127)) if c not in '\\`'][:90]
X = lambda *c: [tuple(int(k[i:i + 2], 16) for i in (1, 3, 5)) for k in c]
def render(w, h, limbs):  # limb: (ramp, z, [(x, y, r), ...], squash) a chain of tapering capsules
    y, x = np.mgrid[:h * S, :w * S]; x, y = (x + .5) / S, (y + .5) / S; Z = np.full(x.shape, -99.); L = np.zeros(x.shape); P = np.full(x.shape, -1); G = np.full(x.shape, -1); ramps = []
    for n, (ramp, z, pts, *o) in enumerate(limbs):
        if ramp not in ramps: ramps.append(ramp)
        for (x0, y0, r0), (x1, y1, r1) in zip(pts, pts[1:] if len(pts) > 1 else pts):
            dx, dy = x1 - x0, y1 - y0; t = np.clip(((x - x0) * dx + (y - y0) * dy) / max(1e-6, dx * dx + dy * dy), 0, 1); r = r0 + (r1 - r0) * t; nx, ny = (x - x0 - dx * t) / r, (y - y0 - dy * t) / r; d = nx * nx + ny * ny
            nz = np.sqrt(np.clip(1 - d, 0, 1)); zz = z + nz * r * .5; m = (d < 1) & (zz > Z); Z[m] = zz[m]; L[m] = (.42 - nx * .3 - ny * .5 + nz * .22)[m]; P[m] = ramps.index(ramp); G[m] = o[0] if o else n
    f = lambda a: a.reshape(h, S, w, S).transpose(0, 2, 1, 3).reshape(h, w, -1); on = (f(P) >= 0).mean(2) > .45; out = np.zeros((h, w, 4), 'uint8'); p, l, gg = f(P), f(L), f(G); g = np.full((h, w), -1); lum = np.zeros((h, w))
    for j, i in zip(*np.where(on)):
        q = p[j, i]; v, c = np.unique(q[q >= 0], return_counts=True); k = v[c.argmax()]; m = q == k; R = ramps[k]; lum[j, i] = l[j, i][m].mean(); u, c = np.unique(gg[j, i][m], return_counts=True); g[j, i] = u[c.argmax()]
        out[j, i] = R[int(np.clip(round(lum[j, i] * (len(R) - 1)), 0, len(R) - 1))] + (255,)
    q = np.pad(on, 1); e = on & ~(q[:-2, 1:-1] & q[2:, 1:-1] & q[1:-1, :-2] & q[1:-1, 2:]); out[e, :3] = (out[e, :3] * .36).astype('uint8')
    b = np.pad(g, 1, constant_values=-1); inner = on & ~e & ((b[2:, 1:-1] != g) & (b[2:, 1:-1] >= 0)); out[inner, :3] = (out[inner, :3] * .66).astype('uint8'); return out
HIDE, HORN, HOOF = X('#16161e', '#2a2a36', '#40404e', '#5a5a6a', '#7a7a8c', '#9c9caa'), X('#6a6250', '#9c947c', '#ccc4a8', '#f0ead4'), X('#0c0a0c', '#221c1c', '#3a3230')
TAN, WHITE, PINK, NOSE = X('#4a2410', '#7a3e18', '#a85c24', '#cc8038', '#e8a858', '#f8cc88'), X('#8a8074', '#b8b0a2', '#dcd6ca', '#f4f0e8', '#ffffff'), X('#7a3440', '#b0586a', '#d88494', '#f0aab4', '#fccad0', '#fff0f0'), X('#5a2a2a', '#a86a62', '#d89a8c', '#f0c0b0')
BLACK, RED, YEL = X('#08080a', '#101014'), X('#6a0c0c', '#b01c18', '#e03a28', '#ff7050'), X('#8a5a10', '#d0901c', '#f4c040')
RUST, TEAL, SNOW, DUN = X('#401408', '#70280c', '#a84812', '#d8741c', '#f4a838', '#ffd880'), X('#06201c', '#0c3a34', '#16584c', '#2a8068', '#4cb08c'), X('#7c8490', '#a8b0ba', '#d0d6dc', '#eef2f4', '#ffffff'), X('#30200e', '#543a1c', '#7c5a30', '#a4804c', '#ccaa74', '#ead0a0')
GREEN = X('#06281a', '#0e4a2c', '#1c7446', '#40a868')
hexa = lambda a: a
def gait(f): return [0, 0, 0, 0] if f in (0, 4) else [math.sin(f * 2.09 + k) * 1 for k in (0, 3.1, 1.6, 4.7)]
def bovid(f, C, spots, horns, mane=0):
    g, down = gait(f), f == 4; leg = lambda x, k, z, c: (c, z, [(x, 38, 5.6), (x + g[k] * 2.2 - .6, 47, 3.3), (x + g[k] * 4.6, 56 - max(0, g[k]) * 1.6, 2.5)]); hoof = lambda x, k, z: (HOOF, z + .2, [(x + g[k] * 4.8, 58 - max(0, g[k]) * 1.6, 2.7), (x + g[k] * 4.8 + 1, 59.4 - max(0, g[k]) * 1.6, 2.6)])
    hx, hy = (80, 45) if down else (81, 19 + abs(g[0]) * .6); L = [leg(28, 1, -9, C), leg(63, 3, -9, C), hoof(28, 1, -9), hoof(63, 3, -9), leg(21, 0, 6, C), leg(57, 2, 6, C), hoof(21, 0, 6), hoof(57, 2, 6),
        (C, 0, [(22, 27, 11.5), (40, 29, 13), (60, 27, 12)], 90), (C, 3, [(20, 28, 9.5), (22, 33, 7.5)], 90), (C, 3, [(60, 26, 10), (59, 34, 7)], 90), (C, 2, [(64, 23, 9), ((70, 32, 7.5) if down else (73, 20, 7.5))], 90),
        (C, 4, [(hx - 2, hy, 6.8), (hx + 6, hy + 5, 4.8)], 91), (spots or HOOF, 5, [(hx + 8, hy + 6, 4.6), (hx + 10, hy + 7.5, 3.6)], 92), (BLACK, 9, [(hx + 2.6, hy - 1.6, 1.15), (hx + 2.7, hy - .6, 1.15)], 93), (BLACK, 9.4, [(hx + 12, hy + 6, .9), (hx + 12, hy + 6.6, .9)], 94),
        (C, 6, [(hx - 5, hy - 3, 2.6), (hx - 11, hy - .5, 1.7)], 95), (C, -3, [(11, 21, 2), (8, 31, 1.5), (8.4, 40 + g[0], 1.3)], 96), (HOOF, -2, [(8.4, 41 + g[0], 2.4), (8, 46 + g[0], 1.4)], 97)]
    if spots: L += [(spots, 6.2, [(33, 26, 6), (39, 30, 5)], 90), (spots, 6.4, [(54, 22, 4.4), (57, 24, 4)], 90), (spots, 9, [(hx + 3, hy - 4, 1.8), (hx + 6, hy + 1, 2)], 91)]
    if horns: L += [(HORN, 8, [(hx - 2, hy - 5, 2.5), (hx - 9, hy - 9, 2.2), (hx - 17, hy - 8, 1.5), (hx - 21, hy - 5, .8)], 98), (HORN, -3, [(hx + 1, hy - 5, 2.1), (hx - 4, hy - 11, 1.8), (hx - 11, hy - 12, 1)], 99)]
    else: L += [(HORN, 8, [(hx - 2, hy - 6, 1.8), (hx - 2.5, hy - 10, 1)], 98), (HORN, -3, [(hx + 2, hy - 6, 1.6), (hx + 2.6, hy - 9.6, .9)], 99)]
    return render(98, 62, L)
def pig(f):
    g, down = gait(f), f == 4; C = PINK; hx, hy = (47, 28) if down else (48, 17 + abs(g[0]) * .4); leg = lambda x, k, z: (C, z, [(x, 26, 4), (x + g[k] * 2.6, 34 - max(0, g[k]), 2)]); hoof = lambda x, k, z: (HOOF, z + .3, [(x + g[k] * 2.7, 35.4 - max(0, g[k]), 1.9), (x + g[k] * 2.7 + .6, 35.8 - max(0, g[k]), 1.8)])
    return render(62, 39, [leg(19, 1, -8), leg(40, 3, -8), hoof(19, 1, -8), hoof(40, 3, -8), leg(14, 0, 6), leg(35, 2, 6), hoof(14, 0, 6), hoof(35, 2, 6), (C, 0, [(16, 20, 10), (28, 21, 11), (38, 20, 9.6)], 90),
        (C, 3, [(hx - 5, hy, 7), (hx, hy + 1.5, 6.4)], 91), (C, 4, [(hx + 4, hy + 3, 4), (hx + 7, hy + 4, 3.4)], 91), (NOSE, 6, [(hx + 9, hy + 3.4, 2.1), (hx + 9, hy + 4.8, 2.1)], 92), (BLACK, 9, [(hx + 2, hy - 1, 1), (hx + 2, hy - .6, 1)], 93), (C, 7, [(hx - 4, hy - 5, 2.8), (hx - 6, hy - 1, 2)], 94), (C, -4, [(hx + 1, hy - 6, 2.4), (hx + 2.6, hy - 8, 1.2)], 95),
        (C, -2, [(6.5, 16, 1.4), (3.4, 13, 1.3), (5.4, 10.4, 1.2), (7, 12.4, 1)], 96)])
def fowl(f, C, comb, tail, duck=0, head=None):
    g, down = gait(f), f == 4; head = head or C; hx, hy = (23, 17) if down else (21, 7 + abs(g[0]) * .5); leg = lambda x, k, z: (YEL, z, [(x, 20, 1.1), (x + g[k] * 1.8, 25, .9), (x + g[k] * 1.8 + 2, 25.6, .9)])
    L = [leg(14, 1, -5), leg(12, 0, 5), (C, 0, [(9, 15, 5.4), (14, 16, 6.2), (17, 14.5, 4.8)], 90), (C, 5, [(8, 14, 3.6), (13, 16, 3.4)], 91), (C, 1, [(18, 13, 3.8), (hx - 1, hy + 2, 2.6)], 90), (head, 3, [(hx, hy, 3), (hx + .6, hy + .6, 2.7)], 92), (BLACK, 9, [(hx + 1.2, hy - .5, .75), (hx + 1.2, hy - .2, .75)], 93)]
    L += [(YEL, 4, [(hx + 3, hy + 1, 1.5), (hx + (6.6 if duck else 5), hy + 1.6, 1.1 if duck else .7)], 94)]
    if comb: L += [(RED, 5, [(hx - 1.6, hy - 3, 1.5), (hx + 1.4, hy - 3.6, 1.4)], 95), (RED, 6, [(hx + 2.4, hy + 3, 1.2), (hx + 2.2, hy + 4.4, 1)], 96)]
    if tail == 2: L += [(TEAL, -1, [(6, 13, 2.6), (2.6, 7, 2.2), (4, 3.4, 1.2)], 97), (TEAL, -2, [(6, 14, 2.4), (1.8, 11, 1.8), (1.4, 8, 1)], 98)]
    else: L += [(C, -1, [(6, 13, 2.8), (2.6, 9.6 if not duck else 11.4, 1.6)], 97)]
    return render(32, 28, L)
def pack(o):
    h, w = o.shape[:2]; pal, idx, v, out, i = [], {}, [], [], 0
    for r, g, b, a in o.reshape(-1, 4).tolist():
        k = '%02x%02x%02x' % (r, g, b)
        if a and k not in idx: idx[k] = len(pal) + 1; pal.append(k)
        v.append(idx[k] if a else 0)
    while i < len(v):
        j = i
        while j < len(v) and v[j] == v[i]: j += 1
        n = j - i; out.append((SYM[v[i]] if v[i] < 88 else SYM[88] + SYM[v[i] - 88]) + (SYM[n] if n < 89 else SYM[89] + SYM[n // 90] + SYM[n % 90])); i = j
    return [w, h, pal, ''.join(out)]
KIND = {'trau': lambda f: bovid(f, HIDE, None, 1), 'bo': lambda f: bovid(f, TAN, WHITE, 0), 'heo': pig, 'ga': lambda f: fowl(f, SNOW, 1, 1), 'gatrong': lambda f: fowl(f, RUST, 1, 2), 'vit': lambda f: fowl(f, SNOW, 0, 1, 1), 'vitnau': lambda f: fowl(f, DUN, 0, 1, 1, GREEN)}
im = {k + str(f): F(f) for k, F in KIND.items() for f in range(5)}
if len(sys.argv) > 1:
    W = Image.new('RGBA', (500, 330), (122, 154, 74, 255))
    for r, k in enumerate(KIND):
        for f in range(5): W.alpha_composite(Image.fromarray(im[k + str(f)]), ((r - 3) * 34 % 136 + f * 0 + (f * 136 if 0 else 0), 0) if 0 else ((f * 100, [0, 64, 128][r]) if r < 3 else (f * 34 + (r - 3) % 2 * 200, 190 + (r - 3) // 2 * 32)))
    W.resize((1500, 990), 0).save(sys.argv[1])
print(',\n'.join('  "%s": %s' % (k, json.dumps(pack(v), separators=(',', ':'))) for k, v in im.items()))
