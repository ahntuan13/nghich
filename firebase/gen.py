# Writes coop.rules.json: the Realtime Database rules for the shared hunt, parties and trades (src/coop.js).
# The expressions share pieces, so they are put together here rather than typed out by hand. Run: python3 firebase/gen.py
import json, pathlib
def both(*a): return ' && '.join(f'({x})' for x in a)
def free(lk): return f"!{lk}.exists() || root.child('trade/' + {lk}.val() + '/st').val() === 'no'"
def same(*ks): return ' && '.join(f"newData.child('{k}').val() === data.child('{k}').val()" for k in ks)

CAP, RS, GAP = "($m === 'v' ? 10 : 60)", "($m === 'v' ? 600000 : 120000)", 400  # keep in step with HUNT in src/coop.js
OK_G, OK_M = "$g.matches(/^co_(truc|ket|anh)$/)", "$m.matches(/^(v|t[0-4])$/)"
me_h, hunt = "child('h').child(auth.uid)", "root.child('hunt/' + {0} + '/' + {1})"

hit = both('auth != null', OK_G, OK_M, "newData.child('hp').isNumber()", "newData.child('hp').val() >= 0",
  f"newData.{me_h}.val() === now", f"!data.{me_h}.exists() || data.{me_h}.val() + {GAP} <= now",
  # a fallen beast is whole again once its time is up; until then nobody can touch it
  f"data.child('dead').exists() ? (data.child('dead').val() + {RS} < now && newData.child('hp').val() < 1000 && newData.child('hp').val() >= 1000 - {CAP})"
  f" : (data.exists() ? (newData.child('hp').val() < data.child('hp').val() && newData.child('hp').val() >= data.child('hp').val() - {CAP})"
  f" : (newData.child('hp').val() < 1000 && newData.child('hp').val() >= 1000 - {CAP}))",
  "newData.child('hp').val() === 0 ? (newData.child('dead').val() === now && newData.child('k').val() === auth.uid) : (!newData.child('dead').exists() && !newData.child('k').exists())")

old = hunt.format("newData.child('g').val()", "newData.child('m').val()")
born = both('!data.exists()', "newData.child('o').val() === auth.uid", "!newData.child('lk').exists()", "newData.child('g').isString() && newData.child('m').isString()",
  f"{old}.child('k').val() === auth.uid", f"{old}.child('dead').val() === newData.child('s').val()",
  "root.child('loot/' + newData.child('g').val() + '/' + newData.child('m').val() + '/s').val() !== newData.child('s').val()",
  "newData.parent().parent().child('loot/' + newData.child('g').val() + '/' + newData.child('m').val() + '/id').val() === $id")
nt, ot = "newData.parent().parent().child('trade/' + newData.child('lk').val())", "root.child('trade/' + data.child('lk').val())"
lock = both('data.exists()', "data.child('o').val() === auth.uid", same('o', 'g', 'm', 's'), "newData.child('lk').isString()", free("data.child('lk')"),
  f"{nt}.child('st').val() === 'open'", f"{nt}.child('a').val() === auth.uid || {nt}.child('b').val() === auth.uid", f"!{nt}.child('oa').exists() && !{nt}.child('ob').exists()")
move = both("data.child('lk').exists()", "!newData.child('lk').exists()", same('g', 'm', 's'), f"{ot}.child('st').val() === 'open'",
  f"{ot}.child('oa').val() === true && {ot}.child('ob').val() === true", f"{ot}.child('a').val() === auth.uid || {ot}.child('b').val() === auth.uid",
  f"newData.child('o').val() === (data.child('o').val() === {ot}.child('a').val() ? {ot}.child('b').val() : {ot}.child('a').val())")
gone = both('data.exists()', '!newData.exists()', "data.child('o').val() === auth.uid", free("data.child('lk')"))

T, N = 'data.parent()', 'newData.parent()'
def offer(s): # what one side puts in: only that side, only its own things, only before either has agreed; never taken out again
  U, V = 'data.parent().parent()', 'newData.parent().parent()'
  g = "newData.parent().parent().parent().parent().child('gear/' + $id)"
  return both('auth != null', f"{U}.child('{s}').val() === auth.uid", 'newData.val() === true', f"{V}.child('st').val() === 'open'",
    f"!{V}.child('oa').exists() && !{V}.child('ob').exists()", f"{g}.child('lk').val() === $t", f"{g}.child('o').val() === auth.uid")
