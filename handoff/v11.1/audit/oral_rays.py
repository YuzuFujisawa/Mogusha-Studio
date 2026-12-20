"""Blender: probe mouth/chin beyond triangle centers, and compare outer orthographic first hits."""
import sys,json,math
from pathlib import Path
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

root=Path(sys.argv[-1]);here=Path(__file__).resolve().parent
def load(p):
    t=np.fromfile(p/'front.stl',dtype='3<f4,(3,3)<f4,<u2',offset=84)['f1'].astype(float)
    v,ids=np.unique(t.reshape(-1,3),axis=0,return_inverse=True);ids=ids.reshape(-1,3)
    tree=BVHTree.FromPolygons(v.tolist(),ids.tolist(),all_triangles=True)
    return tree,t,ids


def dense(surface):
    tree,t,ids=surface
    n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]
    x,y,z=t.mean(1).T
    mask=(abs(x)<36)&(y<-52)&(z<-85)&(z>-146)
    # 9 interior points per face: three corners, three edge mid-regions and three intermediate points.
    weights=np.vstack([np.roll([a,(1-a)/2,(1-a)/2],i) for i in range(3) for a in (.02,.66,.96)])
    near=low=miss=reverse=0;worst=math.inf;where=None;short=[]
    for i in np.flatnonzero(mask):
        direction=Vector(-n[i]);adj=set(ids[i])
        for p in weights@t[i]:
            q,_,j,d=tree.ray_cast(Vector(p)+direction*.0001,direction)
            if q is None or j==i:miss+=1;continue
            if -n[i]@n[j]<.95 or adj.intersection(ids[j]):continue
            near+=1;d+=.0001
            if d<3:
                low+=1;back=Vector(-n[j]);dist=tree.ray_cast(q+back*.0001,back)[3]
                if dist is not None and dist+.0001<3:reverse+=1
                short.append([*p,d,dist+.0001 if dist is not None else None,int(i),j])
            if d<worst:
                worst=d;where=dict(source=int(i),target=j,start=p.tolist(),end=list(q),cosine=-n[i]@n[j])
    return dict(total=int(mask.sum())*len(weights),miss=miss,accepted=near,below=low,reverseBelow=reverse,minimum=worst,worst=where,
                remaining=short if low<100 else None)


def views(a,b):
    result={}
    for name,vec in [('front',(0,1,0)),('below',(0,0,1))]:
        d=Vector(vec);maxdelta=0;miss=0;count=0;hits=0;changes=[]
        for x in np.arange(-35,35.01,.5):
            for k in np.arange(-145,-49.99,.5):
                o=Vector((x,-200,k) if name=='front' else (x,k,-210))
                h1,h2=[tree.ray_cast(o,d) for tree in (a,b)];count+=1;u=h1[3];v=h2[3]
                if (u is None)!=(v is None):miss+=1
                if u is not None and v is not None:
                    maxdelta=max(maxdelta,abs(u-v));hits+=1
                    if abs(u-v)>.0001:changes.append([*h1[0],*h2[0],abs(u-v)])
        result[name]=dict(count=count,bothHit=hits,changedCoverage=miss,maxDelta=maxdelta,changed=len(changes))
        if changes:
            ch=np.array(changes);result[name].update(worst=ch[ch[:,-1].argmax()].tolist(),minima=ch.min(0).tolist(),maxima=ch.max(0).tolist())
    return result


data={}
for name,before,after in [('W8','a2guard/teeth','a2support/teeth'),('W4','a2controls/104','a2originalSupport/104')]:
    a,b=load(root/before),load(root/after);r=data[name]=dict(original=dense(a),trial=dense(b),views=views(a[0],b[0]))
    print(name,r,flush=True)
(here/'oral_rays.json').write_text(json.dumps(data,indent=1)+'\n',encoding='utf8',newline='\n')
