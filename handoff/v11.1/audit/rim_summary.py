"""Read saved STL back at the original warning section and compare the *new* inner corner."""
from interfaces import here,stl,project,np,json,sys,Path
from hashlib import sha256

src,out=map(Path,sys.argv[1:]);data=json.loads((out/'neck.json').read_text())
p=src/'114';orig=stl(p/'back.stl');r=json.loads((p/'preflight.json').read_text(encoding='utf8'))['results']['parts']['back']['result']['wall']['thinSamples'][0]
a,b=orig[[r['sourceFace'],r['targetFace']]]
edge=[w for w in a if np.any((b==w).all(1))];assert len(edge)==2
o=np.mean(edge,axis=0);e=edge[0]-edge[1];e/=np.linalg.norm(e)
u=b.mean(axis=0)-o;u-=e*(u@e);u/=np.linalg.norm(u)
v=np.cross(u,e);v*=np.sign(v[2]);svg=[]
for k,row in data.items():
    for label in ('1.2','2.0'):
        path=out/k/f'rear-{label}.stl'; q=json.loads(path.with_suffix('.qa.json').read_text())
        assert sha256(path.read_bytes()).hexdigest()==row[label]['sha256']
        row[label]['blender']=q

for i,(label,t) in enumerate([('original',orig),('1.2',stl(out/'114/rear-1.2.stl')),('2.0',stl(out/'114/rear-2.0.stl'))]):
    t=t[t[:,:,2].min(1)<-80];d=(t-o)@e;mask=(d.min(1)<0)&(d.max(1)>=0);t0=t[mask];d=d[mask]
    j,a=np.where((d<0)!=(np.roll(d,-1,axis=1)<0));b=(a+1)%3
    pts=t0[j,a]+(t0[j,b]-t0[j,a])*(d[j,a]/(d[j,a]-d[j,b]))[:,None]
    points=(pts-o)@np.array([u,v]).T
    local=points[(abs(points[:,0])<7)&(abs(points[:,1])<5)]
    tip=local[local[:,0].argmin()]
    vals=[]
    for step in (.25,.5,1.,2.):
        hits=project(t,o+(tip[0]+step)*u-v*.1,v)
        assert len(hits)==2
        vals.append(float(hits[1]-hits[0]))
    data['114'][label]['section']=dict(tip=tip.tolist(),height=vals)
    print(label,tip,vals)
    x=12+i*354;title=['原切口','退让 1.2 mm','退让 2.0 mm'][i]
    xy=points*[53,-53]+[x+28,330]
    path=''.join(f'M{a:.2f},{b:.2f}L{c:.2f},{d:.2f}' for a,b,c,d in xy.reshape(-1,4)
                 if max(a,c)>x and min(a,c)<x+338 and max(b,d)>93 and min(b,d)<340)
    svg.append(f'''<rect x="{x}" y="63" width="341" height="365" rx="12" fill="white"/>
      <text x="{x+17}" y="96">{title}</text>
      <clipPath id="clip{i}"><rect x="{x+7}" y="108" width="325" height="232"/></clipPath>
      <path d="{path}" stroke="#00796b" stroke-width="2.6" fill="none" stroke-linecap="round" clip-path="url(#clip{i})"/>
      <circle cx="{x+28+tip[0]*53}" cy="{330-tip[1]*53}" r="4" fill="#c34b22"/>
      <text x="{x+17}" y="376">距左端 0.5 mm：{vals[1]:.3f} mm</text>
      <text x="{x+17}" y="406">距左端 1.0 mm：{vals[2]:.3f} mm</text>''')
prefix='''<svg xmlns="http://www.w3.org/2000/svg" width="1074" height="464" viewBox="0 0 1074 464">
<rect width="100%" height="100%" fill="#edf3f6"/><style>text{font:18px 'Microsoft YaHei',sans-serif;fill:#14384e}</style>
<text x="25" y="40" style="font-size:23px;font-weight:bold">深 W4　后颈局部实件剖面　/　同一位置、同一比例</text>
<text x="25" y="455" style="font-size:15px">橙点为截面最靠头腔的点。数字为沿原切面方向外移后测得的竖向材料高度，并非全壳最小壁厚。</text>'''
(here/'rim.svg').write_text(prefix+'\n'.join(svg)+'</svg>\n',encoding='utf8',newline='\n')
(here/'rim.json').write_text(json.dumps(data,indent=1)+'\n',encoding='utf8',newline='\n')
