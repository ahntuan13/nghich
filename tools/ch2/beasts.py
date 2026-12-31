# Draws the fifteen beasts of chapter II, after the kinds of creature in Ahn's pictures (28/12) but all our own shapes, since the
# pictures are other artists' work. Run: python3 tools/ch2/beasts.py src/img/xp   (needs numpy, scipy, Pillow)
# Each strip has 13 frames, as XB_FULL in src/xbeasts.js wants them: stand 3, move 3, gather, strike, recover, fall 4. Facing right.
import sys, pathlib, numpy as np
from math import sin, cos, pi
from PIL import Image
from sdf import Mat, Shape, render, noise
HOT = ('#c02c0a', '#f05a10', '#ff9a28', '#ffd860', '#fff4c0')
rock = Mat(('#120e12', '#1e181c', '#2c2428', '#3e3438', '#54484a', '#70625e'), 'rock', None, 10)
magma = Mat(('#140c0e', '#22161a', '#322226', '#463034', '#5e4444'), 'lava', HOT, 10, seam=1.0)
hot = Mat(HOT, 'molten', HOT, 7)
grey = Mat(('#3a3228', '#584c3c', '#7a6c56', '#9c8c70', '#bcae90', '#d8ceb2'), 'rock', None, 11)
flame = Mat(('#c8380c', '#f06a14', '#ff9c2c', '#ffd050', '#fff0a8'), 'flesh', None, amt=.3, light=1.25)
bone = Mat(('#1a1a1e', '#2a2a30', '#3e3e46', '#56565e', '#74747c', '#96969c'), 'flesh')
eyeF = Mat(('#ff9a28', '#ffd860', '#fffbe0'), light=1.5); eyeC = Mat(('#40e8f0', '#a0ffff', '#ffffff'), light=1.5); eyeW = Mat(('#ffd0a0', '#fff4d8', '#ffffff'), light=1.5)
smoke = Mat(('#4a2426', '#6a3432', '#8a4a42', '#a86a5c'), 'flesh', amt=.2)
black = Mat(('#080608', '#0c0a0c', '#141014')); tooth = Mat(('#8a8068', '#c8bea0', '#efe8d0'), light=1.3)
gold = Mat(('#4a2e08', '#7a5210', '#ac7c1c', '#d8a834', '#f4d468', '#fff4b0')); steel = Mat(('#3a4450', '#64727e', '#94a4b0', '#c4d2da', '#f0f8fc'))
wood = Mat(('#2a1a10', '#44301c', '#64482a', '#86663c'))
ang = lambda x, y, l, a: (x + cos(a) * l, y + sin(a) * l)

class Pose:  # b: breath 0-1, s: stride -1..1, w: gathered back, k: thrown forward
    def __init__(p, b=0, s=0, w=0, k=0, t=0): p.b, p.s, p.w, p.k, p.t = b, s, w, k, t
POSES = [Pose(0), Pose(.6, t=1), Pose(1, t=2), Pose(.3, 1, t=3), Pose(.8, 0, t=4), Pose(.3, -1, t=5), Pose(.2, w=1, t=6), Pose(0, .5, k=1, t=7), Pose(.5, .2, k=.35, t=8)]

def fire(s, x, y, h, r, t, z=0, n=3, m=flame):
    for i in range(n):
        k = (i - (n - 1) / 2); sw = sin(t * 2.1 + i * 2) * r * .5
        s.path([(x + k * r * .9, y), (x + k * r * 1.2 + sw * .4, y - h * .5), (x + k * r * .8 + sw - h * .15, y - h * (1 - abs(k) * .25))], r * (1 - abs(k) * .2), .6, m, z)

def golem(s, p, H, body, arm, core=None, wide=1, spikes=None):  # a heavy two-legged giant, H high to the shoulder
    u = H / 60; b = p.b * 1.6 * u; lean = p.k * 7 * u - p.w * 5 * u; st = p.s * 6 * u
    for sd, z in ((-1, -14 * u), (1, 10 * u)):
        fx = sd * 9 * u * wide + sd * st; lift = max(0, sd * p.s) * 3 * u
        s.cap((sd * 8 * u * wide, -22 * u - b * .3), (fx, -7 * u - lift), 8 * u, 7 * u, body, z).ell(fx + 2 * u, -4 * u - lift, 9 * u, 4.4 * u, body, z + 3)
    s.ell(lean * .4, -27 * u - b, 15 * u * wide, 12 * u, body, 0, 13 * u).ell(lean, -46 * u - b, 21 * u * wide, 15 * u, body, 2, 15 * u)
    if core: s.ell(lean + 5 * u, -38 * u - b, 10 * u, 13 * u, core, 9 * u, 9 * u)
    up = p.w * 26 * u; fw = p.k * 16 * u
    for sd, z in ((-1, -16 * u), (1, 15 * u)):
        sx, sy = lean + sd * 21 * u * wide, -50 * u - b; ex, ey = sx + sd * 6 * u + (p.w * -6 + p.k * 8) * u, sy + 19 * u - up * .8; hx, hy = ex + 4 * u + fw - sd * st * .6, ey + 17 * u - up * 1.1 - p.k * 2 * u
        s.ell(sx, sy, 10 * u, 9.5 * u, body, z, 10 * u).cap((sx, sy), (ex, ey), 7 * u, 7.5 * u, arm, z).cap((ex, ey), (hx, hy), 7.5 * u, 9 * u, arm, z + 2).ell(hx, hy + 2 * u, 10 * u, 9 * u, arm, z + 4)
        if spikes:
            for q in (-.9, -.2): s.cap((sx + sd * 2 * u, sy - 4 * u), ang(sx, sy, 20 * u, -pi / 2 + sd * .5 + q * sd * .5), 3.6 * u, .5, spikes, z + 1)
    return lean, -58 * u - b, u

