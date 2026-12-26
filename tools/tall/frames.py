# the tall hero (Ahn's Phàm Nhân, 26/12) in three views and two poses, plus a part map for recolouring each outfit and hair colour.
# front: his picture brought to its pixel grid (cut.py, down2.py, nosword.py); back and side: built from it here.
import numpy as np
from PIL import Image
from parts import a as A0, P
H0, W0 = A0.shape[:2]; FW, FH, OX, OY = 56, 106, 4, 3
IDS = ['hair', 'skin', 'robe', 'robeD', 'inner', 'belt', 'lower', 'cuff']
pid0 = np.zeros((H0, W0), np.uint8)
for i, k in enumerate(IDS): pid0[P[k]] = i + 1
yy, xx = np.indices((H0, W0)); OP = A0[..., 3] > 0
def ramp_of(part):
    m = pid0 == IDS.index(part) + 1; c = A0[m][:, :3].astype(int); L = c.sum(1); return [tuple(c[np.argsort(L)[int(q * (len(L) - 1))]]) for q in (.1, .35, .6, .85)]
HAIRC = ramp_of('hair'); ROBEC = ramp_of('robe')
def put(dst, did, src, sid, mask, dx=0, dy=0):
    ys, xs = np.nonzero(mask); ty, tx = ys + dy + OY, xs + dx + OX; ok = (ty >= 0) & (ty < FH) & (tx >= 0) & (tx < FW)
    dst[ty[ok], tx[ok]] = src[ys[ok], xs[ok]]; did[ty[ok], tx[ok]] = sid[ys[ok], xs[ok]]
def compose(a, pid, k, walk):
    """k: frame; walk: legs and arms move, the body bobs; standing: the hair breathes"""
    dst = np.zeros((FH, FW, 4), np.uint8); did = np.zeros((FH, FW), np.uint8); op = a[..., 3] > 0
    legs = op & (yy >= 84) & ((pid == 7) | (pid == 4) | (pid == 1)); armL = op & ~legs & (xx <= 17) & (yy >= 43) & (yy <= 71); armR = op & ~legs & (xx >= 41) & (yy >= 43) & (yy <= 71)
    tips = op & (pid == 1) & (yy >= 38) & (yy <= 52)
    body = op & ~legs & ~armL & ~armR & ~tips
    bob = -1 if walk and k % 2 else 0
    put(dst, did, a, pid, op & ~legs, 0, bob)                                  # the whole figure under the moved parts: no holes where they left
    if walk:
        put(dst, did, a, pid, legs & (xx < 29), 0, [0, -2, 0, 0][k]); put(dst, did, a, pid, legs & (xx >= 29), 0, [0, 0, 0, -2][k])
    else: put(dst, did, a, pid, legs)
    sw = ([0, 1, 0, -1][k] if walk else [0, 1][k % 2])
    put(dst, did, a, pid, tips, sw, bob)
    put(dst, did, a, pid, body, 0, bob)
    put(dst, did, a, pid, armL, 0, bob + ([0, 1, 0, -1][k] if walk else 0)); put(dst, did, a, pid, armR, 0, bob + ([0, -1, 0, 1][k] if walk else 0))
    return dst, did
def back_view(A0=A0, pid0=pid0):
    a = A0.copy(); pid = pid0.copy(); H1 = np.array(HAIRC)
    head = (yy <= 35) & OP & ((pid == 2) | ((xx >= 20) & (xx <= 39) & (yy >= 14)))
    ear = head & ((xx <= 19) | (xx >= 40))
    h = head & ~ear; a[h, :3] = H1[1 + (xx[h] % 3 == 1)]; pid[h] = 1
    # the front of the robe turned to its plain back: collar band, white inner, the trouser gap all become robe
    t = OP & (yy >= 33) & (yy <= 76) & (xx >= 20) & (xx <= 39) & ((pid == 4) | (pid == 5) | ((pid == 7) & (yy < 76)))
    R = np.array(ROBEC); a[t, :3] = R[2 - ((xx[t] % 5) == 0)]; pid[t] = 3
    # long hair down the back, ends ragged
    for y in range(32, 58):
        half = 8.5 - (y - 32) * .12; x0, x1 = int(29.5 - half), int(29.5 + half)
        for x in range(x0, x1 + 1):
            if y > 52 and (x * 7 + y) % 3 == 0: continue
            a[y, x, :3] = H1[0 if x in (x0, x1) else 1 + (x % 3 == 1) + (x % 5 == 2)]; a[y, x, 3] = 255; pid[y, x] = 1
    return a, pid
