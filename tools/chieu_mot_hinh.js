// Thử: mỗi lần ra chiêu (phím chiêu ngũ hành và từng bí tịch) game vẽ những hình gì, và có hình nào hai chiêu cùng dùng không (Ahn 2/1/2027).
// Chạy: mở server ở cổng 8765 trong thư mục repo, rồi node tools/chieu_mot_hinh.js. Cần Playwright. Chỉ impacts-hit-spark (tia trúng đòn chung, như đánh thường) được phép dùng chung.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?acct=test', { waitUntil: 'load' }); await p.waitForTimeout(7000);
  await p.fill('input[placeholder="Nhập đạo hiệu"]', 'Thanh Van'); await p.click('#cGo', { force: true }); await p.waitForTimeout(9000);
  await p.click('text=Bỏ qua').catch(() => {});
  await p.evaluate(() => { const S = dbg.S(); S.r = 1; dbg.joinSect('hangnhac'); S.r = 5; });
  await p.evaluate(() => dbg.enter('soi')); await p.waitForTimeout(6000); await p.click('text=Bỏ qua').catch(() => {});
  const keys = await p.evaluate(() => Object.keys(WSK));
  const casts = [...['kim', 'moc', 'thuy', 'hoa', 'tho'].map(e => ['sk:' + e, e]), ...keys.map(k => [k, null])];
  const out = {};
  for (const [id, e] of casts) {
    const r = await p.evaluate(([id, e]) => { const S = dbg.S(), h = dbg.hero; S.hes = [e || 'kim']; h.weapon = 'tulong'; S.bitich = { tulong: 1 }; S.bt = {}; if (!e) S.bt[id] = 1; S.bton = [e ? 'sk' : id, null, null, null, null];
      h.mp = 1e6; h.cast = 0; h.fly = 0; let w = dbg.W().mon.find(o => !o.dead && !o.boss); if (!w) return 'nomon'; w.hp = 1e9; h.x = w.x - 60; h.y = w.y; for (const o of dbg.W().mon) { o.ice = 99; o.cd = 99; } h.atk = 99; const t = performance.now(); window.__seen = new Set(); clearInterval(window.__iv); window.__iv = setInterval(() => { for (const x of dbg.sheets()) if (x.t0 >= t) window.__seen.add(x.k); }, 30); const ok = e ? dbg.castSk() : dbg.castWep(0); return ok ? t : 'fail'; }, [id, e]);
    if (r === 'nomon') { out[id] = ['NOMON']; continue; }
    if (r === 'fail') { out[id] = ['FAIL']; continue; } await p.evaluate(() => { dbg.hero.atk = 99; }); await p.waitForTimeout(700); await p.evaluate(() => { dbg.hero.atk = 99; }); await p.waitForTimeout(700);
    out[id] = await p.evaluate(() => [...window.__seen]);
    await p.waitForTimeout(300);
  }
  const use = {}; for (const [id, L] of Object.entries(out)) for (const k of L) (use[k] = use[k] || []).push(id);
  console.log(JSON.stringify(out));
  console.log('SHARED:', JSON.stringify(Object.fromEntries(Object.entries(use).filter(([k, l]) => l.length > 1))));
  console.log('ERR', JSON.stringify(errs)); await b.close();
})();
