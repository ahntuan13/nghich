# packs RGBA pictures into a JS file the game can turn into canvases at once (no image loading to wait for): palette + run lengths
import numpy as np, json, sys
from PIL import Image
SYM = [chr(c) for c in range(35, 127) if chr(c) not in '\\`'][:90]
def enc(a, ncol=120):
    im = Image.fromarray(a); al = a[..., 3] > 0
    q = im.convert('RGB').quantize(ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal = np.array(q.getpalette()[:ncol * 3]).reshape(-1, 3); idx = np.array(q) + 1; idx[~al] = 0
    assert len(pal) + 1 <= 88 * 90
    flat = idx.ravel(); out = []; i = 0
    while i < len(flat):
        j = i
        while j < len(flat) and flat[j] == flat[i] and j - i < 90 * 90 - 1: j += 1
        v, n = int(flat[i]), j - i
        out.append(SYM[v % 88] if v < 88 else SYM[88] + SYM[v - 88])
        out.append(SYM[n] if n < 89 else SYM[89] + SYM[n // 90] + SYM[n % 90])
        i = j
    return [a.shape[1], a.shape[0], ['%02x%02x%02x' % tuple(c) for c in pal], ''.join(out)]
if __name__ == '__main__':
    name = sys.argv[1]; pics = {k: enc(np.array(Image.open(p).convert('RGBA'))) for k, p in (s.split('=') for s in sys.argv[3:])}
    js = f"// {sys.argv[2]}\nconst {name} = {json.dumps(pics, ensure_ascii=False)};\n"
    print(js[:200].replace(chr(10), ' '), len(js)); open(f'/home/claude/draft/{name.lower()}.js', 'w').write(js)
