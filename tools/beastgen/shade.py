# painting helpers in the pack's manner: forms lit from above, the wolf's own fur strokes, a near-black outline and a pale rim outside
import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw
from recolor import hexc, lum
def mask_of(w, h, draw):
    im = Image.new('L', (w, h), 0); draw(ImageDraw.Draw(im)); return np.array(im) > 127
def fur_tex(wolf):
    L = lum(wolf[20:46, 52:100, :3].astype(float)); L = (L - L.mean()) / (L.std() + 1e-6); return L
def shade(mask, ramp, tex=None, light=(.25, -1, .55), bulge=7, base=.52, k=.5, tk=.16, ox=0, oy=0):
    """mask → RGBA painted through ramp (index 0 is the outline colour, kept for outline_all)."""
    h = np.minimum(nd.distance_transform_edt(mask), bulge) / bulge; h = nd.gaussian_filter(np.sqrt(h), 1.2)
    gy, gx = np.gradient(h); n = np.dstack([-gx * 4, -gy * 4, np.full(h.shape, .35)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    l = np.array(light, float); l /= np.linalg.norm(l); d = n @ l
    t = base + k * (d - .45)
    if tex is not None:
        th, tw = tex.shape; yy, xx = np.indices(mask.shape); t = t + tk * tex[(yy + oy) % th, (xx + ox) % tw]
    R = np.array([hexc(c) for c in ramp]); i = np.clip(np.round(t * (len(R) - 2)) + 1, 1, len(R) - 1).astype(int)
    out = np.zeros(mask.shape + (4,), np.uint8); out[..., :3] = R[i]; out[..., 3] = mask * 255; return out
def over(dst, src, x=0, y=0):
    """alpha-over src onto dst at x, y (hard alpha, pixel art)"""
    h, w = src.shape[:2]; H, W = dst.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0: return dst
    s = src[y0 - y:y1 - y, x0 - x:x1 - x]; m = s[..., 3] > 0; d = dst[y0:y1, x0:x1]; d[m] = s[m]; return dst
def strip_rim(a):
    """drop the source's pale warm rim so outline_all can draw one rim round the new silhouette"""
    rgb = a[..., :3].astype(float); op = a[..., 3] > 0; out_ = ~op
    near = nd.binary_dilation(out_, np.ones((3, 3))) & op
    warm = (rgb[..., 0] - rgb[..., 2] > 4) & (lum(rgb) > 100)
    b = a.copy(); b[near & warm, 3] = 0; return b
def outline_all(a, ink='#060406', rim='#f2dcdf', rim_side=None):
    op = a[..., 3] > 0; inner = op & ~nd.binary_erosion(op, np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]]))
    b = a.copy(); dark = lum(b[..., :3].astype(float)) < 40
    b[inner & ~dark, :3] = hexc(ink)
    if rim:
        ring = nd.binary_dilation(op, np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]])) & ~op
        if rim_side is not None: ring &= rim_side
        b[ring, :3] = hexc(rim); b[ring, 3] = 255
    return b
def tone(mask, tex=None, light=(.25, -1, .55), bulge=7, base=.52, k=.5, tk=.16, n=6):
    """tone index 1..n for each pixel of mask (same lighting as shade)"""
    h = np.minimum(nd.distance_transform_edt(mask), bulge) / bulge; h = nd.gaussian_filter(np.sqrt(h), 1.2)
    gy, gx = np.gradient(h); nn = np.dstack([-gx * 4, -gy * 4, np.full(h.shape, .35)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True)
    l = np.array(light, float); l /= np.linalg.norm(l); t = base + k * (nn @ l - .45)
    if tex is not None:
        th, tw = tex.shape; yy, xx = np.indices(mask.shape); t = t + tk * tex[yy % th, xx % tw]
    return np.clip(np.round(t * (n - 1)) + 1, 1, n).astype(int)
def paint(img, mask, idx, ramp):
    """colour mask's pixels by tone index through ramp (ramp[0] = outline colour, ramp[1..] = shades dark→light)"""
    R = np.array([hexc(c) for c in ramp]); i = np.clip(idx, 1, len(R) - 1); img[mask, :3] = R[i[mask]]; img[mask, 3] = 255; return img
def tube(w, h, pts, r0, r1):
    """mask of a thick stroke along pts, radius r0→r1, and u (0..1 along it) for every pixel"""
    pts = np.array(pts, float); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]; L = seg[-1]
    m = np.zeros((h, w), bool); u = np.zeros((h, w)); yy, xx = np.indices((h, w))
    for s in np.linspace(0, L, int(L * 2) + 2):
        j = min(np.searchsorted(seg, s, 'right') - 1, len(pts) - 2); t = (s - seg[j]) / max(seg[j + 1] - seg[j], 1e-6)
        p = pts[j] * (1 - t) + pts[j + 1] * t; r = r0 + (r1 - r0) * s / L
        d = (xx - p[0]) ** 2 + (yy - p[1]) ** 2 <= r * r; new = d & ~m; u[new] = s / L; m |= d
    return m, u
def smooth(pts, n=6, closed=True):
    """Catmull-Rom through pts: a curved outline from a few hand-placed points"""
    P = list(pts); out = []; m = len(P)
    rng = range(m) if closed else range(m - 1)
    for i in rng:
        p0, p1, p2, p3 = (P[(i - 1) % m], P[i], P[(i + 1) % m], P[(i + 2) % m]) if closed else (P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, m - 1)])
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(tuple(.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3) for k in (0, 1)))
    if not closed: out.append(tuple(P[-1]))
    return out
def poly(w, h, pts, curve=True): return mask_of(w, h, lambda d: d.polygon(smooth(pts) if curve else pts, fill=255))
