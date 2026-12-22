"""Inspect actual binary front STL sections, in mm, without a private fixture.

python3 -B dj054/w0/check-master75.py path/to/front.stl [more.stl ...]
Use --verify-defaults for the six standard closed recommended-finish exports.
"""
import argparse
from pathlib import Path
import runpy

import numpy as np

geometry = runpy.run_path(str(Path(__file__).with_name('check-orbit-sections74.py')))
surface = geometry['surface']


def read_front(path):
    with path.open('rb') as f:
        f.seek(80)
        count = int.from_bytes(f.read(4), 'little')
        if not count or path.stat().st_size != 84 + 50*count:
            raise ValueError(f'Not a binary STL: {path}')
        tri = np.fromfile(f, dtype='3f4,(3,3)f4,u2')['f1'].astype(float)
    if not np.isfinite(tri).all():
        raise ValueError(f'Nonfinite vertex in {path}')
    chin = -tri[:, :, 2].min()
    return tri[tri[:, :, 1].min(1) < -45], chin


def measure(path, profiles=False):
    tri, chin = read_front(path)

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


def detail(path):
    """Closed or open, front only. Measure upper lids relative to the actual
    projected aperture, including fillets, independent of the editor controls.
    """
    tri, chin = read_front(path)
    x = np.arange(-12, 13, 2)
    nose = surface(tri, x, np.broadcast_to(chin-np.arange(65, 54.9, -.25), (len(x), 41)))
    # Compare depths over the same 10 mm. Positive Y goes into the face.
    nose -= nose[:, :1].copy()
    upper, cols, edge = lid_edges(tri, chin, path)
    lids = surface(upper, cols, chin-edge[:, None]-np.arange(2, 12.1, .5))
    lids -= lids[:, :1].copy()
    return nose, lids


def lid_edges(tri, chin, path):
    cols = np.arange(32, 73, 2)
    cols = np.r_[-cols, cols]
    upper = tri[(tri[:, :, 2].min(1) < -5) & (tri[:, :, 2].max(1) > -74)]
    heights = np.arange(92, 120, .1)
    through = ~np.isfinite(geometry['projection'](
        upper, cols, np.broadcast_to(chin-heights, (len(cols), len(heights)))))
    if (through.sum(1) < 20).any() or through[:, -1].any():
        raise ValueError(f'Cannot locate all upper rims in {path}')
    edge = heights[len(heights)-1-through[:, ::-1].argmax(1)] + .05
    return upper, cols, edge


def fold_sections(tri, chin, path):
    """Find the crest in the 2–8 mm band and sample 2 mm beyond it."""
    upper, cols, edge = lid_edges(tri, chin, path)
    offsets = np.linspace(2, 10, 161)  # 0.05 mm steps
    stop = np.searchsorted(offsets, 8, side="right")
    ahead = len(offsets)-stop
    y = surface(upper, cols, chin-edge[:, None]-offsets)
    for low, high in ((40, 64), (66, 72)):
        band = y[(abs(cols) >= low) & (abs(cols) <= high)]
        peak = band[:, :stop].argmax(1)
        if np.any((peak == 0) | (peak == stop-1)):
            raise ValueError(f'Fold outside sampling window in {path} at |X| {low}–{high}')
        rows = np.arange(len(peak))
        depth = band[rows, peak]
        rise = depth-band[rows, peak+ahead]
        yield np.median([offsets[peak], depth-band[:, 0], rise], axis=1)


def features(path):
    """Measure width at three setbacks, then the fold relative to the
    projected opening on each vertical section. All dimensions are mm.
    """
    tri, chin = read_front(path)
    tip = tri[(tri[:, :, 2].min(1) < -62) & (tri[:, :, 2].max(1) > -99)
              & (abs(tri[:, :, 0]).min(1) < 14)]
    heights = np.arange(60, 77.01, .05)
    axis = surface(tip, [0], (chin-heights)[None, :])[0]
    index = axis.argmin()
    if index in (0, len(axis)-1):
        raise ValueError(f'Tip outside sampling window in {path}')
    x = np.arange(0, 12.01, .05)
    widths = np.zeros(3)
    for side in (-1, 1):
        depth = surface(tip, side*x, np.full((len(x), 1), chin-heights[index]))[:, 0]
        for k, setback in enumerate((.5, 1, 2)):
            crossing = np.flatnonzero(depth >= axis[index]+setback)
            if not len(crossing):
                raise ValueError(f'Missing nose section in {path}')
            j = crossing[0]
            widths[k] += np.interp(axis[index]+setback, depth[j-1:j+1], x[j-1:j+1])
    offset, recess, _ = next(fold_sections(tri, chin, path))
    return widths, offset, recess


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('files', type=Path, nargs='+')
    parser.add_argument('--verify-defaults', action='store_true')
    parser.add_argument('--reference', type=Path, help='Optional local front STL in matching axes and mm')
    parser.add_argument('--detail', action='store_true',
                        help='Compare nose and upper lids on standard eye 5/6 front STLs')
    parser.add_argument('--features', action='store_true',
                        help='Tip widths and central upper fold on eye 5/6 front STLs')
    parser.add_argument('--fold', action='store_true',
                        help='Compare upper-lid recess and return on eye 5/6 front STLs')
    args = parser.parse_args()
    if args.fold:
        print('Medians (mm): offset, recess, 2 mm rise for |X| 40–64 and 66–72')
        for path in args.files:
            centre, outer = fold_sections(*read_front(path), path)
            print(path, centre.round(3), outer.round(3))
        raise SystemExit(0)
    if args.features:
        print('STL: width at 0.5 / 1 / 2 mm setback, median lid offset / recess from 2 mm (mm)')
        for path in args.files:
            widths, offset, recess = features(path)
            print(path, widths.round(3), round(offset, 3), round(recess, 3))
        raise SystemExit(0)
    if args.detail:
        if not args.reference:
            parser.error('--detail requires --reference')
        base_nose, base_lids = detail(args.reference)
        for path in [args.reference, *args.files]:
            nose, lids = detail(path)
            print(path, 'centre 10 mm retreat / peak 4 mm retreat (mm)',
                  round(nose[len(nose)//2, -1], 3), round((nose[:, 16:]-nose[:, :-16]).max(), 3))
            print('absolute error (mm), median / p90 / max')
            for name, diff in [('nose', nose-base_nose), ('upper', lids-base_lids)]:
                print(name, np.percentile(abs(diff[:, 1:]), [50, 90, 100]).round(3))
        raise SystemExit(0)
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
