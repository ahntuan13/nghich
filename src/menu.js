// The two screens before the game, painted in code (own designs after Ahn's references):
// the login: five banners of the elements over cream paper with a yin-yang between them, ink mountains and gold clouds;
// the character select: a golden sun over swirling clouds, peaks to either side, a party standing on a cliff.
// Both are drawn small (360 x 203) and shown with crisp pixels.
'use strict';
const MW = 360, MH = 203;
function loginArt(cv) {
  cv.width = MW; cv.height = MH; const g = cv.getContext('2d'), T = performance.now() / 1000;
  const paper = g.createLinearGradient(0, 0, 0, MH); paper.addColorStop(0, '#f4ead4'); paper.addColorStop(1, '#e8dcc0'); g.fillStyle = paper; g.fillRect(0, 0, MW, MH);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,96,60,${hash(i, 1) * .06})`; g.fillRect(hash(i, 2) * MW | 0, hash(i, 3) * MH | 0, 1, 1); }
  // far ink mountains
  for (const [y0, c, f] of [[150, 'rgba(140,140,140,.35)', .02], [165, 'rgba(110,112,116,.4)', .035]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, MH); for (let x = 0; x <= MW; x += 3) g.lineTo(x, y0 - 18 * Math.abs(Math.sin(x * f + y0)) - 8 * Math.sin(x * f * 3)); g.lineTo(MW, MH); g.fill(); }
  // the five banners: wood, fire, earth, metal, water
  const B = [['#6a8a5a', '#4a6a40'], ['#d8643a', '#b0401e'], ['#d8a848', '#b08030'], ['#c8c8c4', '#9a9a98'], ['#4a6a98', '#2e4a78']], bw = 30, x0 = MW / 2 - bw * 2.5, top = 22, bot = 150;
  B.forEach(([a, b], i) => { const x = x0 + i * bw; const gr = g.createLinearGradient(x, 0, x + bw, 0); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(x + 1, top, bw - 2, bot - top);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, top, 2, bot - top);
    for (let y = bot; y < bot + 10; y += 2) { g.fillStyle = `rgba(0,0,0,${.04 * (y - bot)})`; g.fillRect(x + 1, y, bw - 2, 2); } });
  // what each banner shows
  const pine = (x, y, s) => { g.fillStyle = '#5a3a24'; g.fillRect(x - 1, y - 14 * s, 2, 14 * s); g.fillStyle = '#2e5a2e'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + (k - 1) * 6 * s, y - (10 + k * 4) * s, 7 * s, 2.6 * s, 0, 0, 7); g.fill(); } };
  pine(x0 + 15, 80, 1.2); pine(x0 + 10, 148, 1);
  for (let k = 0; k < 7; k++) { const x = x0 + bw + 6 + k * 3, h = 20 + 14 * Math.sin(k * 1.7 + T * 3); g.fillStyle = k % 2 ? '#ffcf60' : '#ff8a30'; g.beginPath(); g.moveTo(x - 3, 140); g.quadraticCurveTo(x + 3, 140 - h * .6, x, 140 - h); g.quadraticCurveTo(x + 6, 140 - h * .5, x + 4, 140); g.fill(); }
  g.fillStyle = '#9a7028'; for (const [x, y, w] of [[x0 + bw * 2 + 15, 120, 14], [x0 + bw * 2 + 10, 72, 9]]) { g.beginPath(); g.moveTo(x - w, y + 18); g.lineTo(x, y); g.lineTo(x + w, y + 18); g.fill(); }
  g.fillStyle = '#e8e8f0'; g.beginPath(); g.moveTo(x0 + bw * 3 + 9, 146); g.lineTo(x0 + bw * 3 + 15, 124); g.lineTo(x0 + bw * 3 + 21, 146); g.fill(); g.fillStyle = '#b8b8c4'; g.beginPath(); g.moveTo(x0 + bw * 3 + 15, 124); g.lineTo(x0 + bw * 3 + 21, 146); g.lineTo(x0 + bw * 3 + 15, 146); g.fill();
  g.strokeStyle = '#e8f2ff'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); for (let x = 0; x <= bw - 4; x++) { const y = 130 + k * 7 + Math.sin(x * .5 + T * 2 + k) * 2.5; x ? g.lineTo(x0 + bw * 4 + 2 + x, y) : g.moveTo(x0 + bw * 4 + 2 + x, y); } g.stroke(); }
  // the yin-yang in a white halo between them
  const cx = MW / 2, cy = 84, r = 22; g.fillStyle = 'rgba(255,250,236,.85)'; g.beginPath(); g.arc(cx, cy, r + 5, 0, 7); g.fill();
  g.save(); g.translate(cx, cy); g.rotate(T * .25); g.fillStyle = '#f6f0e0'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#26221e'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true); g.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2); g.fill();
  g.fillStyle = '#f6f0e0'; g.beginPath(); g.arc(0, r / 2, r / 7, 0, 7); g.fill(); g.fillStyle = '#26221e'; g.beginPath(); g.arc(0, -r / 2, r / 7, 0, 7); g.fill(); g.restore();
  // gold clouds drifting across, and the flowing ribbons along the foot
  g.strokeStyle = '#c8a050'; g.lineWidth = 1.5; for (const [x, y] of [[40, 40], [300, 52], [70, 116], [290, 120], [cx - 40, 128], [cx + 40, 132]]) { const xx = (x + T * 4) % (MW + 60) - 30; g.beginPath(); g.arc(xx, y, 6, Math.PI, 0); g.arc(xx + 10, y, 4, Math.PI, 0); g.arc(xx + 18, y + 1, 3, Math.PI, 0); g.stroke(); }
  B.forEach(([a], i) => { g.strokeStyle = a; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= MW; x += 4) { const y = 168 + i * 4 + Math.sin(x * .03 + i + T) * 5; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
}
function vistaArt(cv) {
  cv.width = MW; cv.height = MH; const g = cv.getContext('2d'), T = performance.now() / 1000, sx = MW / 2, sy = 66;
  const sky = g.createRadialGradient(sx, sy, 6, sx, sy, 260); sky.addColorStop(0, '#fff6c0'); sky.addColorStop(.2, '#f8c860'); sky.addColorStop(.5, '#d8782a'); sky.addColorStop(1, '#3a2a40'); g.fillStyle = sky; g.fillRect(0, 0, MW, MH);
  for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283 + T * .05; g.fillStyle = 'rgba(255,240,180,.08)'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a) * 300, sy + Math.sin(a) * 300); g.lineTo(sx + Math.cos(a + .12) * 300, sy + Math.sin(a + .12) * 300); g.fill(); }
  // swirling cloud bands, teal and amber
  for (let b = 0; b < 9; b++) { const side = b % 2 ? 1 : -1, y0 = 30 + b * 18; g.strokeStyle = b % 3 ? 'rgba(70,170,160,.55)' : 'rgba(250,190,110,.5)'; g.lineWidth = 5 - b * .3; g.beginPath();
    for (let t = 0; t <= 1; t += .02) { const x = sx + side * (40 + t * 160), y = y0 + Math.sin(t * 6 + b + T * .6) * 8 - t * 10; t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(sx, sy, 20, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,220,.4)'; g.beginPath(); g.arc(sx, sy, 30, 0, 7); g.fill();
  // peaks on both sides and a spirit bird circling the sun
  for (const [x, w, h, c] of [[30, 70, 120, '#2a3a48'], [90, 60, 80, '#3a4a58'], [330, 70, 130, '#2a3a48'], [270, 60, 86, '#3a4a58'], [220, 40, 50, '#6a4a3a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w, MH); g.lineTo(x - w * .2, MH - h); g.lineTo(x + w * .1, MH - h + 10); g.lineTo(x + w, MH); g.fill(); g.fillStyle = 'rgba(120,200,200,.25)'; g.beginPath(); g.moveTo(x - w * .2, MH - h); g.lineTo(x - w * .05, MH - h + 30); g.lineTo(x - w * .4, MH - h + 40); g.fill(); }
  const ba = T * .4, bx = sx + Math.cos(ba) * 70, by = sy + Math.sin(ba) * 26; g.fillStyle = '#7ae0d0'; g.beginPath(); g.moveTo(bx - 10, by); g.quadraticCurveTo(bx, by - 8 - Math.sin(T * 6) * 4, bx + 10, by); g.quadraticCurveTo(bx, by - 2, bx - 10, by); g.fill();
  // the cliff with the party on it
  g.fillStyle = '#1a1a24'; g.beginPath(); g.moveTo(110, MH); g.lineTo(140, 168); g.lineTo(200, 162); g.lineTo(230, 172); g.lineTo(250, MH); g.fill();
  for (const [x, h] of [[160, 14], [168, 12], [176, 15], [185, 13], [194, 12]]) { g.fillRect(x - 2, 162 - h, 4, h); g.beginPath(); g.arc(x, 162 - h - 2, 2.4, 0, 7); g.fill(); }
  g.fillRect(175, 140, 1, 10);
}
console.assert(typeof hash === 'function', 'menu needs art.js');
