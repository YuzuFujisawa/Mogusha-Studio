"""2C-2A. Read a pair of actual --neck-audit-dir exports (NumPy only).
Use --plot FILE.png for a local rendering of the measured triangles.
"""
import argparse
import hashlib
import json
from pathlib import Path
import numpy as np

STL = np.dtype([('normal','<f4',(3,)),('xyz','<f4',(3,3)),('attr','<u2')])
EPS = 1e-4  # mm, classification tolerance for float32 STL coordinates


def dot(a,b):
    return np.einsum('...i,...i->...',a,b)


def closest(a,b):
    """Minimum between triangle sets. Test piercing, vertex/face, and all
    edge/edge features (including the boundaries of the parameter square).
    Use double precision. IDs in the result index the supplied subsets.
    """
    if not len(a) or not len(b):
        raise ValueError('Missing opposing wall')
    # A vertex pair gives an upper bound for AABB pruning.
    bound = np.linalg.norm(a[:,0,None]-b[None,:,0],axis=-1).min()+1e-8
    diff = np.maximum(a.min(1)[:,None]-b.max(1), b.min(1)-a.max(1)[:,None])
    ii,jj = np.where(np.linalg.norm(np.maximum(0,diff),axis=2)<=bound)
    A,B = a[ii],b[jj]
    best = [np.inf]

    def accept(p,q,ok=True,flip=False):
        d = np.where(ok,dot(p-q,p-q),np.inf)
        k = d.argmin()
        if d[k]<best[0]:
            v,w = (q[k],p[k]) if flip else (p[k],q[k])
            best[:] = [d[k],v,w,int(ii[k]),int(jj[k])]

    for P,Q,flip in [(A,B,False),(B,A,True)]:
        o,u,v = Q.transpose(1,0,2)
        u,v = u-o,v-o
        n = np.cross(u,v)
        nn = dot(n,n)
        if np.any(nn<=0):
            raise ValueError('Degenerate triangle')
        def inside(x):
            s = dot(np.cross(x-o,v),n)/nn
            t = dot(np.cross(u,x-o),n)/nn
            return (s>=-1e-11)&(t>=-1e-11)&(s+t<=1+1e-11)
        for i in range(3):
            p,r = P[:,i],P[:,(i+1)%3]
            h = dot(p-o,n)
            q = p-(h/nn)[:,None]*n
            accept(p,q,inside(q),flip)
            den = dot(p-r,n)
            t = np.divide(h,den,out=np.full_like(h,-1.),where=den!=0)
            hit = p+np.clip(t,0,1)[:,None]*(r-p)
            accept(hit,hit,(t>=0)&(t<=1)&inside(hit),flip)

    for i in range(3):
        p = A[:,i]
        u = A[:,(i+1)%3]-p
        for j in range(3):
            q = B[:,j]
            v = B[:,(j+1)%3]-q
            # Each vertex starts exactly one edge on each triangle.
            accept(p,q+np.clip(dot(p-q,v)/dot(v,v),0,1)[:,None]*v)
            accept(p+np.clip(dot(q-p,u)/dot(u,u),0,1)[:,None]*u,q)
            n = np.cross(u,v)
            nn = dot(n,n)
            den = np.where(nn>0,nn,1.)
            s = dot(np.cross(q-p,v),n)/den
            t = dot(np.cross(q-p,u),n)/den
            ok = (nn>0)&(s>=0)&(s<=1)&(t>=0)&(t<=1)
            accept(p+s[:,None]*u,q+t[:,None]*v,ok)
    d,p,q,i,j = best
    return dict(mm=float(np.sqrt(d)),xyz=[p.tolist(),q.tolist()],indices=[i,j])


def plane_segments(tri,d):
    # d is signed plane distance at each triangle vertex.
    active = (d.min(1)<0)&(d.max(1)>=0)
    tri,d = tri[active],d[active]
    i,j = np.where((d<0)!=np.roll(d<0,-1,axis=1))
    k = (j+1)%3
    f = d[i,j]/(d[i,j]-d[i,k])
    return (tri[i,j]+f[:,None]*(tri[i,k]-tri[i,j])).reshape(-1,2,3)


