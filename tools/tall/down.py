import cv2, numpy as np
from PIL import Image
src = cv2.imread('/mnt/user-data/uploads/4e70709e-image.png'); fg = np.load('fg.npy')
ys, xs = np.nonzero(fg); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
TH = int(__import__('sys').argv[1]) if len(__import__('sys').argv) > 1 else 100
s = TH / (y1 - y0); w = round((x1 - x0) * s)
rgb = cv2.cvtColor(src[y0:y1, x0:x1], cv2.COLOR_BGR2RGB).astype(float); a = fg[y0:y1, x0:x1].astype(float)
pm = cv2.resize(rgb * a[..., None], (w, TH), interpolation=cv2.INTER_AREA); aa = cv2.resize(a, (w, TH), interpolation=cv2.INTER_AREA)
col = pm / np.maximum(aa, 1e-3)[..., None]; alpha = aa > .5
# a small palette (k-means), so the cut reads as pixel art again
px = col[alpha].astype(np.float32); K = 30
_, lab, cen = cv2.kmeans(px, K, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, .5), 4, cv2.KMEANS_PP_CENTERS)
out = np.zeros((TH, w, 4), np.uint8); q = cen[lab.ravel()].round().astype(np.uint8); out[alpha, :3] = q; out[alpha, 3] = 255
Image.fromarray(out).save('base.png'); print(out.shape, 'scale', s, 'src box', x0, y0, x1, y1)
