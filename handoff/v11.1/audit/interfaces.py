"""Run with Python 3.12, NumPy 2.5.2, meshlib-core 3.2.0.75 and manifold3d 4.0.0."""
from pathlib import Path
import sys, math, json
import numpy as np
import manifold3d as mf
import meshlib.mrmeshpy as mr

here=Path(__file__).resolve().parent


def stl(path):
    return np.fromfile(path,dtype='3<f4,(3,3)<f4,<u2',offset=84)['f1'].astype(float)


def solid(tri):
    pts,ids=np.unique(tri.reshape(-1,3),axis=0,return_inverse=True)
    m=mf.Manifold(mf.Mesh64(pts,ids.reshape(-1,3).astype('uint64')))
    assert m.status()==mf.Error.NoError and len(m.decompose())==1
    return m


def project(tri,origin,direction):
    # Positive line/triangle hits by barycentric coordinates, in millimetres.
    a,b,c=tri.transpose(1,0,2)
    e=b-a; f=c-a; s=origin-a; h=np.cross(direction,f)
    dot=lambda x,y:np.einsum('ij,ij->i',x,y)
    det=dot(e,h); det[abs(det)<1e-12]=np.nan
    u=dot(s,h)/det; q=np.cross(s,e); v=(q@direction)/det; t=dot(f,q)/det
    hits=t[(u>=-1e-8)&(v>=-1e-8)&(u+v<=1+1e-8)&(t>.0001)]
    return np.unique(np.round(hits,5))


def slots(tri,meta,part):
    # Metadata locates search windows only. Recover the four floor corners, mouth, and stock from STL.
    sign=1 if part=='back' else -1
    n=np.array(meta['plane'][:3]); d=meta['plane'][3]
    result=[]
    for slot in meta['slots']:
        c=np.array(slot['center']); rad=slot['width']/2+14
        patch=tri[(np.linalg.norm(tri-c,axis=2).min(axis=1)<rad)]
        floor=patch[(abs((patch@n-d)*sign-slot['depth']-.35).max(axis=1)<.001)]
        corners=np.unique(floor.reshape(-1,3),axis=0)
        assert len(corners)==4
        order=np.argsort(np.linalg.norm(corners-corners[0],axis=1))
        height,width=corners[order[1:3]]-corners[0]
        w,h=np.linalg.norm(width),np.linalg.norm(height)
        center=corners.mean(0);u=width/w;v=height/h
        if v@center<0:v=-v
        xyz=patch.reshape(-1,3)-center
        rim=(abs(abs(xyz@u)-w/2)<.001)&(abs(abs(xyz@v)-h/2)<.001)
        depth=np.max(-sign*(xyz[rim]@n));opening=center-depth*sign*n
        rear=[project(patch,center+i*w*u+j*h*v,n*sign)[0] for i in [-.45,0,.45] for j in [-.4,0,.4]]
        lands=[project(patch,opening+n*sign*depth*.5+i*axis*span/2,i*axis)[0]
               for axis,span in [(u,w),(v,h)] for i in [-1,1]]
        result.append(dict(size=[w,h,depth],mouth=opening.tolist(),floor=center.tolist(),
                           floorStock=rear,edgeStock=lands))
    return result


def holes(tri,meta,part):
    xyz=tri.reshape(-1,3); found=[]
    for hole in meta['holes']:
        if hole['part']!=part:continue
        x,y,z=hole['center']; side=hole['side']
        # Cluster bore vertices at the design cylinder; fit both oblique rings separately.
        patch=xyz[(abs(xyz[:,0]-x)<6)&(abs(np.hypot(xyz[:,1]-y,xyz[:,2]-z)-1.76)<.0001)]
        ring=np.unique(patch,axis=0); fits=[]
        for outer in [True,False]:
            r=ring[((ring[:,0]-x)*side>-1.5)==outer]; assert len(r)>=48
            yz=r[:,1:];a=np.column_stack([yz,np.ones(len(r))]);b=(yz**2).sum(1)
            fit=np.linalg.lstsq(a,b,rcond=None)[0];origin=fit[:2]/2
            coef=np.linalg.lstsq(a,r[:,0],rcond=None)[0]
            centerX=np.r_[origin,1.]@coef
            fits.append(dict(center=[centerX,*origin],diameter=2*np.sqrt(fit[2]+origin@origin),
                             normal=(np.r_[1.,-coef[:2]]/np.linalg.norm(np.r_[1.,-coef[:2]])).tolist()))
        top,base=fits;delta=np.subtract(top['center'],base['center'])
        found.append(dict(side=side,outer=top,inner=base,axial=abs(delta[0]),
                          normalStock=abs(delta@top['normal'])))
    assert len(found)==4
    return found