def hc_cot(p):  # a burnt skeleton beast on four legs
    s = Shape(); b = p.b * 1.5; k = p.k * 9 - p.w * 6
    for x, z, sd in ((-22, -12, 1), (16, -12, -1), (-18, 12, -1), (21, 12, 1)):
        f = x + sd * p.s * 9 + k * .5; m = bone if z > 0 else Mat(('#101014', '#1c1c20', '#2a2a30', '#3a3a42'))
        s.cap((x + k * .6, -34 - b), (x - 5 + sd * p.s * 3, -18), 5, 3.4, m, z).cap((x - 5 + sd * p.s * 3, -18), (f, -4), 3.2, 3, m, z).ell(f + 3, -3, 7, 3, m, z + 1)
        for q in (0, 4, 8): s.cap((f + q, -3), (f + q + 4, -.5), 1.6, .4, tooth, z + 3)
        s.ell(f + 2, -5, 3, 1.6, hot, z + 4)
    s.path([(-26, -38 - b), (-10, -45 - b), (10, -44 - b), (26 + k, -46 - b)], 6, 7, bone, 0)
    s.ell(2 + k * .5, -34 - b, 17, 8, hot, -5, 4)
    for i in range(6): x = -14 + i * 6 + k * .5; s.path([(x, -44 - b), (x + 4, -34 - b), (x - 1, -25 - b)], 2.2, 1.2, bone, 7)
    for i, l in enumerate((9, 13, 16, 15, 12)): x = -20 + i * 10 + k * .5; s.cap((x, -46 - b), (x - 8, -48 - l - b), 4, .5, bone, 1)
    s.path([(-26, -38 - b), (-40, -40 - b), (-48, -52 - b + sin(p.t) * 4), (-44, -62 - b)], 4, 1, bone); fire(s, -44, -60 - b, 14, 3, p.t, n=2)
    hx, hy, j = 34 + k * 1.5, -50 - b + p.w * -4, 3 + p.k * 5 + p.w * 6
    s.ell(hx, hy, 12, 9, bone, 5, 9).cap((hx + 4, hy - 1), (hx + 23, hy + 3), 7, 4, bone, 5).cap((hx, hy + 5), (hx + 18, hy + 8 + j), 4, 2.4, bone, 3).ell(hx + 10, hy + 6 + j * .3, 10, 3 + j * .3, hot, 0, 3)
    for i in range(5): s.cap((hx + 6 + i * 4, hy + 5), (hx + 7 + i * 4, hy + 10), 1.6, .4, tooth, 11); s.cap((hx + 5 + i * 3, hy + 7 + j * .8), (hx + 6 + i * 3, hy + 3 + j * .8), 1.3, .3, tooth, 9)
    for q in (0, 6): s.cap((hx - 4 - q, hy - 5), (hx - 18 - q, hy - 14 - q), 3.4, .5, bone, 6)
    s.ell(hx + 5, hy - 3, 2.6, 1.8, eyeF, 15); return s
def hc_bung(p):  # a pot-bellied giant with a furnace in it and smoke for a head
    s = Shape(); lean, top, u = golem(s, p, 58, rock, rock, None, 1.05); s.ell(lean + 2, -36 - p.b * 2, 24, 21, magma, 8, 17).ell(lean + 8, -34 - p.b * 2, 13, 14, hot, 17, 12)
    s.path([(lean + 2, top + 4), (lean - 4, top - 10), (lean + 5 + sin(p.t) * 3, top - 20), (lean - 6, top - 34 + sin(p.t) * 2)], 8, 1.5, smoke, 2); s.ell(lean + 4, top + 3, 9, 5, hot, 10, 5).ell(lean + 1, top - 3, 2.2, 2, eyeF, 14).ell(lean + 8, top - 3, 2.2, 2, eyeF, 14); return s
def hc_thach(p):  # a squat stone golem, an ember in its chest
    s = Shape(); lean, top, u = golem(s, p, 50, grey, grey, None, 1.15); b = p.b * 1.3
    s.ell(lean + 6, top + 6, 8, 7, grey, 14, 8).cap((lean - 4, top + 14), (lean + 5, top + 25), 3, 3.4, hot, 15).cap((lean + 14, top + 13), (lean + 5, top + 25), 3, 3.4, hot, 15).ell(lean + 5, top + 26, 4, 5, hot, 16); s.ell(lean + 8, top + 6, 4.4, 1.7, eyeF, 23); return s
