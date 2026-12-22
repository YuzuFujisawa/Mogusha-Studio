"""P7.5-B. Compare cheek profiles on the six fixed binary STL exports.

Usage: python3 -B dj054/w0/check-cheek75.py DIR [BASELINE] [--zero] [--walls] [--medial]
Use external P74_AUDIT_DIR folders as for check-orbit-sections74.py.
"""
import argparse
from pathlib import Path
import runpy

import numpy as np

geometry = runpy.run_path(str(Path(__file__).with_name('check-orbit-sections74.py')))
surface = geometry['surface']


def inner_profile(path):
    """Inner Y at fixed cheek grid points, independent of head or lining shape."""
    tri = np.fromfile(path, offset=84, dtype='3f4,(3,3)f4,u2')['f1'].astype(float)
    x, y, z = tri.mean(1).T
    tri = tri[(abs(x) > 25) & (abs(x) < 72) & (y < -45) & (z < -75) & (z > -120)]
    normals = np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0])
    columns = np.r_[np.arange(32, 65), np.arange(-64, -31)]
    rows = np.broadcast_to(np.arange(83, 113), (len(columns), 30))
    return surface(tri[normals[:, 1] > 0], columns, rows)


def medial_profile(path):
    """Sag behind the chord and steepest return below it, in millimetres."""
    tri = np.fromfile(path, offset=84, dtype='3f4,(3,3)f4,u2')['f1'].astype(float)
    # Measure relative to the chin so the slice is reproducible on other heads.
    chin = -tri[:, :, 2].min()
    t = chin - 68
    tri = tri[(tri[:, :, 1].min(1) < -45) & (abs(tri[:, :, 0]).min(1) < 42) &
              (tri[:, :, 2].min(1) <= -t+5) & (tri[:, :, 2].max(1) >= -t-25)]
    x = np.arange(50, 201)/5
    rows = t + np.arange(-10, 51)/2
    points = np.broadcast_to(rows, (len(x), len(rows)))
    y = np.stack([surface(tri, sign*x, points) for sign in (-1, 1)])
    if np.any(y > -45):
        raise ValueError(f'Missing front skin on {path}')
    # Positive Y is inward. Measure the worst dip on each side separately.
    chord = y[:, :1, 10] + (y[:, -1:, 10]-y[:, :1, 10]) * (x-10)/30
    error = y[:, :, 10]-chord
    # Largest retreat over 4 mm, 5 to 25 mm below the section, |X| 16..24.
    band = y[:, (x >= 16) & (x <= 24), 20:]
    return np.array([error.max(1).mean(), -error.min(1).mean(),
                     (band[:, :, 8:]-band[:, :, :-8]).max()])


def local_walls(path):
    """Closest opposing triangle pairs in twelve cheek patches, not a global minimum."""
    tools = runpy.run_path(str(Path(__file__).with_name('check-neck-joint6.py')))
    tri = np.fromfile(path, offset=84, dtype=tools['STL'])['xyz'].astype(float)
    x, y, z = tri.mean(1).T
    tri = tri[(abs(x) > 25) & (abs(x) < 78) & (y < -45) & (z < -76) & (z > -126)]
    x, _, z = tri.mean(1).T
    normals = np.cross(tri[:, 1]-tri[:, 0], tri[:, 2]-tri[:, 0])
    normals /= np.linalg.norm(normals, axis=1)[:, None]
    distances = []
    for side in (-1, 1):
        # At the lateral jaw the skin turns away from the Y axis.
        # Classify by an approximate inward normal and reject ambiguity.
        facing = normals @ np.array([-.60*side, .75, .27])
        for cx, ct in [(35, 101), (45, 90), (50, 106), (46, 116), (61, 99), (63, 110)]:
            patch = (abs(x-cx*side) <= 6) & (abs(z+ct) <= 6)
            if np.any(abs(facing[patch]) < .35):
                raise ValueError(f'Ambiguous cheek skin at {cx*side}, {ct}')
            result = tools['closest'](tri[patch & (facing < 0)], tri[patch & (facing > 0)])
            distances.append((result['mm'], cx*side, ct))
    return min(distances)


def measure(path):
    tri = np.fromfile(path, offset=84, dtype='3f4,(3,3)f4,u2')['f1'].astype(float)
    x = np.arange(30, 65.01, .5)
    t = np.arange(80, 115.01, .2)
    points = np.broadcast_to(t, (len(x), len(t)))
    tri = tri[(tri[:, :, 1].min(1) < -48) & (tri[:, :, 2].min(1) <= -79) &
              (tri[:, :, 2].max(1) >= -116)]
    # Positive Y is inward. Search both sides for the most forward point
    # without averaging away asymmetrical features or sampling the mouth.
    y = np.stack([surface(tri, sign*x, points) for sign in (-1, 1)])
    if np.any(y > -48):
        raise ValueError(f'Projection missed cheek on {path}')
    central = (x >= 45) & (x <= 55)
    crest = t[y[:, central].argmin(axis=2)]
    drop = y[:, central, 125]-y[:, central, 25]  # T 105 minus T 85
    across = y[:, 60, 100]-y[:, 10, 100]  # X 60 minus X 35 at T 100
    # A local reversal of the lateral slope can produce a hollow next to
    # the mouth. Sample 2 mm spans across the transition on both sides.
    slope = np.degrees(np.arctan((y[:, 4:, 100:]-y[:, :-4, 100:])/2))
    reverse = np.maximum(0, slope[:, :-4]-slope[:, 4:]).max()
    return y, np.array([np.median(crest), np.median(drop), np.mean(across), reverse])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('baseline', type=Path, nargs='?')
    parser.add_argument('--zero', action='store_true')
    parser.add_argument('--walls', action='store_true', help='Measure opposing cheek patches')
    parser.add_argument('--medial', action='store_true', help='Check the nose-to-cheek transition')
    args = parser.parse_args()
    print('eye / peak T (mm), vertical drop (mm), lateral drop (mm), max reverse turn (deg)')
    for eye in range(1, 7):
        name = f"eye{eye}-{'zero' if args.zero else 'finish'}.stl"
        y, result = measure(args.folder / name)
        print(eye, result.round(3), end=' ')
        if args.baseline:
            old, previous = measure(args.baseline / name)
            print('previous', previous.round(3), 'max |dY| (mm)', round(abs(y-old).max(), 4), end='')
        if args.medial:
            print('  medial sag / bulge / 4 mm return', medial_profile(args.folder / name).round(4), end='')
            if args.baseline:
                print('previous', medial_profile(args.baseline / name).round(4), end='')
        if args.walls:
            if args.baseline:
                delta = inner_profile(args.folder / name)-inner_profile(args.baseline / name)
                print(f'  max inward Y (mm) {delta.max():.4f}', end='')
            mm, x, t = local_walls(args.folder / name)
            print(f'  local skin {mm:.5f} mm near X {x}, T {t}', end='')
        print()
