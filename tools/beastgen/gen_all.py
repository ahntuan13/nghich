# writes every redrawn four-legged beast as a strip the game's xbeast() reads: idle ×3 then move ×3, half size, facing right
import json, numpy as np
from PIL import Image
from half import half
from shade import outline_all
import wolves, cats, heavy, snake, hacacau
def sub(a, step):
    # nearest-pixel shrink by step (2 = the pack's half size; less keeps a big beast bigger)
    ys = np.round(np.arange(step / 2, a.shape[0], step)).astype(int).clip(0, a.shape[0] - 1); xs = np.round(np.arange(step / 2, a.shape[1], step)).astype(int).clip(0, a.shape[1] - 1)
    return a[ys][:, xs]
def strip(frames, name, outlined=True, step=2):
    fr = [outline_all(f) if not outlined else f for f in frames]; fr = [half(f) if step == 2 else sub(f, step) for f in fr]
    H = max(f.shape[0] for f in fr); W = max(f.shape[1] for f in fr)
    fr = [np.pad(f, ((H - f.shape[0], 0), (0, W - f.shape[1]), (0, 0))) for f in fr]
    op = np.any([f[..., 3] > 0 for f in fr], axis=0); ys, xs = np.nonzero(op)
    x0, x1, y0 = max(xs.min() - 1, 0), min(xs.max() + 2, W), max(ys.min() - 1, 0); y1 = ys.max() + 1
    fr = [f[y0:y1, x0:x1] for f in fr]; w, h = x1 - x0, y1 - y0
    Image.fromarray(np.concatenate(fr, axis=1)).save(f'/home/claude/draft/img/xp/{name}.png')
    return [int(w), int(h)]
if __name__ == '__main__':
    S = {}
    S['grey'] = strip(wolves.plain(wolves.GREY), 'grey')
    S['frost'] = strip(wolves.plain(wolves.FROST, '#6ad8ff'), 'frost')
    S['blood'] = strip(wolves.plain(wolves.BLOOD, '#ff3020'), 'blood')
    S['nganmao'] = strip(wolves.nganmao(), 'nganmao')
    S['tamkhuyen'] = strip(wolves.tamkhuyen(), 'tamkhuyen', False)
    S['hovuong'] = strip(cats.build(cats.TIGER), 'hovuong', step=1.75)
    S['baho'] = strip(cats.build(cats.BAIHU), 'baho', step=1.8)
    S['songduc'] = strip(cats.build(cats.BAO), 'songduc', step=1.7)
    S['bear'] = strip(heavy.build(heavy.BEAR), 'bear', step=1.3)
    S['boar'] = strip(heavy.build(heavy.BOAR), 'boar')
    S['snake'] = strip(snake.build(), 'snake')
    S['hacacau'] = strip(hacacau.build(), 'hacacau', step=1.75)
    print(json.dumps(S))
