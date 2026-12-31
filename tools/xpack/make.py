"""Xianxia Pixel Pack 2.1 (CC0) -> the talk portraits and the skill effects of the game.
python3 -I tools/xpack/make.py <pack folder> src
Writes src/img/xp/faces.png (one row a person: neutral, happy, angry) and src/img/fx/xf-*.png, and prints the two tables:
the faces' order for src/faces.js and the frames for src/fxsheets.js."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
P, OUT = Path(sys.argv[1]), Path(sys.argv[2])
C = 128  # an effect cell in the game, half the pack's
# effect: ramp from outline to core, anchor (px, py) in the 128 cell, milliseconds a frame
FX = {
  'sword_rain':  (['#2a1a08', '#a86a18', '#ffcf5a', '#fffbe0'], (64, 116), 62),
  'lotus':       (['#0c2414', '#2a8a48', '#86e884', '#f6ffe0'], (64, 116), 62),
  'frost_shard': (['#0c1e3c', '#2a78c8', '#8ae0ff', '#ffffff'], (64, 96), 46),
  'phoenix':     (['#38080a', '#c83818', '#ffa63a', '#fff6c0'], (64, 116), 66),
  'stone_spike': (['#241608', '#7a5228', '#d8a860', '#fff0c8'], (64, 122), 66),
  'taiji':       (['#2a1c08', '#b07a20', '#ffd870', '#fffdf0'], (64, 64), 46),
  'tribulation': (['#1c1440', '#6a5ae0', '#b8c8ff', '#ffffff'], (64, 124), 50),
  'ascend':      (['#2c2008', '#c08a28', '#ffe08a', '#fffef0'], (64, 122), 80),
  'tiger_claw':  (['#2a0608', '#a01c20', '#ff6a4a', '#fff0d8'], (64, 64), 26),
}
rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
BORDER = {'sword_rain', 'frost_shard', 'tiger_claw'}; SKIP = {'phoenix': {2}}  # sheets with cell borders; a frame whose glare is cut off square
def clean(c, border):
    """drop the faint cell borders and dust the sheets carry"""
    c = c.copy(); a = c[..., 3]; lum = c[..., :3].mean(-1)
    a[a < 90] = 0
    for ax in (0, 1) if border else ():  # a straight thin dark line across most of the cell is a border
        m = (a > 0) & (lum < 110)
        for i in np.where(m.sum(ax) > 150)[0]:
            if ax == 0: a[m[:, i], i] = 0
            else: a[i, m[i]] = 0
    return c
def fx(k):
    ramp, (px, py), ms = FX[k]
    s = np.array(Image.open(P / 'fx' / f'xf_{k}.png').convert('RGBA')); qs = [q for q in range(s.shape[1] // 256) if q not in SKIP.get(k, ())]; n = len(qs)
    R = np.array([rgb(h) for h in ramp], float); row = min(n, 6); o = Image.new('RGBA', (row * C, -(-n // row) * C)); f = []
    for i, q in enumerate(qs):
        c = np.array(Image.fromarray(clean(s[:, q * 256:q * 256 + 256], k in BORDER)).resize((C, C), Image.BOX)).astype(float)
        c[..., 3] = np.where(c[..., 3] < 110, 0, 255)
        t = np.round(c[..., :3].mean(-1) / 255 * 9) / 9 * 3; j = np.clip(t.astype(int), 0, 2); u = (t - j)[..., None]
        c[..., :3] = R[j] * (1 - u) + R[j + 1] * u
        x, y = i % row * C, i // row * C; o.paste(Image.fromarray(c.astype('uint8')), (x, y)); f.append([x, y, ms])
    o.quantize(32, method=Image.FASTOCTREE).save(OUT / 'img' / 'fx' / f'xf-{k}.png', optimize=True)
    return {'w': C, 'h': C, 'px': px, 'py': py, 'loop': False, 'f': f}
def faces():
    F = P / 'characters'; who = sorted(f.name[7:-12] for f in F.glob('xf_npc_*_neutral.png')); o = Image.new('RGBA', (3 * 144, len(who) * 128))
    for r, k in enumerate(who):
        third = 'angry' if (F / f'xf_npc_{k}_angry.png').exists() else next(f.name.split('_')[-1][:-4] for f in sorted(F.glob(f'xf_npc_{k}_*.png')) if f.name.split('_')[-1] not in ('neutral.png', 'happy.png'))
        for q, e in enumerate(('neutral', 'happy', third)):
            f = F / f'xf_npc_{k}_{e}.png'; im = Image.open(f if f.exists() else F / f'xf_npc_{k}_neutral.png').convert('RGBA')
            w = im.width; im = im.crop(((w - 144) // 2, im.height - 128, (w - 144) // 2 + 144, im.height)) if w > 144 else im
            o.alpha_composite(im, (q * 144 + (144 - im.width) // 2, r * 128 + 128 - im.height))
    o.quantize(255, method=Image.FASTOCTREE).save(OUT / 'img' / 'xp' / 'faces.png', optimize=True)
    return who
if __name__ == '__main__':
    print(' '.join(faces())); print(json.dumps({f'xf-{k}': fx(k) for k in FX}, separators=(',', ':'))[1:-1])
