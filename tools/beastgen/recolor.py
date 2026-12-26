import numpy as np
def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
def lum(a): return a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
ANCH = [3, 31, 40, 62, 93, 125, 190]  # the wolf's grey ramp by luminance: outline, deep shade ... highlight
def recolor(a, ramp, rim=None, mask=None):
    """Repaint the wolf's cool greys through ramp (7 hex colours at ANCH); its warm rim and mouth through rim (lighter tints).
    The red eye stays. mask (bool HxW) limits the change to part of the beast."""
    out = a.copy(); rgb = a[..., :3].astype(float); L = lum(rgb); op = a[..., 3] > 0
    warm = (rgb[..., 0] - rgb[..., 2] > 4) & (L > 50); eye = (rgb[..., 0] > 140) & (rgb[..., 1] < 60)
    R = np.array([hexc(c) for c in ramp])
    def through(L, R, A):
        i = np.clip(np.searchsorted(A, L) - 1, 0, len(A) - 2); t = np.clip((L - np.array(A)[i]) / (np.array(A)[i + 1] - np.array(A)[i]), 0, 1)[..., None]
        return R[i] * (1 - t) + R[i + 1] * t
    body = op & ~warm & ~eye
    if mask is not None: body &= mask
    out[body, :3] = np.clip(through(L[body], R, ANCH), 0, 255)
    if rim is not None:
        W = np.array([hexc(c) for c in rim]); wm = op & warm & ~eye
        if mask is not None: wm &= mask
        out[wm, :3] = np.clip(through(L[wm], W, [50, 120, 180, 245]), 0, 255)
    return out
