# reshaping the wolf: sample it through a mapping (nearest pixel), grow legs thicker with their own colours
import numpy as np
from scipy import ndimage as nd
def remap(a, fx, fy):
    """dst[y, x] = a[fy, fx] (nearest); fx, fy are arrays of the dst shape"""
    H, W = a.shape[:2]; xi = np.round(fx).astype(int); yi = np.round(fy).astype(int)
    ok = (xi >= 0) & (xi < W) & (yi >= 0) & (yi < H); out = np.zeros(fx.shape + (4,), np.uint8)
    out[ok] = a[yi[ok], xi[ok]]; return out
def body_warp(a, W, H, sx=1., ts=1., ls=1., ly=50, cx=80, ox=0, ground=79):
    """stretch the wolf: sx along its length about cx, trunk height ×ts above the belly line ly, legs ×ls below; paws stay on the ground row"""
    yy, xx = np.indices((H, W)).astype(float); gd = ground
    lyd = gd - (ground - ly) * ls
    fy = np.where(yy >= lyd, ly + (yy - lyd) / ls, ly - (lyd - yy) / ts)
    fx = cx + (xx - ox - cx) / sx
    return remap(a, fx, fy)
def thicken(a, mask, n=1):
    """grow the pixels in mask outward by n, each new pixel taking the colour of the nearest grown-from pixel"""
    op = (a[..., 3] > 0) & mask
    grown = nd.binary_dilation(op, np.ones((1, 3), bool), iterations=n) & ~(a[..., 3] > 0)
    _, (iy, ix) = nd.distance_transform_edt(~op, return_indices=True)
    b = a.copy(); b[grown] = a[iy[grown], ix[grown]]; return b
