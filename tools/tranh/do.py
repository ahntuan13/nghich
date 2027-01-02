"""Cuts the painted weapons, robes, people, effects and backgrounds on Drive down to game pictures.

    python -I -X utf8 tools/tranh/do.py "<folder 'hinh anh (update)'>" <repo root>

Beasts are cut by tools/tranh/quai.py. Every painting carries the generator's four-point mark, a white star at 30% in the
bottom right corner: it is taken out by unblending with its own shape, read off a painting that is empty there.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

SRC, REPO = sys.argv[1], sys.argv[2]
OUT = os.path.join(REPO, 'src', 'img', 'tranh')
Image.MAX_IMAGE_PIXELS = 40_000_000


def src(folder, name=None):
    d = os.path.join(SRC, folder)
    return os.path.join(d, name) if name else [os.path.join(d, f) for f in sorted(os.listdir(d)) if f.lower().endswith(('.png', '.jpg'))]


def mark_shape():
    a = np.asarray(Image.open(src('4. Vũ khí', 'Kiếm sắt (kiemthuong).png')).convert('RGBA'))[:, :, 3]
    t = a[-150:-90, -150:-90].astype(np.float32) / 255
    assert .25 < t.max() < .35 and t[0].max() == 0 and t[:, 0].max() == 0, 'mark template'
    return t


MARK = mark_shape()


def clean(path):
    """The painting as RGBA with the corner mark unblended."""
    im = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    im = im.copy()
    y, x = im.shape[0] - 150, im.shape[1] - 150
    part = im[y:y + 60, x:x + 60]
    t = MARK[:, :, None]
    a, c = part[:, :, 3:4], part[:, :, :3]
    a0 = np.clip((a - t) / (1 - t), 0, 1)
    c0 = np.clip((c * a - t) / np.maximum(a - t, 1e-3), 0, 1)
    hit = MARK > 0
    part[:, :, 3:4][hit] = a0[hit]
    part[:, :, :3][hit] = c0[hit]
    # what is left of the mark's edge after rounding: a ghost fainter than this is not paint
    part[:, :, 3][hit & (part[:, :, 3] < .07)] = 0
    return Image.fromarray((im * 255 + .5).astype(np.uint8), 'RGBA')


def trim(im, cut=10):
    a = im.getchannel('A').point(lambda v: 0 if v < 6 else v)
    im.putalpha(a)
    return im.crop(a.point(lambda v: 255 if v > cut else 0).getbbox())


def save(im, folder, name, **kw):
    d = os.path.join(OUT, folder)
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, name)
    im.save(p, **(kw or dict(quality=86, method=6)))
    return os.path.getsize(p)


# ---------- weapons: every one stands point up, as the game draws them ----------
# degrees anticlockwise that stand the painting upright (the painter laid most of them on a slant)
TURN = dict(g_sat=-135, g_huyen=-135, g_dao=-135, tulong=-135, kiemthuong=-135, thanhcuong=-135, g_moc=-135, g_hoa=-135,
            g_kich=45, g_lan=45, g_truong=45, g_nhac=45, huyenthiet=45, xichdong=45, g_lien=12, g_cuong=-42, amthi=-34,
            phienthuong=22, g_uminh=-18, phienlam=-16, phientim=-18, phienluc=-18, phuto=20, thaplam=10, thapluc=10,
            phuthuong=10, thaptim=10, g_bang=0, g_loi=0, g_roi=0)


def weapons():
    total = 0
    for p in src('4. Vũ khí'):
        code = p.rsplit('(', 1)[1].split(')')[0]
        im = trim(clean(p))
        if TURN[code]:
            im = trim(im.rotate(TURN[code], resample=Image.BICUBIC, expand=True))
        im.thumbnail((360, 360), Image.LANCZOS)
        total += save(im, 'vk', code + '.webp')
    print('vu khi', len(os.listdir(os.path.join(OUT, 'vk'))), total // 1024, 'KB')


# ---------- women's robes, by their place in OUTFITS ----------
def robes():
    total, got = 0, []
    for p in src('5. Y phục'):
        i = int(os.path.basename(p)[:2])
        im = trim(clean(p))
        im.thumbnail((360, 420), Image.LANCZOS)
        total += save(im, 'ao', f'nu{i:02d}.webp')
        got.append(i)
    print('y phuc', got, total // 1024, 'KB')


# ---------- the people of the talk box: 432 x 384, the edges let go into the paper ----------
# for the paintings with a scene round the person: how far down the top of the crop starts (a share of the height)
TOP = {'t3~granny': .16, 'father~boatman': .07, 'hd2~fortune': .07, 'tieuphu~beggar': .03, 'mother~teahouse': .10,
       't5~swordsman': .05, 't1~storyteller': .07, 'thanhchu~general': .01, 'scholar~scholar': .07, 'hd1~alchemist': .10}


def person_key(path):
    n = os.path.splitext(os.path.basename(path))[0]
    if n.endswith('Thủy mặc'):
        return n.split('(')[1].split(')')[0]
    n = n[4:]  # npc_
    for who, head in (('v1', 'peddler'), ('v4', 'herbalist'), ('hd1', 'taoist'), ('hd2', 'maid'), ('smith', 'blacksmith'),
                      ('t1', 'innkeeper'), ('t1', 'peddler'), ('t2', 'innkeeper'), ('t5', 'scholar'), ('ta1', 'taoist'),
                      ('ta2', 'alchemist'), ('ta2', 'nun')):
        if n == who + '_' + head:
            return who + '~' + head
    return n


def soft_edge(w, h):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # fades over the outer tenth at the sides and top, and only a little at the bottom, where the shoulders are cut
    fx = np.clip(np.minimum(xx, w - 1 - xx) / (w * .12), 0, 1)
    fy = np.clip(np.minimum(yy / (h * .10), (h - 1 - yy) / (h * .05)), 0, 1)
    m = fx * fy
    return Image.fromarray((m * m * (3 - 2 * m) * 255).astype(np.uint8), 'L')


def people():
    total, keys = 0, []
    for p in src('6. Nhân vật'):
        k = person_key(p)
        im = clean(p)
        w, h = im.size
        if w == h:  # head and shoulders
            ch = round(w / 1.125)
            box = (0, min(h - ch, round(h * .04)), w, min(h - ch, round(h * .04)) + ch)
        else:
            ch = round(w / 1.125)
            y = min(h - ch, round(h * TOP[k]))
            box = (0, y, w, y + ch)
        im = im.crop(box).convert('RGB').resize((432, 384), Image.LANCZOS).convert('RGBA')
        im.putalpha(soft_edge(432, 384))
        total += save(im, 'nguoi', k + '.webp', quality=84, method=6)
        keys.append(k)
    print('nguoi', len(keys), total // 1024, 'KB', ' '.join(sorted(keys)))


# ---------- effects ----------
FX = ['arcane-teleport-in', 'emotes-question-mark', 'holy-revive-pillar', 'ice-frost-nova', 'impacts-crit-hit',
      'impacts-death-poof', 'impacts-magic-hit', 'lightning-lightning-strike', 'lightning-thunderclap',
      'melee-blade-beam-slash', 'nature-vine-snare', 'telegraphs-aoe-circle-warn', 'ui-coin-pickup', 'ui-level-up',
      'wind-tornado', 'xf-ascend', 'xf-phoenix', 'xf-stone_spike', 'xf-sword_rain', 'xf-taiji']


def effects():
    total = 0
    for k in FX + ['leaf', 'petal', 'splash']:
        im = trim(clean(src('8. Ảnh nền và hiệu ứng', k + '.png')), 14)
        s = 64 if k in ('leaf', 'petal') else 96 if k == 'splash' else 288
        im.thumbnail((s, s), Image.LANCZOS)
        total += save(im, 'fx', k + '.webp', quality=84, method=6)
    print('hieu ung', len(os.listdir(os.path.join(OUT, 'fx'))), total // 1024, 'KB')


# ---------- backgrounds ----------
def scenes():
    img = os.path.join(REPO, 'src', 'img')
    for name, size, dest, q in (('worldmap.jpg', (1344, 756), os.path.join(img, 'worldmap.jpg'), 86),
                                ('swirl.jpg', (1024, 1024), os.path.join(img, 'swirl.jpg'), 82),
                                ('crbg.png', (720, 405), os.path.join(OUT, 'nen', 'crbg.jpg'), 88)):
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        clean(src('8. Ảnh nền và hiệu ứng', name)).convert('RGB').resize(size, Image.LANCZOS).save(dest, quality=q, optimize=True)
        print(name, os.path.getsize(dest) // 1024, 'KB')


weapons()
robes()
people()
effects()
scenes()
