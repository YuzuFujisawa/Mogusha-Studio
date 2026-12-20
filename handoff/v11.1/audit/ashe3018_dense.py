"""Reuse the frozen 07 probe without running its W4/W8 report writer."""
import sys,json
from pathlib import Path
here=Path(__file__).resolve().parent
source=(here/'oral_rays.py').read_text(encoding='utf8').split('\ndata={}')[0]
probe={'__file__':str(here/'oral_rays.py')}
exec(compile(source,'oral_rays.py','exec'),probe)
p=Path(sys.argv[-1])/'3018-smile'
result=probe['dense'](probe['load'](p))
print({k:x for k,x in result.items() if k!='remaining'})
(p/'dense.json').write_text(json.dumps(result,indent=1),encoding='utf8')
