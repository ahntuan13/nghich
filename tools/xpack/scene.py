# Trees, houses and ornaments of the maps from the CC0 "Xianxia Pixel Pack" by willYEE, brought to the size of the game's maps and packed
# as palette + run lengths (village2.js unpackPic), so a map can be drawn at once without waiting for pictures to load.
#   python3 -I tools/xpack/scene.py <pack folder> > src/scenepics.js
import sys, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
P = sys.argv[1].rstrip('/') + '/backgrounds/bg_'
SYM = [c for c in map(chr, range(35, 127)) if c not in '\\`'][:90]
load = lambda n: Image.open(P + n + '.png').convert('RGBA')
def small(im, w, n=30, h=None):  # shrink, then every pixel back to the nearest colour of the drawing's own palette, edges hard
    h = h or round(im.height * w / im.width); f = np.array(im).astype(float); a = f[..., 3:] / 255; f[..., :3] *= a
    r = np.stack([np.array(Image.fromarray(f[..., i].astype('float32')).resize((w, h), Image.BOX)) for i in range(4)], -1); al = r[..., 3]; rgb = np.clip(r[..., :3] / np.maximum(al[..., None], 1) * 255, 0, 255)
    l = rgb.mean(2, keepdims=True); rgb = np.clip((rgb - l) * 1.1 + l, 0, 255); on = al > 118
    q = Image.fromarray(rgb.astype('uint8')).quantize(n, dither=Image.Dither.NONE).convert('RGB'); o = np.dstack([np.array(q), np.where(on, 255, 0)]).astype('uint8'); o[~on] = 0
    p = np.pad(on, 1); e = on & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); o[e, :3] = (o[e, :3] * .5).astype('uint8'); return o
