"""Serve app/ locally with caching disabled so code and data edits show up on a normal reload."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
root = Path(__file__).resolve().parent.parent / "app"
server = ThreadingHTTPServer(("127.0.0.1", port), partial(NoCacheHandler, directory=str(root)))
print(f"Serving {root} at http://127.0.0.1:{port}")
server.serve_forever()