def bag(s): # what one side puts in from its own save (Ahn 1/1/2027: every kind of thing): a count that only grows, before either has agreed
  U, V = 'data.parent().parent()', 'newData.parent().parent()'
  return both('auth != null', f"{U}.child('{s}').val() === auth.uid", '$k.length <= 40', 'newData.isNumber() && newData.val() >= 1 && newData.val() <= 1000000000',
    '!data.exists() || newData.val() > data.val()', f"{V}.child('st').val() === 'open'", f"!{V}.child('oa').exists() && !{V}.child('ob').exists()")
def agree(s): return both('auth != null', f"{T}.child('{s}').val() === auth.uid", 'newData.val() === true', f"{T}.child('st').val() === 'open'", f"{N}.child('st').val() === 'open'")
side = f"({T}.child('a').val() === auth.uid || {T}.child('b').val() === auth.uid)"

# every other map's beasts (coop.js, mob and mobp): the same blow, but no cap on it, since a common beast falls to two or three; down at least 15 s
MAP, ONE = "$m.matches(/^[a-z0-9_]{2,24}$/) && !$m.matches(/^co_/)", "$i.matches(/^[0-9]{1,3}$/)"
mob = both('auth != null', MAP, ONE, "newData.child('hp').isNumber()", "newData.child('hp').val() >= 0",
  f"newData.{me_h}.val() === now", f"!data.{me_h}.exists() || data.{me_h}.val() + {GAP} <= now",
  "data.child('dead').exists() ? (data.child('dead').val() + 15000 < now && newData.child('hp').val() < 1000) : (data.exists() ? newData.child('hp').val() < data.child('hp').val() : newData.child('hp').val() < 1000)",
  "newData.child('hp').val() === 0 ? (newData.child('dead').val() === now && newData.child('k').val() === auth.uid) : (!newData.child('dead').exists() && !newData.child('k').exists())")

