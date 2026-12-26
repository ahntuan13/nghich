# take the sword out of his hand: clear the blade and the gold guard, close the hand into an empty fist
import numpy as np
from PIL import Image
a = np.array(Image.open('base.png')).copy()
r, g, b = [a[..., i].astype(int) for i in range(3)]
gold = (r > 150) & (g > 100) & (b < 90) & (r - b > 80)
a[66:92, 0:15, 3] = 0; a[60:75, 0:17][gold[60:75, 0:17]] = 0
SK = a[63, 12, :3].copy(); SKD = (SK * .78).astype(np.uint8); INK = np.array([16, 12, 18], np.uint8)
for y, x0, x1 in ((66, 10, 15), (67, 10, 15), (68, 11, 14)):
    a[y, x0:x1, :3] = SK; a[y, x0:x1, 3] = 255
a[67, 10:15, :3] = SKD; a[66, 11, :3] = SKD; a[66, 13, :3] = SKD                      # knuckles
for y, x in ((66, 9), (67, 9), (68, 10), (69, 11), (69, 12), (69, 13), (68, 14), (67, 15), (66, 15)):
    a[y, x, :3] = INK; a[y, x, 3] = 255
Image.fromarray(a).save('front.png')
