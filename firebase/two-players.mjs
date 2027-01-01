// Two players on one map, in two browsers, against the database emulator: each must see the other walk, strike and cast, and come back after a dropped line.
//   java -jar firebase-database-emulator.jar --port 9000 &   python3 -m http.server 8100 -d src &   npm pack firebase@13.5.1 and unpack it
//   node firebase/two-players.mjs <the unpacked package folder> <full rules file> [page, http://127.0.0.1:8100/index.html] [folder for pictures]
import fs from 'node:fs'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , PKG, RULES, PAGE = 'http://127.0.0.1:8100/index.html', OUT] = process.argv;
const NS = 'nghich-6b5eb-default-rtdb', db = (method, path, body) => fetch(`http://127.0.0.1:9000/${path}.json?ns=${NS}`, { method, headers: { Authorization: 'Bearer owner' }, body }), sleep = ms => new Promise(r => setTimeout(r, ms));
assert.ok((await db('PUT', '.settings/rules', fs.readFileSync(RULES))).ok, 'rules'); await db('DELETE', 'pres');
const AUTH = u => `export const getAuth=()=>({}),onAuthStateChanged=(a,f)=>setTimeout(()=>f({uid:'${u}',displayName:'${u}'}),50),signOut=async()=>{},signInWithPopup=signOut;export class GoogleAuthProvider{}`;
const STORE = 'export const getFirestore=()=>({}),doc=getFirestore,getDoc=async()=>({exists:()=>false}),setDoc=async()=>{},deleteField=()=>null;';
const DB = u => fs.readFileSync(PKG + '/firebase-database.js', 'utf8').replace(/export\{([^}]*)\bgetDatabase,/, 'export{$1__gd as getDatabase,') + `
function __gd(...a){const d=getDatabase(...a);if(!window.__db){connectDatabaseEmulator(d,'127.0.0.1',9000,{mockUserToken:{user_id:'${u}'}});window.__db=d;window.__line=on=>(on?goOnline:goOffline)(d);}return d;}`;
const browser = await chromium.launch({ args: ['--disable-web-security'] }), errs = [];
async function join(uid, save) {
  const c = await browser.newContext({ viewport: { width: 1100, height: 640 } }), p = await c.newPage();
  p.on('pageerror', e => errs.push(uid + ' ' + e.message)); p.on('console', m => { if (m.type() === 'assert' || /other player|cloud|coop/.test(m.text())) errs.push(uid + ' ' + m.text()); });
  await c.route('https://www.gstatic.com/firebasejs/**', r => { const n = r.request().url().split('/').pop(); r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: n === 'firebase-auth.js' ? AUTH(uid) : n === 'firebase-firestore.js' ? STORE : n === 'firebase-database.js' ? DB(uid) : fs.readFileSync(PKG + '/' + n) }); });
  await c.addInitScript(([k, s]) => localStorage.setItem(k, s), [`nghichmenh.c1.g-${uid}.0`, JSON.stringify(save)]); await p.goto(PAGE);
  await p.waitForFunction(() => { const b = [...document.querySelectorAll('#mSlots button')].find(b => b.textContent === 'Vào game'); if (b) { b.click(); return true; } }, null, { polling: 300, timeout: 60000 }); return p;
}
const save = (name, o) => ({ v: 3, name, gender: 'nam', look: { g: 'nam', hs: 0, hc: 0, robe: 1 }, r: 2, s: 2, tv: 0, stone: 10, items: { chau_moc: 1, chau_kim: 1 }, q: 0, qc: 0, qtake: false, open: {}, kills: {}, tut: 9, seen: Date.now(), hp: 400, phong: 3, fly: 1, intro: 1, gv: 2, rk: 2, thuhoi: {}, ...o });
const [A, B] = await Promise.all([join('A', save('Anh Ba', { x: 690, y: 650, sect: 'hangnhac', hes: ['kim'], weps: ['thanhcuong'], weapon: 'thanhcuong', bt: { bt33: 1, bt5: 1 }, btold: ['bt33', 'bt5'], bton: ['bt33', 'bt5'] })), join('B', save('Chi Tu', { x: 760, y: 640, sect: 'thiam', hes: ['hoa'], weps: ['phienluc'], weapon: 'phienluc', bt: {}, btold: [], bton: [] }))]);
const seen = () => B.evaluate(() => { const o = Cloud.others.get('A'); return o ? { x: o.x, wep: o.wep, he: o.he, bad: o.bad, c: o.c, k: o.d.c && o.d.c[1], a: o.a, pose: o.pose } : null; });
const until = async (what, f) => { for (let i = 0; i < 40; i++) { const o = await seen(); if (f(o)) return o; await sleep(200); } assert.fail(what + ': ' + JSON.stringify(await seen())); };
await until('A is there, weapon beside', o => o && o.wep === 'thanhcuong' && o.he === 'kim' && !o.bad);

