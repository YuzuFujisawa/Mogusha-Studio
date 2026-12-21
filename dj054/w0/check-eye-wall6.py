"""2C-2B. Verify the actual default front STL against the original cutting tools.
Run after check-closed6.mjs --print --regions --neck-audit-dir=PATH.
"""
import argparse
import hashlib
import json
import runpy
from pathlib import Path
from collections import defaultdict
import numpy as np

geometry = runpy.run_path(str(Path(__file__).with_name('check-neck-joint6.py')))
closest = geometry['closest']
plane_segments = geometry['plane_segments']
contains_point = geometry['contains_point']
REGIONS = {'眼眶附近':'eye', '视窗附近':'port'}
EPS = .0001


def check(ok, message):
    if not ok:
        raise ValueError(message)


def point_segment(points, starts, ends):
    v = ends-starts
    d = points[:,None,:]-starts
    den = (v*v).sum(1)
    s = (d*v).sum(2)/np.where(den>0,den,1)
    return np.linalg.norm(d-np.clip(s,0,1)[:,:,None]*v,axis=2).min(1)


def tool_error(points, triangles):
    """Point-to-triangle distances using plane foot if inside, edges otherwise."""
    a,b,c = triangles.transpose(1,0,2)
    u,v = b-a,c-a
    n = np.cross(u,v)
    nn = (n*n).sum(1)
    check((nn>0).all(),'Degenerate cutter')
    def distances(q):
        d = q[:,None,:]-a
        s = np.einsum('ijk,jk->ij',d,np.cross(v,n))/nn
        t = np.einsum('ijk,jk->ij',d,np.cross(n,u))/nn
        h = abs(np.einsum('ijk,jk->ij',d,n))/np.sqrt(nn)
        best = np.where((s>=0)&(t>=0)&(s+t<=1),h,np.inf).min(1)
        for x,y in [(a,b),(b,c),(c,a)]:
            best = np.minimum(best,point_segment(q,x,y))
        return best
    return max(distances(points[i:i+100]).max() for i in range(0,len(points),100))


def distance(tri, ids, other):
    out = closest(tri[ids],tri[other])
    i,j = out.pop('indices')
    out['faces'] = [int(ids[i]),int(other[j])]
    return out


def ring(edges, vertices, outline):
    """Verify a single closed contour; measure both directions in XZ."""
    links = defaultdict(set)
    for a,b in edges:
        links[a].add(b)
        links[b].add(a)
    check(links and all(len(v)==2 for v in links.values()),'Open or branching rim')
    seen,stack = set(),[next(iter(links))]
    while stack:
        a = stack.pop()
        if a not in seen:
            seen.add(a)
            stack.extend(links[a]-seen)
    check(len(seen)==len(links)==len(edges),'Disconnected or repeated rim')
    xz = vertices[np.array(edges)][:,:,[0,2]]
    d = point_segment(xz[:,0],outline,np.roll(outline,-1,axis=0))
    e = point_segment(outline,xz[:,0],xz[:,1])
    err = float(max(d.max(),e.max()))
    check(err<EPS,'Rim does not follow design contour')
    return dict(edges=len(edges),maxVertexErrorXZ=err)


