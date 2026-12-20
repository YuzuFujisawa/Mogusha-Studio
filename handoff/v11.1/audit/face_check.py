"""Check the protected features, actual seam and worst front/insert clearance after locking W8."""
from shared_check import CASES,checked,read,here,stl,mr,keys,digest,np,math,sys,json,Path
from envelope import hull,band,RATIOS
from position import measure


def near(loop,pts,radius):
    # Exact 2D segment distances (not just the loop's discrete vertices).
    loop=np.array(loop);result=np.zeros(len(pts),bool)
    for a,b in zip(loop,np.roll(loop,1,axis=0)):
        mask=(abs(pts-(a+b)/2)<=abs(a-b)/2+radius).all(1)
        v=pts[mask]-a;e=b-a
        proj=np.clip((v@e)/max(e@e,1.e-15),0,1)
        result[mask]|=np.sum((v-proj[:,None]*e)**2,axis=1)<=radius**2
    return result


def masks(t,loops):
    both=t.reshape(-1,3);ids=np.flatnonzero((both[:,1]<-17)&(both[:,2]<-10)&(both[:,2]>-85))
    pts,inv=np.unique(both[ids][:,[0,2]]*[1,-1],axis=0,return_inverse=True);pts[:,0]=abs(pts[:,0])
    for k,radius in [('eye',2.),('port',5.)]:
        flag=np.zeros(len(both),bool);flag[ids]=near(loops[k],pts,radius)[inv.ravel()]
        yield k,flag.reshape(-1,3).any(1)
    x,y,z=both.T
    yield 'noseMouth',((abs(x)<=36)&(y<-60)&(z<=-40)&(z>=-144)).reshape(-1,3).any(1)
    yield 'front',((y<-70)&(z<0)).reshape(-1,3).all(1)
    yield 'report111',((abs(x)<90)&(y<-55)&(z>-143)&(z<10)).reshape(-1,3).all(1)


def compare(t,v,loops,surfaces=None):
    a,b=keys(t),keys(v);report={}
    for (key,x),(k,y) in zip(masks(t,loops),masks(v,loops)):
        assert key==k and x.any() and y.any()
        report[key]=dict(original=int(x.sum()),trial=int(y.sum()),removed=int((~np.isin(a[x],b[y])).sum()),
                         added=int((~np.isin(b[y],a[x])).sum()),exact=bool(np.array_equal(np.sort(a[x]),np.sort(b[y]))))
        if surfaces and not report[key]['exact']:
            for label,g,other in [('old',t[x&~np.isin(a,b[y])],surfaces[1]),('new',v[y&~np.isin(b,a[x])],surfaces[0])]:
                if len(g):
                    points=np.vstack([g.reshape(-1,3),g.mean(1)])
                    ds=[math.sqrt(mr.findProjection(mr.Vector3f(*p),other).distSq) for p in points]
                    report[key][label]=dict(bounds=[points.min(0).tolist(),points.max(0).tolist()],maxSample=max(ds))
    return report


def seam(t,v,m,paths):
    _,C,S,D=m['plane'];Y=m['verticalY'];R=m['arcR'];z0=(D-C*(Y-R+R*C))/S-R*S
    def strip(a):
        x,y,z=a.transpose(2,0,1)
        d=np.where(z<=z0,y-Y,np.where(z>=z0+R*S,C*y+S*z-D,np.hypot(z-z0,y-Y+R)-R))
        # Only surfaces on the actual split, including the cylindrical connector.
        return a[(abs(d+.24)<.006).all(1)]
    u,w=strip(t),strip(v);a,b=keys(u),keys(w);data=dict(reference=len(a),trial=len(b))
    for side,tri,first,second,other in [('fromReference',u,a,b,paths[1]),('toReference',w,b,a,paths[0])]:
        delta=tri[~np.isin(first,second)];mesh=mr.loadMesh(str(other))
        pts=np.vstack([delta.reshape(-1,3),delta.mean(1)])
        largest=max((math.sqrt(mr.findProjection(mr.Vector3f(*p),mesh).distSq) for p in pts),default=0.)
        data[side]=dict(changed=len(delta),maxSample=largest)
    return data


def trial(root):
    ref=root/'a2generated/118';rear=root/'a2rim2/118/rear-1.2.stl';assembly=read(here/'shared.json')
    assert digest(rear)==assembly['bevel'];heads=[(r,band(r)) for r in RATIOS]
    hulls=[(r,float(deg),hull(h,deg,8)) for r,h in heads for deg in np.arange(-2,2.01,.5)]
    reserve=2*107*math.sin(math.radians(.25)/2);data=dict(reserve=reserve,cases={})
    t0=stl(ref/'front.stl');m0=read(ref/'Ashe-interface.json')
    for case in CASES:
        p=root/'a2controls'/case;q=root/'a2guard'/case
        control=stl(p/'front.stl');guard=stl(q/'front.stl');loops=read(p/'loops.json')
        for mode,folder in [('control',p),('guard',q)]:
            assert checked(folder,mode)[0]==assembly['cases'][case][mode]['worker']
        w,_=checked(root/'a2locked'/case,'locked')
        assert w['input']==assembly['cases'][case]['guard']['worker']['input']
        trial0=stl(root/'a2locked'/case/'front.stl')
        parts=[mr.loadMesh(str(path)) for path in [q/'front.stl',rear]]
        orig=mr.loadMesh(str(p/'front.stl'))
        qa=read(q/'front.qa.json');assert qa['objects']['front']['tris']==len(guard)
        row=data['cases'][case]=dict(qa=qa,firstTrial=w['hashes'],initial=compare(control,trial0,loops),
            final=compare(control,guard,loops,(orig,parts[0])),seam=seam(t0,guard,m0,[ref/'front.stl',q/'front.stl']),
            maxVertexToOtherSurface=math.sqrt(mr.findMaxDistanceSq(orig,parts[0])))
        if case=='teeth':
            parts.append(mr.loadMesh(str(q/'insert.stl')))
            row['insertExact']=digest(p/'insert.stl')==digest(q/'insert.stl')
            row['insertQA']=read(q/'insert.qa.json');row['controlFrontQA']=read(p/'front.qa.json')
            def order(folder):
                r=np.load(folder/'front.low.npy');return r[np.lexsort(r[:,:3].T)]
            a,b=order(p),order(q)
            row['lowDelta']=np.max(abs(a-b),axis=0).tolist()
        row['gapSweep']=[]
        for ratio,deg,h in hulls:
            gaps=[math.sqrt(mr.findDistance(m,h).distSq) for m in parts]
            row['gapSweep'].append(dict(ratio=ratio,pitch=deg,gaps=gaps))
        row['minimumByPart']=np.min([x['gaps'] for x in row['gapSweep']],axis=0).tolist()
        row['estimate']=min(row['minimumByPart'])-reserve
        row['forward5']=min((dict(measure(parts,h,-5),ratio=r) for r,h in heads),key=lambda x:x['gap'])
        print(case,row['minimumByPart'],row['estimate'],row['maxVertexToOtherSurface'],row['seam'],
            [(k,d['removed'],row['final'][k]['removed']) for k,d in row['initial'].items()],flush=True)
    return data


if __name__=='__main__':
    (here/'faces.json').write_text(json.dumps(trial(Path(sys.argv[1])),indent=1,allow_nan=False)+'\n',encoding='utf8',newline='\n')