def read_part(folder,key,meta):
    path = folder/(key+'.stl')
    data = path.read_bytes()
    a = np.frombuffer(data,offset=84,dtype=STL)
    if len(a)!=int.from_bytes(data[80:84],'little'):
        raise ValueError('Bad STL count')
    t = a['xyz'].astype(float)
    y = meta['verticalY'] + (1 if key=='back' else -1)*meta['offsetPerPart']
    profile = np.array(meta['neckProfile']).T
    z = np.interp(y,*profile)
    return t,y,z,profile,dict(sha256=hashlib.sha256(data).hexdigest(),faces=len(a))


def patch(part,side):
    t,y,z,profile,_ = part
    # Include entire triangles whose bounding boxes touch this local box.
    lo,hi = sorted([78*side,100*side])
    ids = np.where(((t.max(1)>=[lo,y-4,z-7])&(t.min(1)<=[hi,y+4,z+7])).all(1))[0]
    tri = t[ids]
    n = np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    n /= np.linalg.norm(n,axis=1)[:,None]
    seam = np.max(abs(tri[:,:,1]-y),axis=1)<EPS
    # Tiny wall facets can have all three vertices on different profile
    # segments. A planar YZ cutter has no normal component along X.
    on_profile = np.max(abs(tri[:,:,2]-np.interp(tri[:,:,1],*profile)),axis=1)<EPS
    cap = on_profile & (abs(n[:,0])<.05)
    wall = ~(seam|cap)
    inner = wall & (side*n[:,0]<-.65)
    outer = wall & (side*n[:,0]>.65)
    if not np.array_equal(inner|outer,wall):
        raise ValueError('Unclassified facet; inspect patch before reporting')
    minimum = closest(tri[outer],tri[inner])
    i,j = minimum.pop('indices')
    minimum['stlFaces'] = [int(ids[outer][i]),int(ids[inner][j])]
    minimum['opposingCos'] = float(-n[outer][i]@n[inner][j])
    # Also constrain the search to wall facets touching the first mm
    # of the mating face, to localize the end separately from the band.
    end = ((abs(tri[:,:,1]-y)<EPS)&(tri[:,:,2]<=z+1)).any(1)
    end_distance = closest(tri[outer & end],tri[inner & end])
    oi,ij = end_distance.pop('indices')
    end_distance['stlFaces'] = [int(ids[outer & end][oi]),int(ids[inner & end][ij])]
    land = tri[seam]
    bottom = land[abs(land[:,:,2]-z)<EPS]
    x = side*bottom[:,0]
    if not len(x) or not len(tri[cap]):
        raise ValueError('Missing joint end')
    seam_y = float(bottom[0,1])
    seam_z = float(bottom[0,2])
    info = dict(wall=minimum,endWall=end_distance,outerFaces=int(outer.sum()),innerFaces=int(inner.sum()),
                endY=seam_y,endZ=seam_z,endWidthX=float(np.ptp(x)),
                endRangeX=[float(x.min()),float(x.max())],
                nearProfileWallFaces=int((on_profile & wall).sum()))
    return dict(info=info,tri=tri,cap=tri[cap],seam=land,outer=tri[outer],inner=tri[inner])


def radial(cap,side,deg):
    a = np.radians(deg)
    d = side*cap[:,:,0]*np.cos(a)-(cap[:,:,1]-20)*np.sin(a)
    seg = plane_segments(cap,d)
    if not len(seg):
        return dict(length=0.)
    pts = seg.reshape(-1,3)
    r = pts[:,0]*side
    ends = pts[[r.argmin(),r.argmax()]]
    return dict(length=float(np.linalg.norm(seg[:,1]-seg[:,0],axis=1).sum()),
                ends=ends.tolist())


