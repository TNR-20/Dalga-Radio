"""
Serve the built site (tools/build_static.py's `site` folder) on this computer, like `python3 -m http.server`, but with
a listen backlog that Chrome's 30-odd module requests at once fit in. http.server keeps Python's 5, so some requests
were dropped and a reload sometimes never started.

    python3 tools/serve_site.py               # site/ at http://127.0.0.1:8090
    python3 tools/serve_site.py other --port 9000

Like http.server it serves files only: _headers, _redirects and functions/ are Cloudflare's.
"""

import argparse
import functools
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Server(ThreadingHTTPServer):
    request_queue_size = 64
    daemon_threads = True


def main():
    parser = argparse.ArgumentParser(description="Serve the built site locally.")
    parser.add_argument("folder", nargs="?", default=os.path.join(ROOT, "site"), help="the folder (default: ./site)")
    parser.add_argument("--port", type=int, default=8090)
    parser.add_argument("--host", default="127.0.0.1")
    args = parser.parse_args()
    handler = functools.partial(SimpleHTTPRequestHandler, directory=os.path.abspath(args.folder))
    with Server((args.host, args.port), handler) as httpd:
        print(f"Serving {args.folder} at http://{args.host}:{args.port}  (Ctrl+C to stop)", flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