def opening(tri,n,vertices,index,side,kind,r):
    outline = np.array(r['loops'][kind])*[side,-1]
    # The default eye is a Y extrusion. The window widens along the actual
    # sculpt, and its inner contour follows the sixth ring of the tool.
    if kind=='port':
        tool = r['portTools'][str(side)]
        v = np.array(tool['v']).reshape(-1,3)
        tool_faces = v[np.array(tool['f']).reshape(-1,3)]
        levels = v.reshape(7,len(outline),3)[:,:,[0,2]]
        inner = levels[-1]
        offsets = np.linalg.norm(levels-levels[0],axis=2)
        check((np.diff(offsets,axis=0)>=-EPS).all(),'Flare reverses')
        check(abs(offsets[-1]-r['viewport']['flare']).max()<EPS,'Incorrect flare')
    else:
        inner = outline
    centers = tri.mean(1)
    # Separate the through-wall surfaces from the skin by normal direction.
    # Verify every candidate against the cutter and both rim boundaries.
    area = ((centers[:,[0,2]]>=outline.min(0)-1)&
            (centers[:,[0,2]]<=outline.max(0)+1)).all(1)&(centers[:,1]<-50)
    ids = np.flatnonzero(area & (abs(n[:,1])<.55))
    pts = np.vstack([vertices[np.unique(index[ids])],centers[ids]])
    if kind=='port':
        error = tool_error(pts,tool_faces)
    else:
        error = point_segment(pts[:,[0,2]],outline,np.roll(outline,-1,axis=0)).max()
    check(error<EPS,f'{side} {kind} tool residual {error}')
    # Actual binary STL edges, joined by exact float32 positions.
    near = np.flatnonzero(np.isin(index,np.unique(index[ids])).any(1))
    walls = set(ids)
    skin = np.setdiff1d(near,ids)
    check((abs(n[skin,1])>.55).all(),'Unclassified adjacent face')
    ext,ins = skin[n[skin,1]<0],skin[n[skin,1]>0]
    adj = defaultdict(list)
    for i in near:
        a,b,c = index[i]
        for j,k in [(a,b),(b,c),(c,a)]:
            adj[tuple(sorted((j,k)))].append(i)
    rims = [[],[]]
    folds = []
    for edge,neighbors in adj.items():
        if not walls.intersection(neighbors):
            if len(neighbors)==2:
                a,b = neighbors
                folds.append(np.degrees(np.arccos(np.clip(n[a]@n[b],-1,1))))
            continue
        check(len(neighbors)==2,'Nonmanifold opening wall')
        inside = [i for i in neighbors if i not in walls]
        if inside:
            rims[int(n[inside[0],1]>0)].append(edge)
    stats = dict(cutFaces=len(ids),maxToolResidual=float(error),
                 outer=ring(rims[0],vertices,outline),inner=ring(rims[1],vertices,inner),
                 adjacentSkinMin=distance(tri,ext,ins),maxAdjacentSkinTurnDeg=float(max(folds)))
    if kind=='port':
        stats['flareOffsetsMm'] = offsets.mean(1).tolist()
    return ids,stats


def inspect(folder):
    r = json.loads((folder/'results.json').read_text())
    raw = (folder/'front.stl').read_bytes()
    stl = np.frombuffer(raw,offset=84,dtype=geometry['STL'])
    check(len(stl)==int.from_bytes(raw[80:84],'little'),'Invalid STL length')
    tri = stl['xyz'].astype(float)
    n = np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    n /= np.linalg.norm(n,axis=1)[:,None]
    vertices,index = np.unique(tri.reshape(-1,3),axis=0,return_inverse=True)
    index = index.reshape(-1,3)
    region = np.full(len(tri),'',dtype='U8')
    stats = dict(sha256=hashlib.sha256(raw).hexdigest(),triangles=len(tri),
                 viewport=r['viewport'],sides={},warnings=[])
    for side in [-1,1]:
        s = stats['sides'][str(side)] = {}
        holes = {}
        for kind in ['eye','port']:
            ids,s[kind] = opening(tri,n,vertices,index,side,kind,r)
            holes[kind] = ids
            region[ids] = kind
        s['eyeToPort3D'] = distance(tri,holes['eye'],holes['port'])
    warnings = r['parts']['front']['wall']['thinSamples']
    for w in warnings:
        if w['region'] not in REGIONS:
            continue
        kind = REGIONS[w['region']]
        i,j = w['sourceFace'],w['targetFace']
        p,q = np.array(w['position']),np.array(w['hit'])
        check(contains_point(tri[[i]],p) and contains_point(tri[[j]],q),'Ray endpoint off facet')
        check(abs(np.linalg.norm(p-q)-w['distance'])<EPS,'Ray length mismatch')
        check(sorted([region[i],region[j]])==['',kind],'Unexpected wall pair')
        hole,skin = (i,j) if region[i] else (j,i)
        shared = bool(set(index[i]) & set(index[j]))
        check(shared==w['sharedVertex'] and n[skin,1]<-.55,'Unexpected adjacency')
        # 6 mm box around both endpoints in XZ, including whole triangles.
        # Exclude all cutter faces, then search opposing continuous shell walls.
        lo,hi = np.minimum(p,q)-6,np.maximum(p,q)+6
        lo[1],hi[1] = -160,-50
        near = (tri.max(1)>=lo).all(1)&(tri.min(1)<=hi).all(1)&(region=='')
        check((abs(n[near,1])>.55).all(),'Ambiguous wall classification')
        d = distance(tri,np.flatnonzero(near&(n[:,1]<0)),np.flatnonzero(near&(n[:,1]>0)))
        stats['warnings'].append(dict(opening=kind,rayMm=w['distance'],sourceFace=i,
            targetFace=j,cutFace=hole,sharedVertex=shared,source=p.tolist(),hit=q.tolist(),
            localSkinMin=d))
    for kind,count in [('eye',5),('port',6)]:
        rows=[w for w in stats['warnings'] if w['opening']==kind]
        check(len(rows)==count,'Expected default P6_CASE=100 warnings for '+kind)
        if min(w['localSkinMin']['mm'] for w in rows)<3:
            raise ValueError(kind+' warning patch below target')
        if min(side[kind]['adjacentSkinMin']['mm'] for side in stats['sides'].values())<3:
            raise ValueError(kind+' adjacent wall below target')
    stats['backTargetMm']=r['meta']['rearW0']['backTargetMm']
    return stats,tri,region


