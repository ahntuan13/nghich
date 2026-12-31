# Thanh lân xà: the pack's snake reared and hissing (its strike frames stand as the idle), in dark blue-green scales with red eyes
import numpy as np
from PIL import Image
from recolor import recolor
import os
P = os.environ.get('XPACK', '/home/claude/packs/Xianxia_Pixel_Pack_v2_1/Xianxia_Pixel_Pack') + '/characters/xf_mob_snake_'
def frames():
    out = []
    for a in ('attack', 'move'):
        im = Image.open(P + a + '.png').convert('RGBA')
        for i in range(3): out.append(np.array(im.crop((i * 205, 0, i * 205 + 205, 80)).transpose(Image.FLIP_LEFT_RIGHT)))
    return out
SCALE = ['#030605', '#081814', '#0e2a26', '#164038', '#205a4c', '#2e7a62', '#5aa88a']
BELLY = ['#3a2e12', '#7a6224', '#b89a3e', '#e8d070']
def build(): return [recolor(f, SCALE, BELLY) for f in frames()]
from scipy import ndimage as nd
from recolor import hexc
from shade import outline_all, strip_rim
SCALE = ['#020302', '#040a09', '#071412', '#0c1e1b', '#122c27', '#1c4038', '#2e5e50']
def fierce(a):
    """a crest of dark spines down the back and a bigger glowing eye"""
    a = strip_rim(a); op = a[..., 3] > 0; H, W = op.shape
    top = np.where(op.any(0), op.argmax(0), H)
    for x in range(4, W - 4, 6):
        y = top[x]
        if y >= H - 6 or not op[min(y + 3, H - 1), x]: continue
        for k in range(4):  # a spine 4 tall, 3 wide at the base
            for dx in range(-(3 - k) // 2 - (k == 0), (3 - k) // 2 + 1):
                if 0 <= y - 1 - k < H: a[y - 1 - k, x + dx] = (*hexc('#050c0b' if k < 2 else '#8a1a14').astype(int), 255)
    r = a[..., :3].astype(int); eye = (r[..., 0] > 140) & (r[..., 1] < 70) & op
    big = nd.binary_dilation(eye, np.ones((2, 2), bool)) & op
    a[big, :3] = hexc('#ff2a10'); a[eye, :3] = hexc('#ffe060')
    return outline_all(a, rim='#7a8a80')
def build(): return [fierce(recolor(f, SCALE, BELLY)) for f in frames()]
