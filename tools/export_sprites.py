#!/usr/bin/env python3
"""
Save the iOS app's sprite sheets: the little radio, its 34 items, the records and every place by day, dusk and night,
drawn by the website's own pixel code (public/app/sprites.html), as PNGs plus sprites.json (where each sprite is).

    python3 tools/export_sprites.py                  -> export/sprites/
    python3 tools/export_sprites.py <folder>         -> that folder
    add --w 240 (place width), --dawn (dawn too), --seed 2 (other random details)

It serves public/ on a free local port for a moment and opens the exporter page in headless Google Chrome (set
$CHROME to use another Chrome or Chromium), which hands the sheets back to it when they're drawn. Standard library only. The PNGs are one pixel per pixel: scale them up with
no smoothing. Same seed, same pictures, so a re-export only changes what the drawing code changed.
"""

import argparse
import base64
import functools
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlencode

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
CHROMES = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
           "/Applications/Chromium.app/Contents/MacOS/Chromium", "google-chrome", "chromium", "chromium-browser", "chrome"]


class Server(ThreadingHTTPServer):
    request_queue_size = 64   # Chrome asks for the page's 30-odd modules at once (the default, 5, drops some)
    daemon_threads = True


class Handler(SimpleHTTPRequestHandler):
    """public/ as it is, plus POST /__sprites: the exporter page sends what it drew."""
    received = None
    done = threading.Event()

    def log_message(self, *args):
        pass

    def do_POST(self):
        if self.path != "/__sprites":
            self.send_error(404)
            return
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        Handler.received = json.loads(body.decode("utf-8"))
        self.send_response(204)
        self.end_headers()
        Handler.done.set()


def chrome():
    for path in ([os.environ["CHROME"]] if os.environ.get("CHROME") else []) + CHROMES:
        found = shutil.which(path) or (path if os.path.isfile(path) else None)
        if found:
            return found
    sys.exit("No Chrome found: install Google Chrome, or set $CHROME to a Chrome or Chromium.")


def main():
    parser = argparse.ArgumentParser(description="Save the app's sprite sheets as PNGs.")
    parser.add_argument("out", nargs="?", default=os.path.join(ROOT, "export", "sprites"), help="folder (default: export/sprites)")
    parser.add_argument("--w", type=int, default=200, help="place width in pixels (96-480; the height is always 80)")
    parser.add_argument("--dawn", action="store_true", help="draw the places at dawn too")
    parser.add_argument("--seed", type=int, default=1, help="the seed for the random details")
    args = parser.parse_args()

    server = Server(("127.0.0.1", 0), functools.partial(Handler, directory=PUBLIC))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    query = {"w": args.w, "seed": args.seed, "save": 1, **({"dawn": 1} if args.dawn else {})}
    url = f"http://127.0.0.1:{server.server_address[1]}/app/sprites.html?{urlencode(query)}"
    profile = tempfile.mkdtemp(prefix="dalga-sprites-")
    browser = subprocess.Popen([chrome(), "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
                                f"--user-data-dir={profile}", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        finished = Handler.done.wait(timeout=180)
    finally:
        browser.kill()
        browser.wait()
        server.shutdown()
        shutil.rmtree(profile, ignore_errors=True)
    if not finished:
        sys.exit("The exporter page didn't finish (open /app/sprites.html with python3 server.py to see why).")
    files = Handler.received
    os.makedirs(args.out, exist_ok=True)
    for name, data_url in files.items():
        with open(os.path.join(args.out, name), "wb") as fh:
            fh.write(base64.b64decode(data_url.split(",", 1)[1]))
    sheets = sum(1 for n in files if n.endswith(".png"))
    print(f"Sprites: {sheets} sheets and sprites.json -> {args.out}")


if __name__ == "__main__":
    main()
