# Ahn's Phàm Nhân figure (his picture, 26/12) brought down to its own pixel grid: cut from the scene, the sword taken out of the hand
import cv2, numpy as np
src = cv2.imread('/mnt/user-data/uploads/4e70709e-image.png'); H, W = src.shape[:2]
m = np.zeros((H, W), np.uint8); bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
cv2.grabCut(src, m, (22, 18, 196, 430), bgd, fgd, 8, cv2.GC_INIT_WITH_RECT)
fg = ((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(fg); fg = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
cv2.imwrite('/tmp/fg.png', cv2.bitwise_and(src, src, mask=fg * 255))
np.save('fg.npy', fg)
