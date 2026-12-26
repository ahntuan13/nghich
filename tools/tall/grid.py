import numpy as np
from PIL import Image
im = np.array(Image.open('/mnt/user-data/uploads/4e70709e-image.png').convert('RGB')).astype(float)
def score(axis, p, o):
    g = np.abs(np.diff(im.sum(2), axis=axis)).sum(1 - axis)  # edge strength per column/row boundary
    pos = np.arange(o, len(g), p).round().astype(int); pos = pos[pos < len(g)]
    return g[pos].mean() / g.mean()
best = {}
for ax in (1, 0):
    best[ax] = max(((score(ax, p, o), p, o) for p in np.arange(3.7, 4.4, .01) for o in np.arange(0, 4.4, .1)), key=lambda t: t[0])
print(best)
