// Cloud saves: Google sign-in (Firebase Auth) + one Firestore doc per account, saves/{uid} = { s0, s1, s2: { d: save JSON, t: seen } }.
// The game always saves on this machine first; the cloud gets a copy every 15 min if something changed, when the tab is hidden or closed,
// when switching accounts, and after big events. It is read once at sign-in; the newer copy of each slot wins.
// Firebase web config: public by design, the Firestore rules (saves/{uid} only for that uid) are what protect the data. null = no Google button
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDBKiivU--3u3I_dA3skpsYLteMYlTZMK8",
  authDomain: "nghich-6b5eb.firebaseapp.com",
  projectId: "nghich-6b5eb",
  storageBucket: "nghich-6b5eb.firebasestorage.app",
  messagingSenderId: "766316803966",
  appId: "1:766316803966:web:9b900a1f3d72c432f9252f",
  databaseURL: "https://nghich-6b5eb-default-rtdb.asia-southeast1.firebasedatabase.app"
};
const Cloud = (() => {
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/', EVERY = 15 * 60e3;
  let fb = null, user = null, sent = {}, busy = null;
  const body = s => s && s.replace(/"seen":\d+,?/, ''); // a save changes its time every 5 s even when nothing else did
  async function load() {
    if (fb) return fb;
    const [a, u, f] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(SDK + 'firebase-' + n + '.js')));
    const app = a.initializeApp(FIREBASE_CONFIG);
    return fb = { app, u, f, auth: u.getAuth(app), db: f.getFirestore(app) };
  }
  const ref = () => fb.f.doc(fb.db, 'saves', user.uid);
  const acctOf = u => 'g-' + u.uid;
  // read the account's doc once and keep the newer copy of each slot on this machine
  async function pull() {
    const snap = await fb.f.getDoc(ref()), c = snap.exists() ? snap.data() : {};
    for (let i = 0; i < SLOTS; i++) {
      const k = slotKey(acctOf(user), i), mine = localStorage.getItem(k), cs = c['s' + i];
      const mt = mine ? (JSON.parse(mine).seen || 0) : -1;
      if (cs && cs.t > mt) { localStorage.setItem(k, cs.d); sent[i] = body(cs.d); }
      else if (cs && body(cs.d) === body(mine)) sent[i] = body(mine);
    }
  }
  // one write for every slot whose content changed since the last push
  async function push() {
    if (!user) return;
    if (busy) return busy;
    const up = {};
    for (let i = 0; i < SLOTS; i++) {
      const s = localStorage.getItem(slotKey(acctOf(user), i));
      if (s && body(s) !== sent[i]) up['s' + i] = { d: s, t: JSON.parse(s).seen || Date.now() };
    }
    if (!Object.keys(up).length) return;
    busy = fb.f.setDoc(ref(), up, { merge: true })
      .then(() => { for (const k in up) sent[k.slice(1)] = body(up[k].d); })
      .catch(e => console.warn('cloud push', e))
      .finally(() => busy = null);
    return busy;
  }
  // ---- seeing each other: Realtime Database pres/{map}/{uid}; only signed-in players, only the map you are in, gone when the tab closes
  let rt = null, here = null, meRef = null, sentMe = {}, lastT = 0, offs = [], gen = 0;
  const others = new Map(); // uid -> { d: their latest data, x, y: where they are drawn }
  async function rtLoad() { if (!rt) { await load(); const d = await import(SDK + 'firebase-database.js'); rt = { d, db: d.getDatabase(fb.app) }; } return rt; }
  const put = snap => { // someone else's data is untrusted: only finite positions get in, the game checks the rest as it draws
    if (snap.key === (user && user.uid)) return; const v = snap.val();
    if (!v || !Number.isFinite(v.x) || !Number.isFinite(v.y)) return others.delete(snap.key);
    const o = others.get(snap.key) || { x: v.x, y: v.y }; o.d = v; if (Math.hypot(o.x - v.x, o.y - v.y) > 300) { o.x = v.x; o.y = v.y; } others.set(snap.key, o);
  };
  async function room(map, me) {
    const g = ++gen; here = map; sentMe = {};
    offs.forEach(f => f()); offs = []; others.clear();
    if (meRef) { const r = meRef; meRef = null; try { rt.d.onDisconnect(r).cancel(); await rt.d.remove(r); } catch (e) { } }
    if (!map || !user) return;
    try {
      await rtLoad(); if (g !== gen) return;
      const r = rt.d.ref(rt.db, `pres/${map}/${user.uid}`);
      await rt.d.onDisconnect(r).remove(); await rt.d.set(r, me);
      if (g !== gen) { rt.d.remove(r); return; }
      meRef = r; sentMe = { ...me };
      const q = rt.d.ref(rt.db, 'pres/' + map);
      offs = [rt.d.onChildAdded(q, put), rt.d.onChildChanged(q, put), rt.d.onChildRemoved(q, s => others.delete(s.key))];
      let lost = false; offs.push(rt.d.onValue(rt.d.ref(rt.db, '.info/connected'), s => { if (!s.val()) lost = true; else if (lost) here = ''; })); // the line dropped, so the server took us off the map: enter it again
      if (!inboxOff) inbox();
    } catch (e) { console.warn('cloud presence', e); setTimeout(() => { if (g === gen) here = ''; }, 15000); } // try again in a while
  }
  // called every frame by the game: changes room when the map changes, sends only what changed, at most 3 times a second (a skill, me.c, at once)
  function pres(map, me) {
    if (!user || !FIREBASE_CONFIG.databaseURL || document.hidden || !me) map = null;
    if (map !== here) { room(map, me); return; }
    if (!meRef || (performance.now() - lastT < 330 && JSON.stringify(me.c) === JSON.stringify(sentMe.c))) return;
    const up = {}; for (const k in me) if (JSON.stringify(me[k]) !== JSON.stringify(sentMe[k])) up[k] = me[k];
    if (!Object.keys(up).length) return;
    lastT = performance.now(); Object.assign(sentMe, up); rt.d.update(meRef, up).catch(e => console.warn('cloud presence', e));
  }
  // ---- duels between players: pvp/{id}/s = { a, b, an, bn, r, st: ask|go|no|end, t, t0, hp: {uid: 0..1}, win, pay, paid, left }, pvp/{id}/h = hits, inbox/{uid} = an invitation's id
  // each side keeps its own health: a hit is sent with where it landed, and the one hit only takes it if still standing there (moving away is a dodge)
  let duel = null, inboxOff = null, onDuel = () => {};
  const S_ = id => rt.d.ref(rt.db, `pvp/${id}/s`);
  function duelWatch(id) {
    duelDrop(); const offs = [];
    offs.push(rt.d.onValue(S_(id), s => { const v = s.val(); if (!v || !duel || duel.id !== id) return; duel.s = v; onDuel('state', duel); }));
    offs.push(rt.d.onChildAdded(rt.d.ref(rt.db, `pvp/${id}/h`), s => { const h = s.val(); if (h && h.to === user.uid && Number.isFinite(h.d) && Number.isFinite(h.x) && Number.isFinite(h.y)) onDuel('hit', h); }));
    duel = { id, s: null, offs };
  }
  function duelDrop() { if (duel) { duel.offs.forEach(f => f()); duel = null; } }
  function inbox() { // invitations come to inbox/{me}; the one invited reads the duel once and answers
    if (inboxOff) { inboxOff(); inboxOff = null; } if (!user) return;
    inboxOff = rt.d.onValue(rt.d.ref(rt.db, 'inbox/' + user.uid), async s => {
      const id = s.val(); if (typeof id !== 'string' || !/^[-\w]{6,40}$/.test(id)) return; rt.d.set(rt.d.ref(rt.db, 'inbox/' + user.uid), null);
      try { const v = (await rt.d.get(S_(id))).val(); if (v && v.st === 'ask' && v.b === user.uid && !duel) onDuel('ask', { id, s: v }); } catch (e) { }
    });
  }
  setInterval(push, EVERY);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { push(); room(null); } });
  return {
    get on() { return !!FIREBASE_CONFIG; },
    get user() { return user; },
    acctOf,
    // calls back with the signed-in user (or null) once Firebase knows; restores an earlier sign-in by itself
    async watch(cb) {
      if (!FIREBASE_CONFIG) return;
      try { await load(); fb.u.onAuthStateChanged(fb.auth, async u => { user = u; sent = {}; if (u) { try { await pull(); } catch (e) { console.warn('cloud pull', e); } } cb(u); }); }
      catch (e) { console.warn('cloud load', e); }
    },
    async signIn() { await load(); return fb.u.signInWithPopup(fb.auth, new fb.u.GoogleAuthProvider()); },
    async signOut() { await push(); await room(null); await fb.u.signOut(fb.auth); },
    pres, others, rt: rtLoad,
    get duel() { return duel; },
    onDuel(f) { onDuel = f; },
    async invite(uid, me, foe, r) { await rtLoad(); const id = rt.d.push(rt.d.ref(rt.db, 'pvp')).key;
      await rt.d.set(S_(id), { a: user.uid, b: uid, an: me, bn: foe, r, st: 'ask', t: rt.d.serverTimestamp() }); duelWatch(id); await rt.d.set(rt.d.ref(rt.db, 'inbox/' + uid), id); return id; },
    async answer(id, yes) { await rtLoad(); if (yes) { duelWatch(id); rt.d.onDisconnect(rt.d.ref(rt.db, `pvp/${id}/s/left`)).set(user.uid); }
      await rt.d.update(S_(id), { st: yes ? 'go' : 'no', t0: rt.d.serverTimestamp() }); },
    hit(to, d, x, y) { if (duel) rt.d.push(rt.d.ref(rt.db, `pvp/${duel.id}/h`), { to, d: Math.round(d), x: Math.round(x), y: Math.round(y) }); },
    hp(v) { if (duel) rt.d.update(rt.d.ref(rt.db, `pvp/${duel.id}/s/hp`), { [user.uid]: Math.round(v * 1000) / 1000 }); },
    set(o) { if (duel) return rt.d.update(S_(duel.id), o); },
    arm() { if (duel) rt.d.onDisconnect(rt.d.ref(rt.db, `pvp/${duel.id}/s/left`)).set(user.uid); }, // leaving mid-fight is giving up
    drop: duelDrop,
    push,
    async wipe(i) { if (!user) return; delete sent[i]; try { await fb.f.setDoc(ref(), { ['s' + i]: fb.f.deleteField() }, { merge: true }); } catch (e) { console.warn('cloud wipe', e); } },
  };
})();