def hc_vuong(p):  # the king: a burning torso adrift over the ground, its back alight
    s = Shape(); y = -30 - p.b * 5; l = p.k * 12 - p.w * 8
    for i in range(6): s.ell(-10 + i * 5 + l * .3, y + 16 + (i % 3) * 7 + p.b * (i % 2) * 3, 3 + i % 3, 3, rock, -2)
    s.cap((l * .3, y + 8), (l * .3 + 2, y - 22), 4, 14, rock, 0).ell(l * .5, y - 24, 15, 9, grey, 2).ell(l, y - 52, 33, 24, magma, 2, 22).ell(l + 12, y - 40, 12, 9, hot, 14, 12)
    fire(s, l - 12, y - 66, 42, 11, p.t, -8, 5); fire(s, l + 8, y - 70, 26, 7, p.t + 2, -4, 3)
    s.ell(l + 24, y - 60, 12, 11, magma, 16, 11).ell(l + 29, y - 62, 3.4, 2, eyeF, 27).ell(l + 20, y - 61, 2.6, 2, eyeF, 27).ell(l + 27, y - 54, 6, 1.8, hot, 26)
    for sd, z in ((-1, -20), (1, 22)):
        sx, sy = l + sd * 28, y - 62; ex, ey = sx + sd * 12 - p.w * 10, sy + 30 - p.w * 34; hx, hy = ex + 6 + p.k * 24, ey + 32 - p.w * 40 - p.k * 6
        s.ell(sx, sy, 15, 14, magma, z).cap((sx, sy), (ex, ey), 10, 9, magma, z).cap((ex, ey), (hx, hy), 9, 14, grey if sd < 0 else magma, z + 2).ell(hx + 1, hy + 4, 14, 12, hot, z + 6); fire(s, ex, ey - 4, 20, 5, p.t + sd, z - 4, 2)
        for q in range(3): s.path([(hx - 6 + q * 8, hy + 10), (hx - 4 + q * 9, hy + 20), (hx + 2 + q * 7, hy + 25)], 4.6, 2, rock, z + 9)
    return s
def hc_tinh(p):  # the elite: an armoured lava titan with antlers of fire
    s = Shape(); lean, top, u = golem(s, p, 96, magma, magma, hot, .95, rock)
    s.path([(lean - 24, top + 30), (lean - 4, top + 34), (lean + 14, top + 60)], 6, 5, gold, 22).ell(lean - 26, top + 6, 15, 10, gold, 6)
    for x in (-10, 0, 10): s.cap((x, -44), (x * 1.3, -20), 7, 5, grey, 18)
    hx, hy = lean + 8, top - 6; s.ell(hx, hy, 10, 12, rock, 14, 10).ell(hx + 5, hy - 1, 2.6, 1.8, eyeF, 25).ell(hx - 2, hy - 1, 2.2, 1.6, eyeF, 25)
    for sd in (-1, 1):
        s.path([(hx + sd * 5, hy - 8), (hx + sd * 20, hy - 18), (hx + sd * 22, hy - 38 - sin(p.t + sd) * 2)], 4.6, 1, flame, 12); s.path([(hx + sd * 15, hy - 15), (hx + sd * 32, hy - 20), (hx + sd * 36, hy - 32)], 3.4, .8, flame, 11)
    return s

navy = Mat(('#0a0e18', '#141c2c', '#202c42', '#30405a', '#445a76', '#64809a'), 'scale', None, 6); pink = Mat(('#38081e', '#5e0e30', '#8a1844', '#b42a58', '#d84c74', '#f08098'), 'flesh')
orange = Mat(('#5a1a08', '#8a2c0c', '#bc4414', '#e06224', '#f48440', '#ffb070'), 'spots', None); teal = Mat(('#0c2a34', '#143e4c', '#1e5868', '#2e7888', '#4aa0ac'), 'scale', None, 5)
aqua = Mat(('#0a5a78', '#148aa8', '#28bcd8', '#60e4f4', '#b4fcff'), 'rock', None, 9, light=1.2); shell = Mat(('#2e2a22', '#4c4638', '#6e6650', '#928a6c', '#b4ac8c', '#d4ceb0'), 'rock', None, 13, .1)
sea = Mat(('#0a3a4c', '#12586e', '#1e7c92', '#3aa6b6', '#74ccd4', '#c0f0f0', '#ffffff'), 'water'); foam = Mat(('#7cc8d4', '#b0e4ea', '#dcf6f8', '#ffffff'), 'flesh', amt=.2, light=1.2); cloth2 = Mat(('#1c1a44', '#2c2a66', '#42408c', '#6260b4'))

