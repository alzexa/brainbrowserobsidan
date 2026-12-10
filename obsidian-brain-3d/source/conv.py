import gzip,numpy as np,json
M="/tmp/bb_src/examples/models/"
t=gzip.open(M+"brain-surface.obj.gz","rt").read().split()
n=int(t[6]); p=7
v=np.array(t[p:p+3*n],dtype=np.float32).reshape(n,3); p+=6*n
nt=int(t[p]); p+=1+5+nt
idx=np.array(t[p:p+3*nt],dtype=np.uint32); assert len(idx)==3*nt and idx.max()==n-1
lab=np.array(gzip.open(M+"atlas-values.txt.gz","rt").read().split(),dtype=np.float32).astype(np.uint8)
assert len(lab)==n
print(v.min(0),v.max(0),np.unique(lab).size)
c=(v.min(0)+v.max(0))/2; print(c)
q=np.round(v*100).astype(np.int16)   # 0.01 mm units
open("data/brain-pos.i16","wb").write(q.tobytes())
open("data/brain-idx.u32","wb").write(idx.astype("<u4").tobytes())
open("data/brain-lab.u8","wb").write(lab.tobytes())
json.dump({"center":[0,0,0],"scale":0.01,"nv":n,"nt":nt},open("data/brain-meta.json","w"))
# label centroids and left/right check
for l in (1,2,3,4,29,30,31,35):
    m=lab==l; print(l,v[m].mean(0).round(1),m.sum())