def contains_point(tri,p):
    """Test surface membership via plane residual and barycentric coordinates."""
    a,b,c = tri.transpose(1,0,2)
    u,v=b-a,c-a
    n=np.cross(u,v)
    nn=dot(n,n)
    h=np.abs(dot(p-a,n))/np.sqrt(nn)
    s=dot(np.cross(p-a,v),n)/nn
    t=dot(np.cross(u,p-a),n)/nn
    return bool(np.any((h<1e-6)&(s>=-1e-7)&(t>=-1e-7)&(s+t<=1+1e-7)))


def render(path,parts,info):
    """Orthographic projections of measured STL triangles, positive X side."""
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from matplotlib.collections import PolyCollection
    from matplotlib import font_manager
    if any(f.name=='Noto Sans CJK JP' for f in font_manager.fontManager.ttflist):
        plt.rcParams['font.family']='Noto Sans CJK JP'
    ink='#142d43'
    colors=['#157f79','#426ca8']
    f,b=parts
    end=info['back']
    x0,x1=end['endRangeX']
    y=end['endY']
    trace=info['rearRadial']['75']
    fig,axes=plt.subplots(1,2,figsize=(11,5.9))
    fig.subplots_adjust(top=.75,bottom=.18,left=.08,right=.97,wspace=.28)
    fig.text(.055,.906,'颈口接缝  /  实际 STL 局部投影',fontsize=19,color=ink,weight='bold')
    fig.text(.055,.845,'默认闭口  ·  +X 侧  ·  光固化与 FDM 接缝尺寸一致  ·  单位 mm',fontsize=11,color='#455d71')
    for ax in axes:
        ax.set_aspect('equal')
        ax.set_facecolor('#f2f6f9')
        ax.tick_params(labelsize=9,colors='#526b82',length=0,pad=6)
        for spine in ax.spines.values():
            spine.set_visible(False)
    ax,side=axes
    ax.set_title('俯视切缘   /   X–Y',loc='left',pad=12,color=ink)
    side.set_title('侧视切缘   /   Y–Z',loc='left',pad=12,color=ink)
    for part,color in zip(parts,colors):
        xy=part['cap'][:,:,:2]
        ax.add_collection(PolyCollection(xy,facecolors=color,edgecolors=color,linewidths=.4))
        yz=part['tri'][:,:,1:]
        side.add_collection(PolyCollection(yz,facecolors=color,edgecolors=color,linewidths=.4))
    ax.set_xlim(84.6,90.55)
    ax.set_ylim(41.35,46.15)
    ax.text(86.35,44.24,'后壳',color='white',fontsize=11)
    ax.text(86.35,42.78,'前壳',color='white',fontsize=11)
    ax.plot([x0,x1],[y,y],color=ink,lw=2)
    ax.plot([x0,x1],[y,y],'o',color=ink,ms=4)
    ax.text((x0+x1)/2,y-.25,f"端宽 {x1-x0:.3f}",ha='center',va='center',color=ink,fontsize=10)
    pts=np.array(trace['ends'])
    ax.plot(*pts[:,:2].T,'o-',color='#ffad45',lw=3,ms=5)
    ax.annotate(f"75° 斜截线\n实长 {trace['length']:.3f}",xy=pts[:,:2].mean(0),xytext=(89.55,45.23),
                ha='center',color=ink,fontsize=10,arrowprops=dict(arrowstyle='->',color=ink))
    yf,zf=info['front']['endY'],info['front']['endZ']
    zb=end['endZ']
    side.set_xlim(41.85,45.25)
    side.set_ylim(-81.3,-78.55)
    side.plot([yf,y],[zf,zb],'o',color='#ffad45',ms=6)
    side.annotate('',xy=(yf,-79.2),xytext=(y,-79.2),arrowprops=dict(arrowstyle='<->',color=ink,shrinkA=0,shrinkB=0))
    side.text((yf+y)/2,-79.02,f"间隙 {y-yf:.3f}",ha='center',color=ink,fontsize=10,
              bbox=dict(facecolor='white',edgecolor='none',pad=2))
    side.text(42.34,-79.66,'前壳',color='white',fontsize=11)
    side.text(44.4,-79.66,'后壳',color='white',fontsize=11)
    for yi,zi in [(yf,zf),(y,zb)]:
        side.plot([yi,(yf+y)/2],[zi,zi],color=ink,ls='--',lw=1)
    side.text((yf+y)/2,-80.56,f"后缘低 {zf-zb:.3f}",ha='center',color=ink,fontsize=11)
    fig.text(.055,.066,'橙色短线从分壳面延伸到外壁。端宽沿 X 轴测量，壁厚另用内外壁三角面之间的三维最短距离复核。',color='#455d71',fontsize=10)
    fig.savefig(path,dpi=150)
    plt.close(fig)


