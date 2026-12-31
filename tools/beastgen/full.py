# Every beast that comes from the Xianxia Pixel Pack (CC0), or is redrawn from its wolf, at the pack's own full size, for the fine
# people layer (src/xbeasts.js, XB_FULL). A strip holds idle x3, move x3, then attack x3 and death x4 where the pack has them.
#   XPACK=<pack folder> python3 tools/beastgen/full.py <out folder> [key...]      prints the table for xbeasts.js
import os, sys, json
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base, snake, wolves, cats, heavy, hacacau, baohao, tuonglieu
from recolor import recolor
from rim import derim
from shade import outline_all
C = os.environ['XPACK'] + '/characters/xf_'
def cells(name, acts=('idle', 'move', 'attack', 'death')):
    out = []
    for a in acts:
        im = Image.open(C + name + '_' + a + '.png').convert('RGBA'); n = {'idle': 3, 'move': 3, 'attack': 3, 'attack_a': 3, 'death': 4}[a]
        if 'boss' in name and a in ('idle', 'move'): n = 2
        w = im.width // n; fr = [np.array(im.crop((i * w, 0, i * w + w, im.height)).transpose(Image.FLIP_LEFT_RIGHT)) for i in range(n)]
        out += fr + fr[:1] * (3 - n)
    return out
MOB = dict(toad='toad', loidieu='thunderbird', hoyeu='foxdemon', luchoa='foxfire_v_green', thomoc='treant', daotinh='peachspirit', thachnhan='golem', hacbuc='bat', thuyquy='waterghost',
           lucxa='snake', haclang='wolf', hohoa='foxfire', xichhoa='foxfire_v_red', kiemlinh='swordspirit', kimkiem='swordspirit_v_gold', toad_v='toad', kiemlinh_v='swordspirit_v_blood', jiangshi='jiangshi')
def wolfish(paint):  # repaint the wolf in every pose, its bite and its fall too
    keep = wolves.frames; wolves.frames = lambda: cells('mob_wolf')
    try: return paint()
    finally: wolves.frames = keep
def scaly():
    keep = snake.frames; snake.frames = lambda: (lambda f: f[6:7] * 3 + f[3:])(cells('mob_snake'))
    try: return snake.build()
    finally: snake.frames = keep
def red(f):  # a king's own colour
    l = f[..., :3].astype(float) @ (.3, .59, .11); R = np.array([(14, 4, 6), (92, 14, 16), (176, 34, 30), (238, 78, 58), (255, 176, 140)], float); t = np.clip((l - 12) / 205, 0, 1) * 4; i = np.minimum(t.astype(int), 3); g = f.copy()
    g[..., :3] = R[i] + (R[i + 1] - R[i]) * (t - i)[..., None]; return g
B = {k: (lambda v=v: cells('mob_' + v)) for k, v in MOB.items()}
B.update(toad_v=lambda: [red(f) for f in cells('mob_toad')], thuonggiao=lambda: cells('boss_jiaolong', ('idle', 'move', 'attack_a', 'death')), snake=scaly,
         grey=lambda: wolfish(lambda: wolves.plain(wolves.GREY)), frost=lambda: wolfish(lambda: wolves.plain(wolves.FROST, '#6ad8ff')), blood=lambda: wolfish(lambda: wolves.plain(wolves.BLOOD, '#ff3020')),
         nganmao=lambda: wolfish(wolves.nganmao), tamkhuyen=lambda: [outline_all(f) for f in wolves.tamkhuyen()], hovuong=lambda: cats.build(cats.TIGER), baho=lambda: cats.build(cats.BAIHU), songduc=lambda: cats.build(cats.BAO),
         bear=lambda: heavy.build(heavy.BEAR), boar=lambda: heavy.build(heavy.BOAR), hacacau=hacacau.build, baohao=baohao.build, tuonglieu=tuonglieu.build)
T = {}
for k in sys.argv[2:] or B:
    fr = [derim(f) for f in B[k]()]; H, W = max(f.shape[0] for f in fr), max(f.shape[1] for f in fr)
    fr = [np.pad(f, ((H - f.shape[0], 0), (0, W - f.shape[1]), (0, 0))) for f in fr]; on = np.array([f[..., 3] > 127 for f in fr])
    xs = np.nonzero(on[:6].any(axis=(0, 1)))[0]; mid = (xs.min() + xs.max() + 1) // 2; ax = np.nonzero(on.any(axis=(0, 1)))[0]   # centred on the body at rest, wide enough for its longest reach
    r = int(max(mid - ax.min(), ax.max() + 1 - mid)) + 1; ys = np.nonzero(on.any(axis=(0, 2)))[0]; y0, y1 = ys.min(), np.nonzero(on[:6].any(axis=(0, 2)))[0].max() + 1
    out = [np.pad(f, ((0, 0), (r, r), (0, 0)))[y0:y1, mid:mid + 2 * r] for f in fr]; S = np.concatenate(out, 1); a = np.where(S[..., 3] > 127, 255, 0).astype('uint8')
    im = Image.fromarray(S[..., :3]).quantize(96, method=Image.MEDIANCUT, dither=0).convert('RGB'); im.putalpha(Image.fromarray(a)); im = im.quantize(128, method=Image.FASTOCTREE, dither=0) if len(im.getcolors(9999) or []) > 256 else im
    Image.fromarray(np.dstack([np.array(im.convert('RGB')) * (a[..., None] > 0), a])).save(f'{sys.argv[1]}/{k}.png', optimize=True)
    body = np.nonzero(on[:3].any(axis=(0, 1)))[0]; T[k] = [2 * r, int(y1 - y0), len(fr), int(body.max() + 1 - body.min())]
print(json.dumps(T))
