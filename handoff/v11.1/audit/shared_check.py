"""Assemble each generated front with the same W8 rear. No registration, repair or rescaling."""
from pathlib import Path
from hashlib import sha256
import json,sys,math
import numpy as np
from interfaces import stl,solid,holes,slots,assembly,mf,mr,here
from interchange import read,rim_z,maxnorm
from neck_trial import keys

CASES=('standard','wide','cheek','long','shaped','teeth','wideAll','narrowAll')


def digest(path):return sha256(path.read_bytes()).hexdigest()


def checked(p,mode):
    w=read(p/'worker.json');m=read(p/'Ashe-interface.json')
    assert w.get('trial')==mode and m['sideWidth']==8 and all(a['mode']=='reference' for a in m['mounts'])
    for part,h in w['hashes'].items():
        path=p/(part+'.stl');assert digest(path)==h
        with path.open('rb') as stream:
            stream.seek(80);n=int.from_bytes(stream.read(4),'little')
        assert path.stat().st_size==84+50*n
        if mode is not None:assert n==w['parts'][part]['triangles']
    return w,m


def features(t,m,part):
    bores=holes(t,m,part);seats=slots(t,m,part)
    return dict(centers=[b['outer']['center'] for b in bores],diameters=[b[k]['diameter'] for b in bores for k in ('outer','inner')],
        boreNormalStock=[b['normalStock'] for b in bores],mouths=[s['mouth'] for s in seats],
        sizes=[s['size'] for s in seats],minFloorStock=min(min(s['floorStock']) for s in seats),
        minLand=min(min(s['edgeStock']) for s in seats),rimZ=rim_z(t,m))


def pair(obj,mesh,rear):
    other,back=rear
    overlap=obj^other;assert overlap.status()==mf.Error.NoError
    steps=assembly(mesh,back)
    return dict(volume=overlap.volume(),gap=steps[0]['gap'],count=len(steps),last=steps[-1]['dy'],
        hit=any(x['intersects'] for x in steps),minGapSample=min(x['gap'] for x in steps),
        minStepReserve=min((a['gap']-(b['dy']-a['dy']) for a,b in zip(steps,steps[1:])),default=None))


def rear_diff(t,q,reference,candidate):
    a,b=keys(t),keys(q)
    same=np.array_equal(np.sort(a),np.sort(b))
    data=dict(exactTriangles=bool(same),byteMatch=digest(reference)==digest(candidate))
    if not same:
        gone=t[~np.isin(a,b)];added=q[~np.isin(b,a)];xyz=np.concatenate((gone,added)).reshape(-1,3)
        data.update(removed=len(gone),added=len(added),bounds=[xyz.min(0).tolist(),xyz.max(0).tolist()])
        if max(len(gone),len(added))<2000:
            # Distinguish a local triangulation change from surface displacement.
            for delta,other,key in [(gone,candidate,'oldToNew'),(added,reference,'newToOld')]:
                mesh=mr.loadMesh(str(other));points=np.vstack([delta.reshape(-1,3),delta.mean(1)])
                data[key]=max((math.sqrt(mr.findProjection(mr.Vector3f(*p),mesh).distSq) for p in points),default=0.)
    return data


def run(root):
    ref=root/'a2generated/118';base,meta=checked(ref,None);back=ref/'back.stl';t=stl(back)
    bevel=root/'a2rim2/118/rear-1.2.stl';assert digest(bevel)==read(here/'rim.json')['118']['1.2']['sha256']
    rears=[(solid(stl(p)),mr.loadMesh(str(p))) for p in [back,bevel]]
    f0=features(stl(ref/'front.stl'),meta,'front');normal=np.array(meta['plane'][:3]);r0=features(t,meta,'back')
    data=dict(fixedRear=digest(back),bevel=digest(bevel),frontReference=f0,rearReference=r0,
              bevelFeatures=features(stl(bevel),meta,'back'),cases={})
    for case in CASES:
        rows=data['cases'][case]={}
        for mode,folder in [('control','a2controls'),('guard','a2guard')]:
            path=root/folder/case;w,m=checked(path,mode);p=path/'front.stl';f=stl(p)
            if mode=='guard':assert rows['control']['worker']['input']==w['input']
            a=solid(f);mesh=mr.loadMesh(str(p));feat=features(f,m,'front')
            dh=np.subtract(feat['centers'],f0['centers']);ds=np.subtract(feat['mouths'],f0['mouths'])
            row=rows[mode]=dict(worker=w,features=feat,holeShift=maxnorm(dh),holeYZ=maxnorm(dh[:,1:]),
                slotShift=maxnorm(ds),slotInPlane=maxnorm(ds-np.outer(ds@normal,normal)),
                slotSeparation=np.linalg.norm(np.subtract(feat['mouths'],r0['mouths']),axis=1).tolist(),
                rimDelta=feat['rimZ']-f0['rimZ'],selfPairs=len(mr.findSelfCollidingTriangles(mesh)),genus=a.genus(),
                generatedRear=rear_diff(t,stl(path/'back.stl'),back,path/'back.stl'),fixed=pair(a,mesh,rears[0]))
            if mode=='guard':row['bevel']=pair(a,mesh,rears[1])
            if 'insert' in w['hashes']:
                ins=path/'insert.stl';b=solid(stl(ins));im=mr.loadMesh(str(ins))
                row['insert']={'selfPairs':len(mr.findSelfCollidingTriangles(im))}
                for name,(s,surf) in zip(('front','back','bevel'),[(a,mesh),*rears]):
                    overlap=b^s;assert overlap.status()==mf.Error.NoError
                    row['insert'][name]=dict(volume=overlap.volume(),gap=math.sqrt(mr.findDistance(im,surf).distSq))
            print(case,mode,*[round(row[k],5) for k in ['holeShift','slotInPlane','rimDelta']],
                  row['fixed']['gap'],row['fixed']['volume'],row['generatedRear'].get('removed',0),flush=True)
    return data


if __name__=='__main__':
    (here/'shared.json').write_text(json.dumps(run(Path(sys.argv[1])),indent=1)+'\n',encoding='utf8',newline='\n')
