// Painted beasts: one ink painting (img/quai/<code>.webp) stands in for the code-drawn beast of that code. The game's own
// breathing, leaning, leaping and falling (index.html, the `full` branch) is what moves it. To go back for one beast,
// take its code out of the list; for all of them, take this script out of index.html. Only with ink.js on, like brute.js.
'use strict';
{
  // code: how tall the painting stands, in the sprite pixels of xbeasts.js. The first sixteen were set by eye; the rest are
  // sized to cover about as much ground as the drawing they replace (times the same factor), small man-shaped foes larger
  const TALL = {
    baho: 141, baohao: 161, bat: 96, bear: 169, blood: 136, boar: 117, bull: 204, c2_hoa: 140,
    c2_ta: 140, ct_mat: 148, ct_t: 171, ct_v: 244, daxoa: 144, frost: 136, grey: 136, hacacau: 148,
    hb_boss: 288, hb_khoi: 226, hb_lang: 250, hb_soi: 146, hc_t: 214, hc_v: 224, hinhthien: 122, ho: 144,
    hoathu: 311, hovuong: 140, hoyeu: 136, khoiloi: 140, kiemlinh_v: 271, laohuyet: 155, laokiem: 155, loidieu: 115,
    lt_t: 185, lt_v: 204, nganmao: 140, nh_hoa_v: 242, nh_kim_v: 176, nh_moc_v: 179, nh_tho: 111, nh_tho_v: 223,
    nh_thuy_v: 230, scorpion: 117, snake: 126, songduc: 172, spider: 112, sq_giao: 200, sq_t: 212, sq_v: 288,
    tamdien: 140, tamkhuyen: 171, thigiao: 320, thuonggiao: 320, toad_v: 162, tuonglieu: 212, tv_hung: 159, tv_t: 214,
    tv_v: 291, um_boss: 276, uminh: 217, vm_hoa_v: 265, vm_kim_v: 274, vm_moc_v: 222, vm_tho_v: 238, vm_thuy_v: 192 };
  const CODES = Object.keys(TALL);
  const art = {}, made = {};
  let wired = false;
  // a beast with no drawing of its own in xbeasts.js (the sect chiefs) is only handed to the sprite path once its painting is in
  const take = k => { const b = BEAST[k]; if (!b) return; if (!XB[k]) XB[k] = [b.w, b.h, 3, b.name, b.sh, b.fly]; if (!XB_FULL[k]) XB_FULL[k] = [b.w * 1.5, b.h * 1.5, 3, 1]; if (!XB_FULL[k][3]) XB_FULL[k][3] = 1; };
  for (const k of CODES) { const im = new Image(); im.onload = () => { art[k] = im; if (wired) take(k); }; im.src = (window.TRANH_IMG && TRANH_IMG[k]) || 'img/quai/' + k + '.webp'; }
  // a canvas w by h with the painting in it, as large as fits, standing on the middle of the bottom edge
  const draw = (im, w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const q = c.getContext('2d'), s = Math.min(c.width / im.width, c.height / im.height);
    q.imageSmoothingQuality = 'high'; q.drawImage(im, (c.width - im.width * s) / 2, c.height - im.height * s, im.width * s, im.height * s); return c; };
  // one picture: c is what the game measures by, c.hd the finer one the screen gets (hd.js), c.art the painting for the panels
  const keep = (key, im, w, h) => { const c = draw(im, w, h); c.hd = { cv: draw(im, c.width * HD.K, c.height * HD.K), p: 0 }; c.art = im; c.foot = [c.width / 2 | 0, c.height]; c.ok = 1; return made[key] = c; };
  const full = (k, sc) => { const key = k + '|' + sc; if (made[key]) { made[key].n = HD.n; return made[key]; }
    const im = art[k], z = TALL[k], tall = Math.round(z * sc);
    const B = BEAST[k]; B.label = Math.round(z / TALL_K) + 4; B.sh = Math.round(z * im.width / im.height / TALL_K * .3); // the name above its head, the shadow under it
    XB_FULL[k][2] = 3; // no frames of its own: the game gives it the whole of its breathing and lunging
    const c = keep(key, im, tall * im.width / im.height, tall); c.n = HD.n; return c; };
  const wire = () => {
    wired = true; for (const k of CODES) if (art[k]) take(k);
    const x0 = xfull, x1 = xbeast, x2 = xframe;
    xfull = (k, i, sc = 1, king) => art[k] && XB_FULL[k] ? full(k, sc) : x0(k, i, sc, king);
    xbeast = (k, f) => art[k] && XB[k] ? made[k] || keep(k, art[k], XB[k][0] + 8, XB[k][1]) : x1(k, f); // the small likeness of the codex
    xframe = (w, mv) => !art[w.k] ? x2(w, mv) : w.dead && window.GT - w.deadT >= .75 ? -1 : 0;
  };
  const w0 = BRUTE.wire; BRUTE.wire = () => { w0(); wire(); }; // after brute.js has taken its own beasts
  // paintings not drawn for a while are let go with everything else of a place left behind (hd.js forget), and made again if needed
  const forget = HD.forget; HD.forget = (age = 120) => { forget(age); for (const key in made) if (!(made[key].n > HD.n - age)) delete made[key]; };
  HD.tranhMB = () => { let px = 0, n = 0; for (const c of Object.values(made)) { n++; px += c.width * c.height + (c.hd ? c.hd.cv.width * c.hd.cv.height : 0); } return [n, +(px * 4 / 1048576).toFixed(1)]; }; // for the memory check
  const pic = MUC.pic; MUC.pic = (c, k = 2) => c && c.art ? made[c.width + 'x' + c.height + '*' + k + c.art.src.slice(-24)] ||= draw(c.art, c.width * k, c.height * k) : pic(c, k);
}
