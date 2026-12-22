"""Inspect actual binary front STL sections, in mm, without a private fixture.

python3 -B dj054/w0/check-master75.py path/to/front.stl [more.stl ...]
Use --verify-defaults for the six standard closed recommended-finish exports.
"""
import argparse
from pathlib import Path
import runpy

import numpy as np

surface = runpy.run_path(str(Path(__file__).with_name('check-orbit-sections74.py')))['surface']


def measure(path, profiles=False):
    with path.open('rb') as f:
        f.seek(80)
        count = int.from_bytes(f.read(4), 'little')
        if not count or path.stat().st_size != 84 + 50*count:
            raise ValueError(f'Not a binary STL: {path}')
        tri = np.fromfile(f, dtype='3f4,(3,3)f4,u2')['f1'].astype(float)
    if not np.isfinite(tri).all():
        raise ValueError(f'Nonfinite vertex in {path}')
    chin = -tri[:, :, 2].min()
    tri = tri[tri[:, :, 1].min(1) < -45]

    def sample(x, h):
        rows = np.broadcast_to(chin - h, (len(x), len(h)))
        mask = (tri[:, :, 2].min(1) <= -rows.min()) & (tri[:, :, 2].max(1) >= -rows.max())
        return surface(tri[mask], np.asarray(x), rows)

    if profiles:
        # Compare bilateral horizontal depth changes, cancelling translations.
        # Skip the eye openings and the mouth, use the inner end as the datum.
        sections = {}
        for region, x, h in (
            ('forehead', np.arange(0, 71, 2), np.arange(150, 226, 2)),
            ('cheek', np.arange(0, 61, 2), np.arange(56, 79, 2)),
            ('jaw', np.arange(30, 47, 2), np.arange(25, 51, 2)),
        ):
            data = np.stack([sample(side*x, h) for side in (-1, 1)])
            if data.max() >= -45:
                raise ValueError(f'Missing {region} section in {path}')
            sections[region] = data[:, 1:] - data[:, :1]
        return sections

    projection = sample([-20, 0, 20], np.array([68]))[:, 0]
    heights = np.arange(420, 761)/10
    y = sample([-40, 40], heights)
    peaks = heights[y.argmin(1)]
    retreat = y[:, 130]-y[:, 260]  # 55 mm minus 68 mm above chin
    # Track the steepest change in forehead slope at a 5 mm pitch.
    dome = sample([-60, -30, 0, 30, 60], np.arange(180, 246, 5))
    turns = np.diff(np.degrees(np.arctan(np.diff(dome, axis=1)/5)), axis=1)
    x, depth, z = tri.mean(1).T
    patch = (abs(x) > 5) & (abs(x) < 24) & (chin+z > 12) & (chin+z < 24) & (depth < -45)
    a, b, c = tri[patch].transpose(1, 0, 2)
    normal = np.cross(b-a, c-a)
    area = np.linalg.norm(normal, axis=1)/2
    outer = area[normal[:, 1] < -.5*area]
    if not len(outer):
        raise ValueError(f'No outer chin in {path}')
    return np.r_[projection[[0, 2]]-projection[1], peaks, retreat,
                 np.median(outer), abs(turns).max()]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', type=Path, nargs='+')
    parser.add_argument('--verify-defaults', action='store_true')
    parser.add_argument('--reference', type=Path, help='Optional local front STL in matching axes and mm')
    args = parser.parse_args()
    reference = measure(args.reference, True) if args.reference else {}
    print('STL: nose drop L/R, cheek peak height L/R, retreat L/R (mm), chin area (mm²), forehead turn (°)')
    for path in args.files:
        m = measure(path)
        print(path, np.array2string(m, precision=3, suppress_small=True, max_line_width=120))
        if reference:
            for key, shape in measure(path, True).items():
                diff = abs(shape-reference[key])
                print(key, 'absolute difference (mm), median / p90 / max',
                      np.percentile(diff, [50, 90, 100]).round(3))
        if args.verify_defaults and not (
                np.all((11 < m[:2]) & (m[:2] < 12.5)) and
                np.all((63 < m[2:4]) & (m[2:4] < 68)) and
                np.all((.5 < m[4:6]) & (m[4:6] < 1.5)) and
                m[6] < .6 and m[7] < 4):
            raise SystemExit(f'Check default front shape: {path}')
