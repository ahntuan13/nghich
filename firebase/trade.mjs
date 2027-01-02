// Two players trade what their saves hold (and call one off), in two browsers against the emulator. Set up as two-players.mjs says, then
//   node firebase/trade.mjs <the unpacked firebase package> <full rules file> [page]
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
const save = (name, o) => ({ v: 3, name, gender: 'nam', look: { g: 'nam', hs: 0, hc: 0, robe: 1 }, r: 2, s: 2, tv: 0, stone: 10, items: { chau_moc: 1, chau_kim: 1, hoixuan: 5 }, bac: 500, q: 0, qc: 0, qtake: false, open: {}, kills: {}, tut: 9, seen: Date.now(), hp: 400, phong: 3, fly: 1, intro: 1, gv: 2, rk: 2, thuhoi: {}, ...o });
const [A, B] = await Promise.all([join('A', save('Anh Ba', { x: 690, y: 650, sect: 'hangnhac', hes: ['kim'], weps: ['thanhcuong'], weapon: 'thanhcuong', bt: { bt33: 1, bt5: 1 }, btold: ['bt33', 'bt5'], bton: ['bt33', 'bt5'] })), join('B', save('Chi Tu', { x: 760, y: 640, sect: 'thiam', hes: ['hoa'], weps: ['phienluc'], weapon: 'phienluc', bt: {}, btold: [], bton: [] }))]);
const seen = () => B.evaluate(() => { const o = Cloud.others.get('A'); return o ? { x: o.x, wep: o.wep, he: o.he, bad: o.bad, c: o.c, k: o.d.c && o.d.c[1], a: o.a, pose: o.pose } : null; });

const is = async (what, p, f, a) => { for (let i = 0; i < 60; i++) { if (await p.evaluate(f, a)) return; await sleep(250); } assert.fail(what + ' ' + JSON.stringify(errs.slice(-3))); };
const click = (p, sel, txt, row) => p.evaluate(([sel, txt, row]) => { const L = [...document.querySelectorAll(sel + ' button')].filter(b => b.textContent === txt && (!row || b.parentElement.textContent.includes(row))); if (!L.length) return false; L[0].click(); return true; }, [sel, txt, row]);
const st = p => p.evaluate(() => { const s = dbg.S(); return { hx: s.items.hoixuan | 0, moc: s.items.chau_moc | 0, bac: s.bac | 0, esc: Object.keys(s.esc || {}).length }; });
async function begin() {
  await is('A sees B', A, () => Coop.me && Cloud.others.size > 0); await is('B signed', B, () => !!Coop.me);
  await A.evaluate(() => Coop.tradeOpen()); await is('B listed', A, () => [...document.querySelectorAll('#cult button')].some(b => b.textContent === 'Giao dịch'));
  await click(A, '#cult', 'Giao dịch'); await is('asked', B, () => !document.getElementById('coAsk').hidden); await click(B, '#coAsk', 'Nhận');
  for (const p of [A, B]) await is('open', p, () => [...document.querySelectorAll('#coTrade h4')].some(h => h.textContent === 'Túi đồ của bạn'));
}
await begin();
await is('A gives all pills', A, () => { const b = [...document.querySelectorAll('#coTrade button')].find(b => b.textContent === 'Đưa hết' && b.parentElement.textContent.includes('Hồi Xuân')); if (b) b.click(); return !!b; });
await is('A gives 100 silver', A, () => { const li = [...document.querySelectorAll('#coTrade li')].find(l => l.textContent.startsWith('bạc')); if (!li) return false; li.querySelector('input').value = 100; [...li.querySelectorAll('button')].find(b => b.textContent === 'Đưa').click(); return true; });
await is('B gives an orb', B, () => { const b = [...document.querySelectorAll('#coTrade button')].find(b => b.textContent === 'Đưa vào' && b.parentElement.textContent.includes('Mộc')); if (b) b.click(); return !!b; });
let a = await st(A); assert.equal(a.hx, 0, 'pills left A at once'); assert.equal(a.bac, 400);
await is('B sees A\'s list', B, () => document.getElementById('coTrade').textContent.includes('bạc × 100'));
await sleep(800); assert.ok(await click(A, '#coTrade', 'Đồng ý'), 'A agree'); await sleep(800); assert.ok(await click(B, '#coTrade', 'Đồng ý'), 'B agree');
await is('A done', A, () => document.getElementById('coTrade').hidden); await is('B done', B, () => document.getElementById('coTrade').hidden); await sleep(600);
a = await st(A); let b = await st(B); console.log('after deal', a, b);
assert.deepEqual([a.hx, a.moc, a.bac, a.esc], [0, 2, 400, 0]); assert.deepEqual([b.hx, b.moc, b.bac, b.esc], [10, 0, 600, 0]);
// called off: what went in comes back
await begin();
await is('B gives 50 silver', B, () => { const li = [...document.querySelectorAll('#coTrade li')].find(l => l.textContent.startsWith('bạc')); if (!li) return false; li.querySelector('input').value = 50; [...li.querySelectorAll('button')].find(b => b.textContent === 'Đưa').click(); return true; });
await sleep(600); assert.equal((await st(B)).bac, 550); assert.ok(await click(A, '#coTrade', 'Hủy'), 'A cancels');
await is('B refunded', B, () => dbg.S().bac === 600 && !Object.keys(dbg.S().esc || {}).length);
// the party panel has no trading now
await A.evaluate(() => Coop.open()); assert.ok(!(await A.evaluate(() => [...document.querySelectorAll('#cult button')].some(b => b.textContent === 'Giao dịch'))), 'no trade in the party panel');
console.log('trade ok', errs.slice(0, 5)); await browser.close();
