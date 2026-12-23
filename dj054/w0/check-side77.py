"""Compare ear-to-lid profiles on actual front.stl files, in millimetres.

Pass directories containing binary front.stl. The signed sag is positive
for a hollow, negative for a convex cheek. --defaults checks the three
unchanged 77B presets only. No private reference or renderer required.
"""
import argparse
import runpy
from pathlib import Path
import numpy as np

read = runpy.run_path(str(Path(__file__).with_name('check-fit6.py')))['read']


def profile(triangles, side):
    # Intersect outward X rays with the actual triangles on a 1 mm grid.
    # In projection p = -Y and t = -Z. Use the outermost hit, not the liner.
    grid = np.full((110, 80), -np.inf)
    tri = triangles * [side, -1, -1]
    tri = tri[(tri[:, :, 0].max(1) > 42) & (tri[:, :, 1].min(1) <= 74)
              & (tri[:, :, 1].max(1) >= 3) & (tri[:, :, 2].min(1) <= 106)
              & (tri[:, :, 2].max(1) >= 24)]
    (x,p,t), (dx,dp,dt), (ex,ep,et) = (tri[:,0].T, (tri[:,1]-tri[:,0]).T,
                                        (tri[:,2]-tri[:,0]).T)
    area = dp*et-dt*ep
    lo, hi = np.ceil(tri.min(1)).astype(int), np.floor(tri.max(1)).astype(int)
    for t0 in range(24,107):
        ids, = np.where((lo[:,2]<=t0) & (hi[:,2]>=t0) & (area!=0))
        for p0 in range(3,75):
            k = ids[(lo[ids,1]<=p0) & (hi[ids,1]>=p0)]
            u = ((p0-p[k])*et[k]-(t0-t[k])*ep[k])/area[k]
            v = ((t0-t[k])*dp[k]-(p0-p[k])*dt[k])/area[k]
            keep = (u>=-1e-9) & (v>=-1e-9) & (u+v<=1+1e-9)
            if keep.any():
                grid[t0,p0] = (x[k]+u*dx[k]+v*ex[k])[keep].max()
    return grid


def inspect(folder, defaults):
    mesh = read(folder / 'front.stl')
    for side in [-1,1]:
        x = profile(mesh, side)
        spot = (x[45,60]+x[85,60])/2-x[65,60]
        # Keep probes inside the cheek, in front of the ear and behind
        # the outer canthus. Test horizontal and both diagonal directions.
        t,p = np.mgrid[44:87,16:62]
        scores = []
        for dt,dp in [(20,0),(12,9),(12,-9),(0,12)]:
            a,b,c = x[t-dt,p-dp],x[t,p],x[t+dt,p+dp]
            if not np.isfinite([a,b,c]).all():
                raise ValueError(f'Missing surface in {folder} on side {side}')
            scores.append(((a+c)/2-b).max())
        print(folder, side, 'spot %.3f'%spot, 'peak V / diagonals / H',
              *(round(float(v),3) for v in scores), flush=True)
        if defaults and (not -2 < spot < 0 or max(scores) > 0):
            raise ValueError(f'Check default cheek profile in {folder} on side {side}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folders', nargs='+', type=Path)
    parser.add_argument('--defaults', action='store_true')
    args = parser.parse_args()
    for folder in args.folders:
        inspect(folder, args.defaults)
