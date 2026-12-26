# the tall hero in true profile, facing right (Ahn 26/12: dáng nghiêng phải ra dáng nghiêng), drawn here in the front
# figure's own colours and at its size (48x100 cell, feet on the bottom row) so the recolouring and the frames line up.
import sys; sys.path.insert(0, '/home/claude/beastgen')
import numpy as np
from PIL import Image, ImageDraw
from shade import tone, paint, poly, mask_of
W, H, CX = 48, 100, 29
HAIR = ['#050507', '#07070a', '#131214', '#262423', '#303031', '#3e3b3a', '#4b494a']
SKIN = ['#3a2418', '#7d624b', '#b8987a', '#d5b392', '#e8c8a2', '#f8dab2', '#fde8c8']
ROBE = ['#060e18', '#6a7384', '#798190', '#8893a9', '#aebace', '#bccae1', '#d0dcee']
DARK = ['#060e18', '#0c1622', '#1c2a38', '#31414f', '#425060', '#525864', '#656c78']
NEU = ['#050507', '#07070a', '#121012', '#191614', '#262423', '#303031', '#3e3b3a']
INNER = '#e6eaf2'; INK = (8, 10, 16)
def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)])
def draw(stride=0, bob=0, arm=0, fem=False, hand=None, palm=False):
    img = np.zeros((H, W, 4), np.uint8); pid = np.zeros((H, W), np.uint8)
    def lay(m, ramp, p, bulge=4, base=.5, k=.5):
        paint(img, m, tone(m, None, bulge=bulge, base=base, k=k), ramp); pid[m] = p
    def P(pts): return [(x, y + bob) for x, y in pts]
    def M(pts, curve=True): return poly(W, H, P(pts), curve)
    # long hair down the back, behind everything
    lay(M([(CX - 6, 14), (CX - 11, 22), (CX - 11, 40), (CX - 10, 54), (CX - 7, 57), (CX - 5, 50), (CX - 4, 30)]), HAIR, 1, 3, .4)
    # legs: the far one first, a step behind or ahead of the near one
    for dx, near in ((-stride, 0), (stride, 1)):
        x = CX - 1 + dx + (2 if near else -1)
        leg = M([(x - 3, 84), (x + 3, 84), (x + 3, 94), (x - 3, 94)], False); lay(leg, NEU, 7, 2, .42 + .08 * near)
        boot = M([(x - 3, 93), (x + 3, 93), (x + 6, 96), (x + 6, 99 - bob), (x - 3, 99 - bob)], False); lay(boot, NEU, 7, 2, .3 + .08 * near)
        img[99 - bob if 99 - bob < H else H - 1, x - 3:x + 7, :3] = hexc(NEU[0])
    # the robe's skirt: back edge falling straight, front edge opening over the trousers
    sk = M([(CX - 8, 54), (CX + 8, 54), (CX + 10, 70), (CX + 12, 88), (CX - 10, 88), (CX - 9, 70)])
    lay(sk, ROBE, 3, 5, .52)
    gap = M([(CX + 7, 56), (CX + 9, 56), (CX + 12, 87), (CX + 8, 87)], False) & sk; lay(gap, NEU, 7, 2, .4)
    for y in range(58, 88, 6): img[y + bob, CX - 6:CX - 4, :3] = hexc(ROBE[2])                       # a fold down the back
    hem = sk & (np.indices((H, W))[0] >= 86 + bob); img[hem, :3] = hexc(DARK[4]); pid[hem] = 4
    # chest and back above the belt
    torso = M([(CX - 7, 33), (CX + 2, 31), (CX + 7, 34), (CX + 8, 42), (CX + 8, 49), (CX - 8, 49), (CX - 8, 40)]); lay(torso, ROBE, 3, 5, .55)
    col = mask_of(W, H, lambda d: d.line(P([(CX, 32), (CX + 3, 38), (CX + 7, 45)]), fill=255, width=2)) & torso; img[col, :3] = hexc(DARK[5]); pid[col] = 4
    inn = mask_of(W, H, lambda d: d.line(P([(CX + 2, 32), (CX + 5, 36), (CX + 7, 39)]), fill=255, width=1)) & torso; img[inn, :3] = hexc(INNER); pid[inn] = 5
    # the belt, with its knot at the front
    belt = M([(CX - 9, 48), (CX + 9, 48), (CX + 9, 55), (CX - 9, 55)], False); lay(belt, NEU, 6, 2, .45)
    img[51 + bob:53 + bob, CX + 6:CX + 9, :3] = hexc('#8a6a3a'); pid[51 + bob:53 + bob, CX + 6:CX + 9] = 8
    # neck and head: the skull under the hair, the face in profile (brow, nose, lips, chin)
    neck = M([(CX - 1, 27), (CX + 5, 27), (CX + 5, 34), (CX - 1, 34)], False); lay(neck, SKIN, 2, 2, .42)
    face = M([(CX - 2, 12), (CX + 6, 11), (CX + 9, 15), (CX + 9, 19), (CX + 11, 23), (CX + 9, 25), (CX + 10, 27), (CX + 8, 30), (CX + 3, 31), (CX - 1, 28)], False)
    lay(face, SKIN, 2, 4, .62, .35)
    cap = M([(CX - 10, 20), (CX - 9, 11), (CX - 3, 6), (CX + 4, 6), (CX + 9, 10), (CX + 10, 15), (CX + 6, 14), (CX + 2, 13), (CX + 1, 19), (CX - 1, 26), (CX - 6, 28)])
    lay(cap, HAIR, 1, 4, .45, .55)
    for x0, y0, x1, y1 in ((CX - 6, 9, CX - 9, 20), (CX - 2, 8, CX - 5, 20), (CX + 3, 8, CX, 13)):        # combed strands
        st = mask_of(W, H, lambda d: d.line(P([(x0, y0), (x1, y1)]), fill=255)) & cap; img[st, :3] = hexc(HAIR[6])
    ear = M([(CX, 19), (CX + 2, 18), (CX + 3, 22), (CX + 1, 25), (CX - 1, 23)], False); lay(ear, SKIN, 2, 1, .5)
    img[21 + bob:23 + bob, CX + 1, :3] = hexc(SKIN[1])
    # the eye a little back from the nose, a brow above it; lashes and rose lips for her
    img[19 + bob, CX + 5:CX + 9, :3] = hexc(HAIR[2]); pid[19 + bob, CX + 5:CX + 9] = 1
    img[21 + bob, CX + 6:CX + 8, :3] = hexc('#2a1a14'); img[22 + bob, CX + 6:CX + 8, :3] = hexc('#4a2c1c'); img[21 + bob, CX + 7, :3] = hexc('#f4eee8')
    img[20 + bob, CX + 5:CX + 9, :3] = hexc('#1a1010') if fem else img[20 + bob, CX + 5:CX + 9, :3]
    if fem: img[20 + bob, CX + 9, :3] = hexc('#1a1010')
    img[26 + bob, CX + 8:CX + 10, :3] = hexc('#c25a54' if fem else '#9a6a58')
    img[24 + bob, CX + 10, :3] = hexc(SKIN[2])                                                         # under the nose
    # the topknot with its silver ring (a red pin for her)
    knot = mask_of(W, H, lambda d: d.ellipse(P([(CX - 5, -1), (CX + 2, 7)]), fill=255)); lay(knot, HAIR, 1, 3, .5)
    img[4 + bob, CX - 4:CX + 2, :3] = hexc('#bccae1'); pid[4 + bob, CX - 4:CX + 2] = 8
    if fem: img[2 + bob, CX - 8:CX + 5, :3] = hexc('#b0282a'); pid[2 + bob, CX - 8:CX + 5] = 8
    # the near arm: a wide sleeve from the shoulder to the hand, the bracer, the fist. hand=None: hanging, swinging against the stride
    sx, sy = CX - 1, 36 + bob
    hx, hy = (CX + 4 + arm, 64 + bob) if hand is None else (hand[0], hand[1] + bob)
    L = max(1, np.hypot(hx - sx, hy - sy)); ux, uy = (hx - sx) / L, (hy - sy) / L
    ex, ey = sx + ux * (L - 8), sy + uy * (L - 8)                                           # where the sleeve ends and the bracer starts
    sl = mask_of(W, H, lambda d: d.line([(sx, sy), (ex, ey)], fill=255, width=8)) | mask_of(W, H, lambda d: d.ellipse([sx - 4, sy - 3, sx + 4, sy + 4], fill=255))
    lay(sl, ROBE, 3, 4, .6)
    brm = mask_of(W, H, lambda d: d.line([(ex, ey), (sx + ux * (L - 3), sy + uy * (L - 3))], fill=255, width=6)); lay(brm, NEU, 8, 2, .45)
    fist = mask_of(W, H, lambda d: d.ellipse([hx - 3, hy - 3, hx + 3, hy + 3], fill=255)); lay(fist, SKIN, 2, 2, .55)
    if palm: img[int(hy) - 3:int(hy) + 4, int(hx) + 2, :3] = hexc(SKIN[5])                   # an open palm pushed out for a spell
    # one dark outline round it all
    op = img[..., 3] > 0; p = np.pad(op, 1); edge = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~op
    img[edge, :3] = INK; img[edge, 3] = 255; pid[edge] = 8
    return img, pid
