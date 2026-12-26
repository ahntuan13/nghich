# five hunt bosses on the game's own figure painter (frames rendered from chars.js by /tmp/hb.js into /tmp/hb), finished here:
# recoloured skin and hair, horns, extra faces, props. After Sơn Hải Kinh and old ghost lore; our own designs, nothing traced.
import numpy as np
from PIL import Image, ImageDraw
W, H, OX, OY = 72, 76, 18, 10
def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)])
def load(k, i):
    a = np.array(Image.open(f'/tmp/hb/{k}_{i}.png').convert('RGBA')); o = np.zeros((H, W, 4), np.uint8); o[OY:OY + 64, OX:OX + 36] = a; return o
def is_skin(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]; return (a[..., 3] > 0) & (r > g) & (g > b) & (r - b > 45) & (r > 120) & (g > 70)
def is_hair(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]; return (a[..., 3] > 0) & (b >= r) & (b - g < 70) & (r + g + b < 330) & (b > g)
def remap(a, m, ramp):
    L = a[..., :3].astype(int).sum(-1); lo, hi = L[m].min(), max(L[m].max(), L[m].min() + 1); R = np.array([hexc(c) for c in ramp])
    idx = np.clip(((L - lo) / (hi - lo) * (len(R) - 1)).round().astype(int), 0, len(R) - 1); a[m, :3] = R[idx[m]]; return a
def draw(a, f):
    im = Image.fromarray(a); d = ImageDraw.Draw(im); f(d); return np.array(im)
P = lambda x, y: (x + OX, y + OY)
def line(d, pts, c, w=1): d.line([P(*p) for p in pts], fill=c, width=w)
def px(d, x, y, c): d.point(P(x, y), fill=c)
def rect(d, x0, y0, x1, y1, c, o=None): d.rectangle([P(x0, y0), P(x1, y1)], fill=c, outline=o)
INK = '#0a0608'
def ghost(i):
    a = load('oanhon', i); a = remap(a, is_skin(a), ['#3a4050', '#7a8498', '#a8b2c4', '#ccd4e2', '#e8eef6'])
    def f(d):
        rect(d, 16, 8, 25, 23, '#0c0a12')                      # wet black hair hanging over the face
        for x in (17, 19, 24): line(d, [(x, 9), (x, 23)], '#1c1a26')
        rect(d, 22, 13, 23, 20, '#c8d0de'); px(d, 22, 16, '#ff3a2a'); px(d, 23, 16, '#ffb0a0'); px(d, 22, 19, '#7a1a1a')   # a slit of pale face, one red eye
    a = draw(a, f)
    yy = np.indices(a.shape[:2])[0]; fade = np.clip((OY + 64 - yy) / 18, 0, 1); a[..., 3] = (a[..., 3] * np.where(yy > OY + 42, fade, 1) * .92).astype(np.uint8)
    b = np.zeros_like(a); dy = [0, -1, -2, -1, 0, -1][i]; b[max(0, dy):H + min(0, dy)] = a[max(0, -dy):H - max(0, dy)] if dy else a
    b = np.roll(a, dy - 3, axis=0)                           # she floats a hand above the ground and bobs
    wisp = Image.fromarray(b); d = ImageDraw.Draw(wisp)
    for k in range(3): x = 10 + k * 6 + i % 2; d.point(P(x, 56 - k * 3 - i), fill=(200, 220, 255, 140))
    return np.array(wisp)
def puppeteer(i):
    a = load('khoiloi', i); a = remap(a, is_skin(a), ['#4a3a40', '#9a8a90', '#c4b8bc', '#e2d8da', '#f6f0f0'])
    pup = Image.open(f'/tmp/hb/conroi_{[0, 1, 2, 0, 2, 1][i]}.png').convert('RGBA'); pup = pup.resize((20, 36), Image.NEAREST)
    im = Image.fromarray(a); bob = [0, 1, 2, 1, 0, 1][i]; px0, py0 = OX + 34, OY + 22 + bob; im.alpha_composite(pup, (px0, py0)); d = ImageDraw.Draw(im)
    bar = [P(22, 36), P(31, 31)]; d.line(bar, fill='#3a2414', width=1); d.line([P(23, 37), P(31, 32)], fill='#8a6a40')   # the control bar in her hand
    for sx, sy, tx, ty in ((24, 35, 10, 3), (27, 33, 6, 18), (30, 31, 15, 18), (31, 31, 12, 33)):                        # the strings to its head, hands and feet
        d.line([P(sx, sy), (px0 + tx, py0 + ty)], fill=(236, 230, 210, 200))
    d.point(P(23, 16), fill='#ff2a2a')
    return np.array(im)
