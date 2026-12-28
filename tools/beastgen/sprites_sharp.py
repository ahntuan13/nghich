import sys, json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
sys.path.insert(0, sys.path[0]); from cut import SRC, mask, comps
sp, repo = sys.argv[1:3]
# art key: (sheet, component pick, crop box in the sheet or None, flip)
PICK = {
 'nh_moc_v': ('moc', 0, (0, 0, 438, 700), 0), 'nh_moc': ('moc', 1, None, 1),
 'nh_thuy_v': ('thuy', 0, (0, 0, 480, 736), 0), 'nh_thuy': ('thuy', 3, (488, 316, 608, 516), 0),
 'nh_hoa_v': ('hoa', 0, (0, 0, 442, 736), 0), 'nh_hoa': ('hoa', 5, None, 0),
 'nh_kim_v': ('kim', 0, (0, 0, 440, 736), 0), 'nh_kim': ('kim', 5, None, 1),
 'nh_tho_v': ('tho', 0, None, 0), 'nh_tho': ('tho', 1, None, 0),
 'vm_thuy_v': ('croc', 0, None, 0), 'vm_thuy': ('croc', 2, None, 0),
 'vm_hoa_v': ('hippo', 0, None, 0), 'vm_hoa': ('hippo', 2, None, 0),
 'vm_kim_v': ('rat', 0, None, 0), 'vm_kim': ('rat', 2, None, 1),
 'vm_tho_v': ('rhino', 0, (0, 0, 398, 736), 0), 'vm_tho': ('rhino', 0, (384, 392, 736, 736), 1),
}
COL = {'moc': (110, 255, 140), 'thuy': (110, 210, 255), 'hoa': (255, 170, 60), 'kim': (240, 240, 255), 'tho': (255, 205, 90)}
def figure(k):
    sheet, idx, box, flip = PICK[k]
    a, fg = mask(sp, sheet)
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]); bg = np.median(border, axis=0); diff = np.abs(a - bg).sum(2)
    # background shut in between legs and arms
    hole, n = ndimage.label(diff < (34 if sheet in ('rhino', 'hoa') else 20))
    sizes = ndimage.sum(np.ones_like(hole), hole, range(1, n + 1))
    fg = fg & ~np.isin(hole, [i + 1 for i, s in enumerate(sizes) if s > 120])
    if sheet == 'rhino': fg &= ~((diff < 75) & (a.min(2) > 175))  # its backdrop is a soft gradient
    if box:
        keep = np.zeros_like(fg); x0, y0, x1, y1 = box; keep[y0:y1, x0:x1] = True; fg &= keep
        lab, cs = comps(fg); sel = lab == cs[0][1]
    else:
        lab, cs = comps(mask(sp, sheet)[1]); sel = (lab == cs[idx][1]) & fg
        lab2, n2 = ndimage.label(sel); s2 = ndimage.sum(sel, lab2, range(1, n2 + 1)); sel = lab2 == (1 + int(np.argmax(s2)))
    ys, xs = np.nonzero(sel); rgba = np.dstack([a, sel * 255]).astype(np.uint8)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # the pale ground shadow under the feet (cool white; bone and teeth are warm, so they stay)
    r, gg, b = [rgba[..., i].astype(int) for i in range(3)]; H = rgba.shape[0]; low = np.arange(H)[:, None] > H * (.62 if k == 'vm_tho' else .9)
    pale = low & (r + gg + b > (420 if k in ('vm_tho', 'nh_tho_v', 'vm_kim_v') else 510)) & (b >= r - 4)
    if k == 'vm_tho': pale |= low & (b > r + 18) & (r + gg + b > 270)
    if k == 'nh_tho_v': pale &= np.arange(H)[:, None] > H * .93
    rgba[..., 3][pale] = 0
    lab3, n3 = ndimage.label(rgba[..., 3] > 0); s3 = ndimage.sum(rgba[..., 3] > 0, lab3, range(1, n3 + 1)); rgba[..., 3][~np.isin(lab3, [i + 1 for i, v in enumerate(s3) if v > s3.max() * .02])] = 0
    ys, xs = np.nonzero(rgba[..., 3]); rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    im = Image.fromarray(rgba, 'RGBA'); return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
def outline(a, col, alpha=255):
    op = a[..., 3] > 0; ring = ndimage.binary_dilation(op) & ~op
    out = a.copy(); out[ring] = (*col, alpha); return out
