// Tries the ways to cheat against coop.rules.json on the database emulator; every line must hold.
//   java -jar firebase-database-emulator.jar --port 9000 &   then   node firebase/test.mjs
import fs from 'node:fs'; import assert from 'node:assert/strict';
const B = 'http://127.0.0.1:9000', NS = 'rules' + Date.now(), TS = { '.sv': 'timestamp' }, sleep = ms => new Promise(r => setTimeout(r, ms));
const jwt = u => [{ alg: 'none' }, { sub: u, user_id: u, uid: u, iat: 0, exp: 9e9 }].map(o => Buffer.from(JSON.stringify(o)).toString('base64url')).join('.') + '.';
const req = (u, method, path, body, q = '') => fetch(`${B}/${path}.json?ns=${NS}${u === 'owner' ? '' : '&auth=' + jwt(u)}${q}`, { method, headers: u === 'owner' ? { Authorization: 'Bearer owner' } : {}, body: body === undefined ? undefined : JSON.stringify(body) });
const ok = async (n, r) => { r = await r; assert.ok(r.ok, n + ': ' + r.status + ' ' + await r.text()); }, no = async (n, r) => { r = await r; assert.equal(r.status, 401, n + ' got through'); };
const get = async p => (await req('owner', 'GET', p)).json(), root = b => ['PATCH', '', b], as = (u, [m, p, b]) => req(u, m, p, b);
{ const r = await req('owner', 'PUT', '.settings/rules', JSON.parse(fs.readFileSync(new URL('coop.rules.json', import.meta.url)))); assert.ok(r.ok, await r.text()); }
const H = 'hunt/co_ket/t0', hit = (u, hp, x) => req(u, 'PUT', H, { hp, h: { [u]: TS }, ...x }), kill = u => hit(u, 0, { dead: TS, k: u, kn: 'A' });

// the hunt
await no('one blow kills', kill('A')); await no('too big a blow', hit('A', 900)); await no('a hit in another name', req('A', 'PUT', H, { hp: 990, h: { B: TS } }));
await no('unknown beast', req('A', 'PUT', 'hunt/co_ket/zz', { hp: 990, h: { A: TS } })); await no('king takes less', req('A', 'PUT', 'hunt/co_ket/v', { hp: 980, h: { A: TS } }));
await ok('a fair blow', hit('A', 950)); await no('too fast', hit('A', 900)); await no('healing it', hit('B', 1000));
await no('holding another back', req('B', 'PUT', H, { hp: 940, h: { A: 9e15, B: TS } })); await ok('a second player', hit('B', 900));
await req('owner', 'PATCH', H, { hp: 40, h: null }); await no('dead without a time', hit('A', 0, { k: 'A' })); await no('a chosen time', hit('A', 0, { k: 'A', dead: Date.now() + 5e4 }));
await no('naming another killer', hit('A', 0, { k: 'B', dead: TS })); await ok('the last blow', kill('A')); await no('hitting the dead', hit('B', 990));

// the drop
const s = (await get(H)).dead, claim = (u, id, o = {}) => as(u, root({ [`gear/${id}`]: { o: u, g: 'co_ket', m: 't0', s, ...o }, 'loot/co_ket/t0': { id, s } }));
await no('not the killer', claim('B', 'i1')); await no('a better seed', claim('A', 'i1', { s: s + 1 })); await no('no claim ticket', req('A', 'PUT', 'gear/i1', { o: 'A', g: 'co_ket', m: 't0', s }));
await no('a king drop from an elite', claim('A', 'i1', { m: 'v' })); await no('straight to a friend', claim('A', 'i1', { o: 'B' }));
await ok('the killer', claim('A', 'i1')); await no('twice', claim('A', 'i2')); await no('back after death', hit('B', 990));
await req('owner', 'PATCH', H, { dead: s - 2e5 }); await ok('risen again', hit('B', 990));
await no('others\' lists', req('B', 'GET', 'gear', undefined, '&orderBy="o"&equalTo="A"'));
await ok('own list', req('A', 'GET', 'gear', undefined, '&orderBy="o"&equalTo="A"'));

