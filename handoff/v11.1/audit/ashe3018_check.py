"""Independent float32 STL round-trip, hardware envelope and test-cut checks."""
import json,sys,zipfile
from pathlib import Path
from interfaces import stl,solid,slots,mf,mr,np,here
from shared_check import pair,digest,read
from neck_trial import inspect,keys
from lab_check import layers
from position import RATIOS,band,measure,mn

repo=here.parents[2]
spec=read(repo/'dj054/ashe3018-spec.json')
names=['magnet-top','magnet-Xminus','magnet-Xplus']


def check_bore(tri,h,seat):
    # Extract both rims normal to the inclined seat. Fit circles independently.
    axes=np.array([seat['along'],seat['across'],seat['normal']]).T
    raw=(tri.reshape(-1,3)-h['center'])@axes
    near=raw[np.abs(np.linalg.norm(raw[:,:2],axis=1)-1.76)<.0001]
    u=np.unique(near,axis=0);c=[];diam=[]
    for outer in [True,False]:
        ring=u[(u[:,2]>-1.5)==outer];assert len(ring)==48
        v=ring[:,:2];q=np.linalg.lstsq(np.c_[v,np.ones(len(v))],(v*v).sum(1),rcond=None)[0]
        center=q[:2]/2;diam.append(2*np.sqrt(q[2]+center@center))
        c.append(axes@np.r_[center,ring[:,2].mean()]+h['center'])
    assert np.allclose(diam,3.52,rtol=0,atol=.00002)
    assert np.linalg.norm(c[0]-h['center'])<.00002
    return dict(center=c[0].tolist(),diameter=diam,stock=np.linalg.norm(c[0]-c[1]))


def coupons(p,m):
    out={};solids={};slots_found=[];holes=[]
    with zipfile.ZipFile(p/'samples.zip') as z:
        assert z.testzip() is None
        checks=json.loads(z.read('checks.json'));assert checks['hardware']==spec
        assert checks['holes']==m['holes'] and checks['slots']==m['slots']
        for name in names+['latch-Xminus','latch-Xplus']:
            for part in ['front','back']:
                k=name+'-'+part;path=p/(k+'.stl');path.write_bytes(z.read(path.name))
                t=stl(path);o=solid(t);solids[k]=o;ci=checks['checks'][k]
                assert len(t)==ci['triangles'] and o.genus()==ci['genus'] and ci['closed'] and ci['components']==1
                assert not len(mr.findSelfCollidingTriangles(mr.loadMesh(str(path))))
                if name in names:
                    idx=names.index(name);s=slots(t,dict(m,slots=[m['slots'][idx]]),part)[0]
                    assert np.allclose(s['size'],[58.8,9.8,5.05] if not idx else [28.8,9.8,3.24],rtol=0,atol=.00003)
                    slots_found.append(s['size'])
                else:
                    a=m['mounts'][int('plus' in name)]
                    holes.extend(check_bore(t,h,a) for h in m['holes'] if h['part']==part and h['side']==a['side'])
                out[k]=len(t)
            a,b=[solids[name+'-'+part] for part in ['front','back']];overlap=a^b
            assert overlap.status()==mf.Error.NoError and overlap.is_empty()
    assert len(holes)==8 and len(slots_found)==6
    return dict(triangles=out,holes=len(holes),slots=len(slots_found),pairs=5,selfPairs=0)


