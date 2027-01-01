// Painted beasts: one ink painting (img/quai/<code>.webp) stands in for the code-drawn beast of that code. The game's own
// breathing, leaning, leaping and falling (index.html, the `full` branch) is what moves it. To go back for one beast,
// take its code out of the list; for all of them, take this script out of index.html. Only with ink.js on, like brute.js.
'use strict';
{
  // code: how tall the painting stands, in the sprite pixels of xbeasts.js (a person is about 75). Sized against the drawing each
  // one replaces, then all brought down to 55%: at full size a wolf stood half again as tall as the player (1/1/2027)
  const TALL = {
    baho: 78, baohao: 89, bat: 60, bear: 93, blood: 75, boar: 64, bull: 112, c2_hoa: 86,
    c2_ta: 86, ct_mat: 81, ct_t: 94, ct_v: 134, daxoa: 79, frost: 75, grey: 75, hacacau: 81,
    hb_boss: 158, hb_khoi: 124, hb_lang: 138, hb_soi: 80, hc_t: 118, hc_v: 123, hinhthien: 67, ho: 79,
    hoathu: 171, hovuong: 77, hoyeu: 75, khoiloi: 77, kiemlinh_v: 149, laohuyet: 85, laokiem: 85, loidieu: 63,
    lt_t: 102, lt_v: 112, nganmao: 77, nh_hoa_v: 133, nh_kim_v: 97, nh_moc_v: 98, nh_tho: 61, nh_tho_v: 123,
    nh_thuy_v: 127, scorpion: 64, snake: 69, songduc: 95, spider: 62, sq_giao: 110, sq_t: 117, sq_v: 158,
    tamdien: 77, tamkhuyen: 94, thigiao: 176, thuonggiao: 176, toad_v: 89, tuonglieu: 117, tv_hung: 87, tv_t: 118,
    tv_v: 160, um_boss: 152, uminh: 119, vm_hoa_v: 146, vm_kim_v: 151, vm_moc_v: 122, vm_tho_v: 131, vm_thuy_v: 106,
    // the second lot, 2/1/2027 (tools/tranh/quai.py)
    ct_thi: 85, ct_tram: 88, daotinh: 46, hacbuc: 55, haclang: 72, hacquy: 76, hc_bung: 95, hc_cot: 84,
    hc_thach: 76, hoama: 93, hoanguyen: 84, hoatinh: 82, hohoa: 57, jiangshi: 72, kiemlinh: 83, kimkiem: 83,
    lamthi: 85, lt_muc: 84, lt_ngu: 83, lt_sao: 85, luchoa: 59, lucxa: 94, mosquito: 67, nh_hoa: 61,
    nh_kim: 61, nh_moc: 69, nh_thuy: 61, nhenbach: 91, oanhon: 76, sq_hon: 90, sq_phong: 78, thachnhan: 55,
    thima: 91, thomoc: 56, thuyquy: 66, toad: 66, tuthan: 93, tv_hon: 87, tv_lang: 79, um_amve: 145,
    um_phan: 143, um_quy: 86, vm_hoa: 71, vm_kim: 62, vm_moc: 57, vm_tho: 64, vm_thuy: 61, xichhoa: 58 };
  // 2/1/2027: sized against the hero, who stands about 115 here. The table above stays as it was cut; this is what is drawn.
  // What walks on two legs is about a man's height, a dragon no less, everything else a tenth larger; nothing past 165 grows.
  // A new beast of either kind goes into its list.
  const MAN = ('bear bull c2_hoa c2_ta ct_mat ct_t ct_thi ct_tram ct_v daotinh daxoa hacquy hb_khoi hb_lang hc_bung hc_t hc_thach hinhthien ' +
    'hoama hoanguyen hoatinh jiangshi khoiloi kiemlinh kimkiem kiemlinh_v lamthi laohuyet laokiem lt_ngu lt_t nh_kim nh_kim_v nh_moc nh_moc_v ' +
    'nh_tho nh_tho_v oanhon sq_hon sq_t tamdien thachnhan thima thomoc thuyquy tuthan tv_hon tv_hung tv_t um_amve um_boss um_phan um_quy').split(' ');
  const DRAGON = 'lt_sao sq_giao sq_v thigiao thuonggiao tuonglieu tv_v uminh'.split(' ');
  const CUT = { ...TALL };
  for (const k in TALL) TALL[k] = Math.max(CUT[k], Math.min(165, Math.round(CUT[k] * 1.1)), MAN.includes(k) ? 115 : DRAGON.includes(k) ? 122 : k === 'bat' || k === 'hacbuc' ? 80 : 0); // the bats have arms and legs, and fly
  // a boss is drawn sc times its beast: a tenth larger than it was and at least 1.2 times the common one, up to 170 unless it was larger
  window.bossSc = (k, sc) => { k = (window.TRANH_SAME || {})[k] || k; return k in TALL ? +(Math.max(CUT[k] * sc, Math.min(170, Math.max(CUT[k] * sc * 1.1, TALL[k] * 1.2))) / TALL[k]).toFixed(3) : sc; };
  window.tranhGrow = k => { k = (window.TRANH_SAME || {})[k] || k; return k in TALL ? TALL[k] / CUT[k] : 1; }; // the box a click finds it by grows with it
  // chapter IV's beasts that are an old beast under a new code (ch4.js): the same painting, joints and movement
  window.TRANH_SAME = { ck_nguu: 'bull', mo_buc: 'bat', ld_lang: 'frost' };
  for (const k in TRANH_SAME) TALL[k] = TALL[TRANH_SAME[k]];
  const CODES = Object.keys(TALL);
  const art = {}, made = {};
  let wired = false;
  // a beast with no drawing of its own in xbeasts.js (the sect chiefs) is only handed to the sprite path once its painting is in
  const take = k => { const b = BEAST[k]; if (!b) return; if (!XB[k]) XB[k] = [b.w, b.h, 3, b.name, b.sh, b.fly]; if (!XB_FULL[k]) XB_FULL[k] = [b.w * 1.5, b.h * 1.5, 3, 1]; if (!XB_FULL[k][3]) XB_FULL[k][3] = 1; };
  for (const k of CODES) { const im = new Image(); im.onload = () => { art[k] = im; if (wired) take(k); }; const of = TRANH_SAME[k] || k; im.src = (window.TRANH_IMG && TRANH_IMG[of]) || 'img/quai/' + of + '.webp'; }
  // a canvas w by h with the painting in it, as large as fits, standing on the middle of the bottom edge
  const draw = (im, w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const q = c.getContext('2d'), s = Math.min(c.width / im.width, c.height / im.height);
    q.imageSmoothingQuality = 'high'; q.drawImage(im, (c.width - im.width * s) / 2, c.height - im.height * s, im.width * s, im.height * s); return c; };
  // one picture: c is what the game measures by, c.hd the finer one the screen gets (hd.js), c.art the painting for the panels
  const keep = (key, im, w, h) => { const c = draw(im, w, h); c.hd = { cv: draw(im, c.width * HD.K, c.height * HD.K), p: 0 }; c.art = im; c.foot = [c.width / 2 | 0, c.height]; c.ok = 1; return made[key] = c; };
  const full = (k, sc) => { const key = k + '|' + sc; if (made[key]) { made[key].n = HD.n; return made[key]; }
    const im = art[k], z = TALL[k], tall = Math.round(z * sc);
    const B = BEAST[k]; B.label = Math.round(z * (window.TRANH_BAY && TRANH_BAY[k] ? 1.25 : 1) / TALL_K) + 4; B.sh = Math.round(z * im.width / im.height / TALL_K * .3); // the name above its head, the shadow under it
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
