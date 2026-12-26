import cv2, numpy as np
sw = cv2.imread('/mnt/user-data/uploads/84eb70ae-image.png'); print(sw.shape)
cv2.imwrite('/home/claude/draft/img/swirl.jpg', sw, [cv2.IMWRITE_JPEG_QUALITY, 88])
H0, W0 = sw.shape[:2]; s = max(720 / W0, 405 / H0); bg = cv2.resize(sw, (round(W0 * s), round(H0 * s)), interpolation=cv2.INTER_AREA)
oy = (bg.shape[0] - 405) // 2; ox = (bg.shape[1] - 720) // 2; bg = bg[oy:oy + 405, ox:ox + 720]
c = cv2.imread('clean.png'); p = c[455:607, 40:560]                   # the stone round from Ahn's Phàm Nhân picture
hsv = cv2.cvtColor(p, cv2.COLOR_BGR2HSV); Hh, Ww = p.shape[:2]
yy, xx = np.indices((Hh, Ww)); ell = ((xx - 262) / 252.) ** 2 + ((yy - 88) / 66.) ** 2 <= 1
ell |= (np.abs(xx - 262) < 246) & (yy > 88)
stone = (hsv[..., 1] < 95) | (hsv[..., 2] < 90)                       # grey stone and its dark joints, not the blue water
m = (ell & stone).astype(np.uint8) * 255
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = ((lab == 1 + np.argmax(st[1:, 4])) * 255).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
ff = m.copy(); cv2.floodFill(ff, np.zeros((Hh + 2, Ww + 2), np.uint8), (0, 0), 255); m = m | (255 - ff)   # fill the inner disc
S = 360 / Ww; pw, ph = round(Ww * S), round(Hh * S)
p2 = cv2.resize(p, (pw, ph), interpolation=cv2.INTER_AREA); m2 = cv2.resize(m, (pw, ph), interpolation=cv2.INTER_AREA) / 255.
x0, y0 = 360 - pw // 2, 405 - ph + 2
roi = bg[y0:405, x0:x0 + pw].astype(float); h = roi.shape[0]
sh = cv2.GaussianBlur((m2[:h] > .5).astype(float), (0, 0), 6)        # a soft shadow under the round
shd = np.zeros_like(sh); shd[6:] = sh[:-6]; roi *= (1 - .35 * shd)[..., None]
a = m2[:h, ..., None]; roi = roi * (1 - a) + p2[:h] * a
bg[y0:405, x0:x0 + pw] = roi.astype(np.uint8)
cv2.imwrite('/home/claude/draft/img/xp/crbg.png', bg); print('top of round', y0, 'pedestal centre y', y0 + round(88 * S))
