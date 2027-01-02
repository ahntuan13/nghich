# The things that stand on chapter II's five maps, after the places in Ahn's pictures, in our own shapes. At the size of the scene.
# Run: python3 tools/ch2/marks.py src/img/xp   (writes c2_*.png; needs numpy, scipy, Pillow)
import sys, pathlib
from math import sin, cos, pi
from PIL import Image
from sdf import Mat, Shape, render
from beasts import HOT, rock, magma, hot, grey, flame, black, gold, steel, wood, aqua, ang, eyeF
old = Mat(('#3a2c24', '#5c4838', '#806a52', '#a48c6c', '#c8b28c', '#e6d6b2'), 'flesh', amt=.12); redrock = Mat(('#2a0e0a', '#48180e', '#6a2614', '#8e381e', '#b0502c', '#cc7044'), 'rock', None, 14)
jade = Mat(('#123c34', '#1e5a4c', '#307c68', '#4aa088', '#7ac8ac', '#b8ecd6'), 'rock', None, 14, .1); pinkc = Mat(('#5a1434', '#8c2450', '#c0406e', '#e8709a', '#ffb0c8'), 'spots'); violet = Mat(('#2c1658', '#48288a', '#6a44b8', '#9670dc', '#c8a8f8'), 'spots')
glass = Mat(('#3a78b8', '#6ab0e0', '#a4dcf4', '#e0f8ff'), 'flesh', amt=.15, light=1.2); iron = Mat(('#14161c', '#22262e', '#343a46', '#4a5262', '#687284', '#94a0b0'), 'flesh', amt=.1); redl = Mat(('#4a0c0c', '#741414', '#a02420', '#c8402c', '#e87048'), 'cloth', amt=.05)
stone = Mat(('#34343c', '#4c4c56', '#686874', '#868692', '#a6a6b0', '#c8c8ce'), 'rock', None, 15, .08); dark = Mat(('#080608', '#140c0c', '#201414'))

def skull(s, x, y, k, m=old):
    s.ell(x, y - 26 * k, 24 * k, 20 * k, m, 0).ell(x + 6 * k, y - 10 * k, 17 * k, 10 * k, m, 3).ell(x - 3 * k, y - 24 * k, 6 * k, 6.4 * k, dark, 18 * k, 4).ell(x + 15 * k, y - 24 * k, 5 * k, 6 * k, dark, 16 * k, 4).ell(x + 8 * k, y - 15 * k, 2.6 * k, 4 * k, dark, 14 * k, 4)
    for q in range(5): s.cap((x - 4 * k + q * 5 * k, y - 6 * k), (x - 4 * k + q * 5 * k, y - 1 * k), 2 * k, 1.4 * k, m, 13 * k)
    return s
def c2_skull():
    s = skull(Shape(), 0, 0, 1.1)
    for sd in (-1, 1): s.path([(sd * 18, -40), (sd * 34, -46), (sd * 36, -62)], 6, 1, old, -2)
    return s
def c2_ribs():
    s = Shape().path([(-52, -16), (-20, -34), (20, -34), (54, -12)], 5, 3, old, -6)
    for i in range(6): x = -38 + i * 15; h = 26 + 10 * sin(i / 5 * pi); s.path([(x, -28), (x + 7, -h - 24), (x + 17, -h * .6), (x + 13, 0)], 3.6, 1.6, old, 4 + i)
    return s
def c2_cone():  # a small volcano
    s = Shape()
    for i in range(7): x = -48 + i * 16; s.cap((x, -4), (x * .3, -92 + abs(i - 3) * 9), 16, 9, rock, -abs(i - 3) * 4)
    s.ell(0, -96, 16, 6, hot, 12).path([(2, -94), (8, -66), (-2, -40), (8, -10)], 4.6, 6, hot, 14).path([(-8, -92), (-20, -60), (-30, -26)], 3, 4, hot, 12)
    for q in (-7, 0, 7): s.path([(q, -98), (q * 1.4 - 2, -112), (q + 3, -122)], 4, .8, flame, 6)
    return s
