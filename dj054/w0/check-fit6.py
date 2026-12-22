"""2C-3B: independent fit audit, not a wearable certification.
python3 -B check-fit6.py <audit directory> [--plot file.png]
Input: check-closed6.mjs --neck-audit-dir, or extracted editor ZIP.
Requires NumPy, SciPy; optional plot uses Pillow. Face indices start at 0.
"""
from pathlib import Path
import argparse, json
import numpy as np
from scipy.spatial import cKDTree


def dot(a,b):return np.einsum('...i,...i->...',a,b)


def read(f):
    data=f.read_bytes()
    if len(data)!=84+50*int.from_bytes(data[80:84],'little'):
        raise ValueError('Expected binary STL')
    faces=np.frombuffer(data,'3<f4,(3,3)<f4,<u2',offset=84)['f1'].astype(float)
    if not np.isfinite(faces).all():raise ValueError('non-finite STL')
    return faces


def closest(p,t):
    # Pairwise point/triangle projections with all three closed segment tests.
    a,b,c=t.transpose(1,0,2);n=np.cross(b-a,c-a);den=dot(n,n)
    if np.any(den<=0):raise ValueError('degenerate triangle')
    q=p-n*(dot(p-a,n)/den)[:,None]
    d=dot(q-p,q-p)
    for u,v in [(a,b),(b,c),(c,a)]:
        d[dot(np.cross(v-u,q-u),n)<0]=np.inf
    for u,v in [(a,b),(b,c),(c,a)]:
        e=v-u;h=u+e*np.clip(dot(p-u,e)/dot(e,e),0,1)[:,None]
        ds=dot(h-p,h-p);take=ds<d;q[take]=h[take];d[take]=ds[take]
    return d,q


def nearest(points,mesh):
    # A mesh vertex bounds the answer above. A triangle can only improve
    # it if its centre lies within that bound plus its covering radius.
    centre=mesh.mean(1);rad=np.sqrt(dot(mesh-centre[:,None],mesh-centre[:,None]).max(1))
    cap=cKDTree(mesh.reshape(-1,3)).query(points)[0]+1e-7
    best=np.full(len(points),np.inf);ids=np.full(len(points),-1);near=points.copy()
    bins=np.floor(np.log2(np.maximum(rad,.25))).astype(int)
    for k in np.unique(bins):
        idx=np.flatnonzero(bins==k);tree=cKDTree(centre[idx]);r=rad[idx].max()
        for start in range(0,len(points),160):
            end=min(start+160,len(points));rows=tree.query_ball_point(points[start:end],cap[start:end]+r)
            lens=[len(i) for i in rows]
            if not sum(lens):continue
            ii=np.repeat(np.arange(start,end),lens);jj=idx[np.concatenate(rows).astype(int)]
            v=points[ii]-centre[jj];keep=dot(v,v)<=(cap[ii]+rad[jj])**2
            ii,jj=ii[keep],jj[keep]
            if not len(ii):continue
            ds,q=closest(points[ii],mesh[jj]);take=ds<best[ii]
            if not take.any():continue
            ii,jj,ds,q=ii[take],jj[take],ds[take],q[take]
            np.minimum.at(best,ii,ds);win=ds==best[ii];m=ii[win];ids[m]=jj[win];near[m]=q[win];cap[m]=np.sqrt(best[m])+1e-7
    if np.any(ids<0):raise ValueError('missing minimum')
    return np.sqrt(best),near,ids


def coords(p,meta):
    _,C,S,D=meta['plane'];x,y,z=np.moveaxis(p,-1,0);u=C*z-S*y;d=C*y+S*z-D
    r=np.where(x>0,meta['mounts'][1]['r'],meta['mounts'][0]['r'])
    return np.stack([d,u,np.abs(x)-.0996*d-.0568*u-r+3.27],axis=-1)


def slice_at(mesh,z):
    h=mesh[:,:,2];ids=np.flatnonzero((h.min(1)<=z)&(h.max(1)>z));a=mesh[ids];b=np.roll(a,-1,1)
    m=(a[:,:,2]>z)!=(b[:,:,2]>z);a,b=a[m],b[m]
    return (a+(b-a)*((z-a[:,2])/(b[:,2]-a[:,2]))[:,None]).reshape(-1,2,3),ids


def samples():
    t=np.arange(720)*np.pi/360
    for k in [.75,.80,.85]:
        xy=np.array([k*np.cos(t),np.sin(t)]).T
        xy*=580/np.linalg.norm(xy-np.roll(xy,1,axis=0),axis=1).sum()
        for z in [-20,0,20]:yield k,z,np.c_[xy[:,0],20+xy[:,1],np.full(len(t),z)]


