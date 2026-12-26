# the hero's avatar, a detailed bust (Ahn 26/12: avatar vẽ chi tiết, nam và nữ), our own drawing at 80x80, lit from the upper left.
# Written with a part map like the tall figure so the game recolours hair and robe to the player's choices.
import sys; sys.path.insert(0, '/home/claude/beastgen')
import numpy as np
from PIL import Image
from shade import tone, paint, poly, mask_of, smooth
W = H = 80
SKIN = ['#3a2218', '#8a5a44', '#b47c60', '#d29c7c', '#e8b898', '#f6d2b2', '#fde6cc']
HAIR = ['#050406', '#0e0c12', '#18151e', '#24202c', '#332e3e', '#48425a', '#655e7c']
ROBE = ['#1a2028', '#56637a', '#7a88a0', '#9aa8c0', '#b6c4da', '#ccd8ea', '#e2ecf8']
TRIM = ['#0a0c10', '#1e242e', '#2e3644', '#404a5a', '#56627a', '#6e7c94', '#8a98b0']
INNER = ['#5a5e66', '#a0a6b0', '#c4c8d0', '#dadde4', '#eaedf2', '#f4f6fa', '#ffffff']
INK = '#140c0e'
def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)])
def build(fem):
    img = np.zeros((H, W, 4), np.uint8); pid = np.zeros((H, W), np.uint8)   # pid: 1 hair 2 skin 3 robe 4 robeD 5 inner
    def lay(m, idx, ramp, p):
        paint(img, m, idx, ramp); pid[m] = p
    yy, xx = np.indices((H, W))
    # hair behind: the long fall down the back, wider than the shoulders
    back = poly(W, H, [(19, 26), (24, 12), (34, 7), (46, 7), (56, 12), (61, 26), (63, 50), (66, 72), (14, 72), (17, 50)])
    lay(back, tone(back, None, bulge=8, base=.32, k=.4), HAIR, 1)
    # shoulders and robe
    body = poly(W, H, [(6, 80), (10, 66), (22, 60), (34, 57), (46, 57), (58, 60), (70, 66), (74, 80)])
    lay(body, tone(body, None, bulge=10, base=.5, k=.5), ROBE, 3)
    neck = poly(W, H, [(33, 46), (47, 46), (48, 60), (40, 64), (32, 60)], curve=False)
    lay(neck, tone(neck, None, bulge=4, base=.42, k=.4), SKIN, 2)
    img[(yy >= 47) & (yy <= 50) & neck, :3] = hexc(SKIN[2])                  # the shadow under the jaw
    vin = poly(W, H, [(34, 57), (46, 57), (44, 66), (40, 80), (36, 66)], curve=False)
    lay(vin, tone(vin, None, bulge=3, base=.62, k=.3), INNER, 5)
    for pts in (((32, 57), (38, 66), (43, 80)), ((48, 57), (43, 63))):           # the collar bands: left lapel over the right, the right one goes under
        band = mask_of(W, H, lambda d: d.line(list(pts), fill=255, width=4)) & body; lay(band, tone(band, None, bulge=2, base=.5), TRIM, 4)
    for x0 in (16, 63):                                                      # folds at the shoulder seam
        f = mask_of(W, H, lambda d: d.line([(x0, 66), (x0 + (4 if x0 < 40 else -4), 80)], fill=255, width=1)) & body
        img[f, :3] = hexc(ROBE[2])
    # the face, cheek to chin, a little narrower for the woman
    nw = 1 if fem else 0
    face = poly(W, H, [(27 + nw, 22), (40, 17), (53 - nw, 22), (54 - nw, 32), (52 - nw, 41), (47, 48), (40, 53 - nw), (33, 48), (28 + nw, 41), (26 + nw, 32)])
    lay(face, tone(face, None, light=(.35, -.6, .7), bulge=9, base=.74, k=.25), SKIN, 2)
    # ears half under the hair
    for ex in (24 + nw, 56 - nw):
        e = mask_of(W, H, lambda d: d.ellipse([ex - 2, 31, ex + 2, 39], fill=255)); lay(e, tone(e, None, bulge=2, base=.5), SKIN, 2)
    # eyes: a heavy upper lid with a flick at the outer corner, white, an iris three tall with a catchlight
    for cx, s_ in ((33, -1), (47, 1)):
        img[35, cx - 3:cx + 4, :3] = hexc(INK); img[36, cx - 3:cx + 4, :3] = hexc('#3a2220'); img[35, cx + 4 * s_, :3] = hexc(INK); img[34, cx + 4 * s_, :3] = hexc(INK) if fem else img[34, cx + 4 * s_, :3]
        img[37:39, cx - 3:cx + 4, :3] = hexc('#f4eee8'); img[37:40, cx - 1:cx + 2, :3] = hexc('#4a2c1c'); img[38:40, cx, :3] = hexc('#1a0e0a')
        img[37, cx - 1, :3] = hexc('#ffffff'); img[39, cx - 3, :3] = hexc(SKIN[3]); img[39, cx + 3, :3] = hexc(SKIN[3])
        img[40, cx - 2:cx + 3, :3] = hexc(SKIN[3]); img[33, cx - 3:cx + 3, :3] = hexc(SKIN[3])   # the crease above, the lower lid
        if fem: img[34, cx - 2:cx + 4 if s_ > 0 else cx + 3, :3] = hexc(INK)
    # brows: heavy and drawn down toward the nose for him, thin and arched for her
    for cx, s_ in ((33, -1), (47, 1)):
        for k in range(-4, 4):
            x = cx + k * (-s_); inner = k <= -3
            if fem: y = 31 - (1 if -1 <= k <= 1 else 0); img[y, x, :3] = hexc(HAIR[1]); pid[y, x] = 1
            else:
                y = 30 + (1 if inner else 0) + (1 if k >= 2 else 0)
                img[y, x, :3] = hexc(HAIR[1]); img[y + 1, x, :3] = hexc(HAIR[2]); pid[y:y + 2, x] = 1
    # the nose: a shadow down its right side and under the tip
    for y in range(37, 45): img[y, 42, :3] = hexc(SKIN[3]); img[y, 40, :3] = hexc(SKIN[5])     # the bridge lit, its far side shaded
    img[45, 38:43, :3] = hexc(SKIN[3]); img[45, 39, :3] = hexc('#7a4a3a'); img[45, 42, :3] = hexc('#7a4a3a'); img[44, 40, :3] = hexc(SKIN[6])
    # the mouth
    img[48, 37:44, :3] = hexc('#6a3a30' if not fem else '#a8343a'); img[49, 38:43, :3] = hexc(SKIN[3] if not fem else '#d86a6a')
    if fem: img[47, 38:43, :3] = hexc('#c04a4e')
    else: img[48, 36, :3] = hexc(SKIN[2]); img[48, 44, :3] = hexc(SKIN[2])
    # the cheeks warm, the jaw shaded on the far side
    for cx in ((30, 50) if fem else ()):
        m = ((xx - cx) ** 2 + (yy - 42) ** 2 <= 5) & face
        img[m, :3] = (img[m, :3] * .7 + hexc('#e89a8a' if fem else '#d89a80') * .3).astype(np.uint8)
    # hair in front: parted in the middle, swept to both sides over the brow, side locks down over the shoulders
    for side in (-1, 1):
        fr = poly(W, H, [(40, 13), (40 + side * 4, 18), (40 + side * 10, 21), (40 + side * 14, 26), (40 + side * 16, 36), (40 + side * 15, 44), (40 + side * 18, 40), (40 + side * 19, 26), (40 + side * 15, 13)])
        lay(fr, tone(fr, None, bulge=4, base=.4, k=.5), HAIR, 1)
        lock = poly(W, H, [(40 + side * 14, 40), (40 + side * 17, 46), (40 + side * 18, 60), (40 + side * 17, 76), (40 + side * 13, 72), (40 + side * 13, 58)])
        lay(lock, tone(lock, None, bulge=3, base=.36, k=.5), HAIR, 1)
    top = poly(W, H, [(26, 20), (30, 11), (40, 8), (50, 11), (54, 20), (46, 15), (40, 13), (34, 15)])
    lay(top, tone(top, None, bulge=4, base=.5, k=.55), HAIR, 1)
    # strands: light streaks combed back over the crown and down the locks
    for x0, y0, x1, y1 in ((34, 12, 28, 24), (38, 10, 31, 22), (46, 12, 52, 24), (42, 10, 49, 22), (24, 46, 25, 70), (56, 46, 55, 70)):
        st = mask_of(W, H, lambda d: d.line([(x0, y0), (x1, y1)], fill=255, width=1)) & (pid == 1)
        img[st, :3] = hexc(HAIR[5])
    # the topknot with a silver ring (a jade pin for her)
    knot = mask_of(W, H, lambda d: d.ellipse([33, 0, 47, 11], fill=255)); lay(knot, tone(knot, None, bulge=4, base=.5, k=.55), HAIR, 1)
    ring = (yy >= 8) & (yy <= 9) & (xx >= 35) & (xx <= 45); img[ring, :3] = hexc('#c8ccd4'); img[ring & (yy == 8), :3] = hexc('#f0f2f6'); pid[ring] = 0
    if fem:
        for k in range(14): img[5 - k // 5, 29 + k, :3] = hexc('#3aa878' if k < 3 else '#d8c070'); pid[5 - k // 5, 29 + k] = 0
        img[4:6, 28:30, :3] = hexc('#e04a40'); pid[4:6, 28:30] = 0
    # a dark outline round everything, two tones: ink outside, a softer line where hair meets skin
    op = img[..., 3] > 0; edge = np.zeros_like(op)
    p = np.pad(op, 1); edge = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~op
    img[edge, :3] = hexc(INK); img[edge, 3] = 255
    return img, pid
if __name__ == '__main__':
    out = []; maps = []
    for fem in (0, 1):
        a, p = build(fem); out.append(a); lum = a[..., :3].astype(int).sum(-1) // 3
        maps.append(np.dstack([p * 20, lum, np.zeros_like(p), (a[..., 3] > 0) * 255]).astype(np.uint8))
    Image.fromarray(np.concatenate(out, 1)).save('/home/claude/draft/img/xp/ava.png'); Image.fromarray(np.concatenate(maps, 1)).save('/home/claude/draft/img/xp/ava_map.png')
    bg = Image.new('RGBA', (W * 2 * 5, H * 5), (214, 200, 180, 255)); bg.alpha_composite(Image.fromarray(np.concatenate(out, 1)).resize(bg.size, Image.NEAREST)); bg.save('/tmp/ava.png')
