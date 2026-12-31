// Weather: sun, overcast, rain, thunderstorm, wind, snow, blizzard. Each season draws from its own list and the
// sky changes every few minutes. Everything here is in screen pixels of the scene (720 x 405); drops and flakes
// drift against the camera so they feel like they hang in the air, not stuck to the glass.
const WX_NAME = { sun: 'Nắng', cloud: 'Trời âm u', rain: 'Mưa', storm: 'Giông bão', wind: 'Gió lớn', snow: 'Tuyết rơi', blizzard: 'Bão tuyết' };
const WX_BY_SEASON = { spring: ['sun', 'sun', 'rain', 'wind', 'cloud'], summer: ['sun', 'sun', 'storm', 'rain', 'cloud'], autumn: ['wind', 'sun', 'rain', 'cloud', 'storm'], winter: ['snow', 'snow', 'blizzard', 'sun', 'cloud'] };
// how much each kind darkens the sky, its colour cast, how hard it rains or snows, and the wind
const WX_LOOK = {
  sun: { tint: [1.05, 1.02, .94], dark: 0, rain: 0, snow: 0, wind: 10 },
  cloud: { tint: [.86, .88, .93], dark: .12, rain: 0, snow: 0, wind: 20 },
  rain: { tint: [.8, .84, .94], dark: .2, rain: 420, snow: 0, wind: 34 },
  storm: { tint: [.66, .7, .86], dark: .35, rain: 800, snow: 0, wind: 90 },
  wind: { tint: [.98, .97, .95], dark: 0, rain: 0, snow: 0, wind: 220 },
  snow: { tint: [.94, .97, 1.06], dark: .05, rain: 0, snow: 180, wind: 18 },
  blizzard: { tint: [.9, .93, 1.02], dark: .18, rain: 0, snow: 520, wind: 200 },
};
const WX = { kind: 'sun', mix: 1, prev: 'sun', next: 150, auto: true, flash: 0, bolt: null, boltT: 6, drops: [], flakes: [], leaves: [], streaks: [], splash: [], lx: 0, ly: 0 };
const WX_WET = ['rain', 'storm', 'blizzard'];
function wxRainNow(d = new Date()) { const seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(), start = 6 * 60 + Math.floor(((Math.sin(seed * 12.9898) * 43758.5453) % 1 + 1) % 1 * 15 * 60), m = d.getHours() * 60 + d.getMinutes(); return m >= start && m < start + 45; }
function wxSet(kind) { if (kind === WX.kind) return; WX.prev = WX.kind; WX.kind = kind; WX.mix = 0; WX.next = 150 + Math.random() * 150; }
// one look between the old weather and the new one while the sky turns
const wxLook = () => { const a = WX_LOOK[WX.prev], b = WX_LOOK[WX.kind], m = WX.mix, f = (x, y) => x + (y - x) * m; return { tint: a.tint.map((v, i) => f(v, b.tint[i])), dark: f(a.dark, b.dark), rain: f(a.rain, b.rain), snow: f(a.snow, b.snow), wind: f(a.wind, b.wind) }; };
function wxStep(dt, season, cx, cy, VW, VH) {
  // rain falls once a day, for about 45 minutes at an hour that changes from day to day; the rest of the day stays dry
  const wet = wxRainNow(), dry = WX_BY_SEASON[season].filter(k => !WX_WET.includes(k)), wetK = season === 'winter' ? 'blizzard' : season === 'summer' ? 'storm' : 'rain';
  if (WX.auto && wet && WX.kind !== wetK) wxSet(wetK);
  else if (WX.auto && !wet && (WX_WET.includes(WX.kind) || !dry.includes(WX.kind) || (WX.next -= dt) <= 0)) { let k; do k = dry[Math.random() * dry.length | 0]; while (k === WX.kind && dry.length > 1 && Math.random() < .7); wxSet(k); }
  WX.mix = Math.min(1, WX.mix + dt / 6);
  const L = wxLook(); let dx = cx - WX.lx, dy = cy - WX.ly; WX.lx = cx; WX.ly = cy; if (Math.abs(dx) > 200 || Math.abs(dy) > 200) dx = dy = 0; // a jump to another map, not a walk
  const R = WX.drops, F = WX.flakes;
  // rain: streaks that land somewhere on the ground and leave a ring
  while (R.length < L.rain) R.push({ x: Math.random() * (VW + 200) - 100, y: Math.random() * VH - VH, z: .6 + Math.random() * .6, gy: 40 + Math.random() * (VH - 40) });
  if (R.length > L.rain) R.length = L.rain | 0;
  for (const d of R) {
    d.x += -L.wind * d.z * dt - dx; d.y += 420 * d.z * dt - dy;
    if (d.y > d.gy) { if (WX.splash.length < 120) WX.splash.push({ x: d.x, y: d.gy, t: 0 }); d.y = -10 - Math.random() * 60; d.x = Math.random() * (VW + 200) - 100 + L.wind * .4; d.gy = 40 + Math.random() * (VH - 40); }
    if (d.x < -120) d.x += VW + 220; else if (d.x > VW + 120) d.x -= VW + 220;
  }
  for (const s of WX.splash) { s.t += dt; s.x -= dx; s.y -= dy; } WX.splash = WX.splash.filter(s => s.t < .25);
  // snow: flakes that sway as they fall
  while (F.length < L.snow) F.push({ x: Math.random() * VW, y: Math.random() * VH, z: .4 + Math.random() * .8, p: Math.random() * 6.3 });
  if (F.length > L.snow) F.length = L.snow | 0;
  for (const f of F) {
    f.p += dt * 2; f.x += (Math.sin(f.p) * 14 - L.wind) * f.z * dt - dx; f.y += 34 * f.z * dt - dy;
    if (f.y > VH + 4) { f.y = -4; f.x = Math.random() * VW; } if (f.y < -6) f.y = VH + 2;
    if (f.x < -6) f.x += VW + 10; else if (f.x > VW + 6) f.x -= VW + 10;
  }
  // wind: leaves of the season and pale streaks of moving air
  const nl = L.wind > 120 && season !== 'winter' ? 40 : L.wind > 40 && season === 'autumn' ? 14 : 0, ns = L.wind > 120 ? 26 : 0;
  while (WX.leaves.length < nl) WX.leaves.push({ x: VW + Math.random() * VW, y: Math.random() * VH, p: Math.random() * 6.3, v: .6 + Math.random() * .8 });
  if (WX.leaves.length > nl) WX.leaves.length = nl;
  for (const l of WX.leaves) { l.p += dt * 5 * l.v; l.x -= (L.wind * l.v + 20) * dt + dx; l.y += Math.sin(l.p * .7) * 30 * dt - dy; if (l.x < -10) { l.x = VW + Math.random() * 80; l.y = Math.random() * VH; } }
  while (WX.streaks.length < ns) WX.streaks.push({ x: Math.random() * VW, y: Math.random() * VH, n: 8 + Math.random() * 18, v: .7 + Math.random() * .6 });
  if (WX.streaks.length > ns) WX.streaks.length = ns;
  for (const s of WX.streaks) { s.x -= L.wind * 2.2 * s.v * dt + dx; s.y -= dy; if (s.x < -40) { s.x = VW + Math.random() * 60; s.y = Math.random() * VH; } }
  // thunder: a jagged bolt and the sky flashing white for a moment
  WX.flash = Math.max(0, WX.flash - dt * 3);
  if (WX.kind === 'storm' && WX.mix > .6 && (WX.boltT -= dt) <= 0) {
    WX.boltT = 4 + Math.random() * 7; WX.flash = 1;
    const pts = [[60 + Math.random() * (VW - 120), -4]]; let [x, y] = pts[0]; const gy = 120 + Math.random() * (VH - 160);
    while (y < gy) { x += (Math.random() - .5) * 26; y += 10 + Math.random() * 14; pts.push([x, y]); }
    WX.bolt = { pts, t: 0 };
  }
  if (WX.bolt && (WX.bolt.t += dt) > .35) WX.bolt = null;
}
// the sky colour and how dark it is, with the weather on top of the time of day
function wxTint(tint, night) {
  const L = wxLook(), f = 1 + WX.flash * .55; // a short white flash, the scene still readable
  return [tint.map((v, i) => v * L.tint[i] * f), Math.min(1, Math.max(night, L.dark) * (1 - WX.flash * .8))];
}
function wxDraw(p, hex, cx, cy, VW, VH, night, season) {
  const L = wxLook();
  if (L.rain > 0) {
    const c = hex('#b8d0ec'), c2 = hex('#e0ecfa'), sl = -L.wind / 420;
    for (const d of WX.drops) { const n = 9 + d.z * 10; p.line(d.x + cx, d.y + cy, d.x + cx - sl * n, d.y + cy - n, d.z > 1 ? c2 : c, .45 + d.z * .3); }
    for (const s of WX.splash) { const r = 1 + s.t * 10; p.dot(s.x - r + cx, s.y + cy, c2, .6 - s.t * 2); p.dot(s.x + r + cx, s.y + cy, c2, .6 - s.t * 2); p.dot(s.x + cx, s.y - 1 - s.t * 6 + cy, c2, .5 - s.t * 2); }
  }
  if (L.snow > 0) { const c = hex('#ffffff'), c2 = hex('#d8e6f6'); for (const f of WX.flakes) { p.dot(f.x + cx, f.y + cy, f.z > .9 ? c : c2, .5 + f.z * .4); if (f.z > 1) { p.dot(f.x + 1 + cx, f.y + cy, c, .5); p.dot(f.x + cx, f.y + 1 + cy, c, .5); } } }
  if (WX.leaves.length) {
    const C = { spring: ['#ffc0d8', '#ff98bc', '#fff0f4'], summer: ['#5aa040', '#3e7a2e', '#8ac858'], autumn: ['#e8902a', '#c8501e', '#f0c040'] }[season] || ['#a08060'];
    WX.leaves.forEach((l, i) => { const c = hex(C[i % C.length]), w = Math.cos(l.p) > 0; p.dot(l.x + cx, l.y + cy, c, 1); p.dot(l.x + (w ? 1 : -1) + cx, l.y + cy, c, .9); if (Math.sin(l.p) > 0) p.dot(l.x + cx, l.y + 1 + cy, c, .8); });
  }
  if (WX.streaks.length) { const c = hex('#ffffff'); for (const s of WX.streaks) p.line(s.x + cx, s.y + cy, s.x + s.n + cx, s.y + cy, c, season === 'winter' ? .35 : .18); }
  // sunshine by day: slanted shafts of light and a few motes drifting in them
  const sun = WX.kind === 'sun' ? WX.mix : WX.prev === 'sun' ? 1 - WX.mix : 0;
  if (sun > 0 && night < .3 && !MUC.on) { // on paper light has no shafts
    const c = hex('#fff2c0'), t = performance.now() / 1000, a = .05 * sun * (1 - night / .3);
    for (let b = 0; b < 4; b++) { const x0 = ((b * 230 + t * 6) % (VW + 300)) - 150; for (let k = 0; k < 14; k++) p.line(x0 + k + cx, cy - 2, x0 + k - 160 + cx, VH + cy, c, a * (1 - Math.abs(k - 7) / 8)); }
  }
  if (WX.bolt) { const c = hex('#ffffff'), c2 = hex('#b8d4ff'), a = 1 - WX.bolt.t / .35, P = WX.bolt.pts; for (let i = 1; i < P.length; i++) { p.line(P[i - 1][0] + cx, P[i - 1][1] + cy, P[i][0] + cx, P[i][1] + cy, c, a); p.line(P[i - 1][0] + 1 + cx, P[i - 1][1] + cy, P[i][0] + 1 + cx, P[i][1] + cy, c2, a * .6); } const e = P[P.length - 1]; p.glow(e[0] + cx, e[1] + cy, 30, c2, .5 * a); }
}
// self-check: every season's list names weather we know how to draw
for (const s in WX_BY_SEASON) for (const k of WX_BY_SEASON[s]) console.assert(WX_LOOK[k] && WX_NAME[k], 'weather', k);