def headless(i):
    a = load('hinhthien', i); yy, xx = np.indices(a.shape[:2])
    a[yy < OY + 24, 3] = 0                                     # no head: the stump of the neck
    def f(d):
        d.ellipse([P(13, 22), P(23, 26)], fill='#5a1410', outline=INK); line(d, [(15, 23), (21, 23)], '#8a2a20')
        for ex in (14, 20):                                    # eyes where the breasts would be
            rect(d, ex, 29, ex + 3, 31, '#f0ead8', INK); px(d, ex + 1 + (i % 2), 30, '#c01a10'); px(d, ex + 2 - (i % 2), 30, '#2a0a08')
        rect(d, 14, 37, 22, 40, '#3a0808', INK)                # the mouth at the navel, teeth top and bottom
        for x in range(15, 22, 2): px(d, x, 37, '#f4f0e0'); px(d, x + 1, 40, '#e8e0d0')
        sw = [0, -1, -2, -1, 0, -1][i]                         # the axe raised behind, swaying
        line(d, [(9, 46), (5 + sw, 6)], '#3a2414', 2); line(d, [(10, 46), (6 + sw, 6)], '#7a5a34')
        d.polygon([P(6 + sw, 6), P(1 + sw, 3), P(-5 + sw, -1), P(-9 + sw, 4), P(-10 + sw, 10), P(-9 + sw, 16), P(-5 + sw, 21), P(1 + sw, 17), P(6 + sw, 13)], fill='#8a9298', outline=INK)
        line(d, [(-9 + sw, 4), (-10 + sw, 10), (-9 + sw, 16)], '#e8eef2'); line(d, [(-8 + sw, 5), (-9 + sw, 10), (-8 + sw, 15)], '#c0c8ce'); px(d, 2 + sw, 9, '#3a3e42')   # a broad crescent axe-head
        d.rectangle([P(24, 25), P(33, 49)], fill='#3e5a48', outline=INK)                  # the shield before him: green bronze, a boss, rivets
        d.rectangle([P(25, 26), P(32, 48)], outline='#6e8a6a'); d.ellipse([P(26, 34), P(31, 40)], fill='#8a7a3a', outline=INK); px(d, 28, 36, '#e8d890')
        for y in (28, 46): px(d, 26, y, '#c8b870'); px(d, 31, y, '#c8b870')
        for y in range(30, 47, 4): px(d, 25 + (y % 3), y, '#2a4034')
    return draw(a, f)
def yaksha(i):
    a = load('daxoa', i); hair = is_hair(a); a = remap(a, is_skin(a), ['#2a0808', '#6a1612', '#9a2a1c', '#c04a2a', '#d8704a'])
    a = remap(a, hair, ['#3a0806', '#7a1408', '#b82a10', '#e8501a', '#ff8a3a'])
    def f(d):
        for k in range(7):                                     # the mane of red hair standing up like flame
            x = 6 + k * 3; t = [3, 1, 0, 2, 0, 1, 3][k] - (i + k) % 2
            d.polygon([P(x, 6), P(x + 1, t - 4), P(x + 3, 6)], fill='#e8501a' if k % 2 else '#b82a10')
        d.polygon([P(19, 7), P(18, 1), P(21, 6)], fill='#efe6c8', outline=INK); d.polygon([P(24, 9), P(26, 3), P(26, 9)], fill='#efe6c8', outline=INK)   # two horns
        px(d, 23, 16, '#ffe040'); px(d, 24, 16, '#ffe040')
        rect(d, 20, 22, 22, 23, '#f4f0e0')                     # tusks
        sw = [0, 0, 1, 0, 1, 0][i]
        line(d, [(6, 60), (36, 12 - sw)], '#2a1a10', 2); line(d, [(7, 60), (37, 12 - sw)], '#7a5a34')                 # the trident's shaft through his hand
        for dx in (-3, 0, 3): line(d, [(36 + dx, 12 - sw), (37 + dx + 1, 3 - sw - (dx == 0) * 2)], '#c8ccd0')
        line(d, [(33, 12 - sw), (40, 12 - sw)], '#8a8e94'); px(d, 21, 40, '#c04a2a')
    return draw(a, f)
def threeface(i):
    a = load('tamdien', i); a = remap(a, is_skin(a), ['#3a3a40', '#8a8a92', '#b8b8c0', '#dcdce2', '#f4f4f8'])
    def f(d):
        rect(d, 7, 6, 26, 8, '#c08c20', INK); line(d, [(8, 7), (25, 7)], '#f4d060')                     # a gold war-helm: the band, a crest, wings at the temples
        d.polygon([P(15, 6), P(17, -3), P(19, 6)], fill='#d4a030', outline=INK); px(d, 17, 2, '#c01a1a')
        d.polygon([P(24, 6), P(29, 1), P(27, 7)], fill='#d4a030', outline=INK); d.polygon([P(9, 6), P(4, 1), P(6, 7)], fill='#d4a030', outline=INK)
        d.polygon([P(8, 11), P(11, 10), P(12, 21), P(8, 21), P(6, 16)], fill='#b03a28', outline=INK)   # the face on the back of his head, red and scowling
        px(d, 8, 14, '#ffe060'); line(d, [(7, 13), (9, 12)], INK); line(d, [(7, 18), (9, 18)], '#3a0808'); px(d, 7, 19, '#f0e8d8')
        line(d, [(20, 19), (24, 18)], '#3a0808'); px(d, 24, 17, '#3a0808')                           # the white face's grin
        sw = [0, 1, 1, 0, -1, 0][i]
        line(d, [(21, 40), (44, 18 + sw)], '#d8dee4', 2); line(d, [(22, 40), (45, 19 + sw)], '#8a929a')   # a long sabre held forward
        line(d, [(18, 43), (24, 37)], '#d4a030', 2)                                                    # its gold guard
        line(d, [(9, 38), (8, 46)], '#a01a1a'); d.polygon([P(5, 46), P(11, 46), P(10, 52), P(6, 52)], fill='#d4a030', outline=INK)   # the soul-bell on its cord
        px(d, 8, 53 + (i % 2), '#f4d060'); line(d, [(6, 48), (6, 50)], '#f6e090')
    return draw(a, f)
BUILD = {'oanhon': ghost, 'khoiloi': puppeteer, 'hinhthien': headless, 'daxoa': yaksha, 'tamdien': threeface}
if __name__ == '__main__':
    c = Image.new('RGBA', (W * 6, H * 5), (90, 120, 80, 255))
    for j, (k, fn) in enumerate(BUILD.items()):
        for i in range(6): c.alpha_composite(Image.fromarray(fn(i)), (i * W, j * H))
    c.resize((c.width * 3, c.height * 3), Image.NEAREST).save('/tmp/humans.png')
