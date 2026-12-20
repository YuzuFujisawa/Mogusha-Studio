"""Blender --background --factory-startup --python-exit-code 1 -P this.py -- samples qa_check_dir"""
from pathlib import Path
import sys, math, json, gc
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

folder, qa_dir = map(Path, sys.argv[sys.argv.index('--')+1:][:2])
sys.path.insert(0, str(qa_dir))
import qa_check


def read(path, name):
    # Weld only numerically identical coordinates; no editing or automatic repairs.
    tri = np.fromfile(path, dtype='3<f4,(3,3)<f4,<u2', offset=84)['f1']
    v, idx = np.unique(tri.reshape(-1, 3), axis=0, return_inverse=True)
    f = idx.reshape(-1, 3)
    me = bpy.data.meshes.new(name)
    me.from_pydata(v.tolist(), [], f.tolist())
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    tree = BVHTree.FromPolygons(v.tolist(), f.tolist(), all_triangles=True)
    report = qa_check.run(objects=[name], profile='print', uv=False)
    assert report['ok'] and report['objects'][name]['tris'] == len(f)
    print(path, report['pass'], report['errors'], report['warnings'], report['skipped'],flush=True)
    return tree, report, tri.astype(float), f


def fit(trees):
    # Same ellipse perimeter and angles as rings103. Distances are 3-D, not radial clearance.
    t=np.arange(721)*math.pi/360
    rows=[]
    for ratio in [.75,.80,.85]:
        a,b=ratio,1
        scale=580/np.hypot(a*np.diff(np.cos(t)),b*np.diff(np.sin(t))).sum()
        a*=scale; b*=scale
        for dy in [0,-5,5]:
            for z in [-20,0,20,-15,-10,-5,5,10,15]:
                origin=Vector((0,20+dy,z))
                r=dict(dy=dy,z=z,ratio=ratio,width=2*a,length=2*b,misses=0,crossings=0,below20=0,
                       minimum=math.inf, sectors=[math.inf]*4)
                for i,u in enumerate(t[:-1]):
                    delta=Vector((a*math.cos(u),b*math.sin(u),0))
                    p=origin+delta
                    hits=[(tr.find_nearest(p),part) for part,tr in trees.items()]
                    (q,_,_,dist),name=min(hits,key=lambda h:h[0][3])
                    ray=[tr.ray_cast(origin,delta.normalized())[3] for tr in trees.values()]
                    if all(d is None for d in ray):r['misses']+=1
                    elif min(d for d in ray if d is not None)<=delta.length+1e-6:r['crossings']+=1
                    if dist<20:r['below20']+=1
                    s=((i+90)//180)%4
                    r['sectors'][s]=min(r['sectors'][s],dist)
                    if dist<r['minimum']:
                        r.update(minimum=dist,part=name,head=list(p),shell=list(q),degrees=i*.5)
                rows.append(r)
    return rows


def walls(tree,tri,f):
    normals=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    norms=np.linalg.norm(normals,axis=1)
    assert np.all(norms>0)
    normals/=norms[:,None]
    centers=tri.mean(axis=1)
    hits=np.full((len(tri),5),np.nan)
    for i,(p,n) in enumerate(zip(centers,normals)):
        direction=Vector(-n)
        q,normal,j,d=tree.ray_cast(Vector(p)+direction*.0001,direction)
        if q is None or j==i:continue
        # Reject shared edges/vertices from the opposing-face diagnostic, still record them.
        shared=bool(set(f[i]).intersection(f[j]))
        align=-np.dot(n,normals[j])
        back=tree.ray_cast(q-Vector(normals[j])*.0001,Vector(-normals[j]))[3] if align>=.95 and d<3 else None
        hits[i]=[d+.0001,align,j,shared,back+.0001 if back is not None else np.nan]
    return hits


for case in (('0','100','114') if __name__=='__main__' else ()):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.context.scene.unit_settings.scale_length=.001
    loc=folder/case
    trees={}; qa={}
    for part in ['front','back']:
        trees[part],qa[part],tri,f=read(loc/(part+'.stl'),part)
        hits=walls(trees[part],tri,f)
        np.save(loc/(part+'-rays.npy'),hits)
        print('Centroids, missed or self hits, nonshared near-opposing short:',len(tri),
              np.isnan(hits[:,0]).sum(),((hits[:,0]<3)&(hits[:,1]>=.95)&(hits[:,3]==0)).sum(),flush=True)
    rows=fit(trees)
    for dy in (0,-5,5):
        print('Fit',min((r for r in rows if r['dy']==dy and r['z']%20==0),key=lambda r:r['minimum']),flush=True)
    (loc/'blender.json').write_text(json.dumps(dict(blender=bpy.app.version_string,qa=qa,rings=rows),indent=2),encoding='utf-8')
    del trees,qa,hits,tri,f
    gc.collect()
