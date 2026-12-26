# the village's farm beasts and their huts, after Ahn's farm picture: drawn at twice size with light from above, then halved
import numpy as np
from PIL import Image, ImageDraw
from recolor import hexc
from shade import mask_of, tone, paint, outline_all, poly
from half import half
def ell(d, x, y, rx, ry): d.ellipse([x - rx, y - ry, x + rx, y + ry], fill=255)
def M(w, h, f): return mask_of(w, h, f)
def beast(kind, fr):
    """side view, facing right; fr 0 stand, 1 step, 2 head down (grazing/pecking)"""
    big = {'trau': (104, 72), 'bo': (100, 70), 'heo': (80, 48), 'ga': (32, 32), 'gatrong': (32, 34), 'vit': (32, 30), 'vitnau': (32, 30)}[kind]
    W, H = big; img = np.zeros((H, W, 4), np.uint8); lp = fr == 1; down = fr == 2
    C = {'trau': ['#08080a', '#1e1e24', '#2e2e36', '#3e3e48', '#52525e', '#686876', '#808090'],
         'bo': ['#1a0e06', '#6a3e14', '#8e5a1e', '#b0782a', '#cc9638', '#e2b452', '#f0cc72'],
         'heo': ['#3a1a1a', '#b06a6a', '#cc8484', '#e09c9a', '#eeb4b0', '#f8cac4', '#ffe0da'],
         'ga': ['#2a2014', '#a89474', '#c8b496', '#ddccb2', '#ece0cc', '#f6eee0', '#ffffff'],
         'gatrong': ['#2a1008', '#8a3410', '#b04e18', '#cc6a22', '#e08a30', '#eeaa48', '#f6c870'],
         'vit': ['#2a2a2a', '#b8b8b0', '#d0d0c8', '#e2e2dc', '#eeeeea', '#f8f8f6', '#ffffff'],
         'vitnau': ['#1e140a', '#6e5232', '#8a6a42', '#a48254', '#bc9a68', '#d0b07e', '#e2c896']}[kind]
    def part(m, base=.55, b=4, ramp=C): paint(img, m, tone(m, None, bulge=b, base=base, k=.75), ramp)
    if kind in ('trau', 'bo', 'heo'):
        pig = kind == 'heo'; bx, by, L, BH = (10, 12, 44, 22) if pig else (14, 14, 62, 28); leg = 12 if pig else 18
        if kind == 'trau': bx, by = 12, 18
        far = M(W, H, lambda d: [d.rectangle([x + (2 if (i ^ lp) else -2), by + BH - 6, x + 5 + (2 if (i ^ lp) else -2), by + BH - 4 + leg], fill=255) for i, x in ((0, bx + 6), (1, bx + L - 14))]) if pig else M(W, H, lambda d: [d.rectangle([x + (2 if (i ^ lp) else -2), by + BH - 6, x + 7 + (2 if (i ^ lp) else -2), by + BH - 4 + leg], fill=255) for i, x in ((0, bx + 6), (1, bx + L - 14))])
        part(far, .3)
        body = M(W, H, lambda d: ell(d, bx + L / 2, by + BH / 2, L / 2, BH / 2)); part(body, .58, 9)
        near = M(W, H, lambda d: [d.rectangle([x + (2 if (i ^ lp) else -2), by + BH - 6, x + 5 + (2 if (i ^ lp) else -2), by + BH - 2 + leg], fill=255) for i, x in ((1, bx + 10), (0, bx + L - 10))]) if pig else M(W, H, lambda d: [d.rectangle([x + (2 if (i ^ lp) else -2), by + BH - 6, x + 7 + (2 if (i ^ lp) else -2), by + BH - 2 + leg], fill=255) for i, x in ((1, bx + 10), (0, bx + L - 10))])
        part(near, .45)
        for i, x in ((1, bx + 10), (0, bx + L - 10)):  # hooves
            o = 2 if (i ^ lp) else -2; img[by + BH - 4 + leg:by + BH - 1 + leg, x + o:x + 6 + o, :3] = hexc('#141010' if not pig else '#8a5050'); img[by + BH - 4 + leg:by + BH - 1 + leg, x + o:x + 6 + o, 3] = 255
        hx, hy = bx + L - 2, (by + BH - 6 if down else by - (2 if pig else 6))
        if not pig:
            neck = M(W, H, lambda d: d.polygon([(bx + L - 14, by + 4), (hx + 4, hy + 6), (hx + 6, hy + 16), (bx + L - 6, by + BH - 4)], fill=255)); part(neck, .55, 5)
        hw, hh = (16, 14) if pig else (20, 16)
        head = M(W, H, lambda d: d.rounded_rectangle([hx, hy, hx + hw, hy + hh], 5, fill=255)); part(head, .6, 5)
        muz = M(W, H, lambda d: ell(d, hx + hw - 1, hy + hh * .62, 5 if pig else 6, 5 if pig else 6))
        part(muz, .7, 3, C if pig or kind == 'trau' else ['#1a0e06', '#b09a80', '#c8b298', '#dcc8b0', '#ece0cc', '#f6eee2', '#ffffff'])
        img[int(hy + hh * .45), hx + hw - 7:hx + hw - 5, :3] = hexc('#0a0606')  # eye
        if pig:
            img[int(hy + hh * .6):int(hy + hh * .6) + 3, hx + hw + 2, :3] = hexc('#6a3030')
            ear = M(W, H, lambda d: d.polygon([(hx + 3, hy + 2), (hx + 6, hy - 5), (hx + 10, hy + 2)], fill=255)); part(ear, .5, 2)
            tl = M(W, H, lambda d: d.arc([bx - 6, by + 2, bx + 2, by + 10], 90, 360, fill=255, width=2)); part(tl, .5, 1)
        else:
            img[int(hy + hh * .7), hx + hw - 1:hx + hw + 2, :3] = hexc('#140a08')  # nostril
            ear = M(W, H, lambda d: d.polygon([(hx + 2, hy + 4), (hx - 6, hy + 2), (hx + 2, hy + 8)], fill=255)); part(ear, .5, 2)
            tail = M(W, H, lambda d: d.line([(bx + 1, by + 6), (bx - 3, by + 20), (bx - 2, by + 30)], fill=255, width=3)); part(tail, .4, 1)
            img[by + 28:by + 34, bx - 5:bx + 1, :3] = hexc(C[1]); img[by + 28:by + 34, bx - 5:bx + 1, 3] = 255
            if kind == 'bo':
                for x, y, rx, ry in ((bx + 18, by + 12, 8, 7), (bx + 40, by + 8, 7, 5)): sp = M(W, H, lambda d: ell(d, x, y, rx, ry)) & body; img[sp, :3] = (img[sp, :3] * .4 + hexc('#f4ece0') * .6).astype(np.uint8)
                for x in (hx + 6, hx + 13): img[hy - 4:hy, x:x + 2, :3] = hexc('#e8dcc4'); img[hy - 4:hy, x:x + 2, 3] = 255
            else:  # the buffalo's great swept horns
                import math
                def crescent(cx, cy):
                    ts = np.linspace(math.radians(30), math.radians(170), 16)
                    outer = [(cx + 17 * math.cos(t), cy - 15 * math.sin(t)) for t in ts]; inner = [(cx + (17 - 6 * (1 - k / 15)) * math.cos(t), cy - (15 - 6 * (1 - k / 15)) * math.sin(t)) for k, t in enumerate(ts)][::-1]
                    return M(W, H, lambda d: d.polygon(outer + inner, fill=255))
                hf = crescent(hx + 2, hy + 10); part(hf, .4, 2, ['#2a2620', '#6a6458', '#8a8274', '#a69e8e', '#c0b8a8', '#d4cec0', '#e8e4da'])
                horn = crescent(hx + 9, hy + 9); part(horn, .7, 2, ['#2a2620', '#8a8274', '#aaa292', '#c4bcac', '#d8d2c4', '#e8e4da', '#f6f4ee'])
    else:
        hen = kind.startswith('ga'); bx, by = 6, 12 if hen else 11
        legs = M(W, H, lambda d: [d.line([(x + (1 if (i ^ lp) else -1), by + 10), (x + (1 if (i ^ lp) else -1), by + 18)], fill=255, width=2) for i, x in ((0, 13), (1, 17))])
        img[legs, :3] = hexc('#e0a030' if hen else '#f08a20'); img[legs, 3] = 255
        body = M(W, H, lambda d: ell(d, bx + 10, by + 6, 10, 7)); part(body, .62, 5)
        if hen:
            tl = M(W, H, lambda d: d.polygon([(bx + 2, by + 4), (bx - 3, by - (8 if kind == 'gatrong' else 3)), (bx + 4, by)], fill=255))
            part(tl, .45, 2, ['#0a1a14', '#123a2c', '#1e5a42', '#2a7a58', '#3a9a6e', '#5ab88a', '#8ad6aa'] if kind == 'gatrong' else C)
        wing = M(W, H, lambda d: ell(d, bx + 9, by + 6, 6, 4)); part(wing, .45, 3)
        hx, hy = (bx + 17, by + 4) if down else (bx + 15, by - 6)
        neck = M(W, H, lambda d: d.line([(bx + 15, by + 2), (hx + 2, hy + 3)], fill=255, width=5)); part(neck, .6, 2)
        head = M(W, H, lambda d: ell(d, hx + 2, hy + 1, 4, 4)); part(head, .65, 3)
        img[hy:hy + 2, hx + 3, :3] = hexc('#0a0606')
        bk = M(W, H, lambda d: d.polygon([(hx + 5, hy), (hx + 10 if not hen else hx + 9, hy + 2), (hx + 5, hy + 3)], fill=255)); img[bk, :3] = hexc('#f0a020' if not hen else '#e8b030'); img[bk, 3] = 255
        if hen:
            cm = M(W, H, lambda d: d.polygon([(hx, hy - 3), (hx + 2, hy - (7 if kind == 'gatrong' else 5)), (hx + 4, hy - 4), (hx + 5, hy - 3)], fill=255)); img[cm, :3] = hexc('#d82018'); img[cm, 3] = 255
            img[hy + 3:hy + 6, hx + 4:hx + 6, :3] = hexc('#d82018'); img[hy + 3:hy + 6, hx + 4:hx + 6, 3] = 255
    return half(outline_all(img, ink='#140e0a', rim=None))