def man(s, p, H, m, legs=None, wide=1):  # a lean upright body; returns shoulders and where the hands may go
    u = H / 60; b = p.b * 1.4 * u; l = p.k * 7 * u - p.w * 4 * u; legs = legs or m
    for sd, z in ((-1, -7 * u), (1, 6 * u)):
        f = sd * (6 + p.s * 9) * u; kx = sd * 7 * u + sd * p.s * 5 * u + 2 * u; s.cap((sd * 5 * u, -26 * u - b * .4), (kx, -13 * u), 5.4 * u, 4 * u, legs, z).cap((kx, -13 * u), (f, -3 * u - max(0, sd * p.s) * 3 * u), 4 * u, 3.2 * u, legs, z).ell(f + 3 * u, -2.4 * u - max(0, sd * p.s) * 3 * u, 6 * u, 2.8 * u, legs, z + 1)
    s.cap((0, -27 * u - b * .5), (l, -46 * u - b), 8 * u * wide, 12 * u * wide, m, 0); return l, -50 * u - b, u
def arms(s, p, l, y, u, m, w=11):
    H = []
    for sd, z in ((-1, -11 * u), (1, 12 * u)):
        sx = l + sd * w * u; ex, ey = sx + sd * 5 * u + (p.k * 9 - p.w * 7) * u, y + (14 - p.w * 16) * u; hx, hy = ex + (6 + p.k * 14) * u, ey + (11 - p.w * 24 - p.k * 9) * u
        s.ell(sx, y + 2 * u, 6 * u, 6 * u, m, z).cap((sx, y + 2 * u), (ex, ey), 5 * u, 4 * u, m, z).cap((ex, ey), (hx, hy), 4 * u, 3.6 * u, m, z + 1).ell(hx, hy, 4.6 * u, 4.4 * u, m, z + 2); H.append((hx, hy, z))
    return H
def lt_ngu(p):  # an angler-fish man with its lantern
    s = Shape(); l, y, u = man(s, p, 60, navy); H = arms(s, p, l, y, u, navy, 13)
    for hx, hy, z in H:
        for q in (-3, 0, 3): s.cap((hx + q, hy + 2), (hx + q + 3, hy + 9), 1.8, .4, tooth, z + 4)
    hx, hy, j = l + 7, y - 7, 3 + p.k * 3 + p.w * 2; s.ell(hx, hy, 17, 14, navy, 6, 13).ell(hx + 7, hy + 5, 11, 4 + j, black, 12, 8)
    for i in range(6): s.cap((hx - 1 + i * 3.4, hy + 2 - i * .3), (hx + i * 3.5, hy + 7), 1.3, .3, tooth, 21); s.cap((hx + i * 3.2, hy + 8 + j * .7), (hx + 1 + i * 3.2, hy + 3 + j * .7), 1.3, .3, tooth, 21)
    for i in range(4): s.cap((hx - 6 - i * 5, hy - 8 + i * 5), (hx - 16 - i * 5, hy - 18 + i * 7), 3, .5, teal, 1)
    s.ell(hx + 6, hy - 5, 3, 3, eyeC, 19); s.path([(hx, hy - 12), (hx + 6, hy - 28), (hx + 20, hy - 26), (hx + 24, hy - 15 + sin(p.t) * 2)], 1.8, 1, teal, 9).ell(hx + 24, hy - 12 + sin(p.t) * 2, 4.6, 5, eyeC, 10); return s
def lt_muc(p):  # a squid-headed fighter, two great tentacles rising from its back
    s = Shape(); sw = sin(p.t * 1.7) * 4
    for sd in (-1, 1):
        s.path([(0, -44), (sd * 24, -40 + sw), (sd * 34, -62 + p.k * 10), (sd * 22 + p.k * 10, -78 - p.w * 6), (sd * 14 + p.k * 14, -68)], 6.5, 1.6, pink, -14 + sd); s.path([(0, -36), (sd * 26, -28), (sd * 38, -16 - sw), (sd * 28, -5)], 5.5, 1.4, pink, -16)
    l, y, u = man(s, p, 60, pink, wide=1.1); s.cap((-1, y + 26), (l, y + 6), 8, 12, teal, 5); arms(s, p, l, y, u, pink, 14)
    hx, hy = l + 3, y - 9; s.ell(hx, hy, 9, 10, pink, 6, 9).cap((hx, hy - 4), (hx - 3, hy - 26), 10, 2, pink, 5).ell(hx - 8, hy - 18, 7, 4, pink, 3, a=.6).ell(hx + 5, hy - 18, 6, 4, pink, 3, a=-.6)
    for q in range(5): s.path([(hx - 5 + q * 3, hy + 6), (hx - 6 + q * 4, hy + 14), (hx - 4 + q * 4 + sw * .4, hy + 21)], 2.4, 1, pink, 14)
    s.ell(hx + 5, hy, 2.6, 1.8, eyeF, 16).ell(hx - 1, hy, 2.2, 1.6, eyeF, 16); return s