def pack(o):
    h, w = o.shape[:2]; pal, idx, out, v = [], {}, [], []
    for r, g, b, a in o.reshape(-1, 4).tolist():
        k = '%02x%02x%02x' % (r, g, b)
        if not a: v.append(0); continue
        if k not in idx: idx[k] = len(pal) + 1; pal.append(k)
        v.append(idx[k])
    i = 0
    while i < len(v):
        j = i
        while j < len(v) and v[j] == v[i] and j - i < 8000: j += 1
        n = j - i; out.append((SYM[v[i]] if v[i] < 88 else SYM[88] + SYM[v[i] - 88]) + (SYM[n] if n < 89 else SYM[89] + SYM[n // 90] + SYM[n % 90])); i = j
    return [w, h, pal, ''.join(out)]
def ramp(o, stops):  # a drawing in greys laid over another scale of colours
    f = o.astype(float); l = f[..., :3] @ [.3, .59, .11] / 190; s = np.array(stops, float); t = np.clip(l, 0, 1) * (len(s) - 1); i = np.minimum(t.astype(int), len(s) - 2); u = (t - i)[..., None]; f[..., :3] = s[i] * (1 - u) + s[i + 1] * u; return f.astype('uint8')
X = lambda *c: [tuple(int(k[i:i + 2], 16) for i in (1, 3, 5)) for k in c]
STRAW, SLATE = X('#1e1408', '#4a3414', '#7c5a22', '#b08a3a', '#dcb95c', '#f6e2a0'), X('#0c1018', '#222c3a', '#3c4a5c', '#66788c', '#9cb0c0', '#d4e0e8')
WOOD = X('#170c06', '#3a2212', '#643e20', '#8e5e34', '#b8875a', '#dcb488')
def hut(roof, wall, door, side=0):  # the gallery's roof over the moon gate's weathered wall, with a door, windows and posts
    g, m = load('mid_02_03'), load('mid_02_02'); W, RH, WH = 400, 150, 190; im = Image.new('RGBA', (W + side, RH + WH - 22)); y0 = RH - 22; d = ImageDraw.Draw(im)
    left, right = m.crop((0, 86, 104, 236)), m.crop((284, 86, 394, 236)); x = 34
    for t in (left, right, left.transpose(0), right): t = t.resize((t.width, WH), Image.NEAREST); im.alpha_composite(t.crop((0, 0, min(t.width, W - 34 - x), WH)), (x, y0)); x += t.width; 
    if wall == 'wood':
        a = np.array(im); r = a[y0:, 34:W - 34]; r[...] = ramp(r, WOOD); r[:, ::13, :3] = r[:, ::13, :3] // 3; a[y0:, 34:W - 34] = r; im = Image.fromarray(a); d = ImageDraw.Draw(im)
    if wall == 'mud': a = np.array(im); r = a[y0:, 34:W - 34]; r[...] = ramp(r, X('#1c120a', '#4a3420', '#7c5c3a', '#b08c5e', '#d8ba8c', '#f0dcb4')); a[y0:, 34:W - 34] = r; im = Image.fromarray(a); d = ImageDraw.Draw(im)
    b = y0 + WH
    d.rectangle((34, y0, W - 35, y0 + 30), fill=None); sh = Image.new('RGBA', im.size); ImageDraw.Draw(sh).rectangle((34, y0 + 10, W - 35, y0 + 38), fill=(10, 6, 12, 120)); im.alpha_composite(sh); d = ImageDraw.Draw(im)
    dx = door; d.rectangle((dx - 6, b - 138, dx + 60, b - 6), fill='#1c0e08'); d.rectangle((dx, b - 132, dx + 54, b - 6), fill='#5a3218')
    for k in (dx + 13, dx + 26, dx + 40): d.rectangle((k, b - 132, k + 2, b - 6), fill='#34190c')
    d.rectangle((dx + 24, b - 132, dx + 29, b - 6), fill='#1c0e08'); d.rectangle((dx, b - 84, dx + 54, b - 79), fill='#7c4a24'); d.rectangle((dx - 10, b - 8, dx + 64, b), fill='#8c8676')
    WIN = [k for k in (66, 216, 290) if abs(k + 20 - dx - 27) > 62][:2]
    for k in WIN:
        d.rectangle((k, y0 + 52, k + 48, y0 + 112), fill='#2a160c'); d.rectangle((k + 5, y0 + 58, k + 43, y0 + 106), fill='#ffd27a')
        for t in (17, 30): d.rectangle((k + t, y0 + 58, k + t + 3, y0 + 106), fill='#5a3218')
        d.rectangle((k + 5, y0 + 80, k + 43, y0 + 83), fill='#5a3218')
    for k in (34, 190, W - 48): d.rectangle((k, y0 + 6, k + 13, b - 4), fill='#4a2a16'); d.rectangle((k + 2, y0 + 6, k + 5, b - 4), fill='#8a5a34'); d.rectangle((k - 4, b - 10, k + 17, b), fill='#8c8676')
    r = np.array(g.crop((0, 0, 400, 92)).resize((W, RH), Image.LANCZOS)); r[r[..., 3] < 128] = 0; r = ramp(r, roof) if roof else r
    if roof is STRAW:  # straw: no tiles, bundles of stalks and three bound courses
        y, x = np.mgrid[:RH, :W]; n = np.random.default_rng(4).random((RH // 9 + 2, W)); f = r[..., :3].astype(float) * .55 + np.array(STRAW[3]) * .45; f *= (.74 + .5 * n[y // 9, x])[..., None]; f *= np.where((y % 48 > 41) & (y > 30), .55, 1)[..., None]; on = r[..., 3] > 0; r[..., :3] = np.where(on[..., None], np.clip(f, 0, 255), 0).astype('uint8')
    im.alpha_composite(Image.fromarray(r), (0, 0))
    if side:  # firewood stacked under a lean-to
        d.polygon([(W - 30, y0 + 14), (W + side - 4, y0 + 50), (W + side - 4, y0 + 64), (W - 30, y0 + 30)], fill='#8a6426'); d.line([(W - 30, y0 + 14), (W + side - 4, y0 + 50)], fill='#d0a84c', width=5); d.rectangle((W + side - 16, y0 + 62, W + side - 9, b), fill='#4a2a16')
        for j in range(4):
            for k in range(4 - (j > 1)): u, v = W - 22 + k * 19 + j % 2 * 9, b - 20 - j * 17; d.ellipse((u, v, u + 18, v + 18), fill='#c49a60', outline='#4a2a16', width=3); d.ellipse((u + 6, v + 6, u + 11, v + 11), fill='#8a5e34')
    return im, [[k + 24, y0 + 82 - im.height] for k in WIN]
def bare_of_fruit(im):  # the peach tree with its fruit gone, for blossom and for red leaves
    a = np.array(im); f = a[..., :3].astype(int); y, x = np.mgrid[:a.shape[0], :a.shape[1]]; l = f @ [.3, .59, .11]; on = a[..., 3] > 0; fruit = on & (l > 92) & (f[..., 0] > f[..., 1] + 4)
    lab, n = nd.label(nd.binary_closing(fruit, iterations=2)); size = nd.sum(fruit, lab, range(1, n + 1)); big = np.isin(lab, [i + 1 for i, v in enumerate(size) if v > 90]); green = f[..., 1] > f[..., 0] + 3
    a[nd.binary_dilation(big, iterations=6) & on & ~green & (y < 260) & ((l > 60) | (l < 34) | big)] = 0; keep, n = nd.label(a[..., 3] > 0); size = nd.sum(a[..., 3] > 0, keep, range(1, n + 1)); a[~np.isin(keep, [i + 1 for i, v in enumerate(size) if v > 300])] = 0; return Image.fromarray(a)
OUT = {}
def add(k, im, w, n=30): OUT[k] = pack(small(im, w, n))
for k, f, w in (('pine', 'mid_01_04', 142), ('peach', 'xianxia_mid_04_06', 158), ('willow', 'mid_02_05', 142), ('gate', 'mid_02_00', 230), ('tower', 'mid_02_01', 118), ('pagoda', 'xianxia_mid_04_07', 124),
                ('rocks', 'mid_02_04', 62), ('stone', 'xianxia_deco_01_02', 30), ('pond', 'xianxia_deco_01_04', 66), ('orchid', 'xianxia_deco_01_01', 34), ('lingzhi', 'xianxia_deco_01_00', 26), ('shoots', 'xianxia_deco_01_03', 24), ('petals', 'xianxia_deco_01_05', 44),
                ('bowl', 'xianxia_mid_04_01', 66), ('pillar', 'xianxia_mid_03_03', 50), ('lotus', 'xianxia_mid_03_04', 60)): add(k, load(f), w)
add('blossom', bare_of_fruit(load('xianxia_mid_04_06')), 158)
wins = {}
for v, (roof, wall, door, side, w) in enumerate(((STRAW, 'plaster', 120, 0, 124), (STRAW, 'mud', 96, 98, 146), (STRAW, 'wood', 214, 0, 132), (SLATE, 'plaster', 206, 0, 122))):
    im, win = hut(roof, wall, door, side); add('hut%d' % v, im, w, 40); z = w / im.width; wins['hut%d' % v] = [[round((a - im.width / 2) * z), round(b * z)] for a, b in win]
print("// Made by tools/xpack/scene.py from the CC0 Xianxia Pixel Pack: [width, height, palette, runs] for unpackPic\n'use strict';\nconst SCENE = {\n" + ',\n'.join('  %s: %s' % (k, json.dumps(v, separators=(',', ':'))) for k, v in OUT.items()) + '\n};\nconst SCENE_WIN = ' + json.dumps(wins, separators=(',', ':')) + ';')
