// node tools/worldmap/draw.js : paints draw.html in Chromium (playwright) and writes src/img/worldmap.jpg
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1663, height: 945 } }); p.on('pageerror', e => { console.error(e); process.exit(1); });
  await p.goto('file://' + path.join(__dirname, 'draw.html')); const u = await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', .86));
  require('fs').writeFileSync(path.join(__dirname, '../../src/img/worldmap.jpg'), Buffer.from(u.split(',')[1], 'base64')); await b.close(); })();
