# the seven hunt bosses (Ahn 26/12, boss SĂN): strips for xbeasts.js, idle ×3 then move ×3, facing right
import json
from gen_all import strip
import baohao, tuonglieu, humans
S = {'baohao': strip(baohao.build(), 'baohao', step=1.4), 'tuonglieu': strip(tuonglieu.build(), 'tuonglieu', step=1.15)}
for k, fn in humans.BUILD.items(): S[k] = strip([fn(i) for i in range(6)], k, step=1)
print(json.dumps(S))
