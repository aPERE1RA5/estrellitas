import cv2,numpy as np,sys
d,e=sys.argv[1:3]; I={k:cv2.imread(f'{d}/{e}-{k}.jpg') for k in 'ABCDE'}; B=I['B']; print({k:i.shape for k,i in I.items() if i is not None})
g=lambda i:cv2.cvtColor(i,cv2.COLOR_BGR2GRAY); o=cv2.SIFT_create(6000); S={k:o.detectAndCompute(g(i),None) for k,i in I.items() if i is not None}
v=[]
for a,b in (('A','B'),('C','B'),('D','B'),('E','B')):
    if I[a] is None: continue
    m=[x for x,y in cv2.BFMatcher().knnMatch(S[a][1],S[b][1],k=2) if x.distance<.7*y.distance]
    p=np.float32([S[a][0][x.queryIdx].pt for x in m]); q=np.float32([S[b][0][x.trainIdx].pt for x in m])
    M,k=cv2.estimateAffine2D(p,q,ransacReprojThreshold=3); r=np.linalg.norm(p-q,axis=1)[k.ravel()>0]
    D=np.abs(cv2.GaussianBlur(I[a],(0,0),1.5).astype(int)-cv2.GaussianBlur(I[b],(0,0),1.5)).max(2)
    print(a,b,'puntos',int(k.sum()),'desvio medio px',r.mean().round(2),'max',r.max().round(2),'dif mediana',np.median(D)); v.append(cv2.resize(np.clip(D*4,0,255).astype(np.uint8),None,fx=.35,fy=.35))
cv2.imwrite(d+'/dif.jpg',cv2.hconcat(v))
