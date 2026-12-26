import cv2, numpy as np, subprocess
im = cv2.imread('/mnt/user-data/uploads/15d64067-image.png'); m = cv2.imread('mask.png',0)
y0,y1 = 165,772
im = im[y0:y1].copy(); m = m[y0:y1]>0; fm = cv2.imread('figmask.png',0)[y0:y1]>0
H,W = m.shape
orig = im.copy()
im = cv2.inpaint(im, fm.astype(np.uint8)*255, 9, cv2.INPAINT_TELEA)  # figure out first: smooth mist, so no dark patch is ever copied
m1 = m & ~fm
cv2.cvtColor(im, cv2.COLOR_BGR2RGB).tofile('a.rgb'); m1.astype(np.uint8).tofile('a.m')
subprocess.run(['./crim','a.rgb','a.m',str(W),str(H),'b.rgb'],check=True)
o = cv2.cvtColor(np.fromfile('b.rgb',np.uint8).reshape(H,W,3), cv2.COLOR_RGB2BGR)
PY = 640-y0  # platform top in crop rows
fu = fm.copy(); fu[PY:] = False
fill = o.astype(float).copy()
for y in range(H):
  xs = np.where(fu[y])[0]
  if len(xs)==0: continue
  fill[y, xs] = np.median(orig[y, 404:412].reshape(-1,3),0)
fill = cv2.GaussianBlur(fill,(1,41),0)
o = np.where(fu[...,None], fill, o).astype(np.uint8)
rng = np.random.default_rng(3); n = rng.integers(-5,6,(H//3+1,W//3+1,1)).repeat(3,0).repeat(3,1)[:H,:W]
o = np.where(fu[...,None], np.clip(o.astype(int)+n,0,255), o).astype(np.uint8)
fl = fm.copy(); fl[:PY] = False
cv2.cvtColor(o, cv2.COLOR_BGR2RGB).tofile('a.rgb'); fl.astype(np.uint8).tofile('a.m')
subprocess.run(['./crim','a.rgb','a.m',str(W),str(H),'c.rgb','60','540',str(PY-10)],check=True)
o = cv2.cvtColor(np.fromfile('c.rgb',np.uint8).reshape(H,W,3), cv2.COLOR_RGB2BGR)
cv2.imwrite('clean.png', o)