// trades: A gives a1, B gives b1
await req('owner', 'PATCH', 'gear', { a1: { o: 'A', g: 'co_ket', m: 'v', s: 1 }, a2: { o: 'A', g: 'co_ket', m: 'v', s: 2 }, b1: { o: 'B', g: 'co_ket', m: 't1', s: 3 } });
const open = async t => { await ok('ask', req('A', 'PUT', 'trade/' + t, { a: 'A', b: 'B', an: 'A', bn: 'B', st: 'ask' })); await no('A answers for B', req('A', 'PUT', `trade/${t}/st`, 'open')); await ok('B accepts', req('B', 'PUT', `trade/${t}/st`, 'open')); };
const put = (u, t, side, id) => as(u, root({ [`gear/${id}/lk`]: t, [`trade/${t}/${side}/${id}`]: true })), move = (u, id, o) => as(u, root({ [`gear/${id}/o`]: o, [`gear/${id}/lk`]: null }));
await no('just taking it', req('B', 'PUT', 'gear/a1/o', 'B')); await no('just giving it', req('A', 'PUT', 'gear/a1/o', 'B'));
await open('t1'); await no('offering what is not yours', put('A', 't1', 'ao', 'b1')); await no('listing without the lock', req('A', 'PUT', 'trade/t1/ao/a1', true));
await ok('A offers', put('A', 't1', 'ao', 'a1')); await ok('B offers', put('B', 't1', 'bo', 'b1')); await no('taking it back', req('A', 'DELETE', 'trade/t1/ao/a1')); await no('unlocking', req('A', 'DELETE', 'gear/a1/lk')); await no('using it up', req('A', 'DELETE', 'gear/a1'));
// things from the save, moved on trust: only a side's own list, only growing, only before a yes
const bag = (u, t, side, k, n) => req(u, 'PUT', `trade/${t}/${side}/${k}`, n);
await ok('A gives 3 pills', bag('A', 't1', 'ab', 'i_hoixuan', 3)); await ok('then 5', bag('A', 't1', 'ab', 'i_hoixuan', 5)); await no('then fewer', bag('A', 't1', 'ab', 'i_hoixuan', 2));
await no('B writes A\'s list', bag('B', 't1', 'ab', 'bac', 9)); await no('nothing', bag('B', 't1', 'bb', 'bac', 0)); await no('not a number', bag('B', 't1', 'bb', 'bac', 'x')); await ok('B gives silver', bag('B', 't1', 'bb', 'bac', 100));
await no('taking it out', req('A', 'DELETE', 'trade/t1/ab/i_hoixuan')); await no('a list at the asking', req('A', 'PUT', 'trade/tq', { a: 'A', b: 'B', an: 'A', bn: 'B', st: 'ask', ab: { bac: 1 } }));
await open('t2'); await no('in two trades', put('A', 't2', 'ao', 'a1'));
await no('before both agree', move('B', 'a1', 'B')); await ok('A agrees', req('A', 'PUT', 'trade/t1/oa', true)); await no('A agrees for B', req('A', 'PUT', 'trade/t1/ob', true));
await no('B alone', move('B', 'a1', 'B')); await no('changing after a yes', put('A', 't1', 'ao', 'a2')); await no('more after a yes', bag('B', 't1', 'bb', 'bac', 200));
await no('agree and call off at once', as('B', root({ 'trade/t1/ob': true, 'trade/t1/st': 'no' })));
await ok('B agrees', req('B', 'PUT', 'trade/t1/ob', true)); await no('calling off a done deal', req('A', 'PUT', 'trade/t1/st', 'no')); await no('using it after the deal', req('A', 'DELETE', 'gear/a1'));
await no('to someone else', move('A', 'a1', 'C')); await no('an outsider', move('C', 'a1', 'B')); await ok('a1 to B', move('A', 'a1', 'B')); await no('and back', move('A', 'a1', 'A')); await ok('b1 to A', move('A', 'b1', 'A'));
await ok('A offers a2', put('A', 't2', 'ao', 'a2')); await ok('called off', req('B', 'PUT', 'trade/t2/st', 'no')); await no('reopened', req('B', 'PUT', 'trade/t2/st', 'open')); await no('agreeing to a dead one', req('A', 'PUT', 'trade/t2/oa', true));
await open('t3'); await ok('a2 is free again', put('A', 't3', 'ao', 'a2')); assert.equal((await get('gear/a1')).o, 'B'); assert.equal((await get('gear/b1')).o, 'A'); await ok('using up', req('A', 'DELETE', 'gear/b1')); await no('another\'s thing', req('A', 'DELETE', 'gear/a1'));

// where a beast stands, parties, letters
const at = u => req(u, 'PUT', 'mv/co_ket/t0', { u, x: 1, y: 2, t: TS }); await ok('A leads it', at('A')); await no('B while A leads', at('B')); await ok('A again', at('A')); await sleep(2600); await ok('B once A is gone', at('B'));
const m = (u, w = u) => req(u, 'PUT', 'pt/p1/m/' + w, { n: 'x' }); await ok('a new party', m('A')); await no('uninvited', m('B')); await no('inviting oneself', req('B', 'PUT', 'pt/p1/i/B', true)); await no('looking in', req('B', 'GET', 'pt/p1'));
await ok('invited', req('A', 'PUT', 'pt/p1/i/B', true)); await ok('joins', m('B')); await no('for another', m('A', 'B')); await ok('leaves', req('B', 'DELETE', 'pt/p1/m/B'));
const mail = (u, to, f = u) => req(u, 'PUT', 'mail/' + to, { k: 'p', id: 'p1', f, n: 'x', t: TS }); await no('a false sender', mail('A', 'B', 'C')); await ok('a letter', mail('A', 'B')); await no('flooding', mail('C', 'B')); await no('reading another\'s', req('A', 'GET', 'mail/B')); await ok('thrown away', req('B', 'DELETE', 'mail/B'));
// every other map's beasts
const M = 'mob/soi/3', mh = (u, hp, x) => req(u, 'PUT', M, { hp, h: { [u]: TS }, ...x }), mkill = u => mh(u, 0, { dead: TS, k: u, kn: 'A' });
await no('a shared ground by the back door', req('A', 'PUT', 'mob/co_ket/3', { hp: 500, h: { A: TS } })); await no('not a beast', req('A', 'PUT', 'mob/soi/x', { hp: 500, h: { A: TS } }));
await ok('a blow', mh('A', 400)); await no('healing it', mh('B', 900)); await no('another\'s name', req('A', 'PUT', M, { hp: 300, h: { B: TS } })); await ok('B joins', mh('B', 300));
await no('dead without the server\'s time', mh('A', 0, { k: 'A', dead: Date.now() })); await no('naming another', mh('A', 0, { dead: TS, k: 'B' })); await ok('the last blow', mkill('A'));
await no('hitting the dead', mh('B', 900)); await req('owner', 'PATCH', M, { dead: Date.now() - 16000 }); await ok('back after its time', mh('B', 900));
const mp = u => req(u, 'PUT', 'mobp/soi/3', { u, x: 1, y: 2, t: TS }); await ok('A leads it', mp('A')); await no('B while A leads', mp('B'));
console.log('rules hold');
