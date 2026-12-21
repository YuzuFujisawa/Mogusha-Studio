"""Run from the repository root with python3 -B -m unittest dj054.test_site."""
import unittest
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from dj054.site import Studio


class PreviewTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.page = (Path(__file__).resolve().parents[1] / 'Mogusha.html').read_bytes()
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), Studio)
        cls.addClassCleanup(cls.server.server_close)
        thread = Thread(target=cls.server.serve_forever, daemon=True)
        thread.start()
        cls.addClassCleanup(thread.join)
        cls.addClassCleanup(cls.server.shutdown)

    def request(self, method, path, host='127.0.0.1:8053'):
        conn = HTTPConnection(*self.server.server_address, timeout=5)
        try:
            conn.request(method, path, headers={'Host': host})
            response = conn.getresponse()
            return response.status, response.headers, response.read()
        finally:
            conn.close()

    def test_same_editor(self):
        for path in ('/', '/Mogusha.html', '/Mogusha.html?flat=1'):
            with self.subTest(path=path):
                status, headers, body = self.request('GET', path)
                self.assertEqual(status, 200)
                self.assertEqual(headers.get_content_type(), 'text/html')
                self.assertEqual(body, self.page)

    def test_head(self):
        status, headers, body = self.request('HEAD', '/Mogusha.html', 'localhost:8053')
        self.assertEqual(status, 200)
        self.assertEqual(int(headers['Content-Length']), len(self.page))
        self.assertEqual(body, b'')

    def test_only_local_editor(self):
        for path in ('/AGENTS.md', '/DJ054.html', '/dj054/w0/check.html', '/Mogusha.html/'):
            with self.subTest(path=path):
                self.assertEqual(self.request('GET', path)[0], 404)
        self.assertEqual(self.request('GET', '/Mogusha.html', 'example.org')[0], 404)
