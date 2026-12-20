"""Compare each actual candidate front against a single unmodified handoff W0 shallow rear."""
from interfaces import here,stl,slots,holes,solid,mf
from pathlib import Path
import numpy as np
import json,sys,hashlib


def read(path):
    return json.loads(path.read_text(encoding='utf8'))


def diff(p,q):
    a,b=stl(p),stl(q)
    assert a.shape==b.shape
    return dict(identical=p.read_bytes()==q.read_bytes(),differentCoordinates=int((a!=b).sum()),
                maxVertexDrift=float(np.linalg.norm(a-b,axis=2).max()))


def maxnorm(arr):return float(np.linalg.norm(arr,axis=1).max())


def anchors(front,meta):
    bore=holes(front,meta,'front'); seats=slots(front,meta,'front')
    centers=np.array([x['outer']['center'] for x in bore])
    mouths=np.array([x['mouth'] for x in seats])
    return centers,mouths


def rim_z(tri,meta):
    # On the lower vertical cut, the lowest vertex gives the endpoint of the neck profile.
    pts=tri.reshape(-1,3)
    return float(pts[abs(pts[:,1]-meta['verticalY'])<.241,2].min())


def run(handoff,generated):
    ref=handoff/'0';back=ref/'back.stl';rear=solid(stl(back))
    meta=read(ref/'Ashe-interface.json');n=np.array(meta['plane'][:3]);D=meta['plane'][3]
    holes0,slots0=anchors(stl(ref/'front.stl'),meta)
    z0=rim_z(stl(ref/'front.stl'),meta)
    rear_z=rim_z(stl(back),meta)
    data={'baseline':{},'cases':{}}
    for key in ('0','100','114'):
        data['baseline'][key]={side:diff(generated/key/(side+'.stl'),handoff/key/(side+'.stl')) for side in ('front','back')}
    for key in ('0','eye6','axis0','axis1','axis2','axis3','min','max','custom'):
        q=generated/key; info=read(q/'worker.json'); m=read(q/'Ashe-interface.json')
        assert not info['blocked'] and m['sideWidth']==0 and all(t['mode']=='shallow' for t in m['mounts'])
        for side,h in info['hashes'].items():assert hashlib.sha256((q/(side+'.stl')).read_bytes()).hexdigest()==h
        f=stl(q/'front.stl');a=solid(f);x=a^rear
        assert x.status()==mf.Error.NoError
        centers,mouths=anchors(f,m)
        dh,ds=centers-holes0,mouths-slots0
        # Compare flat-cut & vertical portions in the unchanged assembly frame, not registered by ICP.
        flatGap=.48+D-m['plane'][3];verticalGap=.48+meta['verticalY']-m['verticalY']
        row=dict(input=info['input'],hashes=info['hashes'],workerWarning=info['warning'],
                 ownVolume=info['assembly'][0]['volume'],ownFit=info['fit']['distance'],
                 rearByteMatch=(q/'back.stl').read_bytes()==back.read_bytes(),
                 holeMaxShift=maxnorm(dh),holeRadialStep=float(abs(dh[:,0]).max()),holeYZ=maxnorm(dh[:,1:]),
                 slotMaxShift=maxnorm(ds),slotInPlane=maxnorm(ds-np.outer(ds@n,n)),
                 holeDelta=dh.tolist(),slotDelta=ds.tolist(),verticalPlaneGap=verticalGap,
                 upperPlaneGap=flatGap,crossVolume=x.volume(),crossMinGap=a.min_gap(rear,2),
                 frontRimZ=rim_z(f,m),frontRimDelta=rim_z(f,m)-z0,defaultRearRimZ=rear_z,
                 ownRearRimZ=rim_z(stl(q/'back.stl'),m))
        data['cases'][key]=row
        print(key,row['rearByteMatch'],*[round(row[k],5) for k in ('holeMaxShift','slotInPlane','upperPlaneGap','crossMinGap','crossVolume')],flush=True)
    return data


if __name__=='__main__':
    (here/'interchange.json').write_text(json.dumps(run(*map(Path,sys.argv[1:])),indent=1)+'\n',encoding='utf8',newline='\n')
