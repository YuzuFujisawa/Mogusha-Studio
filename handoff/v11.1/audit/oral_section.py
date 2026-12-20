"""Draw two local planes directly from W8 STL triangles; no rendered approximation."""
from interfaces import here,stl,np,Path,json,sys,project

root=Path(sys.argv[1]);src=root/'a2guard/teeth';dst=root/'a2support/teeth'
r=json.loads((here/'oral.json').read_text())['W8'];s=r['beforeQA']['rays']['low']
before,after=[stl(p/'front.stl') for p in (src,dst)]
o=np.array(s['start']);n=np.subtract(s['end'],o);n/=np.linalg.norm(n)
ln=np.cross(n,[0,1,0]);ln/=np.linalg.norm(ln);u=np.cross(ln,n)


def section(t,origin,h,v,center,scale):
    d=(t-origin)@np.cross(h,v);mask=(d.min(1)<0)&(d.max(1)>=0);t=t[mask];d=d[mask]
    i,j=np.where((d<0)!=(np.roll(d,-1,axis=1)<0));k=(j+1)%3
    p=t[i,j]+(t[i,k]-t[i,j])*(d[i,j]/(d[i,j]-d[i,k]))[:,None]
    xy=(p-origin)@np.array([h,v]).T*[scale,-scale]+center
    return ''.join(f'M{a:.3f},{b:.3f}L{c:.3f},{d:.3f}' for a,b,c,d in xy.reshape(-1,4)
                if max(a,c)>center[0]-260 and min(a,c)<center[0]+260 and max(b,d)>100 and min(b,d)<405)


svg=['''<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="490" viewBox="0 0 1100 490">
<rect width="100%" height="100%" fill="#edf3f6"/>
<style>text{font:17px 'Microsoft YaHei',sans-serif;fill:#14384e}.title{font-size:23px;font-weight:bold}</style>
<text x="22" y="35" class="title">深 W8 平牙试件　/　同一截面对比</text>
<path d="M620 28h42" stroke="#00796b" stroke-width="4"/><text x="675" y="34">补厚后</text>
<path d="M790 28h42" stroke="#c34b22" stroke-width="3" stroke-dasharray="7 4"/><text x="845" y="34">补厚前</text>''']
for i,(name,origin,h,v,center,scale) in enumerate([
    ('左下巴 · 沿原重心最短射线剖切',o,u,n,[275,343],54),
    ('右嘴角 · X = 17 mm，左侧朝前',np.array([17.,-101.,-108.]),np.array([0.,1.,0.]),np.array([0.,0.,1.]),[825,262],62)]):
    x=12+550*i;svg.append(f'''<rect x="{x}" y="54" width="526" height="400" fill="white" rx="12"/>
    <text x="{x+16}" y="86">{name}</text><clipPath id="c{i}"><rect x="{x+8}" y="100" width="510" height="298"/></clipPath>''')
    for t,color,dash,w in [(after,'#00796b','none',3.3),(before,'#c34b22','7 5',1.9)]:
        path=section(t,origin,h,v,center,scale)
        svg.append(f'<path d="{path}" fill="none" stroke="{color}" stroke-width="{w}" stroke-dasharray="{dash}" clip-path="url(#c{i})"/>')
    if i==0:
        a,b=[project(t,o-5*n,n)-5 for t in (before,after)];assert a[0]==b[0]==0 and len(a)==len(b)==2
        svg.append(f'<path d="M275 343V{343-b[1]*scale}" stroke="#14384e" stroke-width="2"/>')
        for value in (0,a[1],b[1]):svg.append(f'<circle cx="275" cy="{343-value*scale}" r="4" fill="#14384e"/>')
        note=f'同一射线：{a[1]:.3f} → {b[1]:.3f} mm'
    else:
        probe=r['belowProbe'];y=262-(probe['frontZ']+108)*scale
        svg.append(f'<path d="M605 {y}H990" stroke="#14384e" stroke-width="1.5" stroke-dasharray="3 5"/>')
        note='虚线处外侧不变，内侧沿 Y 移动 0.130 mm'
    svg.append(f'<text x="{x+16}" y="432">{note}</text>')
svg.append('<text x="22" y="478" style="font-size:15px">两图比例不同，均取实际前脸 STL。局部射线不代表整件最小壁厚；加密采样仍有 21 个低于 3 mm 的近正对读数。</text></svg>')
(here/'oral.svg').write_text('\n'.join(svg)+'\n',encoding='utf8',newline='\n')
