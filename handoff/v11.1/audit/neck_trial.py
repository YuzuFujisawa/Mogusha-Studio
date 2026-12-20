"""Local rear rim bevel on the supplied STL. No global remeshing. Run outside the web generator."""
from pathlib import Path
import hashlib, sys, json
import numpy as np
from interfaces import stl,solid,here,mf,mr,assembly


def indexed(tri):
    pts,index=np.unique(tri.reshape(-1,3),axis=0,return_inverse=True)
    return pts,index.reshape(-1,3)


def exact(tri):
    pts,f=indexed(tri)
    # Separate planar face IDs keep the original triangulation away from the tool.
    mesh=mf.Mesh64(pts,f.astype('uint64'),face_id=np.arange(len(f),dtype='uint64'))
    obj=mf.Manifold(mesh)
    assert obj.status()==mf.Error.NoError and obj.num_tri()==len(tri)
    return obj


def keys(t):
    p=np.ascontiguousarray(t.astype('<f4')).view('V12').reshape(-1,3)
    start=np.argsort(p,axis=1)[:,0]
    return np.take_along_axis(p,(start[:,None]+np.arange(3))%3,axis=1).view('V36').ravel()


def write(path,tri):
    t=tri.astype('<f4').astype(float)
    n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);L=np.linalg.norm(n,axis=1)
    assert L.min()>0
    raw=np.zeros(len(t),dtype='3<f4,(3,3)<f4,<u2');raw['f0']=n/L[:,None];raw['f1']=t
    path.write_bytes(b'A2 rear rim experiment - not approved for production - mm'.ljust(80,b'\0')+len(t).to_bytes(4,'little')+raw.tobytes())


def normal(t):
    n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);return n/np.linalg.norm(n,axis=1)[:,None]


def profile(tri,meta):
    neck=np.array(meta['neckProfile']);x,y,z=tri.transpose(2,0,1)
    on=abs(z-np.interp(y,*neck.T))<.0001
    faces=(on.sum(1)==2)&(normal(tri)[:,2]>.3)
    p=np.unique(tri[faces][on[faces]],axis=0)
    theta=np.arctan2(p[:,0],p[:,1]-20);idx=theta.argsort()
    return theta[idx],p[idx]


def tool(tri,meta,amount):
    theta,p=profile(tri,meta)
    deg=np.arange(-72,72.01,1.)
    angle=np.radians(deg); dirs=np.c_[np.sin(angle),np.cos(angle)]
    pts=[]
    for a,d,deg_i in zip(angle,dirs,deg):
        j=np.searchsorted(theta,a);lo,hi=p[j-1:j+1]
        h=np.array([d[1],-d[0],0.])
        cross=lo+(hi-lo)*((np.array([0.,20.,0.])-lo)@h/((hi-lo)@h))
        r0=(cross[:2]-[0,20])@d
        # Ease out before the ear seam. Outside ±71° the tool clears the inside wall.
        t=np.clip((abs(deg_i)-58)/13,0.,1.);off=amount-(amount+1.)*t*t*(3-2*t)
        for z,r in [(-7,50),(-7,r0+off+7*1.3),(5,r0+off-5*1.3),(5,50)]:
            pts.append([*(d*r+[0.,20.]),cross[2]+z])
    faces=[];end=len(pts)-4
    for i in range(0,end,4):
        for j in range(4):
            a=i+j;b=i+(j+1)%4;faces.extend([[a,b,b+4],[a,b+4,a+4]])
    faces.extend([[0,2,1],[0,3,2],[end,end+1,end+2],[end,end+2,end+3]])
    cutter=np.array(pts)[np.array(faces)]
    if (np.cross(cutter[:,0],cutter[:,1])*cutter[:,2]).sum()<0:cutter=cutter[:,::-1]
    return exact(cutter)


def condition(mesh):
    # The double-precision Boolean leaves nearly collinear fans. Flip the long
    # diagonal only inside the neck patch and only on locally coplanar pairs.
    v=mesh.vert_properties; f=mesh.tri_verts.astype('i').copy();flips=0
    def score(q):
        a,b,c=v[q];n=np.cross(b-a,c-a);length=np.linalg.norm(n)
        return length/max(np.linalg.norm(a-b),np.linalg.norm(b-c),np.linalg.norm(a-c)),n/max(length,1e-30)
    ids=np.flatnonzero((v[f,1].min(axis=1)>46)&(v[f,2].max(axis=1)<-88))
    edges={}
    def put(k):
        a,b,c=map(int,f[k]);edges[a,b]=k;edges[b,c]=k;edges[c,a]=k
    for k in ids:put(k)
    for _ in range(15):
        before=flips;t=v[f[ids]]
        alt=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/np.linalg.norm(t-np.roll(t,1,axis=1),axis=2).max(1)
        for k in ids[alt.argsort()[:int((alt<.0002).sum())]]:
            h,n=score(f[k]);
            if h>=.0002:continue
            a,b,c=map(int,f[k]); ab=max([(a,b,c),(b,c,a),(c,a,b)],key=lambda q:np.linalg.norm(v[q[0]]-v[q[1]]))
            a,b,c=ab;j=edges.get((b,a))
            if j is None:continue
            d=next(int(i) for i in f[j] if i!=a and i!=b)
            if (c,d) in edges or (d,c) in edges:continue
            h2,n2=score(f[j]);f1=[c,a,d];f2=[d,b,c];h3,n3=score(f1);h4,n4=score(f2)
            if min(h3,h4)<=min(h,h2)*1.01 or min(n@n2,n@n3,n@n4)<.99999:continue
            del edges[a,b],edges[b,a];f[k]=f1;f[j]=f2;put(k);put(j);flips+=1
        if flips==before:break
    return v[f],flips


