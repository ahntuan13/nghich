import numpy as np
def half(a): return a[1::2, 1::2] if a.shape[0] % 2 == 0 else a[::2, ::2]