def section(tri,region,w):
    """Plane through the real QA ray and parallel to model Y."""
    p,q=np.array(w['source']),np.array(w['hit'])
    u=q-p
    u[1]=0
    u/=np.linalg.norm(u)
    if w['cutFace']==w['targetFace']:
        u=-u  # orient the material to the right
    axis=np.array([u[2],0,-u[0]])
    mask=((tri.max(1)>=p-10)&(tri.min(1)<=p+10)).all(1)
    local=tri[mask]-p
    d=local@axis
    cut=region[mask]==w['opening']
    segs=[]
    for use in [~cut,cut]:
        s=plane_segments(local[use],d[use])
        segs.append(np.stack([s@u,s[:,:,1]],axis=-1))
    ray=np.array([[0,0],[(q-p)@u,(q-p)[1]]])
    check(abs(np.linalg.norm(ray[1])-w['rayMm'])<EPS,'Section changed ray length')
    for point,segments in zip(ray if w['cutFace']==w['targetFace'] else ray[::-1],segs):
        check(point_segment(point[None],segments[:,0],segments[:,1])[0]<EPS,'Section misses endpoint')
    return segs,ray


def plot(path,stats,tri,region):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from matplotlib.collections import LineCollection,PolyCollection
    from matplotlib import font_manager
    if any(f.name=='Noto Sans CJK JP' for f in font_manager.fontManager.ttflist):
        plt.rcParams['font.family']='Noto Sans CJK JP'
    ink='#172f48'
    teal='#08796e'
    blue='#406db1'
    orange='#ce510f'
    fig=plt.figure(figsize=(11,8.2))
    fig.text(.055,.942,'眉窗和眼眶  /  实际 STL 截面复核',color=ink,fontsize=20,weight='bold')
    fig.text(.055,.893,'默认闭口   ·   AS1 细眉窗   ·   正面投影和原始警告位置   ·   单位 mm',color='#465f77',fontsize=11)
    top=fig.add_axes([.055,.50,.89,.35])
    top.set_aspect('equal')
    top.axis('off')
    for kind,c in [('port',teal),('eye',blue)]:
        wall=tri[region==kind][:,:,[0,2]]
        top.add_collection(PolyCollection(wall,facecolors=c,edgecolors=c,linewidths=.9 if kind=='eye' else .35))
    for w in stats['warnings']:
        x,_,z=w['source']
        top.scatter(x,z,c=orange,s=25,edgecolors='white',linewidths=.6,zorder=3)
    top.set_xlim(-86,86)
    top.set_ylim(-78,-15)
    top.text(0,-47,'眉窗  6 处',ha='center',fontsize=12,color=teal)
    top.text(0,-54,'眼眶  5 处',ha='center',fontsize=12,color=blue)
    for j,(kind,color,name) in enumerate([('port',teal,'眉窗扩口'),('eye',blue,'眼眶直孔')]):
        subset=[w for w in stats['warnings'] if w['opening']==kind]
        w=min(subset,key=lambda w:w['rayMm'])
        ax=fig.add_axes([.055+.465*j,.125,.425,.285])
        segs,ray=section(tri,region,w)
        for group,col in zip(segs,[ink,color]):
            ax.add_collection(LineCollection(group,colors=col,linewidths=2.5))
        ax.plot(*ray.T,'o-',color=orange,lw=2,ms=4)
        ax.set_aspect('equal')
        ax.set_facecolor('#eff4f8')
        ax.set_xlim(-4.8,6.2)
        ax.set_ylim(4.85,-1.35)
        ax.set_xticks([])
        ax.set_yticks([])
        for spine in ax.spines.values():
            spine.set_visible(False)
        ax.set_title(name+'   /   最短报警线段 %.3f mm'%w['rayMm'],fontsize=12,color=ink,loc='left',pad=10)
        ax.annotate('短读数',xy=ray.mean(0),xytext=(-2.25,1.55) if kind=='port' else (-3.8,-.65),color=orange,fontsize=10,
                    arrowprops=dict(arrowstyle='->',color=orange))
        ax.plot([-4.25,-3.25],[4.2,4.2],lw=2,color=ink)
        ax.text(-3.75,3.85,'1 mm',ha='center',color=ink,fontsize=9)
    fig.text(.055,.05,'深色线为壳面，彩色线为孔壁。橙色线段连接孔壁与外表面。三维测得孔缘邻近内外壁的最小距离为 %.3f mm。'%
             min(k[g]['adjacentSkinMin']['mm'] for k in stats['sides'].values() for g in ['port','eye']),color='#465f77',fontsize=10)
    fig.savefig(path,dpi=150)
    plt.close(fig)