# where the hand is in each frame of a cut and of a spell (cell pixels); the game puts the blade in that hand
STRIKE = [(CX - 7, 27), (CX + 16, 31), (CX + 15, 45), (CX + 9, 56)]
CAST = [(CX + 10, 40), (CX + 13, 38), (CX + 14, 37), (CX + 12, 39)]
def frames(fem=False):
    """stand 0-1, walk 0-3 (stride, bob, arm swing), strike 0-3 (wind up, cut high, follow through, recover), cast 0-3 (palm out)"""
    st = [draw(0, 0, 0, fem), draw(0, 0, 0, fem)]
    wk = [draw(s, b, a, fem) for s, b, a in ((0, 0, 0), (3, -1, -2), (0, 0, 0), (-3, -1, 2))]
    sk = [draw(st_, 0, 0, fem, hand=h) for st_, h in zip((-1, 2, 3, 1), STRIKE)]
    cs = [draw(1, 0, 0, fem, hand=h, palm=True) for h in CAST]
    return st + wk + sk + cs
if __name__ == '__main__':
    fr = frames() + frames(True)
    c = np.concatenate([f[0] for f in fr], 1); bg = Image.new('RGBA', (c.shape[1] * 5, c.shape[0] * 5), (120, 150, 90, 255)); bg.alpha_composite(Image.fromarray(c).resize(bg.size, Image.NEAREST)); bg.save('/tmp/side2.png')