def lt_sao(p):  # a starfish soldier with a trident
    s = Shape(); b = p.b * 1.5; l = p.k * 6 - p.w * 4; cx, cy = l, -38 - b
    s.cap((cx - 3, cy + 8), (-9 - p.s * 8, -4), 9, 4.6, orange, -2).cap((cx + 3, cy + 8), (9 + p.s * 8, -4), 9, 4.6, orange, 2).cap((cx, cy - 4), (cx + 3, cy - 36), 11, 2.4, orange, 1).ell(cx, cy, 15, 14, orange, 5, 11)
    s.cap((cx - 6, cy - 2), (cx - 28, cy - 10 + p.w * 6), 9, 4, orange, -3); hx, hy = cx + 20 + p.k * 14 - p.w * 10, cy + 2 - p.k * 4; s.cap((cx + 5, cy - 2), (hx, hy), 9, 4.6, orange, 6)
    s.ell(cx + 1, cy + 9, 14, 4, cloth2, 12, 6).ell(hx - 4, hy, 5.4, 6, cloth2, 8)
    a = -.75 + p.k * .62 - p.w * .3; x0, y0 = ang(hx, hy, -26, a); x1, y1 = ang(hx, hy, 24, a); s.cap((x0, y0), (x1, y1), 1.8, 1.8, wood, 14).ell(hx, hy, 5, 4.6, orange, 16)
    for q in (-.5, 0, .5): mx, my = ang(x1, y1, 7, a + q * 2.2); s.cap((x1, y1), (mx, my), 1.8, 1.8, steel, 14).cap((mx, my), ang(mx, my, 13, a), 2, .4, steel, 14)
    for q in (-4, 5): s.ell(cx + 2 + q, cy - 9, 3.2, 2.6, eyeF, 16); s.cap((cx + 2 + q * 1.7, cy - 14), (cx + 2 + q * .3, cy - 11), 1.6, 1.2, black, 18)
    s.ell(cx + 3, cy - 2, 4, 2.4 + p.k * 2, black, 16, 2); return s
def lt_vuong(p):  # the king: a crab under a great shell grown over with sea crystal
    s = Shape(); b = p.b * 3; l = p.k * 8 - p.w * 5
    for i, x in enumerate((-46, -30, 30, 46)): sg = 1 if x > 0 else -1; o = p.s * (5 if i % 2 else -5); s.cap((x * .6, -28 - b), (x + sg * 6 + o, -34), 7, 5, shell, -6 + i).cap((x + sg * 6 + o, -34), (x + sg * 14 + o, -1), 6, 1.4, shell, -4 + i); s.cap((x + sg * 10 + o, -18), (x + sg * 15 + o, -1), 3.6, 1, aqua, 2 + i)
    s.ell(l * .4, -50 - b, 48, 32, shell, 0, 30).ell(l * .6, -32 - b, 38, 17, shell, 14, 22)
    for x, y, h, a in ((-34, -68, 26, -2.1), (-20, -78, 34, -1.9), (-4, -82, 28, -1.5), (14, -80, 36, -1.25), (32, -70, 24, -1)): s.cap((x, y - b), ang(x, y - b, h, a), 7, .8, aqua, 4)
    s.ell(l + 6, -38 - b, 8, 10, aqua, 34, 8).ell(l - 8, -30 - b, 3.6, 3, eyeC, 36).ell(l + 20, -30 - b, 3.6, 3, eyeC, 36)
    for q in (-6, 0, 6, 12): s.cap((l + q, -20 - b), (l + q + 1, -10 - b), 3, .8, shell, 30)
    for sd, z, r in ((-1, 20, 1.15), (1, 34, .95)):
        ex, ey = l + sd * 54, -48 - b - p.w * 14; hx, hy = ex + (8 if sd > 0 else -2) + p.k * 18, ey - 26 * r - p.w * 14 + p.k * 24; s.cap((l + sd * 34, -36 - b), (ex, ey), 8, 9, shell, z).ell(hx, hy, 17 * r, 14 * r, shell, z + 4, a=-.9)
        o = .35 + p.w * .3 - p.k * .3; s.path([(hx - 6, hy - 8), ang(hx, hy, 24 * r, -1.6 - o), ang(hx, hy, 40 * r, -1.25 - o * .6)], 8 * r, 1.2, aqua, z + 8); s.path([(hx + 8, hy - 2), ang(hx, hy, 24 * r, -.7 + o), ang(hx, hy, 38 * r, -1 + o * .4)], 7 * r, 1.2, aqua, z + 8)
    return s