R = {
  'hunt': {'$g': {'.read': 'auth != null', '$m': {'.write': hit,
    'hp': {'.validate': True}, 'dead': {'.validate': True}, 'k': {'.validate': True},
    'kn': {'.validate': 'newData.isString() && newData.val().length <= 16'}, 'p': {'.validate': 'newData.isString() && newData.val().length <= 40'},
    'h': {'$u': {'.validate': 'newData.val() === data.val() || ($u === auth.uid && newData.val() === now)'}}, '$x': {'.validate': False}}}},
  'loot': {'$g': {'$m': {'.write': both('auth != null', "newData.child('id').isString()", f"{hunt.format('$g', '$m')}.child('k').val() === auth.uid",
    f"newData.child('s').val() === {hunt.format('$g', '$m')}.child('dead').val()", "data.child('s').val() !== newData.child('s').val()",
    "newData.parent().parent().parent().child('gear/' + newData.child('id').val() + '/s').val() === newData.child('s').val()")}}},
  'gear': {'.read': "auth != null && query.orderByChild === 'o' && query.equalTo === auth.uid", '.indexOn': ['o'],
    '$id': {'.read': 'auth != null', '.write': f'auth != null && (({born}) || ({lock}) || ({move}) || ({gone}))',
      'o': {'.validate': True}, 'g': {'.validate': True}, 'm': {'.validate': True}, 's': {'.validate': True}, 'lk': {'.validate': 'newData.val().length <= 40'}, '$x': {'.validate': False}}},
  'trade': {'$t': {'.read': "auth != null && (!data.exists() || data.child('a').val() === auth.uid || data.child('b').val() === auth.uid)",
    '.write': both('auth != null', '!data.exists()', "newData.child('a').val() === auth.uid", "newData.child('b').isString() && newData.child('b').val() !== auth.uid", "newData.child('st').val() === 'ask'",
      "!newData.child('oa').exists() && !newData.child('ob').exists() && !newData.child('ao').exists() && !newData.child('bo').exists() && !newData.child('ab').exists() && !newData.child('bb').exists()"),
    'an': {'.validate': 'newData.isString() && newData.val().length <= 16'}, 'bn': {'.validate': 'newData.isString() && newData.val().length <= 16'},
    'st': {'.write': both('auth != null', side, f"(data.val() === 'ask' && newData.val() === 'open' && {T}.child('b').val() === auth.uid) || (newData.val() === 'no' && !({N}.child('oa').val() === true && {N}.child('ob').val() === true))")},
    'oa': {'.write': agree('a')}, 'ob': {'.write': agree('b')}, 'ao': {'$id': {'.write': offer('a')}}, 'bo': {'$id': {'.write': offer('b')}}, 'ab': {'$k': {'.write': bag('a')}}, 'bb': {'$k': {'.write': bag('b')}}}},
  'mv': {'$g': {'.read': 'auth != null', '$m': {'.write': both('auth != null', OK_G, OK_M, "newData.child('u').val() === auth.uid", "newData.child('t').val() === now",
    "newData.child('x').isNumber() && newData.child('y').isNumber()", "!data.exists() || data.child('u').val() === auth.uid || data.child('t').val() + 2500 < now")}}},
  'mob': {'$m': {'.read': 'auth != null', '$i': {'.write': mob,
    'hp': {'.validate': True}, 'dead': {'.validate': True}, 'k': {'.validate': True},
    'kn': {'.validate': 'newData.isString() && newData.val().length <= 16'}, 'p': {'.validate': 'newData.isString() && newData.val().length <= 40'},
    'h': {'$u': {'.validate': 'newData.val() === data.val() || ($u === auth.uid && newData.val() === now)'}}, '$x': {'.validate': False}}}},
  'mobp': {'$m': {'.read': 'auth != null', '$i': {'.write': both('auth != null', MAP, ONE, "newData.child('u').val() === auth.uid", "newData.child('t').val() === now",
    "newData.child('x').isNumber() && newData.child('y').isNumber()", "!data.exists() || data.child('u').val() === auth.uid || data.child('t').val() + 2500 < now"),
    'u': {'.validate': True}, 't': {'.validate': True}, 'x': {'.validate': True}, 'y': {'.validate': True}, '$x': {'.validate': False}}}},
  'pt': {'$p': {'.read': "auth != null && (data.child('m/' + auth.uid).exists() || data.child('i/' + auth.uid).exists())",
    'm': {'$u': {'.write': both('auth != null', '$u === auth.uid', "!newData.exists() || data.exists() || !data.parent().exists() || data.parent().parent().child('i/' + auth.uid).exists()"),
      '.validate': "newData.child('n').isString() && newData.child('n').val().length <= 16"}},
    'i': {'$u': {'.write': "auth != null && data.parent().parent().child('m/' + auth.uid).exists() && newData.val() === true"}}}},
  'mail': {'$u': {'.read': 'auth != null && auth.uid === $u', '.write': "auth != null && ((auth.uid === $u && !newData.exists()) || "
    + both("newData.child('f').val() === auth.uid", "newData.child('t').val() === now", "newData.child('k').isString() && newData.child('id').isString() && newData.child('id').val().length <= 40",
      "newData.child('n').isString() && newData.child('n').val().length <= 16", "!data.exists() || data.child('t').val() + 30000 < now") + ')'}},
}
# what went wrong on a player's machine (index.html, report): written once each, read only in the Firebase console
STR = lambda n: f'newData.isString() && newData.val().length <= {n}'
R['loi'] = {'$u': {'$id': {'.write': "auth != null && auth.uid === $u && !data.exists()", '.validate': "newData.child('t').val() === now && newData.child('k').isString()",
  'k': {'.validate': STR(20)}, 'm': {'.validate': STR(300)}, 'gpu': {'.validate': STR(120)}, 'b': {'.validate': STR(20)}, 'ua': {'.validate': STR(200)}, 'map': {'.validate': STR(30)},
  't': {'.validate': True}, '$x': {'.validate': False}}}}
pathlib.Path(__file__).with_name('coop.rules.json').write_text(json.dumps({'rules': R}, indent=2) + '\n')
