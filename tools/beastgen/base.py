# The pack's wolf (CC0), full size, turned to face right: the base every four-legged beast is built from.
from PIL import Image, ImageDraw
import numpy as np
import os
P = os.environ.get('XPACK', '/home/claude/packs/Xianxia_Pixel_Pack_v2_1/Xianxia_Pixel_Pack') + '/characters/xf_mob_wolf_'
def frames():
    out = []
    for a in ('idle', 'move'):
        im = Image.open(P + a + '.png').convert('RGBA')
        for i in range(3): out.append(np.array(im.crop((i * 160, 0, i * 160 + 160, 80)).transpose(Image.FLIP_LEFT_RIGHT)))
    return out
def grid(a, z=5):
    im = Image.fromarray(a).resize((a.shape[1] * z, a.shape[0] * z), Image.NEAREST); bg = Image.new('RGBA', im.size, (120, 150, 90, 255)); bg.alpha_composite(im)
    d = ImageDraw.Draw(bg)
    for x in range(0, a.shape[1], 10): d.line([(x * z, 0), (x * z, bg.height)], fill=(255, 255, 255, 90) if x % 50 else (255, 60, 60, 160))
    for y in range(0, a.shape[0], 10): d.line([(0, y * z), (bg.width, y * z)], fill=(255, 255, 255, 90) if y % 50 else (255, 60, 60, 160))
    return bg
