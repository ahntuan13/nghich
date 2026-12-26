# contact sheet of full-size frames, for checking by eye
from PIL import Image
import numpy as np
def sheet(rows, z=2, bg=(111, 138, 74, 255)):
    W = max(sum(f.shape[1] for f in r) for r in rows) * z; H = sum(max(f.shape[0] for f in r) for r in rows) * z
    out = Image.new('RGBA', (W, H), bg); y = 0
    for r in rows:
        x = 0
        for f in r: im = Image.fromarray(f); out.alpha_composite(im.resize((im.width * z, im.height * z), Image.NEAREST), (x, y)); x += im.width * z
        y += max(f.shape[0] for f in r) * z
    return out