def coop():
    W, H = 72, 64; img = np.zeros((H, W, 4), np.uint8)
    legs = M(W, H, lambda d: [d.rectangle([x, 46, x + 4, 62], fill=255) for x in (14, 54)]); part_ = lambda m, r, b=.55, bb=3: paint(img, m, tone(m, None, bulge=bb, base=b, k=.6), r)
    WOOD = ['#1e1008', '#4a2a14', '#62381c', '#7a4a26', '#925c30', '#aa703c', '#c08a50']; THATCH = ['#2a1a08', '#7a5a1e', '#9a7428', '#b48e34', '#caa444', '#dcbc5c', '#ecd47e']
    part_(legs, WOOD, .4)
    box = M(W, H, lambda d: d.rectangle([10, 24, 62, 50], fill=255)); part_(box, WOOD, .5, 6)
    yy, xx = np.indices((H, W)); img[box & (xx % 7 == 0), :3] = hexc(WOOD[1])  # planks
    door = M(W, H, lambda d: ell(d, 36, 38, 7, 8)); img[door, :3] = hexc('#140a04'); img[door, 3] = 255
    ramp = M(W, H, lambda d: d.polygon([(30, 50), (42, 50), (48, 63), (24, 63)], fill=255)); part_(ramp, WOOD, .55, 2); img[ramp & (yy % 4 == 0), :3] = hexc(WOOD[1])
    roof = M(W, H, lambda d: d.polygon([(2, 30), (36, 2), (70, 30), (64, 34), (8, 34)], fill=255)); part_(roof, THATCH, .58, 6)
    img[roof & ((xx + yy * 2) % 5 == 0), :3] = hexc(THATCH[2]); img[roof & (yy > 30), :3] = hexc(THATCH[1])
    bowl = M(W, H, lambda d: ell(d, 60, 60, 6, 3)); part_(bowl, ['#202428', '#6a7480', '#8a96a2', '#a8b4c0', '#c4ced8', '#dce4ea', '#f0f4f8'], .6, 2)
    return half(outline_all(img, ink='#140e0a', rim=None))
