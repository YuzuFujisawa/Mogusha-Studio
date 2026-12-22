"""P7.5-B. Compare cheek profiles on the six fixed binary STL exports.

Usage: python3 -B dj054/w0/check-cheek75.py DIR [BASELINE] [--zero]
Use external P74_AUDIT_DIR folders as for check-orbit-sections74.py.
"""
import argparse
from pathlib import Path
import runpy

import numpy as np

geometry = runpy.run_path(str(Path(__file__).with_name('check-orbit-sections74.py')))
surface = geometry['surface']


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
    args = parser.parse_args()
    print('eye / peak T (mm), vertical drop (mm), lateral drop (mm), max reverse turn (deg)')
    for eye in range(1, 7):
        name = f"eye{eye}-{'zero' if args.zero else 'finish'}.stl"
        y, result = measure(args.folder / name)
        print(eye, result.round(3), end=' ')
        if args.baseline:
            old, previous = measure(args.baseline / name)
            print('previous', previous.round(3), 'max |dY| (mm)', round(abs(y-old).max(), 4), end='')
        print()
