"""Quantify the large-smile-only reinforcement trials, including assembly and previously short rays."""
from shared_check import read,here,stl,mr,keys,digest,np,math,sys,json,Path,solid,pair,features,mf
from interfaces import project
from envelope import verify


def mesh(p):return mr.loadMesh(str(p))


def compare(p,q,mode,root,dense):
    workers=[read(folder/'worker.json') for folder in (p,q)]
    assert workers[0]['input']==workers[1]['input'] and workers[1]['trial']==mode
    for folder,w in zip([p,q],workers):
        for k,h in w['hashes'].items():assert digest(folder/(k+'.stl'))==h
    t=stl(p/'front.stl');u=stl(q/'front.stl');a=solid(t);b=solid(u)
    delta=a-b;assert delta.status()==mf.Error.NoError
    m=read(q/'Ashe-interface.json');assert read(p/'Ashe-interface.json')==m
    assert workers[0]['hashes']['insert']==workers[1]['hashes']['insert']
    ins=q/'insert.stl';im=mesh(ins);insert=(solid(stl(ins)),im)
    front=mesh(q/'front.stl');back=q/'back.stl' if q.name=='104' else root/'a2rim2/118/rear-1.2.stl'
    rear=mesh(back);assert digest(back)==(workers[0]['hashes']['back'] if q.name=='104' else read(here/'shared.json')['bevel'])
    qa=read(q/'front.qa.json');oldqa=read(p/'front.qa.json')
    old=oldqa['rays']['low'];o=np.array(old['start']);d=np.array(old['end'])-o;d/=np.linalg.norm(d)
    h=project(u,o-.1*d,d);assert len(h)>=2
    a0,b0=keys(t),keys(u);removed=t[~np.isin(a0,b0)];added=u[~np.isin(b0,a0)]
    xyz=np.concatenate([removed,added]).reshape(-1,3)
    stats=dict(original=workers[0],trial=workers[1],beforeQA=oldqa,afterQA=qa,
        rearHash=digest(back),selfPairs=len(mr.findSelfCollidingTriangles(front)),genus=b.genus(),
        insertPath=pair(b,front,insert),rearPath=pair(b,front,(solid(stl(back)),rear)),
        insertPathOriginal=pair(a,mesh(p/'front.stl'),insert),netAdded=b.volume()-a.volume(),lost=delta.volume(),
        gone=len(removed),added=len(added),bounds=[xyz.min(0).tolist(),xyz.max(0).tolist()],
        anchorsMatch=features(t,m,'front')==features(u,m,'front'),
        oldMinimumAtSameRay=float(h[1]-h[0]),distanceFromLowStartToInsert=math.sqrt(mr.findProjection(mr.Vector3f(*o),im).distSq))
    if dense:
        # Check whether the remaining short readings are on new triangles.
        r=dense['trial']['remaining'];ids=np.array([row[-2:] for row in r]).ravel()
        stats['unchangedShortFaces']=bool(np.isin(b0[ids],a0).all())
        stats['minReverse']=min(row[4] for row in r)
        stats['minGapAtChangedFaces']=[]
        for patch in (removed,added):
            from meshlib import mrmeshnumpy as mn
            v,i=np.unique(patch.reshape(-1,3),axis=0,return_inverse=True)
            surf=mn.meshFromFacesVerts(i.reshape(-1,3).astype('i'),v.astype('f'))
            assert surf.topology.numValidFaces()==len(patch)
            stats['minGapAtChangedFaces'].append(math.sqrt(mr.findDistance(surf,im).distSq))
        xyz=dense['views']['below']['worst'];x,y,z=xyz[3:6]
        # At this silhouette a few microns decide whether a ray misses. Step 0.01 into the lip.
        stats['belowProbe']=dict(at=[x,y,z],frontZ=z+.01,before=(project(t,np.array([x,y,-200]),np.array([0,0,1]))-200).tolist(),
            after=(project(u,np.array([x,y,-200]),np.array([0,0,1]))-200).tolist(),
            fromFrontBefore=(project(t,np.array([x,-200,z+.01]),np.array([0,1,0]))-200).tolist(),
            fromFrontAfter=(project(u,np.array([x,-200,z+.01]),np.array([0,1,0]))-200).tolist())
        window=verify([front,rear,im],8)
        stats['fit']=dict(lower=window['lowerEstimate'],partMinima=np.min([x['gaps'] for x in window['samples']],0).tolist())
    print(mode,stats['oldMinimumAtSameRay'],stats.get('fit'),stats.get('unchangedShortFaces'),stats['selfPairs'],flush=True)
    return stats


if __name__=='__main__':
    root=Path(sys.argv[1]);r=read(here/'oral_rays.json')
    result={'chinOnly':compare(root/'a2guard/teeth',root/'a2chin/teeth','chin',root,None),
            'W8':compare(root/'a2guard/teeth',root/'a2support/teeth','support',root,r['W8']),
            'W4':compare(root/'a2controls/104',root/'a2originalSupport/104','originalSupport',root,r['W4'])}
    (here/'oral.json').write_text(json.dumps(result,indent=1,allow_nan=False)+'\n',encoding='utf8',newline='\n')
