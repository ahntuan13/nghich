// Painted beasts: one ink painting (img/quai/<code>.webp) stands in for the code-drawn beast of that code. The game's own
// breathing, leaning, leaping and falling (index.html, the `full` branch) is what moves it. To go back for one beast,
// take its code out of the list; for all of them, take this script out of index.html. Only with ink.js on, like brute.js.
'use strict';
{
  // code: how many times the drawn beast's frame the painting stands (set by eye: a painting is nearly square, the drawn four-legged ones are long)
  const SIZE = { grey: 1.7, frost: 1.7, blood: 1.7, bear: 1.7, ho: 1.7, bull: 1.7, hovuong: 1.65, thuonggiao: 1.6, sq_v: 1.6, boar: 1.5, songduc: 1.5, hc_v: 1.35, ct_v: 1.3, hinhthien: 1.25, tuonglieu: 1.25, hb_boss: 1.2 };
  const CODES = Object.keys(SIZE);
  const art = {}, made = {};
  for (const k of CODES) { const im = new Image(); im.onload = () => art[k] = im; im.src = (window.TRANH_IMG && TRANH_IMG[k]) || 'img/quai/' + k + '.webp'; }
  // a canvas w by h with the painting in it, as large as fits, standing on the middle of the bottom edge
  const draw = (im, w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const q = c.getContext('2d'), s = Math.min(c.width / im.width, c.height / im.height);
    q.imageSmoothingQuality = 'high'; q.drawImage(im, (c.width - im.width * s) / 2, c.height - im.height * s, im.width * s, im.height * s); return c; };
  // one picture: c is what the game measures by, c.hd the finer one the screen gets (hd.js), c.art the painting for the panels
  const keep = (key, im, w, h) => { const c = draw(im, w, h); c.hd = { cv: draw(im, c.width * 2, c.height * 2), p: 0 }; c.art = im; c.foot = [c.width / 2 | 0, c.height]; c.ok = 1; return made[key] = c; };
  const full = (k, sc) => { const key = k + '|' + sc; if (made[key]) return made[key];
    const im = art[k], z = XB_FULL[k][1] * XB_FULL[k][3] * SIZE[k], tall = Math.round(z * sc);
    const B = BEAST[k]; B.label = Math.round(z / TALL_K) + 4; B.sh = Math.round(z * im.width / im.height / TALL_K * .3); // the name above its head, the shadow under it
    XB_FULL[k][2] = 3; // no frames of its own: the game gives it the whole of its breathing and lunging
    return keep(key, im, tall * im.width / im.height, tall); };
  const wire = () => {
    for (const k of CODES) { const b = BEAST[k]; if (!b) continue; if (!XB[k]) XB[k] = [b.w, b.h, 3, b.name, b.sh, b.fly]; if (!XB_FULL[k]) XB_FULL[k] = [b.w * 1.5, b.h * 1.5, 3, 1]; if (!XB_FULL[k][3]) XB_FULL[k][3] = 1; }
    const x0 = xfull, x1 = xbeast, x2 = xframe;
    xfull = (k, i, sc = 1, king) => art[k] && XB_FULL[k] ? full(k, sc) : x0(k, i, sc, king);
    xbeast = (k, f) => art[k] && XB[k] ? made[k] || keep(k, art[k], XB[k][0] + 8, XB[k][1]) : x1(k, f); // the small likeness of the codex
    xframe = (w, mv) => !art[w.k] ? x2(w, mv) : w.dead && window.GT - w.deadT >= .75 ? -1 : 0;
  };
  const w0 = BRUTE.wire; BRUTE.wire = () => { w0(); wire(); }; // after brute.js has taken its own beasts
  const pic = MUC.pic; MUC.pic = (c, k = 2) => c && c.art ? made[c.width + 'x' + c.height + '*' + k + c.art.src.slice(-24)] ||= draw(c.art, c.width * k, c.height * k) : pic(c, k);
}
