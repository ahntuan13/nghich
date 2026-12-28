# The pack's beasts came with a pale rim round them that reads as a blurred halo on grass, worse once a boss is blown up.
# Turns every pale edge pixel into a dark outline tinted by the body beside it. Run once from the repo root:
#   python tools/beastgen/rim.py name...      (rewrites src/img/xp/name.png)
import sys
import numpy as np
from PIL import Image
LUM = np.array([.3, .59, .11])

def derim(a):
    a = a.copy(); h, w = a.shape[:2]; op = a[..., 3] > 0; rgb = a[..., :3].astype(float); lum = rgb @ LUM
    pad = np.pad(op, 1); edge = op & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    out = a.copy()
    for y, x in zip(*np.nonzero(edge)):
        near = [(y + dy, x + dx) for dy in range(-2, 3) for dx in range(-2, 3) if 0 <= y + dy < h and 0 <= x + dx < w and op[y + dy, x + dx] and not edge[y + dy, x + dx]]
        if not near: continue
        body = np.median([rgb[p] for p in near], axis=0)
        if lum[y, x] < 140 or lum[y, x] < body @ LUM + 30: continue   # a dark or true body edge is left as drawn
        out[y, x, :3] = np.clip(body * .28 + 6, 0, 255)
    return out

def inner(a):
    """Sprites that already got a dark outline keep their pale rim just inside it: dim that ring too (--inner)."""
    def erode(m):
        p = np.pad(m, 1); return m & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    op = a[..., 3] > 0; rgb = a[..., :3].astype(float); lum = rgb @ LUM; h, w = op.shape
    in1 = erode(op); core = erode(erode(in1)); out = a.copy()
    for y, x in zip(*np.nonzero(in1 & ~erode(in1))):
        near = [(y + dy, x + dx) for dy in range(-3, 4) for dx in range(-3, 4) if 0 <= y + dy < h and 0 <= x + dx < w and core[y + dy, x + dx]]
        if len(near) < 3: continue
        body = np.median([rgb[p] for p in near], axis=0)
        if lum[y, x] < 140 or lum[y, x] < body @ LUM + 45: continue
        out[y, x, :3] = np.clip(body * .6, 0, 255)
    return out

if __name__ == '__main__':
    fn = inner if '--inner' in sys.argv else derim
    for k in [k for k in sys.argv[1:] if k != '--inner']:
        p = f'src/img/xp/{k}.png'; a = np.array(Image.open(p).convert('RGBA')); b = fn(a)
        Image.fromarray(b).save(p, optimize=True); print(k, int((a != b).any(-1).sum()))