def lt_tinh(p):  # the elite: a breaking wave wearing a general's gold
    s = Shape(); b = p.b * 3; l = p.k * 14 - p.w * 8; sw = sin(p.t * 1.6) * 3
    for i, (x, h) in enumerate(((-44, 16), (-26, 24), (-6, 20), (16, 25), (38, 17))): s.path([(x - 16, -4), (x - 4, -h - sw * (1 if i % 2 else -1)), (x + 12, -h * .8), (x + 14, -h * .35)], 9, 3, sea, 8 + i).ell(x + 9, -h * .85, 7, 4, foam, 18 + i)
    s.ell(0, -8, 54, 9, sea, 0, 14).path([(0, -10), (-12, -40 - b), (0, -70 - b), (l + 4, -96 - b)], 24, 25, sea, 0).ell(l, -98 - b, 32, 19, sea, 4, 18)
    for q in range(6): s.path([(l - 26 + q * 9, -108 - b), (l - 34 + q * 10, -124 - b + sw), (l - 24 + q * 11, -132 - b + (q % 2) * 6)], 8, 2, foam, 6 + q % 2)
    hx, hy = l + 12, -116 - b; s.ell(hx, hy, 13, 14, gold, 30, 11).ell(hx + 3, hy + 3, 8, 6, black, 37, 5).ell(hx + 6, hy + 2, 2.8, 1.9, eyeC, 43).ell(hx - 1, hy + 2, 2.4, 1.8, eyeC, 43)
    for sd in (-1, 1): s.path([(hx + sd * 7, hy - 8), (hx + sd * 17, hy - 16), (hx + sd * 14, hy - 27)], 3.6, .8, gold, 31)
    for sd, z in ((-1, -8), (1, 26)):
        sx, sy = l + sd * 31, -100 - b; ex, ey = sx + sd * 10 - p.w * 8, sy + 28 - p.w * 34; hx2, hy2 = ex + 6 + p.k * 26, ey + 30 - p.w * 42 - p.k * 8
        s.ell(sx, sy, 15, 12, gold, z + 3).cap((sx, sy), (ex, ey), 10, 10, sea, z).cap((ex, ey), (hx2, hy2), 11, 12, gold if sd > 0 else sea, z + 2).ell(hx2, hy2 + 5, 13, 12, foam, z + 5)
        for q in range(3): s.path([(hx2 - 6 + q * 7, hy2 + 12), (hx2 - 5 + q * 8, hy2 + 23)], 4, 1.4, foam, z + 7)
    return s

green = Mat(('#0c3a20', '#145a30', '#1e8044', '#34a85c', '#62cc80', '#a0eca8'), 'flesh'); brown = Mat(('#2a1006', '#44200c', '#663212', '#8a481c', '#ac602c'), 'cloth', None, amt=.12)
red = Mat(('#3c060c', '#640c14', '#92141c', '#bc2428', '#e0443c', '#f87c64'), 'flesh', amt=.2); white = Mat(('#c09a80', '#e8d4b8', '#fff8e8', '#ffffff'), light=1.3); iris = Mat(('#7a0808', '#c81c10', '#ff5a28'))
obs = Mat(('#0c0c10', '#18181e', '#26262e', '#383842', '#50505c', '#747482'), 'rock', None, 14, .1); slate = Mat(('#1c2430', '#2e3a4a', '#445466', '#5e7084', '#7e92a4', '#a8bac8'), 'scale', None, 9)
palm = Mat(('#3a0a14', '#5e1422', '#8a2432', '#b43e48', '#d8686a'), 'flesh', amt=.2); robe = Mat(('#080614', '#100c22', '#1a1434', '#281e4a', '#3a2e66'), 'cloth', None, amt=.13); ghost = Mat(('#4ab8e8', '#90e4ff', '#d4faff', '#ffffff'), light=1.4); ruby = Mat(('#a00818', '#f02838', '#ff9088'), light=1.3); bonew = Mat(('#6a6070', '#a89ca8', '#e0d8dc', '#ffffff'), light=1.2)

def ct_thi(p):  # an ancient corpse in a rotten robe, its arms up
    s = Shape(); b = p.b * 1.5; l = p.k * 9 - p.w * 4
    s.path([(-2, -4), (-4 + p.s * 2, -20), (2, -34 - b), (l, -50 - b)], 13, 10, brown, 0)
    for i in range(6): s.cap((-12 + i * 5, -10), (-16 + i * 6.4 + p.s * 3, -.5), 4.6, 1.6, brown, 6 - abs(i - 2))
    for sd, z in ((-1, -10), (1, 10)):
        sx, sy = l + sd * 10, -54 - b; ex, ey = sx + sd * 10 + p.k * 14, sy - 6 + p.k * 5; hx, hy = ex - sd * 2 + p.k * 14, ey - 20 - p.w * 5 + p.k * 21; s.cap((sx, sy), (ex, ey), 6.6, 5.4, brown, z).cap((ex, ey + 1), (hx, hy), 3.6, 3, green, z + 1).ell(hx, hy, 4, 4, green, z + 2)
        for q in range(4): s.path([(hx - 3 + q * 2, hy - 2), (hx - 6 + q * 4 + p.k * 5, hy - 9 + p.k * 6), (hx - 4 + q * 4 + p.k * 9, hy - 13 + p.k * 12)], 1.7, .7, green, z + 3)
        for q in (0, 4): s.cap((ex - 3 + q, ey), (ex - 4 + q, ey + 10), 2.6, .8, brown, z + 3)
    hx, hy = l + 6, -61 - b; s.ell(hx, hy, 9, 9.6, green, 10, 9).ell(hx + 5, hy + 6, 6, 4, green, 13).ell(hx + 6, hy - 1, 2.4, 1.6, eyeF, 20).ell(hx + 1, hy - 1, 2, 1.5, eyeF, 20).ell(hx + 5, hy + 6 + p.k, 4, 1.6 + p.k, black, 18, 2); return s
