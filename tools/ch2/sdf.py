# A small renderer for chapter II's beasts and landmarks: shapes made of tapered capsules and ellipsoids with depth, lit from the
# upper left, cut to a few shades per material and outlined in ink, so everything comes out in the game's pixel style.
import numpy as np
from scipy import ndimage as nd
INK = (16, 11, 14)
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
ramp = lambda *h: np.array([hexc(x) for x in h], float)
_r = np.random.RandomState(7)
_N = [nd.zoom(_r.rand(n, n), 512 / n, order=1, mode='wrap')[:512, :512] for n in (16, 40, 100)]
def noise(x, y, k=0): return _N[k][(np.floor(y).astype(int)) % 512, (np.floor(x).astype(int)) % 512]
_P = np.random.RandomState(3).rand(64, 64, 2)
def plates(x, y, s):  # distance to the seam between cells of about s pixels, and each cell's own number
    gx, gy = np.floor(x / s).astype(int), np.floor(y / s).astype(int); a = np.full(x.shape, 9.); b = a.copy(); idd = np.zeros(x.shape)
    for j in (-1, 0, 1):
        for i in (-1, 0, 1):
            p = _P[(gy + j) % 64, (gx + i) % 64]; d = np.hypot(gx + i + p[..., 0] - x / s, gy + j + p[..., 1] - y / s)
            c = d < a; b = np.where(c, a, np.minimum(b, d)); idd = np.where(c, ((gx + i) * 7 + (gy + j) * 13) % 9 / 9, idd); a = np.where(c, d, a)
    return (b - a) * s, idd

class Mat:
    def __init__(s, cols, tex=None, glow=None, size=9, amt=.16, seam=1.1, light=1): s.c, s.tex, s.glow, s.size, s.amt, s.seam, s.light = ramp(*cols), tex, glow and ramp(*glow), size, amt, seam, light
class Shape:
    def __init__(s): s.L = []
    def ell(s, x, y, rx, ry, m, z=0, rz=None, a=0): s.L.append(('e', x, y, z, rx, ry, rz or min(rx, ry), a, m)); return s
    def cap(s, p, q, r0, r1, m, z=0, z1=None): s.L.append(('c', p, q, r0, r1, z, z if z1 is None else z1, m)); return s
    def path(s, pts, r0, r1, m, z=0):  # a bending limb or tentacle through the points
        pts = curve(pts); n = len(pts) - 1
        for i in range(n): s.cap(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, z)
        return s
def curve(P, k=7):
    P = [np.array(p, float) for p in P]; Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        for t in np.arange(k) / k: out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [tuple(P[-1])]

def render(sh, w, h, foot, outline=True):  # foot: where the shape's (0, 0) falls
    Y, X = np.mgrid[0:h, 0:w].astype(float); X += .5 - foot[0]; Y += .5 - foot[1]
    D = np.full((h, w), -1e9); rgb = np.zeros((h, w, 3)); G = np.zeros((h, w), bool)
    for q in sh.L:
        m = q[-1]
        if q[0] == 'e':
            _, cx, cy, cz, rx, ry, rz, a, _ = q; c, s = np.cos(a), np.sin(a); u, v = X - cx, Y - cy; lu, lv = u * c + v * s, -u * s + v * c
            nu, nv = lu / rx, lv / ry; d2 = nu * nu + nv * nv; on = d2 < 1; nz = np.sqrt(np.clip(1 - d2, 0, 1)); z = cz + rz * nz
            nx, ny, nn = nu / rx * c - nv / ry * s, nu / rx * s + nv / ry * c, nz / rz
        else:
            _, (x0, y0), (x1, y1), r0, r1, z0, z1, _ = q; dx, dy = x1 - x0, y1 - y0; L2 = dx * dx + dy * dy + 1e-9
            t = np.clip(((X - x0) * dx + (Y - y0) * dy) / L2, 0, 1); r = r0 + (r1 - r0) * t; u, v = X - x0 - dx * t, Y - y0 - dy * t; d2 = u * u + v * v
            on = d2 < r * r; nn = np.sqrt(np.clip(r * r - d2, 0, None)); z = z0 + (z1 - z0) * t + nn; nx, ny = u, v; ln = np.sqrt(L2)
            lu, lv = t * ln, (u * -dy + v * dx) / ln
        on &= z > D
        if not on.any(): continue
        l = np.sqrt(nx * nx + ny * ny + nn * nn) + 1e-9; lit = (nx * -.5 + ny * -.66 + nn * .56) / l; v = .36 + lit * .52
        lu, lv, vv, glow = lu[on], lv[on], v[on], np.zeros(on.sum(), bool); T, sz = m.tex, m.size
        if T == 'rock' or T == 'lava':
            e, i = plates(lu + 300, lv + 300, sz); vv = vv + (i - .5) * m.amt * 1.6 + np.where(e > m.seam + 1.2, .03, 0); seam = e < m.seam
            if T == 'lava': glow = seam | (noise(lu * 3 + 90, lv * 3) > .9)
            else: vv = np.where(seam, vv - .22, vv)
        elif T == 'molten': n = noise(lu * 5 + 40, lv * 5 + 90, 1); e, _ = plates(lu + 300, lv + 300, sz); glow = e > .9; vv = np.where(glow, .25 + n * .75, .1)
        elif T == 'scale': k = np.floor(lv / sz * 1.4); u2 = (lu + (k % 2) * sz / 2) % sz - sz / 2; w2 = (lv * 1.4) % sz; vv = vv + np.where(np.hypot(u2, w2 - sz * .3) > sz * .55, -.17, .04)
        elif T == 'cloth': vv = vv + np.sin(lv * 1.1 + noise(lu * 2, lv * 2) * 5) * m.amt - .02
        elif T == 'flesh': vv = vv + (noise(lu * 6 + 50, lv * 6 + 50, 2) - .5) * m.amt * 2
        elif T == 'spots': n = noise(lu * 6 + 50, lv * 6 + 20, 1); vv = vv + np.where(n > .72, .2, 0)
        elif T == 'water': vv = vv + np.sin(lu * .5 + np.sin(lv * .7) * 2 + noise(lu * 3, lv * 3) * 6) * .26
        vv = vv * m.light; px = np.floor(X[on]) + np.floor(Y[on]) * 2; vv = vv + ((px % 2) - .5) * .035
        C = m.c[np.clip((vv * len(m.c)).astype(int), 0, len(m.c) - 1)]
        if m.glow is not None: g = np.clip(noise(lu * 4 + 9, lv * 4, 1), 0, .999); C = np.where(glow[:, None], m.glow[(g * len(m.glow)).astype(int)], C)
        D[on] = z[on]; rgb[on] = C; G[on] = glow
    a = D > -1e8
    if outline:  # ink where one part stands well before another, and round the whole
        far = np.zeros_like(a)
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)): n = np.roll(D, (dy, dx), (0, 1)); far |= a & (n - D > 4.5) & (n > -1e8)
        rgb = np.where((far & ~G)[..., None], rgb * .45, rgb); rim = nd.binary_dilation(a) & ~a; rgb[rim] = INK; a = a | rim
    return np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8)
