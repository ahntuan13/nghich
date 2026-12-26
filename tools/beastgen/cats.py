# the three big cats' colours and marks
import cat3
from cat3 import PX
from wings import wing
CREAM = ['#060406', '#8a7a64', '#b4a68e', '#d8ccb6', '#eee6d6', '#faf6ee', '#ffffff']
TIGER = dict(body=['#060406', '#2a1004', '#4c1c06', '#8e3c0e', '#c86a1a', '#ea9a40', '#fcd08a'], main=['#060406', '#3a1606', '#6e2c0a', '#a84c12', '#d6761e', '#f0a24c', '#fcd290'],
             cream=CREAM, stripe='#160a06', eye='#ffc030', king=1)
BAIHU = dict(body=['#060406', '#2a2e38', '#444a58', '#727a8a', '#a2aab6', '#d0d6de', '#f6f8fa'], main=['#060406', '#3a404e', '#5e6676', '#8c94a4', '#bac0cc', '#e0e4ea', '#fafbfd'],
             cream=['#060406', '#8a909c', '#b0b6c0', '#d2d6de', '#e8ebf0', '#f6f8fa', '#ffffff'], stripe='#101018', eye='#6ad0ff', nose='#5a4a56')
def _w(img, i, far): PY = cat3.PY; return wing(img, i, (PX + 94, PY + 17) if not far else (PX + 89, PY + 15), ['#060406', '#1c0a2a', '#2e1444', '#46206a', '#64308e', '#8448b0', '#a868d0'] if not far else ['#060406', '#14081e', '#220e32', '#341850', '#4a246a', '#5e3082', '#743c9a'], '#d8b0f0' if not far else '#8a64a8', far)
BAO = dict(body=['#060406', '#0e0a14', '#18121f', '#261c32', '#3a2a4c', '#56406e', '#7a5c96'], main=['#060406', '#120c1a', '#1e1628', '#2c2238', '#40304e', '#5a466c', '#7c6290'],
           cream=['#060406', '#1e1628', '#2c2238', '#3a2e48', '#4c3c5e', '#5e4c72', '#72608a'], stripe='#060406', eye='#e060ff', stripes=False, nose='#2a1a30', wings=_w)

def build(P):
    tall = bool(P.get('wings')); cat3.PY, cat3.WH = (34, 116) if tall else (6, 88)
    try: return cat3.build(P)
    finally: cat3.PY, cat3.WH = 6, 88