def side_view(A0=A0, pid0=pid0):
    """facing right: the front narrowed to 70%, the head turned (one eye, the nose, hair over the back half), one arm"""
    s = .72; cx = 29.5; Wn = W0
    src_x = np.clip(np.round(cx + (xx - cx) / s).astype(int), 0, W0 - 1); inside = np.abs(xx - cx) <= min(cx, W0 - 1 - cx) * s + .5
    a = np.where(inside[..., None], A0[yy, src_x], 0).astype(np.uint8); pid = np.where(inside, pid0[yy, src_x], 0).astype(np.uint8)
    op = a[..., 3] > 0; H1 = np.array(HAIRC)
    # the head: hair over the back (left) half of the face, the far eye gone, a nose past the cheek
    face = op & (yy >= 13) & (yy <= 34) & (xx < 29) & (pid != 1)
    a[face, :3] = H1[1 + ((xx[face] + yy[face]) % 3 == 0)]; pid[face] = 1
    rx = max(x for x in range(W0) if op[25, x]); sk = a[25, rx - 2, :3].copy()
    for y in (25, 26): a[y, rx + 1, :3] = sk; a[y, rx + 1, 3] = 255; pid[y, rx + 1] = 2       # the nose past the cheek
    a[27, rx + 1, :3] = (16, 12, 18); a[27, rx + 1, 3] = 255
    a[22:26, 27:29, :3] = sk; pid[22:26, 27:29] = 2                                          # the ear
    a[22, 27:29, :3] = (16, 12, 18); a[25, 27:29, :3] = (16, 12, 18)
    # the far arm hidden behind the body: robe there
    far = op & (xx <= cx - 11) & (yy >= 43) & (yy <= 71) & (pid != 1)
    a[far, 3] = 0; pid[far] = 0
    # hair falling down the back from the back of the head, hugging the shoulder line
    op = a[..., 3] > 0
    for y in range(18, 57):
        cols = np.nonzero(op[y])[0]
        if not len(cols): continue
        x0 = cols[0] - (1 if y > 30 else 0); w = 5 if y < 50 else 4
        for x in range(x0, x0 + w):
            if y > 51 and (x + y) % 3 == 0: continue
            a[y, x, :3] = H1[0 if x == x0 else 1 + (x % 3 == 1)]; a[y, x, 3] = 255; pid[y, x] = 1
    return a, pid
def female(A0, pid0):
    """the same figure as a young woman: lashes, rose lips, a red pin and a jade bead in the bun"""
    a = A0.copy(); pid = pid0.copy(); INK = (14, 10, 16)
    for x, y in ((23, 20), (24, 19), (36, 20), (35, 19)): a[y, x, :3] = INK; a[y, x, 3] = 255
    for x in (29, 30): a[28, x, :3] = (194, 90, 84)
    for x in range(32, 37): a[3, x, :3] = (176, 40, 36); a[3, x, 3] = 255; pid[3, x] = 0
    a[2, 37, :3] = (90, 200, 150); a[2, 37, 3] = 255
    return a, pid
FEM = female(A0, pid0)
import side as _side
SIDE = {'side': _side.frames(False), 'side_f': _side.frames(True)}
VIEWS = {'front': (A0, pid0), 'back': back_view(), 'side': side_view(),
         'front_f': FEM, 'back_f': back_view(*FEM), 'side_f': side_view(*FEM)}
