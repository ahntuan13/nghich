"""Makes the paintings read clearly on the map (2/1/2027): the ink wash left much of a beast or a weapon half see-through,
and small on the screen its shape was lost. The body is made solid, thin mist stays thin, and a fine dark line goes round
what is solid. The size of the picture does not change, so the joint cuts of tranhxuong.js still fit.

    python -I -X utf8 tools/tranh/ro.py <picture.webp> [...]

Run it once on freshly cut pictures: a second run would harden them again.
"""
import sys

import numpy as np
from PIL import Image, ImageFilter


def firm(im):
    px = np.asarray(im.convert('RGBA')).astype(np.float32)
    rgb, a = px[..., :3], px[..., 3] / 255
    a = np.clip((a - .04) * 1.8, 0, 1)                      # .2 -> .29, .4 -> .65, .6 and over -> solid
    rgb = np.clip((rgb - 118) * 1.12 + 122, 0, 255)         # a little more contrast
    top = Image.fromarray(np.dstack([rgb, a * 255]).round().astype(np.uint8), 'RGBA')
    top = top.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    r = max(1, round(max(im.size) / 150))                   # the line: about a screen pixel at the size it is shown
    body = Image.fromarray(((a > .65) * 255).astype(np.uint8))
    body = body.filter(ImageFilter.MedianFilter(5))         # a fleck of ink gets no line of its own
    rim = body.filter(ImageFilter.MaxFilter(2 * r + 1)).filter(ImageFilter.GaussianBlur(.6))
    line = Image.new('RGBA', im.size, (24, 16, 12, 0))
    line.putalpha(rim.point(lambda v: v * 210 // 255))
    return Image.alpha_composite(line, top)


if __name__ == '__main__':
    for path in sys.argv[1:]:
        im = firm(Image.open(path))
        im.save(path, 'WEBP', quality=86, method=6)
    print(len(sys.argv) - 1, 'pictures made clear')