await A.keyboard.press('x'); await B.keyboard.press('x'); await A.evaluate(() => { const h = dbg.hero; h.path = null; h.tx = h.x + 130; h.ty = h.y; }); // x: no fighting on its own
const walk = await B.evaluate(async () => { const o = Cloud.others.get('A'), L = [], t0 = performance.now(); let was = o.x, still = 0; while (performance.now() - t0 < 1900) { await new Promise(requestAnimationFrame); if (o.x > 700 && o.x < 790) { L.push(o.x - was); if (o.x === was) still++; } was = o.x; } return { n: L.length, still }; });
assert.ok(walk.n > 3 && walk.still <= walk.n * .2, 'walks without stopping: ' + JSON.stringify(walk)); await until('arrived', o => o.x > 810);

await A.evaluate(() => { const m = window.__m = dbg.W().mon[0]; m.max = 1e6; });
for (const [name, k, go] of [['strike', null, () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }))], ['element', 'he', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }))],
  ['orbs', 'chau:moc,kim', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true }))], ['dragons', 'bt33', () => dbg.castWep(2)], ['book', 'bt5', () => dbg.castWep(3)]]) {
  const was = await seen(); await A.evaluate(() => { const h = dbg.hero; Object.assign(h, { mp: 1e6, cast: 0, atk: 0, wskT: 0, orbT: 0, hp: 400 }); Object.assign(__m, { dead: 0, hp: 1, x: h.x + 90, y: h.y, hx: h.x + 90, hy: h.y }); });
  await A.evaluate(go); await until(name + ' seen', o => k ? o.c > (was.c || 0) && o.k === k : o.a > (was.a || 0)); if (OUT) await Promise.all([[A, 'A'], [B, 'B']].map(([p, w]) => p.screenshot({ path: `${OUT}/${name}-${w}.png` })));
  await sleep(700); assert.ok(await A.evaluate(() => __m.hp < 1 || __m.dead), name + ' still hurts its foe ' + JSON.stringify(await A.evaluate(() => [__m.hp, __m.dead, __m.sid, __m.pend, __m.busy, Coop.share(__m)])) + JSON.stringify(errs.slice(-3)));
}
await A.evaluate(() => __line(false)); await until('gone when the line drops', o => !o); await A.evaluate(() => __line(true)); await until('back, whole', o => o && !o.bad && o.wep === 'thanhcuong');

// a duel: asked with F, both go up to the arena, see each other there, the edge holds, one falls, both come back to where they stood, and each can be seen again
const is = async (what, p, f) => { for (let i = 0; i < 60; i++) { if (await p.evaluate(f)) return; await sleep(200); } assert.fail(what + ' ' + JSON.stringify(errs.slice(-3))); };
await A.evaluate(() => { const o = Cloud.others.get('B'), h = dbg.hero; h.tx = h.path = null; h.x = o.x - 20; h.y = o.y; }); await sleep(600); const stood = await A.evaluate(() => [dbg.hero.x, dbg.hero.y, dbg.S().stone]);
await A.keyboard.press('f'); await is('the challenge arrives', B, () => { const b = [...document.querySelectorAll('#cult button')].find(b => b.textContent === 'Nhận'); if (b) b.click(); return b; });
for (const p of [A, B]) await is('up on the arena, the other there', p, () => dbg.fid() === 'vd_pvp' && dbg.pvp() && dbg.pvp().met); for (const p of [A, B]) await is('begun', p, () => dbg.pvp().live);
await A.evaluate(() => { dbg.hero.x = 100; }); await sleep(300); assert.ok(await A.evaluate(() => dbg.hero.x > 480), 'the edge holds'); if (OUT) await Promise.all([[A, 'A'], [B, 'B']].map(([p, w]) => p.screenshot({ path: `${OUT}/duel-${w}.png` })));
await B.evaluate(() => { dbg.hero.hp = 1; }); for (let i = 0; i < 40 && await B.evaluate(() => !!dbg.pvp()); i++) { await A.evaluate(() => { const o = Cloud.others.get('B'), h = dbg.hero; if (o) { h.x = o.x - 30; h.y = o.y; } Object.assign(h, { mp: 1e6, cast: 0, atk: 0 }); document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); }); await sleep(400); }
for (const p of [A, B]) await is('down again', p, () => !dbg.pvp() && dbg.fid() === null); const now = await A.evaluate(() => [dbg.hero.x, dbg.hero.y, dbg.S().stone]); assert.deepEqual(now.slice(0, 2), stood.slice(0, 2)); assert.ok(now[2] > stood[2], 'the winner is paid'); await is('seen again', A, () => Cloud.others.has('B'));

