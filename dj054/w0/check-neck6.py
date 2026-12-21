# Actual binary STL section audit; requires NumPy and Matplotlib. All outputs stay in the supplied directory.
import json, numpy as np
import sys, os
if len(sys.argv)!=2: raise SystemExit("usage: python check-neck6.py <offline audit directory>")
os.chdir(sys.argv[1])
r=json.load(open('results.json')); profile=np.array(r['meta']['neckProfile']); plane=np.array(r['meta']['plane'])
def load(key):
 a=np.fromfile(key+'.stl',offset=84,dtype=[('n','<f4',(3,)),('p','<f4',(3,3)),('a','<u2')]); t=a['p'].astype(float); n=a['n'].astype(float)
 off=t[:,:,2]-np.interp(t[:,:,1],*profile.T)
 # The cutter is extruded along X. At a profile knot a skinny wall
 # triangle can have three rim vertices without lying on the cut.
 cap=(np.max(abs(off),axis=1)<.0001)&(abs(n[:,0])<.05)
 use=(off.min(1)<25)&(off.max(1)>-.01)&(t[:,:,2].min(1)<-65)
 return t,n,cap,use
def slice_at(t,n,cap,use,angle):
 th=np.radians(angle);rad=np.array([np.sin(th),np.cos(th),0]); side=np.array([rad[1],-rad[0],0.])
 z=t[use]-[0,20,0]; ids=np.flatnonzero(use); d=z@side
 cross=(d.min(1)<0)&(d.max(1)>0)
 z,d,ids=z[cross],d[cross],ids[cross]
 mask=(d>=0)!=np.roll(d>=0,-1,axis=1)
 i,j=np.where(mask)
 if not len(i):return np.empty((0,2,2)), np.empty((0,3)),np.empty(0,bool)
 a=z[i,j];b=z[i,(j+1)%3]; ratio=d[i,j]/(d[i,j]-d[i,(j+1)%3]);v=a+(b-a)*ratio[:,None]
 seg=np.c_[v@rad,v[:,2]].reshape(-1,2,2)
 ok=(seg[:,:,0].min(1)>35)&(np.linalg.norm(seg[:,1]-seg[:,0],axis=1)>1e-8)
 return seg[ok],n[ids[ok]],cap[ids[ok]]
def off_at(v,angle):
 return v[...,1]-np.interp(20+v[...,0]*np.cos(np.radians(angle)),*profile.T)
def cross_offset(seg,angle,h):
 # Intersect the section segments with the exact piecewise-linear cutter profile translated +h in Z.
 out=[]
 c=np.cos(np.radians(angle))
 for i,(a,b) in enumerate(seg):
  if abs(a[0]-b[0])<1e-10:
   oa,ob=off_at(np.array([a,b]),angle)-h
   if oa*ob<=0:out.append((a[0],i))
   continue
  ends=[0.,1.]
  if abs(c)>1e-10:
   k=((profile[:,0]-20)/c-a[0])/(b[0]-a[0])
   ends.extend(k[(k>0)&(k<1)])
  t=np.array(sorted(ends)); pts=a+t[:,None]*(b-a); d=off_at(pts,angle)-h
  for j in np.flatnonzero((d[:-1]<0)!=(d[1:]<0)):
   u=d[j]/(d[j]-d[j+1]);out.append((pts[j,0]+u*(pts[j+1,0]-pts[j,0]),i))
 out.sort()
 groups=[]
 for x,i in out:
  if not groups or abs(x-groups[-1][0])>1e-5:groups.append((x,i))
 return groups
def section_metrics(seg,n,cap,angle,key):
 th=np.radians(angle);rad=np.array([np.sin(th),np.cos(th),0])
 sign=-n[:,2] if key=="front" and abs(angle)>125 else n@rad
 # Front chin underside uses Z-facing normals (radial normals are nearly tangent).
 # Opposed exterior/interior branches. Cap is excluded. Only independently
 # measured pairs with normals cosine >= .95 and hits away from the cut/seam.
 ext=(sign>.35)&~cap; inner=(sign<-.35)&~cap
 out=[]
 for h in [.25,.5,1,2,3,4,5,6,8,10,12]:
  xs=cross_offset(seg,angle,h)
  if len(xs)==2:
   (a,i),(b,j)=xs
   if inner[i] and ext[j]:
    za,zb=np.interp(20+np.array([a,b])*np.cos(th),*profile.T)+h
    out.append({'h':h,'radial':b-a,'chord':float(np.hypot(b-a,zb-za)),'a':a,'b':b,'cos':float(-n[i]@n[j])})
 # 2D Euclidean section distance, constrained to near-opposed true wall facets and source within 0.05-12 mm above neck.
 nearest=[]
 if ext.any() and inner.any():
  inn=seg[inner];nn=n[inner]; v=inn[:,1]-inn[:,0]; den=(v*v).sum(1)
  for x,normal in zip(seg[ext],n[ext]):
   L=np.linalg.norm(x[1]-x[0]);samples=np.linspace(x[0],x[1],max(2,int(np.ceil(L/.25))+1))
   for p in samples:
    h=off_at(p,angle)
    if not 0.05<=h<=12:continue
    k=np.clip(((p-inn[:,0])*v).sum(1)/den,0,1)
    q=inn[:,0]+k[:,None]*v
    d=np.linalg.norm(q-p,axis=1)
    valid=(-nn@normal>=.95)&(off_at(q,angle)>=.05)
    if valid.any():
     j=np.argmin(np.where(valid,d,np.inf));nearest.append((float(d[j]),float(h),p.tolist(),q[j].tolist()))
 return out,nearest