def byre():
    W, H = 112, 80; img = np.zeros((H, W, 4), np.uint8); yy, xx = np.indices((H, W))
    WOOD = ['#1e1008', '#4a2a14', '#62381c', '#7a4a26', '#925c30', '#aa703c', '#c08a50']; THATCH = ['#2a1a08', '#7a5a1e', '#9a7428', '#b48e34', '#caa444', '#dcbc5c', '#ecd47e']
    p_ = lambda m, r, b=.55, bb=3: paint(img, m, tone(m, None, bulge=bb, base=b, k=.6), r)
    back = M(W, H, lambda d: d.rectangle([12, 30, 100, 76], fill=255)); p_(back, WOOD, .32, 8); img[back & (xx % 8 == 0), :3] = hexc(WOOD[0])
    hay = M(W, H, lambda d: d.chord([20, 56, 92, 96], 180, 360, fill=255)); p_(hay, THATCH, .62, 6); img[hay & ((xx * 3 + yy) % 6 == 0), :3] = hexc(THATCH[5])
    posts = M(W, H, lambda d: [d.rectangle([x, 28, x + 5, 78], fill=255) for x in (10, 98)]); p_(posts, WOOD, .5)
    roof = M(W, H, lambda d: d.polygon([(0, 34), (24, 4), (88, 4), (112, 34), (104, 38), (8, 38)], fill=255)); p_(roof, THATCH, .58, 8)
    img[roof & ((xx + yy * 2) % 5 == 0), :3] = hexc(THATCH[2]); img[roof & (yy > 34), :3] = hexc(THATCH[1])
    return half(outline_all(img, ink='#140e0a', rim=None))
if __name__ == '__main__':
    import json, sys
    from pack_js import enc
    pics = {}
    for k in ('trau', 'bo', 'heo', 'ga', 'gatrong', 'vit', 'vitnau'):
        for f in range(3): pics[k + str(f)] = beast(k, f)
    pics['coop'] = coop(); pics['byre'] = byre()
    W = sum(p.shape[1] + 4 for p in pics.values()); H = max(p.shape[0] for p in pics.values())
    o = Image.new('RGBA', (W, H), (96, 140, 70, 255)); x = 0
    for p in pics.values(): o.alpha_composite(Image.fromarray(p), (x, H - p.shape[0])); x += p.shape[1] + 4
    o.resize((W * 4, H * 4), Image.NEAREST).save('/tmp/farm.png')
    js = "// the farm beasts (3 frames each: stand, step, head down) and their coop and byre, after Ahn's farm picture; drawn offline, unpacked by unpackPic\nconst FARM = " + json.dumps({k: enc(v, 60) for k, v in pics.items()}) + ";\n"
    open('/home/claude/draft/farm.js', 'w').write(js); print(len(js))