// one beast for both on an ordinary ground: A's blow is seen on B's side, A alone gets the kill, it comes back for both
for (const p of [A, B]) await p.evaluate(() => { dbg.enter('soi'); const h = dbg.hero; h.x = 1000; h.y = 520; });
const wolf = await A.evaluate(() => { const L = dbg.W().mon.map((w, i) => [i, w]).filter(([, w]) => !w.boss && w.sid != null && Math.hypot(w.x - 1000, w.y - 520) < 600); return L.length ? L[0][0] : -1; }); assert.ok(wolf >= 0, 'a wolf near');
const beast = p => p.evaluate(i => { const w = dbg.W().mon[i]; return { hp: w.hp, dead: w.dead, tv: dbg.S().tv }; }, wolf);
const tv0 = await B.evaluate(() => dbg.S().tv), mid = await A.evaluate(i => { const w = dbg.W().mon[i], h = dbg.hero; h.x = w.x - 40; h.y = w.y; Object.assign(h, { cast: 0, atk: 0 }); dbg.mobHit(w, w.max * .4); return w.max; }, wolf);
for (let i = 0; i < 20 && (await beast(B)).hp > .7; i++) await sleep(150); assert.ok(Math.abs((await beast(B)).hp - .6) < .02, 'B sees the wound: ' + JSON.stringify(await beast(B)));
await A.evaluate(i => { const w = dbg.W().mon[i]; dbg.mobHit(w, w.max); }, wolf);
for (let i = 0; i < 20 && !(await beast(B)).dead; i++) await sleep(150); const [a1, b1] = [await beast(A), await beast(B)]; assert.ok(a1.dead && b1.dead, 'down for both');
assert.equal(b1.tv, tv0, 'B, not in A\'s party, gets nothing'); assert.equal((await db('GET', `mob/soi/${wolf}`).then(r => r.json())).k, 'A');
await db('PATCH', `mob/soi/${wolf}`, JSON.stringify({ dead: Date.now() - 40000 })); for (let i = 0; i < 20 && (await beast(B)).dead; i++) await sleep(150); assert.ok(!(await beast(B)).dead, 'back for B');

// someone else's data must not break the game
await db('PUT', 'pres/soi/evil', JSON.stringify({ x: 740, y: 640, n: '<b>x', l: { g: 'nam', hs: 0, hc: 0, robe: 1 }, r: 2, s: 0, w: 'constructor', he: 'toString', a: 1, at: 0, c: [1, 'x', 1, 2] })); await sleep(300);
let a = 1; for (const c of [[2, 'toString', 750, 640], [3, 'bt33', null, 'a'], [4, 'chau:<x>', 750, 640], 'zz', [6, 'he', 750, 640], [7, 'bt33', 750, 640, 1e99, 3]]) { await db('PATCH', 'pres/soi/evil', JSON.stringify({ c, a: ++a, at: [1, 2, 99] })); await sleep(150); }
await sleep(500); assert.deepEqual(await B.evaluate(() => { const o = Cloud.others.get('evil'); return [o.wep, o.he, o.bad]; }), [null, null, 0]);
// before the new rules are pasted, beasts are each player's own again and still die
assert.deepEqual(errs, []);
await db('PUT', '.settings/rules', JSON.stringify({ rules: { pres: { $m: { '.read': 'auth != null', $u: { '.write': 'auth != null && auth.uid == $u' } } } } }));
await B.evaluate(() => { dbg.enter('heo'); }); await sleep(1500); const solo = await B.evaluate(() => { const w = dbg.W().mon.find(w => !w.boss); dbg.mobHit(w, w.max * 2); return [w.dead > 0, w.sid != null]; }); await sleep(800);
assert.ok((await B.evaluate(() => dbg.W().mon.filter(w => !w.boss && w.dead).length)) >= 1, 'a beast still dies without the rules: ' + solo);
assert.ok(errs.every(e => /permission_denied/.test(e)), errs.join('\n')); await browser.close(); console.log('two players see each other');