def assembly(a,b):
    # Gap between surface triangles. Keep a numerical margin and cap the movement at 10 mm.
    # Translation by h changes the exact minimum distance by at most |h|.
    steps=[];dy=0
    for _ in range(300):
        xf=mr.AffineXf3f.translation(mr.Vector3f(0,dy,0))
        r=mr.findDistance(a,b,xf);gap=math.sqrt(r.distSq)
        pairs=len(mr.findCollidingTriangles(a,b,xf,True))
        steps.append(dict(dy=dy,gap=gap,intersects=bool(pairs),
                          front=[r.a.proj.point[i] for i in range(3)],
                          back=[xf(r.b.proj.point)[i] for i in range(3)]))
        if pairs or gap<.002 or dy==126:break
        dy=min(126,dy+min(.75*gap,10))
    return steps


def run(p):
    meta=json.loads((p/'Ashe-interface.json').read_text(encoding='utf8'))
    web=json.loads((p/'preflight.json').read_text(encoding='utf8'))['results']
    report={};models=[];solids=[]
    for key in ('front','back'):
        path=p/(key+'.stl');tri=stl(path)
        m=mr.loadMesh(str(path));models.append(m);a=solid(tri);solids.append(a)
        sl=slots(tri,meta,key);bores=holes(tri,meta,key)
        t,align,other,shared,reverse=np.load(p/(key+'-rays.npy')).T
        opp=(align>=.95)&(shared==0)
        webwall=web['parts'][key]['result']['wall'];low=webwall['thinSamples']
        assert len(low)==webwall['belowTarget']
        neck=np.array(meta['neckProfile'])
        # Localize the nearest sloping cut and measure its angle at the actual hit.
        normals=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);normals/=np.linalg.norm(normals,axis=1)[:,None]
        shortest={}
        for row in low:
            reg=row['region']; i,j=row['sourceFace'],row['targetFace']
            angle=math.degrees(math.acos(np.clip(-normals[i]@normals[j],-1,1)))
            assert abs(math.cos(math.radians(angle))-row['alignment'])<1e-5
            if reg not in shortest or row['distance']<shortest[reg]['distance']:
                shortest[reg]=dict(distance=row['distance'],position=row['position'],hit=row['hit'],
                                  angle=angle,shared=row['sharedVertex'],reverse=row['reverse'])
        center=tri.mean(axis=1);x,y,z=center.T
        # Minima are diagnostics on opposing non-incident triangles, never a blanket wall pass.
        masks={'all':opp,'earSeam':opp&(abs(x)>75)&(abs(y-meta['verticalY'])<7)&(z<-20),
               'neck':opp&(z<-65)&(np.abs(np.interp(y,neck[:,0],neck[:,1])-z)<7)}
        for k,h in enumerate(bores):
            masks['bore'+str(k)]=opp&(np.linalg.norm(center-h['outer']['center'],axis=1)<7)
        for k,s in enumerate(sl):
            masks['seat'+str(k)]=opp&(np.linalg.norm(center-s['floor'],axis=1)<s['size'][0]*.55)
        wall={k:dict(count=int(mask.sum()),minimum=float(t[mask].min()) if mask.any() else None,
                     below3=int((t[mask]<3).sum())) for k,mask in masks.items()}
        report[key]=dict(tris=len(tri),selfPairs=len(mr.findSelfCollidingTriangles(m)),genus=a.genus(),
            holes=bores,slots=sl,centroidRays=wall,unresolved=int(np.isnan(t).sum()),
            webLow=len(low),paired=sum(r['paired'] for r in low),regions=webwall['regions'],shortest=shortest)
        print(p.name,key,'wall',wall['all'],'stock',sl[1]['edgeStock'],bores[0]['normalStock'],flush=True)
    x=solids[0]^solids[1]; assert x.status()==mf.Error.NoError
    report['volumeOverlap']=x.volume(); report['path']=assembly(*models)
    report['mouthGap']=[np.linalg.norm(np.subtract(a['mouth'],b['mouth']))
                         for a,b in zip(report['front']['slots'],report['back']['slots'])]
    print(p.name,'path',len(report['path']),report['path'][0],report['path'][-1]['dy'],flush=True)
    return report


if __name__=='__main__':
    data={case:run(Path(sys.argv[1])/case) for case in ('0','100','114')}
    (here/'interfaces.json').write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8',newline='\n')