def ct_mat(p):  # a floating eye with a ring of lesser eyes
    s = Shape(); y = -42 - p.b * 5; l = p.k * 12 - p.w * 8; n = 10
    for i in range(n):
        a = i / n * 2 * pi + .2; sw = sin(p.t * 1.5 + i * 1.3) * .16; x1, y1 = ang(l, y, 22, a); x2, y2 = ang(l, y, 31, a + sw); x3, y3 = ang(l, y, 37 + (i % 2) * 5, a + sw * 2); s.path([(x1, y1), (x2, y2), (x3, y3)], 4.4, 2.4, red, -6 + (i % 3)).ell(x3, y3, 5, 5, white, 0).ell(x3 + 1.4, y3 + .4, 2.2, 2.4, black, 5, 1.5)
    s.ell(l, y, 24, 23, red, 0, 21).ell(l + 5, y - 5, 13, 11.5, white, 13, 10).ell(l + 9, y - 5, 6.6, 7.4, iris, 19, 5).ell(l + 10.5, y - 5, 2.6, 4.4, black, 23, 2)
    j = 4 + p.k * 4 + p.w * 2; s.ell(l + 6, y + 12, 15, j, black, 14, 6)
    for q in range(6): x = l - 5 + q * 4.6; s.cap((x, y + 13 - j * .8), (x + .6, y + 14), 1.6, .4, tooth, 23).cap((x + 1.6, y + 11 + j * .8), (x + 2, y + 10), 1.6, .4, tooth, 23)
    return s
