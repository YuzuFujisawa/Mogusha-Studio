"""Summarize the Blender runs, retaining every ring and the original QA messages."""
import json, sys
from pathlib import Path

here = Path(__file__).resolve().parent
report = {}
for item in json.loads((here.parent/'samples.json').read_text(encoding='utf8')):
    case = str(item['case_id'])
    src = Path(sys.argv[1])/case
    raw = json.loads((src/'blender.json').read_text(encoding='utf8'))
    raw['summary'] = {}
    for dy in (-5, 0, 5):
        rows = [r for r in raw['rings'] if r['dy']==dy]
        base = [r for r in rows if r['z']%20==0]
        r = min(base,key=lambda x:x['minimum'])
        delta = r['minimum'] - item['fitSimulationMm'][str(dy)]
        assert len(rows)==27 and len(base)==9 and abs(delta)<0.001
        raw['summary'][dy] = dict(originalLevelsMin=r['minimum'], delta=delta,
            nineLevelsMin=min(x['minimum'] for x in rows), shell=r['shell'],
            misses=sum(x['misses'] for x in rows), crossings=sum(x['crossings'] for x in rows),
            below20=sum(x['below20'] for x in rows))
    print(case,raw['summary'])
    report[case]=raw
(here/'fit.json').write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n',encoding='utf8',newline='\n')
