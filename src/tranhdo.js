// The paintings of 2/1/2027 for what is held, worn, said, cast and blown about (beasts are in tranh.js). The pictures are
// files in img/tranh/, cut by tools/tranh/do.py. Until one is in, the drawing made by code shows, so a slow line loses nothing.
// Only with ink.js on, like tranh.js. To go back for one thing, take it out of its list; for all, take this script out of index.html.
'use strict';
{
  const src = p => (window.TRANH_IMG && TRANH_IMG[p]) || 'img/tranh/' + p + '.webp';
  const load = (p, then) => { const im = new Image(); if (then) im.onload = () => then(im); im.src = src(p); return im; };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const here = im => im.complete && im.naturalWidth > 0;
  // im in the middle of the canvas c, as large as fits inside a margin, turned a radians clockwise
  const put = (c, im, a = 0, m = 0) => {
    const q = c.getContext('2d'), co = Math.abs(Math.cos(a)), si = Math.abs(Math.sin(a)), s = Math.min((c.width - 2 * m) / (im.width * co + im.height * si), (c.height - 2 * m) / (im.width * si + im.height * co));
    q.clearRect(0, 0, c.width, c.height); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.save(); q.translate(c.width / 2, c.height / 2); q.rotate(a); q.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); q.restore(); return c;
  };
  const copy = (c, from) => { const q = c.getContext('2d'); q.clearRect(0, 0, c.width, c.height); const s = Math.min(c.width / from.width, c.height / from.height); q.drawImage(from, (c.width - from.width * s) / 2, (c.height - from.height * s) / 2, from.width * s, from.height * s); return c; };

  // A picture of the game that is a painting: c is what the game measures by, c.hd the finer one the scene takes (hd.js),
  // c.tranh draws it again at any size for the panels. Its canvas stays the same one, so whoever kept it sees the painting arrive.
  const all = [];
  const painted = (w, h, draw) => {
    const c = cv(w, h); c.classList.add('live'); c.inkW = c.width; // already painted: ink.js is to leave it alone
    c.hd = { cv: cv(c.width * HD.K, c.height * HD.K), p: 0 }; c.foot = [c.width / 2 | 0, c.height]; c.ok = 1;
    c.tranh = { n: 0, draw }; c.fill = () => { draw(c); draw(c.hd.cv); c.tranh.n++; }; c.fill(); all.push(c); return c;
  };
  const again = () => { for (const c of all) c.fill(); };
  const big = new WeakMap(), pic0 = MUC.pic;
  MUC.pic = (c, k = 2) => { if (!c || !c.tranh) return pic0(c, k); let m = big.get(c); if (!m || m.k !== k || m.n !== c.tranh.n) { const o = c.tranh.draw(cv(c.width * k, c.height * k)); o.classList.add('live'); o.inkW = o.width; big.set(c, m = { k, n: c.tranh.n, o }); } return m.o; };

  // ---------- weapons ----------
  const VK = {};
  for (const k of ('amthi g_bang g_cuong g_dao g_hoa g_huyen g_kich g_lan g_lien g_loi g_moc g_nhac g_roi g_sat g_truong g_uminh huyenthiet kiemthuong ' +
    'phienlam phienluc phienthuong phientim phuthuong phuto thanhcuong thaplam thapluc thaptim tulong xichdong').split(' ')) VK[k] = load('vk/' + k, again);
  const w0 = weapon, s0 = window.weaponSmall, h0 = window.heldWeapon, made = {};
  const LONG = /^(kiem|thuong|riu)$/; // these lie across their square slot, point up to the right
  const one = (key, w, h, draw) => made[key] || (made[key] = painted(w, h, draw));
  // the weapon h tall, standing point up: in the hand, in flight, thrown at a foe
  // a thin light round it in its own colour, painted once into the picture, so it stands out from the ground and from the robe
  const glow = (c, col) => { const q = c.getContext('2d'), s = cv(c.width, c.height); s.getContext('2d').drawImage(c, 0, 0); q.save(); q.shadowColor = col; q.shadowBlur = c.width * .07; q.globalCompositeOperation = 'destination-over'; q.drawImage(s, 0, 0); q.drawImage(s, 0, 0); q.restore(); };
  const standing = (k, h, old) => { const col = (h0(k).col || [])[2] || '#dff4ff'; const c = one(k + '|' + h, h, h, c => { if (!here(VK[k])) return copy(c, old()); put(c, VK[k], 0, c.width * .04); glow(c, col); return c; }); c.to = t => standing(k, Math.round(t), old); return c; };
  const slot = k => { const o = w0(k), flat = !LONG.test(h0(k).kind); return one(k + '|i', o.width, o.height, c => here(VK[k]) ? put(c, VK[k], flat ? 0 : Math.PI / 4, c.width * .03) : copy(c, o)); };
  weapon = (k, vert = false) => !VK[k] ? w0(k, vert) : vert ? standing(k, h0(k).img.height, () => w0(k, true)) : slot(k);
  window.weaponSmall = k => { if (!VK[k]) return s0(k); const H = h0(k); return standing(k, Math.round(H.img.height * (k.startsWith('g_') ? .55 : H.kind === 'phu' ? .72 : .5)), () => s0(k)); };
  window.heldWeapon = k => { const o = h0(k); return o && VK[k] ? { ...o, img: standing(k, o.img.height, () => o.img) } : o; };

  // ---------- the women's robes: the icon of one a woman looks at is her own painting (the men's are still drawn) ----------
  const AO = {};
  for (const i of [0, 2, 3, 6, 7, 8, 9, 10, 11, 12, 14, 15, 17, 19, 20, 22, 23, 24, 26, 27]) AO[i] = load('ao/nu' + String(i).padStart(2, '0'), again);
  const r0 = window.gearRobeIcon, woman = () => typeof S !== 'undefined' && !!S && !!S.look && S.look.g === 'nu';
  window.gearRobeIcon = key => {
    const o = r0(key), i = woman() ? OUTFITS.findIndex(r => r && r[1] === key) : -1;
    return !o || !AO[i] ? o : one('ao' + i, o.width, o.height, c => here(AO[i]) ? put(c, AO[i], 0, c.width * .02) : copy(c, o));
  };

  // ---------- the people of the talk box ----------
  const NGUOI = new Set(('bang c2_ta chuongmon disciple4 dtden2 dtdo1 dtdo3 dtvang dtvang2 father~boatman g10 g7 g8 g9 hd1~alchemist hd1~taoist hd2~fortune hd2~maid luc mother~teahouse quansu ' +
    'scholar~scholar smith~blacksmith t1~innkeeper t1~peddler t1~storyteller t2~innkeeper t3~granny t5 t5~scholar t5~swordsman ta1~taoist ta2 ta2~alchemist ta2~nun thanhchu~general tieuphu~beggar tsc v1~peddler v4~herbalist').split(' '));
  // a look with no painting of its own under this head, that may wear another's
  const NHU = { chuongmon: 'chuongmon', quansu: 'quansu', tsc: 'tsc', dtvang: 'dtvang', dtden: 'dtden2', dtdo: 'dtdo1', disciple: 'disciple4' };
  const faces = {};
  // the painted portrait (432 x 384) of the person of look who under head, or null; `then` is called when it comes in after all
  const face = (who, head, then) => {
    const k = NGUOI.has(who + '~' + head) ? who + '~' + head : NHU[who]; if (!k) return null;
    let f = faces[k];
    if (!f) { f = faces[k] = { c: cv(432, 384), wait: [] }; f.c.classList.add('live'); load('nguoi/' + k, im => { f.c.getContext('2d').drawImage(im, 0, 0, 432, 384); f.ok = 1; f.wait.splice(0).forEach(g => g(f.c)); }); }
    if (f.ok) return f.c;
    if (then) f.wait.push(then); return null;
  };

  // ---------- effects: one painting each, moved by code where the drawing ran its frames ----------
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, out = t => 1 - Math.pow(1 - cl(t), 3), fade = (u, a = .6) => 1 - cl((u - a) / (1 - a));
  const back = t => { t = cl(t) - 1; return 1 + t * t * (2.7 * t + 1.7); }; // out past the mark and back
  // key: [where the old effect sat round its point (left, top, right, bottom), what the painting grows from, how it moves]
  const FX = {
    'impacts-crit-hit': [[-43, -31, 44, 35], .5, u => ({ s: .4 + .75 * out(u * 1.6), a: fade(u, .45) })],
    'impacts-magic-hit': [[-26, -24, 26, 24], .5, u => ({ s: .4 + .7 * out(u * 1.6), r: u * .6, a: fade(u, .45) })],
    'impacts-death-poof': [[-26, -32, 28, 18], .5, u => ({ s: .55 + .7 * out(u), r: u * .4, a: .9 * fade(u, .3) })],
    'ice-frost-nova': [[-52, -44, 55, 26], .5, u => ({ s: .35 + .75 * out(u * 1.8), r: u * .25, a: fade(u, .55) })],
    'lightning-thunderclap': [[-47, -40, 51, 29], .5, u => ({ s: .45 + .65 * out(u * 2), a: fade(u, .4) * (.8 + .2 * Math.sin(u * 60)) })],
    'lightning-lightning-strike': [[-42, -124, 42, 8], 0, u => ({ sy: out(u * 7), a: fade(u, .45) * (.78 + .22 * Math.sin(u * 55)) })],
    'arcane-teleport-in': [[-34, -60, 34, 8], .5, u => ({ s: out(u * 3) * (1 - .5 * cl((u - .6) / .4)), r: u * 5, a: fade(u, .7) })],
    'xf-taiji': [[-62, -64, 62, 64], .5, u => ({ s: .7 + .3 * out(u * 3), r: u * 3.4 })],
    'wind-tornado': [[-36, -91, 36, 4], 1, u => ({ sx: 1 + .07 * Math.sin(u * 18.85), r: .05 * Math.sin(u * 12.57), dx: 3 * Math.sin(u * 6.28) })],
    'telegraphs-aoe-circle-warn': [[-48, -28, 48, 29], .5, u => ({ s: 1 + .04 * Math.sin(u * 22), a: .92 * cl(u * 8) * fade(u, .8) }), 1],
    'holy-revive-pillar': [[-46, -108, 46, 15], 1, u => ({ sx: .7 + .3 * out(u * 3), sy: out(u * 3.5), dy: -6 * u, a: fade(u, .65) })],
    'xf-ascend': [[-37, -122, 36, 6], 1, u => ({ sx: .75 + .25 * out(u * 3), sy: out(u * 3), dy: -10 * u })],
    'xf-stone_spike': [[-44, -96, 44, 8], 1, u => ({ sx: .8 + .2 * out(u * 5), sy: back(u * 4) * (1 - .25 * cl((u - .7) / .3)) })],
    'nature-vine-snare': [[-34, -44, 34, 8], 1, u => ({ sx: .6 + .4 * out(u * 4), sy: back(u * 3), a: fade(u, .7) })],
    'melee-blade-beam-slash': [[-36, -34, 44, 34], .5, u => ({ s: .88 + .2 * u, r: -.6 + 1.2 * out(u * 1.5), a: fade(u, .4) })],
    'xf-sword_rain': [[-46, -110, 46, 10], .5, u => ({ dx: 22 * (1 - out(u * 2.2)), dy: -60 * (1 - out(u * 2.2)), a: cl(u * 6) })],
    'xf-phoenix': [[-44, -113, 44, 8], .5, u => ({ s: .55 + .55 * out(u * 1.4), sx: 1 + .08 * Math.sin(u * 28), dy: -18 * u })],
    'ui-coin-pickup': [[-13, -15, 15, 16], .5, u => ({ sx: Math.max(.15, Math.abs(Math.cos(u * 11))), dy: -20 * out(u), a: fade(u, .65) })],
    'ui-level-up': [[-46, -80, 46, 10], 1, u => ({ s: .7 + .35 * out(u * 2), sx: 1 + .06 * Math.sin(u * 20), dy: -16 * u, a: fade(u, .6) })],
    'emotes-question-mark': [[-11, -30, 14, -1], 1, u => ({ s: back(u * 3), r: .12 * Math.sin(u * 14) * (1 - u), a: fade(u, .8) })],
  };
  const art = {};
  for (const k in FX) load('fx/' + k, im => art[k] = put(cv(im.width, im.height), im));
  // draws effect k at (x, y), u of the way through; false when there is no painting of it, and the drawing plays
  const fx = (g, k, u, x, y, s, tint, tinted) => {
    const F = FX[k]; let im = art[k]; if (!F || !im || u === undefined) return false;
    if (u >= 1) return true;
    const [[x0, y0, x1, y1], at, move, flat] = F, m = move(cl(u)), z = Math.min((x1 - x0) / im.width, (y1 - y0) / im.height) * s;
    const ww = flat ? (x1 - x0) * s : im.width * z, hh = flat ? (y1 - y0) * s : im.height * z; // a ring on the ground takes the old one's flat shape
    const a = m.a === undefined ? 1 : cl(m.a); if (a <= 0) return true;
    if (tint && tinted) im = tinted(im, tint, .45);
    g.save(); g.globalAlpha *= a;
    // the point the painting grows from: its top (at 0), middle or foot (1), kept where the old effect had it
    g.translate(x + ((x0 + x1) / 2 + (m.dx || 0)) * s, y + (y0 + (y1 - y0) * at + (m.dy || 0)) * s);
    if (m.r) g.rotate(m.r);
    g.scale((m.s === undefined ? 1 : m.s) * (m.sx === undefined ? 1 : m.sx), (m.s === undefined ? 1 : m.s) * (m.sy === undefined ? 1 : m.sy));
    g.imageSmoothingEnabled = true; g.drawImage(im, -ww / 2, -hh * at, ww, hh); g.restore(); return true;
  };

  // ---------- what blows about: petals and autumn leaves, and the splash of rain ----------
  const bits = { leaf: load('fx/leaf'), petal: load('fx/petal'), splash: load('fx/splash') }, washed = {};
  const wash = (k, col) => washed[k + col] || (washed[k + col] = (() => { const im = bits[k], c = cv(im.width, im.height), q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = k === 'splash' ? .9 : .7; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); return c; })());
  // a petal (pink) or a leaf (any other colour) turning over in the air at (x, y); false until the paintings are in
  const leaf = (g, x, y, a, col) => {
    const pink = col === '#f3b6c4', k = pink ? 'petal' : 'leaf'; if (!here(bits[k])) return false;
    const im = pink ? bits.petal : wash('leaf', col), w = pink ? 8 : 11, h = w * im.height / im.width;
    g.save(); g.translate(x, y); g.rotate(a * .4); g.scale(1, .35 + .65 * Math.abs(Math.sin(a))); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); return true;
  };
  const splash = (g, x, y, f) => { if (!here(bits.splash)) return false; const w = 6 + f * 3, b = g.globalAlpha; g.globalAlpha = b * (1 - f * .3); g.drawImage(wash('splash', '#e6f0f4'), x + 4 - w / 2, y + 5 - w / 4, w, w / 2); g.globalAlpha = b; return true; };

  window.TRANHDO = { face, fx, leaf, splash, count: () => ({ vk: Object.values(VK).filter(here).length, ao: Object.values(AO).filter(here).length, fx: Object.keys(art).length, faces: Object.keys(faces).length }) };
}
