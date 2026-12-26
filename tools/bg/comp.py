import cv2, numpy as np
c = cv2.imread('clean.png')                      # 571 x 607 (crop of rows 165..772)
fm = cv2.imread('figmask.png',0)[165:772]
S = 405/c.shape[0]; w = round(c.shape[1]*S)
c = cv2.resize(c,(w,405),interpolation=cv2.INTER_AREA); fm = cv2.resize(fm,(w,405),interpolation=cv2.INTER_AREA)
ox = round(360-305*S)                            # the painted figure's centre lands on x 360
cov = cv2.resize(c,(720,round(405*720/w)),interpolation=cv2.INTER_AREA)
oy=(cov.shape[0]-405)//2; cov=cov[oy:oy+405]
cov = cv2.GaussianBlur(cv2.resize(cov,(180,101)),(0,0),4); cov=cv2.resize(cov,(720,405),interpolation=cv2.INTER_LINEAR)
cov = (cov*.55).astype(np.uint8)
out = cov.copy().astype(float)
m = np.zeros(720); xs=np.arange(720); m=np.clip(np.minimum(xs-ox, ox+w-xs)/18,0,1)   # feather the edges of the picture
pic = np.zeros_like(out); pic[:,ox:ox+w]=c
out = (out*(1-m[None,:,None])+pic*m[None,:,None]).astype(np.uint8)
# pillar of light from the circle: covers where the painted figure was
X = np.arange(720)[None,:]; Y = np.arange(405)[:,None].astype(float)
half = 62+ (357-Y).clip(0)*.06                   # a little wider towards the top
a = np.clip((half-np.abs(X-360))/34,0,1)**1.5 * np.clip((Y-0)/60,0,1)*np.clip((375-Y)/30,0,1)
core = np.clip((36-np.abs(X-360))/36,0,1)*.25
A = np.clip(a*.74+core,0,.9)[...,None]
col = np.array([238,236,214])[None,None,:]       # BGR pale cyan-white
cv2.imwrite('/home/claude/draft/img/xp/crbg.png', (out*(1-A)+col*A).astype(np.uint8))
print(w, ox)
