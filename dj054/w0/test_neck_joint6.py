"""Analytic regression cases for the local STL feature-distance calculation."""
import runpy
import unittest
from pathlib import Path
import numpy as np

closest = runpy.run_path(str(Path(__file__).with_name('check-neck-joint6.py')))['closest']


class JointDistance(unittest.TestCase):
    def check_pair(self,a,b,expected):
        a,b = np.array([a],float),np.array([b],float)
        for u,v in [(a,b),(b,a),(a[:,::-1],b[:,::-1])]:
            out=closest(u,v)
            self.assertAlmostEqual(out['mm'],expected,places=10)
            p,q=np.array(out['xyz'])
            self.assertAlmostEqual(np.linalg.norm(p-q),expected,places=10)

    def test_vertex_above_face(self):
        self.check_pair([[0,0,0],[8,0,0],[0,8,0]],[[2,2,3],[2,4,6],[3,2,4]],3)

    def test_skew_edge_interiors(self):
        self.check_pair([[-2,0,0],[2,0,0],[0,0,-1]],
                        [[0,-2,.48],[0,2,.48],[0,0,3]],.48)

    def test_parallel_edges(self):
        self.check_pair([[0,0,0],[2,0,0],[0,-1,0]],
                        [[1,3,0],[4,3,0],[1,4,0]],3)

    def test_piercing(self):
        self.check_pair([[0,0,0],[6,0,0],[0,6,0]],
                        [[1,1,-1],[1,1,1],[2,1,2]],0)

    def test_coplanar_overlap(self):
        self.check_pair([[0,0,0],[4,0,0],[2,4,0]],
                        [[0,3,0],[4,3,0],[2,-1,0]],0)
