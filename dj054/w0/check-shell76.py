"""Independent 580 mm fit audit for binary STL pairs, optionally with an insert."""
import json, runpy, sys
from pathlib import Path
import numpy as np

fit = runpy.run_path(str(Path(__file__).with_name('check-fit6.py')))

def inspect(folder):
    parts = [fit['read'](folder / (key + '.stl')) for key in ('front','back','insert')
             if key != 'insert' or (folder/'insert.stl').exists()]
    mesh = np.concatenate(parts)
    rings = np.concatenate([p for _, _, p in fit['samples']()])
    tests = []
    for offset in (0, -5, 5):
        points = rings + [0, offset, 0]
        distance, closest, ids = fit['nearest'](points, mesh)
        i = int(distance.argmin())
        tests.append(dict(offsetY=offset, minimum=float(distance[i]), below20=int((distance<20).sum()),
                          samples=len(points), point=points[i].tolist(), nearest=closest[i].tolist(),
                          part=['front','back','insert'][np.searchsorted(np.cumsum(list(map(len,parts))),ids[i],side='right')]))
    return tests

if __name__ == '__main__':
    ok = True
    for folder in sys.argv[1:]:
        results = inspect(Path(folder))
        print(folder, json.dumps(results), flush=True)
        ok &= results[0]['below20'] == 0
    sys.exit(0 if ok and len(sys.argv)>1 else 1)
