"""Tests of the geometry and failure cases in the default aperture audit."""
from pathlib import Path
import runpy
import unittest
import numpy as np

audit = runpy.run_path(str(Path(__file__).with_name('check-eye-wall6.py')))


class EyeAudit(unittest.TestCase):
    def setUp(self):
        self.xyz = np.array([[0,0,0],[2,0,0],[2,0,2],[0,0,2]],float)
        self.xz = self.xyz[:,[0,2]]
        self.edges = [(0,1),(1,2),(2,3),(3,0)]

    def test_tool_foot_edge_vertex(self):
        tool = self.xyz[[[0,1,3]]]
        for p,d in [([.2,1,.3],1),([2,0,2],np.sqrt(2)),([-3,4,0],5)]:
            self.assertAlmostEqual(audit['tool_error'](np.array([p]),tool),d)

    def test_fail_open_duplicate_or_displaced_rim(self):
        fn = audit['ring']
        self.assertEqual(fn(self.edges,self.xyz,self.xz)['maxVertexErrorXZ'],0)
        for edges in [self.edges[:-1],self.edges+self.edges[:1]]:
            with self.assertRaises(ValueError):
                fn(edges,self.xyz,self.xz)
        with self.assertRaises(ValueError):
            fn(self.edges,self.xyz,self.xz+.1)

    def test_same_faces_different_order(self):
        fn = audit['canonical']
        t = self.xyz[[[0,1,2],[0,2,3]]]
        self.assertTrue(np.array_equal(fn(t),fn(np.roll(t[::-1],1,axis=1))))
        self.assertFalse(np.array_equal(fn(t),fn(t[:,::-1])))
        self.assertFalse(np.array_equal(fn(t),fn(t+.001)))
