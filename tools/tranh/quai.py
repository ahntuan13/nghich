"""Cuts new beast paintings down to game pictures (src/img/quai/<code>.webp) and works out how tall each should stand.

    python -I -X utf8 tools/tranh/quai.py "<folder 'hinh anh (update)'>" <repo root> <hit boxes .json: BEAST[k] [w, h]>

Only codes with no picture yet are cut. A beast stands as large as the ones cut before it do for their hit box.
Put the printed table into TALL in src/tranh.js.
"""
import json
import math
import os
import statistics
import sys

from PIL import Image, ImageOps

SRC, REPO, BOXES = sys.argv[1], sys.argv[2], sys.argv[3]
sys.argv = sys.argv[:3]
HERE = os.path.dirname(os.path.abspath(__file__))
code_do = open(os.path.join(HERE, 'do.py'), encoding='utf-8').read().split('\nweapons()\nrobes()')[0]
cut = {'__name__': 'do'}
exec(compile(code_do, 'do.py', 'exec'), cut)

# these look left in the painting; the game's beasts look right
FLIP = set(('daotinh hacbuc haclang hoatinh hohoa kiemlinh kimkiem lt_sao luchoa lucxa mosquito nh_kim nh_thuy nhenbach '
            'oanhon toad tuthan tv_hon tv_lang um_phan um_quy vm_kim vm_moc xichhoa').split())

# a human shape whose hit box is slim came out smaller than a person: set by eye
SET = dict(jiangshi=72, oanhon=76)

box = json.load(open(BOXES))
OUT = os.path.join(REPO, 'src', 'img', 'quai')
tranh = open(os.path.join(REPO, 'src', 'tranh.js'), encoding='utf-8').read()
body = tranh[tranh.index('const TALL = {') + 14:tranh.index('};', tranh.index('const TALL = {'))]
old = {k.strip(): int(v) for k, v in (p.split(':') for p in body.split(',') if ':' in p)}
ratio = []
for k, h in old.items():
    w, hh = Image.open(os.path.join(OUT, k + '.webp')).size
    ratio.append(h / math.sqrt(box[k][0] * box[k][1] * hh / w))
f = statistics.median(ratio)
print('ti le:', round(f, 3), 'tu', len(ratio), 'con cu')

tall, total = {}, 0
for p in cut['src']('2. Quái'):
    code = p.rsplit('(', 1)[1].split(')')[0]
    if code in old:
        continue
    im = cut['trim'](cut['clean'](p), 24)
    if code in FLIP:
        im = ImageOps.mirror(im)
    tall[code] = SET.get(code) or round(f * math.sqrt(box[code][0] * box[code][1] * im.height / im.width))
    big = min(460, round(tall[code] * 2.1))  # the screen never draws it finer than twice its size
    im.thumbnail((520, big), Image.LANCZOS)
    q = os.path.join(OUT, code + '.webp')
    im.save(q, 'WEBP', quality=84, method=6)
    total += os.path.getsize(q)
print(len(tall), 'hinh,', total // 1024, 'KB')
rows = sorted(tall.items())
for i in range(0, len(rows), 8):
    print('    ' + ', '.join(f'{k}: {v}' for k, v in rows[i:i + 8]) + ',')
