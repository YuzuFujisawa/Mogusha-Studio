"""Distance to an open 40 mm tall band joining the website's equal-size 580 mm rings."""
import itertools, json, math, sys
from pathlib import Path
import numpy as np
import meshlib.mrmeshpy as mr
import meshlib.mrmeshnumpy as mn
from interfaces import stl

HERE=Path(__file__).resolve().parent
RATIOS=(.75,.80,.85)


def band(ratio):
    angle=np.arange(721)*np.pi/360
    a=ratio*np.cos(angle); b=np.sin(angle)
    scale=580/np.hypot(np.diff(a),np.diff(b)).sum()
    pts=np.c_[np.tile(a[:-1]*scale,2),np.tile(b[:-1]*scale,2),np.repeat([-20.,20.],720)]
    i=np.arange(720); j=(i+1)%720
    faces=np.vstack([np.c_[i,j,i+720],np.c_[j,j+720,i+720]])
    return mn.meshFromFacesVerts(faces.astype('i'),pts.astype('f'))


def measure(shell,head,dy,dx=0,pitch=0,dz=0):
    xf=mr.AffineXf3f(mr.Matrix3f.rotation(mr.Vector3f.plusX(),math.radians(pitch)),
                    mr.Vector3f(dx,20+dy,dz))
    distances=[mr.findDistance(m,head,xf) for m in shell]
    idx=min(range(len(shell)),key=lambda i:distances[i].distSq)
    hit=distances[idx]; q=hit.a.proj.point; p=xf(hit.b.proj.point)
    return dict(dx=dx,dy=dy,pitch=pitch,dz=dz,gap=round(math.sqrt(hit.distSq),5),
                shell=[round(q[k],4) for k in range(3)],head=[round(p[k],4) for k in range(3)],
                part=('front','back','insert')[idx])


def sweep(loc):
    parts=[mr.loadMesh(str(loc/(name+'.stl'))) for name in ['front','back']]
    heads=[band(r) for r in RATIOS]
    def worst(dy,dx=0,pitch=0,dz=0):
        return min((dict(measure(parts,h,dy,dx,pitch,dz),ratio=r) for h,r in zip(heads,RATIOS)),key=lambda v:v['gap'])
    rows=[worst(dy) for dy in range(-6,16)]
    # Stress test around a fixed +5 mm rear offset, independent of any optimization below.
    tests=[worst(dy,dx,p) for dy,dx,p in itertools.product(range(0,16),(-2,0,2),(-2,0,2))]
    def least(group):return min(group,key=lambda r:r['gap'])
    window={str(c):least(r for r in rows if abs(r['dy']-c)<=5) for c in range(0,11)}
    group=[r for r in tests if r['dy']<=10]
    limits={'centered':least(r for r in group if not r['dx'] and not r['pitch']),
            'plusLateral':least(r for r in group if not r['pitch']),
            'plusPitch':least(r for r in group if not r['dx']), 'combined':least(group)}
    robust={str(c):least(r for r in tests if abs(r['dy']-c)<=5) for c in range(5,11)}
    vertical={}
    for dz in (-5,5):
        extra=[worst(dy,dx,p,dz) for dy,dx,p in itertools.product(range(0,16),(-2,0,2),(-2,0,2))]
        vertical[dz]={str(c):least(r for r in extra if abs(r['dy']-c)<=5) for c in range(5,11)}
    print(loc.name,[(r['dy'],r['gap']) for r in rows],flush=True)
    print({k:(v['gap'],v['dy'],v['dx'],v['pitch']) for k,v in limits.items()},flush=True)
    print('combined windows',[(c,v['gap']) for c,v in robust.items()])
    return dict(sweep=rows,windows=window,limits=limits,stress=tests,combinedWindows=robust,vertical=vertical)


def fixed_face(loc):
    tri=stl(loc/'front.stl'); region=tri[(tri[:,:,1]<-60).all(axis=1)]
    # Rotate the three corners as a cycle, keeping winding and repeated triangles.
    pts=np.ascontiguousarray(region.astype('<f4')).view('V12').reshape(-1,3)
    start=np.argsort(pts,axis=1)[:,0]
    normalized=np.take_along_axis(pts,(start[:,None]+np.arange(3))%3,axis=1)
    return np.sort(normalized.view('V36').ravel())


if __name__=='__main__':
    src,generated=map(Path,sys.argv[1:])
    data={k:sweep((generated if k=='118' else src)/k) for k in ('0','100','114','118')}
    for k in ('0','100','114','118'):
        a=fixed_face(generated/k); b=fixed_face(generated/'0')
        data[k]['frontZone']=dict(triangles=len(a),identical=bool(np.array_equal(a,b)))
        print(k,data[k]['frontZone'])
    (HERE/'position.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{')+'\n',encoding='utf8',newline='\n')