def c2_titan():  # the dead god of Cổ Thần: horned, half sunk in the ground, one arm still reaching
    s = Shape(); s.path([(0, -122), (4, -84), (-4, -40), (0, 0)], 12, 14, old, -20)
    for i in range(6):
        for sd in (-1, 1): y = -100 + i * 17; w = 66 + 16 * sin((i + 1) / 6 * pi); s.path([(sd * 8, y), (sd * w, y - 6), (sd * (w + 8), y + 24), (sd * 34, y + 34)], 8.4, 4, old, 6 - i)
    for sd in (-1, 1): s.path([(sd * 10, -126), (sd * 60, -132), (sd * 98, -112)], 11, 12, old, 14)
    s.path([(-98, -112), (-136, -74), (-128, -18)], 12, 10, old, 10).ell(-128, -14, 16, 12, old, 12)
    for q in range(4): s.path([(-140 + q * 9, -10), (-146 + q * 12, 0), (-142 + q * 12, 4)], 5, 3, old, 18)
    s.path([(98, -112), (146, -120), (170, -72)], 12, 10, old, 10).ell(172, -66, 14, 13, old, 12)
    for q in range(4): s.path([(164 + q * 5, -60), (158 + q * 10, -36), (164 + q * 8, -18)], 5, 2.4, old, 18)
    skull(s, -2, -128, 1.7).ell(-7, -169, 4, 4, eyeF, 60, 2).ell(23, -169, 3.4, 4, eyeF, 60, 2)
    for sd in (-1, 1): s.path([(sd * 30 - 2, -188), (sd * 74, -204), (sd * 92, -246), (sd * 72, -270)], 13, 2, old, -4)
    return s
def c2_sword():  # a sword as tall as a tower, driven into the earth
    s = Shape(); a = -1.42; top = ang(0, 4, 128, a)
    s.cap((0, 4), top, 12, 14, iron, 0).cap((3, 0), ang(3, 0, 126, a), 3, 3, steel, 13); g0 = ang(*top, 0, a)
    s.cap(ang(*g0, 30, a - pi / 2), ang(*g0, 30, a + pi / 2), 7, 7, gold, 6).cap(g0, ang(*g0, 40, a), 6, 5.4, wood, 6).ell(*ang(*g0, 46, a), 9, 9, gold, 8).ell(*g0, 6, 6, hot, 16)
    for x, r in ((-22, 11), (18, 13), (0, 10)): s.ell(x, -3, r, 7, redrock, 14)
    return s
def c2_stele():
    s = Shape().ell(0, -3, 20, 7, stone, 4)
    for x in (-8, -3, 3, 8): s.cap((x, -6), (x, -62 + abs(x) * .7), 7, 6, stone, 0)
    for i in range(5): s.cap((-4 + (i % 2) * 2, -56 + i * 9), (5 - (i % 3), -56 + i * 9), 1.5, 1.5, hot, 8)
    return s
def c2_coral():
    s = Shape()
    for x, h, m in ((-12, 34, pinkc), (0, 46, violet), (13, 30, pinkc)):
        s.path([(x * .5, 0), (x, -h * .5), (x * 1.3, -h)], 5, 3.4, m, x * .2)
        for sd in (-1, 1): s.path([(x, -h * .5), (x + sd * 9, -h * .7), (x + sd * 9, -h * .95)], 3.4, 2.6, m, 1)
    return s
def c2_jelly():
    s = Shape()
    for q in range(5): x = -11 + q * 5.5; s.path([(x, -44), (x + 4, -28), (x - 4, -14), (x + 2, -2)], 2.4, .7, violet if q % 2 else glass, -4)
    return s.ell(0, -50, 19, 15, glass, 0).ell(-4, -53, 7, 5, eyeF, 9, 3)