def canonical(tri):
    """Preserve exact coordinates and winding. Allow face order and cyclic permutations."""
    a=tri.astype('<f4').reshape(-1,3,3)
    start=np.lexsort((a[:,:,2],a[:,:,1],a[:,:,0]),axis=1)[:,0]
    faces=a[np.arange(len(a))[:,None],(start[:,None]+np.arange(3))%3]
    return np.sort(faces.reshape(-1,9).view('V36').ravel())


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path)
    parser.add_argument('--plot',type=Path)
    parser.add_argument('--compare',type=Path,help='paired FDM export directory')
    args=parser.parse_args()
    result,tri,region=inspect(args.folder)
    for w in result['warnings']:
        section(tri,region,w)
    if args.compare:
        other,other_tri,other_region=inspect(args.compare)
        for w in other['warnings']:
            section(other_tri,other_region,w)
        check([result['backTargetMm'],other['backTargetMm']]==[3,2],'Expected resin then FDM')
        check(np.array_equal(canonical(tri),canonical(other_tri)),'Front geometry changed')
        for a,b in zip(result['warnings'],other['warnings'],strict=True):
            for k in ['opening','sharedVertex','source','hit','rayMm']:
                check(a[k]==b[k],'Warning samples differ')
            check(a['localSkinMin']['xyz']==b['localSkinMin']['xyz'],'Minimum coordinates differ')
            a['fdmLocalFaces']=b['localSkinMin']['faces']
        check(other['viewport']==result['viewport'],'Different apertures')
        for key in ['-1','1']:
            for kind in ['port','eye']:
                a,b=[x['sides'][key][kind] for x in (result,other)]
                check(a['outer']==b['outer'] and a['inner']==b['inner'],'Rim mismatch')
                a['fdmAdjacentFaces']=b['adjacentSkinMin']['faces']
                check(abs(a['adjacentSkinMin']['mm']-b['adjacentSkinMin']['mm'])<EPS,'Wall mismatch')
            check(result['sides'][key]['eyeToPort3D']['xyz']==other['sides'][key]['eyeToPort3D']['xyz'],'Gap mismatch')
        result['comparedFrontSHA256']=other['sha256']
    if args.plot:
        plot(args.plot,result,tri,region)
    print(json.dumps(result,indent=2,allow_nan=False))
