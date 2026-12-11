import nibabel as nib,numpy as np,json
from scipy.ndimage import gaussian_filter,zoom
from skimage.measure import marching_cubes
im=nib.load("/tmp/atl/ar/atlasreader/data/atlases/atlas_aal.nii.gz");A=np.asarray(im.dataobj).astype(int);aff=im.affine
def cen(ids):
    m=np.isin(A,ids);ij=np.argwhere(m).mean(0);return (aff@np.r_[ij,1])[:3].round(1)
print("AAL2 precentral L",cen([2001]),"surface L precentral ~ [-41,-5,47]")
print("AAL2 insula L",cen([3001]) if 3001 in A else None)
groups={"hippocampus":[4101,4102],"amygdala":[4201,4202],"thalamus":[7101,7102],"bg":[7001,7002,7011,7012,7021,7022],
 "cerebellum":[9001,9002,9011,9012,9021,9022,9031,9032,9041,9042,9051,9052,9061,9062,9071,9072,9081,9082]+[9100,9110,9120,9130,9140,9150,9160,9170]}
out={};blobs=[];meta={}
HO=nib.load("/tmp/atl/ar/atlasreader/data/atlases/atlas_harvard_oxford.nii.gz");HA=HO.affine
def mesh_ho(vol,aff,thr=40,sigma=0.8,zoomf=1):
    m=(vol>=thr).astype(np.float32)
    z=gaussian_filter(m,sigma); v,f,_,_=marching_cubes(z,0.4)
    return (aff@np.c_[v,np.ones(len(v))].T).T[:,:3].astype(np.float32),f.astype(np.uint32)
extra=[("brainstem","M",101),("nacc","L",104),("nacc","R",112)]
for k,side,idx in extra:
    v,f=mesh_ho(np.asarray(HO.dataobj[...,idx]),HA)
    print(k,side,len(v),v.min(0).round(0),v.max(0).round(0))
    blobs.append((k,side,v,f))

for k,ids in groups.items():
    m=np.isin(A,ids).astype(np.float32)
    parts=[]
    for side in ("L","R"):
        mm=m.copy()
        # split hemispheres by x (voxel i axis: x decreases with i)
        xs=(aff[0,0]*np.arange(m.shape[0])+aff[0,3])
        keep=(xs<0) if side=="L" else (xs>=0)
        mm[~keep,:,:]=0
        if k=="cerebellum": pass
        z=zoom(mm,2,order=1); z=gaussian_filter(z,1.0)
        v,f,_,_=marching_cubes(z,0.4,step_size=(2 if k=="cerebellum" else 1))
        # voxel coords of upsampled grid -> original voxel coords
        v=(v+0.5)/2-0.5
        v=(aff@np.c_[v,np.ones(len(v))].T).T[:,:3]
        parts.append((side,v.astype(np.float32),f.astype(np.uint32)))
    for side,v,f in parts:
        print(k,side,len(v),len(f),v.min(0).round(0),v.max(0).round(0))
        meta.setdefault(k,[]).append(dict(side=side,nv=len(v),nf=len(f)))
        blobs.append((k,side,v,f))
# pack
buf=bytearray();idx=[]
for k,side,v,f in blobs:
    q=np.round(v*100).astype("<i2")
    p0=len(buf);buf+=q.tobytes()
    if len(buf)%4: buf+=b"\0"*(4-len(buf)%4)
    i0=len(buf);buf+=f.astype("<u4").tobytes()
    idx.append(dict(region=k,side=side,nv=len(v),nf=len(f),pos=p0,idx=i0))
open("data/subcortical.bin","wb").write(bytes(buf));json.dump(idx,open("data/subcortical.json","w"))
print(len(buf))
