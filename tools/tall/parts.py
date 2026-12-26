# which pixels of the front figure are hair, skin, robe, collar, inner, belt and lower (trousers, boots): for recolouring
import numpy as np
from PIL import Image
a = np.array(Image.open('front.png')); H, W = a.shape[:2]; op = a[..., 3] > 0
r, g, b = [a[..., i].astype(int) for i in range(3)]; L = (r + g + b) / 3; yy, xx = np.indices((H, W))
skin = op & (r > g + 8) & (g > b) & (r > 100)
blue = op & (b > r + 8)                                    # the pale blue robe and its blue-black outline
neutral = op & ~skin & ~blue & (L < 90)
inner = op & (L > 220) & ~skin
hair = neutral & ((yy <= 33) | ((yy <= 50) & ((xx < 20) | (xx > 39))))
hair |= neutral & (yy <= 36) & (np.abs(xx - 29.5) > 7)
face = (xx >= 22) & (xx <= 37) & (yy >= 18) & (yy <= 31); hair &= ~face   # eyes stay dark whatever the hair colour
belt = neutral & ~hair & (yy >= 47) & (yy <= 56)
lower = neutral & ~hair & ~face & ((yy >= 74) | ((yy >= 57) & (xx >= 21) & (xx <= 38)))
cuff = neutral & ~hair & ~belt & ~lower                    # bracers and the dark band of the collar
robe = blue & (L > 120); robeD = blue & ~robe               # robe body / its darks (folds, collar band, outline)
P = dict(hair=hair, skin=skin, robe=robe, robeD=robeD, inner=inner, belt=belt, lower=lower, cuff=cuff)
if __name__ == '__main__':
    C = dict(hair=(255, 0, 255), skin=(255, 200, 0), robe=(80, 160, 255), robeD=(0, 60, 160), inner=(255, 255, 255), belt=(200, 40, 40), lower=(40, 200, 80), cuff=(120, 80, 40))
    o = np.zeros_like(a); o[..., 3] = 255
    for k, m in P.items(): o[m, :3] = C[k]
    left = op & ~np.any(list(P.values()), axis=0); o[left, :3] = (255, 255, 0); print('unclassified', left.sum())
    Image.fromarray(np.concatenate([a, o], 1)).resize((W * 12, H * 6), Image.NEAREST).save('/tmp/parts.png')
