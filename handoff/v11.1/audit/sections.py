"""Draw actual STL/plane intersections. Dimensions are in model mm, not pixel distances."""
from interfaces import here, stl, project
from pathlib import Path
import sys,json
import numpy as np

root=Path(sys.argv[1])
svg=['''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="680" viewBox="0 0 1200 680">
<style>text{font-family:'Microsoft YaHei',sans-serif;font-size:17px;fill:#213a4b}.head{font-size:24px;font-weight:bold}.small{font-size:15px}</style>
<rect width="1200" height="680" fill="#f4f7fa"/><rect x="20" y="75" width="570" height="578" rx="16" fill="white"/><rect x="610" y="75" width="570" height="578" rx="16" fill="white"/>
<text class="head" x="40" y="46">V11.1 A2　实件截面　/　mm</text>
<text x="44" y="113">右侧四孔台 · 前片　Z = −20</text><text x="634" y="113">深 W4 后壳 · 颈缘最短报警旁的法截面</text>''']


def draw(tri,org,u,v,box,scale,anchor,color,tag):
    n=np.cross(u,v);d=(tri-org)@n
    mask=(d.min(1)<0)&(d.max(1)>=0)
    t=tri[mask];d=d[mask];a,b=np.where((d<0)!=(np.roll(d,-1,axis=1)<0));c=(b+1)%3
    pts=t[a,b]+(t[a,c]-t[a,b])*(d[a,b]/(d[a,b]-d[a,c]))[:,None]
    xy=((pts-org)@np.array([u,v]).T).reshape(-1,2,2)
    x,y,w,h=box
    screen=xy*[scale,-scale]+anchor
    svg.append(f'<clipPath id="{tag}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath>')
    path=''.join(f'M{a:.2f},{b:.2f}L{c:.2f},{d:.2f}' for a,b,c,d in screen.reshape(-1,4)
                 if max(a,c)>=x and min(a,c)<x+w and max(b,d)>=y and min(b,d)<y+h)
    svg.append(f'<path d="{path}" clip-path="url(#{tag})" fill="none" stroke="{color}" stroke-width="2.4" stroke-linecap="round"/>')


colors=['#264f95','#dc5928','#138373']
for i,(key,label) in enumerate(zip(('0','100','114'),('浅 W0','深 W0','深 W4'))):
    tri=stl(root/key/'front.stl')
    draw(tri,np.array([100.,0.,-20.]),[1,0,0],[0,1,0],(38,166,530,365),13,[286,430],colors[i],f'panel{i}')
    x=52+i*148
    svg.append(f'<path stroke="{colors[i]}" stroke-width="4" d="M{x},146h26"/><text x="{x+34}" y="152">{label}</text>')
for x in (85,90,95,100,105,110,115,120):
    xx=286+13*(x-100)
    svg.append(f'<path stroke="#7893ab" d="M{xx} 533v6"/><text class="small" x="{xx-11}" y="557">{x}</text>')
svg.append('<text x="48" y="595">左侧为头腔，横轴为 X；三套截面按原坐标叠放。</text><text x="48" y="626">蓝、绿内缘局部接近；橙色深底向内突出。</text>')
tri=stl(root/'114'/'back.stl')
worst=json.loads((root/'114'/'preflight.json').read_text(encoding='utf8'))['results']['parts']['back']['result']['wall']['thinSamples'][0]
a,b=tri[[worst['sourceFace'],worst['targetFace']]]
common=[v for v in a if np.any((v==b).all(1))];assert len(common)==2
origin=np.mean(common,axis=0);edge=common[1]-common[0];edge/=np.linalg.norm(edge)
u=b.mean(0)-origin;u-=edge*(u@edge);u/=np.linalg.norm(u)
v=np.cross(u,edge);v*=np.sign(v[2]);draw(tri,origin,u,v,(630,135,525,400),74,[661,510],'#138373','rim')
vals=[]
for d in [.1,.25,.5,1,2,3,4]:
    hits=project(tri,origin+d*u-v*.05,v);assert abs(hits[0]-.05)<.001
    height=hits[1]-hits[0]; vals.append([d,height]);print(d,height)
    if d in (1,2,3,4):
        x=661+d*74;y=510-height*74
        svg.append(f'<path d="M{x},510V{y}" stroke="#dc5928" stroke-dasharray="4 3" stroke-width="2"/><text x="{x-19}" y="{y-12}">{height:.2f}</text><text x="{x-6}" y="539">{d}</text>')
svg.append('''<circle cx="661" cy="510" r="5" fill="#dc5928"/><text x="642" y="539">刃口</text>
<text x="635" y="588">沿切面向内距离 →　橙线为垂直切面的材料高度。</text>
<text x="635" y="621">切边呈楔形；该高度不等于整壳法向壁厚。</text></svg>''')
(here/'sections.svg').write_text('\n'.join(svg)+'\n',encoding='utf8',newline='\n')