def inspect(t,meta):
    # Inner dihedral angle on convex ridges, signed by the neighbouring face's third vertex.
    v,f=indexed(t);n=normal(t);e=np.vstack([np.roll(f,-i,axis=1) for i in range(3)])
    key=np.sort(e[:,:2],axis=1);idx=np.lexsort(key.T).reshape(-1,2)
    assert np.all(e[idx[:,0],:2]==e[idx[:,1],1::-1])
    a,b=idx.T%len(n);h=e[idx[:,0]];p=v[h[:,:2]].mean(1);x,y,z=p.T
    convex=((v[e[idx[:,1],2]]-p)*n[a]).sum(1)<-1e-9
    inside=180-np.rad2deg(np.arccos(np.clip((n[a]*n[b]).sum(1),-1,1)))
    polar=abs(np.rad2deg(np.arctan2(x,y-20)))
    neck=np.array(meta['neckProfile']);dz=z-np.interp(y,*neck.T)
    result={}
    for name,rng in [('central',polar<53),('fade',(polar>=53)&(polar<68)),('ear',polar>=68)]:
        ids=np.flatnonzero(rng&convex&(abs(dz)<3)&(inside<170))
        if len(ids):
            k=ids[inside[ids].argmin()];result[name]=dict(minimum=inside[k],at=p[k].tolist(),
                acuteEdges=int((inside[ids]<60).sum()),count=len(ids))
    return result


def evaluate(orig,loc,out,meta,amount):
    before=exact(orig);obj=before-tool(orig,meta,amount)
    assert obj.status()==mf.Error.NoError
    mesh=obj.to_mesh64();path=out/f'rear-{amount:.1f}.stl'
    tris,flips=condition(mesh);write(path,tris); t=stl(path);a=solid(t)
    raw0,raw1=keys(orig),keys(t)
    removed=orig[~np.isin(raw0,raw1)];added=t[~np.isin(raw1,raw0)]
    delta=np.concatenate([removed,added]); y=delta[:,:,1];z=delta[:,:,2]
    def outside(q):return (q[:,:,1].max(1)<50)|(q[:,:,2].min(1)>-89)
    m=mr.loadMesh(str(path));front=mr.loadMesh(str(loc/'front.stl'));cross=solid(stl(loc/'front.stl'))^a
    assert cross.status()==mf.Error.NoError
    steps=assembly(front,m)
    return dict(sha256=hashlib.sha256(path.read_bytes()).hexdigest(),triangles=len(t),genus=a.genus(),flips=flips,
        beforeMinusAfter=before.volume()-a.volume(),removed=len(removed),added=len(added),
        outsideChanged=int(outside(delta).sum()),deltaY=[y.min(),y.max()],deltaZ=[z.min(),z.max()],
        selfPairs=len(mr.findSelfCollidingTriangles(m)),volumeOverlap=cross.volume(),minGap=steps[0]['gap'],
        motionCount=len(steps),motionLast=steps[-1]['dy'],motionHit=any(s['intersects'] for s in steps),
        angle=inspect(t,meta))


if __name__=='__main__':
    src,gen,dest=map(Path,sys.argv[1:4]);dest.mkdir(parents=True,exist_ok=True)
    data={}
    for k in sys.argv[4:] or ['114','118','100','0']:
        p=(gen if k=='118' else src)/k;out=dest/k;out.mkdir(exist_ok=True)
        m=json.loads((p/'Ashe-interface.json').read_text(encoding='utf8'));tri=stl(p/'back.stl')
        data[k]={'original':inspect(tri,m)};print(k,data[k],flush=True)
        for amount in (1.2,2.0):
            row=evaluate(tri,p,out,m,amount);data[k][str(amount)]=row;print(k,amount,row,flush=True)
    (dest/'neck.json').write_text(json.dumps(data,indent=1)+'\n',encoding='utf8',newline='\n')