def parts(p,m):
    result={};meshes={};objs={};samples={};bores=[];rods={};box_checks=[];magnets=[]
    for name in ('front','back','insert'):
        path=p/(name+'.stl')
        if not path.exists():continue
        t=stl(path);o=objs[name]=solid(t);mesh=meshes[name]=mr.loadMesh(str(path))
        assert not len(mr.findSelfCollidingTriangles(mesh))
        qapath=path.with_suffix('.qa.json')
        if not qapath.exists():
            # Earlier browser QA may be reused only for identical serialized files.
            prev=p.with_name('ashe'+p.name)/path.name;assert digest(prev)==digest(path)
            qapath=prev.with_suffix('.qa.json')
        qa=read(qapath);assert qa['pass'] and not qa['errors'] and not qa['skipped']
        assert qa['objects'][name]['tris']==len(t)
        sec=layers(mesh);assert not sec['empty'] and not sec['openOrShort']
        r=result[name]=dict(sha256=digest(path),bytes=path.stat().st_size,triangles=len(t),genus=o.genus(),
            selfPairs=0,qa=qa,sections=sec)
        if name=='insert':continue
        if name=='back':r['rim']=inspect(t,m);assert o.genus()==62
        samples[name]=r['slots']=slots(t,m,name)
        for i,s in enumerate(samples[name]):
            assert min(s['floorStock']+s['edgeStock'])>=3
            assert np.allclose(s['size'],[58.8,9.8,5.05] if not i else [28.8,9.8,3.24],rtol=0,atol=.00003)
            sl=m['slots'][i];mag=spec['magnets'][int(i>0)];size=np.array(mag['listed'])+mag['plusMinus']
            axes=np.array([sl['along'],sl['across'],m['plane'][:3]]).T
            # 0.10 mm hypothetical glue below the maximum magnet, no shrinkage.
            center=np.array(s['floor'])+axes[:,2]*(1 if name=='front' else -1)*(.1+size[2]/2)
            tool=mf.Manifold.cube(size,True).transform(np.c_[axes,center]);overlap=o^tool
            assert overlap.status()==mf.Error.NoError and overlap.is_empty()
            magnets.append(dict(part=name,index=i,minGap=o.min_gap(tool,1),center=center.tolist(),size=size.tolist()))
        for a in m['mounts']:
            axes=np.array([a['along'],a['across'],a['normal']]).T
            # Use the larger sum of edge offsets (40.5 instead of 40.3) and
            # lift the blank by 10 um to avoid coplanar contact with the seat.
            box=mf.Manifold.cube([40.5,27.5,9.4]).translate([-24.7,-13.75,.01]).transform(np.c_[axes,a['origin']])
            overlap=o^box;assert overlap.status()==mf.Error.NoError and overlap.is_empty()
            box_checks.append(dict(part=name,side=a['side'],volume=overlap.volume()))
            for j,h in enumerate(m['holes']):
                if h['part']!=name or h['side']!=a['side']:continue
                b=check_bore(t,h,a);bores.append(dict(b,part=name,side=a['side']))
                rod=mf.Manifold.cylinder(10,1.5,1.5,128).translate([0,0,-7]).transform(np.c_[axes,b['center']])
                bores[-1]['rodGap']=o.min_gap(rod,2);assert bores[-1]['rodGap']>.25
                for stack in [1,2,3]:
                    fixture=rod.translate(axes[:,2]*(stack-3)).to_mesh64()
                    region=mn.meshFromFacesVerts(np.array(fixture.tri_verts,dtype='i'),np.array(fixture.vert_properties,dtype='f'))
                    rods.setdefault(stack,[]).extend(measure([region],band(i),0)['gap'] for i in RATIOS)
        print(p.name,name,len(t),sec['levels'],flush=True)
    pitch=[]
    for side in [-1,1]:
        a,b,c,d=np.array([v['center'] for v in bores if v['side']==side]);pitch.append([np.linalg.norm(x) for x in (a-b,c-d,c-a,d-b)])
    assert np.allclose(pitch,[21,21,19.5,19.5],rtol=0,atol=.00003)
    result['mounts']=dict(bores=bores,pitch=pitch,boxes=box_checks,shaftFitByStack={k:min(v) for k,v in rods.items()})
    result['magnets']=dict(envelopes=magnets,mouthGaps=[np.linalg.norm(np.subtract(a['mouth'],b['mouth']))
        for a,b in zip(samples['front'],samples['back'])])
    for k in ('back','insert'):
        if k not in objs:continue
        path=result[k+'Path']=pair(objs['front'],meshes['front'],(objs[k],meshes[k]))
        assert path['volume']==0 and path['last']==126 and not path['hit']
    return result


def check(root):
    result=dict(page=digest(repo/'V11.1-Ashe-3018.html'),matrix={},browser={})
    for key in ['100','101','103','104','105','106','108','100-raw']:
        p=root/'3018-matrix'/key;r=read(p/'worker.json');m=read(p/'Ashe-interface.json')
        assert r['input']['side104']==r['options']['side104']==m['sideWidth']==0 and m['hardware']==spec
        assert not r['blocked'] and r['warning'] and r['options']['deep111'] and len(m['portCenters'])==58
        for k,t in r['parts'].items():
            assert t['sha256']==digest(p/(k+'.stl')) and t['complete'] and t['components']==1
            assert not any(t[f] for f in ['zero','nonManifold','boundary','self'])
        r['eye']=r.pop('input')['index']+1;r['cuts']=coupons(p,m);result['matrix'][key]=r
        print(key,r['eye'],r['fit'],r['cuts']['pairs'],flush=True)
    for name,key in [('default','100'),('smile','104')]:
        p=root/('3018-'+name);web=read(p/'browser.json');report=read(p/'report.json');cfg=report['settings']
        assert not web['errors'] and cfg['side104']==0 and cfg['ashe'] and cfg['deep111'] and cfg['rimLab']
        with zipfile.ZipFile(p/'parts.zip') as z:
            assert z.testzip() is None and json.loads(z.read('preflight.json'))==report
            assert json.loads(z.read('print-settings.json'))==dict(build=report['build'],**{k:v for k,v in cfg.items() if k not in ['shellTarget','samplesPerPart']})
            m=json.loads(z.read('Ashe-interface.json'));assert m==report['results']['ashe']
            assert m['hardware']==json.loads(z.read('hardware.json'))==spec and json.loads(z.read('DJ054.json'))['side104']==0
            for k,v in result['matrix'][key]['parts'].items():
                path=p/(k+'.stl');assert path.read_bytes()==z.read(path.name) and digest(path)==v['sha256']
        c=coupons(p,m)
        item=result['browser'][name]=dict(ui=web,cuts=c,fit=report['results']['fit']['positions'],parts=parts(p,m))
        if name=='default':
            def face(t):
                x,y,z=t.transpose(2,0,1);return np.sort(keys(t[((abs(x)<90)&(y<-55)&(z>-143)&(z<10)).all(1)]))
            old=face(stl(root/'labv1/old-100/front.stl'));new=face(stl(p/'front.stl'))
            item['faceTriangles']=len(new);item['faceIdentical']=np.array_equal(old,new)
        else:item['insertIdentical']=digest(root/'labv1/old-104/insert.stl')==digest(p/'insert.stl')
    return result


if __name__=='__main__':
    data=check(Path(sys.argv[1]));(here/'ashe3018.json').write_text(json.dumps(data,ensure_ascii=False,indent=1,allow_nan=False)+'\n',encoding='utf8',newline='\n')
