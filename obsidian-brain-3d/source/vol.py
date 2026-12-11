import nibabel as nib,numpy as np,json
from scipy.ndimage import gaussian_filter,map_coordinates,binary_erosion
B="/tmp/atl/ar/atlasreader/data/"
T=nib.load(B+"templates/MNI152_T1_1mm_brain.nii.gz");ta=T.affine;tv=np.asarray(T.dataobj,dtype=np.float32)
# ascending-x orientation: x = 90 - i  -> flip axis 0
tv=tv[::-1,:,:]; x0=ta[0,3]-(tv.shape[0]-1)*(-ta[0,0])*1  # placeholder
# after flip, voxel i' -> x = (90-(n-1-i')) = 90-(n-1)+i'
n=tv.shape[0]; X0=90-(n-1); Y0=-126; Z0=-72
brain=tv>0
idx=np.argwhere(brain);lo=idx.min(0)-1;hi=idx.max(0)+2
sl=tuple(slice(a,b) for a,b in zip(lo,hi))
tc=tv[sl];org=np.array([X0,Y0,Z0])+lo
p1,p99=np.percentile(tc[tc>0],[1,99.7]);u=(np.clip((tc-p1)/(p99-p1),0,1)*255).astype(np.uint8)
print("dims",u.shape,"origin",org)
dims=u.shape
gx,gy,gz=np.meshgrid(np.arange(dims[0])+org[0],np.arange(dims[1])+org[1],np.arange(dims[2])+org[2],indexing="ij")
world=np.stack([gx,gy,gz]).astype(np.float32)
reg=json.load(open("data/brain-regions.json"))['regions']
RID=[r['id'] for r in reg]
AAL=nib.load(B+"atlases/atlas_aal.nii.gz");A=np.asarray(AAL.dataobj).astype(int);inv=np.linalg.inv(AAL.affine)
HO=nib.load(B+"atlases/atlas_harvard_oxford.nii.gz");hinv=np.linalg.inv(HO.affine)
def sample(vol,inv_aff,sigma):
    v=gaussian_filter(vol.astype(np.float32),sigma) if sigma else vol.astype(np.float32)
    ijk=np.tensordot(inv_aff[:3,:3],world,axes=([1],[0]))+inv_aff[:3,3][:,None,None,None]
    return map_coordinates(v,ijk,order=1,mode="constant",cval=0)
CT={"dlpfc":[2101,2102,2201,2202],"vmpfc":[2601,2602,2611,2612],"ofc":[2501,2502,2701,2702,2801,2802,2811,2812,2821,2822,2831,2832,2321,2322],
"broca":[2301,2302,2311,2312],"motor":[2001,2002,2401,2402,6401,6402],"somato":[6001,6002],"parietal":[6101,6102,6201,6202,6211,6212],
"angular":[6221,6222],"pcc":[4021,4022,6301,6302],"acc":[4001,4002,4011,4012],"insula":[3001,3002],"auditory":[8101,8102,8111,8112],
"temporal":[8121,8122,8201,8202,8211,8212,8301,8302],"fusiform":[5401,5402],"parahip":[4111,4112],
"visual":[5001,5002,5011,5012,5021,5022,5101,5102,5201,5202,5301,5302],
"hippocampus":[4101,4102],"amygdala":[4201,4202],"thalamus":[7101,7102],"bg":[7001,7002,7011,7012,7021,7022],
"cerebellum":[9001,9002,9011,9012,9021,9022,9031,9032,9041,9042,9051,9052,9061,9062,9071,9072,9081,9082,9100,9110,9120,9130,9140,9150,9160,9170]}
L=np.zeros(dims,np.uint8)
score=np.zeros(dims,np.float32)+0.45
def put(rid,prob):
    global L,score
    i=RID.index(rid)+1
    m=prob>score; L[m]=i; score[m]=prob[m]
# real atlas regions: strongest smoothed probability wins
for rid,ids in CT.items():
    prob=sample(np.isin(A,ids),inv,0.7)
    put(rid,prob)
for rid,idx_ in (("nacc",(104,112)),):
    prob=sum(sample(np.asarray(HO.dataobj[...,i])>=40,hinv,0.6) for i in idx_)
    put(rid,prob)
bs=sample(np.asarray(HO.dataobj[...,101])>=40,hinv,0.6);put("brainstem",bs)
# schematic regions as ellipsoids/tube on top (small ones only)
def ell(rid,c,r,mirror=True):
    for sg in ([1,-1] if mirror else [1]):
        cx=c[0]*sg;d=((gx-cx)/r[0])**2+((gy-c[1])/r[1])**2+((gz-c[2])/r[2])**2
        m=d<=1; i=RID.index(rid)+1; L[m]=i
import json as _j
for r in reg:
    s=r.get('shape')
    if not s or r['id'] in ("hippocampus","amygdala","thalamus","bg","cerebellum","brainstem","nacc"): continue
    if s['type']=='ellipsoid': ell(r['id'],s['c'],s['r'],s.get('mirror',True))
    elif s['type']=='tube':
        pts=np.array(s['pts'],float);from scipy.interpolate import splprep,splev
        tck,_=splprep(pts.T,k=3,s=0);xs=np.array(splev(np.linspace(0,1,80),tck)).T
        i=RID.index(r['id'])+1
        for p in xs:
            d=((gx-p[0])/(s['radius']*1.4))**2+((gy-p[1])/s['radius'])**2+((gz-p[2])/s['radius'])**2
            L[d<=1]=i
L[~(tc>0)]=0  # keep inside the brain mask
used=sorted(set(np.unique(L))-{0});print("regions in volume",len(used),[RID[i-1] for i in used])
# RLE of labels (value u8 + run u16)
flat=L.ravel();ch=np.flatnonzero(np.diff(flat))+1;starts=np.r_[0,ch];ends=np.r_[ch,len(flat)]
runs=bytearray()
for s0,e0 in zip(starts,ends):
    v=int(flat[s0]);ln=int(e0-s0)
    while ln>0:
        k=min(ln,65535);runs+=bytes([v])+k.to_bytes(2,"little");ln-=k
open("data/mni-labels.rle","wb").write(bytes(runs));open("data/mni-t1.u8","wb").write(u.tobytes())
# centroid (voxel nearest to mean of region) in mm
cents={}
for i in used:
    pts=np.argwhere(L==i)
    if RID[i-1] in ("hypothalamus","pituitary","pag","vta","habenula","pineal","raphe","callosum","brainstem","cerebellum"): c=pts.mean(0)
    else:
        # lateral regions: pick the left-or-right cluster nearest to the mean x of the right side
        right=pts[pts[:,0]+org[0]>=0];c=(right if len(right) else pts).mean(0)
    d=((pts-c)**2).sum(1);best=pts[d.argmin()]
    cents[RID[i-1]]=(best+org).tolist()
json.dump({"dims":list(dims),"origin":org.tolist(),"voxel":1,"regions":RID,"used":[RID[i-1] for i in used],"centroids":cents},open("data/mni-meta.json","w"))
import os;print(os.path.getsize("data/mni-t1.u8"),os.path.getsize("data/mni-labels.rle"))