def ct_tram(p):  # a black standing stone that sees, on long feelers
    s = Shape(); y = -44 - p.b * 4; l = p.k * 6 - p.w * 4
    for i, (sx, sy, sg) in enumerate(((-6, 4, -1), (6, 4, 1), (-7, -6, -1), (7, -6, 1), (-5, 14, -1), (5, 14, 1))):
        w = sin(p.t * 1.6 + i) * 4; R = (28, 34, 20)[i // 2]; d = (22, -14, 38)[i // 2]; fw = p.k * 16 * (sg > 0); s.path([(l + sx, y + sy), (sg * R * .55 + l, y + d * .3 - 8 + w), (sg * R + l + fw, y + d * .7 + w), (sg * (R + 9) + l + fw * 1.4, y + d - w * .5 - p.w * 9)], 3.8, 1.1, obs, -5 + i % 2)
    s.cap((l, y), (l + 1, y - 34), 12, .8, obs, 0).cap((l, y), (l - 1, y + 36), 12, .8, obs, 0).ell(l, y, 13, 12, obs, 3).ell(l + 3, y, 8.6, 6.4, white, 13, 4).ell(l + 4.6, y, 3.8, 4.4, black, 17, 2).ell(l + 5.4, y - 1, 1.2, 1.2, eyeW, 20); return s
def ct_vuong(p):  # the king: the severed hand of the old god on a serpent's body
    s = Shape(); b = p.b * 3; l = p.k * 18 - p.w * 10; sw = sin(p.t * 1.4) * 2
    s.path([(-58, -34 - sw), (-54, -10), (-24, -11), (8, -12), (40, -14), (46, -30), (22, -34)], 3, 17, slate, -8).path([(38, -14), (10, -18), (-12, -30), (-4, -58 - b), (l + 4, -84 - b)], 18, 15, slate, 4)
    for i in range(6): t = i / 5; s.ell(7 + (l - 2) * t * t, -30 - 48 * t - b * t, 7.4, 4.6, palm, 17)
    cx, cy = l + 6, -100 - b; s.ell(cx, cy, 25, 22, slate, 4, 15).ell(cx + 3, cy + 1, 20, 17, palm, 11, 13).ell(cx + 4, cy + 1, 5.4, 5.4, ruby, 23, 4)
    for i, (a, L0) in enumerate(((-2.75, 27), (-2.1, 38), (-1.55, 42), (-1.0, 38), (-.35, 28))):
        o = p.w * (i - 2) * .12; f = .55 + p.k * .75 + sw * .02; x0, y0 = ang(cx, cy, 18, a); x1, y1 = ang(x0, y0, L0 * .55, a + o); x2, y2 = ang(x1, y1, L0 * .5, a + o + f * (1 if a > -1.55 else .35)); s.cap((x0, y0), (x1, y1), 8, 6.6, slate, 8 + i).cap((x1, y1), (x2, y2), 6.6, 4.4, palm, 11 + i).cap((x2, y2), ang(x2, y2, 9, a + o + f), 3.6, .6, tooth, 12 + i)
    return s
def ct_tinh(p):  # the elite: a horned swordsman's shade, its blade burning blue
    s = Shape(); b = p.b * 2; l = p.k * 12 - p.w * 6; sw = sin(p.t * 1.5) * 3
    for i in range(7): x = -30 + i * 9; s.path([(x * .4, -46), (x * .85 - 4, -22), (x - 8 + sw - p.k * 8, -2 + (i % 2) * -5)], 11, 1.6, robe, -4 + (3 - abs(i - 3)) * 2)
    s.path([(-10, -84 - b), (-34, -76 - b + sw), (-52 - p.k * 8, -60 + sw)], 11, 1.5, robe, -12).path([(-8, -72 - b), (-30, -56 - b - sw), (-46 - p.k * 8, -40)], 9, 1.4, robe, -11)
    s.cap((0, -46), (l, -84 - b), 13, 17, robe, 4).ell(l * .4, -50 - b * .5, 15, 5, bonew, 14, 6).cap((l * .4 + 8, -50), (l * .4 + 12, -34 + sw), 3, 1.4, bonew, 18)
    s.cap((l - 8, -94 - b), (l + 4, -74 - b), 3, 2, bonew, 18).cap((l + 11, -94 - b), (l + 4, -74 - b), 3, 2, bonew, 18)
    hx, hy = l + 4, -106 - b; s.ell(hx, hy, 10, 11, black, 14, 9).ell(hx + 1, hy + 4, 8, 5.4, bonew, 18, 5)
    for q in range(5): s.cap((hx - 4 + q * 2.6, hy + 2), (hx - 4 + q * 2.6, hy + 6.5), .8, .8, black, 24)
    for q in (-4, 5): s.ell(hx + q, hy - 3, 2.8, 1.7, ghost, 24)
    for sd in (-1, 1): s.path([(hx + sd * 6, hy - 7), (hx + sd * 15, hy - 15), (hx + sd * 11, hy - 29)], 4, .8, robe, 12)
    for i, (x, y) in enumerate(((-24, -118), (-32, -104), (-20, -132))): s.ell(x - p.k * 6, y - b * 2 + sin(p.t + i) * 4, 4 - i * .6, 6 - i, ghost, -10)
    s.cap((l - 13, -88 - b), (l - 20, -66 - b), 9, 6, robe, 2); ex, ey = l + 21 - p.w * 6, -72 - b - p.w * 16; gx, gy = ex + 9 + p.k * 14, ey + 14 - p.w * 26 - p.k * 10; s.cap((l + 13, -88 - b), (ex, ey), 10, 8, robe, 14).cap((ex, ey), (gx, gy), 8, 5, robe, 15).ell(gx, gy, 5, 5, bonew, 18)
    a = .55 - p.w * 2.3 - p.k * .75; s.cap(ang(gx, gy, -11, a), ang(gx, gy, 8, a), 2.2, 2.2, gold, 19).path([ang(gx, gy, 8, a), ang(gx, gy, 32, a - .06), ang(gx, gy, 58, a - .2)], 4, 1, ghost, 20); return s

ALL = {'hc_cot': (hc_cot, 132, 92, 60), 'hc_bung': (hc_bung, 136, 108, 62), 'hc_thach': (hc_thach, 120, 78, 56), 'hc_v': (hc_vuong, 196, 166, 90), 'hc_t': (hc_tinh, 236, 184, 108),
  'lt_ngu': (lt_ngu, 116, 100, 52), 'lt_muc': (lt_muc, 120, 100, 58), 'lt_sao': (lt_sao, 140, 92, 60), 'lt_v': (lt_vuong, 220, 146, 104), 'lt_t': (lt_tinh, 204, 166, 92),
  'ct_thi': (ct_thi, 112, 104, 46), 'ct_mat': (ct_mat, 124, 98, 60), 'ct_tram': (ct_tram, 140, 92, 64), 'ct_v': (ct_vuong, 200, 188, 86), 'ct_t': (ct_tinh, 200, 162, 84)}

def fall(im, i, floor):  # the fall: it sinks on itself and comes apart into dust
    h, w = im.shape[:2]; k = (.06, .3, .6, .82)[i]; Y, X = np.mgrid[0:h, 0:w]; sy = floor - (floor - Y) / (1 - k * .75); ok = (sy >= 0) & (Y <= floor); o = np.zeros_like(im)
    sx = np.clip((X - w / 2) / (1 + k * .22) + w / 2, 0, w - 1).astype(int); o[ok] = im[sy[ok].astype(int), sx[ok]]; n = noise(X * 9 + i * 31, Y * 9, 2); o[n < k * .95 - .04] = 0; o[..., :3] = (o[..., :3] * (1 - k * .3)).astype(np.uint8); return o
if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); only = sys.argv[2:]
    for k, (f, w, h, fx) in ALL.items():
        if only and k not in only: continue
        F = [render(f(p), w, h, (fx, h - 3)) for p in POSES]; F += [fall(F[0], i, h - 3) for i in range(4)]
        for i, a in enumerate(F[:6]):  # only standing and walking must stay inside the cell; a blow may reach its edge
            for side in (a[0], a[:, 0], a[:, -1]): assert not (side[..., 3] > 0).any(), (k, i, 'cut off')
        Image.fromarray(np.concatenate(F, 1)).quantize(128, method=Image.Quantize.FASTOCTREE).save(out / f'{k}.png', optimize=True)
