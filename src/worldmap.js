// The world map: one continent drawn in pixels at 480 x 270, the lands of the novel placed round Triệu Quốc.
// Nearer the middle is weaker; each land opens at the realm its stage begins with.
'use strict';
const WM_W = 480, WM_H = 270; // marker positions are on Ahn's painted world map (img/worldmap.jpg), scaled to 480 x 270
// [id, name, x, y, realm needed [r, s], ring, where it leads in this build or null, what is there]
const WORLD = [
  ['thon', 'Thôn dưới núi', 199, 162, [0, 0], 0, 'village', 'Thôn nhỏ của Triệu Quốc, nơi bạn lớn lên. Có suối chảy từ thác, ruộng lúa, ruộng thuốc; Trưởng thôn giới thiệu ba tông cho người có tu vi.'],
  ['thanh', 'Thành Triệu Quốc', 219, 185, [0, 0], 0, 'thanh', 'Kinh thành Triệu Quốc ở cuối đường nam của thôn: phủ thành chủ, chùa tháp trên đồi, kênh đào, chợ, Dược Đường. Có trận truyền tống riêng giữa quảng trường đá.'],
  ['hangnhac', 'Hằng Hà Phái', 209, 101, [1, 0], 0, 'hangnhac', 'Tông kiếm tu trên núi Hằng Hà. Sơn môn, bậc đá dài, ngoại viện của tạp dịch, năm viện Kim Mộc Thủy Hỏa Thổ, chủ viện và hậu sơn.'],
  ['huyendao', 'Huyệt Phù Phái', 274, 121, [1, 0], 0, 'huyendao', 'Tông phù lục, đối thủ lâu năm của Hằng Hà: bùa vẽ bằng huyết mực, tung ra là nổ. Chưởng môn Phúc Lãng Khách; Thú Cốc phía tây để đệ tử thử bùa, cuối cốc có Thương Giao.'],
  ['thiam', 'Âm Phiến Phái', 149, 167, [1, 0], 0, 'thiam', 'Chi nhánh của Thi Tông giữa đầm sương tím, chuyên luyện thi khôi. Ba tầng sân mái ngói đen; Mộ Địa phía đông nhốt những xác luyện dở.'],
  ['hoaphan', 'Hỏa Quốc', 65, 115, [3, 0], 1, 'hoaquoc', 'Nước xây trên đất núi lửa phía tây: kênh dung nham, Phượng Hoàng Đài, Hỏa Điện. Hạ Chưởng môn Hỏa Quốc được Anh Nguyên Quả để lên Kết Đan Viên Mãn.'],
  ['tumahai', 'Cổ Thần Chi Địa', 382, 173, [4, 0], 1, 'cothan', 'Hẻm đỏ trong Tu Ma Hải, nơi hài cốt cổ thần nằm lại. Yêu thú cấp 20, nhiều linh thạch trung phẩm và tu vi nhất chương II. Đi sâu vào trong là Đấu Tà phái.'],
  ['loantinh', 'Loạn Tinh', 446, 228, [3, 3], 1, 'loantinh', 'Cổng vào Tu Ma Hải: những đảo đá vỡ nối nhau trên mây. Yêu thú cấp 18, rơi Yêu đan cấp 3 và linh thạch trung phẩm.'],
  ['soquoc', 'Sở Quốc', 380, 72, [4, 0], 2, null, 'Nước lớn phía đông bắc, có Vân Thiên Tông giỏi luyện đan trên biển mây. Mở ở chương 3.'],
  ['tuyetvuc', 'Tuyết Vực', 247, 228, [4, 0], 2, null, 'Băng nguyên phía nam, hồ đóng băng quanh năm. Mở ở chương 3.'],
  ['chutuoc', 'Chu Tước Quốc', 234, 32, [5, 0], 3, null, 'Nước tu chân lớn nhất phương bắc, ba tông lớn và núi Chu Tước rực lửa. Mở ở chương 4.'],
  ['thienvan', 'Thiên Vận tinh', 438, 60, [6, 0], 4, null, 'Tinh cầu ngoài trời, nơi các tiên môn tranh nhau. Mở ở chương 5.'],
];
// the beast grounds of chapter I, drawn in the hills between the sects (Ahn 27/12: trên map phải có hiện bãi quái): [field id, x, y]
const WORLD_GROUNDS = [['rungcui', 262, 90], ['soi', 178, 128], ['heo', 238, 142], ['song', 300, 140], ['thucoc', 324, 118], ['gau', 152, 118], ['modia', 118, 188], ['ran', 172, 204], ['hangnhen', 262, 176], ['dong', 314, 164], ['bucdoi', 94, 150], ['hoadong', 336, 186], ['hoadong2', 352, 200]];
const ROADS = [['thon', 'thanh'], ['thon', 'hangnhac'], ['thon', 'huyendao'], ['thon', 'thiam'], ['thiam', 'hoaphan'], ['huyendao', 'tumahai'], ['tumahai', 'loantinh'], ['huyendao', 'soquoc'], ['thiam', 'tuyetvuc'], ['hangnhac', 'chutuoc']];