def radial(points,z,sections):
    # Ray/segment intersection in each actual horizontal section.
    seg=np.concatenate([s[:,:,:2] for s in sections])-[0,20]
    a=seg[:,0];e=seg[:,1]-a;v=points[:,:2]-[0,20];m=[]
    for start in range(0,len(v),90):
        x,y=v[start:start+90].T[:,:,None];det=x*e[:,1]-y*e[:,0]
        with np.errstate(divide='ignore',invalid='ignore'):
            t=(a[:,0]*e[:,1]-a[:,1]*e[:,0])/det
            u=(a[:,0]*y-a[:,1]*x)/det
        m.extend(np.where((t>0)&(u>=-1e-9)&(u<=1+1e-9),t,np.inf).min(1))
    return np.array(m)


def audit(root):
    info=root/'results.json'
    meta=json.loads(info.read_text())['meta'] if info.exists() else json.loads((root/'Ashe-interface.json').read_text())
    if [a['side'] for a in meta['mounts']]!=[-1,1] or meta['rearW0']['backTargetMm']!=3 or (root/'insert.stl').exists():raise ValueError('expected default resin closed pair')
    front,back=[read(root/(k+'.stl')) for k in ('front','back')]
    groups=list(samples());pts=np.concatenate([g[2] for g in groups]);t=np.concatenate([front,back]);D,Q,I=nearest(pts,t)
    frame=coords(t[I],meta);floor=(np.abs(frame[:,:,2])<1e-4).all(1)&(I<len(front))
    low=D<20;dist=coords(Q,meta)
    # A shared edge may be owned by either adjacent triangle. Count the
    # actual point on the backing footprint, independently of face order.
    floor=(abs(dist[:,2])<1e-4)&(abs(dist[:,1])<20.8701)&(dist[:,0]>=-34.1601)&(dist[:,0]<=23.0701)
    hits=[]
    for sign in (1,-1):
        j=int(np.argmin(np.where(sign*pts[:,0]>0,D,np.inf)));a,b,c=dist[j]
        if not (floor[j] and abs(b+20.87)<1e-4 and -34.16<a<-.24):raise ValueError('unexpected minimum')
        idx=int(I[j]);edge=t[idx][abs(frame[j,:,1]+20.87)<1e-4]
        if len(edge)!=2:raise ValueError('missing edge')
        p,q=edge;u=dot(Q[j]-p,q-p)/dot(q-p,q-p)
        adj=np.flatnonzero(np.all(front==p,2).any(1)&np.all(front==q,2).any(1))
        if len(adj)!=2 or not (0<u<1 and np.linalg.norm(Q[j]-p-u*(q-p))<1e-5):raise ValueError('not a shared edge')
        isbase=np.all(abs(coords(front[adj],meta)[:,:,2])<1e-4,axis=1)
        if isbase.sum()!=1:raise ValueError('not a unique pad floor')
        idx=int(adj[isbase][0]);side=int(adj[~isbase][0]);other=coords(front[side],meta)
        if np.max(abs(other[:,1]+20.87))>1e-4 or other[:,2].max()<.1:raise ValueError('missing pad sidewall')
        hits.append(dict(sign=sign,ring=j//720,sample=j%720,point=pts[j].tolist(),nearest=Q[j].tolist(),distance=float(D[j]),local=dist[j].tolist(),floorFace=idx,sideFace=side,edgeFraction=float(u)))
    rings=[];sections={z:[slice_at(v,z)[0] for v in [front,back]] for z in [-20,0,20]}
    for i,(k,z,p) in enumerate(groups):
        sl=slice(720*i,720*i+720);r=radial(p,z,sections[z]);miss=~np.isfinite(r);lowi=low[sl];q=Q[sl];fi=floor[sl]
        runs=[]
        for start in np.flatnonzero(miss&~np.roll(miss,1)):
            n=1
            while n<720 and miss[(start+n)%720]:n+=1
            runs.append([int(start),int(n)])
        rings.append(dict(ratio=k,z=z,minimum=float(D[sl].min()),below=int(lowi.sum()),floor=int((lowi&fi).sum()),rear=int((lowi&(I[sl]>=len(front))).sum()),miss=int(miss.sum()),cross=int((r<=1+1e-8).sum()),runs=runs))
    report=dict(front=len(front),back=len(back),hits=hits,rings=rings,totals={k:sum(r[k] for r in rings) for k in ['below','floor','rear','miss','cross']})
    return report,front,back,meta


def plot(path,report,front,back,meta):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from matplotlib.collections import LineCollection, PolyCollection
    fig,ax=plt.subplots(2,2,figsize=(12,8),height_ratios=[1.1,1],constrained_layout=True)
    for j,hit in enumerate(report['hits']):
        sign=hit['sign'];p=np.array(hit['point']);q=np.array(hit['nearest']);e=(q-p)/hit['distance']
        # Local inner view: model +Y to the right. Only the side of interest.
        v=front.mean(1);use=(v[:,0]*sign>85)&(abs(v[:,1]-12)<48)&(abs(v[:,2])<50)
        t=front[use];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]
        shade=.58+.36*np.clip(n@np.array([-.55*sign,-.4,.70]),-1,1)
        rgb=np.tile([.68,.79,.83],(len(t),1));local=coords(t,meta)
        rgb[np.all(abs(local[:,:,2])<1e-4,axis=1)]=[.34,.90,.78]
        rgb[np.all(abs(local[:,:,1]+20.87)<1e-4,axis=1)]=[1.,.72,.28]
        order=np.argsort(-t[:,:,0].mean(1)*sign);c=ax[0,j]
        c.add_collection(PolyCollection(t[order, :,1:],facecolors=(rgb*shade[:,None])[order],edgecolors='face',linewidths=.25))
        c.scatter(q[1],q[2],s=55,color='#bd2039',zorder=4);c.set(xlim=(-26,46),ylim=(-32,39),aspect='equal',xlabel='Y (mm)',ylabel='Z (mm)',title=f'{sign:+d} X   /   inner face, actual STL')
        # Exact section plane through ring sample P and closest point Q.
        f=np.cross([0,1,0],e)*sign;f/=np.linalg.norm(f);normal=np.cross(e,f)
        c=ax[1,j]
        for mesh,color in [(front,'#136a68'),(back,'#496694')]:
            a=mesh-p;z=a@normal;a=a[(z.min(1)<0)&(z.max(1)>=0)];b=np.roll(a,1,axis=1)
            u=a@normal;v=b@normal;take=(u<0)!=(v<0);a,b,u,v=a[take],b[take],u[take],v[take]
            seg=a+(b-a)*(u/(u-v))[:,None];xy=np.c_[seg@e,seg@f].reshape(-1,2,2)
            c.add_collection(LineCollection(xy,colors=color,linewidths=1.3))
        c.plot([0,hit['distance']],[0,0],'-o',lw=1.8,color='#bd2039',markersize=5);c.text(.5,.8,'P');c.text(hit['distance']-2,.8,'Q')
        c.set(xlim=(-3,37),ylim=(-13,13),aspect='equal',xlabel='Distance along PQ (mm)',ylabel='Section (mm)',title='P to Q = %.5f mm'%hit['distance']);c.grid(alpha=.16)
    fig.suptitle('2C-3B   |   580 mm ring   /   0.85   /   P at Z = -20 mm\nTeal: latch backing    Red: closest edge    P: ring sample    Q: shell',fontsize=14)
    fig.savefig(path,dpi=150);plt.close(fig)


def stages(root,report):
    from zipfile import ZipFile
    with ZipFile(root/'steps.zip') as z:
        data={n:np.frombuffer(z.read(n),'<f4').reshape(-1,3,3).astype(float) for n in z.namelist()}
    data['slots']=np.concatenate([data.pop('slotsF'),data.pop('slotsB')]);counts={}
    for i,(_,z,p) in enumerate(samples()):
        ix=[j%720 for a,l in report['rings'][i]['runs'] for j in range(a,a+l)];p=p[ix];seen=np.zeros(len(ix),bool)
        for k in ['blank','lands','split','eyes','windows','slots','bores']:
            now=~np.isfinite(radial(p,z,[slice_at(data[k],z)[0]]))
            if (seen&~now).any():raise ValueError('nonmonotone stage: '+k)
            counts[k]=counts.get(k,0)+int((now&~seen).sum());seen=now
        counts['afterBores']=counts.get('afterBores',0)+int((~seen).sum())
    d,q,_=nearest(np.array([v['point'] for v in report['hits']]),data['blank'])
    if max(d)>22.999:raise ValueError('blank inspection band too small')
    return dict(firstMiss=counts,preSeatAtSamePoints=d.tolist(),preSeatNearest=q.tolist())


if __name__=='__main__':
    arg=argparse.ArgumentParser();arg.add_argument('directory',type=Path);arg.add_argument('--plot',type=Path);args=arg.parse_args()
    report,front,back,meta=audit(args.directory)
    if (args.directory/'steps.zip').exists():report['stages']=stages(args.directory,report)
    print(json.dumps(report,indent=2),flush=True)
    if args.plot:plot(args.plot,report,front,back,meta)
