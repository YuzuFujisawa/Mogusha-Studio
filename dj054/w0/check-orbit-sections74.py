"""Measure actual P7.4 eye 5/6 STL sections (mm, degrees).
Usage: python3 -B dj054/w0/check-orbit-sections74.py DIR [BASELINE_DIR] [--finish]
Use a separate P74_AUDIT_DIR with check-orbit74.mjs --print for each version.
"""
import argparse
import json
import runpy
from pathlib import Path

import numpy as np


def load(folder, eye, finish):
    name = folder / f"eye{eye}-{'finish' if finish else 'zero'}"
    stl = np.fromfile(name.with_suffix('.stl'), offset=84, dtype='3f4,(3,3)f4,u2')
    tri = stl['f1'].astype(float)
    # Front surface is the first hit from negative Y.
    tri = tri[(tri[:, :, 1].min(1) < -45) & (tri[:, :, 0].max(1) > 10) &
              (tri[:, :, 0].min(1) < 98) & (tri[:, :, 2].min(1) < -8) &
              (tri[:, :, 2].max(1) > -98)]
    data = json.loads(name.with_suffix('.json').read_text())
    return tri, np.array(data['loops']['eye'])


def surface(tri, x_values, t_values):
    out = np.full(t_values.shape, np.inf)
    xl, xh = tri[:, :, 0].min(1), tri[:, :, 0].max(1)
    for i, x in enumerate(x_values):
        a, b, c = tri[(xl <= x) & (xh >= x)].transpose(1, 0, 2)
        u, v = b-a, c-a
        det = u[:, 0]*v[:, 2]-u[:, 2]*v[:, 0]
        dz, dx = -t_values[i, :, None]-a[:, 2], x-a[:, 0]
        with np.errstate(divide='ignore', invalid='ignore'):
            p = (dx*v[:, 2]-dz*v[:, 0])/det
            q = (dz*u[:, 0]-dx*u[:, 2])/det
            valid = (p >= -1e-7) & (q >= -1e-7) & (p+q <= 1.0000001)
            y = np.where(valid, a[:, 1]+u[:, 1]*p+v[:, 1]*q, np.inf)
        out[i] = y.min(1)
    if not np.isfinite(out).all():
        raise ValueError('Section missed shell')
    return out


def sample(folder, eye, finish):
    tri, loop = load(folder, eye, finish)
    rows = {}
    if finish:
        # Below the rounded rim, follow the original clear aperture in X.
        lid = np.vstack([loop[80:], loop[0]])[::-1]
        x = np.arange(33, 71, .25)
        t = np.interp(x, *lid.T)[:, None]+np.arange(1.5, 13.51, .5)
        rows['lower cheek'] = (surface(tri, x, t), False)
    lid = loop[:81]
    for region, left, right, low, high in [
        # Match the two supplied drafts. Stay above the fillet on both
        # cuts and below the brow window. The bridge overlaps the inner
        # band, but includes the return beyond the nasal tip.
        ('bridge', 19, 29, 3, 12), ('forehead return', 32, 65, 10, 16),
        ('inner', 27, 38, 4, 17), ('middle', 40, 65, 4, 17), ('tail', 65, 78.5, 3, 12)
    ]:
        x = np.arange(left, right+.01, .25)
        t = np.interp(x, *lid.T)[:, None]-np.arange(low, high+.01, .5)
        rows[region] = (surface(tri, x, t), False)
    # Look for the *opposite* bend at the nasal end of the shelf, outside
    # the hole. Stop before the cutter so the far wall cannot enter the test.
    x = np.arange(22, 30.01, .25)
    t = np.interp(x, *lid.T)[:, None]-np.arange(.75, 11.76, .5)
    if not finish:  # avoid reading the fillet as a crease
        rows['nasal return'] = (surface(tri, x, t), True)
    x, t = np.arange(79, 89.01, .5), np.arange(32, 54.01, .25)
    rows['temple'] = (surface(tri, x, np.broadcast_to(t, (len(x), len(t)))).T, False)
    # X=79 can clip the fillet. Check the return separately beyond X=81.
    rows['outer temple'] = (rows['temple'][0][:, 4:], False)
    return loop, rows


def turns(row):
    y, _ = row
    return np.diff(np.degrees(np.arctan(np.diff(y, axis=1)*2)), axis=1)

def peak(row):
    a = turns(row)
    return (a if row[1] else abs(a)).max()


def variation(row):
    # Compare consecutive vertical sections (.25 mm apart) at matched
    # distances from the same lower lid. Sensitive to diagonal faceting.
    return abs(np.diff(turns(row), axis=0)).mean()


def rounded_patch(folder):
    """Revisit the eye 6 E3 warning box in both versions, not a global minimum."""
    tools = runpy.run_path(str(Path(__file__).with_name('check-eye-wall6.py')))
    tri, loop = load(folder, 6, True)
    # Fixed warning endpoints, so that a change in ray sampling cannot
    # silently move the comparison to another part of the face.
    p = np.array([45.162563, -85.472374, -67.364672])
    q = np.array([46.184953, -88.219192, -66.962898])
    lo, hi = np.minimum(p, q)-6, np.maximum(p, q)+6
    lo[1], hi[1] = -160, -50
    tri = tri[(tri.max(1) >= lo).all(1) & (tri.min(1) <= hi).all(1)]
    n = np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0])
    ny = n[:, 1]/np.linalg.norm(n, axis=1)
    outline = loop*[1, -1]
    center = tri.mean(1)
    gap = tools['point_segment'](center[:, [0, 2]], outline, np.roll(outline, -1, axis=0))
    radius = np.linalg.norm((tri-center[:, None])[:, :, [0, 2]], axis=2).max(1)
    # Distance to contour is 1-Lipschitz. Require the entire projected
    # triangle to clear the rounded cut, not just its centroid.
    away = gap-radius > 1
    if not (abs(ny[away]) > .55).all():
        raise ValueError('Ambiguous skin in lower eye 6 patch')
    closest = tools['closest']
    skin = closest(tri[away & (ny < 0)], tri[away & (ny > 0)])
    # Keep the rounded region separate. This distance may be oblique.
    edge = closest(tri[ny > .7], tri[(ny < -.1) & (gap < .9)])
    print(folder, 'eye 6 patch (mm): skin', round(skin['mm'], 5),
          'inner to rim subset', round(edge['mm'], 5))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('baseline', type=Path, nargs='?')
    parser.add_argument('--finish', action='store_true', help='Measure the lower return on recommended finish')
    args = parser.parse_args()
    for eye in (5, 6):
        lid, rows = sample(args.folder, eye, args.finish)
        if args.baseline:
            old, reference = sample(args.baseline, eye, args.finish)
            np.testing.assert_array_equal(old, lid)
        for label, row in rows.items():
            print(eye, label, f'{peak(row):.3f} deg', end=' ')
            if args.baseline:
                base = reference[label]
                print(f'(was {peak(base):.3f}) max |dY| {abs(row[0]-base[0]).max():.5f} mm', end='')
            if label not in ('nasal return', 'temple', 'outer temple'):
                print(f' lateral mean |change in turn| {variation(row):.4f} deg', end='')
                if args.baseline:
                    print(f' (was {variation(base):.4f})', end='')
            print()
    if args.finish:
        rounded_patch(args.folder)
        if args.baseline:
            rounded_patch(args.baseline)
