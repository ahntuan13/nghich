# the tall hero at map size: each 56x106 frame brought down to the old 36x64 person cell by voting the most common colour
# in each block (no blur), so it stands as high as the villagers and fits the doors and bridges as they are now.
import numpy as np
from PIL import Image
S = np.array(Image.open('/home/claude/draft/img/xp/tall.png')); M = np.array(Image.open('/home/claude/draft/img/xp/tall_map.png'))
FW, FH, TW, TH = 56, 106, 36, 64; s = 62 / 100                          # the figure is ~100 px high; the villagers stand ~62
def shrink(a, m):
    out = np.zeros((TH, TW, 4), np.uint8); om = np.zeros((TH, TW, 4), np.uint8)
    for y in range(TH):
        for x in range(TW):
            sy0 = FH - (TH - y) / s; sx0 = FW / 2 + (x - TW / 2) / s       # feet on the bottom row, centred
            ys = slice(max(0, int(sy0)), max(0, int(sy0 + 1 / s + .5))); xs = slice(max(0, int(sx0)), min(FW, int(sx0 + 1 / s + .5)))
            blk = a[ys, xs].reshape(-1, 4); mb = m[ys, xs].reshape(-1, 4)
            if len(blk) == 0 or (blk[:, 3] > 0).mean() < .45: continue
            keep = blk[:, 3] > 0; b = blk[keep]; mm = mb[keep]
            dark = (b[:, :3].astype(int).sum(1) < 120)
            if dark.mean() > .5: b, mm = b[dark], mm[dark]  # outlines win only a clear majority
            v, idx, cnt = np.unique(b, axis=0, return_inverse=True, return_counts=True); k = np.argmax(cnt)
            out[y, x] = v[k]; om[y, x] = mm[np.nonzero(idx.ravel() == k)[0][0]]
    return out, om
R, C = S.shape[0] // FH, S.shape[1] // FW
O = np.zeros((R * TH, C * TW, 4), np.uint8); OM = np.zeros_like(O)
for r in range(R):
    for c in range(C):
        o, om = shrink(S[r * FH:(r + 1) * FH, c * FW:(c + 1) * FW], M[r * FH:(r + 1) * FH, c * FW:(c + 1) * FW])
        O[r * TH:(r + 1) * TH, c * TW:(c + 1) * TW] = o; OM[r * TH:(r + 1) * TH, c * TW:(c + 1) * TW] = om
Image.fromarray(O).save('/home/claude/draft/img/xp/tall_s.png'); Image.fromarray(OM).save('/home/claude/draft/img/xp/tall_s_map.png')
bg = Image.new('RGBA', (O.shape[1] * 5, O.shape[0] * 5), (120, 150, 90, 255)); bg.alpha_composite(Image.fromarray(O).resize(bg.size, Image.NEAREST)); bg.save('/tmp/small.png'); print(O.shape)
