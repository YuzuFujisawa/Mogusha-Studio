"""Optional Blender BVH checks. Run via node dj054/w0/check-mouth5.mjs --blender."""
import sys

import numpy as np
from mathutils.bvhtree import BVHTree


def tree(vertices, faces):
    return BVHTree.FromPolygons(vertices.tolist(), faces.tolist(), all_triangles=True)


def read(count, dtype):
    return np.frombuffer(sys.stdin.buffer.read(4 * count), dtype=dtype)


def check(index):
    np_face, nf_face, np_arch, nf_arch, border, flange = map(int, read(6, 'u4'))
    face = read(np_face, 'f4').reshape(-1, 3)
    faces = read(nf_face, 'u4').reshape(-1, 3)
    arch = read(np_arch, 'f4').reshape(-1, 3)
    teeth = read(nf_arch, 'u4').reshape(-1, 3)
    # Include the cut triangles, the roll, inner wall and dish. Exclude
    # the unchanged facial grid. Ignore pairs with shared vertex indices.
    patch = faces[faces.max(axis=1) >= border]
    mouth = tree(face, patch)
    for a, b in mouth.overlap(mouth):
        if a < b and set(patch[a]).isdisjoint(patch[b]):
            raise ValueError(f'case {index} self-intersection {a}, {b}')
    contacts = mouth.overlap(tree(arch, teeth))
    if any(patch[i].min() < flange for i, _ in contacts):
        raise ValueError(f'case {index} arch crosses the lip or return')
    # Each adjacent pair of stations must contact the dish, including
    # the ends. A single intersection somewhere in the arch is insufficient.
    stations, ids = np.unique(arch[:, 0], return_inverse=True)
    contact_stations = ids[teeth[[j for _, j in contacts]]]
    spans = contact_stations[np.ptp(contact_stations, axis=1) == 1]
    if len(stations) != 225 or len(np.unique(spans.min(axis=1))) != 224:
        raise ValueError(f'case {index} incomplete attachment to the dish')


for case in range(20):
    check(case)
print('Blender preview OK, 20 arch/inner-wall cases, 224 root intervals each')
