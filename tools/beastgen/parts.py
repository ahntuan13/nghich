# the wolf cut into parts: body (with legs), head, tail, legs; polygons hand-fitted on the 160x80 frames, the same for all six
import numpy as np
from shade import mask_of
TAIL = [(47, 14), (47, 45), (41, 49), (39, 52), (38, 62), (8, 66), (4, 14)]
HEAD = [(100, 0), (160, 0), (160, 46), (112, 46), (104, 36), (100, 20)]
MANE = lambda x: 19 - max(0, x - 78) * .16  # the back line a smooth-coated beast keeps: wolf's mane and hackles above it go
def region(poly): return mask_of(160, 80, lambda d: d.polygon(poly, fill=255))
def legs_mask(y0=50): m = np.zeros((80, 160), bool); m[y0:, 30:130] = True; return m
