import cv2, numpy as np, sys
im = cv2.imread('/mnt/user-data/uploads/15d64067-image.png')
H, W = im.shape[:2]
m = np.zeros((H, W), np.uint8)
for x0,y0,x1,y1 in [(50,258,170,656),(415,258,537,656),(30,30,560,160)]: m[y0:y1,x0:x1]=255
# sword: a thick line from the guard to the tip
cv2.line(m,(240,565),(170,665),255,26); cv2.circle(m,(232,572),22,255,-1)
# the painted figure: hand-drawn polygon round the silhouette
fig = np.array([(288,286),(325,286),(338,330),(345,360),(372,375),(388,440),(388,550),(378,560),(372,600),(368,700),(330,705),(300,705),(250,700),(244,600),(222,560),(218,440),(232,378),(258,360),(268,330)],np.int32)
cv2.fillPoly(m,[fig],255)
m = cv2.dilate(m, np.ones((7,7),np.uint8))
fm=np.zeros_like(m); cv2.fillPoly(fm,[fig],255); fm=cv2.dilate(fm,np.ones((25,25),np.uint8)); m|=fm; cv2.imwrite('figmask.png',fm)
cv2.imwrite('mask.png', m)