def joint(front,back,side):
    a,b = front['info'],back['info']
    sep = closest(front['tri'],back['tri'])
    del sep['indices']
    # Independent gap bound from disjoint Y intervals. Also measure
    # the landing overlap in the XZ projection at common heights.
    bound = float(back['tri'][:,:,1].min()-front['tri'][:,:,1].max())
    z = max(a['endZ'],b['endZ'])
    spans=[]
    for dz in np.linspace(.001,5,101):
        ranges=[]
        for part in [front,back]:
            seam=part['seam']
            seg=plane_segments(seam,seam[:,:,2]-z-dz)
            x=side*seg[:,:,0]
            intervals = np.sort(x,axis=1)
            intervals = intervals[intervals[:,0].argsort()]
            if not len(intervals) or np.any(intervals[1:,0]>np.maximum.accumulate(intervals[:-1,1])+EPS):
                raise ValueError('Discontinuous mating face')
            ranges.append([x.min(),x.max()])
        spans.append(min(h for l,h in ranges)-max(l for l,h in ranges))
    # Use all nearby cap triangles for the short radial trace at the seam.
    rays = {str(d):radial(back['cap'],side,d) for d in [74.5,74.75,75,75.25]}
    r = rays['75']
    if not r['length'] or abs(r['ends'][0][1]-b['endY'])>EPS:
        raise ValueError('75 degree trace does not start on the split')
    p,q=np.array(r['ends'])
    if not (contains_point(back['seam'],p) and contains_point(back['outer'],q)):
        raise ValueError('Trace endpoints do not lie on joint and exterior')
    if contains_point(back['inner'],p) or contains_point(back['inner'],q):
        raise ValueError('Trace touches the inner wall')
    r['contacts']=['split','outer']
    if bound<=0 or abs(sep['mm']-bound)>EPS or min(spans)<=0:
        raise ValueError('Joint separation/overlap requires review')
    return dict(front=a,back=b,separation=sep,yGapBound=bound,
                rearMinusFrontZ=b['endZ']-a['endZ'],minProjectedOverlapX=float(min(spans)),
                rearRadial=rays)


def inspect(folder):
    m = json.loads((folder/'results.json').read_text())['meta']
    raw = [read_part(folder,k,m) for k in ['front','back']]
    out = dict(backTarget=m['rearW0']['backTargetMm'],frontSTL=raw[0][-1],backSTL=raw[1][-1])
    for side in [-1,1]:
        f,b = [patch(t,side) for t in raw]
        out[str(side)]=joint(f,b,side)
    return out,(f,b)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('resin',type=Path)
    parser.add_argument('fdm',type=Path)
    parser.add_argument('--plot',type=Path)
    args=parser.parse_args()
    a,pa=inspect(args.resin)
    b,_=inspect(args.fdm)
    if [a['backTarget'],b['backTarget']]!=[3,2]:
        raise ValueError('Expected resin then FDM')
    for side in ['-1','1']:
        for key in ['front','back']:
            for label in ['endRangeX','endZ','endY']:
                np.testing.assert_allclose(a[side][key][label],b[side][key][label],rtol=0,atol=EPS)
            if min(a[side][key]['wall']['mm'],b[side][key]['wall']['mm'])<3:
                raise ValueError('Protected joint wall below 3 mm')
    if args.plot:
        render(args.plot,pa,a['1'])
    print(json.dumps(dict(resin=a,fdm=b),indent=2,allow_nan=False))