def sit_view(A, pid):
    """cross-legged meditation, seen from the front: the body above the belt lowered onto a lap of robe, the hands together"""
    a = np.zeros_like(A); p = np.zeros_like(pid); D = 24
    a[D:58 + D] = A[:58]; p[D:58 + D] = pid[:58]
    R = np.array(ROBEC); L7 = np.array([(7, 7, 10), (25, 22, 20), (48, 46, 46)])
    yy2, xx2 = np.indices(pid.shape)
    lap = ((xx2 - 29.5) / 21) ** 2 + ((yy2 - 89) / 9) ** 2 <= 1
    sh = np.clip(((yy2 - 82) / 14 * 3).astype(int), 0, 3); a[lap, :3] = R[3 - sh[lap]]; a[lap, 3] = 255; p[lap] = 3
    for kx in (11, 48):                                                  # the knees under the robe's edge
        kn = ((xx2 - kx) / 4) ** 2 + ((yy2 - 92) / 4) ** 2 <= 1; a[kn, :3] = L7[1 + (yy2[kn] < 91)]; a[kn, 3] = 255; p[kn] = 7
    fold = lap & (np.abs(xx2 - 29.5) < 1) ; a[fold, :3] = R[1]
    sk = A[63, 12, :3]
    for x0 in (25, 31):                                                  # the hands resting in the lap
        a[83:87, x0:x0 + 4, :3] = sk; a[83:87, x0:x0 + 4, 3] = 255; p[83:87, x0:x0 + 4] = 2
    op = a[..., 3] > 0; pp = np.pad(op, 1); edge = (pp[:-2, 1:-1] | pp[2:, 1:-1] | pp[1:-1, :-2] | pp[1:-1, 2:]) & ~op
    a[edge, :3] = (8, 10, 16); a[edge, 3] = 255; p[edge] = 8
    return a, p
SIT = {'m': sit_view(A0, pid0), 'f': sit_view(*FEM)}
def cell(a, pid):
    d = np.zeros((FH, FW, 4), np.uint8); i = np.zeros((FH, FW), np.uint8); d[OY:OY + 100, OX:OX + 48] = a; i[OY:OY + 100, OX:OX + 48] = pid; return d, i
COLS = 16  # stand 0-1, walk 2-5, strike 6-9, cast 10-13, sit 14-15 (strike and cast are always drawn in profile, sitting from the front)
def sheet():
    S = np.zeros((FH * 6, FW * COLS, 4), np.uint8); M = np.zeros((FH * 6, FW * COLS), np.uint8)
    for r, v in enumerate(('front', 'back', 'side', 'front_f', 'back_f', 'side_f')):
        a, pid = VIEWS[v]; fem = v.endswith('_f'); sv = 'side_f' if fem else 'side'
        for c in range(COLS):
            if c >= 14: d, i = cell(*SIT['f' if fem else 'm'])
            elif c >= 6: d, i = cell(*SIDE[sv][c])
            elif v.startswith('side'):
                sa, sp = SIDE[v][c]; d, i = cell(sa, sp)
                if c == 1: hair_end = (sp == 1) & (np.indices(sp.shape)[0] > 48); ys, xs = np.nonzero(hair_end); d[ys + OY, xs + OX - 1] = sa[ys, xs]
            else: d, i = compose(a, pid, c % 2 if c < 2 else c - 2, c >= 2)
            S[r * FH:(r + 1) * FH, c * FW:(c + 1) * FW] = d; M[r * FH:(r + 1) * FH, c * FW:(c + 1) * FW] = i
    return S, M
if __name__ == '__main__':
    S, M = sheet(); Image.fromarray(S).save('/home/claude/draft/img/xp/tall.png')
    lum = S[..., :3].astype(int).sum(-1) // 3
    Image.fromarray(np.dstack([M * 20, lum, np.zeros_like(M), (S[..., 3] > 0) * 255]).astype(np.uint8)).save('/home/claude/draft/img/xp/tall_map.png')
    bg = Image.new('RGBA', (S.shape[1] * 3, S.shape[0] * 3), (120, 150, 90, 255)); bg.alpha_composite(Image.fromarray(S).resize(bg.size, Image.NEAREST)); bg.save('/tmp/tall_sheet.png')
    print(S.shape)
