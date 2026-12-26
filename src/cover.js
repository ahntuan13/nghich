// The cover: an unrolled handscroll for the login and the character select, and a little scroll with two koi for the
// chapter banner above the game. Drawn as SVG in our own design, so it stays sharp at any size.
'use strict';
// each drawing gets its own ids: a gradient defined inside a hidden element does not paint for another one
let SVG_N = 0; const uniq = svg => { const p = 's' + (++SVG_N) + '_'; return svg.replace(/id="(\w+)"/g, `id="${p}$1"`).replace(/url\(#(\w+)\)/g, `url(#${p}$1)`); };
function scrollSVG(w, h) { return uniq(scrollRaw(w, h)); }
function scrollRaw(w, h) {
  const rw = 40, cap = 16, py = 30, band = 13, x0 = rw * .55, x1 = w - rw * .55;
  const roller = (cx) => `
    <g>
      <rect x="${cx - rw / 2}" y="${py - 14}" width="${rw}" height="${h - 2 * py + 28}" rx="6" fill="url(#rol)"/>
      <rect x="${cx - rw / 2}" y="${py - 14}" width="${rw}" height="${h - 2 * py + 28}" rx="6" fill="url(#rolPat)" opacity=".5"/>
      ${[py - 14, h - py + 6].map(y => `<rect x="${cx - rw / 2 - 2}" y="${y}" width="${rw + 4}" height="9" rx="3" fill="url(#gold)"/>`).join('')}
      <rect x="${cx - rw / 2 + 5}" y="${py - 14 - cap}" width="${rw - 10}" height="${cap}" rx="4" fill="url(#wood)"/>
      <rect x="${cx - rw / 2 + 5}" y="${h - py + 15}" width="${rw - 10}" height="${cap}" rx="4" fill="url(#wood)"/>
      <rect x="${cx - 7}" y="${py - 14 - cap - 9}" width="14" height="10" rx="2" fill="url(#gold)"/>
      <rect x="${cx - 7}" y="${h - py + 15 + cap - 1}" width="14" height="10" rx="2" fill="url(#gold)"/>
    </g>`;
  const clouds = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#d9ccb2" stroke-width="2.2" stroke-linecap="round" opacity=".75">
      <path d="M0 40 C 20 10, 60 10, 70 34 C 78 14, 116 14, 120 38 C 140 22, 176 30, 170 52 L -10 52"/>
      <path d="M40 34 c 0 -12 18 -12 18 0 c 0 8 -10 9 -12 3"/><path d="M96 34 c 0 -12 18 -12 18 0 c 0 8 -10 9 -12 3"/>
      <path d="M150 46 c 6 -10 20 -6 18 4"/><path d="M-30 60 C 40 56, 120 64, 220 58"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 -40 ${w + 110} ${h + 80}" width="${w + 110}" height="${h + 80}" aria-hidden="true">
  <defs>
    <linearGradient id="rol" x1="0" x2="1"><stop offset="0" stop-color="#b9ae98"/><stop offset=".35" stop-color="#f6f1e4"/><stop offset=".6" stop-color="#e8e0cc"/><stop offset="1" stop-color="#9c907a"/></linearGradient>
    <pattern id="rolPat" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M2 2h12v12H6V6h4v4" fill="none" stroke="#c9bea6" stroke-width="1.4"/></pattern>
    <linearGradient id="gold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f4d88a"/><stop offset=".5" stop-color="#c89a3a"/><stop offset="1" stop-color="#7a5418"/></linearGradient>
    <linearGradient id="wood" x1="0" x2="1"><stop offset="0" stop-color="#3a2414"/><stop offset=".4" stop-color="#8a5a32"/><stop offset="1" stop-color="#2a180c"/></linearGradient>
    <linearGradient id="band" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8cf8e"/><stop offset=".5" stop-color="#c8a456"/><stop offset="1" stop-color="#8a6a2a"/></linearGradient>
    <linearGradient id="paper" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbf6ea"/><stop offset=".55" stop-color="#f3ead6"/><stop offset="1" stop-color="#e9dcc0"/></linearGradient>
    <radialGradient id="glow" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fffdf6" stop-opacity=".9"/><stop offset="1" stop-color="#fffdf6" stop-opacity="0"/></radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .28  0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="soft" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#000" flood-opacity=".55"/></filter>
    <linearGradient id="tas" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d8476a"/><stop offset="1" stop-color="#8a1a34"/></linearGradient>
  </defs>
  <g filter="url(#soft)">
    <rect x="${x0}" y="${py}" width="${x1 - x0}" height="${h - 2 * py}" fill="url(#paper)"/>
    <rect x="${x0}" y="${py}" width="${x1 - x0}" height="${h - 2 * py}" fill="url(#glow)"/>
    <rect x="${x0}" y="${py}" width="${x1 - x0}" height="${h - 2 * py}" fill="#fff" filter="url(#grain)"/>
    ${clouds(x1 - 330, py + 30, 1.4)}${clouds(x0 + 40, h - py - 120, 1.2)}
    <rect x="${x0}" y="${py}" width="${x1 - x0}" height="${band}" fill="url(#band)"/>
    <rect x="${x0}" y="${h - py - band}" width="${x1 - x0}" height="${band}" fill="url(#band)"/>
    <rect x="${x0}" y="${py + band}" width="${x1 - x0}" height="2" fill="#8a6a2a" opacity=".35"/>
    <rect x="${x0}" y="${h - py - band - 2}" width="${x1 - x0}" height="2" fill="#8a6a2a" opacity=".35"/>
    ${roller(rw / 2)}${roller(w - rw / 2)}
  </g>
  <g>
    <path d="M10 -14 C -26 40, -18 120, -6 ${h * .5} C 2 ${h * .58}, -10 ${h * .62}, -18 ${h * .66}" fill="none" stroke="#b8304a" stroke-width="3.2" stroke-dasharray="5 2" stroke-linecap="round"/>
    <circle cx="-18" cy="${h * .66 + 8}" r="8" fill="url(#gold)"/><circle cx="-18" cy="${h * .66 + 21}" r="5" fill="#f6f0e0" stroke="#c8b890"/>
    <path d="M-24 ${h * .66 + 26} C -40 ${h * .66 + 60}, -56 ${h * .66 + 86}, -46 ${h * .66 + 110} C -30 ${h * .66 + 104}, -6 ${h * .66 + 100}, 26 ${h * .66 + 112} C 10 ${h * .66 + 88}, -4 ${h * .66 + 60}, -12 ${h * .66 + 26} Z" fill="url(#tas)"/>
    ${[0, 1, 2, 3, 4].map(k => `<path d="M${-18 + k * 2} ${h * .66 + 30} Q ${-26 + k * 10} ${h * .66 + 70} ${-38 + k * 15} ${h * .66 + 106}" stroke="#f08aa0" stroke-width=".8" fill="none" opacity=".7"/>`).join('')}
    <path d="M-4 -26 C 14 -36, 30 -34, 48 -48" stroke="#5a3a24" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M22 -36 c 4 -8 14 -10 18 -6 c -6 2 -12 6 -18 6z" fill="#4a7a4a"/><path d="M34 -42 c 8 -2 14 2 14 8 c -6 -2 -10 -4 -14 -8z" fill="#5a8a54"/>
    ${[[8, -36], [40, -50], [-2, -24]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 1, 2, 3, 4].map(i => `<ellipse cx="0" cy="-4.2" rx="3.2" ry="4.2" fill="#fbf8f0" stroke="#d8c8b8" stroke-width=".6" transform="rotate(${i * 72})"/>`).join('')}<circle r="2" fill="#e8b84a"/></g>`).join('')}
  </g>
</svg>`;
}
// the chapter banner: a small scroll, grey rollers, waves and two koi at its corners, gold cloud lines
function koiBanner(w, h) { return uniq(koiRaw(w, h)); }
function koiRaw(w, h) {
  const koi = (x, y, rot, s) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <path d="M0 -26 C 12 -22, 14 0, 6 18 C 12 26, 18 34, 10 40 C 4 34, 0 28, -2 24 C -6 30, -10 36, -16 38 C -12 30, -8 24, -6 18 C -14 0, -12 -22, 0 -26 Z" fill="#e8642a"/>
      <path d="M0 -26 C 8 -22, 10 -6, 4 10 C 0 -4, -4 -14, 0 -26 Z" fill="#f8a060" opacity=".8"/>
      <path d="M-8 -6 C -22 -8, -26 2, -24 8 C -18 2, -12 0, -8 0 Z M8 -6 C 22 -8, 26 2, 24 8 C 18 2, 12 0, 8 0 Z" fill="#f07a3a"/>
      ${[-12, -4, 4].map(yy => `<path d="M-6 ${yy} q 6 4 12 0" stroke="#fbd0a0" stroke-width="1" fill="none"/>`).join('')}
      <circle cx="-3" cy="-20" r="1.3" fill="#1a1010"/><circle cx="3" cy="-20" r="1.3" fill="#1a1010"/></g>`;
  const wave = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#2e7a74" stroke="#f4ead2" stroke-width="1.2">
      <path d="M0 20 C 6 4, 22 0, 30 10 C 24 8, 18 12, 20 18 C 28 10, 40 12, 44 20 Z"/><path d="M30 22 C 36 8, 52 6, 60 16 C 54 14, 48 18, 50 22 Z"/>
      <path d="M6 18 c 4 -6 10 -6 14 -2 M34 20 c 4 -6 10 -6 14 -2" fill="none"/></g>`;
  const cl = (x, y) => `<path d="M${x} ${y} h26 c6 0 6 -6 0 -6 h-10 M${x + 8} ${y + 6} h30" stroke="#e0b450" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -26 ${w + 60} ${h + 52}" width="${w + 60}" height="${h + 52}" aria-hidden="true">
  <defs><linearGradient id="kr" x1="0" x2="1"><stop offset="0" stop-color="#9aa0a6"/><stop offset=".45" stop-color="#e8eaec"/><stop offset="1" stop-color="#8a9096"/></linearGradient>
    <linearGradient id="kp" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#f2ead8"/></linearGradient></defs>
  ${wave(-22, h - 14, .9)}${wave(w - 40, -22, .9)}
  <rect x="10" y="6" width="${w - 20}" height="${h - 12}" fill="url(#kp)" stroke="#c8c0ae" stroke-width="1"/>
  <rect x="14" y="10" width="${w - 28}" height="${h - 20}" fill="none" stroke="#e2d6bc" stroke-width="1"/>
  ${[[2], [w - 14]].map(([x]) => `<rect x="${x}" y="0" width="12" height="${h}" rx="3" fill="url(#kr)"/><rect x="${x + 2}" y="-5" width="8" height="5" fill="#5a1a14"/><rect x="${x + 2}" y="${h}" width="8" height="5" fill="#5a1a14"/>`).join('')}
  ${cl(w * .18, -10)}${cl(w * .62, h + 12)}
  ${koi(6, h - 4, -128, .62)}${koi(w - 8, 4, 52, .62)}
</svg>`;
}
// a branch of plum blossom over a cloud, laid on the top-left corner of the character-select picture
function plumSVG() {
  const fl = (x, y, r, c) => `<g transform="translate(${x} ${y})">${[0, 1, 2, 3, 4].map(i => `<ellipse cx="0" cy="${-r * .55}" rx="${r * .45}" ry="${r * .6}" fill="${c}" stroke="#c89aa0" stroke-width=".7" transform="rotate(${i * 72 + x})"/>`).join('')}<circle r="${r * .22}" fill="#e8b84a"/>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${Math.cos(i) * r * .32}" cy="${Math.sin(i) * r * .32}" r=".9" fill="#a8642a"/>`).join('')}</g>`;
  const flowers = [[30, 30, 13, '#fff6f4'], [62, 22, 12, '#ffe4e8'], [96, 38, 14, '#fff6f4'], [128, 26, 11, '#ffe4e8'], [44, 62, 12, '#ffe4e8'], [78, 58, 11, '#fff6f4'], [150, 52, 12, '#fff6f4'], [112, 66, 9, '#ffe4e8'], [16, 52, 10, '#fff6f4'], [184, 44, 9, '#ffe4e8'], [210, 66, 7, '#fff6f4']];
  return uniq(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 120" width="260" height="120" aria-hidden="true">
  <defs><linearGradient id="pc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbf4e4"/><stop offset="1" stop-color="#efe2c6"/></linearGradient></defs>
  <path d="M6 8 H 150 C 170 8, 176 22, 166 30 C 186 30, 192 52, 172 58 C 180 74, 160 86, 140 80 C 120 92, 92 90, 80 82 C 60 92, 30 90, 20 80 C 4 82, 0 64, 6 56 Z" fill="url(#pc)" stroke="#c89a3a" stroke-width="2.4"/>
  <path d="M22 70 c 0 -10 14 -10 14 0 c 0 6 -8 7 -10 2 M120 70 c 0 -10 14 -10 14 0" fill="none" stroke="#d9ccb2" stroke-width="2"/>
  <path d="M-4 14 C 40 20, 70 34, 110 40 C 150 46, 200 50, 252 74" stroke="#3a2414" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M50 26 C 60 44, 58 58, 48 70 M110 40 C 126 30, 136 20, 140 10 M160 48 C 168 60, 170 70, 166 82" stroke="#4a2e1a" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  ${flowers.map(f => fl(...f)).join('')}
  ${[[74, 30], [140, 40], [200, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="4.2" fill="#d8546a"/>`).join('')}
</svg>`);
}
