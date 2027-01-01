import cv2,numpy as np,sys
t=cv2.imread(sys.argv[1]); g=cv2.imread(sys.argv[2]); print(t.shape,g.shape)
t=cv2.resize(t,g.shape[1::-1],interpolation=cv2.INTER_AREA)
def m(i):
    k=(255-i.min(2)>22).astype(np.uint8); k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((3,3)))
    c,_=cv2.findContours(k,0,2); o=np.zeros_like(k); cv2.drawContours(o,[x for x in c if cv2.contourArea(x)>400],-1,1,-1); return o
a,b=m(t),m(g); print('union',(a&b).sum()/(a|b).sum(),'bbox',cv2.boundingRect(a),cv2.boundingRect(b))
da=cv2.distanceTransform(1-cv2.Canny(a*255,50,150)//255,2,5); e=cv2.Canny(b*255,50,150)>0
d=da[e]; print('borde px: mediana',np.median(d),'p90',np.percentile(d,90),'p98',np.percentile(d,98),'max',d.max())
o=g.copy(); o[cv2.dilate(cv2.Canny(a*255,50,150),None)>0]=(0,0,255); cv2.imwrite(sys.argv[3],cv2.resize(o,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