def c2_jade():  # a broken pillar of the old jade court
    s = Shape().ell(0, -4, 19, 7, jade, 4).cap((0, -6), (0, -66), 11, 10, jade, 0).cap((-6, -66), (-6, -76), 5, 3, jade, 0); s.ell(0, -58, 14, 4.6, gold, 3).ell(0, -14, 14, 4.6, gold, 4); return s
def c2_phoenix():  # the phoenix of Hỏa Quốc on its pillar
    s = Shape().ell(0, -8, 36, 13, stone, 8).ell(0, -20, 26, 10, stone, 4).cap((0, -20), (0, -46), 13, 11, stone, 0)
    for i, a in enumerate((-2.9, -2.6, -2.35, -2.1, -1.85)):
        for sd in (-1, 1): x1, y1 = ang(0, -78, 62 + i * 9 - abs(i - 2) * 4, a); s.path([(sd * 6, -76), (sd * -x1 * .55, y1 * .5 - 44), (sd * -x1, y1 + 8)], 8, 1.6, flame if i % 2 else gold, -8 + i)
    for q in (-18, -7, 7, 18): s.path([(q * .3, -60), (q, -40), (q * 1.8, -18)], 5, 1.6, flame, 10)
    s.path([(0, -56), (2, -82), (-2, -102), (8, -116)], 13, 6, gold, 6).ell(9, -118, 8.6, 7.4, gold, 9).cap((14, -117), (25, -113), 4, .8, hot, 12).ell(12, -120, 1.8, 1.8, black, 18, 2)
    for q in (0, 1, 2): s.path([(5, -124), (-3 - q * 6, -134 + q * 3), (-10 - q * 5, -140 + q * 6)], 2.6, .8, flame, 8)
    return s
def c2_forge():
    s = Shape().ell(0, -6, 34, 11, stone, 6)
    for i in range(5): s.cap((-22 + i * 11, -8), (-13 + i * 6.5, -52), 10, 7, stone, 4 - abs(i - 2) * 3)
    s.ell(0, -17, 13, 13, dark, 16, 5).ell(0, -13, 11, 9, hot, 19, 4).cap((0, -50), (0, -70), 9, 8, stone, 0)
    for q in (-4, 3): s.path([(q, -70), (q * 2, -80), (q - 1, -88)], 4, .8, flame, 2)
    return s
def c2_boat():
    s = Shape(); s.path([(-48, -22), (-30, -8), (20, -7), (50, -26)], 9, 7, wood, 6).cap((-34, -16), (36, -16), 4, 4, Mat(('#6a4a2a', '#8a6638', '#aa844c')), 12).cap((2, -14), (2, -96), 2.6, 2, wood, 4)
    for i in range(6): s.cap((-22 + i * .8, -36 - i * 10), (28 - i * 1.6, -38 - i * 10), 6, 6, redl, 7 + i % 2)
    return s
def c2_totem():  # a pillar of Cuồng Tà's fighting ground, a chain of skulls and a purple fire
    s = Shape().ell(0, -4, 17, 7, stone, 4).cap((0, -4), (0, -78), 11, 9, iron, 0); skull(s, 1, -40, .42)
    s.ell(0, -80, 14, 5, stone, 3); v = Mat(('#6a1ac0', '#9a4af0', '#d08cff', '#f8e4ff'), 'flesh', light=1.3)
    for q in (-6, 0, 6): s.path([(q, -82), (q * 1.3, -94), (q * .6 + 2, -102 + abs(q))], 4.6, .8, v, 5)
    return s
ALL = {'skull': (92, 72), 'ribs': (134, 74), 'cone': (134, 132), 'titan': (382, 290), 'sword': (100, 196), 'stele': (48, 72), 'coral': (64, 58), 'jelly': (48, 72), 'jade': (44, 84), 'phoenix': (190, 156), 'forge': (76, 96), 'boat': (124, 104), 'totem': (44, 110)}
if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1])
    for k, (w, h) in ALL.items(): Image.fromarray(render(globals()['c2_' + k](), w, h, (w / 2, h - 5))).quantize(96, method=Image.Quantize.FASTOCTREE).save(out / f'c2_{k}.png', optimize=True)