if __name__=='__main__':
 import matplotlib
 matplotlib.use('Agg')
 import matplotlib.pyplot as plt
 from matplotlib.collections import LineCollection
 results={}
 for key in ['front','back']:
  t,n,cap,use=load(key); warnings=[w for w in r['parts'][key]['wall']['thinSamples'] if w['region']=='颈口附近']
  # All sampled original rays checked directly against the actual cap facets.
  expected={'front':55,'back':15} if r['meta'].get('fdm6') else {'front':53,'back':33}
  assert len(warnings)==expected[key]
  assert all(bool(cap[w['sourceFace']]) != bool(cap[w['targetFace']]) for w in warnings)
  for w in warnings:
   p,q=np.array(w['position']),np.array(w['hit'])
   assert abs(np.linalg.norm(q-p)-w['distance'])<.001
   for point,index in [(p,w['sourceFace']),(q,w['targetFace'])]:
    assert abs((point-t[index,0])@n[index])<.001

  angles=np.arange(-179.75,180,1.)
  results[key]={'angles':[],'ray_count':len(warnings),'cap_ray_count':sum(cap[w['sourceFace']] or cap[w['targetFace']] for w in warnings)}
  for angle in angles:
   seg,sn,sc=slice_at(t,n,cap,use,angle)
   if not len(seg):continue
   ms,near=section_metrics(seg,sn,sc,angle,key)
   if ms or near:results[key]['angles'].append({'angle':float(angle),'radial':ms,'closest':min(near,default=None),'n':len(near),'cap_length':float(np.linalg.norm(seg[sc,1]-seg[sc,0],axis=1).sum())})
  # Inspect a radial plane through every warning origin (not necessarily its ray direction).
  results[key]['warnings']=[]
  for w in warnings:
   x,y,z=w['position'];ang=np.degrees(np.arctan2(x,y-20))
   seg,sn,sc=slice_at(t,n,cap,use,ang); ms,near=section_metrics(seg,sn,sc,ang,key)
   results[key]['warnings'].append({'ray':w,'angle':float(ang),'source_cap':bool(cap[w['sourceFace']]),'target_cap':bool(cap[w['targetFace']]),'closest':min(near,default=None),'radial':ms,'cap_length':float(np.linalg.norm(seg[sc,1]-seg[sc,0],axis=1).sum())})
  fig,axes=plt.subplots(2,4,figsize=(14,7),layout='constrained')
  chosen=sorted(warnings,key=lambda w:w['distance'])[:4]
  chosen+= [warnings[i] for i in np.linspace(0,len(warnings)-1,4,dtype=int)]
  for ax,w in zip(axes.flat,chosen):
   x,y,z=w['position'];ang=np.degrees(np.arctan2(x,y-20))
   seg,sn,sc=slice_at(t,n,cap,use,ang)
   ax.add_collection(LineCollection(seg[~sc],colors='#254d70',linewidths=1.2));ax.add_collection(LineCollection(seg[sc],colors='#dc8031',linewidths=2))
   rr=np.hypot(x,y-20);ax.scatter([rr],[z],c='#d53535',s=22,zorder=5);ax.set_xlim(rr-7,rr+9);ax.set_ylim(z-6,z+12);ax.set_aspect('equal');ax.set_title(f'{ang:.1f} deg / ray {w["distance"]:.3f} mm'); ax.grid(alpha=.2);ax.set_xlabel('radial r (mm)');ax.set_ylabel('Z (mm)')
  fig.suptitle(key+' actual STL radial sections (orange cut, red warning origin)')
  fig.savefig(key+'-sections.png',dpi=145);plt.close(fig)
  print(key,'number sections',len(results[key]['angles']),flush=True)
  for h in [.25,.5,1,2,3,4,5,6,8,10,12]:
   vals=[(a['radial'][i]['radial'],a['angle'],a['radial'][i]['cos']) for a in results[key]['angles'] for i,b in enumerate(a['radial']) if b['h']==h]
   print(h,'valid',len(vals),'min',min(vals,default=None),'below',sum(x[0]<3 for x in vals),flush=True)
  vals=[(a['closest'][0],a['angle'],a['closest'][1:]) for a in results[key]['angles'] if a['closest']]
  print('closest',len(vals),min(vals,default=None),'below',sum(x[0]<3 for x in vals),flush=True)
 json.dump(results,open('sections.json','w'),indent=2,default=lambda x:x.item())
