"""Run with Blender -b --factory-startup --python-exit-code 1 -P ... -- dir QA_DIR glob"""
from pathlib import Path
import sys, json
import numpy as np
import bpy
sys.path.insert(0,str(Path(__file__).resolve().parent))
from a2_blender import read, walls, folder

for path in sorted(folder.glob(sys.argv[-1])):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC'
    bpy.context.scene.unit_settings.scale_length=.001
    tree,qa,tri,f=read(path,path.stem)
    hits=walls(tree,tri,f)
    t,align,other,shared,reverse=hits.T
    opp=(align>=.95)&(shared==0)
    qa['rays']=dict(count=len(t),unresolved=int(np.isnan(t).sum()),opposing=int(opp.sum()),
                    minimumOpposing=float(t[opp].min()),below3Opposing=int(((t<3)&opp).sum()),
                    below3AllAccepted=int(((align>=.5)&(t<3)).sum()))
    if path.stem in ('front','insert'):
        low=np.flatnonzero(opp&(t<3));p=tri[low].mean(1)
        if len(low):
            i=low[t[low].argmin()];o=tri[i].mean(0);j=int(other[i]);a,b,c=tri[i]
            n=np.cross(b-a,c-a);n/=np.linalg.norm(n)
            qa['rays']['low']=dict(bounds=[p.min(0).tolist(),p.max(0).tolist()],source=int(i),target=j,
                start=o.tolist(),end=(o-n*t[i]).tolist(),alignment=align[i],reverse=float(reverse[i]) if np.isfinite(reverse[i]) else None,
                reverseBelow3=int((reverse[low]<3).sum()),reverseMiss=int(np.isnan(reverse[low]).sum()))
            print(path,qa['rays']['low'],flush=True)
            np.save(path.with_suffix('.low.npy'),np.c_[p,t[low],align[low],reverse[low]])
    print(path,qa['rays'],flush=True)
    path.with_suffix('.qa.json').write_text(json.dumps(qa,indent=1)+'\n',encoding='utf8',newline='\n')
    del tree,hits,tri,f