def pixel(im, h, king, col):
    w = round(im.width * h / im.height)
    if not king:
        # sharpen at twice the final size first: faces, plates and weapons keep their edges through the shrink
        im = im.filter(ImageFilter.UnsharpMask(radius=max(2, im.height / h / 2), percent=170, threshold=2))
    arr = np.asarray(im).astype(float); al = arr[..., 3:] / 255
    pre = Image.fromarray(np.dstack([arr[..., :3] * al, arr[..., 3]]).astype(np.uint8), 'RGBA').resize((w, h), Image.BOX)
    p = np.asarray(pre).astype(float); al = p[..., 3:] / 255
    rgb = np.clip(p[..., :3] / np.maximum(al, 1e-3), 0, 255); rgb = np.clip((rgb - 128) * (1.08 if king else 1.2) + (128 if king else 134), 0, 255).astype(np.uint8)
    if not king: rgb = np.asarray(Image.fromarray(rgb, 'RGB').filter(ImageFilter.UnsharpMask(radius=1, percent=110, threshold=1)))
    q = np.asarray(Image.fromarray(rgb, 'RGB').quantize(colors=40 if king else 28, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
    a = np.dstack([q, np.where(al[..., 0] > .5, 255, 0)]).astype(np.uint8)
    a = np.pad(a, ((3, 1), (3, 3), (0, 0)))
    a = outline(a, (22, 14, 18))
    if king: a = outline(a, col, 210)
    return a
def shift(a, dy):
    out = np.zeros_like(a)
    if dy > 0: out[dy:] = a[:-dy]
    elif dy < 0: out[:dy] = a[-dy:]
    else: out[:] = a
    return out
def over(b, t):
    out = b.copy(); m = t[..., 3] > 0; out[m] = t[m]; return out
def frames(a, king):
    H, W = a.shape[:2]; cut = int(H * .72); lift = 3 if king else 2
    top = np.zeros_like(a); top[:cut + 2] = a[:cut + 2]
    legs = np.zeros_like(a); legs[cut:] = a[cut:]
    idle1 = over(legs, shift(top, 1))
    def step(side):
        l = legs.copy(); half = slice(0, W // 2) if side == 0 else slice(W // 2, W)
        l[:, half] = shift(legs[:, half], -lift)
        return over(l, shift(top, -1))
    return [a, idle1, idle1, step(0), a, step(1)]
meta = {}
def save(k, fr, col_key):
    H, W = fr[0].shape[:2]
    Image.fromarray(np.concatenate(fr, axis=1), 'RGBA').save(f'{repo}/src/img/xp/{k}.png', optimize=True)
    meta[k] = [W, H]
for k in PICK:
    king = k.endswith('_v'); el = k.split('_')[1]
    save(k, frames(pixel(figure(k), 108 if king else 54, king, COL[el]), king), el)
# the wood pack of the full-circle tier is the game's own black wind wolf, repainted moss green (the supplied wolf picture is a studio's, so it is not used)
src = np.asarray(Image.open(f'{repo}/src/img/xp/haclang.png').convert('RGBA'))
lum = src[..., :3].astype(float) @ [.3, .59, .11]
grn = np.clip(np.dstack([lum * .75 + 12, lum * 1.45 + 34, lum * .8 + 20]), 0, 255)
red = (src[..., 0].astype(int) - src[..., 2].astype(int) > 70)
grn[red] = src[..., :3][red]
g = np.dstack([grn, src[..., 3]]).astype(np.uint8); fw = g.shape[1] // 6
small = [np.pad(g[:, i * fw:(i + 1) * fw], ((2, 0), (2, 2), (0, 0))) for i in range(6)]
save('vm_moc', small, 'moc')
big = [outline(np.pad(np.repeat(np.repeat(g[:, i * fw:(i + 1) * fw], 2, 0), 2, 1), ((3, 1), (3, 3), (0, 0))), COL['moc'], 220) for i in range(6)]
save('vm_moc_v', big, 'moc')
# a sheet to look over
order = sorted(meta); cw = max(w for w, h in meta.values()); W = Image.new('RGBA', (cw * 5, 4 * 118), (96, 112, 84, 255))
for n, k in enumerate(order):
    im = Image.open(f'{repo}/src/img/xp/{k}.png'); w, h = meta[k]; W.alpha_composite(im.crop((0, 0, w, h)), ((n % 5) * cw, (n // 5) * 118))
W.resize((W.width * 2, W.height * 2), Image.NEAREST).save(sp + '/art-view/sprites.png')
print(json.dumps(meta))
