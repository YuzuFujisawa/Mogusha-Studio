"""Convex translation sweep of the same 580 mm proxy, with a pitch discretization reserve."""
from position import HERE,RATIOS,band,mn,mr,np,math,json,sys,Path,itertools
from scipy.spatial import ConvexHull


def hull(head,deg,center):
    t=math.radians(deg); c=math.cos(t); s=math.sin(t)
    pp=mn.getNumpyVerts(head)@np.array([[1,0,0],[0,c,s],[0,-s,c]])
    corners=np.array(list(itertools.product([-2,2],[15+center,25+center],[-5,5])))
    pts=np.vstack([pp+x for x in corners]);h=ConvexHull(pts)
    # Orient the boundary outward; drop points inside the hull, including coplanar ones.
    f=h.simplices.copy();a,b,d=pts[f].transpose(1,0,2)
    flip=(np.cross(b-a,d-a)*h.equations[:,:3]).sum(1)<0
    f[flip]=f[flip,::-1]
    ids,fc=np.unique(f,return_inverse=True)
    result=mn.meshFromFacesVerts(fc.reshape(-1,3).astype('i'),pts[ids].astype('f'))
    assert result.topology.numValidFaces()==len(f) and not result.topology.findHoleRepresentiveEdges().size()
    return result


def verify(parts,center):
    out=[]
    for r in RATIOS:
        head=band(r)
        for pitch in np.arange(-2,2.01,.5):
            h=hull(head,pitch,center)
            gaps=[math.sqrt(mr.findDistance(m,h).distSq) for m in parts]
            out.append(dict(ratio=r,pitch=pitch,gaps=gaps))
    # Every point at radius <=107 mm rotates by <=0.25 degrees to a sampled pose.
    margin=2*107*math.sin(math.radians(.25)/2)
    return dict(center=center,samples=out,rotationReserve=margin,
                lowerEstimate=min(min(x['gaps']) for x in out)-margin)


if __name__=='__main__':
    parts=[mr.loadMesh(str(Path(sys.argv[1])/(key+'.stl'))) for key in ('front','back')]
    data=verify(parts,8)
    print(data['lowerEstimate'],[min(v['gaps'][i] for v in data['samples']) for i in range(2)])
    (HERE/'envelope.json').write_text(json.dumps(data,indent=1)+'\n',encoding='utf8',newline='\n')
