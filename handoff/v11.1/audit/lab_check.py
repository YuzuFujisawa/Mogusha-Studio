"""Verify browser downloads, equivalent baselines, and 50 micron horizontal section loops."""
import csv,zipfile
from shared_check import here,Path,json,sys,read,digest,stl,solid,mr,pair,features,np
from neck_trial import inspect,keys
from envelope import verify

repo=here.parents[2]


def layers(m):
    box=m.computeBoundingBox();zs=np.arange(float(box.min.z)+.025,float(box.max.z),.05)
    empty=broken=loops=0;worst=0
    for z in zs:
        contours=mr.extractXYPlaneSections(m,float(z));loops+=len(contours)
        if not len(contours):empty+=1
        worst=max(worst,len(contours))
        for line in contours:
            if len(line)<4 or line[0]!=line[-1]:broken+=1
    return dict(first=float(zs[0]),last=float(zs[-1]),step=.05,levels=len(zs),empty=empty,
                loops=loops,openOrShort=broken,maxLoopsPerLevel=worst)


def browser(root,case,cache):
    p=root/('lab-'+case);info=read(p/'browser.json');report=read(p/'report.json');r=report['results']
    out=dict(browser=info,settings=report['settings'],status=report['status'],fit=r['fit']['positions'],parts={})
    with zipfile.ZipFile(p/'parts.zip') as z:
        assert not z.testzip() and json.loads(z.read('preflight.json'))==report
        assert json.loads(z.read('print-settings.json'))==dict(build=report['build'],**{k:v for k,v in report['settings'].items() if k not in ['shellTarget','samplesPerPart']})
        m=json.loads(z.read('Ashe-interface.json'));assert m==r['ashe']
        out['lab']=m['lab'];out['input']=json.loads(z.read('DJ054.json'))
        meshes={};objs={}
        for name,v in r['parts'].items():
            path=p/(name+'.stl');assert path.read_bytes()==z.read(path.name)
            sha=digest(path);qa=read(path.with_suffix('.qa.json'));assert qa['pass'] and not qa['errors'] and not qa['skipped']
            t=stl(path);assert len(t)==qa['objects'][name]['tris']==v['result']['triangles']
            mesh=meshes[name]=mr.loadMesh(str(path));objs[name]=solid(t)
            if sha not in cache:cache[sha]=layers(mesh)
            sec=cache[sha];print(case,name,sec,flush=True)
            row=out['parts'][name]=dict(sha256=sha,qa=qa,triangles=len(t),genus=objs[name].genus(),
                selfPairs=len(mr.findSelfCollidingTriangles(mesh)),sections=sec,webLow=v['result']['wall']['belowTarget'],
                webAccepted=v['result']['wall']['accepted'])
            if name!='insert':row['features']=features(t,m,name)
        for name in ['back','insert']:
            if name in meshes:out[name+'Path']=pair(objs['front'],meshes['front'],(objs[name],meshes[name]))
        window=verify([meshes[k] for k in ['front','back','insert'] if k in meshes],8)
        out['sweep']=dict(lowerEstimate=window['lowerEstimate'],partMinima=np.min([v['gaps'] for v in window['samples']],axis=0).tolist())
    return out


def matrix(root):
    d=root/'labv1';result={}
    csvrows={r['id']:r for r in csv.DictReader((repo/'V11.1-QA.csv').open(encoding='utf8'))}
    rear=digest(d/'fixed-standard/back.stl');fixed=solid(stl(d/'fixed-standard/back.stl'))
    ref=read(here/'shared.json')['frontReference']
    for folder in sorted(p.parent for p in d.glob('*/worker.json')):
        key=folder.name;mode,label=key.split('-');v=read(folder/'worker.json');parts=v['parts'];f,b=parts['front'],parts['back']
        assert not v['blocked'] and all(p['ok'] for p in v['assembly'])
        for k,h in v['hashes'].items():assert digest(folder/(k+'.stl'))==h
        row=result[key]={k:v[k] for k in ['hashes','blocked','warning','parts','fit','assembly','options']}
        if mode=='old':
            base=csvrows[label];values=[f['triangles'],b['triangles'],parts.get('insert',{}).get('triangles',0),f['low'],f['accepted'],b['low'],b['accepted']]
            row['matchesCSV']=values==list(map(int,list(base.values())[3:10])) and abs(v['fit']-float(base['neutralFit_mm']))<.000051
        if mode=='fixed':
            assert v['hashes']['back']==rear
            m=read(folder/'Ashe-interface.json');t=stl(folder/'front.stl')
            row['featuresMatch']=features(t,m,'front')==ref
            row['sameFrontAsTrial']=v['hashes']['front']==digest(root/('a2support' if label=='teeth' else 'a2guard')/label/'front.stl')
            row['fixedGap']=solid(t).min_gap(fixed,2)
        if mode in ['rim','support']:
            m=read(folder/'Ashe-interface.json');back=folder/'back.stl';u=stl(back);old=d/('old-'+label)
            t=stl(old/'back.stl');a,b=keys(t),keys(u);delta=np.vstack([t[~np.isin(a,b)],u[~np.isin(b,a)]])
            row['rearDelta']=[delta.min((0,1)).tolist(),delta.max((0,1)).tolist()]
            row['angles']=inspect(u,m);row['rearSelfPairs']=len(mr.findSelfCollidingTriangles(mr.loadMesh(str(back))))
            row['rearRim']=v['rim'];row['unchangedFront']=digest(old/'front.stl')==v['hashes']['front']
            if mode=='support':row['sameFrontAsTrial']=v['hashes']['front']==digest(root/'a2originalSupport/104/front.stl')
    assert len(result)==36 and all('old-'+key in result for key in csvrows)
    return result


if __name__=='__main__':
    root=Path(sys.argv[1]);cache={}
    results=dict(page=digest(repo/'V11.1-A2-Lab.html'),downloads={case:browser(root,case,cache) for case in ['preset','smile']},matrix=matrix(root))
    (here/'lab.json').write_text(json.dumps(results,ensure_ascii=False,indent=1,allow_nan=False)+'\n',encoding='utf8',newline='\n')