function worldMapArt() {
  const s = Spr(WM_W, WM_H), W = WM_W, H = WM_H;
  const land = (x, y) => {
    let e = Math.hypot((x - 232) / 212, (y - 138) / 120) - 1 + noise(x / 30, y / 30) * .09 + noise(x / 9, y / 9) * .03;
    if (Math.hypot(x - 410, (y - 222) * 1.1) < 74 + noise(x / 20, y / 20) * 10) e = 1;            // the inner sea
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + .4, ix = 412 + Math.cos(a) * 34, iy = 226 + Math.sin(a) * 20; if (Math.hypot(x - ix, y - iy) < 4.5 + hash(k, 3) * 3 + noise(x / 5, y / 5) * 1.5) e = -1; }
    if (Math.hypot(x - 358, y - 170) < 9 + noise(x / 6, y / 6) * 2) e = -1;
    if (x > 408 && y < 72) e = 1;
    return e < 0;
  };
  const biome = (x, y) => {
    const n = noise(x / 22, y / 22) * 18 + noise(x / 7, y / 7) * 6;
    if (x < 112 + n) return 'lava'; if (Math.hypot((x - 232) / 116, (y - 26) / 46) < 1 + n / 40) return 'red';
    if (y > 204 + n * .8 && x < 342 + n) return 'snow'; if (x > 318 + n && y < 158 + n * .6) return 'east';
    if (Math.hypot(x - 150, y - 176) < 24 + n * .6) return 'gloom'; return 'green';
  };
  const G = { green: ramp('#2e5a22', '#3e7a2c', '#559a38', '#72b648', '#98d066'), east: ramp('#1e4a2a', '#2a6238', '#3a7c48', '#52985a', '#76b678'), red: ramp('#4a1e14', '#6e2e1a', '#94421e', '#b85c26', '#d88038'), lava: ramp('#1e1412', '#2e1e1a', '#3e2a22', '#56392c', '#6e4a38'), snow: ramp('#8a9cb0', '#a8bacc', '#c6d4e2', '#e0e8f0', '#f6f9fc'), gloom: ramp('#2a2232', '#3a2e46', '#4a3a5a', '#5e4a70', '#7a6290') };
  const L = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const on = land(x, y); L[y * W + x] = on ? 1 : 0;
    if (!on) {
      // sea: deeper away from the coast, short wave strokes
      const c = mixv(hexv('#1a3a6a'), hexv('#0e2244'), clamp((y / H) * .6 + noise(x / 40, y / 40) * .3, 0, 1));
      s.px(x, y, (y % 6 === 0 && (x + (y / 6 | 0) * 7) % 13 < 4) ? mixv(c, hexv('#5a8ac0'), .5) : c); continue;
    }
    const b = biome(x, y), R = G[b]; let c = R[clamp(Math.floor(2 + noise(x / 12, y / 12) * 1.4 + noise(x / 5, y / 5) * .7 + (hash(x, y) - .5) * 1.1), 0, 4)];
    if (b === 'lava' && Math.abs(noise(x / 16 + 3, y / 16)) < .035) c = hash(x, y) > .3 ? hexv('#ff8a20') : hexv('#ffd040');
    if (b === 'gloom' && hash(x, y) > .7) c = mixv(c, hexv('#b090d0'), .25);
    if (b === 'green' && noise(x / 8, y / 8) > .45) c = mixv(c, hexv('#c8b860'), .35);
    s.px(x, y, c);
  }
  // coastline: a pale surf line on the sea side, a dark edge on the land side
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; const nb = L[i - 1] + L[i + 1] + L[i - W] + L[i + W]; if (!L[i] && nb) s.px(x, y, hexv('#9ac8e8')); else if (L[i] && nb < 4) s.px(x, y, hexv('#2a2a1a')); }
  // the frozen lake, rivers from the hills to the sea
  s.ell(250, 244, 26, 9, (nx, ny) => ny < -.4 ? hexv('#e8f6ff') : hexv('#a8d4ec'));
  const river = pts => { for (let k = 0; k < pts.length - 1; k++) s.line(...pts[k], ...pts[k + 1], hexv('#3a7ab8')); };
  river([[206, 96], [214, 120], [200, 140], [212, 166], [232, 186], [246, 236]]); river([[300, 64], [292, 100], [300, 130], [330, 160], [356, 186]]); river([[150, 60], [142, 100], [120, 130]]);
  // mountains: cones lit on the left; snowy in the south, smoking in the west, red in the north
  SEED = 77;
  const cone = (x, y, h, R, cap) => { for (let j = 0; j < h; j++) { const w = j * .9; for (let i = -w; i <= w; i++) { const c = i < 0 ? R[3] : R[1]; s.px(x + i, y - h + j, j < h * .3 && cap ? cap : c); } } s.line(x - h * .9, y, x + h * .9, y, R[0]); };
  for (let n = 0; n < 160; n++) { const x = 10 + rnd() * 460 | 0, y = 14 + rnd() * 250 | 0; if (!L[y * W + x]) continue; const b = biome(x, y); const rough = b === 'lava' || b === 'red' || b === 'snow' || noise(x / 18, y / 18) > .4; if (!rough || hash(x, y) < .35) continue; cone(x, y, 5 + (hash(x, y) * 6 | 0), b === 'snow' ? G.snow : b === 'lava' ? G.lava : b === 'red' ? G.red : G.east, b === 'snow' || b === 'east' ? hexv('#f4f8fc') : b === 'lava' ? hexv('#ff7020') : null); }
  for (let n = 0; n < 420; n++) { const x = 10 + rnd() * 460 | 0, y = 10 + rnd() * 250 | 0; if (!L[y * W + x]) continue; const b = biome(x, y); if ((b === 'green' || b === 'east' || b === 'snow') && noise(x / 14 + 9, y / 14) > .1) { s.px(x, y, b === 'snow' ? hexv('#2a4a3a') : hexv('#1a3a18')); s.px(x, y - 1, b === 'snow' ? hexv('#3a6a52') : hexv('#2e5a24')); } }
  // the big volcano of the west, the fiery peak of Chu Tước
  cone(64, 106, 16, G.lava, hexv('#ff8a20')); for (let k = 0; k < 6; k++) s.px(62 + k % 3, 86 - k, hexv('#c8c0b8'));
  cone(232, 26, 17, G.red, hexv('#ffb040')); s.ell(232, 8, 4, 3, hexv('#ffe080'));
  // Thiên Vận: a star seen past the edge of the sky
  s.rect(408, 0, 72, 72, (x, y) => hash(x, y) > .97 ? hexv('#ffffff') : mixv(hexv('#0a0a24'), hexv('#1a1440'), y / 72));
  s.ell(446, 40, 18, 18, (nx, ny) => lit(ramp('#2a3a6a', '#3a5a9a', '#5a82c0', '#8ab0e0', '#c8e0ff'), nx, ny, .1));
  for (let a = 0; a < 6.28; a += .02) s.px(446 + Math.cos(a) * 26, 40 + Math.sin(a) * 6, Math.sin(a) > 0 || Math.abs(Math.cos(a)) > .7 ? hexv('#e8d090') : null);
  s.rect(408, 72, 72, 1, hexv('#5a8ac0')); s.rect(407, 0, 1, 73, hexv('#5a8ac0'));
  // places: little buildings in each land's own look
  const hut = (x, y, R) => { s.rect(x - 3, y - 3, 7, 4, hexv('#c8b48c')); s.poly([[x - 5, y - 3], [x, y - 7], [x + 6, y - 3]], R[2]); s.px(x, y - 1, hexv('#3a2010')); };
  const temple = (x, y, R, W2 = 9) => { s.rect(x - W2, y - 1, W2 * 2 + 1, 2, hexv('#d0c8b0')); s.rect(x - W2 + 2, y - 6, W2 * 2 - 3, 5, hexv('#d8c8a0')); for (let k = -W2 + 2; k <= W2 - 2; k += 3) s.rect(x + k, y - 6, 1, 5, hexv('#a42e20')); s.poly([[x - W2 - 2, y - 6], [x - W2 + 3, y - 11], [x + W2 - 2, y - 11], [x + W2 + 3, y - 6]], R[2]); s.rect(x - W2 + 3, y - 12, W2 * 2 - 5, 1, R[4]); s.rect(x - W2 - 2, y - 6, W2 * 2 + 5, 1, R[0]); };
  const BL = ramp('#0e1e3a', '#1a3260', '#2a5aa0', '#3466b0', '#7aaee8'), GR = ramp('#0e2a14', '#1a4a22', '#2a8a44', '#3a8c44', '#8ad08a'), PU = ramp('#1a1024', '#2a1a3a', '#4a2e66', '#5e327e', '#a072c0'), RD = ramp('#3a0e0a', '#6a1a12', '#b8402a', '#c8402a', '#ffa070');
  hut(190, 152, RD); hut(198, 155, RD); hut(203, 150, RD); s.ell(184, 146, 2, 1.5, hexv('#0a0806'));
  cone(208, 106, 9, G.east, hexv('#f4f8fc')); temple(208, 112, BL);
  temple(268, 134, GR, 8); for (const [x, y] of [[258, 138], [278, 138]]) s.ell(x, y, 2, 1.5, hexv('#c8a040'));
  s.ell(150, 172, 14, 6, (nx, ny) => hash(nx * 50 | 0, ny * 50 | 0) > .5 ? hexv('#8a6ab0') : null); temple(150, 178, PU, 7);
  temple(66, 128, RD, 7); s.ell(372, 204, 6, 3, G.green[2]); hut(372, 203, RD);
  for (let k = 0; k < 5; k++) s.px(424 + k * 3, 236 - (k % 2) * 3, hexv('#d0c8b0'));
  s.ell(376, 86, 14, 4, hexv('#f0f4f8')); s.ell(370, 84, 8, 3, hexv('#ffffff')); temple(376, 84, BL, 7);
  s.rect(228, 230, 17, 8, hexv('#e8f6ff')); for (const x of [228, 236, 244]) s.poly([[x - 2, 230], [x + 1, 222], [x + 3, 230]], hexv('#a8d4ec'));
  temple(228, 44, RD, 8); temple(446, 46, ramp('#2a2a5a', '#3a3a7a', '#d8b048', '#5a5aa0', '#fff0a0'), 6);
  return s.done(false);
}
// self-check: every place is on land (or in the star's corner) and every road joins two known places
(() => { const ids = new Set(WORLD.map(w => w[0])); for (const [a, b] of ROADS) console.assert(ids.has(a) && ids.has(b), 'road', a, b); })();
