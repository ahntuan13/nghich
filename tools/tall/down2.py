# quantise at full size first, then take the most common colour of each cell: crisp edges, no blur between colours
import cv2, numpy as np, sys
from PIL import Image
src = cv2.imread('/mnt/user-data/uploads/4e70709e-image.png'); fg = np.load('fg.npy')
ys, xs = np.nonzero(fg); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
TH = int(sys.argv[1]); K = int(sys.argv[2])
rgb = cv2.cvtColor(src[y0:y1, x0:x1], cv2.COLOR_BGR2RGB); a = fg[y0:y1, x0:x1] > 0
rgb = cv2.bilateralFilter(rgb, 5, 30, 5)                          # flatten the upscaler's speckle inside each colour
px = rgb[a].astype(np.float32)
_, lab, cen = cv2.kmeans(px, K, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 60, .3), 5, cv2.KMEANS_PP_CENTERS)
idx = np.full(a.shape, -1, int); idx[a] = lab.ravel()
h, w = idx.shape; s = TH / h; W2 = round(w * s); out = np.zeros((TH, W2, 4), np.uint8)
for j in range(TH):
    for i in range(W2):
        cell = idx[int(j / s):max(int(j / s) + 1, int((j + 1) / s)), int(i / s):max(int(i / s) + 1, int((i + 1) / s))].ravel()
        v, c = np.unique(cell, return_counts=True)
        if (cell >= 0).mean() < .5: continue
        c[v < 0] = 0; k = v[np.argmax(c)]; out[j, i, :3] = cen[k].round(); out[j, i, 3] = 255
Image.fromarray(out).save('base.png'); print(out.shape)
